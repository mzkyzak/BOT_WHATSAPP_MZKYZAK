import sharp from "sharp";
import te from "../../src/lib/mzkyzak-error.js";
import cfg from "../../config.js";
import upscaler from "../../src/scraper/upscaler.js";

const config = {
  name: "hd",
  alias: ["enhance", "upscale", "hd4k", "hd8k", "superhd"],
  category: "tools",
  description: "Upscale gambar menjadi Super HD 4K / Wajib 8K Ultra Sharp",
  usage: ".hd [4k|8k] (reply/kirim gambar)",
  example: ".hd\n.hd 8k\n.hd 4k",
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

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

async function ensureResolution(buffer, targetMaxSide = 7680) {
  const meta = await sharp(buffer).metadata();
  const w = meta.width || 1000;
  const h = meta.height || 1000;
  const maxDim = Math.max(w, h);

  let pipeline = sharp(buffer, { failOn: "none" }).rotate();

  if (maxDim < targetMaxSide) {
    const scale = targetMaxSide / maxDim;
    const nw = Math.round(w * scale);
    const nh = Math.round(h * scale);
    pipeline = pipeline.resize(nw, nh, {
      kernel: sharp.kernel.lanczos3,
      fit: "inside",
      withoutEnlargement: false,
    });
  }

  const outBuf = await pipeline
    .sharpen({ sigma: 1.35, m1: 1.15, m2: 0.45 })
    .modulate({ brightness: 1.02, saturation: 1.06 })
    .jpeg({ quality: 95, mozjpeg: true })
    .toBuffer();

  const finalMeta = await sharp(outBuf).metadata();
  return {
    buffer: outBuf,
    width: finalMeta.width,
    height: finalMeta.height,
  };
}

async function handler(m, { sock }) {
  const isImg =
    m.isImage ||
    (m.quoted && (m.quoted.type === "imageMessage" || m.quoted.isImage));

  if (!isImg) {
    return m.reply(
      `✨ *SUPER HD IMAGE UPSCALER (WAJIB 8K)*\n\n` +
        `> Kirim atau reply gambar dengan perintah:\n` +
        `• \`${m.prefix}hd\` (otomatis 8K Ultra HD)\n` +
        `• \`${m.prefix}hd 4k\` (mode 4K)\n` +
        `• \`${m.prefix}hd 8k\` (mode 8K)`
    );
  }

  const arg = (m.text || "").toLowerCase().trim();
  const is4k = /\b4k\b/.test(arg) || m.command === "hd4k";
  const targetSide = is4k ? 3840 : 7680;
  const labelRes = is4k ? "4K UHD" : "8K ULTRA HD";

  await m.react("🕕");

  try {
    const buffer = await downloadFromMsg(m, sock);
    if (!buffer || !Buffer.isBuffer(buffer)) {
      await m.react("❌");
      return m.reply("❌ Gagal mengunduh gambar dari WhatsApp.");
    }

    let baseBuffer = null;
    let engine = "Local Lanczos3";

    // 1. AI Enhancer v1 (aienhancer.ai)
    try {
      const res = await upscaler(buffer);
      if (res?.output) {
        const dl = await fetch(res.output, { signal: AbortSignal.timeout(25000) });
        if (dl.ok) {
          baseBuffer = Buffer.from(await dl.arrayBuffer());
          engine = "AI Enhancer + 8K";
        }
      }
    } catch {}

    // 2. Fallback Pixelcut
    if (!baseBuffer) {
      try {
        baseBuffer = await pixelcutUpscale(buffer);
        engine = "Pixelcut AI";
      } catch {}
    }

    const { buffer: finalBuf, width, height } = await ensureResolution(
      baseBuffer || buffer,
      targetSide
    );

    const previewBuf = await sharp(finalBuf)
      .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 92 })
      .toBuffer();

    const caption =
      `✨ *SUPER HD SELESAI (${labelRes})*\n` +
      `📐 Resolusi: *${width} × ${height} px*\n` +
      `⚙️ Engine: *${engine}*\n` +
      `📦 _File dokumen di bawah menjaga resolusi penuh ${labelRes}!_`;

    await sock.sendMessage(
      m.chat,
      { image: previewBuf, caption },
      { quoted: m }
    );

    await sock.sendMessage(
      m.chat,
      {
        document: finalBuf,
        mimetype: "image/jpeg",
        fileName: `HD_${labelRes.replace(/\s+/g, "_")}_${width}x${height}_${cfg.bot?.name || "MZKYZAK"}.jpg`,
      },
      { quoted: m }
    );

    await m.react("✅");
  } catch (err) {
    console.error("[HD ERROR]", err);
    await m.react("❌");
    return m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { config, handler };
