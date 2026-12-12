/**
 * taubat.js — Panduan Taubat Nasuha Lengkap
 *
 * Menyajikan panduan taubat nasuha komprehensif:
 * - Niat Sholat Sunnah Taubat
 * - Tata Cara Pelaksanaan Sholat Taubat
 * - Dzikir & Sayyidul Istighfar (Penghulu Istighfar)
 * - Doa-doa Taubat Nasuha dari Al-Qur'an dan Sunnah
 * - 5 Syarat Sah Taubat Nasuha menurut para ulama
 */

import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "taubat",
  alias: [
    "taubatnasuha",
    "taubat-nasuha",
    "doataubat",
    "sholattaubat",
    "tatacarataubat",
    "istighfartaubat",
    "sayyidulistighfar"
  ],
  category: "islamic",
  description: "Panduan taubat nasuha lengkap dengan doa, latin, arti, dan tata caranya",
  usage: ".taubat [opsi] | .taubat niat | .taubat tatacara | .taubat doa | .taubat sayyidul | .taubat syarat | .taubat full",
  example: ".taubat doa atau .taubat niat atau .taubat",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

// ── KONTEN DATA TAUBAT NASUHA ────────────────────────────────────────────────
const TAUBAT_DATA = {
  niat: {
    judul: "NIAT SHOLAT SUNNAH TAUBAT",
    arab: "أُصَلِّيْ سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
    latin: "Ushallii sunnatat taubati rak'ataini lillaahi ta'aalaa.",
    arti: "Aku berniat sholat sunnah taubat dua rakaat karena Allah Ta'ala."
  },

  tatacara: [
    {
      langkah: "1. Waktu Pelaksanaan",
      deskripsi: "Bisa dikerjakan kapan saja, baik siang maupun malam hari. Waktu yang paling utama dan mustajab adalah sepertiga malam terakhir (sekitar jam 01.00 - sebelum subuh) bersamaan dengan sholat tahajud. Tidak boleh dilakukan di waktu yang diharamkan sholat (setelah subuh hingga terbit matahari, dan setelah ashar hingga terbenam matahari)."
    },
    {
      langkah: "2. Bersuci (Wudhu)",
      deskripsi: "Berwudhu dengan sempurna sesuai sunnah Rasulullah SAW, membasuh anggota wudhu dengan tertib dan khusyuk."
    },
    {
      langkah: "3. Rakaat Pertama",
      deskripsi: "• Takbiratul ihram sambil membaca niat sholat taubat di dalam hati.\n• Membaca doa iftitah.\n• Membaca Surat Al-Fatihah.\n• Membaca surat pendek Al-Qur'an (dianjurkan membaca Surat Al-Kafirun).\n• Ruku', I'tidal, Sujud pertama, Duduk di antara dua sujud, dan Sujud kedua dengan tuma'ninah."
    },
    {
      langkah: "4. Rakaat Kedua",
      deskripsi: "• Bangkit berdiri untuk rakaat kedua.\n• Membaca Surat Al-Fatihah.\n• Membaca surat pendek Al-Qur'an (dianjurkan membaca Surat Al-Ikhlas).\n• Ruku', I'tidal, Sujud pertama, Duduk di antara dua sujud, dan Sujud kedua (disunnahkan memperpanjang sujud terakhir seraya memohon ampunan Allah di dalam hati).\n• Duduk Tasyahhud Akhir membaca Tasyahhud dan Shalawat Ibrahimiyah.\n• Mengucapkan Salam ke kanan dan ke kiri."
    },
    {
      langkah: "5. Berdzikir & Membaca Doa Taubat",
      deskripsi: "Setelah salam, jangan langsung beranjak. Duduklah dengan khusyuk menghadap kiblat, membaca istighfar, Sayyidul Istighfar, dan memanjatkan doa taubat nasuha dengan penuh penyesalan dan air mata."
    }
  ],

  istighfar: {
    judul: "DZIKIR ISTIGHFAR SETELAH SALAM",
    arab: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ",
    latin: "Astaghfirullaahal 'azhiim, alladzii laa ilaaha illaa huwal hayyul qayyuumu wa atuubu ilaiih.",
    arti: "Aku memohon ampun kepada Allah Yang Maha Agung, yang tiada Tuhan selain Dia, Yang Maha Hidup lagi Maha Berdiri Sendiri, dan aku bertaubat kepada-Nya.",
    anjuran: "Dibaca sebanyak 100 kali atau 33 kali dengan penuh penghayatan."
  },

  sayyidul: {
    judul: "SAYYIDUL ISTIGHFAR (PENGHULU ISTIGHFAR)",
    keutamaan: "HR. Bukhari No. 6306: Barangsiapa membacanya di siang/malam hari dengan penuh keyakinan lalu meninggal, maka ia termasuk penghuni surga.",
    arab: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    latin: "Allaahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa anaa 'abduka, wa anaa 'alaa 'ahdika wa wa'dika mastatha'tu, a'uudzu bika min syarri maa shana'tu, abuu-u laka bini'matika 'alayya, wa abuu-u bidzanbii faghfir lii fa innahu laa yaghfirudz-dzunuuba illaa anta.",
    arti: "Ya Allah, Engkau adalah Tuhanku, tiada Tuhan yang berhak disembah selain Engkau. Engkaulah yang menciptakanku dan aku adalah hamba-Mu. Aku senantiasa setia pada perjanjianku dengan-Mu semampuku. Aku berlindung kepada-Mu dari keburukan yang telah aku perbuat. Aku mengakui segala nikmat-Mu kepadaku dan aku mengakui segala dosaku, maka ampunilah aku, karena sesungguhnya tidak ada yang dapat mengampuni dosa-dosa selain Engkau."
  },

  doa: [
    {
      nama: "Doa Taubat Nabi Adam AS (QS. Al-A'raf: 23)",
      arab: "رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
      latin: "Rabbanaa zhalamnaa anfusanaa wa illam taghfir lanaa wa tarhamnaa lanakuunanna minal khaasiriin.",
      arti: "Wahai Tuhan kami, kami telah menzalimi diri kami sendiri. Jika Engkau tidak mengampuni kami dan memberi rahmat kepada kami, niscaya kami termasuk orang-orang yang rugi."
    },
    {
      nama: "Doa Taubat Nabi Yunus AS (QS. Al-Anbiya: 87)",
      arab: "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
      latin: "Laa ilaaha illaa anta subhaanaka innii kuntu minazh-zhaalimiin.",
      arti: "Tiada Tuhan yang berhak disembah selain Engkau. Maha Suci Engkau, sesungguhnya aku termasuk orang-orang yang zalim."
    },
    {
      nama: "Doa Permohonan Ampun Mendalam (HR. Bukhari & Muslim)",
      arab: "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ",
      latin: "Allaahumma innii zhalamtu nafsii zhulman katsiiran, wa laa yaghfirudz-dzunuuba illaa anta, faghfir lii maghfiratan min 'indika, warhamnii innaka antal ghafuurur rahiim.",
      arti: "Ya Allah, sesungguhnya aku telah menzalimi diriku sendiri dengan kezaliman yang banyak, dan tidak ada yang dapat mengampuni dosa selain Engkau. Maka ampunilah aku dengan ampunan dari sisi-Mu, dan rahmatilah aku. Sesungguhnya Engkau Maha Pengampun lagi Maha Penyayang."
    }
  ],

  syarat: [
    "1. *Ikhlas semata-mata karena Allah SWT*, bukan karena takut dicela manusia atau karena tujuan duniawi.",
    "2. *Iqla' (Berhenti seketika)* dari perbuatan maksiat atau dosa yang dilakukan.",
    "3. *An-Nadam (Menyesal sedalam-dalamnya)* atas perbuatan dosa yang telah lalu dan takut akan murka Allah SWT.",
    "4. *Al-'Azm (Bertekad kuat dan sungguh-sungguh)* untuk tidak mengulangi perbuatan dosa tersebut selama-lamanya.",
    "5. *Menyelesaikan Hak Sesama Manusia (Haqqul Adami)*: Jika dosa tersebut menyangkut hak orang lain (seperti hutang, mencuri, ghibah, menyakiti), wajib mengembalikan haknya atau meminta maaf dan meminta kehalalan darinya."
  ]
};

async function handler(m) {
  const query = (m.args && m.args.length > 0) ? m.args.join(" ").trim().toLowerCase() : "";
  const cmd = (m.command || "").toLowerCase();

  if (m.react) m.react("🤲");

  try {
    // ── FITUR 1: NIAT SHOLAT TAUBAT (.taubat niat) ──
    if (query === "niat") {
      let text = `🤲 *${TAUBAT_DATA.niat.judul}*\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
      text += `📖 *Lafadz Niat:*\n${TAUBAT_DATA.niat.arab}\n\n`;
      text += `🔤 *Latin:*\n_${TAUBAT_DATA.niat.latin}_\n\n`;
      text += `🌍 *Artinya:*\n"${TAUBAT_DATA.niat.arti}"\n\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `💡 *Langkah berikutnya:* Ketik \`${m.prefix}taubat tatacara\` untuk panduan rakaat.`;

      if (m.react) m.react("✅");
      return m.reply(text);
    }

    // ── FITUR 2: TATA CARA SHOLAT TAUBAT (.taubat tatacara / .tatacarataubat) ──
    if (query === "tatacara" || query === "tata-cara" || query === "cara" || cmd === "tatacarataubat" || cmd === "sholattaubat") {
      let text = `🕌 *TATA CARA SHOLAT TAUBAT NASUHA*\n`;
      text += `_Panduan lengkap langkah demi langkah_\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

      TAUBAT_DATA.tatacara.forEach((item) => {
        text += `📌 *${item.langkah}*\n${item.deskripsi}\n\n`;
      });

      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `💡 *Lanjut membaca:* Ketik \`${m.prefix}taubat doa\` atau \`${m.prefix}taubat sayyidul\`.`;

      if (m.react) m.react("✅");
      return m.reply(text);
    }

    // ── FITUR 3: SAYYIDUL ISTIGHFAR (.taubat sayyidul / .sayyidulistighfar) ──
    if (query === "sayyidul" || query === "sayyidulistighfar" || cmd === "sayyidulistighfar") {
      let text = `👑 *${TAUBAT_DATA.sayyidul.judul}*\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `✨ *Keutamaan:*\n_${TAUBAT_DATA.sayyidul.keutamaan}_\n\n`;
      text += `📖 *Teks Arab:*\n${TAUBAT_DATA.sayyidul.arab}\n\n`;
      text += `🔤 *Latin:*\n_${TAUBAT_DATA.sayyidul.latin}_\n\n`;
      text += `🌍 *Artinya:*\n"${TAUBAT_DATA.sayyidul.arti}"\n\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `💡 *Dianjurkan dibaca setiap pagi dan petang, serta sesudah sholat taubat.*`;

      if (m.react) m.react("✅");
      return m.reply(text);
    }

    // ── FITUR 4: DOA TAUBAT LENGKAP (.taubat doa / .doataubat) ──
    if (query === "doa" || cmd === "doataubat") {
      let text = `🤲 *KUMPULAN DOA TAUBAT NASUHA LENGKAP*\n`;
      text += `_Doa para Nabi & Rasul yang mustajab dalam Al-Qur'an & Sunnah_\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

      // 1. Dzikir Istighfar Awal
      text += `1️⃣ *${TAUBAT_DATA.istighfar.judul}*\n`;
      text += `${TAUBAT_DATA.istighfar.arab}\n\n`;
      text += `_${TAUBAT_DATA.istighfar.latin}_\n\n`;
      text += `"${TAUBAT_DATA.istighfar.arti}"\n`;
      text += `_(${TAUBAT_DATA.istighfar.anjuran})_\n\n`;
      text += `─────────────────────\n\n`;

      // 2. Doa-doa Pilihan
      TAUBAT_DATA.doa.forEach((d, idx) => {
        text += `${idx + 2}️⃣ *${d.nama.toUpperCase()}*\n`;
        text += `${d.arab}\n\n`;
        text += `_${d.latin}_\n\n`;
        text += `"${d.arti}"\n\n`;
        text += `─────────────────────\n\n`;
      });

      text += `👑 *PENGHULU ISTIGHFAR:*\nKetik \`${m.prefix}taubat sayyidul\` untuk membaca Sayyidul Istighfar.`;

      if (m.react) m.react("✅");
      return m.reply(text);
    }

    // ── FITUR 5: SYARAT TAUBAT NASUHA (.taubat syarat) ──
    if (query === "syarat" || query === "hukum") {
      let text = `📜 *5 SYARAT SAH TAUBAT NASUHA*\n`;
      text += `_Menurut Imam An-Nawawi & Para Ulama Mu'tabar_\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

      TAUBAT_DATA.syarat.forEach((s) => {
        text += `${s}\n\n`;
      });

      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `💡 *Firman Allah SWT (QS. At-Tahrim: 8):*\n`;
      text += `_"Wahai orang-orang yang beriman, bertaubatlah kepada Allah dengan taubat yang semurni-murninya (taubat nasuha)..."_\n\n`;
      text += `Ketik \`${m.prefix}taubat tatacara\` untuk mulai melaksanakan sholat taubat.`;

      if (m.react) m.react("✅");
      return m.reply(text);
    }

    // ── FITUR 6: PANDUAN LENGKAP SEKALIGUS (.taubat full / .taubat all) ──
    if (query === "full" || query === "all" || query === "lengkap") {
      let text = `🕌 *PANDUAN LENGKAP TAUBAT NASUHA*\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

      // 1. Niat
      text += `🟢 *1. ${TAUBAT_DATA.niat.judul}*\n`;
      text += `${TAUBAT_DATA.niat.arab}\n\n`;
      text += `_${TAUBAT_DATA.niat.latin}_\n\n`;
      text += `"${TAUBAT_DATA.niat.arti}"\n\n`;
      text += `─────────────────────\n\n`;

      // 2. Tata Cara Singkat
      text += `🟢 *2. TATA CARA SINGKAT:*\n`;
      text += `• Rakaat 1: Al-Fatihah + Surat Al-Kafirun\n`;
      text += `• Rakaat 2: Al-Fatihah + Surat Al-Ikhlas\n`;
      text += `• Perpanjang sujud terakhir seraya memohon ampunan.\n`;
      text += `• Salam, lalu duduk berdzikir dan berdoa.\n\n`;
      text += `─────────────────────\n\n`;

      // 3. Istighfar
      text += `🟢 *3. ISTIGHFAR TAUBAT (100x):*\n`;
      text += `${TAUBAT_DATA.istighfar.arab}\n\n`;
      text += `_${TAUBAT_DATA.istighfar.latin}_\n\n`;
      text += `─────────────────────\n\n`;

      // 4. Sayyidul Istighfar
      text += `🟢 *4. SAYYIDUL ISTIGHFAR:*\n`;
      text += `${TAUBAT_DATA.sayyidul.arab}\n\n`;
      text += `_${TAUBAT_DATA.sayyidul.latin}_\n\n`;
      text += `"${TAUBAT_DATA.sayyidul.arti}"\n\n`;
      text += `─────────────────────\n\n`;

      // 5. Syarat
      text += `🟢 *5. SYARAT SAH TAUBAT:*\n`;
      TAUBAT_DATA.syarat.forEach((s) => {
        text += `${s}\n`;
      });

      if (m.react) m.react("✅");
      return m.reply(text);
    }

    // ── FITUR UTAMA: MENU UTAMA TAUBAT NASUHA (.taubat TANPA ARGUMEN) ──
    let menu = `🕌 *PANDUAN TAUBAT NASUHA LENGKAP*\n`;
    menu += `_Sesungguhnya Allah menyukai orang-orang yang bertaubat dan menyukai orang-orang yang menyucikan diri. (QS. Al-Baqarah: 222)_\n`;
    menu += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    menu += `📖 *DAFTAR PANDUAN YANG TERSEDIA:*\n`;
    menu += `1️⃣ *Niat Sholat Taubat*\n   ➜ Ketik: \`${m.prefix}taubat niat\`\n\n`;
    menu += `2️⃣ *Tata Cara Pelaksanaan Sholat*\n   ➜ Ketik: \`${m.prefix}taubat tatacara\`\n\n`;
    menu += `3️⃣ *Doa-doa Taubat Mustajab*\n   ➜ Ketik: \`${m.prefix}taubat doa\`\n\n`;
    menu += `4️⃣ *Sayyidul Istighfar (Penghulu Istighfar)*\n   ➜ Ketik: \`${m.prefix}taubat sayyidul\`\n\n`;
    menu += `5️⃣ *5 Syarat Sah Taubat Nasuha*\n   ➜ Ketik: \`${m.prefix}taubat syarat\`\n\n`;
    menu += `6️⃣ *Panduan Lengkap Sekaligus*\n   ➜ Ketik: \`${m.prefix}taubat full\`\n\n`;

    menu += `━━━━━━━━━━━━━━━━━━━━━\n`;
    menu += `💡 *Pintasan Perintah:*\n`;
    menu += `• \`${m.prefix}doataubat\` : Langsung melihat kumpulan doa taubat\n`;
    menu += `• \`${m.prefix}sholattaubat\` : Langsung melihat tata cara sholat`;

    if (m.react) m.react("📋");
    return m.reply(menu);
  } catch (error) {
    console.error("[taubat] Error:", error);
    if (m.react) m.react("☢️");
    return m.reply(te(m.prefix || ".", m.command || "taubat", m.pushName));
  }
}

export { pluginConfig as config, handler };
export default handler;
