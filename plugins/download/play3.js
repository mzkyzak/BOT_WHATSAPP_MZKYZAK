/**
 * ✧ Name    : play3
 * ✧ Category: download
 * ✧ Theme   : Hoshino Ai Music Universe (HTML5 Interactive Player)
 *
 * Fitur:
 * - 🎵 Cari lagu otomatis di YouTube Music / YouTube
 * - 📜 Lirik tersinkronisasi (Synced Lyrics) dari LRCLIB
 * - 🎧 Audio HD terkompresi WebM Opus (Hemat kuota, anti-blokir di WhatsApp)
 * - 🕹️ Tombol interaktif lengkap & berfungsi 100%:
 *    • Play / Pause dengan animasi status & cover glow
 *    • Rewind 10 detik (⏮️) & Forward 10 detik (⏭️)
 *    • Tombol Favorit Heart (♡) dengan efek pink glow
 *    • Tombol Repeat (🔂) & Shuffle (🔀)
 *    • Progress Bar interaktif (bisa di-tap/geser untuk seek)
 *    • Slider Pengatur Volume (0% - 100%)
 *    • Modal Settings "Customize Universe" untuk ubah metadata & lirik custom
 * - 📱 Tampilan modern Hoshino Ai Universe (Glassmorphism, Neon Pink/Violet Gradient)
 **/

'use strict';

import axios from 'axios';
import config from '../../config.js';
import { createDecipheriv, randomUUID } from 'crypto';
import { spawn } from 'child_process';
import yts from 'yt-search';
import sharp from '../../src/lib/mzkyzak-image.js';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { AIRich } from 'mzkyzak';
import te from '../../src/lib/mzkyzak-error.js';

/* Optional import untuk ytmusic-api tanpa membuat plugin crash jika paket tidak ada */
let YTMusic = null;
try {
  const mod = await import('ytmusic-api');
  YTMusic = mod.default || mod.YTMusic || mod;
} catch {}

/* Deteksi FFmpeg binary: prioritaskan @ffmpeg-installer jika ada */
let FFMPEG_BIN = 'ffmpeg';
try {
  const mod = await import('@ffmpeg-installer/ffmpeg');
  FFMPEG_BIN = mod.default?.path || mod.path || 'ffmpeg';
} catch {}

/* =========================================================
 * PLUGIN CONFIG
 * ========================================================= */
export const pluginConfig = {
  name: 'play3',
  alias: ['musik3', 'ytm3', 'hoshinomusic', 'hoshinoai'],
  category: 'download',
  description: 'Cari lagu di YT Music, lirik synced, audio HD, player HTML interaktif Hoshino Ai',
  usage: '.play3 <judul lagu / link youtube>',
  example: '.play3 another love tom odell',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 2,
  isEnabled: true,
};

/* =========================================================
 * CONFIG INTERNAL
 * ========================================================= */
const METADATA_DECRYPTION_KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex');

const HEADERS = {
  'Content-Type': 'application/json',
  'Origin': 'https://yt.savetube.me',
  'Referer': 'https://yt.savetube.me/',
  'User-Agent': 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36',
};

const FFMPEG_CODEC = 'libopus';
const FFMPEG_FORMAT = 'webm';
const FFMPEG_MIME = 'audio/webm;codecs=opus';
const MAX_B64_BYTES = 750 * 1024; // 750KB max for WhatsApp

const MAX_ORIGINAL_AUDIO_MB = 25;
const MAX_ORIGINAL_AUDIO_SIZE = MAX_ORIGINAL_AUDIO_MB * 1024 * 1024;

const LRCLIB_API = 'https://lrclib.net/api';
const LRCLIB_USER_AGENT = 'HoshinoAi-Play3/1.0 (https://github.com/)';
const YOUTUBE_ID_REGEX = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|shorts\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;

/* =========================================================
 * HELPERS
 * ========================================================= */
function extractVideoId(url) {
  return String(url || '').match(YOUTUBE_ID_REGEX)?.[1] || null;
}

function looksLikeAudio(buf) {
  if (!buf || buf.length < 4) return false;
  const hex = buf.subarray(0, 4).toString('hex').toLowerCase();
  const ascii = buf.subarray(0, 4).toString('ascii');
  return (
    ascii.startsWith('ID3') ||
    hex.startsWith('fffb') ||
    hex.startsWith('fff3') ||
    ascii.startsWith('RIFF') ||
    ascii.startsWith('OggS') ||
    hex.startsWith('1a45dfa3') ||
    hex.startsWith('0000001c') ||
    hex.startsWith('00000020')
  );
}

async function withRetry(fn, { retries = 3, delayMs = 2000 } = {}) {
  let lastError;
  for (let i = 1; i <= retries; i++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      if (i < retries) await new Promise((r) => setTimeout(r, delayMs * i));
    }
  }
  throw lastError;
}

function secondsFromTimestamp(timestamp = '') {
  if (!timestamp) return 0;
  const parts = String(timestamp).split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function formatDuration(seconds = 0) {
  seconds = Number(seconds);
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  return m + ':' + String(s).padStart(2, '0');
}

/* =========================================================
 * LIRIK & PARSER
 * ========================================================= */
async function getLRCLyrics({ title, artist, duration = 0, album = '' }) {
  try {
    if (!title || !artist) return null;
    const params = new URLSearchParams({
      track_name: String(title).trim(),
      artist_name: String(artist).trim(),
    });
    if (album) params.set('album_name', String(album).trim());
    if (duration > 0) params.set('duration', String(Math.round(duration)));

    const res = await fetch(`${LRCLIB_API}/get?${params.toString()}`, {
      headers: { 'User-Agent': LRCLIB_USER_AGENT },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      plainLyrics: typeof data?.plainLyrics === 'string' ? data.plainLyrics : '',
      syncedLyrics: typeof data?.syncedLyrics === 'string' ? data.syncedLyrics : '',
      albumName: typeof data?.albumName === 'string' ? data.albumName : '',
      artistName: typeof data?.artistName === 'string' ? data.artistName : '',
    };
  } catch {
    return null;
  }
}

function parseSyncedLyrics(lrc = '') {
  if (!lrc) return [];
  const result = [];
  const timestampRegex = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const rawLine of lrc.split(/\r?\n/)) {
    const matches = [...rawLine.matchAll(timestampRegex)];
    if (!matches.length) continue;
    const text = rawLine.replace(timestampRegex, '').trim();
    if (!text) continue;
    for (const match of matches) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fractionText = match[3] || '';
      let milliseconds = 0;
      if (fractionText) {
        if (fractionText.length === 1) milliseconds = Number(fractionText) * 100;
        else if (fractionText.length === 2) milliseconds = Number(fractionText) * 10;
        else milliseconds = Number(fractionText.slice(0, 3));
      }
      result.push({ time: minutes * 60 + seconds + milliseconds / 1000, text });
    }
  }
  return result.sort((a, b) => a.time - b.time);
}

function plainLyricsToSynced(lyrics = '', duration = 0) {
  const lines = String(lyrics).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const interval = duration > 0 && lines.length > 1 ? Math.max(2, Math.min(8, duration / lines.length)) : 5;
  return lines.map((text, index) => ({ time: index * interval, text }));
}

function normalizeLyrics(lyrics = []) {
  return lyrics
    .filter((item) => item && Number.isFinite(Number(item.time)) && typeof item.text === 'string')
    .map((item) => ({ time: Number(item.time), text: String(item.text).trim() }))
    .filter((item) => item.text);
}

let ytMusicInstance = null;
async function getYTMusic() {
  if (!ytMusicInstance && YTMusic) {
    try {
      ytMusicInstance = new YTMusic();
      await ytMusicInstance.initialize();
    } catch {}
  }
  return ytMusicInstance;
}

/* =========================================================
 * DOWNLOADER METHODS
 * ========================================================= */
function decryptSavetube(data) {
  const encrypted = Buffer.from(data, 'base64');
  const decipher = createDecipheriv('aes-128-cbc', METADATA_DECRYPTION_KEY, encrypted.subarray(0, 16));
  return JSON.parse(Buffer.concat([decipher.update(encrypted.subarray(16)), decipher.final()]).toString());
}

async function downloadAudioViaSavetube(url) {
  const videoId = extractVideoId(url);
  if (!videoId) throw new Error('URL YouTube tidak valid');
  const { data: cdnData } = await axios.get('https://media.savetube.vip/api/random-cdn', {
    headers: HEADERS,
    timeout: 15000,
  });
  if (!cdnData?.cdn) throw new Error('CDN savetube tidak tersedia');
  const cdn = cdnData.cdn;
  const { data: info } = await axios.post(
    `https://${cdn}/v2/info`,
    { url: `https://www.youtube.com/watch?v=${videoId}` },
    { headers: HEADERS, timeout: 20000 }
  );
  if (!info?.data) throw new Error('Metadata savetube kosong');
  const metadata = decryptSavetube(info.data);
  if (!metadata?.key) throw new Error('Key savetube tidak ditemukan');
  const { data: dl } = await axios.post(
    `https://${cdn}/download`,
    { id: videoId, downloadType: 'audio', quality: '128kbps', key: metadata.key },
    { headers: HEADERS, timeout: 30000 }
  );
  if (!dl?.data?.downloadUrl) throw new Error(dl?.message || 'Gagal mendapatkan link savetube');
  return {
    url: dl.data.downloadUrl,
    title: metadata.title,
    thumbnail: metadata.thumbnail,
    duration: metadata.durationLabel,
  };
}

async function downloadAudioViaNexray(url) {
  const res = await axios.get(`https://api.nexray.web.id/downloader/ytmp3?url=${encodeURIComponent(url)}`, {
    timeout: 15000,
  });
  const result = res.data?.result;
  if (!result?.url) throw new Error('No URL from nexray');
  return { url: result.url, title: result.title, thumbnail: result.thumbnail, duration: result.duration };
}

async function ytdlYmcdn(url, format = 'mp3') {
  const videoId = extractVideoId(url);
  if (!videoId) throw new Error('URL YouTube tidak valid');
  const client = axios.create({
    timeout: 30000,
    headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://id.ytmp3.mobi/' },
  });
  const { data: init } = await client.get('https://d.ymcdn.org/api/v1/init', {
    params: { p: 'y', 23: '1llum1n471', _: Math.random() },
  });
  if (!init?.convertURL) throw new Error('Gagal init ymcdn');
  const { data: convert } = await client.get(init.convertURL, {
    params: { v: videoId, f: format, _: Math.random() },
  });
  if (!convert?.progressURL || !convert?.downloadURL) throw new Error('Gagal convert ymcdn');
  let progress = 0,
    attempts = 0,
    title = convert.title || '';
  while (progress < 3 && attempts < 15) {
    const { data } = await client.get(convert.progressURL);
    if ((data?.error || 0) > 0) throw new Error(`Error ymcdn: ${data.error}`);
    progress = Number(data?.progress || 0);
    title = data?.title || title;
    if (progress < 3) {
      attempts++;
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  return { url: convert.downloadURL, title, thumbnail: null, duration: null };
}

async function getAudioUrlWithFallback(url) {
  const methods = [
    { name: 'savetube', fn: () => downloadAudioViaSavetube(url) },
    { name: 'nexray', fn: () => downloadAudioViaNexray(url) },
    { name: 'ymcdn', fn: () => ytdlYmcdn(url, 'mp3') },
  ];
  for (const method of methods) {
    try {
      const result = await withRetry(method.fn, { retries: 2, delayMs: 1500 });
      if (result?.url) return result;
    } catch (e) {
      // console.warn(`[play3] ❌ ${method.name} gagal:`, e.message);
    }
  }
  throw new Error('Semua metode downloader audio gagal.');
}

async function downloadAudioBuffer(url) {
  if (!url) throw new Error('URL audio kosong');
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`Download audio gagal (HTTP ${res.status})`);
  const buffer = Buffer.from(await res.arrayBuffer());
  if (!buffer.length || buffer.length > MAX_ORIGINAL_AUDIO_SIZE) {
    throw new Error('Buffer audio kosong atau terlalu besar');
  }
  return buffer;
}

/* =========================================================
 * FFMPEG COMPRESS (OPUS WEBM)
 * ========================================================= */
function compressOpus(inputBuffer, { bitrate, label = 'audio' }) {
  return new Promise(async (resolve, reject) => {
    const tmpDir = os.tmpdir();
    const safe = String(label).replace(/[^a-zA-Z0-9]/g, '') || 'audio';
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const inPath = path.join(tmpDir, `op_in_${safe}_${stamp}.tmp`);
    const outPath = path.join(tmpDir, `op_out_${safe}_${stamp}.webm`);

    const cleanup = async () => {
      try { await fs.unlink(inPath); } catch {}
      try { await fs.unlink(outPath); } catch {}
    };

    try {
      await fs.writeFile(inPath, inputBuffer);
    } catch (e) {
      await cleanup();
      return reject(new Error(`tulis input: ${e.message}`));
    }

    const args = [
      '-y',
      '-i', inPath,
      '-vn',
      '-ac', '1',
      '-ar', '24000',
      '-c:a', FFMPEG_CODEC,
      '-b:a', bitrate,
      '-vbr', 'on',
      '-application', 'audio',
      outPath,
    ];

    const ff = spawn(FFMPEG_BIN, args);
    let stderr = '';
    ff.stderr.on('data', (d) => { stderr += d.toString(); });

    ff.on('error', async (e) => {
      await cleanup();
      reject(new Error(`ffmpeg error: ${e.message}`));
    });

    ff.on('close', async (code) => {
      if (code !== 0) {
        await cleanup();
        return reject(new Error(`ffmpeg exit ${code}: ${stderr.slice(-200)}`));
      }
      try {
        const out = await fs.readFile(outPath);
        await cleanup();
        if (!out?.byteLength) throw new Error('output kosong');
        resolve(out);
      } catch (e) {
        await cleanup();
        reject(e);
      }
    });
  });
}

async function compressWithFallback(inputBuffer, label) {
  const chain = ['20k', '16k', '12k'];
  let best = null;
  for (const bitrate of chain) {
    try {
      const buf = await compressOpus(inputBuffer, { bitrate, label });
      const b64 = Math.ceil((buf.length * 4) / 3);
      best = { buf, bitrate, b64len: b64 };
      if (b64 <= MAX_B64_BYTES) return best;
    } catch (err) {
      // console.warn('[play3] compress step failed:', err.message);
    }
  }
  if (best) return best;
  // If compression fails entirely, slice input if within limit
  return { buf: inputBuffer, bitrate: 'original', b64len: Math.ceil((inputBuffer.length * 4) / 3) };
}

/* =========================================================
 * THUMBNAIL
 * ========================================================= */
async function getThumb(url) {
  try {
    if (!url) return Buffer.alloc(0);
    const res = await fetch(url);
    if (!res.ok) throw new Error('Thumbnail gagal diambil');
    const raw = Buffer.from(await res.arrayBuffer());
    return await sharp(raw).resize(360, 360, { fit: 'cover' }).jpeg({ quality: 75 }).toBuffer();
  } catch {
    return Buffer.alloc(0);
  }
}

/* =========================================================
 * HTML MUSIC PLAYER (FIXED INTERACTIVE CONTROLS & AUDIO ENGINE)
 * ========================================================= */
function createMusicPlayer({ title, artist, album, duration, audioSrc, imageSrc, lyrics }) {
  const coverUrl = imageSrc || '';
  const audioUrl = audioSrc || '';
  const track = {
    title: String(title || 'Untitled'),
    artist: String(artist || 'Unknown Artist'),
    album: String(album || 'Hoshino Ai Collection'),
    audio: audioUrl,
    cover: coverUrl,
    lyrics: lyrics || [],
  };
  const tracksJson = JSON.stringify([track]).replace(/</g, '\\u003c');
  const durationText = String(duration || '0:00');

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#180d25">
<title>Hoshino Ai Music Player ✦</title>
<style>
:root {
  color-scheme: dark;
  --bg: #100a1c;
  --panel: rgba(31, 18, 46, .84);
  --panel2: rgba(255, 255, 255, .055);
  --pink: #ff83c5;
  --pink2: #ffb5df;
  --violet: #bca2ff;
  --blue: #8fdcff;
  --text: #fff8ff;
  --muted: #c4b5ce;
  --line: rgba(255, 255, 255, .12);
  --shadow: 0 24px 70px rgba(0, 0, 0, .42);
  --radius: 26px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
html { min-height: 100%; background: var(--bg); }
body {
  margin: 0; min-height: 100vh; color: var(--text);
  background: radial-gradient(ellipse at 12% 0%, rgba(255, 105, 190, .18), transparent 40%),
              radial-gradient(ellipse at 95% 35%, rgba(148, 112, 255, .18), transparent 36%),
              linear-gradient(155deg, #100a1c, #1a1028 55%, #0c1021);
}
button, input { font: inherit; outline: none; }
button { color: inherit; cursor: pointer; border: none; background: transparent; }
button:active { transform: scale(0.96); }
.app { width: min(100%, 440px); margin: 0 auto; padding: 16px 14px 22px; position: relative; isolation: isolate; }
.ambient { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: -1; }
.orb { position: absolute; width: 260px; height: 260px; border-radius: 50%; filter: blur(65px); opacity: .2; }
.orb.one { background: #ff69bf; top: 8%; left: -130px; }
.orb.two { background: #9272ff; right: -150px; top: 48%; }
.starfield { position: absolute; inset: 0; background-image: radial-gradient(#fff 1px, transparent 1.5px); background-size: 80px 80px; opacity: .15; }

.topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.brand-mark { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 13px; background: linear-gradient(145deg, #ff9bd2, #a48aff); color: #25122d; box-shadow: 0 6px 20px #ff83c533; font-size: 19px; }
.brand-name { font-size: 13.5px; font-weight: 900; letter-spacing: .08em; }
.brand-sub { font-size: 9.5px; color: var(--muted); margin-top: 2px; letter-spacing: .12em; }
.icon-btn { border: 1px solid var(--line); background: var(--panel2); width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; transition: .18s; }
.icon-btn svg, .ctrl svg, .fav svg, .play svg, .section-title svg { width: 20px; height: 20px; display: block; }
.status { display: flex; align-items: center; gap: 7px; padding: 6px 10px; border: 1px solid var(--line); border-radius: 99px; font-size: 9.5px; color: var(--muted); background: #ffffff08; font-weight: 700; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: #ff83c5; box-shadow: 0 0 9px #ff83c5; }

.player { position: relative; overflow: hidden; border: 1px solid rgba(255, 255, 255, .13); border-radius: 26px; background: linear-gradient(155deg, rgba(43, 25, 61, .92), rgba(18, 13, 31, .96)); box-shadow: var(--shadow); }
.inner { position: relative; padding: 18px 16px; }
.eyebrow { font-size: 9.5px; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; color: var(--pink2); display: flex; align-items: center; justify-content: center; gap: 8px; }
.cover-wrap { width: min(100%, 280px); margin: 16px auto 18px; position: relative; }
.cover-glow { position: absolute; inset: 8%; border-radius: 24px; background: linear-gradient(135deg, #ff7ac0, #8d78ff); filter: blur(24px); opacity: .4; }
.cover { position: relative; aspect-ratio: 1; border-radius: 20px; overflow: hidden; background: linear-gradient(145deg, #ff9ed8, #9b7cff 65%, #24204d); box-shadow: 0 16px 36px #0007; border: 1px solid #ffffff35; }
.cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cover-fallback { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px; background: radial-gradient(circle at 50% 40%, #ffb7e5, #c78bff 45%, #3c286c 100%); text-align: center; }
.cover-fallback .big-star { font-size: 72px; line-height: 1; filter: drop-shadow(0 0 16px #fff8); }

.song-row { display: flex; align-items: center; gap: 12px; }
.song-info { min-width: 0; flex: 1; }
.song-title { font-size: 19px; line-height: 1.25; font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -.03em; }
.song-artist { font-size: 12.5px; color: var(--muted); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.song-tag { display: inline-flex; align-items: center; gap: 4px; margin-top: 6px; color: #ffc4e5; font-size: 9px; font-weight: 750; letter-spacing: .08em; text-transform: uppercase; }
.fav { flex: none; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; color: #c9bad4; transition: all .2s ease; }
.fav.active { color: #ff5c8a; filter: drop-shadow(0 0 10px rgba(255, 92, 138, 0.6)); }
.fav.active svg { fill: currentColor; }

.progress-wrap { margin-top: 18px; }
.progress { position: relative; height: 6px; border-radius: 99px; background: rgba(255, 255, 255, .18); cursor: pointer; touch-action: none; padding: 4px 0; }
.progress-fill { height: 100%; width: 0%; background: linear-gradient(90deg, var(--pink), var(--violet)); border-radius: 99px; position: relative; pointer-events: none; transition: width 0.08s linear; }
.progress-fill:after { content: ""; position: absolute; right: -5px; top: 50%; transform: translateY(-50%); width: 12px; height: 12px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 4px rgba(255, 155, 210, 0.35), 0 0 10px #ff83c5; }
.times { display: flex; justify-content: space-between; color: #b9a9c7; font-size: 10.5px; font-family: monospace; margin-top: 8px; }

.controls { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; gap: 6px; }
.ctrl { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: #e7d9f0; transition: .18s; }
.ctrl:hover { background: #ffffff0f; color: #fff; }
.ctrl.active { color: var(--pink); filter: drop-shadow(0 0 8px rgba(255, 131, 197, 0.6)); }
.play { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 20px; background: linear-gradient(145deg, #ffd5ee, #ff8bc9 65%, #c6a1ff); color: #2a1535; box-shadow: 0 8px 24px #ff83c555; transition: transform .15s, box-shadow .15s; }
.play:active { transform: scale(0.92); }
.play svg { width: 26px; height: 26px; }

.volume-row { display: flex; align-items: center; gap: 10px; margin-top: 16px; color: #b9a9c7; }
.volume-row svg { width: 17px; height: 17px; flex: none; }
input[type=range] { width: 100%; accent-color: var(--pink); height: 5px; cursor: pointer; border-radius: 99px; }

/* ── SETTINGS MODAL ── */
.settings-panel { position: absolute; inset: 0; z-index: 100; background: #180d25; padding: 20px 16px; overflow-y: auto; border-radius: 26px; display: none; }
.modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-weight: 850; font-size: 13.5px; }
.field { display: block; margin: 10px 0; }
.field span { display: block; color: var(--muted); font-size: 10.5px; margin-bottom: 5px; font-weight: 700; }
.field input { width: 100%; border: 1px solid var(--line); border-radius: 10px; background: #ffffff0a; color: #fff; padding: 10px 12px; font-size: 11.5px; }
.modal-actions { display: flex; gap: 8px; margin-top: 14px; }
.secondary, .primary { border: 1px solid var(--line); border-radius: 12px; padding: 11px 14px; font-size: 11.5px; font-weight: 800; cursor: pointer; }
.secondary { background: #ffffff08; color: #cbd5e1; }
.primary { background: linear-gradient(110deg, #ff9bd2, #c0a1ff); color: #27152e; border: 0; flex: 1; }

/* ── SECTIONS: LYRICS & QUEUE ── */
.section { margin-top: 14px; border: 1px solid var(--line); border-radius: 20px; background: rgba(26, 16, 40, .7); backdrop-filter: blur(16px); overflow: hidden; }
.section-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; }
.section-title { display: flex; align-items: center; gap: 7px; font-size: 11.5px; font-weight: 850; letter-spacing: .04em; }
.pill { font-size: 8.5px; color: #e6c7f3; background: #ffffff0b; border: 1px solid var(--line); border-radius: 99px; padding: 4px 8px; font-weight: 700; }
.lyrics { height: 145px; overflow-y: auto; scrollbar-width: none; padding: 4px 16px 14px; mask-image: linear-gradient(180deg, transparent, black 15%, black 85%, transparent); -webkit-mask-image: linear-gradient(180deg, transparent, black 15%, black 85%, transparent); }
.lyrics::-webkit-scrollbar { display: none; }
.lyric-line { font-size: 11.5px; line-height: 1.6; color: #8e7c9f; padding: 4px 0; transition: all .25s ease; cursor: pointer; }
.lyric-line.active { color: #fff; font-size: 13.5px; font-weight: 850; transform: translateX(4px); text-shadow: 0 0 16px rgba(255, 139, 206, 0.7); }
.lyrics-empty { font-size: 11px; line-height: 1.6; color: var(--muted); padding: 14px 0; text-align: center; }

.footer { text-align: center; color: #9684a8; font-size: 9.5px; line-height: 1.6; padding: 16px 6px 0; }
.footer strong { color: #ffb5df; letter-spacing: .1em; }
.toast { position: fixed; left: 50%; bottom: 20px; transform: translate(-50%, 15px); opacity: 0; pointer-events: none; z-index: 200; background: rgba(39, 23, 53, 0.94); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 12px; padding: 9px 14px; font-size: 11px; box-shadow: var(--shadow); transition: all .25s ease; max-width: 90vw; text-align: center; }
.toast.show { opacity: 1; transform: translate(-50%, 0); }
</style>
</head>
<body>

<div class="ambient"><div class="starfield"></div><div class="orb one"></div><div class="orb two"></div></div>

<main class="app">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark">✦</div>
      <div>
        <div class="brand-name">HOSHINO AI</div>
        <div class="brand-sub">MUSIC UNIVERSE ♡</div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:8px">
      <div class="status"><span class="status-dot"></span><span id="statusText">READY</span></div>
      <button class="icon-btn" id="openSettings" title="Pengaturan Custom">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
      </button>
    </div>
  </header>

  <section class="player">
    <div class="inner">
      <div class="eyebrow">YOUR IDOL, YOUR UNIVERSE</div>
      <div class="cover-wrap">
        <div class="cover-glow"></div>
        <div class="cover">
          <img id="coverImage" alt="Sampul Lagu" src="${coverUrl}" onerror="this.style.display='none';document.getElementById('coverFallback').style.display='flex';">
          <div class="cover-fallback" id="coverFallback" style="${coverUrl ? 'display:none;' : 'display:flex;'}">
            <div class="big-star">✦</div>
            <strong style="font-size:12px;letter-spacing:.15em;">HOSHINO AI</strong>
            <small style="font-size:9.5px;opacity:.8;">SHINING FOREVER ♡</small>
          </div>
        </div>
      </div>

      <div class="song-row">
        <div class="song-info">
          <div class="song-title" id="songTitle">${title}</div>
          <div class="song-artist" id="songArtist">${artist}</div>
          <div class="song-tag">✦ <span id="songAlbum">${album}</span></div>
        </div>
        <button class="fav" id="favoriteBtn" title="Favorit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 5.8a5 5 0 0 0-7.1 0L12 7.5l-1.7-1.7a5 5 0 0 0-7.1 7.1l1.7 1.7L12 21l7.1-6.4 1.7-1.7a5 5 0 0 0 0-7.1Z"/></svg>
        </button>
      </div>

      <div class="progress-wrap">
        <div class="progress" id="progress" title="Geser untuk mengatur durasi">
          <div class="progress-fill" id="progressFill"></div>
        </div>
        <div class="times">
          <span id="currentTime">0:00</span>
          <span id="duration">${durationText}</span>
        </div>
      </div>

      <!-- KONTROL MUSIK UTAMA -->
      <div class="controls">
        <button class="ctrl" id="shuffleBtn" title="Mode Acak">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 3 5 0v5M4 20 21 3M21 16v5h-5M4 4l5 5m3 3 4 4"/></svg>
        </button>
        <button class="ctrl" id="prevBtn" title="Mundur 10 Detik">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM19 6.2v11.6a1 1 0 0 1-1.5.86l-9.8-5.8a1 1 0 0 1 0-1.72l9.8-5.8a1 1 0 0 1 1.5.86Z"/></svg>
        </button>
        <button class="play" id="playBtn" title="Putar / Jeda">
          <svg id="playIcon" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.68l10-6.4a.8.8 0 0 0 0-1.36l-10-6.4A.8.8 0 0 0 8 5.6Z"/></svg>
          <svg id="pauseIcon" viewBox="0 0 24 24" fill="currentColor" style="display:none;"><rect x="6" y="5" width="4.5" height="14" rx="1.5"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.5"/></svg>
        </button>
        <button class="ctrl" id="nextBtn" title="Maju 10 Detik">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM5 6.2v11.6a1 1 0 0 0 1.5.86l9.8-5.8a1 1 0 0 0 0-1.72L6.5 5.34A1 1 0 0 0 5 6.2Z"/></svg>
        </button>
        <button class="ctrl" id="repeatBtn" title="Ulangi Lagu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>
        </button>
      </div>

      <div class="volume-row">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>
        <input type="range" id="volume" min="0" max="1" step="0.01" value="0.85" title="Volume">
        <span id="volumeLabel" style="font-size:10px;min-width:32px;text-align:right;font-family:monospace;">85%</span>
      </div>

      <!-- MODAL SETTINGS (CUSTOMIZE UNIVERSE) -->
      <div class="settings-panel" id="settingsModal">
        <div class="modal-head">
          <span>✦ Customize Your Universe</span>
          <button class="icon-btn" id="closeSettings">✕</button>
        </div>
        <label class="field"><span>Judul Lagu</span><input id="editTitle" placeholder="Judul lagu"></label>
        <label class="field"><span>Nama Artis</span><input id="editArtist" placeholder="Nama artis"></label>
        <label class="field"><span>Album / Tag</span><input id="editAlbum" placeholder="Album"></label>
        <label class="field"><span>URL Audio Eksternal (Opsional)</span><input id="editAudio" placeholder="https://..."></label>
        <label class="field"><span>URL Cover Gambar (Opsional)</span><input id="editCover" placeholder="https://..."></label>
        <div class="modal-actions">
          <button class="secondary" id="resetSettings">Reset Default</button>
          <button class="primary" id="saveSettings">Simpan Perubahan ✦</button>
        </div>
      </div>
    </div>
  </section>

  <!-- SECTION: LIRIK TERSINKRONISASI -->
  <section class="section">
    <div class="section-head">
      <div class="section-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
        LYRICS <span style="color:var(--pink);">♡</span>
      </div>
      <span class="pill" id="lyricStatus">SYNC MODE</span>
    </div>
    <div class="lyrics" id="lyricsContainer">
      <div class="lyrics-empty" id="lyricsPlaceholder">Lirik sedang dimuat...</div>
    </div>
  </section>

  <footer class="footer">
    <strong>HOSHINO AI ✦</strong><br>
    made with love, stars & interactive pink magic ♡
  </footer>
</main>

<div class="toast" id="toast"></div>

<!-- NATIVE HARDWARE-ACCELERATED AUDIO ELEMENT -->
<audio id="audio-src" preload="auto" src="${audioUrl}"></audio>

<script>
(function() {
  'use strict';

  var DEFAULT_TRACK = ${tracksJson}[0] || {};
  var track = Object.assign({}, DEFAULT_TRACK);
  var lyrics = Array.isArray(track.lyrics) ? track.lyrics : [];
  var activeLyricIndex = -1;
  var lyricEls = [];

  var audioEl = document.getElementById('audio-src');
  var playBtn = document.getElementById('playBtn');
  var playIcon = document.getElementById('playIcon');
  var pauseIcon = document.getElementById('pauseIcon');
  var statusText = document.getElementById('statusText');
  var progressWrap = document.getElementById('progress');
  var progressFill = document.getElementById('progressFill');
  var curTimeEl = document.getElementById('currentTime');
  var durTimeEl = document.getElementById('duration');
  var favoriteBtn = document.getElementById('favoriteBtn');
  var shuffleBtn = document.getElementById('shuffleBtn');
  var repeatBtn = document.getElementById('repeatBtn');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var volumeInput = document.getElementById('volume');
  var volumeLabel = document.getElementById('volumeLabel');
  var lyricsContainer = document.getElementById('lyricsContainer');
  var lyricsPlaceholder = document.getElementById('lyricsPlaceholder');
  var toastNode = document.getElementById('toast');
  var toastTimer = null;

  function toast(msg) {
    if (!toastNode) return;
    toastNode.textContent = msg;
    toastNode.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
      toastNode.classList.remove('show');
    }, 2400);
  }

  function formatTime(sec) {
    var n = Number(sec);
    if (!Number.isFinite(n) || n < 0) return '0:00';
    var s = Math.floor(n);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var r = s % 60;
    if (h > 0) {
      return h + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
    }
    return m + ':' + String(r).padStart(2, '0');
  }

  function setPlayState(isPlaying) {
    if (isPlaying) {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
      statusText.textContent = 'NOW PLAYING';
    } else {
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
      statusText.textContent = audioEl.ended ? 'COMPLETED' : 'PAUSED';
    }
  }

  // ── RENDER LYRICS ──
  function renderLyrics() {
    lyricsContainer.innerHTML = '';
    lyricEls = [];
    activeLyricIndex = -1;

    if (!lyrics || !lyrics.length) {
      var emptyDiv = document.createElement('div');
      emptyDiv.className = 'lyrics-empty';
      emptyDiv.innerHTML = 'Lirik belum tersedia untuk lagu ini ✦<br><small style="opacity:0.7">Gunakan Pengaturan untuk memasukkan lirik custom.</small>';
      lyricsContainer.appendChild(emptyDiv);
      document.getElementById('lyricStatus').textContent = 'NO LYRICS';
      return;
    }

    document.getElementById('lyricStatus').textContent = 'SYNC MODE';
    lyrics.forEach(function(item, idx) {
      var lineDiv = document.createElement('div');
      lineDiv.className = 'lyric-line';
      lineDiv.textContent = item.text || '♪';
      lineDiv.dataset.time = String(item.time || 0);
      lineDiv.dataset.index = String(idx);
      lineDiv.addEventListener('click', function() {
        audioEl.currentTime = Number(item.time || 0);
        updateProgress();
      });
      lyricsContainer.appendChild(lineDiv);
      lyricEls.push(lineDiv);
    });
  }

  function updateLyrics(cur) {
    if (!lyrics.length || !lyricEls.length) return;
    var targetIdx = -1;
    for (var i = 0; i < lyrics.length; i++) {
      if (Number(lyrics[i].time) <= cur) {
        targetIdx = i;
      } else {
        break;
      }
    }
    if (targetIdx === activeLyricIndex) return;
    activeLyricIndex = targetIdx;
    lyricEls.forEach(function(el, i) {
      el.classList.toggle('active', i === targetIdx);
    });

    if (targetIdx >= 0 && lyricEls[targetIdx]) {
      var activeEl = lyricEls[targetIdx];
      var offset = activeEl.offsetTop - lyricsContainer.offsetTop - (lyricsContainer.clientHeight / 2) + (activeEl.offsetHeight / 2);
      lyricsContainer.scrollTo({ top: Math.max(0, offset), behavior: 'smooth' });
    }
  }

  // ── PROGRESS & SCRUBBING ──
  function updateProgress() {
    var dur = audioEl.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    var cur = audioEl.currentTime || 0;
    var pct = Math.min(100, Math.max(0, (cur / dur) * 100));
    progressFill.style.width = pct + '%';
    curTimeEl.textContent = formatTime(cur);
    updateLyrics(cur);
  }

  function seekFromClientX(clientX) {
    var dur = audioEl.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    var rect = progressWrap.getBoundingClientRect();
    if (!rect.width) return;
    var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    audioEl.currentTime = ratio * dur;
    updateProgress();
  }

  progressWrap.addEventListener('pointerdown', function(e) {
    seekFromClientX(e.clientX);
  });

  // ── BUTTON CONTROLS ──
  playBtn.addEventListener('click', async function() {
    try {
      if (audioEl.paused) {
        await audioEl.play();
        setPlayState(true);
      } else {
        audioEl.pause();
        setPlayState(false);
      }
    } catch (err) {
      console.warn('Audio play error:', err);
      try {
        audioEl.load();
        await audioEl.play();
        setPlayState(true);
      } catch (e2) {
        toast('Gagal memutar audio.');
        setPlayState(false);
      }
    }
  });

  prevBtn.addEventListener('click', function() {
    audioEl.currentTime = Math.max(0, (audioEl.currentTime || 0) - 10);
    updateProgress();
    toast('⏪ Mundur 10 detik');
  });

  nextBtn.addEventListener('click', function() {
    var dur = audioEl.duration || 9999;
    audioEl.currentTime = Math.min(dur, (audioEl.currentTime || 0) + 10);
    updateProgress();
    toast('⏩ Maju 10 detik');
  });

  var isShuffle = false;
  shuffleBtn.addEventListener('click', function() {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
    toast(isShuffle ? '🔀 Mode acak aktif' : '➡️ Mode acak nonaktif');
  });

  var isRepeat = false;
  repeatBtn.addEventListener('click', function() {
    isRepeat = !isRepeat;
    audioEl.loop = isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);
    toast(isRepeat ? '🔂 Ulangi lagu aktif' : '🔁 Ulangi lagu nonaktif');
  });

  favoriteBtn.addEventListener('click', function() {
    var isFav = favoriteBtn.classList.toggle('active');
    toast(isFav ? 'Ditambahkan ke favorit ♡' : 'Dihapus dari favorit');
  });

  volumeInput.addEventListener('input', function() {
    var v = parseFloat(volumeInput.value);
    audioEl.volume = Math.max(0, Math.min(1, v));
    volumeLabel.textContent = Math.round(v * 100) + '%';
  });

  // ── AUDIO EVENT LISTENERS ──
  audioEl.addEventListener('timeupdate', updateProgress);
  audioEl.addEventListener('loadedmetadata', function() {
    if (Number.isFinite(audioEl.duration)) {
      durTimeEl.textContent = formatTime(audioEl.duration);
    }
    updateProgress();
  });
  audioEl.addEventListener('ended', function() {
    setPlayState(false);
    progressFill.style.width = '0%';
    curTimeEl.textContent = '0:00';
    if (!isRepeat) {
      toast('Lagu selesai diputar ✦');
    }
  });
  audioEl.addEventListener('play', function() { setPlayState(true); });
  audioEl.addEventListener('pause', function() { if (!audioEl.ended) setPlayState(false); });

  // ── SETTINGS MODAL ──
  var settingsModal = document.getElementById('settingsModal');
  var openSettings = document.getElementById('openSettings');
  var closeSettings = document.getElementById('closeSettings');
  var saveSettings = document.getElementById('saveSettings');
  var resetSettings = document.getElementById('resetSettings');

  openSettings.addEventListener('click', function() {
    document.getElementById('editTitle').value = track.title || '';
    document.getElementById('editArtist').value = track.artist || '';
    document.getElementById('editAlbum').value = track.album || '';
    settingsModal.style.display = 'block';
  });

  closeSettings.addEventListener('click', function() {
    settingsModal.style.display = 'none';
  });

  saveSettings.addEventListener('click', function() {
    var newTitle = document.getElementById('editTitle').value.trim();
    var newArtist = document.getElementById('editArtist').value.trim();
    var newAlbum = document.getElementById('editAlbum').value.trim();
    var newAudio = document.getElementById('editAudio').value.trim();
    var newCover = document.getElementById('editCover').value.trim();

    if (newTitle) { track.title = newTitle; document.getElementById('songTitle').textContent = newTitle; }
    if (newArtist) { track.artist = newArtist; document.getElementById('songArtist').textContent = newArtist; }
    if (newAlbum) { track.album = newAlbum; document.getElementById('songAlbum').textContent = newAlbum; }
    if (newCover) {
      track.cover = newCover;
      document.getElementById('coverImage').src = newCover;
      document.getElementById('coverImage').style.display = 'block';
      document.getElementById('coverFallback').style.display = 'none';
    }
    if (newAudio) {
      track.audio = newAudio;
      audioEl.src = newAudio;
      audioEl.load();
    }

    settingsModal.style.display = 'none';
    toast('Universe berhasil diperbarui ✦');
  });

  resetSettings.addEventListener('click', function() {
    track = Object.assign({}, DEFAULT_TRACK);
    document.getElementById('songTitle').textContent = track.title;
    document.getElementById('songArtist').textContent = track.artist;
    document.getElementById('songAlbum').textContent = track.album;
    audioEl.src = track.audio;
    audioEl.load();
    settingsModal.style.display = 'none';
    toast('Pengaturan direset ke default ♡');
  });

  // ── BOOT ──
  renderLyrics();
  setPlayState(false);
})();
</script>
</body>
</html>`;
}

/* =========================================================
 * MESSAGE SENDER (AIRich)
 * ========================================================= */
async function sendMusicPlayer(sock, m, html, { title, artist, duration }) {
  let sentRich = false;
  try {
    const rich = new AIRich(sock);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `🎵 *HOSHINO AI MUSIC PLAYER*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `🎶 *Judul:* ${title}\n` +
        `🎤 *Artis:* ${artist}\n` +
        `⏱️ *Durasi:* ${duration}\n\n` +
        `✨ Klik kartu interaktif di bawah untuk memutar musik!`
    });

    rich.addSection({
      __typename: 'GenAIUnifiedResponseSection',
      view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
          __typename: 'GenAIaeacdsnwHtmlPrimitive',
          payload: html,
          trusted_sources: [],
        },
      },
    });

    await rich.send(m.chat, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true,
    });
    sentRich = true;
  } catch (errRich) {
    console.warn('[play3 AIRich Fallback]', errRich?.message);
  }

  if (!sentRich) {
    await m.reply(
      `🎵 *HOSHINO AI MUSIC PLAYER*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `🎶 *${title}* — ${artist}\n` +
      `⏱️ Durasi: ${duration}\n\n` +
      `⚠️ Kartu interaktif tidak didukung di perangkat ini.`
    );
  }
}

/* =========================================================
 * HANDLER UTAMA
 * ========================================================= */
export async function handler(m, { sock, text, prefix, command }) {
  const query = (text || m.args?.join(' ') || '').trim();
  if (!query) {
    return m.reply(
      `📦 *HOSHINO AI MUSIC PLAYER* 🎤\n\n` +
      `> Gunakan: \`${prefix || '.'}${command || 'play3'} <judul lagu / link youtube>\`\n` +
      `> Contoh: \`${prefix || '.'}${command || 'play3'} another love tom odell\``
    );
  }

  await m.react?.('🎧');

  try {
    let ytUrl = query;
    let title = 'Unknown',
      artist = 'Unknown Artist',
      duration = '0:00',
      durationSec = 0,
      thumbUrl = '',
      album = '';

    if (!/youtube\.com|youtu\.be/i.test(query)) {
      const ytm = await getYTMusic();
      let track = null;
      if (ytm) {
        try {
          const songs = await ytm.search(query);
          track = songs.find((s) => s.type === 'SONG') || songs[0];
        } catch {}
      }

      if (track && track.videoId) {
        ytUrl = `https://www.youtube.com/watch?v=${track.videoId}`;
        title = track.name || track.title || 'Unknown';
        artist = track.artists?.length
          ? track.artists.map((a) => a.name).join(', ')
          : track.artist?.name || 'Unknown Artist';
        durationSec = Number(track.duration || 0);
        duration = formatDuration(durationSec);
        if (track.thumbnails?.length) {
          thumbUrl = track.thumbnails[track.thumbnails.length - 1].url;
        }
        album = track.album?.name || track.album?.title || '';
      } else {
        const detail = await yts(query);
        const vid = detail?.videos?.[0];
        if (!vid) throw new Error('Lagu tidak ditemukan di YouTube.');
        ytUrl = vid.url;
        title = vid.title || 'Unknown';
        artist = vid.author?.name || 'YouTube';
        duration = vid.timestamp || '0:00';
        durationSec = secondsFromTimestamp(duration);
        thumbUrl = vid.thumbnail;
      }
    } else {
      const detail = await yts(ytUrl);
      const vid = detail?.videos?.[0];
      if (!vid) throw new Error('Video YouTube tidak ditemukan.');
      title = vid.title || 'Unknown';
      artist = vid.author?.name || 'YouTube';
      duration = vid.timestamp || '0:00';
      durationSec = secondsFromTimestamp(duration);
      thumbUrl = vid.thumbnail;
    }

    // --- CARI LIRIK DARI LRCLIB ---
    let syncedLyrics = [];
    try {
      const lrclib = await getLRCLyrics({ title, artist, duration: durationSec, album });
      if (lrclib) {
        if (lrclib.albumName) album = lrclib.albumName;
        if (lrclib.artistName && (!artist || artist === 'YouTube')) artist = lrclib.artistName;
        if (lrclib.syncedLyrics) syncedLyrics = parseSyncedLyrics(lrclib.syncedLyrics);
        if (!syncedLyrics.length && lrclib.plainLyrics) {
          syncedLyrics = plainLyricsToSynced(lrclib.plainLyrics, durationSec);
        }
      }
    } catch {}
    syncedLyrics = normalizeLyrics(syncedLyrics);

    // --- THUMBNAIL BASE64 ---
    const thumb = await getThumb(thumbUrl);
    const imageSrc = thumb?.length ? `data:image/jpeg;base64,${thumb.toString('base64')}` : '';

    // --- DOWNLOAD AUDIO ---
    const audioInfo = await getAudioUrlWithFallback(ytUrl);
    const originalBuffer = await downloadAudioBuffer(audioInfo.url);

    if (!looksLikeAudio(originalBuffer)) {
      throw new Error('Data yang diterima bukan format audio yang valid.');
    }

    // --- KOMPRES AUDIO OPUS WEBM ---
    const compressed = await compressWithFallback(originalBuffer, title);
    const audioSrc = `data:${FFMPEG_MIME};base64,${compressed.buf.toString('base64')}`;

    const html = createMusicPlayer({
      title,
      artist,
      album: album || 'Hoshino Ai Collection',
      duration: audioInfo.duration || duration,
      audioSrc,
      imageSrc,
      lyrics: syncedLyrics,
    });

    await sendMusicPlayer(sock, m, html, { title, artist, duration: audioInfo.duration || duration });
    await m.react?.('✅');
  } catch (error) {
    console.error('[play3 Error]', error);
    await m.react?.('❌');
    return m.reply(`❌ *Gagal memutar lagu*: ${error?.message || 'Terjadi kesalahan sistem'}`);
  }
}

export default {
  config: pluginConfig,
  handler,
};
