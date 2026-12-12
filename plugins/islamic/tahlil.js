/**
 * tahlil.js — Panduan Tahlil Lengkap & Doa Arwah
 *
 * Menyajikan susunan bacaan Tahlil lengkap berdasarkan kitab Majmu' Syarif (NU Online):
 * - Tawasul / Hadharah Pengantar Al-Fatihah
 * - Surat Al-Ikhlas, Al-Falaq, An-Nas, Al-Fatihah
 * - Ayat Kursi & Ayat-ayat Al-Qur'an
 * - Tahlil, Tasbih, Tahmid, Shalawat, Istighfar
 * - Doa Tahlil Lengkap, Doa Arwah & Ahli Kubur
 *
 * Data offline tersedia di src/assets/tahlil.json dengan fallback API online.
 */

import axios from "axios";
import fs from "fs";
import path from "path";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "tahlil",
  alias: ["tahlilan", "doatahlil", "bacaantahlil", "tahlillengkap", "hadharah"],
  category: "islamic",
  description: "Panduan Tahlil Lengkap (Doa, Bacaan, dan Tata Cara)",
  usage: ".tahlil [nomor/judul] | .tahlil list | .tahlil doa | .tahlil full",
  example: ".tahlil 1 atau .tahlil doa atau .tahlil kursi",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

let cacheTahlil = null;

async function getTahlilData() {
  if (cacheTahlil && Array.isArray(cacheTahlil) && cacheTahlil.length > 0) {
    return cacheTahlil;
  }

  // 1. Cek file offline lokal terlebih dahulu (cepat & tahan offline)
  const localPath = path.join(process.cwd(), "src", "assets", "tahlil.json");
  if (fs.existsSync(localPath)) {
    try {
      const raw = fs.readFileSync(localPath, "utf-8");
      cacheTahlil = JSON.parse(raw);
      if (Array.isArray(cacheTahlil) && cacheTahlil.length > 0) {
        return cacheTahlil;
      }
    } catch (e) {
      console.warn("[tahlil] Gagal membaca tahlil.json lokal:", e.message);
    }
  }

  // 2. Fallback: Ambil dari API online jika lokal belum tersedia
  try {
    const res = await axios.get("https://islamic-api-zhirrr.vercel.app/api/tahlil", {
      timeout: 10000,
    });
    if (res.data && res.data.data && Array.isArray(res.data.data)) {
      cacheTahlil = res.data.data;
      // Simpan salinan ke lokal untuk request berikutnya
      try {
        const dir = path.dirname(localPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(localPath, JSON.stringify(cacheTahlil, null, 2), "utf-8");
      } catch (_) {}
      return cacheTahlil;
    }
  } catch (err) {
    console.warn("[tahlil] Gagal fetch API online:", err.message);
  }

  throw new Error("Data tahlil tidak dapat dimuat.");
}

async function handler(m) {
  const query = (m.args && m.args.length > 0) ? m.args.join(" ").trim() : "";
  const cmd = (m.command || "").toLowerCase();

  if (m.react) m.react("🤲");

  try {
    const dataTahlil = await getTahlilData();

    // ── FITUR 1: PINTASAN KHUSUS DOA TAHLIL (.doatahlil ATAU .tahlil doa) ──
    if (cmd === "doatahlil" || query.toLowerCase() === "doa" || query.toLowerCase() === "doaarwah") {
      const doaTahlilItem = dataTahlil.find((it) => it.id === 28) || dataTahlil.find((it) => it.title.toLowerCase().includes("doa tahlil"));
      
      if (!doaTahlilItem) {
        return m.reply("❌ Doa tahlil tidak ditemukan dalam data.");
      }

      let text = `🤲 *DOA TAHLIL & DOA ARWAH LENGKAP*\n`;
      text += `_Berdasarkan Kitab Majmu' Syarif (NU Online)_\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
      text += `📖 *Lafadz Doa:*\n${doaTahlilItem.arabic}\n\n`;
      text += `🌍 *Terjemahan:*\n"${doaTahlilItem.translation}"\n\n`;
      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `💡 *Doa Khusus Tambahan:*\n`;
      text += `• \`${m.prefix}tahlil 40\` : Doa Khusus Ahli Kubur (Laki-laki)\n`;
      text += `• \`${m.prefix}tahlil 41\` : Doa Khusus Ahli Kubur (Perempuan)\n`;
      text += `• \`${m.prefix}tahlil 42\` : Doa Khusus Ahli Kubur yang Diziarahi\n`;
      text += `• \`${m.prefix}tahlil list\` : Daftar seluruh 44 susunan tahlil`;

      if (m.react) m.react("✅");
      return m.reply(text);
    }

    // ── FITUR 2: BACAAN FULL / LENGKAP (.tahlil full ATAU .tahlil lengkap) ──
    if (query.toLowerCase() === "full" || query.toLowerCase() === "lengkap") {
      let fullText = `📿 *SUSUNAN INTI BACAAN TAHLIL*\n`;
      fullText += `_Berdasarkan Kitab Majmu' Syarif_\n`;
      fullText += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

      // Menampilkan urutan inti bacaan 1 sampai 28
      const coreItems = dataTahlil.slice(0, 28);
      coreItems.forEach((item) => {
        fullText += `*${item.id}. ${item.title.toUpperCase()}*\n`;
        fullText += `${item.arabic}\n\n`;
        fullText += `_"${item.translation}"_\n\n`;
        fullText += `─────────────────────\n\n`;
      });

      fullText += `💡 *Untuk membaca doa pengiring ahli kubur:*\n`;
      fullText += `Ketik: \`${m.prefix}tahlil 40\` atau \`${m.prefix}tahlil 41\``;

      if (m.react) m.react("✅");
      return m.reply(fullText);
    }

    // ── FITUR 3: BACAAN SPESIFIK BERDASARKAN NOMOR (.tahlil 1, .tahlil 12, dll) ──
    const num = parseInt(query, 10);
    if (!isNaN(num) && num >= 1 && num <= dataTahlil.length) {
      const item = dataTahlil.find((it) => it.id === num);
      if (item) {
        let text = `📿 *BACAAN TAHLIL NO. ${item.id}*\n`;
        text += `📌 *${item.title.toUpperCase()}*\n`;
        text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
        text += `📖 *Teks Arab:*\n${item.arabic}\n\n`;
        text += `🌍 *Terjemahan:*\n"${item.translation}"\n\n`;
        text += `━━━━━━━━━━━━━━━━━━━━━\n`;
        text += `⏮️ *Sebelumnya:* \`${m.prefix}tahlil ${Math.max(1, num - 1)}\`\n`;
        text += `⏭️ *Berikutnya:* \`${m.prefix}tahlil ${Math.min(dataTahlil.length, num + 1)}\`\n`;
        text += `📋 *Daftar Bacaan:* \`${m.prefix}tahlil list\``;

        if (m.react) m.react("✅");
        return m.reply(text);
      }
    }

    // ── FITUR 4: CARI BERDASARKAN JUDUL (.tahlil ikhlas, .tahlil kursi, dll) ──
    if (query && query.toLowerCase() !== "list" && query.toLowerCase() !== "daftar") {
      const found = dataTahlil.filter((it) =>
        it.title.toLowerCase().includes(query.toLowerCase())
      );

      if (found.length === 1) {
        const item = found[0];
        let text = `📿 *BACAAN TAHLIL NO. ${item.id}*\n`;
        text += `📌 *${item.title.toUpperCase()}*\n`;
        text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
        text += `📖 *Teks Arab:*\n${item.arabic}\n\n`;
        text += `🌍 *Terjemahan:*\n"${item.translation}"\n\n`;
        text += `━━━━━━━━━━━━━━━━━━━━━\n`;
        text += `💡 *Ketik:* \`${m.prefix}tahlil list\` untuk melihat nomor bacaan lainnya.`;

        if (m.react) m.react("✅");
        return m.reply(text);
      } else if (found.length > 1) {
        let text = `🔍 *HASIL PENCARIAN TAHLIL: "${query}"*\n`;
        text += `Ditemukan ${found.length} bacaan yang cocok:\n\n`;
        found.forEach((it) => {
          text += `▫️ *[${it.id}]* ${it.title}\n`;
        });
        text += `\n─────────────────────\n`;
        text += `💡 *Buka bacaan:* \`${m.prefix}tahlil <nomor>\`\n`;
        text += `Contoh: \`${m.prefix}tahlil ${found[0].id}\``;

        if (m.react) m.react("📋");
        return m.reply(text);
      }
    }

    // ── FITUR 5: MENU UTAMA / DAFTAR BACAAN (.tahlil ATAU .tahlil list) ──
    let menu = `📿 *PANDUAN SUSUNAN TAHLIL LENGKAP*\n`;
    menu += `_Berdasarkan Kitab Majmu' Syarif (NU Online)_\n`;
    menu += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    dataTahlil.forEach((it) => {
      menu += `*${it.id}.* ${it.title}\n`;
    });

    menu += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
    menu += `📖 *Cara Penggunaan:*\n`;
    menu += `• \`${m.prefix}tahlil <nomor>\` : Menampilkan bacaan nomor tertentu\n`;
    menu += `  _Contoh:_ \`${m.prefix}tahlil 1\` atau \`${m.prefix}tahlil 12\`\n`;
    menu += `• \`${m.prefix}tahlil <kata kunci>\` : Mencari bacaan berdasarkan judul\n`;
    menu += `  _Contoh:_ \`${m.prefix}tahlil ikhlas\` atau \`${m.prefix}tahlil kursi\`\n`;
    menu += `• \`${m.prefix}tahlil doa\` : Membuka Doa Tahlil & Doa Arwah lengkap\n`;
    menu += `• \`${m.prefix}tahlil full\` : Menampilkan seluruh rangkaian tahlil inti\n`;

    if (m.react) m.react("📋");
    return m.reply(menu);
  } catch (error) {
    console.error("[tahlil] Error:", error);
    if (m.react) m.react("☢️");
    return m.reply(te(m.prefix || ".", m.command || "tahlil", m.pushName));
  }
}

export { pluginConfig as config, handler };
export default handler;
