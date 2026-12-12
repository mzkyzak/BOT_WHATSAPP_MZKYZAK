// plugins/game/tebakwarna.js
// Tebak Warna (Ishihara) - lihat lempengan bercak warna, tebak angkanya
// Jawaban dicocokkan lewat `answerHandler` yang di-route oleh src/handler.js
// (session dibuat via mzkyzak-game-data dengan gameType "tebakwarna")
// ESM Plugin

import axios from "axios";

import {
  checkAnswerAdvanced,
  createSession,
  endSession,
  formatRemainingTime,
  getProgressiveHint,
  getRemainingTime,
  getSession,
  hasActiveSession,
  isSurrender,
  normalizeAnswer,
  setSessionTimer,
} from "../../src/lib/mzkyzak-game-data.js";
import { getDatabase } from "../../src/lib/mzkyzak-database.js";
import { getGameContextInfo } from "../../src/lib/mzkyzak-context.js";

let fetchBuffer = null;
try {
  const utils = await import("../../src/lib/mzkyzak-utils.js");
  fetchBuffer = utils.fetchBuffer || null;
} catch { }

const GAME = "tebakwarna";
const TIMEOUT = 60000;
const DATA_URL =
  "https://raw.githubusercontent.com/siputzx/databasee/main/games/butawarna.json";
const CACHE_TTL = 30 * 60 * 1000;

const pluginConfig = {
  name: "tebakwarna",
  alias: ["whowarna", "twarna", "butawarna"],
  category: "game",
  description: "Tebak angka pada lempengan buta warna (Ishihara)",
  usage: ".tebakwarna",
  example: ".tebakwarna",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

// database kecil (13 plate), disimpan sebentar supaya tidak spam GitHub
let cache = { list: [], fetchedAt: 0 };

async function loadPlates(force = false) {
  if (!force && cache.list.length && Date.now() - cache.fetchedAt < CACHE_TTL) {
    return cache.list;
  }

  const res = await axios.get(DATA_URL, { timeout: 30000 });
  const raw = Array.isArray(res.data) ? res.data : [];
  const list = raw.filter(
    (v) =>
      v &&
      v.correct !== undefined &&
      String(v.correct).trim() &&
      typeof v.image === "string" &&
      v.image.startsWith("http"),
  );

  if (!list.length) throw new Error("database warna tidak valid/kosong");

  cache = { list, fetchedAt: Date.now() };
  return list;
}

async function scrapeWarna() {
  let list;
  try {
    list = await loadPlates();
  } catch {
    // sekali percobaan paksa, siapa tahu responsnya pernah rusak
    list = await loadPlates(true);
  }
  const pick = list[Math.floor(Math.random() * list.length)];
  return {
    image: pick.image,
    plate: String(pick.plate || ""),
    answer: normalizeAnswer(String(pick.correct)),
    raw: String(pick.correct).trim(),
  };
}

// "12" | "angka 12" | "12." -> "12"
function digitsOf(text) {
  return String(text || "").replace(/[^0-9]/g, "");
}

function hintOf(answer) {
  const ans = String(answer || "");
  if (ans.length < 2) return "_".repeat(ans.length || 1);
  return `${ans[0]}${"_".repeat(Math.max(ans.length - 2, 1))}${ans[ans.length - 1]}`;
}

// Cocokkan jawaban: persis -> hanya digit -> fuzzy (typo)
// Untuk jawaban angka, fuzzy DILARANG: aturan "contains" bikin "29"
// dianggap benar untuk jawaban "2".
function matchAnswer(question, raw) {
  const user = normalizeAnswer(raw);
  if (!user) return { status: "wrong", similarity: 0 };

  const key = question.answer;

  if (user === key || digitsOf(user) === key) {
    return { status: "correct", similarity: 1 };
  }

  if (/^\d+$/.test(key)) {
    // angka: hanya cocok persis, sisanya salah
    return { status: "wrong", similarity: 0 };
  }

  let best = { status: "wrong", similarity: 0 };
  for (const candidate of [key]) {
    const result = checkAnswerAdvanced(candidate, user);
    if (result.similarity > best.similarity) best = result;
  }
  return best;
}

const handler = async (m, { sock, command }) => {
  const client = sock || global.sock;
  const chat = m.chat;
  const cmd = String(command || "").toLowerCase();

  // *.whowarna* = minta klue, bukan mulai game baru
  if (cmd === "whowarna") {
    const session = getSession(chat);
    if (!session || session.gameType !== GAME) {
      return m.reply("❌ Tidak ada game Tebak Warna yang aktif di chat ini.");
    }
    return m.reply(
      `🧩 *KLU TEBAK WARNA*\n\n` +
      `Angka: *${hintOf(session.question.raw)}*\n` +
      `Jumlah digit: *${session.question.raw.length}*\n` +
      `Percobaan: *${session.attempts}x*\n` +
      `⏱️ Sisa waktu: *${formatRemainingTime(getRemainingTime(chat))}*`,
    );
  }

  if (hasActiveSession(chat)) {
    const session = getSession(chat);
    if (session && session.gameType === GAME) {
      return m.reply(
        `⚠️ Masih ada soal Tebak Warna yang belum terjawab!\n` +
        `🧩 Klu: *${hintOf(session.question.raw)}*\n` +
        `⏱️ Sisa waktu: *${formatRemainingTime(getRemainingTime(chat))}*\n\n` +
        `_Jawab langsung atau ketik "nyerah"_`,
      );
    }
    return m.reply(
      `⚠️ Masih ada game *${session?.gameType || "lain"}* aktif di chat ini, jawab dulu ya.`,
    );
  }

  let question;
  try {
    question = await scrapeWarna();
  } catch (e) {
    console.error("[TEBAKWARNA] ambil data:", e?.message || e);
    return m.reply("❌ Gagal mengambil data warna, coba lagi nanti.");
  }

  if (!client?.sendMessage) {
    console.error("[TEBAKWARNA] sock/sendMessage tidak tersedia");
    return m.reply("❌ Game belum bisa dikirim sekarang, coba lagi ya.");
  }

  const caption =
    `🎨 *TES BUTA WARNA (Ishihara)*\n\n` +
    `Angka berapa yang kamu lihat pada gambar ini?\n\n` +
    `⏳ Waktu: *${TIMEOUT / 1000} detik*\n` +
    `🎁 Hadiah: *+1-10 Limit*\n\n` +
    `_Jawab langsung angkanya, ketik "nyerah" untuk menyerah_\n` +
    `_Klu: ketik *.whowarna*`;

  let buffer = null;
  if (fetchBuffer) {
    try {
      buffer = await fetchBuffer(question.image);
    } catch (e) {
      console.warn("[TEBAKWARNA] gambar gagal diunduh:", e?.message || e);
    }
  }

  let sent;
  try {
    sent = await client.sendMessage(
      chat,
      {
        image: buffer || { url: question.image },
        caption,
        contextInfo: getGameContextInfo(),
      },
      { quoted: m },
    );
  } catch (e) {
    console.error("[TEBAKWARNA] kirim gambar:", e?.message || e);
    // image gagal total -> tetap kasih kesempatan lewat link
    try {
      sent = await client.sendMessage(
        chat,
        {
          text: `${caption}\n\n🔗 ${question.image}`,
          contextInfo: getGameContextInfo(),
        },
        { quoted: m },
      );
    } catch (err) {
      console.error("[TEBAKWARNA] kirim teks cadangan:", err?.message || err);
      return m.reply("❌ Gagal mengirim soal, coba lagi nanti.");
    }
  }

  createSession(
    chat,
    GAME,
    { ...question, player: m.sender },
    sent.key,
    TIMEOUT,
  );

  setSessionTimer(chat, async () => {
    try {
      await client.sendMessage(
        chat,
        {
          text:
            `⏱️ *WAKTU HABIS!*\n\n` +
            `Jawaban: *${question.raw}*\n\n` +
            `_Gak ada yang bisa jawab nih~_`,
          contextInfo: getGameContextInfo(),
        },
      );
    } catch (e) {
      console.error("[TEBAKWARNA] timeout reply:", e?.message || e);
    }
  });
};

// Reaksi emoji aman: m.react bisa saja tidak tersedia / gagal
async function react(m, emoji) {
  try {
    await m?.react?.(emoji);
  } catch { }
}

// Dipanggil src/handler.js lewat cachedGamePlugins.get(session.gameType)
const answerHandler = async (m) => {
  const chat = m.chat;
  if (!hasActiveSession(chat)) return false;

  const session = getSession(chat);
  if (!session || session.gameType !== GAME) return false;

  const userAnswer = (m.body || m.text || "").trim();
  if (!userAnswer || userAnswer.startsWith(".")) return false;

  // kalimat panjang = chat biasa, bukan jawaban
  if (normalizeAnswer(userAnswer).length > 20) return false;

  const question = session.question;

  if (isSurrender(userAnswer)) {
    endSession(chat);
    await m.reply(
      `🏳️ *MENYERAH!*\n\n` +
      `Jawaban: *${question.raw}*\n\n` +
      `@${(question.player || m.sender).split("@")[0]} menyerah`,
      { mentions: [(question.player || m.sender)] },
    );
    return true;
  }

  session.attempts++;

  const result = matchAnswer(question, userAnswer);

  if (result.status === "correct") {
    endSession(chat);

    const hadiah = Math.floor(Math.random() * 10) + 1;
    const db = getDatabase();
    db.updateEnergi(m.sender, hadiah);
    db.save();

    const elapsed = ((Date.now() - session.startTime) / 1000).toFixed(1);
    await m.reply(
      `🎉 *BENAR!*\n\n` +
      `🎮 Game : Tebak Warna\n` +
      `🌈 Jawaban: *${question.raw}*\n` +
      `👤 Pemenang: @${m.sender.split("@")[0]}\n` +
      `🧠 Percobaan: *${session.attempts}x*\n` +
      `⏱️ Waktu: *${elapsed}s*\n` +
      `🎁 Reward: *+${hadiah} Limit*`,
      { mentions: [m.sender] },
    );
    return true;
  }

  if (result.status === "close") {
    await react(m, "🔥");
    await m.reply(
      `🔥 *Hampir!* Jawabanmu *${Math.round(result.similarity * 100)}%* mirip!\n` +
      `_Sisa waktu: *${formatRemainingTime(getRemainingTime(chat))}*_`,
    );
    return false;
  }

  const remaining = getRemainingTime(chat);
  if (remaining > 0 && session.attempts < 10) {
    await react(m, "❌");
    await m.reply(
      `❌ Belum bener! Klu: *${hintOf(question.raw) || getProgressiveHint(question.raw, session.attempts)}*\n` +
      `Jumlah digit: *${question.raw.length}*\n` +
      `_Sisa: *${formatRemainingTime(remaining)}*_`,
    );
  }

  return false;
};

handler.help = ["tebakwarna", "whowarna"];
handler.tags = ["game"];
handler.command = /^(tebakwarna|whowarna|twarna|butawarna)$/i;
handler.limit = false;

export { pluginConfig as config, handler, answerHandler };
