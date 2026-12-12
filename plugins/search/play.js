/**
 * Nama Plugin: Play
 * Pembuat Code: Zann
 * Saluran: https://whatsapp.com/channel/0029Vb7g5Qt90x2yn7bOlM2U
 */

import yts from "yt-search";
import axios from "axios";
import { createDecipheriv } from "crypto";
import { ytmp3 as vredenYtmp3 } from "@vreden/youtube_scraper";
import ytdl, { fallbackToMp3Buffer } from "../../src/scraper/ytdl.js";
import config from "../../config.js";

const METADATA_DECRYPTION_KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex');
const HEADERS = {
  'Content-Type': 'application/json',
  'Origin': 'https://yt.savetube.me',
  'User-Agent': 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36'
};

const pluginConfig = {
  name: "play",
  alias: ["playaudio"],
  category: "search",
  description: "Putar musik dari YouTube",
  usage: ".play <query>",
  example: ".play komang",
  cooldown: 15,
  energi: 1,
  isEnabled: true,
};

function formatViews(n) {
  if (!n) return "0";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}

async function savetube(url) {
  const idMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([a-zA-Z0-9_-]{11})/);
  if (!idMatch) throw new Error('URL YouTube tidak valid');

  const videoId = idMatch[1];
  const cdnRes = await fetch('https://media.savetube.vip/api/random-cdn', { headers: HEADERS }).then(v => v.json());
  if (!cdnRes?.cdn) throw new Error('CDN tidak tersedia');
  const cdn = cdnRes.cdn;

  const info = await fetch(`https://${cdn}/v2/info`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ url: `https://www.youtube.com/watch?v=${videoId}` })
  }).then(v => v.json());

  if (!info?.data) throw new Error('Metadata kosong');

  const encrypted = Buffer.from(info.data, 'base64');
  const decipher = createDecipheriv(
    'aes-128-cbc',
    METADATA_DECRYPTION_KEY,
    encrypted.subarray(0, 16)
  );

  const decrypted = Buffer.concat([
    decipher.update(encrypted.subarray(16)),
    decipher.final()
  ]);

  const metadata = JSON.parse(decrypted.toString('utf8'));
  if (!metadata?.key) throw new Error('Key download tidak ditemukan');

  const dl = await fetch(`https://${cdn}/download`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({
      id: videoId,
      downloadType: 'audio',
      quality: '128kbps',
      key: metadata.key
    })
  }).then(v => v.json());

  if (!dl?.data?.downloadUrl) throw new Error('Download URL savetube kosong');
  return { download: dl.data.downloadUrl, title: metadata.title };
}

async function getPlayAudioDownload(url) {
  // 1. Vreden Scraper
  try {
    const vredenRes = await vredenYtmp3(url, 128);
    if (vredenRes?.status && vredenRes?.download?.url) {
      return { download: vredenRes.download.url, title: vredenRes.metadata?.title || "Audio" };
    }
  } catch (err) {
    console.warn("[Play Vreden warning]:", err.message);
  }

  // 2. Savetube VIP
  try {
    const stRes = await savetube(url);
    if (stRes?.download) {
      return { download: stRes.download, title: stRes.title || "Audio" };
    }
  } catch (err) {
    console.warn("[Play Savetube warning]:", err.message);
  }

  // 3. Nexray API
  try {
    const { data } = await axios.get(
      `https://api.nexray.eu.cc/downloader/v1/ytmp3?url=${encodeURIComponent(url)}`,
      { timeout: 15000 }
    );
    if (data?.result?.url) {
      return { download: data.result.url, title: data.result.title || "Audio" };
    }
  } catch (err) {
    console.warn("[Play Nexray warning]:", err.message);
  }

  // 4. Cuki API
  if (config.APIkey?.cuki) {
    try {
      const apiUrl = `https://api.cuki.biz.id/api/downloader/ytmp3?apikey=${config.APIkey.cuki}&url=${encodeURIComponent(url)}&quality=128`;
      const res = await axios.get(apiUrl, { timeout: 15000 });
      if (res.data?.success && res.data?.data?.audio?.download?.downloadUrl) {
        return { download: res.data.data.audio.download.downloadUrl, title: res.data.data.metadata?.title || "Audio" };
      }
    } catch (err) {
      console.warn("[Play Cuki warning]:", err.message);
    }
  }

  // 5. Fallback ytdl
  const fallback = await ytdl(url, "mp3");
  if (fallback?.status && fallback?.dl) {
    return { download: fallback.dl, title: fallback.title, isFallback: true };
  }

  throw new Error("Gagal mengunduh audio YouTube dari semua server.");
}

async function handler(m, { sock }) {
  const query = m.text?.trim();
  if (!query)
    return m.reply(`🎵 *ᴘʟᴀʏ*\n\n> Contoh:\n\`${m.prefix}play komang\``);

  m.react("🕐");

  try {
    const search = await yts(query);
    if (!search.videos.length) throw "Video tidak ditemukan";

    const video = search.videos[0];

    let info = `🎵 *NOW PLAYING*\n\n`;
    info += `📌 *Judul:* ${video.title}\n\n`;
    info += `*DETAIL*\n`;
    info += `👤 Channel: *${video.author.name}*\n`;
    info += `⏱️ Durasi: *${video.duration.timestamp}*\n`;
    info += `👀 Views: *${formatViews(video.views)}*\n`;
    info += `📅 Upload: *${video.ago}*\n`;
    info += `🆔 ID: \`${video.videoId}\`\n\n`;
    if (video.description) {
      const desc = video.description.substring(0, 150).replace(/\n/g, " ");
      info += `*Deskripsi:*\n_${desc}${video.description.length > 150 ? "..." : ""}_\n\n`;
    }
    info += `🔗 ${video.url}\n\n`;
    info += `_⏳ mengirim audio, harap tunggu..._`;

    await sock.sendPreview(
      m.chat,
      {
        caption: `${info}`,
        url: video.url,
        title: video.title,
        description: "YouTube Video",
        image: video.thumbnail,
        previewType: 1,
      },
      {
        quoted: m,
      },
    );

    const audio = await getPlayAudioDownload(video.url);

    if (audio.isFallback) {
      const mp3Buffer = await fallbackToMp3Buffer(audio.download);
      await sock.sendMessage(
        m.chat,
        {
          audio: mp3Buffer,
          mimetype: "audio/mpeg",
          ptt: false,
          fileName: `${audio.title || video.title || "audio"}.mp3`,
        },
        { quoted: m },
      );
    } else {
      await sock.sendMedia(m.chat, audio.download, video.title, m, {
        type: "audio",
        mimetype: "audio/mpeg",
        ptt: false,
        fileName: `${audio.title || video.title || "audio"}.mp3`,
      });
    }

    m.react("✅");
  } catch (err) {
    console.error("[Play]", err);
    m.react("😭");
    m.reply(
      `Wahhh, fitur putar musiknya lagi ada kendala kak, coba lagi nanti yak, jangan spam`,
    );
  }
}

export { pluginConfig as config, handler };

