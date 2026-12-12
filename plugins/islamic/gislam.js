import axios from "axios";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "gislam",
  alias: ["artikelislam", "carikisahislam", "kisahislami"],
  category: "islamic",
  description: "Cari artikel, kisah, dan wawasan Islami",
  usage: ".gislam <topik / kata kunci>",
  example: ".gislam puasa atau .gislam sedekah",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function handler(m) {
  const query = m.args.join(" ").trim();

  if (!query) {
    return m.reply(
      `📚 *PENCARIAN ARTIKEL ISLAMI*\n\n` +
      `> Masukkan topik atau kata kunci artikel yang ingin dicari.\n\n` +
      `*Penggunaan:*\n` +
      `> \`${m.prefix}${m.command} <topik>\`\n\n` +
      `*Contoh:*\n` +
      `> \`${m.prefix}${m.command} puasa\`\n` +
      `> \`${m.prefix}${m.command} zakat\``
    );
  }

  if (m.react) m.react("🕕");

  try {
    const res = await axios.get(
      `https://artikel-islam.netlify.app/.netlify/functions/api/ms?page=1&s=${encodeURIComponent(query)}`,
      { timeout: 15000 }
    );

    if (!res.data?.success || !res.data?.data?.data?.length) {
      if (m.react) m.react("❓");
      return m.reply(`❌ Tidak ditemukan artikel Islami tentang "*${query}*".`);
    }

    if (m.react) m.react("✅");

    const articles = res.data.data.data.slice(0, 7);
    let message = `📚 *ARTIKEL ISLAMI: ${query.toUpperCase()}*\n`;
    message += `Ditemukan: ${articles.length} artikel\n\n`;

    articles.forEach((art, index) => {
      message += `*${index + 1}. ${art.title}*\n`;
      message += `🔗 ${art.url}\n\n`;
    });

    await m.reply(message.trim());
  } catch (error) {
    console.error("[gislam] Error:", error);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
export default handler;

