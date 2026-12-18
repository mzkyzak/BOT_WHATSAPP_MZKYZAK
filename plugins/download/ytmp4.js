/**
 * ytmp4.js — YouTube Video & Audio Downloader (Multi-Engine & Auto-Remux)
 *
 * Engine Fallbacks:
 * 1. BTCH / YtDownloader (720p HD MP4 & 128k MP3) — Cepat & Bebas Rate-limit 429
 * 2. Nexray Downloader API (api.nexray.web.id)
 * 3. Savetube VIP (AES-128-CBC Decryption)
 *
 * Video Sanitization:
 * - FFmpeg auto-detect (@ffmpeg-installer/ffmpeg)
 * - Remuxing H.264 + AAC + faststart agar kompatibel dengan WhatsApp player.
 *
 * Fitur:
 * - .ytmp4 <url>            : Download video langsung
 * - .ytmp4 video <url>      : Download video langsung
 * - .ytmp4 audio <url>      : Download audio MP3
 * - .ytmp4 thumbnail <url>  : Ambil thumbnail HD + detail video
 * - .ytmp4 menu <url>       : Tampilkan menu interaktif
 */

import axios from "axios";
import { createDecipheriv } from "crypto";
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import btch from "btch-downloader";
import { saluranCtx } from "../../src/lib/mzkyzak-context.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "ytmp4",
  alias: ["youtubemp4", "ytvideo", "ytv"],
  category: "download",
  description: "Download video atau audio YouTube kualitas tinggi",
  usage: ".ytmp4 <url>",
  example: ".ytmp4 https://youtube.com/watch?v=xxx",
  cooldown: 10,
  energi: 2,
  isEnabled: true,
};

const YOUTUBE_ID_REGEX =
  /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|shorts\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;

function extractVideoId(url) {
  return String(url || "").match(YOUTUBE_ID_REGEX)?.[1] || null;
}

function formatDuration(seconds) {
  if (!seconds) return "Unknown";
  const num = Number(seconds);
  if (isNaN(num)) return String(seconds);
  const h = Math.floor(num / 3600);
  const m = Math.floor((num % 3600) / 60);
  const s = Math.floor(num % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// ── RESOLVE FFMPEG PATH ────────────────────────────────────────────────────────
let FFMPEG_BIN = "ffmpeg";
try {
  const req = (await import("module")).createRequire(import.meta.url);
  const installed = req("@ffmpeg-installer/ffmpeg");
  if (installed?.path) FFMPEG_BIN = installed.path;
} catch {}

// ── VALIDASI BUFFER VIDEO ───────────────────────────────────────────────────────
function isValidVideoBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 50 * 1024) return false;
  const headHex = buf.subarray(0, 32).toString("hex").toLowerCase();
  const headStr = buf.subarray(0, 200).toString("utf8").toLowerCase();
  if (
    headStr.includes("<html") ||
    headStr.includes("<!doctype") ||
    headStr.includes("error 50") ||
    headStr.includes("cloudflare")
  ) {
    return false;
  }
  const isMp4 = buf.subarray(4, 8).toString("ascii") === "ftyp";
  const isWebm = headHex.startsWith("1a45dfa3");
  return isMp4 || isWebm;
}

// ── REMUX PAKSA KE H.264/AAC + FASTSTART ────────────────────────────────────────
async function remuxVideoBuffer(buffer) {
  const tmpDir = os.tmpdir();
  const tag = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const inPath = path.join(tmpDir, `ytmp4_in_${tag}.tmp`);
  const outPath = path.join(tmpDir, `ytmp4_out_${tag}.mp4`);

  await fs.promises.writeFile(inPath, buffer);

  try {
    // 1. Coba remux cepat (stream copy + faststart)
    let remuxSuccess = false;
    try {
      await new Promise((resolve, reject) => {
        const ff = spawn(FFMPEG_BIN, [
          "-y",
          "-i", inPath,
          "-c", "copy",
          "-movflags", "+faststart",
          outPath,
        ]);
        ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`Exit ${code}`))));
        ff.on("error", reject);
      });

      const stat = await fs.promises.stat(outPath);
      if (stat.size > 10 * 1024) remuxSuccess = true;
    } catch {}

    // 2. Jika copy gagal, encode ulang standar H.264 / AAC
    if (!remuxSuccess) {
      await new Promise((resolve, reject) => {
        const ff = spawn(FFMPEG_BIN, [
          "-y",
          "-i", inPath,
          "-c:v", "libx264",
          "-preset", "veryfast",
          "-crf", "23",
          "-c:a", "aac",
          "-b:a", "128k",
          "-pix_fmt", "yuv420p",
          "-movflags", "+faststart",
          outPath,
        ]);
        let stderr = "";
        ff.stderr.on("data", (d) => (stderr += d.toString()));
        ff.on("close", (code) => {
          if (code !== 0) return reject(new Error(`FFmpeg exit ${code}: ${stderr.slice(-300)}`));
          resolve();
        });
        ff.on("error", reject);
      });
    }

    const out = await fs.promises.readFile(outPath);
    if (out.length < 10 * 1024) throw new Error("Hasil remux terlalu kecil");
    return out;
  } catch (err) {
    // Fallback kembalikan buffer asli jika remux gagal
    console.warn("[YTMP4 Remux fallback]:", err.message);
    return buffer;
  } finally {
    fs.promises.unlink(inPath).catch(() => {});
    fs.promises.unlink(outPath).catch(() => {});
  }
}

// ── DOWNLOAD BUFFER DENGAN TIMEOUT ──────────────────────────────────────────────
async function downloadBuffer(downloadUrl, referer = "https://id.ytmp3.mobi/") {
  const response = await axios({
    method: "GET",
    url: downloadUrl,
    responseType: "arraybuffer",
    timeout: 180000,
    maxContentLength: 200 * 1024 * 1024,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      Referer: referer,
      Connection: "keep-alive",
    },
  });

  const buf = Buffer.from(response.data);
  if (!isValidVideoBuffer(buf)) {
    throw new Error("File hasil unduhan bukan video MP4 yang valid.");
  }
  return buf;
}

// ── ENGINE 1: BTCH / YTDOWNLOADER (PALING STABIL & HD) ──────────────────────────
async function downloadViaBtch(url, type = "video") {
  const res = await btch.youtube(url);
  if (!res?.status) throw new Error("Gagal mengambil data dari BTCH Engine");

  const dlUrl = type === "audio" ? res.mp3 || res.mp4 : res.mp4 || res.mp3;
  if (!dlUrl) throw new Error("Link unduhan tidak tersedia dari BTCH Engine");

  return {
    title: res.title || "YouTube Media",
    author: res.author || "YouTube Creator",
    thumbnail: res.thumbnail || null,
    duration: null,
    dl: dlUrl,
    referer: "https://id.ytmp3.mobi/",
  };
}

// ── ENGINE 2: NEXRAY API ────────────────────────────────────────────────────────
async function downloadViaNexray(url, type = "video") {
  const ep =
    type === "audio"
      ? `https://api.nexray.web.id/downloader/ytmp3?url=${encodeURIComponent(url)}`
      : `https://api.nexray.web.id/downloader/ytmp4?url=${encodeURIComponent(url)}&resolusi=360`;

  const { data } = await axios.get(ep, {
    timeout: 30000,
    headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36" },
  });

  if (!data?.status || !data?.result?.url) {
    throw new Error("Gagal mengambil data dari Nexray Engine");
  }

  return {
    title: data.result.title || "YouTube Media",
    author: "YouTube Creator",
    thumbnail: null,
    duration: data.result.duration || null,
    dl: data.result.url,
    referer: "https://api.nexray.web.id/",
  };
}

// ── ENGINE 3: SAVETUBE VIP (AES-128-CBC) ─────────────────────────────────────────
const SAVETUBE_KEY = Buffer.from("C5D58EF67A7584E4A29F6C35BBC4EB12", "hex");
const SAVETUBE_HEADERS = {
  "Content-Type": "application/json",
  Origin: "https://yt.savetube.me",
  Referer: "https://yt.savetube.me/",
  "User-Agent": "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36",
};

function decryptSavetube(data) {
  const encrypted = Buffer.from(data, "base64");
  const decipher = createDecipheriv("aes-128-cbc", SAVETUBE_KEY, encrypted.subarray(0, 16));
  return JSON.parse(
    Buffer.concat([decipher.update(encrypted.subarray(16)), decipher.final()]).toString()
  );
}

async function downloadViaSavetube(url, type = "video") {
  const videoId = extractVideoId(url);
  if (!videoId) throw new Error("ID Video YouTube tidak ditemukan");

  const { data: cdnData } = await axios.get("https://media.savetube.vip/api/random-cdn", {
    headers: SAVETUBE_HEADERS,
    timeout: 10000,
  });
  if (!cdnData?.cdn) throw new Error("CDN Savetube tidak tersedia");
  const cdn = cdnData.cdn;

  const { data: info } = await axios.post(
    `https://${cdn}/v2/info`,
    { url: `https://www.youtube.com/watch?v=${videoId}` },
    { headers: SAVETUBE_HEADERS, timeout: 15000 }
  );
  if (!info?.data) throw new Error("Metadata Savetube kosong");

  const meta = decryptSavetube(info.data);
  if (!meta?.key) throw new Error("Key download Savetube tidak ditemukan");

  const downloadType = type === "audio" ? "audio" : "video";
  const quality = type === "audio" ? "128kbps" : "360";

  const { data: dl } = await axios.post(
    `https://${cdn}/download`,
    { id: videoId, downloadType, quality, key: meta.key },
    { headers: SAVETUBE_HEADERS, timeout: 20000 }
  );

  if (!dl?.data?.downloadUrl) throw new Error(dl?.message || "URL download Savetube tidak ditemukan");

  return {
    title: meta.title || "YouTube Media",
    author: meta.channel_title || "YouTube Creator",
    thumbnail: meta.thumbnail || null,
    duration: meta.duration || null,
    dl: dl.data.downloadUrl,
    referer: "https://yt.savetube.me/",
  };
}

// ── GET VIDEO INFO (METADATA RINGKAS) ───────────────────────────────────────────
async function getVideoInfo(url) {
  const videoId = extractVideoId(url);
  const fallbackThumb = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null;

  try {
    const btchRes = await btch.youtube(url);
    if (btchRes?.status) {
      return {
        title: btchRes.title || "YouTube Video",
        author: btchRes.author || "YouTube Creator",
        thumbnail: btchRes.thumbnail || fallbackThumb,
        duration: null,
      };
    }
  } catch {}

  try {
    const nexRes = await axios.get(
      `https://api.nexray.web.id/downloader/ytmp3?url=${encodeURIComponent(url)}`,
      { timeout: 8000 }
    );
    if (nexRes.data?.status && nexRes.data?.result) {
      return {
        title: nexRes.data.result.title || "YouTube Video",
        author: "YouTube Creator",
        thumbnail: fallbackThumb,
        duration: nexRes.data.result.duration || null,
      };
    }
  } catch {}

  return {
    title: "YouTube Video",
    author: "YouTube Creator",
    thumbnail: fallbackThumb,
    duration: null,
  };
}

// ── CORE MULTI-ENGINE DOWNLOADER ────────────────────────────────────────────────
async function getMediaWithFallback(url, type = "video") {
  const errors = [];

  // Engine 1: Local yt-dlp + ffmpeg (H.264 + AAC untuk WhatsApp)
  try {
    console.log(`[YTMP4] Mencoba Engine 1 (yt-dlp ${type})...`);
    const { ytDlpExtractAudio, ytDlpExtractVideo } = await import("../../lib/awang-ytdlp.js");
    const outPath = type === "video" ? await ytDlpExtractVideo(url) : await ytDlpExtractAudio(url);
    if (outPath && fs.existsSync(outPath)) {
      const buffer = fs.readFileSync(outPath);
      fs.unlink(outPath, () => {});
      return { title: "YouTube Media", buffer };
    }
  } catch (err) {
    errors.push(`yt-dlp: ${err.message}`);
    console.warn(`[YTMP4 Engine 1 yt-dlp Gagal]:`, err.message);
  }

  // Engine 2: BTCH / YtDownloader
  try {
    console.log(`[YTMP4] Mencoba Engine 1 (BTCH ${type})...`);
    const res = await downloadViaBtch(url, type);
    if (res?.dl) {
      const buf =
        type === "video"
          ? await downloadBuffer(res.dl, res.referer)
          : (await axios.get(res.dl, { responseType: "arraybuffer", timeout: 120000 })).data;
      return { ...res, buffer: Buffer.from(buf) };
    }
  } catch (err) {
    errors.push(`BTCH: ${err.message}`);
    console.warn(`[YTMP4 Engine 1 BTCH Gagal]:`, err.message);
  }

  // Engine 2: Nexray API
  try {
    console.log(`[YTMP4] Mencoba Engine 2 (Nexray ${type})...`);
    const res = await downloadViaNexray(url, type);
    if (res?.dl) {
      const buf =
        type === "video"
          ? await downloadBuffer(res.dl, res.referer)
          : (await axios.get(res.dl, { responseType: "arraybuffer", timeout: 120000 })).data;
      return { ...res, buffer: Buffer.from(buf) };
    }
  } catch (err) {
    errors.push(`Nexray: ${err.message}`);
    console.warn(`[YTMP4 Engine 2 Nexray Gagal]:`, err.message);
  }

  // Engine 3: Savetube VIP
  try {
    console.log(`[YTMP4] Mencoba Engine 3 (Savetube ${type})...`);
    const res = await downloadViaSavetube(url, type);
    if (res?.dl) {
      const buf =
        type === "video"
          ? await downloadBuffer(res.dl, res.referer)
          : (await axios.get(res.dl, { responseType: "arraybuffer", timeout: 120000 })).data;
      return { ...res, buffer: Buffer.from(buf) };
    }
  } catch (err) {
    errors.push(`Savetube: ${err.message}`);
    console.warn(`[YTMP4 Engine 3 Savetube Gagal]:`, err.message);
  }

  throw new Error(`Semua server unduhan gagal memproses video (${errors.join("; ")})`);
}

// ── HANDLER ─────────────────────────────────────────────────────────────────────
async function handler(m, extra = {}) {
  const sock = extra.sock || extra.conn || extra.socket || (m && m.sock) || global.conn || global.sock;
  const rawText = extra.text || (m.args ? m.args.join(" ") : "") || m.text || "";
  const prefix = extra.prefix || extra.usedPrefix || m.prefix || ".";

  const cleanText = rawText.trim().replace(/^[./#!\w]+\s*/, "").trim() || rawText.trim();
  const tokens = cleanText.split(/\s+/).filter(Boolean);

  let action = "video";
  let targetUrl = cleanText;

  if (["video", "mp4", "vid"].includes(tokens[0]?.toLowerCase())) {
    action = "video";
    targetUrl = tokens.slice(1).join(" ");
  } else if (["audio", "mp3", "lagu", "musik"].includes(tokens[0]?.toLowerCase())) {
    action = "audio";
    targetUrl = tokens.slice(1).join(" ");
  } else if (["thumb", "thumbnail", "gambar"].includes(tokens[0]?.toLowerCase())) {
    action = "thumbnail";
    targetUrl = tokens.slice(1).join(" ");
  } else if (["menu", "opsi"].includes(tokens[0]?.toLowerCase())) {
    action = "menu";
    targetUrl = tokens.slice(1).join(" ");
  }

  const videoId = extractVideoId(targetUrl);
  if (!targetUrl || !videoId) {
    return m.reply(
      `🎬 *YOUTUBE DOWNLOADER*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `📥 *Cara Penggunaan:*\n` +
      `• \`${prefix}ytmp4 <url>\` — Download video langsung\n` +
      `• \`${prefix}ytmp4 audio <url>\` — Download format audio MP3\n` +
      `• \`${prefix}ytmp4 thumb <url>\` — Ambil thumbnail kualitas HD\n` +
      `• \`${prefix}ytmp4 menu <url>\` — Tampilkan pilihan menu\n\n` +
      `*Contoh:* \`${prefix}ytmp4 https://youtu.be/0YQDqvvsujg\``
    );
  }

  const validUrl = `https://www.youtube.com/watch?v=${videoId}`;
  await m.react("🕕").catch(() => {});

  // ── OPSI MENU / INTERACTIVE LIST ──
  if (action === "menu") {
    try {
      const info = await getVideoInfo(validUrl);
      const title = info.title || "YouTube Video";

      await sock.sendMessage(
        m.chat,
        {
          text: `🎬 *${title}*\n\n⏱️ *ID:* ${videoId}\n\n_Pilih opsi yang kamu inginkan:_`,
          interactiveButtons: [
            {
              name: "single_select",
              buttonParamsJson: JSON.stringify({
                title: "📥 Pilih Format",
                sections: [
                  {
                    title: "Opsi Download YouTube",
                    rows: [
                      {
                        title: "🎬 Download Video MP4",
                        description: "Kirim video resolusi tinggi",
                        id: `${prefix}ytmp4 video ${validUrl}`,
                      },
                      {
                        title: "🎵 Download Audio MP3",
                        description: "Kirim audio jernih 128kbps",
                        id: `${prefix}ytmp4 audio ${validUrl}`,
                      },
                      {
                        title: "🖼️ Thumbnail HD",
                        description: "Kirim gambar thumbnail resolusi tinggi",
                        id: `${prefix}ytmp4 thumb ${validUrl}`,
                      },
                    ],
                  },
                ],
              }),
            },
          ],
        },
        { quoted: m }
      );
      await m.react("✅").catch(() => {});
      return;
    } catch (e) {
      // Fallback ke download video jika menu gagal
      action = "video";
    }
  }

  // ── OPSI THUMBNAIL ──
  if (action === "thumbnail") {
    try {
      const info = await getVideoInfo(validUrl);
      const thumbUrl = info.thumbnail || `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
      const caption =
        `🎬 *${info.title}*\n\n` +
        `👤 *Channel:* ${info.author}\n` +
        `🔗 *Link:* ${validUrl}\n\n` +
        `_via MZKYZAK YouTube Studio_`;

      await sock.sendMessage(m.chat, { image: { url: thumbUrl }, caption }, { quoted: m });
      await m.react("✅").catch(() => {});
      return;
    } catch (err) {
      await m.react("❌").catch(() => {});
      return m.reply(`❌ Gagal mengambil thumbnail: ${err.message}`);
    }
  }

  // ── OPSI AUDIO MP3 ──
  if (action === "audio") {
    try {
      const mediaData = await getMediaWithFallback(validUrl, "audio");
      await sock.sendMessage(
        m.chat,
        {
          audio: mediaData.buffer,
          mimetype: "audio/mpeg",
          fileName: `${mediaData.title || "audio"}.mp3`,
          contextInfo: saluranCtx(),
        },
        { quoted: m }
      );
      await m.react("✅").catch(() => {});
      return;
    } catch (err) {
      await m.react("❌").catch(() => {});
      return m.reply(`❌ *Gagal download audio:*\n\n_${err.message}_`);
    }
  }

  // ── OPSI VIDEO MP4 (DEFAULT) ──
  try {
    const videoData = await getMediaWithFallback(validUrl, "video");
    const title = videoData.title || "YouTube Video";
    const author = videoData.author || "YouTube Creator";
    const rawBuffer = videoData.buffer;

    console.log(`[YTMP4] Berhasil mengunduh raw video: ${(rawBuffer.length / 1024 / 1024).toFixed(2)} MB`);
    console.log(`[YTMP4] Melakukan remux video agar kompatibel dengan WhatsApp...`);

    const finalBuffer = await remuxVideoBuffer(rawBuffer);
    const sizeMb = (finalBuffer.length / 1024 / 1024).toFixed(2);
    console.log(`[YTMP4] Video siap dikirim: ${sizeMb} MB`);

    const caption =
      `🎬 *${title}*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `👤 *Channel:* ${author}\n` +
      `📦 *Ukuran:* ${sizeMb} MB\n` +
      `🔗 *URL:* ${validUrl}\n\n` +
      `_✅ Berhasil diunduh via MZKYZAK Downloader_`;

    await sock.sendMessage(
      m.chat,
      {
        video: finalBuffer,
        caption,
        mimetype: "video/mp4",
        contextInfo: saluranCtx(),
      },
      { quoted: m }
    );

    await m.react("✅").catch(() => {});
  } catch (err) {
    console.error("[YTMP4 Error]:", err);
    await m.react("❌").catch(() => {});
    m.reply(`❌ *Gagal download video YouTube:*\n\n_${err.message}_\n\n_Silakan coba link lain atau gunakan perintah \`${prefix}ytmp4 audio\` jika hanya ingin audionya._`);
  }
}

export { pluginConfig as config, handler };
