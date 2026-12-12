import config from "../../config.js";

const pluginConfig = {
  name: "islami",
  alias: ["islam", "menuislam", "menuislami"],
  category: "islamic",
  description: "Daftar panduan dan menu lengkap fitur-fitur Islami",
  usage: ".islami",
  example: ".islami",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

async function handler(m) {
  const p = m.prefix || ".";

  const pesan =
    `🕌 *PANDUAN FITUR ISLAMI*\n\n` +
    `Berikut adalah seluruh perintah Islami yang tersedia:\n\n` +
    `▫️ *${p}quran <surah>* — Baca ayat Al-Qur'an (Arab, Latin, Arti)\n` +
    `▫️ *${p}tafsir <surah> <ayat>* — Tafsir resmi Kemenag RI\n` +
    `▫️ *${p}jadwalsholat <kota>* — Jadwal sholat harian real-time\n` +
    `▫️ *${p}niatsholat [sholat]* — Bacaan niat sholat wajib & terjemahan\n` +
    `▫️ *${p}doa [nama doa]* — Kumpulan doa harian Islami\n` +
    `▫️ *${p}asmaulhusna [nomor]* — 99 Asmaul Husna lengkap\n` +
    `▫️ *${p}murrotal <surah>* — Putar murottal per surah\n` +
    `▫️ *${p}audioquran* — Audio Al-Qur'an berbagai Qari dunia\n` +
    `▫️ *${p}kisahnabi <nama>* — Sejarah & kisah 25 Nabi dan Rasul\n` +
    `▫️ *${p}kisahmalaikat [nama]* — Nama, tugas, dalil, dan kisah 10 Malaikat Allah\n` +
    `▫️ *${p}gislam <topik>* — Cari artikel & kisah Islami\n\n` +
    `────────────────────────\n` +
    `💡 Ketik perintah di atas untuk menggunakan masing-masing fitur.`;

  await m.reply(pesan);
}

export { pluginConfig as config, handler };
export default handler;
