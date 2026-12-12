import gemini from "../../src/scraper/gemini.js";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const DATA_MALAIKAT = [
  { nomor: 1, nama: "Jibril", tugas: "Menyampaikan wahyu kepada nabi & rasul" },
  { nomor: 2, nama: "Mikail", tugas: "Membagikan rezeki & mengatur alam (hujan, angin, tumbuhan)" },
  { nomor: 3, nama: "Israfil", tugas: "Meniup sangkakala pada hari kiamat & kebangkitan" },
  { nomor: 4, nama: "Izrail", tugas: "Mencabut nyawa seluruh makhluk bernyawa" },
  { nomor: 5, nama: "Munkar", tugas: "Menanyai manusia di alam kubur" },
  { nomor: 6, nama: "Nakir", tugas: "Mendampingi Malaikat Munkar menanyai manusia di alam kubur" },
  { nomor: 7, nama: "Raqib", tugas: "Mencatat seluruh amal baik dan perbuatan mulia" },
  { nomor: 8, nama: "Atid", tugas: "Mencatat seluruh amal buruk dan maksiat" },
  { nomor: 9, nama: "Malik", tugas: "Menjaga pintu neraka dan memimpin malaikat Zabaniyah" },
  { nomor: 10, nama: "Ridwan", tugas: "Menjaga pintu surga dan menyambut orang beriman" },
];

const pluginConfig = {
  name: "kisahmalaikat",
  alias: ["malaikat", "kisah10malaikat", "10malaikat", "tugasmalaikat"],
  category: "islamic",
  description: "Mengenal tugas, dalil Al-Qur'an & Hadits, serta kisah mendalam 10 Malaikat Allah",
  usage: ".kisahmalaikat [nama malaikat / nomor]",
  example: ".kisahmalaikat jibril atau .kisahmalaikat 1",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

// Engine Islami AI (Muslim AI)
class MuslimAI {
  constructor() {
    this.url = "https://www.muslimai.io/api/chat";
    this.headers = { "Content-Type": "application/json" };
  }

  _id() {
    return "019e7d1d-e8a4-702d-96b8-defd87522114";
  }

  _body(q) {
    return JSON.stringify({
      query: q,
      distinctId: this._id(),
    });
  }

  _opts(q) {
    return {
      method: "POST",
      headers: this.headers,
      body: this._body(q),
    };
  }

  _parse(res) {
    let txt = "";
    for (const l of res.split("\n")) {
      try {
        const p = JSON.parse(l);
        if (p.type === "text") txt += p.data;
      } catch {}
    }
    return txt || res;
  }

  async chat(q) {
    const req = await fetch(this.url, this._opts(q));
    const res = await req.text();
    return this._parse(res);
  }
}

async function fetchKisahMalaikatAI(namaMalaikat) {
  const prompt =
    `Jelaskan secara lengkap dan mendalam tentang Malaikat ${namaMalaikat} dalam ajaran Islam:\n\n` +
    `1. Nama dan Gelar Kemuliaan\n` +
    `2. Rincian Tugas Utama dan Tanggung Jawabnya\n` +
    `3. Dalil Al-Qur'an (nama surat dan nomor ayat beserta arti) serta Hadits Shahih\n` +
    `4. Sifat, Karakteristik, dan Wujudnya\n` +
    `5. Kisah Bersejarah dalam Islam (misal saat berinteraksi dengan Nabi)\n` +
    `6. Hikmah mengimani Malaikat ini bagi orang beriman.\n\n` +
    `Jelaskan dengan bahasa Indonesia yang jelas, bernas, santun, dan rapi.`;

  // 1. Coba via Islami AI (Muslim AI)
  try {
    const muslimAI = new MuslimAI();
    const result = await muslimAI.chat(prompt);
    if (result && typeof result === "string" && result.length > 200) {
      return result.trim();
    }
  } catch (e) {
    console.warn("[kisahmalaikat] Islami AI (MuslimAI) gagal, beralih ke fallback Gemini...", e?.message);
  }

  // 2. Fallback via Gemini jika MuslimAI sibuk
  try {
    const gemRes = await gemini({ message: prompt });
    if (gemRes && gemRes.text && gemRes.text.length > 200) {
      return gemRes.text.trim();
    }
  } catch (e) {
    console.error("[kisahmalaikat] Gemini fallback gagal:", e?.message);
  }

  return null;
}

async function handler(m) {
  const rawQuery = m.args.join(" ").trim();

  // Jika tanpa argumen, tampilkan daftar 10 Malaikat
  if (!rawQuery) {
    let listText = `👼 *10 MALAIKAT ALLAH & TUGASNYA*\n\n`;
    listText += `Daftar 10 malaikat yang wajib diimani dalam rukun iman kedua:\n\n`;

    DATA_MALAIKAT.forEach((item) => {
      listText += `*${item.nomor}. Malaikat ${item.nama}*\n`;
      listText += `   📋 Tugas: ${item.tugas}\n\n`;
    });

    listText += `────────────────────────\n`;
    listText += `💡 *Gunakan:* \`${m.prefix}${m.command} <nama / nomor>\` untuk melihat penjelasan mendalam, tugas, dalil, dan kisahnya.\n`;
    listText += `Contoh: \`${m.prefix}${m.command} jibril\` atau \`${m.prefix}${m.command} 2\``;
    return m.reply(listText);
  }

  // Cari malaikat berdasarkan nama atau nomor
  const clean = rawQuery.toLowerCase().replace(/^malaikat\s+/i, "").trim();
  const num = parseInt(clean, 10);

  const matched =
    DATA_MALAIKAT.find((item) => item.nomor === num) ||
    DATA_MALAIKAT.find((item) => item.nama.toLowerCase() === clean) ||
    DATA_MALAIKAT.find((item) => item.nama.toLowerCase().includes(clean));

  if (!matched) {
    return m.reply(
      `❌ Malaikat "*${rawQuery}*" tidak ditemukan.\n\n` +
        `Ketik \`${m.prefix}${m.command}\` untuk melihat daftar 10 malaikat Allah (contoh: Jibril, Mikail, Israfil, Izrail, dll).`
    );
  }

  if (m.react) m.react("🕕");

  try {
    // Ambil penjelasan mendalam dan dalil via Islami AI
    const penjelasanLengkap = await fetchKisahMalaikatAI(matched.nama);

    if (!penjelasanLengkap) {
      if (m.react) m.react("☢");
      return m.reply(
        `❌ Gagal mengambil penjelasan detail untuk Malaikat ${matched.nama}. Silakan coba lagi nanti.`
      );
    }

    if (m.react) m.react("✅");

    const header =
      `✨ *KISAH & TUGAS MALAIKAT ${matched.nama.toUpperCase()}*\n` +
      `────────────────────────\n\n`;

    const footer =
      `\n\n────────────────────────\n` +
      `💡 Ketik \`${m.prefix}${m.command}\` untuk membaca kisah malaikat lainnya.`;

    const fullMessage = header + penjelasanLengkap + footer;

    await m.reply(fullMessage);
  } catch (error) {
    console.error("[kisahmalaikat] Error:", error);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler, DATA_MALAIKAT };
export default handler;
