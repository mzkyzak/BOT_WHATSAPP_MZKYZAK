import axios from "axios";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "doa",
  alias: ["doaharian", "berdoa", "doaislam", "listdoa"],
  category: "islamic",
  description: "Kumpulan doa harian Islami lengkap dengan teks Arab, Latin, dan Artinya",
  usage: ".doa [nama doa]",
  example: ".doa sebelum tidur atau .doa",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

let cacheDoa = null;

async function fetchDaftarDoa() {
  if (cacheDoa) return cacheDoa;
  const res = await axios.get("https://doa-doa-api-ahmadramadhan.fly.dev/api", {
    timeout: 10000,
  });
  cacheDoa = res.data;
  return cacheDoa;
}

async function handler(m) {
  const query = m.args.join(" ").trim();

  if (m.react) m.react("🕕");

  try {
    const daftarDoa = await fetchDaftarDoa();

    if (!query) {
      if (m.react) m.react("🤲");
      let listText = `🤲 *KUMPULAN DOA HARIAN ISLAM*\n\n`;
      daftarDoa.slice(0, 30).forEach((item, i) => {
        listText += `${i + 1}. *${item.doa}*\n`;
      });
      if (daftarDoa.length > 30) {
        listText += `\n_...dan ${daftarDoa.length - 30} doa lainnya._\n`;
      }
      listText += `\n────────────────────────\n`;
      listText += `💡 *Gunakan:* \`${m.prefix}${m.command} <nama doa>\`\n`;
      listText += `Contoh: \`${m.prefix}${m.command} sebelum tidur\` atau \`${m.prefix}${m.command} makan\``;
      return m.reply(listText);
    }

    const hasil = daftarDoa.find((item) =>
      item.doa.toLowerCase().includes(query.toLowerCase())
    );

    if (!hasil) {
      if (m.react) m.react("❓");
      return m.reply(
        `❌ Doa "*${query}*" tidak ditemukan.\n\n` +
        `Ketik \`${m.prefix}${m.command}\` tanpa teks untuk melihat daftar doa yang tersedia.`
      );
    }

    if (m.react) m.react("✅");

    const pesan =
      `🤲 *${hasil.doa.toUpperCase()}*\n\n` +
      `📜 *Ayat:*\n${hasil.ayat}\n\n` +
      `🔤 *Latin:*\n_${hasil.latin}_\n\n` +
      `🌍 *Artinya:*\n"${hasil.artinya}"`;

    await m.reply(pesan);
  } catch (error) {
    console.error("[doa] Error:", error);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
export default handler;

