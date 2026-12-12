/**
 * tebakpikiran.js — AI Mind Reader Game (Akinator Style)
 *
 * Bot menebak apa yang sedang dipikirkan pengguna (benda, hewan, tokoh, karakter anime, dll.)
 * melalui serangkaian pertanyaan interaktif berbasis AI.
 */

import { GPT5 } from "../../src/scraper/gpt5.js";
import gemini from "../../src/scraper/gemini.js";
import te from "../../src/lib/mzkyzak-error.js";

export const config = {
  name: "tebakpikiran",
  alias: ["mindread", "tebakin", "tbpikiran", "akinator"],
  category: "game",
  description: "Bot menebak apa yang kamu pikirkan lewat serangkaian pertanyaan AI",
  usage: ".tebakpikiran",
  example: ".tebakpikiran",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

// Global session store across reloads
if (!global.tebakPikiranSessions) {
  global.tebakPikiranSessions = new Map();
}
const sessions = global.tebakPikiranSessions;

const YES_ANSWERS = ["ya", "iya", "yes", "yep", "y", "betul", "bener", "benar", "✅", "👍"];
const NO_ANSWERS = ["tidak", "nggak", "ngga", "gak", "ga", "no", "nope", "n", "bukan", "❌", "👎"];
const SKIP_ANSWERS = [
  "skip", "entah", "?", "mungkin", "ragu",
  "tidak tau", "tidak tahu",
  "gatau", "ga tau", "gak tau", "gak tahu",
  "kurang tau", "kurang tahu",
  "nggak tau", "nggak tahu",
  "ngga tau", "ngga tahu"
];

function normalizeAnswer(text) {
  const t = (text || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (YES_ANSWERS.includes(t)) return "YA";
  if (NO_ANSWERS.includes(t)) return "TIDAK";
  if (SKIP_ANSWERS.includes(t)) return "TIDAK TAHU";
  if (SKIP_ANSWERS.some((s) => t.includes(s))) return "TIDAK TAHU";
  return null;
}

// ── ROBUST AI CALLER (GPT5 + GEMINI FALLBACK) ────────────────────────────────
async function callAI(prompt) {
  // 1. Primary: GPT-5 Scraper
  try {
    const res = await Promise.race([
      GPT5(prompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 8000))
    ]);
    const answer = res?.answer || res?.result || res?.message;
    if (answer && typeof answer === "string" && answer.trim().length > 0) {
      return answer.trim();
    }
  } catch (err) {
    // console.warn("[TebakPikiran] GPT5 fallback:", err.message);
  }

  // 2. Secondary: Gemini Scraper
  try {
    const fn = gemini.default || gemini.chat || gemini;
    if (typeof fn === "function") {
      const res = await Promise.race([
        fn(prompt),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 8000))
      ]);
      const text = res?.text || (typeof res === "string" ? res : null);
      if (text && text.trim().length > 0) {
        return text.trim();
      }
    }
  } catch (err) {
    // console.warn("[TebakPikiran] Gemini fallback:", err.message);
  }

  return null;
}

// ── QUESTION GENERATOR ───────────────────────────────────────────────────────
async function generateNextQuestion(answers) {
  const isFirst = answers.length === 0;
  const summary = answers.length > 0
    ? answers.map((a, i) => `${i + 1}. ${a.q} → ${a.a}`).join("\n")
    : "";

  const prompt = isFirst
    ? `Kamu sedang memainkan game tebak pikiran (Akinator) dalam bahasa Indonesia.
Tugas: Tuliskan SATU pertanyaan ya/tidak untuk memulai menebak apa yang dipikirkan pengguna.
PENTING:
- Tuliskan HANYA kalimat pertanyaannya saja yang diakhiri tanda tanya (?)
- Dilarang menulis pengantar, penjelas, atau nomor
- Contoh yang baik: Apakah itu makhluk hidup?`
    : `Kamu sedang memainkan game tebak pikiran (Akinator) dalam bahasa Indonesia.
Daftar pertanyaan dan jawaban pengguna sejauh ini:
${summary}

Tugas: Tuliskan SATU pertanyaan ya/tidak lanjutan untuk mempersempit tebakan ke objek/karakter/tokoh yang dimaksud.
PENTING:
- Tuliskan HANYA kalimat pertanyaannya saja yang diakhiri tanda tanya (?)
- Jangan mengulangi pertanyaan yang sudah pernah ditanyakan
- Dilarang menulis kalimat lain selain pertanyaan
- Contoh yang baik: Apakah itu manusia nyata?`;

  const raw = await callAI(prompt);
  if (!raw) {
    // Smart offline fallbacks if network fails
    const fallbacks = [
      "Apakah itu makhluk hidup?",
      "Apakah itu manusia atau tokoh nyata?",
      "Apakah itu karakter fiksi atau anime?",
      "Apakah benda itu sering ditemukan di dalam rumah?",
      "Apakah ukurannya lebih besar dari manusia?"
    ];
    return fallbacks[Math.min(answers.length, fallbacks.length - 1)];
  }

  // Extract first question line
  const lines = raw.split("\n").map((l) => l.trim()).filter((l) => l.length > 4);
  const qLine = lines.find((l) => l.endsWith("?")) || lines[0];

  return qLine
    ? qLine.replace(/^["'\d\.\-\s\*\#]+/, "").replace(/["']$/, "").trim()
    : "Apakah itu makhluk hidup?";
}

// ── GUESS EVALUATOR ──────────────────────────────────────────────────────────
async function tryGuess(answers) {
  const summary = answers.map((a, i) => `${i + 1}. ${a.q} → ${a.a}`).join("\n");
  const prompt = `Kamu sedang bermain game tebak pikiran (Akinator).
Riwayat tanya-jawab sejauh ini:
${summary}

Tugas: Tebak objek/karakter/hewan/benda yang paling mungkin sedang dipikirkan pengguna.
Balas HANYA dengan format JSON persis seperti ini tanpa markdown backtick:
{"confidence": 8, "guess": "Kucing"}

Aturan:
- confidence: skala 1 sampai 10 seberapa yakin tebakanmu
- Jika confidence >= 7, isi guess dengan nama tebakan yang spesifik dalam Bahasa Indonesia
- Jika confidence < 7, isi guess dengan string kosong ""`;

  const raw = await callAI(prompt);
  if (!raw) return { confidence: 0, guess: "" };

  try {
    const clean = raw.replace(/```json|```/gi, "").trim();
    const match = clean.match(/\{[\s\S]*?"confidence"[\s\S]*?"guess"[\s\S]*?\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      return {
        confidence: parseInt(parsed.confidence, 10) || 0,
        guess: (parsed.guess || "").trim(),
      };
    }
  } catch (e) {}

  return { confidence: 0, guess: "" };
}

// ── GET SESSION KEY (SUPPORTS GC & PC) ───────────────────────────────────────
function getSessionKey(m) {
  return `${m.chat}_${m.sender}`;
}

// ── MAIN COMMAND HANDLER ────────────────────────────────────────────────────
export async function handler(m, { sock, prefix, command }) {
  const sKey = getSessionKey(m);

  if (sessions.has(sKey)) {
    return m.reply(
      `🧠 *ᴛᴇʙᴀᴋ ᴘɪᴋɪʀᴀɴ*\n\n` +
      `╭┈┈⬡「 ⚠️ *ɢᴀᴍᴇ ᴀᴋᴛɪꜰ* 」\n` +
      `┃ Kamu masih punya game yang sedang berjalan!\n` +
      `┃ Jawab pertanyaan yang sedang aktif ya~\n` +
      `┃\n` +
      `┃ Ketik *batal* untuk mengakhiri game.\n` +
      `╰┈┈┈┈┈┈┈┈⬡`
    );
  }

  await m.react?.("🧠");

  await m.reply(
    `🧠 *ᴛᴇʙᴀᴋ ᴘɪᴋɪʀᴀɴ (AKINATOR AI)*\n\n` +
    `╭┈┈⬡「 🎮 *ᴍᴜʟᴀɪ ɢᴀᴍᴇ* 」\n` +
    `┃ Pikirkan sesuatu di kepalamu sekarang~\n` +
    `┃ Bisa tokoh, karakter anime/game, hewan, benda, profesi...\n` +
    `┃ Apapun boleh! Tapi simpan dulu di pikiranmu ya 🙈\n` +
    `┃\n` +
    `┃ Aku akan mengajukan pertanyaan sampai bisa menebak!\n` +
    `┃ Cara jawab: ketik *ya* / *tidak* / *tidak tahu*\n` +
    `┃\n` +
    `┃ Ketik *batal* kapan saja untuk berhenti.\n` +
    `╰┈┈┈┈┈┈┈┈⬡\n\n` +
    `_Tunggu sebentar, aku baca frekuensi pikiranmu dulu..._ 🤔`
  );

  const firstQ = await generateNextQuestion([]);

  sessions.set(sKey, {
    answers: [],
    currentQuestion: firstQ,
    waitingForAI: false,
    startedAt: Date.now(),
  });

  // Auto clean-up after 5 minutes of inactivity
  const expiryTimer = setTimeout(() => {
    if (sessions.has(sKey)) {
      sessions.delete(sKey);
    }
  }, 5 * 60 * 1000);
  expiryTimer.unref?.();

  return m.reply(`❓ *Pertanyaan 1:*\n${firstQ}`);
}

// ── ANSWER MESSAGE HANDLER (CALLED ON INCOMING MESSAGES) ─────────────────────
export async function answerHandler(m, sock) {
  const sKey = getSessionKey(m);
  if (!sessions.has(sKey)) return false;

  const session = sessions.get(sKey);
  const bodyText = (m.body || m.text || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!bodyText) return false;

  // Cancel commands
  if (["batal", "stop", "cancel", "keluar"].includes(bodyText)) {
    sessions.delete(sKey);
    await m.reply(
      `🧠 *ᴛᴇʙᴀᴋ ᴘɪᴋɪʀᴀɴ*\n\n` +
      `> 🛑 Game dibatalkan. Sampai jumpa lagi di lain waktu! 🌸`
    );
    return true;
  }

  if (session.waitingForAI) {
    await m.reply(`⏳ _Sabar ya~ aku lagi menganalisis jawabanmu nih..._ 🧠`);
    return true;
  }

  const answer = normalizeAnswer(bodyText);
  if (!answer) {
    // If not matching valid answers, let user know without breaking the session
    await m.reply(
      `❓ Jawab pertanyaan dengan salah satu kata ini ya:\n` +
      `• *ya* (jika sesuai)\n` +
      `• *tidak* (jika salah)\n` +
      `• *tidak tahu* (jika ragu / tidak yakin)\n\n` +
      `Atau ketik *batal* jika ingin berhenti.`
    );
    return true;
  }

  session.answers.push({ q: session.currentQuestion, a: answer });
  session.waitingForAI = true;
  sessions.set(sKey, session);

  const stepNum = session.answers.length;

  // Evaluate guess every 3 steps or if at least 4 steps reached
  if ((stepNum >= 3 && stepNum % 3 === 0) || stepNum >= 12) {
    await m.reply(`🤔 _Hmm... frekuensi pikiranmu mulai terlihat jelas... sebentar ya~_ 💭`);

    const { confidence, guess } = await tryGuess(session.answers);

    if ((confidence >= 7 && guess) || (stepNum >= 14 && guess)) {
      sessions.delete(sKey);
      await m.react?.("🎉");
      return await m.reply(
        `🧠 *ᴛᴇʙᴀᴋ ᴘɪᴋɪʀᴀɴ*\n\n` +
        `╭┈┈⬡「 🎯 *ᴛᴇʙᴀᴋᴀɴᴋᴜ* 」\n` +
        `┃ Setelah ${stepNum} pertanyaan...\n` +
        `┃\n` +
        `┃ 🌟 Aku menebak kamu sedang memikirkan:\n` +
        `┃\n` +
        `┃ ✨ *${guess.toUpperCase()}* ✨\n` +
        `┃\n` +
        `┃ Betul nggak tebakanku? Hehehe~ 😏\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Mau coba lagi? Ketik *.tebakpikiran* 🌸`
      );
    }
  }

  // Max 15 questions limit guard
  if (stepNum >= 15) {
    const { guess } = await tryGuess(session.answers);
    sessions.delete(sKey);
    return await m.reply(
      guess
        ? `🧠 *ᴛᴇʙᴀᴋ ᴘɪᴋɪʀᴀɴ*\n\n` +
          `╭┈┈⬡「 🎯 *ᴛᴇʙᴀᴋᴀɴ ᴀᴋʜɪʀ* 」\n` +
          `┃ Setelah 15 pertanyaan, tebakan utamaku adalah:\n` +
          `┃\n` +
          `┃ ✨ *${guess.toUpperCase()}* ✨\n` +
          `┃\n` +
          `┃ Apakah tebakanku tepat? 😎\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `> Ketik *.tebakpikiran* untuk main lagi! 🌸`
        : `🧠 *ᴛᴇʙᴀᴋ ᴘɪᴋɪʀᴀɴ*\n\n` +
          `╭┈┈⬡「 😵 *ᴍᴇɴʏᴇʀᴀʜ* 」\n` +
          `┃ Wah pikiranmu misterius banget! 15 pertanyaan belum cukup nih 🙈\n` +
          `┃ Kamu memikirkan apa sih sebenarnya? Ceritain dong~\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `> Ketik *.tebakpikiran* untuk menguji aku lagi! 🌸`
    );
  }

  // Generate next question
  const nextQ = await generateNextQuestion(session.answers);

  session.currentQuestion = nextQ;
  session.waitingForAI = false;
  sessions.set(sKey, session);

  await m.reply(
    `✅ _Catatan disimpan (${answer})_\n\n` +
    `❓ *Pertanyaan ${stepNum + 1}:*\n${nextQ}`
  );

  return true;
}

export default {
  config,
  handler,
  answerHandler,
};
