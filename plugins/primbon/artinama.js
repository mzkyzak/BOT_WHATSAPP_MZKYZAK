import axios from "axios";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "artinama",
  alias: ["namameaning", "artinamaku", "cekartinama", "analisisnama"],
  category: "primbon",
  description: "Analisis arti nama dan kepribadian lengkap menurut numerologi & primbon",
  usage: ".artinama <nama>",
  example: ".artinama Mzky",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

const NUMEROLOGY_MAP = {
  a: 1, j: 1, s: 1,
  b: 2, k: 2, t: 2,
  c: 3, l: 3, u: 3,
  d: 4, m: 4, v: 4,
  e: 5, n: 5, w: 5,
  f: 6, o: 6, x: 6,
  g: 7, p: 7, y: 7,
  h: 8, q: 8, z: 8,
  i: 9, r: 9
};

const DESTINY_TRAITS = {
  1: {
    title: "Pemimpin & Inovator (The Leader)",
    sifat: "Mandiri, berambisi tinggi, pionir, berani mengambil risiko, berjiwa kepemimpinan.",
    kelebihan: "Punya daya juang pantang menyerah dan ide-ide orisinal yang visioner.",
    kelemahan: "Terkadang cenderung dominan, tidak suka diatur, atau kurang sabar.",
    karir: "CEO, Entrepreneur, Manajer, Politisi, Arsitek, Inovator Teknologi.",
    asmara: "Menyukai pasangan yang mandiri, menghargai ruang pribadi, dan mendukung cita-citanya."
  },
  2: {
    title: "Diplomat & Pendamai (The Peacemaker)",
    sifat: "Peka, ramah, intuitif, berempati tinggi, tenang, menyukai keharmonisan.",
    kelebihan: "Pandai mendengar, mampu mendamaikan konflik, dan sangat setia pada sahabat/pasangan.",
    kelemahan: "Mudah perasa (baper), terkadang ragu-ragu dalam mengambil keputusan besar.",
    karir: "Konselor, Psikolog, Pengajar, Diplomat, HRD, Hubungan Masyarakat (PR).",
    asmara: "Menginginkan hubungan hangat yang penuh kasih sayang, pengertian, dan rasa aman."
  },
  3: {
    title: "Kreator & Komunikator (The Expressive Creator)",
    sifat: "Kreatif, humoris, pandai berbicara, penuh energi, optimis, mudah bersosialisasi.",
    kelebihan: "Bisa menghidupkan suasana, memiliki imajinasi tinggi, dan cepat mencairkan suasana.",
    kelemahan: "Terkadang kurang fokus pada satu hal dan cenderung bertindak impulsif.",
    karir: "Kreator Konten, Artis, Desainer, Penulis, Marketing, Entertainer.",
    asmara: "Menyukai pasangan yang seru, humoris, dan bisa diajak berdiskusi hal-hal menarik."
  },
  4: {
    title: "Pembangun & Pengorganisir (The Organizer)",
    sifat: "Jujur, setia, disiplin, kerja keras, sistematis, sangat bertanggung jawab.",
    kelebihan: "Sangat dapat diandalkan, konsisten, dan memiliki perencanaan masa depan yang matang.",
    kelemahan: "Cenderung kaku terhadap perubahan mendadak dan terkadang terlalu perfeksionis.",
    karir: "Insinyur, Akuntan, Peneliti, Polisi/TNI, Manajer Proyek, Analis.",
    asmara: "Mencari komitmen jangka panjang yang stabil, konsisten, dan saling percaya."
  },
  5: {
    title: "Petualang & Pembebas (The Free Spirit)",
    sifat: "Antusias, fleksibel, suka kebebasan, cepat beradaptasi, berani, serba bisa.",
    kelebihan: "Mudah berteman di lingkungan baru, pandai mencari peluang, dan tanggap terhadap peluang.",
    kelemahan: "Cepat merasa bosan dengan rutinitas dan terkadang kurang sabar menanti proses.",
    karir: "Jurnalis, Traveler, Event Organizer, Pilot/Pramugari, Sales Executive, Wirausaha.",
    asmara: "Butuh pasangan yang tidak mengekang, suka berpetualang, dan terbuka akan hal baru."
  },
  6: {
    title: "Pelindung & Pengayom (The Caregiver)",
    sifat: "Penyayang, hangat, bertanggung jawab tinggi, protektif, berjiwa kekeluargaan.",
    kelebihan: "Sangat perhatian terhadap orang tersayang dan selalu menjadi tempat bersandar.",
    kelemahan: "Terlalu memikirkan masalah orang lain hingga terkadang mengabaikan diri sendiri.",
    karir: "Dokter/Perawat, Guru, Pekerja Sosial, Desainer Interior, Dokter Hewan, Manajer HR.",
    asmara: "Sangat setia, penuh pengorbanan, dan selalu berusaha membahagiakan pasangan."
  },
  7: {
    title: "Pengamat & Cendikiawan (The Seeker & Analyst)",
    sifat: "Analitis, kritis, intuitif, tenang, bijaksana, menyukai kedalaman ilmu.",
    kelebihan: "Dapat menganalisis situasi dengan sangat tajam dan memiliki intuisi yang kuat.",
    kelemahan: "Terkadang cenderung tertutup (introvert) dan terlalu banyak berpikir (overthinking).",
    karir: "Ilmuwan, Analis Data, Detektif/Investigator, Programmer, Penulis Buku, Konsultan.",
    asmara: "Menyukai kedalaman percakapan intelektual dan membutuhkan waktu untuk benar-benar terbuka."
  },
  8: {
    title: "Penguasa & Eksekutif (The Achiever)",
    sifat: "Karismatik, berorientasi target, tangguh, berjiwa bisnis, berani, visioner.",
    kelebihan: "Memiliki naluri keuangan/bisnis yang tajam dan tak pantang menyerah menghadapi krisis.",
    kelemahan: "Terkadang terlalu sibuk bekerja (workaholic) atau terlalu menuntut hasil tinggi.",
    karir: "Pebisnis/Pengusaha, Banker, Pengacara, Manajer Investasi, CEO, Produser.",
    asmara: "Mengagumi pasangan yang mandiri, memiliki ambisi, serta dapat mengimbangi langkah hidupnya."
  },
  9: {
    title: "Humanis & Inspirator (The Humanitarian)",
    sifat: "Dermawan, berjiwa seni, toleran, visioner, berwawasan luas, penyabar.",
    kelebihan: "Suka membantu sesama, berjiwa besar, dan mampu menginspirasi banyak orang.",
    kelemahan: "Terlalu idealis dan terkadang sulit menolak permintaan bantuan orang lain.",
    karir: "Aktivis Kemanusiaan, Seniman, Filantropis, Filosfer, Konsultan Karir, Penulis.",
    asmara: "Menginginkan cinta yang murni, tulus, dan saling menginspirasi dalam kebaikan."
  }
};

const ELEMENTS = [
  { name: "Api 🔴", traits: "Penuh gairah, bersemangat, tegas, dan menjadi energi penggerak." },
  { name: "Air 🔵", traits: "Intuitif, fleksibel, mampu menyesuaikan diri, dan beremosi mendalam." },
  { name: "Angin 🍃", traits: "Cerdas, komunikatif, lincah berpikir, dan suka wawasan baru." },
  { name: "Tanah 🟤", traits: "Kokoh, stabil, realistis, dan dapat diandalkan dalam situasi sulit." },
  { name: "Logam ⚔️", traits: "Fokus, tajam, berprinsip teguh, dan tak mudah tergoyahkan." }
];

const AURAS = [
  "Emas Keemasan ✨ (Energi Karisma & Kesuksesan)",
  "Biru Samudra 🌊 (Energi Ketenangan & Intuisi Tajam)",
  "Ungu Merak 🔮 (Energi Spiritual & Wawasan Tinggi)",
  "Hijau Zamrud 🌿 (Energi Penyembuhan & Keharmonisan)",
  "Merah Delima 🔴 (Energi Keberanian & Daya Juang)",
  "Perak Bersinar ⚪ (Energi Kejelasan Pikiran & Kemurnian)"
];

function calculateDestinyNumber(name) {
  const clean = name.toLowerCase().replace(/[^a-z]/g, "");
  let sum = 0;
  for (const char of clean) {
    sum += NUMEROLOGY_MAP[char] || 0;
  }
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    let temp = 0;
    for (const digit of String(sum)) {
      temp += parseInt(digit);
    }
    sum = temp;
  }
  if (sum === 11 || sum === 22 || sum === 33) sum = (sum % 9) || 9;
  return sum || 1;
}

function getHashValue(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

async function handler(m, { sock }) {
  const namaInput = m.args.join(" ").trim();
  if (!namaInput) {
    return m.reply(
      `🔮 *ᴀɴᴀʟɪsɪs ᴀʀᴛɪ ɴᴀᴍᴀ & ᴋᴇᴘʀɪʙᴀᴅɪᴀɴ*\n\n` +
      `> Masukkan nama lengkap atau nama panggilan\n\n` +
      `\`Contoh: ${m.prefix}artinama Mzky\``
    );
  }

  m.react("🔮");

  try {
    let apiData = null;
    try {
      const url = `https://api.siputzx.my.id/api/primbon/artinama?nama=${encodeURIComponent(namaInput)}`;
      const res = await axios.get(url, { timeout: 8000 });
      if (res.data?.status && res.data?.data) {
        apiData = res.data.data;
      }
    } catch (e) {}

    const destinyNum = calculateDestinyNumber(namaInput);
    const traitInfo = DESTINY_TRAITS[destinyNum] || DESTINY_TRAITS[1];

    const hash = getHashValue(namaInput.toLowerCase());
    const elementObj = ELEMENTS[hash % ELEMENTS.length];
    const auraText = AURAS[hash % AURAS.length];

    const formattedName = namaInput
      .split(" ")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    let txt = `🔮 *ᴀɴᴀʟɪsɪs ᴀʀᴛɪ ɴᴀᴍᴀ & ᴋᴇᴘʀɪʙᴀᴅɪᴀɴ*\n\n`;
    txt += `╭─〔 👤 *${formattedName.toUpperCase()}* 〕───⬣\n`;
    txt += `│  🔢 *Angka Takdir:* \`${destinyNum}\` - ${traitInfo.title}\n`;
    txt += `│  🌟 *Elemen Jiwa:* ${elementObj.name}\n`;
    txt += `│  🎨 *Aura Energi:* ${auraText}\n`;
    txt += `╰─────────────────⬣\n\n`;

    if (apiData?.arti) {
      txt += `📜 *Makna & Arti Nama (Primbon):*\n`;
      txt += `> ${apiData.arti.trim().replace(/\n+/g, "\n> ")}\n\n`;
    } else {
      txt += `📜 *Karakter Dasar Nama:*
> Nama *${formattedName}* membawa getaran energi yang ${elementObj.traits.toLowerCase()} Karakter pemilik nama ini memiliki ciri khas pembawaan yang kuat dan daya pikat tersendiri dalam pergaulan.\n\n`;
    }

    txt += `💎 *Karakteristik & Sifat Utama:*
• ${traitInfo.sifat}
• Memiliki energi jiwa elemen ${elementObj.name} yang bersifat: _${elementObj.traits}_

✨ *Kelebihan Utama:*
• ${traitInfo.kelebihan}

⚠️ *Tantangan / Kelemahan:*
• ${traitInfo.kelemahan}

💼 *Karir & Potensi Sukses:*
• ${traitInfo.karir}

❤️ *Gaya Asmara & Hubungan:*
• ${traitInfo.asmara}`;

    m.react("✅");
    await m.reply(txt);
  } catch (error) {
    console.error("[ArtiNama] Error:", error.message);
    m.react("☢");
    return m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };