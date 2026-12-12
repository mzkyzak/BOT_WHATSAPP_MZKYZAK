/**
 * blur.js — Efek Blur Gambar (Sharp)
 */
import sharp from "sharp";

const pluginConfig = {
  name: "blur",
  alias: ["blurimg", "efekblur"],
  category: "convert",
  description: "Memberikan efek blur pada gambar",
  usage: ".blur [intensitas 1-50]",
  example: ".blur 15",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

async function downloadFromMsg(m, sock) {
  const q = m.quoted || m;
  const mime =
    q.mimetype || q.msg?.mimetype || q.message?.[q.type]?.mimetype || "";
  if (typeof q.download === "function") {
    const buf = await q.download().catch(() => null);
    if (buf && buf.length) return { buffer: buf, mime, quoted: q };
  }
  if (typeof m.download === "function" && q === m) {
    const buf = await m.download().catch(() => null);
    if (buf && buf.length) return { buffer: buf, mime, quoted: m };
  }
  if (sock?.downloadMediaMessage) {
    const buf = await sock.downloadMediaMessage(q).catch(() => null);
    if (buf && buf.length) return { buffer: buf, mime, quoted: q };
  }
  return null;
}

async function handler(m, { conn, sock, args = [] }) {
  const client = conn || sock;
  const usedPrefix = m.prefix || ".";
  const command = m.command || "blur";

  const media = await downloadFromMsg(m, client);
  if (!media || !/image\/(jpe?g|png|webp)/i.test(media.mime || "")) {
    return m.reply(
      `🖼️ Kirim atau reply gambar dengan perintah *${usedPrefix + command} [intensitas 1-50]*\nContoh: \`${usedPrefix + command} 15\``
    );
  }

  const rawLevel = args[0] ?? m.text?.trim();
  const level = Math.min(50, Math.max(1, Number(rawLevel) || 12));
  await m.react("⏳");

  try {
    const out = await sharp(media.buffer, { failOn: "none" })
      .rotate()
      .blur(level)
      .jpeg({ quality: 90 })
      .toBuffer();

    await client.sendMessage(
      m.chat,
      { image: out, caption: `🌫️ *Efek Blur Selesai* (Intensitas: ${level})` },
      { quoted: m }
    );
    await m.react("✅");
  } catch (e) {
    await m.react("❌");
    return m.reply(`❌ *Gagal memproses gambar:* ${e.message}`);
  }
}

export { pluginConfig as config, handler };
