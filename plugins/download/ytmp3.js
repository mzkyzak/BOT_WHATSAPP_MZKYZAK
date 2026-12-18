import axios from "axios";
import fs from "fs";
import { createDecipheriv } from "crypto";
import { ytmp3 as vredenYtmp3 } from "@vreden/youtube_scraper";
import ytdl, { fallbackToMp3Buffer } from "../../src/scraper/ytdl.js";

const METADATA_DECRYPTION_KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex');
const HEADERS = {
  'Content-Type': 'application/json',
  'Origin': 'https://yt.savetube.me',
  'User-Agent': 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36'
};

const pluginConfig = {
  name: "ytmp3",
  alias: ["youtubemp3", "ytaudio"],
  category: "download",
  description: "Download audio YouTube",
  usage: ".ytmp3 <url>",
  example: ".ytmp3 https://youtube.com/watch?v=xxx",
  cooldown: 20,
  energi: 2,
  isEnabled: true,
};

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

async function getAudioDownload(url) {
  try {
    const { ytDlpExtractAudio } = await import("../../lib/awang-ytdlp.js");
    const outPath = await ytDlpExtractAudio(url);
    if (outPath && fs.existsSync(outPath)) {
      const buffer = fs.readFileSync(outPath);
      fs.unlink(outPath, () => {});
      return { buffer, title: "Audio", isBuffer: true };
    }
  } catch (err) {
    console.warn("[YTMP3 yt-dlp warning]:", err.message);
  }

  try {
    const vredenRes = await vredenYtmp3(url, 128);
    if (vredenRes?.status && vredenRes?.download?.url) {
      return { download: vredenRes.download.url, title: vredenRes.metadata?.title || "audio" };
    }
  } catch (err) {
    console.warn("[YTMP3 Vreden warning]:", err.message);
  }

  try {
    const stRes = await savetube(url);
    if (stRes?.download) {
      return { download: stRes.download, title: stRes.title || "audio" };
    }
  } catch (err) {
    console.warn("[YTMP3 Savetube warning]:", err.message);
  }

  try {
    const { data } = await axios.get(
      `https://api.nexray.eu.cc/downloader/v1/ytmp3?url=${encodeURIComponent(url)}`,
    );
    const download = data?.result?.url;
    const title = data?.result?.title;
    if (download) {
      return { download, title };
    }
  } catch {}

  try {
    const fallback = await ytdl(url, "mp3");
    if (fallback?.status && fallback?.dl) {
      return { download: fallback.dl, title: fallback.title, isFallback: true };
    }
  } catch {}

  throw new Error("Gagal mendapatkan audio download URL");
}

async function handler(m, extra = {}) {
  const sock = extra.sock || extra.conn || extra.socket || (m && m.sock) || global.conn || global.sock;
  const rawText = extra.text || (m.args ? m.args.join(" ") : "") || m.text || "";
  const trimmedRaw = rawText.trim();
  const url = /^https?:\/\//i.test(trimmedRaw)
    ? trimmedRaw.split(/\s+/)[0]
    : trimmedRaw.replace(/^[./#!\w]+\s*/, "").trim() || trimmedRaw;
  const prefix = extra.prefix || extra.usedPrefix || m.prefix || ".";

  if (!url || (!url.includes("youtube.com") && !url.includes("youtu.be")))
    return m.reply(`Contoh: ${prefix}ytmp3 https://youtube.com/watch?v=xxx`);

  if (m.react) await m.react("🕕").catch(() => {});

  try {
    const result = await getAudioDownload(url);

    if (result.isBuffer && result.buffer) {
      await sock.sendMessage(
        m.chat,
        {
          audio: result.buffer,
          mimetype: "audio/mpeg",
          ptt: false,
          fileName: `${result.title || "audio"}.mp3`,
        },
        { quoted: m },
      );
    } else if (result.isFallback) {
      const mp3Buffer = await fallbackToMp3Buffer(result.download);
      await sock.sendMessage(
        m.chat,
        {
          audio: mp3Buffer,
          mimetype: "audio/mpeg",
          ptt: false,
          fileName: `${result.title || "audio"}.mp3`,
        },
        { quoted: m },
      );
    } else {
      await sock.sendMedia(m.chat, result.download, null, m, {
        type: "audio",
        mimetype: "audio/mpeg",
        ptt: false,
        fileName: `${result.title || "audio"}.mp3`,
      });
    }
    if (m.react) await m.react("✅").catch(() => {});
  } catch (err) {
    console.error("[YTMP3]", err);
    if (m.react) await m.react("❌").catch(() => {});
    m.reply("Gagal mengunduh audio YouTube.");
  }
}

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ["ytmp3", "youtubemp3", "ytaudio"],
  alias: ["youtubemp3", "ytaudio"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
