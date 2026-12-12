import axios from "axios";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "kisahnabi",
  alias: ["kisah25nabi", "ceritanabi", "nabi"],
  category: "islamic",
  description: "Membaca kisah dan sejarah 25 Nabi dan Rasul lengkap",
  usage: ".kisahnabi <nama nabi>",
  example: ".kisahnabi adam atau .kisahnabi muhammad",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

const DAFTAR_25_NABI = [
  "Adam", "Idris", "Nuh", "Hud", "Saleh",
  "Ibrahim", "Luth", "Ismail", "Ishaq", "Yaqub",
  "Yusuf", "Ayyub", "Syuaib", "Musa", "Harun",
  "Dzulkifli", "Daud", "Sulaiman", "Ilyas", "Ilyasa",
  "Yunus", "Zakaria", "Yahya", "Isa", "Muhammad"
];

const ALIAS_NAMA = {
  saleh: "sholeh",
  sholeh: "sholeh",
  ayyub: "ayub",
  ayub: "ayub",
  dzulkifli: "zulkifli",
  zulkifli: "zulkifli",
};

async function handler(m) {
  const rawText = m.args.join(" ").trim();

  if (!rawText) {
    let listText = `👳 *KISAH 25 NABI & RASUL*\n\n`;
    listText += `Daftar nama nabi yang bisa Anda baca kisahnya:\n\n`;
    DAFTAR_25_NABI.forEach((n, i) => {
      listText += `${i + 1}. *Nabi ${n} AS*\n`;
    });
    listText += `\n────────────────────────\n`;
    listText += `💡 *Gunakan:* \`${m.prefix}${m.command} <nama nabi>\`\n`;
    listText += `Contoh: \`${m.prefix}${m.command} musa\` atau \`${m.prefix}${m.command} ibrahim\``;
    return m.reply(listText);
  }

  // Bersihkan nama nabi
  let cleanName = rawText
    .toLowerCase()
    .replace(/^nabi\s+/i, "")
    .replace(/\s+as$/i, "")
    .trim();

  if (ALIAS_NAMA[cleanName]) {
    cleanName = ALIAS_NAMA[cleanName];
  }

  if (m.react) m.react("🕕");

  try {
    const url = `https://raw.githubusercontent.com/ZeroChanBot/Api-Freee/a9da6483809a1fbf164cdf1dfbfc6a17f2814577/data/kisahNabi/${encodeURIComponent(cleanName)}.json`;
    const res = await axios.get(url, { timeout: 10000 });
    const kisah = res.data;

    if (!kisah || !kisah.name) {
      if (m.react) m.react("❓");
      return m.reply(
        `❌ Kisah nabi "*${rawText}*" tidak ditemukan.\n\n` +
          `Ketik \`${m.prefix}${m.command}\` untuk melihat daftar 25 nama nabi.`
      );
    }

    if (m.react) m.react("✅");

    const pesan =
      `👳 *KISAH NABI & RASUL*\n\n` +
      `📌 *Nama:* ${kisah.name}\n` +
      `📅 *Kelahiran:* ${kisah.thn_kelahiran || "-"}\n` +
      `📍 *Tempat Lahir:* ${kisah.tmp || "-"}\n` +
      `📊 *Usia:* ${kisah.usia || "-"}\n\n` +
      `────────────────────────\n` +
      `📖 *RANGKUMAN KISAH:*\n\n` +
      `${kisah.description}\n\n` +
      `────────────────────────\n` +
      `💡 Ketik \`${m.prefix}${m.command}\` untuk membaca nabi lainnya.`;

    await m.reply(pesan);
  } catch (error) {
    if (m.react) m.react("❓");
    return m.reply(
      `❌ Kisah nabi "*${rawText}*" tidak ditemukan.\n\n` +
        `Pastikan ejaan nama nabi benar (contoh: adam, musa, yusuf, muhammad).\n` +
        `Ketik \`${m.prefix}${m.command}\` untuk melihat daftar lengkap 25 nabi.`
    );
  }
}

export { pluginConfig as config, handler };
export default handler;
