import axios from "axios";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "tafsir",
  alias: ["tafsirquran", "tafsirayat", "tafsirsurah"],
  category: "islamic",
  description: "Melihat tafsir ayat Al-Qur'an resmi Kementerian Agama RI",
  usage: ".tafsir <nama surah / nomor> <nomor ayat>",
  example: ".tafsir Al Fatihah 1 atau .tafsir 2 255",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

let surahCache = null;

async function getSurahList() {
  if (surahCache) return surahCache;
  try {
    const res = await axios.get("https://equran.id/api/v2/surat", { timeout: 10000 });
    if (res.data?.data) {
      surahCache = res.data.data;
      return surahCache;
    }
  } catch (e) {
    console.error("[tafsir] Gagal memuat daftar surah:", e.message);
  }
  return [];
}

function findSurah(query, list) {
  if (!query) return null;
  const clean = query.toLowerCase().replace(/[^a-z0-9]/g, "");

  // Jika input berupa angka/nomor surah (1 - 114)
  const num = parseInt(query, 10);
  if (!isNaN(num) && num >= 1 && num <= 114) {
    return list.find((s) => s.nomor === num) || null;
  }

  // Cari berdasarkan nama latin surah
  return (
    list.find((s) => s.namaLatin.toLowerCase().replace(/[^a-z0-9]/g, "") === clean) ||
    list.find((s) => s.namaLatin.toLowerCase().replace(/[^a-z0-9]/g, "").includes(clean)) ||
    null
  );
}

async function getTafsirSurah(nomorSurah) {
  const res = await axios.get(`https://equran.id/api/v2/tafsir/${nomorSurah}`, {
    timeout: 15000,
  });
  return res.data?.data || null;
}

async function handler(m, { sock, conn }) {
  const client = sock || conn;
  const rawText = m.text?.trim() || "";

  if (!rawText) {
    return m.reply(
      `📖 *TAFSIR AL-QUR'AN (KEMENAG RI)*\n\n` +
        `> Masukkan nama surah (atau nomor) dan nomor ayat.\n\n` +
        `*Penggunaan:*\n` +
        `> \`${m.prefix}${m.command} <nama surah / nomor> <ayat>\`\n\n` +
        `*Contoh:*\n` +
        `> \`${m.prefix}${m.command} Al Fatihah 1\`\n` +
        `> \`${m.prefix}${m.command} Al Baqarah 255\`\n` +
        `> \`${m.prefix}${m.command} 112 1\`\n` +
        `> \`${m.prefix}${m.command} Yasin 1\``
    );
  }

  if (m.react) m.react("🕕");

  try {
    const surahList = await getSurahList();
    if (!surahList.length) {
      if (m.react) m.react("☢");
      return m.reply("❌ Gagal memuat database Al-Qur'an. Silakan coba beberapa saat lagi.");
    }

    const parts = rawText.split(/\s+/);
    let targetAyat = 1;
    let querySurah = rawText;

    const lastPart = parts[parts.length - 1];
    if (/^\d+$/.test(lastPart) && parts.length > 1) {
      targetAyat = parseInt(lastPart, 10);
      querySurah = parts.slice(0, -1).join(" ");
    } else if (parts.length === 1 && /^\d+$/.test(parts[0])) {
      targetAyat = 1;
      querySurah = parts[0];
    }

    const surah = findSurah(querySurah, surahList);
    if (!surah) {
      if (m.react) m.react("❓");
      return m.reply(
        `❌ *Surah tidak ditemukan!*\n\n` +
          `Pastikan penulisan nama surah atau nomor sudah benar.\n` +
          `Contoh: \`${m.prefix}${m.command} Al-Fatihah 1\` atau \`${m.prefix}${m.command} 1 1\``
      );
    }

    const tafsirData = await getTafsirSurah(surah.nomor);
    if (!tafsirData || !tafsirData.tafsir) {
      if (m.react) m.react("❌");
      return m.reply(`❌ Tafsir untuk Surah *${surah.namaLatin}* tidak ditemukan.`);
    }

    const ayatTafsir = tafsirData.tafsir.find((t) => t.ayat === targetAyat);
    if (!ayatTafsir) {
      if (m.react) m.react("⚠️");
      return m.reply(
        `⚠️ Surah *${surah.namaLatin}* hanya memiliki *${tafsirData.tafsir.length}* ayat.\n\n` +
          `Ayat yang Anda minta (*ayat ${targetAyat}*) tidak tersedia.`
      );
    }

    if (m.react) m.react("✅");

    let teksTafsir = ayatTafsir.teks.trim();
    if (teksTafsir.length > 3500) {
      teksTafsir = teksTafsir.slice(0, 3500) + "\n\n*(Teks tafsir dipotong karena batas panjang pesan)*";
    }

    const caption =
      `📜 *TAFSIR KEMENAG RI*\n\n` +
      `🕌 *Surah:* ${tafsirData.namaLatin} (${tafsirData.nama}) - Ayat ${ayatTafsir.ayat}\n` +
      `📑 *Arti:* ${tafsirData.arti} • ${tafsirData.tempatTurun} (${tafsirData.jumlahAyat} ayat)\n\n` +
      `────────────────────────\n` +
      `📖 *Tafsir Ayat:* \n\n` +
      `${teksTafsir}\n\n` +
      `────────────────────────\n` +
      `💡 *Gunakan:* \`${m.prefix}${m.command} ${tafsirData.namaLatin} <ayat>\` untuk melihat ayat lainnya.`;

    await client.sendMessage(m.chat, { text: caption }, { quoted: m });
  } catch (error) {
    console.error("[tafsir] Error:", error);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
export default handler;
