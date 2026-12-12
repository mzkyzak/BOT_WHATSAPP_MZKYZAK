import axios from "axios";
import * as cheerio from "cheerio";

const pluginConfig = {
  name: "spekhp",
  alias: ["spek", "spesifikasi", "spesifikasiphone"],
  category: "search",
  description:
    "Mencari spesifikasi lengkap smartphone beserta kelebihan & kekurangan dari Carisinyal.",
  usage: ".spekhp <nama hp>",
  example: ".spekhp infinix hot 50",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 2,
  isEnabled: true,
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

async function request(url) {
  const { data } = await axios.get(url, {
    headers: { "User-Agent": UA },
    timeout: 12000,
  });
  return data;
}

// ─── SEARCH ───
async function searchPhone(keyword) {
  const html = await request(
    `https://carisinyal.com/hp/?s=${encodeURIComponent(keyword)}`
  );
  const $ = cheerio.load(html);
  const results = [];
  const seen = new Set();

  $("article a[href*='/hp/']").each((_, el) => {
    const href = $(el).attr("href") || "";
    if (!href.match(/\/hp\/[a-z0-9-]+\/?$/) || seen.has(href)) return;
    seen.add(href);
    const text = $(el).text().trim();
    const slug = href.match(/\/hp\/([a-z0-9-]+)/)?.[1] || "";
    const name =
      text ||
      slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    if (name) results.push({ title: name, url: href });
  });

  if (results.length === 0) {
    $(".oxy-post").each((_, el) => {
      const titleEl = $(el).find(".oxy-post-title");
      const title = titleEl.text().trim();
      const href = titleEl.attr("href") || "";
      if (title && href && href.includes("/hp/") && !seen.has(href)) {
        seen.add(href);
        results.push({ title, url: href });
      }
    });
  }

  return results;
}

// ─── DETAIL: Parse specs by SECTIONS ───
async function fetchDetail(url) {
  const html = await request(url);
  const $ = cheerio.load(html);

  // Parse specs with section awareness
  // Carisinyal groups specs into sections with .box-judul headers or
  // separator elements. We track order to know which "Jenis" is which.
  const allRows = [];
  $(".box-baris").each((idx, el) => {
    const children = $(el).children();
    if (children.length >= 2) {
      const k = $(children[0]).text().trim().replace(/\s+/g, " ");
      const v = $(children[1]).text().trim().replace(/\s+/g, " ");
      if (k && v) {
        allRows.push({ key: k, value: v, index: idx });
      }
    }
  });

  // Identify sections by known key sequences:
  // General: Rilis, Jaringan
  // Body: SIM Card, eSIM, Dimensi, Berat, Ketahanan
  // Display: Jenis (IPS/AMOLED), Ukuran, Refresh Rate, Resolusi, Rasio, Kerapatan, Proteksi
  // Performance: Chipset, CPU, GPU, RAM, Jenis RAM, Memori Internal, Jenis Memori, Memori Eksternal
  // Camera Rear: Jumlah Kamera, Konfigurasi, Fitur, Resolusi Video (first occurrence)
  // Camera Front: Jumlah Kamera, Konfigurasi, Fitur, Resolusi Video (second occurrence)
  // Connectivity: WLAN, Bluetooth, Infrared, NFC, GPS, USB
  // Battery: Jenis (Li-Po), Kapasitas, Daya Pengisian, Wireless, Reverse, Bypass
  // System: OS (Saat Rilis), Jaminan Update
  // Others: Sensor, Jack 3.5mm, Warna

  const sections = {
    general: {},
    body: {},
    display: {},
    performance: {},
    cameraRear: {},
    cameraFront: {},
    connectivity: {},
    battery: {},
    system: {},
    audio: {},
    other: {},
    extras: [], // "Fitur Lainnya" entries
  };

  // Track which camera section we're in
  let cameraCount = 0;
  let currentSection = "general";

  for (const row of allRows) {
    const k = row.key;
    const v = row.value;

    // Detect section transitions by key names
    if (k === "Rilis" || k === "Jaringan") {
      currentSection = "general";
    } else if (k === "SIM Card" || k === "eSIM") {
      currentSection = "body";
    } else if (k === "Dimensi" || k === "Berat" || k === "Ketahanan") {
      currentSection = "body";
    } else if (
      k === "Ukuran" ||
      k === "Refresh Rate" ||
      k === "Resolusi" ||
      k === "Rasio" ||
      k === "Kerapatan" ||
      k === "Proteksi"
    ) {
      currentSection = "display";
    } else if (k === "Jenis" && (v.includes("LCD") || v.includes("AMOLED") || v.includes("TFT") || v.includes("OLED") || v.includes("LTPO"))) {
      currentSection = "display";
    } else if (
      k === "Chipset" ||
      k === "CPU" ||
      k === "GPU" ||
      k === "RAM" ||
      k === "Jenis RAM" ||
      k === "Memori Internal" ||
      k === "Jenis Memori" ||
      k === "Memori Eksternal"
    ) {
      currentSection = "performance";
    } else if (k === "Jumlah Kamera") {
      cameraCount++;
      currentSection = cameraCount <= 1 ? "cameraRear" : "cameraFront";
    } else if (
      k === "Konfigurasi" ||
      (k === "Fitur" && currentSection.startsWith("camera")) ||
      (k === "Resolusi Video" && currentSection.startsWith("camera"))
    ) {
      // Stay in current camera section
    } else if (
      k === "WLAN" ||
      k === "Bluetooth" ||
      k === "Infrared" ||
      k === "NFC" ||
      k === "GPS" ||
      k === "USB"
    ) {
      currentSection = "connectivity";
    } else if (
      k === "Kapasitas" ||
      k === "Daya Pengisian" ||
      k === "Wireless Charging" ||
      k === "Reverse Charging" ||
      k === "Reverse Wireless Charging" ||
      k === "Bypass Charging"
    ) {
      currentSection = "battery";
    } else if (k === "Jenis" && v.includes("-Po")) {
      currentSection = "battery";
    } else if (k === "OS (Saat Rilis)" || k === "Jaminan Update") {
      currentSection = "system";
    } else if (k === "Sensor") {
      currentSection = "other";
    } else if (k === "Jack 3.5mm") {
      currentSection = "audio";
    } else if (k === "Warna") {
      currentSection = "general";
    }

    if (k === "Fitur Lainnya") {
      sections.extras.push({ section: currentSection, value: v });
    } else {
      sections[currentSection][k] = v;
    }
  }

  // Title
  const title = $("h1").first().text().trim();

  // Image
  const image = $('meta[property="og:image"]').attr("content") || null;

  // Harga
  const prices = [];
  $(".harga").each((_, el) => {
    const price = $(el).text().trim();
    if (price && price.startsWith("Rp")) prices.push(price);
  });

  // Link kelebihan/kekurangan
  let prosConsUrl = "";
  $("a").each((_, el) => {
    const href = $(el).attr("href") || "";
    const text = $(el).text().trim().toLowerCase();
    if (
      href.includes("kelebihan-kekurangan") &&
      (text.includes("kelebihan") || text.includes("kekurangan"))
    ) {
      prosConsUrl = href;
    }
  });

  return { title, image, sections, prices, prosConsUrl };
}

// ─── KELEBIHAN & KEKURANGAN ───
async function fetchProsCons(url) {
  try {
    const html = await request(url);
    const $ = cheerio.load(html);
    const pros = [];
    const cons = [];
    let section = "";

    $("h2, h3").each((_, el) => {
      const tag = $(el).prop("tagName");
      const text = $(el).text().trim();
      const lower = text.toLowerCase();

      if (tag === "H2") {
        if (lower.includes("kelebihan")) section = "pro";
        else if (lower.includes("kekurangan")) section = "con";
        else section = "";
      } else if (tag === "H3" && text.match(/^\d+\./)) {
        const point = text.replace(/^\d+\.\s*/, "").trim();
        if (section === "pro" && point) pros.push(point);
        if (section === "con" && point) cons.push(point);
      }
    });

    return { pros, cons };
  } catch {
    return { pros: [], cons: [] };
  }
}

// ─── HELPER ───
function line(label, value) {
  if (!value) return "";
  return `  • *${label}:* ${value}\n`;
}

function sectionBlock(emoji, title, obj, keyMap) {
  let out = `${emoji} *${title}*\n`;
  let hasContent = false;
  for (const [specKey, displayLabel] of keyMap) {
    if (obj[specKey]) {
      out += `  • *${displayLabel}:* ${obj[specKey]}\n`;
      hasContent = true;
    }
  }
  return hasContent ? out + `\n` : "";
}

// ─── HANDLER ───
async function handler(m, { sock, text }) {
  if (!text) {
    return m.reply(
      `📱 *SPESIFIKASI HP LENGKAP*\n\n` +
        `Cari spesifikasi lengkap smartphone beserta kelebihan & kekurangan langsung dari Carisinyal.\n\n` +
        `*CARA PENGGUNAAN:*\n` +
        `> *${m.prefix}spekhp <nama hp>*\n\n` +
        `*CONTOH:*\n` +
        `> *${m.prefix}spekhp oppo a3s*\n` +
        `> *${m.prefix}spekhp samsung galaxy a15*\n` +
        `> *${m.prefix}spekhp infinix hot 50*\n\n` +
        `_Fitur: Spesifikasi lengkap + Harga + Kelebihan & Kekurangan_`
    );
  }

  try {
    await m.react("🕕");
    const results = await searchPhone(text);

    if (!results || results.length === 0) {
      await m.react("❌");
      return m.reply(
        `❌ *HP TIDAK DITEMUKAN*\n\n` +
          `Tidak dapat menemukan ponsel dengan kata kunci *${text}*.\n\n` +
          `💡 *Tips:*\n` +
          `• Gunakan nama lengkap: *infinix hot 50*\n` +
          `• Cek ejaan merk: *samsung*, *xiaomi*, *oppo*\n` +
          `• Coba tanpa angka seri: *redmi note*`
      );
    }

    const phone = results[0];
    const data = await fetchDetail(phone.url);

    if (!data.title) {
      await m.react("❌");
      return m.reply(
        `❌ *GAGAL MENGAMBIL SPESIFIKASI*\n\nData spesifikasi untuk *${phone.title}* tidak dapat diambil. Silakan coba lagi.`
      );
    }

    const s = data.sections;

    // Fetch kelebihan/kekurangan secara paralel
    const prosConsPromise = data.prosConsUrl
      ? fetchProsCons(data.prosConsUrl)
      : Promise.resolve({ pros: [], cons: [] });

    // ═══════ FORMAT OUTPUT ═══════
    let c = `📱 *SPESIFIKASI ${data.title.toUpperCase()}*\n`;
    c += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    // 💰 HARGA
    if (data.prices.length > 0) {
      c += `💰 *HARGA:* ${data.prices[0]}\n\n`;
    }

    // 📅 INFO UMUM
    c += sectionBlock("📅", "INFO UMUM", s.general, [
      ["Rilis", "Rilis"],
      ["Jaringan", "Jaringan"],
      ["Warna", "Warna"],
    ]);

    // 📐 DESAIN & BODI
    c += sectionBlock("📐", "DESAIN & BODI", s.body, [
      ["Dimensi", "Dimensi"],
      ["Berat", "Berat"],
      ["Ketahanan", "Ketahanan"],
      ["SIM Card", "SIM Card"],
      ["eSIM", "eSIM"],
    ]);

    // 🖥️ LAYAR
    c += sectionBlock("🖥️", "LAYAR", s.display, [
      ["Jenis", "Tipe Panel"],
      ["Ukuran", "Ukuran"],
      ["Resolusi", "Resolusi"],
      ["Refresh Rate", "Refresh Rate"],
      ["Rasio", "Rasio"],
      ["Kerapatan", "Kerapatan"],
      ["Proteksi", "Proteksi"],
    ]);

    // ⚙️ PERFORMA
    c += sectionBlock("⚙️", "PERFORMA & MEMORI", s.performance, [
      ["Chipset", "Chipset"],
      ["CPU", "CPU"],
      ["GPU", "GPU"],
      ["RAM", "RAM"],
      ["Jenis RAM", "Jenis RAM"],
      ["Memori Internal", "Storage"],
      ["Jenis Memori", "Jenis Memori"],
      ["Memori Eksternal", "MicroSD"],
    ]);

    // 📸 KAMERA BELAKANG
    c += sectionBlock("📸", "KAMERA BELAKANG", s.cameraRear, [
      ["Jumlah Kamera", "Jumlah"],
      ["Konfigurasi", "Konfigurasi"],
      ["Fitur", "Fitur"],
      ["Resolusi Video", "Video"],
    ]);

    // 🤳 KAMERA DEPAN
    c += sectionBlock("🤳", "KAMERA DEPAN", s.cameraFront, [
      ["Jumlah Kamera", "Jumlah"],
      ["Konfigurasi", "Konfigurasi"],
      ["Fitur", "Fitur"],
      ["Resolusi Video", "Video"],
    ]);

    // 📡 KONEKTIVITAS
    c += sectionBlock("📡", "KONEKTIVITAS", s.connectivity, [
      ["WLAN", "WiFi"],
      ["Bluetooth", "Bluetooth"],
      ["Infrared", "Infrared"],
      ["NFC", "NFC"],
      ["GPS", "GPS"],
      ["USB", "USB"],
    ]);

    // 🔋 BATERAI
    c += sectionBlock("🔋", "BATERAI", s.battery, [
      ["Jenis", "Jenis"],
      ["Kapasitas", "Kapasitas"],
      ["Daya Pengisian", "Pengisian"],
      ["Wireless Charging", "Wireless Charging"],
      ["Reverse Charging", "Reverse Charging"],
      ["Reverse Wireless Charging", "Reverse Wireless"],
      ["Bypass Charging", "Bypass Charging"],
    ]);

    // 💻 SISTEM
    c += sectionBlock("💻", "SISTEM", s.system, [
      ["OS (Saat Rilis)", "OS Saat Rilis"],
      ["Jaminan Update", "Jaminan Update"],
    ]);

    // 🔊 AUDIO & SENSOR
    const audioSensor = { ...s.audio, ...s.other };
    c += sectionBlock("🔊", "AUDIO & SENSOR", audioSensor, [
      ["Jack 3.5mm", "Jack 3.5mm"],
      ["Sensor", "Sensor"],
    ]);

    // ✅❌ KELEBIHAN & KEKURANGAN
    const { pros, cons } = await prosConsPromise;
    if (pros.length > 0 || cons.length > 0) {
      c += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
      if (pros.length > 0) {
        c += `✅ *KELEBIHAN*\n`;
        pros.forEach((p) => (c += `  ✓ ${p}\n`));
        c += `\n`;
      }
      if (cons.length > 0) {
        c += `❌ *KEKURANGAN*\n`;
        cons.forEach((p) => (c += `  ✗ ${p}\n`));
        c += `\n`;
      }
    }

    // 📌 FITUR TAMBAHAN
    if (s.extras.length > 0) {
      c += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
      c += `📌 *FITUR TAMBAHAN*\n`;
      s.extras.forEach((f) => (c += `  • ${f.value}\n`));
      c += `\n`;
    }

    c += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    c += `🔗 *Sumber:* Carisinyal.com`;

    // Send
    if (data.image) {
      await sock.sendMessage(
        m.chat,
        { image: { url: data.image }, caption: c },
        { quoted: m }
      );
    } else {
      await m.reply(c);
    }
    await m.react("✅");
  } catch (e) {
    console.error("[SpekhpPlugin Error]:", e);
    await m.react("❌");
    m.reply(
      `❌ *GAGAL MENGAMBIL DATA*\n\nMaaf, sistem mengalami gangguan saat mengambil data spesifikasi. Silakan coba lagi nanti.`
    );
  }
}

export { pluginConfig as config, handler };
