import { parseNIK } from "../../src/scraper/nik.js";

const pluginConfig = {
  name: "nikparser",
  alias: ["nik", "ceknik", "ktpparser", "ktp"],
  category: "tools",
  description: "Parse, validasi NIK KTP, serta cek data nama publik",
  usage: ".nikparser <16 digit NIK>",
  example: ".nikparser 3471060904090002",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function handler(m) {
  const nik = (m.text || "").replace(/\D/g, "");

  if (!nik || nik.length !== 16) {
    m.react("❌");
    return m.reply(
      `🪪 *CARI NIK ORANG NIH & VALIDATOR* 🇮🇩\n\n` +
      `Urai informasi NIK KTP (Wilayah, Tanggal Lahir, Usia, Zodiak) serta cek kecocokan nama pada database publik.\n\n` +
      `*PENGGUNAAN:*\n` +
      `> *${m.prefix}nikparser <16 digit NIK>*\n\n` +
      `*CONTOH:*\n` +
      `> *${m.prefix}nikparser 3139484029294002*\n` +
      `> *${m.prefix}nikparser 3517072109020003*`,
    );
  }

  m.react("🕕");

  try {
    const data = await parseNIK(nik);

    if (!data.status) {
      m.react("❌");
      return m.reply(
        `❌ *NIK TIDAK VALID*\n\n` +
        `> ${data.error || "NIK yang dimasukkan tidak memenuhi standar penomoran Kemendagri."}\n\n` +
        `💡 _Pastikan 16 digit angka dimasukkan dengan benar._`,
      );
    }

    let txt = `🪪 *NIK PARSER & VALIDATOR* 🇮🇩\n\n`;
    txt += `📋 *Identitas & Demografi:*\n`;
    txt += `├ 🔢 *NIK:* \`${data.nik}\`\n`;

    if (data.bansos && data.bansos.nama) {
      txt += `├ 👤 *Nama:* *${data.bansos.nama}*\n`;
      if (data.bansos.sekolah && data.bansos.sekolah !== "-") {
        txt += `├ 🏫 *Instansi/Sekolah:* ${data.bansos.sekolah}\n`;
      }
    } else {
      txt += `├ 👤 *Nama:* _(Tidak terdata di portal publik / KJP)_\n`;
    }

    txt += `├ ⚧ *Jenis Kelamin:* ${data.gender}\n`;
    txt += `├ 🎂 *Tanggal Lahir:* ${data.birthDate}\n`;
    txt += `├ ⏳ *Perkiraan Usia:* ${data.age}\n`;
    txt += `├ ♈ *Zodiak:* ${data.zodiac}\n`;
    txt += `├ 🏛️ *Provinsi:* ${data.province} (${data.provinceId})\n`;
    txt += `├ 🏙️ *Kab/Kota:* ${data.kabupatenKota} (${data.kabupatenKotaId})\n`;
    txt += `├ 🏘️ *Kecamatan:* ${data.kecamatan} (${data.kecamatanId})\n`;
    txt += `├ 📮 *Kode Pos:* ${data.kodepos || "-"}\n`;
    txt += `└ 🆔 *Nomor Urut:* \`${data.uniqcode}\`\n\n`;

    // Bagian Rekonsiliasi Bansos jika ditemukan
    if (data.bansos) {
      txt += `📌 *Data Penetapan Publik (${data.bansos.program}):*\n`;
      txt += `├ 📋 *Status:* ${data.bansos.status}\n`;
      txt += `├ 📅 *Periode:* ${data.bansos.tahap}\n`;
      if (data.bansos.cabang && data.bansos.cabang !== "-") {
        txt += `├ 🏦 *Cabang/Bank:* ${data.bansos.cabang}\n`;
      }
      txt += `└ 🌐 *Sumber:* Portal Terbuka Edu DKI\n\n`;
    }

    txt += `ℹ️ _Catatan: Nama didapatkan dari rekonsiliasi data bansos pendidikan publik. Data wilayah diurai langsung dari algoritma NIK Kemendagri._`;

    m.reply(txt.trim());
    m.react("✅");
  } catch (err) {
    console.error("[NIK Parser Error]:", err);
    m.react("☢");
    m.reply("❌ Terjadi kesalahan teknis saat memproses NIK. Coba lagi nanti.");
  }
}

export { pluginConfig as config, handler };
