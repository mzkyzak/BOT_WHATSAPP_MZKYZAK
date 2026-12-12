// plugins/game/tebaksurah.js
// Tebak Surah - acak ayat (teks + audio qori), pemain tebak nama surahnya
// Jawaban dicocokkan lewat `answerHandler` yang di-route oleh src/handler.js
// (session dibuat via mzkyzak-game-data dengan gameType "tebaksurah")
// ESM Plugin

import axios from "axios";

import {
  checkAnswerAdvanced,
  createSession,
  endSession,
  formatRemainingTime,
  getHint,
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

const GAME = "tebaksurah";
const TIMEOUT = 60000;
const TOTAL_AYAH = 6236;

const pluginConfig = {
  name: "tebaksurah",
  alias: ["whosurah", "tsurah", "tebaksurat"],
  category: "game",
  description: "Baca/dengar ayat lalu tebak nama surahnya (reward Limit)",
  usage: ".tebaksurah",
  example: ".tebaksurah",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

// "Al-Fātīḥah" -> "al fatihah" (latin tanpa diakritik & tanda baca)
function latinName(name) {
  return String(name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Semua bentuk yang boleh dianggap benar
function answerVariants(latin) {
  const spaced = normalizeAnswer(latin);
  if (!spaced) return [];

  const noAl = spaced.replace(/^(al|ar|an|adz|as)\s+/, "");

  return [...new Set([
    spaced,
    spaced.replace(/\s+/g, ""),
    noAl,
    noAl.replace(/\s+/g, ""),
  ].filter(Boolean))];
}

function titleCase(text) {
  return String(text || "")
    .split(" ")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

function answerLabel(question) {
  return `${titleCase(question.latin)} (Surah ke-${question.number})`;
}

async function fetchAyah() {
  const no = Math.floor(Math.random() * TOTAL_AYAH) + 1;
  const res = await axios.get(
    `https://api.alquran.cloud/v1/ayah/${no}/ar.alafasy`,
    { timeout: 30000 },
  );

  const ayah = res.data?.data;
  if (!ayah?.text || !ayah?.surah?.englishName) {
    throw new Error("data ayat tidak valid");
  }

  const latin = latinName(ayah.surah.englishName);

  return {
    text: ayah.text,
    audio: ayah.audio || "",
    number: ayah.surah.number,
    ayahKe: ayah.numberInSurah,
    arab: ayah.surah.name || "",
    latin,
    variants: answerVariants(latin),
  };
}

// Cocokkan jawaban: varian persis -> nomor surah -> fuzzy (typo)
function matchAnswer(question, raw) {
  const user = normalizeAnswer(raw);
  if (!user) return { status: "wrong", similarity: 0 };

  if (question.variants.includes(user)) {
    return { status: "correct", similarity: 1 };
  }

  if (user === String(question.number)) {
    return { status: "correct", similarity: 1 };
  }

  let best = { status: "wrong", similarity: 0 };
  for (const candidate of [question.latin, ...question.variants]) {
    const result = checkAnswerAdvanced(candidate, user);
    if (result.similarity > best.similarity) best = result;
  }
  return best;
}

const handler = async (m, { sock, command }) => {
  const client = sock || global.sock;
  const chat = m.chat;
  const cmd = String(command || "").toLowerCase();

  // *.whosurah* = minta hint, bukan mulai game baru
  if (cmd === "whosurah") {
    const session = getSession(chat);
    if (!session || session.gameType !== GAME) {
      return m.reply("❌ Nggak ada game Tebak Surah yang aktif di chat ini.");
    }

    const question = session.question;
    const hint = getProgressiveHint(question.latin, session.attempts);
    return m.reply(
      `🧩 *HINT TEBAK SURAH*\n\n` +
      `Jawaban: *${hint}*\n` +
      `Panjang: *${question.latin.length} huruf*\n` +
      `Percobaan: *${session.attempts}x*\n` +
      `⏱️ Sisa waktu: *${formatRemainingTime(getRemainingTime(chat))}*`,
    );
  }

  if (hasActiveSession(chat)) {
    const session = getSession(chat);
    if (session && session.gameType === GAME) {
      return m.reply(
        `⚠️ Masih ada soal Tebak Surah yang belum terjawab!\n` +
        `💡 Hint: *${getHint(session.question.latin, 2)}*\n` +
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
    question = await fetchAyah();
  } catch (e) {
    console.error("[TEBAKSURAH] fetch ayat:", e?.message || e);
    return m.reply("❌ Gagal mengambil data ayat, coba lagi nanti.");
  }

  if (!client?.sendMessage) {
    console.error("[TEBAKSURAH] sock/sendMessage tidak tersedia");
    return m.reply("❌ Game belum bisa dikirim sekarang, coba lagi ya.");
  }

  let sent;
  try {
    sent = await client.sendMessage(
      chat,
      {
        text:
          `📖 *TEBAK SURAH*\n\n` +
          `${question.text}\n\n` +
          `⏳ Waktu: *${TIMEOUT / 1000} detik*\n` +
          `🎁 Hadiah: *+1-10 Limit*\n\n` +
          `_Jawab nama atau nomor surahnya, ketik "nyerah" untuk menyerah_\n` +
          `_Hint: ketik *.whosurah*`,
        contextInfo: getGameContextInfo(),
      },
      { quoted: m },
    );
  } catch (e) {
    console.error("[TEBAKSURAH] kirim soal:", e?.message || e);
    return m.reply("❌ Gagal mengirim soal, coba lagi nanti.");
  }

  // audio qori: kalau gagal, game tetap jalan tanpa audio
  if (question.audio) {
    try {
      await client.sendMessage(
        chat,
        {
          audio: { url: question.audio },
          mimetype: "audio/mpeg",
          contextInfo: getGameContextInfo(),
        },
        { quoted: sent },
      );
    } catch (e) {
      console.warn("[TEBAKSURAH] audio gagal kirim:", e?.message || e);
    }
  }

  createSession(chat, GAME, question, sent.key, TIMEOUT);

  setSessionTimer(chat, async () => {
    try {
      await client.sendMessage(chat, {
        text:
          `⏱️ *WAKTU HABIS!*\n\n` +
          `Jawaban: *${answerLabel(question)}*\n\n` +
          `_Gak ada yang bisa jawab nih~_`,
        contextInfo: getGameContextInfo(),
      });
    } catch (e) {
      console.error("[TEBAKSURAH] timeout reply:", e?.message || e);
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
const answerHandler = async (m, sock) => {
  const chat = m.chat;
  if (!hasActiveSession(chat)) return false;

  const session = getSession(chat);
  if (!session || session.gameType !== GAME) return false;

  const userAnswer = (m.body || m.text || "").trim();
  if (!userAnswer || userAnswer.startsWith(".")) return false;

  // terlalu panjang = bukan jawaban, biarkan chat normal jalan
  if (normalizeAnswer(userAnswer).length > 30) return false;

  const question = session.question;
  const client = sock || global.sock;

  if (isSurrender(userAnswer)) {
    endSession(chat);
    await m.reply(
      `🏳️ *MENYERAH!*\n\n` +
      `Jawaban: *${answerLabel(question)}*\n\n` +
      `@${m.sender.split("@")[0]} menyerah`,
      { mentions: [m.sender] },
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
      `🎮 Game : Tebak Surah\n` +
      `📖 Jawaban: *${answerLabel(question)}*\n` +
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
      `❌ Belum bener! Hint: *${getProgressiveHint(question.latin, session.attempts)}*\n` +
      `_Sisa: *${formatRemainingTime(remaining)}*_`,
    );
  }

  return false;
};

handler.help = ["tebaksurah", "whosurah"];
handler.tags = ["game"];
handler.command = /^(tebaksurah|whosurah|tsurah|tebaksurat)$/i;
handler.limit = false;

export { pluginConfig as config, handler, answerHandler };
