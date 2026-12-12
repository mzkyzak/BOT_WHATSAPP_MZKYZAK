import fs from "fs";
import path from "path";
import imgtoprompt from "../../src/scraper/img2prompt.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "imgprompt",
  alias: ["imagetoprompt", "img2prompt", "promptimg", "i2p"],
  category: "ai",
  description: "Menganalisis gambar dan menghasilkan prompt deskripsi AI (Image to Prompt)",
  usage: ".imgprompt (kirim atau reply gambar)",
  example: ".imgprompt (reply foto)",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock, conn }) {
  const client = sock || conn;
  const q = m.quoted?.mimetype ? m.quoted : m;
  const mime = q.mimetype || q.msg?.mimetype || "";

  if (!/image/i.test(mime)) {
    return m.reply(
      `🖼️ *IMAGE TO PROMPT*\n\n` +
        `> Silakan kirim gambar dengan caption \`${m.prefix}${m.command}\` atau reply gambar yang ada!\n\n` +
        `*Contoh:*\n` +
        `> Reply foto lalu ketik \`${m.prefix}imgprompt\``
    );
  }

  if (m.react) m.react("🕕");

  const tmpDir = path.resolve("./tmp");
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }

  const tempFilePath = path.join(tmpDir, `i2p-${Date.now()}-${Math.floor(Math.random() * 1000)}.jpg`);

  try {
    const buffer = await q.download();
    if (!buffer) {
      if (m.react) m.react("☢");
      return m.reply("❌ Gagal mengunduh gambar. Silakan coba lagi.");
    }

    fs.writeFileSync(tempFilePath, buffer);

    const result = await imgtoprompt(tempFilePath);

    if (!result || result.status === "eror" || !result.prompt) {
      if (m.react) m.react("❌");
      return m.reply(`❌ *Gagal menganalisis gambar*\n\n> ${result?.msg || "Tidak ada prompt yang dihasilkan."}`);
    }

    if (m.react) m.react("✅");

    const replyCaption =
      `✨ *IMAGE TO PROMPT RESULT*\n\n` +
      `📋 *Generated Prompt:*\n` +
      `\`\`\`\n${result.prompt}\n\`\`\`\n\n` +
      `💡 *Tips:* Salin teks prompt di atas untuk membuat ulang gambar di AI Generator (seperti Midjourney, DALL-E, atau Stable Diffusion).`;

    await client.sendMessage(m.chat, { text: replyCaption }, { quoted: m });
  } catch (err) {
    console.error("[imgprompt] Error:", err);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  } finally {
    if (fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch {}
    }
  }
}

export { pluginConfig as config, handler };
export default handler;
