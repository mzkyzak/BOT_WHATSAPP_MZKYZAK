import axios from "axios";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "niatsholat",
  alias: ["niatshalat", "niatsolat", "bacaanniatsholat"],
  category: "islamic",
  description: "Menampilkan daftar dan bacaan niat sholat wajib serta artinya",
  usage: ".niatsholat [nama sholat]",
  example: ".niatsholat subuh atau .niatsholat",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

let cacheNiat = null;

async function fetchNiatSholat() {
  if (cacheNiat) return cacheNiat;
  const res = await axios.get("https://islamic-api-zhirrr.vercel.app/api/niatshalat", {
    timeout: 10000,
  });
  cacheNiat = res.data;
  return cacheNiat;
}

async function handler(m) {
  const query = m.args.join(" ").trim();

  if (m.react) m.react("🕕");

  try {
    const listNiat = await fetchNiatSholat();

    if (!query) {
      if (m.react) m.react("📋");
      let daftar = `📋 *DAFTAR BACAAN NIAT SHOLAT*\n\n`;
      listNiat.forEach((item) => {
        daftar += `▫️ *${item.name}*\n`;
      });
      daftar += `\n────────────────────────\n`;
      daftar += `💡 *Gunakan:* \`${m.prefix}${m.command} <nama sholat>\` untuk melihat teks Arab, Latin, dan Terjemahannya.\n`;
      daftar += `Contoh: \`${m.prefix}${m.command} subuh\``;
      return m.reply(daftar);
    }

    const hasil = listNiat.find((item) =>
      item.name.toLowerCase().includes(query.toLowerCase())
    );

    if (!hasil) {
      if (m.react) m.react("❓");
      return m.reply(
        `❌ Niat sholat "*${query}*" tidak ditemukan.\n\n` +
        `Ketik \`${m.prefix}${m.command}\` tanpa argumen untuk melihat daftar sholat yang tersedia.`
      );
    }

    if (m.react) m.react("✅");

    const pesan =
      `🕋 *${hasil.name.toUpperCase()}*\n\n` +
      `📜 *Arab:*\n${hasil.arabic}\n\n` +
      `🔤 *Latin:*\n_${hasil.latin}_\n\n` +
      `🌍 *Terjemahan:*\n"${hasil.terjemahan}"`;

    await m.reply(pesan);
  } catch (error) {
    console.error("[niatsholat] Error:", error);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
export default handler;

