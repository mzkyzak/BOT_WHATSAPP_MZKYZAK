import { claimReward } from "../../src/web/server.js";
import { getDatabase } from "../../src/lib/mzkyzak-database.js";
import { saluranCtx } from "../../src/lib/mzkyzak-context.js";

const pluginConfig = {
  name: "klaimtetris",
  alias: ["claimtetris", "klaimscore", "claimscore"],
  category: "game",
  description: "Klaim kode hadiah dan skor dari game Tetris Touch WebApp",
  usage: ".klaimtetris <kode>",
  example: ".klaimtetris N2EZFV",
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const code = (m.args[0] || "").trim().toUpperCase();

  if (!code) {
    return m.reply(
      `🎁 *ᴋʟᴀɪᴍ ʜᴀᴅɪᴀʜ ᴛᴇᴛʀɪs ᴛᴏᴜᴄʜ*\n\n` +
        `> Masukkan kode klaim yang kamu dapatkan setelah bermain game Tetris Touch.\n\n` +
        `*Format:* \`${m.prefix}klaimtetris <kode>\`\n` +
        `*Contoh:* \`${m.prefix}klaimtetris N2EZFV\``,
    );
  }

  await m.react("⏳");

  const senderNumber = m.sender.split("@")[0] || "";
  const result = claimReward(code, senderNumber);

  if (!result.success) {
    await m.react("❌");
    return m.reply(`❌ *ᴋʟᴀɪᴍ ɢᴀɢᴀʟ*\n\n> ${result.message}`);
  }

  // Add rewards to user balance/exp in database
  try {
    const db = getDatabase();
    const user = db.user(m.sender);
    if (user) {
      user.balance = (user.balance || 0) + result.reward;
      user.exp = (user.exp || 0) + result.score;
      db.save();
    }
  } catch {}

  await m.react("🎉");

  const replyText =
    `🎉 *ᴋᴏᴅᴇ ʙᴇʀʜᴀsɪʟ ᴅɪᴋʟᴀɪᴍ!*\n\n` +
    `👤 *Pemain:* @${senderNumber}\n` +
    `🔑 *Kode:* \`${code}\`\n` +
    `🏆 *Skor Game:* ${result.score.toLocaleString()} (${result.lines} Baris)\n` +
    `💰 *Hadiah Koin/Balance:* +${result.reward}\n` +
    `✨ *Hadiah EXP:* +${result.score}\n\n` +
    `> Data kamu telah dicatat di papan peringkat! Ketik \`${m.prefix}tetris\` untuk main lagi!`;

  await sock.sendMessage(
    m.chat,
    {
      text: replyText,
      mentions: [m.sender],
      contextInfo: saluranCtx(),
    },
    { quoted: m },
  );
}

export { pluginConfig as config, handler };
