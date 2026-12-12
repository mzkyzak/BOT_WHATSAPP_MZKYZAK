/**
 * shalawat.js — Kumpulan Sholawat Nabi Lengkap
 *
 * Fitur:
 * - 14 Sholawat Nabi Populer & Mu'tabarah
 * - Teks Arab berharakat lengkap
 * - Transliterasi Latin yang jelas
 * - Arti / Terjemahan Bahasa Indonesia
 * - Fadhilah, Khasiat, & Waktu Pengamalan
 * - Pencarian berdasarkan nama, nomor urut, atau kata kunci
 * - Mode acak (.sholawat random)
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import te from "../../src/lib/mzkyzak-error.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
  name: "sholawat",
  alias: ["shalawat", "selawat", "sholawatnabi", "kumpulansholawat", "solawat", "doasholawat"],
  category: "islamic",
  description: "Kumpulan Sholawat Nabi lengkap dengan teks Arab, Latin, Arti, dan Keutamaan (Fadhilah)",
  usage: ".sholawat [nomor / nama sholawat / random]",
  example: ".sholawat nariyah",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

// Fallback loader for sholawat data
function loadSholawatData() {
  const possiblePaths = [
    path.resolve(__dirname, "../../src/data/sholawat.json"),
    path.resolve(__dirname, "../src/data/sholawat.json"),
    path.resolve(process.cwd(), "src/data/sholawat.json"),
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      try {
        const raw = fs.readFileSync(p, "utf-8");
        return JSON.parse(raw);
      } catch (err) {
        console.warn("[SHALAWAT] Gagal parse JSON dari path:", p, err.message);
      }
    }
  }
  return null;
}

export async function handler(m, { text, prefix, command }) {
  try {
    const list = loadSholawatData();

    if (!Array.isArray(list) || list.length === 0) {
      return m.reply(
        `⚠️ *Data Sholawat belum tersedia!*\n` +
        `File database \`src/data/sholawat.json\` tidak ditemukan atau kosong.`
      );
    }

    const q = (text || "").trim().toLowerCase();

    // ── 1. RANDOM SHOLAWAT ──────────────────────────────────────────────────
    if (q === "random" || q === "acak") {
      const item = list[Math.floor(Math.random() * list.length)];
      return sendSholawatDetail(m, item, list.length);
    }

    // ── 2. DAFTAR LENGKAP (LIST / MENU) JIKA KOSONG ATAU 'LIST' ─────────────
    if (!q || q === "list" || q === "menu" || q === "daftar") {
      let menuText = `✨ *KUMPULAN SHOLAWAT NABI LENGKAP* ✨\n`;
      menuText += `_Panduan bacaan Sholawat Nabi mu'tabarah beserta Arab, Latin, Terjemahan, dan Fadhilahnya._\n\n`;
      menuText += `╭───❖ *DAFTAR SHOLAWAT* ❖───\n`;

      list.forEach((item) => {
        const fadhilahSingkat = item.keutamaan ? item.keutamaan.split(".")[0].replace(/\n/g, " ") : "";
        menuText += `│ *${item.id}.* *${item.nama}*\n`;
        if (fadhilahSingkat) {
          menuText += `│    └ 💡 _${fadhilahSingkat.slice(0, 55)}..._\n`;
        }
      });

      menuText += `╰───────────────────────────\n\n`;
      menuText += `📖 *Cara Membaca Sholawat:*\n`;
      menuText += `• Berdasarkan nomor: \`${prefix}${command} 2\`\n`;
      menuText += `• Berdasarkan nama: \`${prefix}${command} nariyah\`\n`;
      menuText += `• Sholawat harian acak: \`${prefix}${command} random\`\n\n`;
      menuText += `_\"Barangsiapa bersholawat kepadaku satu kali, niscaya Allah bersholawat kepadanya sepuluh kali.\"_ (HR. Muslim)`;

      return m.reply(menuText);
    }

    // ── 3. CARI BERDASARKAN NOMOR URUT ──────────────────────────────────────
    const num = parseInt(q, 10);
    if (!isNaN(num)) {
      const foundByNum = list.find((it) => it.id === num);
      if (foundByNum) {
        return sendSholawatDetail(m, foundByNum, list.length);
      }
      return m.reply(
        `❌ Sholawat dengan nomor urut *#${num}* tidak ditemukan.\n` +
        `Pilihan nomor yang tersedia: *1 s.d. ${list.length}*.\n` +
        `Ketik \`${prefix}${command}\` untuk melihat daftar lengkap.`
      );
    }

    // ── 4. CARI BERDASARKAN NAMA / TAG / KATA KUNCI ─────────────────────────
    const matches = list.filter((it) => {
      const matchName = it.nama?.toLowerCase().includes(q);
      const matchTag = Array.isArray(it.tag) && it.tag.some((t) => t.toLowerCase().includes(q));
      const matchFadhilah = it.keutamaan?.toLowerCase().includes(q);
      return matchName || matchTag || matchFadhilah;
    });

    if (matches.length === 1) {
      return sendSholawatDetail(m, matches[0], list.length);
    }

    if (matches.length > 1) {
      let resultText = `🔍 *Hasil Pencarian Sholawat: \"${text}\"*\n\n`;
      matches.forEach((item) => {
        resultText += `• *#${item.id}* - *${item.nama}*\n  Ketik: \`${prefix}${command} ${item.id}\`\n\n`;
      });
      return m.reply(resultText.trim());
    }

    // Jika tidak ditemukan
    return m.reply(
      `❌ Sholawat dengan kata kunci *\"${text}\"* tidak ditemukan.\n\n` +
      `💡 Contoh pencarian yang tersedia:\n` +
      `• \`${prefix}${command} ibrahimiyah\`\n` +
      `• \`${prefix}${command} nariyah\`\n` +
      `• \`${prefix}${command} tibbil qulub\`\n` +
      `• \`${prefix}${command} jibril\`\n` +
      `• \`${prefix}${command} munjiyat\`\n` +
      `• \`${prefix}${command} fatih\`\n` +
      `• \`${prefix}${command} asyghil\`\n\n` +
      `Ketik \`${prefix}${command}\` untuk melihat seluruh daftar (${list.length} sholawat).`
    );
  } catch (err) {
    console.error("[SHALAWAT ERROR]", err);
    await m.react?.("❌");
    return m.reply(te(prefix || ".", command, m.pushName));
  }
}

function sendSholawatDetail(m, item, total) {
  let res = `✨ *${item.nama.toUpperCase()}* ✨\n`;
  res += `_Sholawat Nomor ${item.id} dari ${total}_\n`;
  res += `────────────────────────────\n\n`;

  res += `📖 *Teks Arab:*\n`;
  res += `${item.arab}\n\n`;

  res += `🔤 *Bacaan Latin:*\n`;
  res += `_${item.latin}_\n\n`;

  res += `🌐 *Artinya:*\n`;
  res += `\"${item.arti}\"\n\n`;

  if (item.keutamaan) {
    res += `💡 *Fadhilah & Keutamaan:*\n`;
    res += `${item.keutamaan}\n\n`;
  }

  res += `────────────────────────────\n`;
  res += `_\"Allahumma sholli 'ala sayyidina Muhammad wa 'ala ali sayyidina Muhammad.\"_ 🤲`;

  return m.reply(res);
}

export default handler;
