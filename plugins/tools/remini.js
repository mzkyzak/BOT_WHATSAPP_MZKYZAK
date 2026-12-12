import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
import te from "../../src/lib/mzkyzak-error.js";
import cfg from "../../config.js";
import upscaler from "../../src/scraper/upscaler.js";

const execFileAsync = promisify(execFile);

const config = {
  name: "remini",
  alias: ["reminihd", "reminivid", "remini4k", "remini8k"],
  category: "tools",
  description:
    "Remini AI Super HD (Foto Wajib 8K + Video Super HD 4K/8K Smooth)",
  usage: ".remini [4k|8k] (reply/kirim foto atau video)",
  example: ".remini\n.remini 8k\n.remini 4k",
  cooldown: 12,
  energi: 2,
  isEnabled: true,
};

let cachedFfmpegPath = null;
async function getFfmpegPath() {
  if (cachedFfmpegPath) return cachedFfmpegPath;
  for (const pkg of ["ffmpeg-static", "@ffmpeg-installer/ffmpeg"]) {
    try {
      const mod = await import(pkg);
      const p = mod.default?.path || mod.default || mod.path;
      if (typeof p === "string" && p.length > 0) {
        cachedFfmpegPath = p;
        return p;
      }
    } catch {}
  }
  cachedFfmpegPath = "ffmpeg";
  return cachedFfmpegPath;
}

async function downloadFromMsg(m, sock) {
  const q = m.quoted || m;
  if (typeof q.download === "function") {
    const b = await q.download().catch(() => null);
    if (b?.length) return b;
  }
  if (typeof m.download === "function") {
    const b = await m.download().catch(() => null);
    if (b?.length) return b;
  }
  if (sock?.downloadMediaMessage) {
    const b = await sock.downloadMediaMessage(q).catch(() => null);
    if (b?.length) return b;
  }
  return null;
}

async function pixelcutUpscale(buffer) {
  const jpegBuffer = await sharp(buffer).jpeg({ quality: 92 }).toBuffer();
  const form = new FormData();
  form.append("image", new Blob([jpegBuffer], { type: "image/jpeg" }), "image.jpg");
  form.append("format", "jpeg");
  form.append("model", "v1");

  const res = await fetch("https://api2.pixelcut.app/image/upscale/v1", {
    method: "POST",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36",
      "x-client-version": "web:pixa.com:4a5b0af2",
    },
    body: form,
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) throw new Error(`Pixelcut status ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function reminiEnhanceImage(buffer, targetMaxSide = 7680) {
  const meta = await sharp(buffer).metadata();
  const w = meta.width || 1000;
  const h = meta.height || 1000;
  const maxDim = Math.max(w, h);

  let pipeline = sharp(buffer, { failOn: "none" }).rotate();

  if (maxDim < targetMaxSide) {
    const scale = targetMaxSide / maxDim;
    pipeline = pipeline.resize(Math.round(w * scale), Math.round(h * scale), {
      kernel: sharp.kernel.lanczos3,
      fit: "inside",
      withoutEnlargement: false,
    });
  }

  // Remini style: clarity, micro-contrast, vibrant skin/color tone
  const outBuf = await pipeline
    .sharpen({ sigma: 1.5, m1: 1.3, m2: 0.55 })
    .modulate({ brightness: 1.03, saturation: 1.14 })
    .linear(1.04, -4)
    .jpeg({ quality: 96, mozjpeg: true })
    .toBuffer();

  const finalMeta = await sharp(outBuf).metadata();
  return {
    buffer: outBuf,
    width: finalMeta.width,
    height: finalMeta.height,
  };
}

async function reminiEnhanceVideo(videoBuffer, mode = "4k") {
  const ffmpegPath = await getFfmpegPath();
  const tmpDir = os.tmpdir();
  const ts = Date.now();
  const inPath = path.join(tmpDir, `remini_in_${ts}.mp4`);
  const outPath = path.join(tmpDir, `remini_out_${ts}.mp4`);

  fs.writeFileSync(inPath, videoBuffer);

  // Target scale: 8k -> max 7680, 4k -> max 3840 (landscape/portrait safe, even dims)
  const targetMax = mode === "8k" ? 7680 : 3840;
  const vf = [
    `scale='if(gte(iw,ih),min(iw*2,${targetMax}),-2)':'if(gte(iw,ih),-2,min(ih*2,${targetMax}))':flags=lanczos`,
    "unsharp=5:5:1.15:5:5:0.0",
    "eq=contrast=1.06:saturation=1.12:brightness=0.02",
    "fps=60",
  ].join(",");

  const preset = mode === "8k" ? "ultrafast" : "veryfast";

  try {
    await execFileAsync(
      ffmpegPath,
      [
        "-y",
        "-i",
        inPath,
        "-vf",
        vf,
        "-c:v",
        "libx264",
        "-preset",
        preset,
        "-crf",
        "20",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        outPath,
      ],
      { timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
    );
    return fs.readFileSync(outPath);
  } finally {
    try {
      if (fs.existsSync(inPath)) fs.unlinkSync(inPath);
      if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    } catch {}
  }
}

async function handler(m, { sock }) {
  const q = m.quoted || m;
  const qMime =
    q?.mimetype || q?.msg?.mimetype || q?.message?.[q?.type]?.mimetype || "";

  const isImg =
    m.isImage ||
    (m.quoted && (m.quoted.type === "imageMessage" || m.quoted.isImage)) ||
    /^image\//i.test(qMime);

  const isVid =
    m.isVideo ||
    (m.quoted && (m.quoted.type === "videoMessage" || m.quoted.isVideo)) ||
    /^video\//i.test(qMime);

  if (!isImg && !isVid) {
    return m.reply(
      `🪄 *REMINI SUPER HD PRO*\n\n` +
        `Bisa untuk **Foto (Wajib 8K)** & **Video (Super HD 4K/8K 60fps)**!\n\n` +
        `*Cara Pakai:*\n` +
        `• Kirim/reply **Foto** dengan \`${m.prefix}remini\` (wajib 8K)\n` +
        `• Kirim/reply **Video** dengan \`${m.prefix}remini\` (Super HD 4K) atau \`${m.prefix}remini 8k\``
    );
  }

  const arg = (m.text || "").toLowerCase().trim();
  const want8k = /\b8k\b/.test(arg) || m.command === "remini8k";
  const want4k = /\b4k\b/.test(arg) || m.command === "remini4k";

  await m.react("🕕");

  try {
    const buffer = await downloadFromMsg(m, sock);
    if (!buffer || !Buffer.isBuffer(buffer)) {
      await m.react("❌");
      return m.reply("❌ Gagal mengunduh media dari WhatsApp.");
    }

    if (isVid) {
      if (buffer.length > 50 * 1024 * 1024) {
        await m.react("❌");
        return m.reply("❌ Ukuran video maksimal 50MB!");
      }

      const vidMode = want8k ? "8k" : "4k";
      await m.reply(
        `🎬 *REMINI VIDEO SUPER HD (${vidMode.toUpperCase()} 60FPS)*\n\n> Sedang memproses video agar jernih, tajam & smooth...`
      );

      const outVideo = await reminiEnhanceVideo(buffer, vidMode);
      await sock.sendMessage(
        m.chat,
        {
          video: outVideo,
          mimetype: "video/mp4",
          caption: `🪄 *REMINI VIDEO SELESAI (${vidMode.toUpperCase()} · 60 FPS)*\n✨ Warna & ketajaman ditingkatkan!`,
        },
        { quoted: m }
      );
      await m.react("✅");
      return;
    }

    // IMAGE MODE — Wajib 8K by default (kecuali user minta 4k)
    const targetSide = want4k && !want8k ? 3840 : 7680;
    const labelRes = targetSide >= 7680 ? "8K ULTRA HD" : "4K UHD";

    let baseBuffer = null;
    let engine = "Remini Local 8K";

    try {
      const res = await upscaler(buffer);
      if (res?.output) {
        const dl = await fetch(res.output, { signal: AbortSignal.timeout(25000) });
        if (dl.ok) {
          baseBuffer = Buffer.from(await dl.arrayBuffer());
          engine = "Remini AI + 8K";
        }
      }
    } catch {}

    if (!baseBuffer) {
      try {
        baseBuffer = await pixelcutUpscale(buffer);
        engine = "Remini Pixelcut + 8K";
      } catch {}
    }

    const { buffer: finalBuf, width, height } = await reminiEnhanceImage(
      baseBuffer || buffer,
      targetSide
    );

    const previewBuf = await sharp(finalBuf)
      .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 92 })
      .toBuffer();

    await sock.sendMessage(
      m.chat,
      {
        image: previewBuf,
        caption:
          `🪄 *REMINI SUPER HD (${labelRes})*\n` +
          `📐 Resolusi: *${width} × ${height} px*\n` +
          `⚙️ Engine: *${engine}*\n` +
          `📦 _File dokumen di bawah adalah versi ${labelRes} tanpa kompresi WA!_`,
      },
      { quoted: m }
    );

    await sock.sendMessage(
      m.chat,
      {
        document: finalBuf,
        mimetype: "image/jpeg",
        fileName: `REMINI_${labelRes.replace(/\s+/g, "_")}_${width}x${height}_${cfg.bot?.name || "MZKYZAK"}.jpg`,
      },
      { quoted: m }
    );

    await m.react("✅");
  } catch (err) {
    console.error("[REMINI ERROR]", err);
    await m.react("❌");
    return m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { config, handler };
