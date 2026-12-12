import { downloadContentFromMessage } from "mzkyzak";
import sharp from "sharp";

const pluginConfig = {
  name: "rvo",
  alias: ["readvo", "readviewonce", "readview", "vo", "ambilstatus"],
  category: "tools",
  description: "Baca pesan sekali lihat (view once) & status WhatsApp kualitas HD/4K (semua user)",
  usage: ".rvo [4k|doc] (reply pesan view once atau status)",
  example: ".rvo | .rvo 4k | .rvo doc",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

function unwrapMessage(msg) {
  let cur = msg;
  for (let i = 0; i < 6 && cur; i++) {
    if (cur.viewOnceMessage?.message) cur = cur.viewOnceMessage.message;
    else if (cur.viewOnceMessageV2?.message) cur = cur.viewOnceMessageV2.message;
    else if (cur.viewOnceMessageV2Extension?.message) cur = cur.viewOnceMessageV2Extension.message;
    else if (cur.ephemeralMessage?.message) cur = cur.ephemeralMessage.message;
    else if (cur.documentWithCaptionMessage?.message) cur = cur.documentWithCaptionMessage.message;
    else break;
  }
  return cur;
}

async function downloadQuotedMedia(quoted) {
  // 1. Coba helper bawaan
  if (typeof quoted.download === "function") {
    try {
      const b = await quoted.download();
      if (b?.length) return b;
    } catch { }
  }
  // 2. Fallback langsung dari raw message wrapper (viewOnce / status@broadcast)
  const inner = unwrapMessage(quoted.message || quoted.raw?.message || {});
  const typeMap = [
    ["imageMessage", "image"],
    ["videoMessage", "video"],
    ["audioMessage", "audio"],
    ["documentMessage", "document"],
  ];
  for (const [key, dlType] of typeMap) {
    if (inner?.[key]) {
      const stream = await downloadContentFromMessage(inner[key], dlType);
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const buf = Buffer.concat(chunks);
      if (buf.length) return buf;
    }
  }
  return null;
}

async function enhanceImage4K(buffer) {
  const meta = await sharp(buffer, { limitInputPixels: false }).metadata();
  const maxSide = Math.max(meta.width || 0, meta.height || 0);
  const target = 3840; // 4K UHD
  const resizeOpt =
    maxSide > 0 && maxSide < target
      ? {
          width: (meta.width || 1) >= (meta.height || 1) ? target : undefined,
          height: (meta.height || 1) > (meta.width || 1) ? target : undefined,
          fit: "inside",
          kernel: sharp.kernel.lanczos3,
        }
      : { width: target, height: target, fit: "inside", withoutEnlargement: true };

  const outBuf = await sharp(buffer, { limitInputPixels: false })
    .resize(resizeOpt)
    .sharpen({ sigma: 0.9, m1: 1.0, m2: 1.8 })
    .jpeg({ quality: 100, chromaSubsampling: "4:4:4" })
    .toBuffer();
  const outMeta = await sharp(outBuf, { limitInputPixels: false }).metadata();
  return { buffer: outBuf, width: outMeta.width, height: outMeta.height };
}

async function handler(m, { sock }) {
  const quoted = m.quoted;
  if (!quoted) {
    return m.reply(
      `👁️ *READ VIEW ONCE / STATUS (HD 4K)*\n\n` +
      `Reply pesan *sekali lihat (view once)* atau *status* untuk membukanya.\n\n` +
      `• \`${m.prefix}rvo\` — Buka media asli (HD/4K)\n` +
      `• \`${m.prefix}rvo doc\` — Kirim sebagai Dokumen 4K (tanpa kompresi WA)`,
    );
  }

  const inner = unwrapMessage(quoted.message || quoted.raw?.message || {});
  const isImage = Boolean(quoted.isImage || inner?.imageMessage);
  const isVideo = Boolean(quoted.isVideo || inner?.videoMessage);
  const isAudio = Boolean(quoted.isAudio || inner?.audioMessage);
  const isDoc = Boolean(inner?.documentMessage);

  if (!quoted.isViewOnce && !quoted.isMedia && !isImage && !isVideo && !isAudio && !isDoc) {
    return m.reply("❌ Reply pesan view once (sekali lihat) atau status media untuk membukanya.");
  }

  const argStr = (m.args || []).join(" ").toLowerCase();
  const asDoc = argStr.includes("doc") || argStr.includes("dokumen") || argStr.includes("4k");

  m.react("⏱️");

  try {
    const mediaObj = inner?.imageMessage || inner?.videoMessage || inner?.audioMessage || inner?.documentMessage || {};
    const originalCaption = mediaObj.caption || quoted.message?.[quoted.type]?.caption || quoted.body || "";
    const buffer = await downloadQuotedMedia(quoted);
    if (!buffer?.length) throw new Error("Gagal download media");

    const caption = originalCaption ? `\`Pesan :\`\n> ${originalCaption}` : "";

    if (isImage) {
      if (asDoc) {
        const up = await enhanceImage4K(buffer);
        const sizeMB = (up.buffer.length / 1024 / 1024).toFixed(2);
        await sock.sendMessage(
          m.chat,
          {
            document: up.buffer,
            mimetype: "image/jpeg",
            fileName: `RVO_4K_${up.width}x${up.height}.jpg`,
            caption: `${caption ? caption + "\n\n" : ""}✨ *RVO 4K UHD Document* (${up.width}×${up.height} · ${sizeMB} MB)`,
          },
          { quoted: m },
        );
      } else {
        let outBuf = buffer;
        let info = "";
        try {
          const up = await enhanceImage4K(buffer);
          outBuf = up.buffer;
          info = `\n\n_HD 4K (${up.width}×${up.height}) · ketik \`${m.prefix}rvo doc\` untuk file mentah tanpa kompresi WA_`;
        } catch { }
        await sock.sendMessage(
          m.chat,
          {
            image: outBuf,
            caption: caption ? caption + info : info.trim(),
          },
          { quoted: m },
        );
      }
    } else if (isVideo) {
      if (asDoc) {
        await sock.sendMessage(
          m.chat,
          {
            document: buffer,
            mimetype: mediaObj.mimetype || "video/mp4",
            fileName: `RVO_HD_${Date.now()}.mp4`,
            caption: `${caption ? caption + "\n\n" : ""}✨ *RVO Video Original HD (Tanpa Kompresi WA)*`,
          },
          { quoted: m },
        );
      } else {
        await sock.sendMessage(
          m.chat,
          {
            video: buffer,
            mimetype: mediaObj.mimetype || "video/mp4",
            caption,
          },
          { quoted: m },
        );
      }
    } else if (isAudio) {
      await sock.sendMessage(
        m.chat,
        {
          audio: buffer,
          mimetype: mediaObj.mimetype || quoted.message?.[quoted.type]?.mimetype || "audio/mpeg",
          ptt: Boolean(mediaObj.ptt),
        },
        { quoted: m },
      );
    } else {
      const ext = quoted.type?.replace("Message", "") || "bin";
      await sock.sendMessage(
        m.chat,
        {
          document: buffer,
          fileName: mediaObj.fileName || `rvo_${Date.now()}.${ext}`,
          mimetype: mediaObj.mimetype || quoted.message?.[quoted.type]?.mimetype || "application/octet-stream",
          caption: caption || "📎 View once media",
        },
        { quoted: m },
      );
    }

    m.react("✅");
  } catch (e) {
    console.error("[RVO]", e.message);
    m.react("☢");
    let msg = e.message;
    if (
      msg.includes("Gagal download") ||
      msg.includes("decrypt") ||
      msg.includes("download") ||
      msg.includes("Timeout") ||
      msg.includes("404") ||
      msg.includes("Gone")
    ) {
      msg =
        "Media sudah kadaluarsa atau sudah dihapus dari server WhatsApp.\n\n_Pesan View Once yang terlalu lama atau sering dibuka biasanya akan otomatis hangus dari sistem WhatsApp dan tidak bisa diunduh lagi._";
    }
    m.reply(`❌ *Gagal Membuka View Once*\n\n> ${msg}`);
  }
}

export { pluginConfig as config, handler };
