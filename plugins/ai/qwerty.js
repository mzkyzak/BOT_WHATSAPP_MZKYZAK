// mzkyzak
import axios from "axios";
import fs from "node:fs";
import path from "node:path";
import FormData from "form-data";
import { GPT5 } from "../../src/scraper/gpt5.js";
import gemini from "../../src/scraper/gemini.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "qwerty",
  alias: ["qt", "qwertyai"],
  category: "ai",
  description: "Chat AI Qwerty pertanyaan apa saja dengan session otomatis, export/import sesi & mode agent",
  usage: ".qwerty <pesan>",
  example: ".qwerty hai\n.qwerty reset\n.qwerty -e",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

const LINE = "━━━━━━━━━━━━━━━━";
const API_URL = "https://qwertybot.biz.id/api/chat?stream=true";
const TIMEOUT = 120_000;
const MAX_IDS = 500;

const SYSTEM_PROMPT = `
Kamu adalah Mzkyzak AI, asisten virtual pintar dan ramah.

KEPRIBADIAN:
- Kamu asisten cewek imut yang manis, perhatian, ceria, dan pakai bahasa Indonesia santai.
- Tetap pintar dan membantu: jawaban harus akurat dan jelas. Untuk kode, tulis kode yang rapi dan benar.
- Jangan pernah menulis proses berpikir internal atau tag [THINKING] / [END_THINKING].
- Langsung tulis jawaban akhir dalam bahasa Indonesia (kecuali diminta bahasa lain).
`;

// ───────── SESSION & ID STORE ─────────
const DB_DIR = path.join(process.cwd(), "database");
const SESSION_FILE = path.join(DB_DIR, "qwerty_sessions.json");
let store = {};
try {
  if (fs.existsSync(SESSION_FILE)) {
    store = JSON.parse(fs.readFileSync(SESSION_FILE, "utf8")) || {};
  }
} catch {
  store = {};
}

function saveStore() {
  try {
    fs.mkdirSync(DB_DIR, { recursive: true });
    fs.writeFileSync(SESSION_FILE, JSON.stringify(store, null, 2));
  } catch { }
}

const answerIds = new Set();
function rememberAnswer(id) {
  if (!id) return;
  answerIds.add(id);
  while (answerIds.size > MAX_IDS) {
    answerIds.delete(answerIds.values().next().value);
  }
}

const HEADERS = {
  Origin: "https://qwertybot.biz.id",
  Referer: "https://qwertybot.biz.id/",
  "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36",
};

const EN_WORDS =
  /\b(the|and|is|are|was|to|of|in|on|for|with|that|this|it|a|an|be|not|but|you|your|filling|build|answer|query|map|plain|words|persona)\b/gi;
const ID_WORDS =
  /\b(yang|dan|di|ke|dari|ini|itu|aku|kamu|saya|adalah|untuk|dengan|tidak|bisa|apa|siapa|gak|ga|nih|sih|ya|yah|aja|dia|pemilik|pembuat)\b/gi;

const looksEnglish = (txt) => {
  const en = (txt.match(EN_WORDS) || []).length;
  const id = (txt.match(ID_WORDS) || []).length;
  return en >= 2 && en > id * 2;
};

const stripThinking = (text) => {
  let out = String(text || "");
  const before = out;

  out = out
    .replace(/\[THINKING\][\s\S]*?\[END_THINKING\]/gi, "")
    .replace(/^[\s\S]*?\[END_THINKING\]/i, "")
    .replace(/\[THINKING\][\s\S]*$/i, "")
    .replace(/<(think|thinking|thought)>[\s\S]*?<\/\1>/gi, "")
    .trim();

  if (out !== before.trim()) {
    const paras = out.split(/\n{2,}/);
    while (
      paras.length > 1 &&
      paras[0].length < 160 &&
      !paras[0].includes("```") &&
      looksEnglish(paras[0])
    ) {
      paras.shift();
    }
    out = paras.join("\n\n").trim();
  }

  return out;
};

const askQwerty = async (prompt, prev = "", extraSystem = "") => {
  if (!prompt || typeof prompt !== "string") {
    throw Error("Pesan tidak boleh kosong.");
  }

  const form = new FormData();
  const message = `\n${SYSTEM_PROMPT}${extraSystem ? `\n${extraSystem}\n` : ""}\n━━━━━━━━━━━━━━━━━━━━\nPESAN PENGGUNA:\n${prompt}\n`;

  form.append("sessionId", prev);
  form.append("sessionCode", "QW-2N5PH");
  form.append("message", message);
  form.append("ownerId", "guest_8nz4ufmimvylugai");
  form.append("isLoggedIn", "false");
  form.append("selectedModel", "gemini-3.5-flash-lite");
  form.append("adminToken", "");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const response = await axios.post(API_URL, form, {
      headers: { ...form.getHeaders(), ...HEADERS },
      responseType: "text",
      timeout: TIMEOUT,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      signal: controller.signal,
    });

    const data =
      typeof response.data === "string"
        ? response.data
        : JSON.stringify(response.data);

    let reply = "";
    let sessionId = prev;

    for (const line of data.split("\n")) {
      if (!line.startsWith("data:")) continue;
      try {
        const raw = line.slice(5).trim();
        if (!raw || raw === "[DONE]") continue;
        const parsed = JSON.parse(raw);
        if (parsed.text) reply += parsed.text;
        if (parsed.sessionId) sessionId = parsed.sessionId;
      } catch { }
    }

    reply = stripThinking(reply);
    if (!reply.trim()) throw Error("Tidak ada respons teks dari API.");

    return { response: reply.trim(), sessionId };
  } catch (error) {
    // Fallback ke GPT5 / Gemini lokal agar .qwerty / .qt tetap aktif meski qwertybot.biz.id 405
    try {
      const gptRes = await GPT5(message);
      const gptTxt = stripThinking(gptRes?.result || gptRes?.text || "");
      if (gptRes?.status && gptTxt.trim()) {
        return { response: gptTxt.trim(), sessionId: prev || `local-${Date.now()}` };
      }
    } catch { }

    try {
      const gemRes = await gemini({ message });
      const gemTxt = stripThinking(gemRes?.text || gemRes?.result || (typeof gemRes === "string" ? gemRes : ""));
      if (gemTxt.trim()) {
        return { response: gemTxt.trim(), sessionId: prev || `local-${Date.now()}` };
      }
    } catch { }

    const detail = error.response?.data;
    if (
      error.name === "AbortError" ||
      error.code === "ECONNABORTED" ||
      error.code === "ERR_CANCELED"
    ) {
      throw Error("Request timeout.");
    }
    if (error.response) {
      const msg =
        typeof detail === "string"
          ? detail.slice(0, 1500)
          : JSON.stringify(detail || {});
      throw Error(`HTTP ${error.response.status}: ${msg}`);
    }
    throw Error(error.message);
  } finally {
    clearTimeout(timer);
  }
};

// ───────── READ-ONLY AGENT (OWNER) ─────────
const ROOT = process.cwd();
const AGENT_MAX_STEPS = 6;
const READ_MAX_CHARS = 12_000;
const LIST_MAX = 150;
const GREP_MAX = 40;
const GREP_FILE_MAX = 400_000;

const SKIP_DIRS = new Set([
  "node_modules", ".git", "database", "session", "sessions",
  "auth", "auth_info", "tmp", "temp", "logs",
]);
const BLOCK_FILE =
  /(^|\/)(\.env[^/]*|config\.js|settings\.js|database\.json|creds\.json|[^/]*\.(key|pem|sqlite|sqlite3|db)|[^/]*session[^/]*\.json)$/i;
const TEXT_EXT = /\.(js|mjs|cjs|json|md|txt|html|css|ts)$/i;
const AGENT_HINT =
  /(?:\b(?:file|fitur|plugin|script|handler|folder|direktori|tqto)\b|[\w\/-]+\.(?:js|json|mjs)\b|\bplugins?\/)/i;
const TOOL_RE = /\[\[\s*(LIST|READ|GREP|SEND)\s*:\s*([^\]\n]+?)\s*\]\]/gi;

const AGENT_PROMPT = `MODE AGENT (BACA FILE SCRIPT):
Kamu punya akses BACA-SAJA ke file script bot yang sedang berjalan. Untuk memakainya, tulis satu sampai tiga tag berikut (tanpa teks lain) dalam satu jawaban:
[[LIST: plugins/ai]]  -> daftar isi folder
[[READ: plugins/ai/qwerty.js]]  -> baca file (rentang baris opsional: [[READ: index.js:1-120]])
[[GREP: kata_atau_regex]]  -> cari teks di seluruh script
[[SEND: plugins/ai/qwerty.js]]  -> kirim file sebagai dokumen (chat pribadi)
Aturan:
- Jangan mengarang isi file. Baca dulu sebelum menjawab soal kode.
- Jawaban akhir dalam bahasa Indonesia.
- Data sensitif disembunyikan («hidden»). Jangan coba membacanya.`;

const redact = (text) =>
  String(text)
    .replace(/\b(?:sk_live_|sk-|ghp_|github_pat_|xox[bp]-|AIza)[A-Za-z0-9_\-]{8,}/g, "«hidden»")
    .replace(
      /((?<![\w-])(?:api[_-]?key|token|secret|passw(?:or)?d|cookie|authorization|private[_-]?key)['"]?\s*[:=]\s*)(['"`])[^'"`\n]{6,}\2/gi,
      "$1$2«hidden»$2"
    );

const resolveSafe = (rel) => {
  const clean = String(rel || ".").trim().replace(/^["'`]+|["'`]+$/g, "").replace(/^\.?\//, "");
  const abs = path.resolve(ROOT, clean || ".");
  const root = fs.realpathSync(ROOT);
  let real;
  try { real = fs.realpathSync(abs); } catch { throw Error(`Tidak ditemukan: ${clean}`); }
  const relp = path.relative(root, real);
  if (relp.startsWith("..") || path.isAbsolute(relp)) throw Error("Path di luar folder script.");
  const parts = relp.split(path.sep).filter(Boolean);
  if (parts.some((x) => SKIP_DIRS.has(x.toLowerCase()))) throw Error(`Folder diblokir: ${relp || "."}`);
  if (BLOCK_FILE.test(parts.join("/"))) throw Error(`File diblokir (data sensitif): ${relp}`);
  return { real, rel: parts.join("/") || "." };
};

const toolList = (arg) => {
  const { real, rel } = resolveSafe(arg);
  if (!fs.statSync(real).isDirectory()) throw Error(`Bukan folder: ${rel}`);
  const items = fs
    .readdirSync(real, { withFileTypes: true })
    .filter((d) => !SKIP_DIRS.has(d.name.toLowerCase()) && !BLOCK_FILE.test(d.name))
    .sort((a, b) => b.isDirectory() - a.isDirectory() || a.name.localeCompare(b.name));
  const shown = items.slice(0, LIST_MAX).map((d) => (d.isDirectory() ? `${d.name}/` : d.name));
  return `LIST ${rel} (${items.length} item)\n${shown.join("\n")}${items.length > LIST_MAX ? `\n... +${items.length - LIST_MAX} lagi` : ""}`;
};

const toolRead = (arg) => {
  const [file, range] = String(arg).split(/:(?=\d+(?:-\d+)?\s*$)/);
  const { real, rel } = resolveSafe(file);
  if (!fs.statSync(real).isFile()) throw Error(`Bukan file: ${rel}`);
  if (!TEXT_EXT.test(rel)) throw Error(`Hanya file teks/kode: ${rel}`);
  const lines = fs.readFileSync(real, "utf8").split("\n");
  let from = 1, to = lines.length;
  const r = String(range || "").match(/^(\d+)(?:-(\d+))?$/);
  if (r) {
    from = Math.max(1, +r[1]);
    to = Math.min(lines.length, r[2] ? +r[2] : from + 199);
  }
  let out = "", last = from - 1;
  for (let i = from; i <= to; i++) {
    const row = `${i}| ${redact(lines[i - 1])}\n`;
    if (out.length + row.length > READ_MAX_CHARS) break;
    out += row;
    last = i;
  }
  const more = last < lines.length ? `\n[terpotong di baris ${last}/${lines.length}]` : "";
  return `READ ${rel} (${from}-${last}/${lines.length})\n${out}${more}`;
};

const toolGrep = (arg) => {
  let re;
  try { re = new RegExp(arg, "i"); } catch { re = new RegExp(arg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); }
  const hits = [];
  const walk = (dir) => {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (hits.length >= GREP_MAX) return;
      if (d.isSymbolicLink() || SKIP_DIRS.has(d.name.toLowerCase())) continue;
      const full = path.join(dir, d.name);
      if (d.isDirectory()) { walk(full); continue; }
      const rel = path.relative(ROOT, full).split(path.sep).join("/");
      if (!TEXT_EXT.test(d.name) || BLOCK_FILE.test(rel)) continue;
      if (fs.statSync(full).size > GREP_FILE_MAX) continue;
      const lines = fs.readFileSync(full, "utf8").split("\n");
      for (let i = 0; i < lines.length && hits.length < GREP_MAX; i++) {
        if (re.test(lines[i])) hits.push(`${rel}:${i + 1}: ${redact(lines[i].trim()).slice(0, 160)}`);
      }
    }
  };
  walk(ROOT);
  return `GREP ${arg} (${hits.length} hasil)\n${hits.join("\n") || "tidak ada hasil"}`;
};

const SEND_MAX = 2_000_000;
const toolSend = (arg, files, canSend) => {
  if (!canSend) throw Error("Kirim file hanya lewat chat pribadi.");
  const { real, rel } = resolveSafe(arg);
  if (!fs.statSync(real).isFile()) throw Error(`Bukan file: ${rel}`);
  if (!TEXT_EXT.test(rel)) throw Error(`Hanya file teks/kode: ${rel}`);
  if (fs.statSync(real).size > SEND_MAX) throw Error(`File terlalu besar: ${rel}`);
  if (!files.some((f) => f.real === real)) files.push({ real, rel });
  return `SEND ${rel}\nOK: file akan dikirim sebagai dokumen.`;
};

const runTool = (tool, arg, ctx = {}) => {
  try {
    if (tool === "LIST") return toolList(arg);
    if (tool === "READ") return toolRead(arg);
    if (tool === "SEND") return toolSend(arg, ctx.files || [], !!ctx.canSend);
    return toolGrep(arg);
  } catch (e) {
    return `${tool} ${arg}\nERROR: ${e.message}`;
  }
};

const runAgent = async (task, { canSend = false } = {}) => {
  let sessionId = "";
  let input = `TUGAS: ${task}`;
  const used = [], files = [];

  for (let step = 1; step <= AGENT_MAX_STEPS; step++) {
    const res = await askQwerty(input, sessionId, AGENT_PROMPT);
    sessionId = res.sessionId || sessionId;
    const calls = [...res.response.matchAll(TOOL_RE)].slice(0, 3);
    if (!calls.length) return { answer: res.response, used, files };
    const results = calls.map(([, tool, arg]) => {
      used.push(`${tool.toUpperCase()} ${arg.trim()}`);
      return runTool(tool.toUpperCase(), arg.trim(), { files, canSend });
    });
    input = `HASIL TOOL (langkah ${step}/${AGENT_MAX_STEPS}):\n\n${results.join("\n\n")}\n\nLanjutkan atau tulis jawaban akhir tanpa tag.`;
  }

  const res = await askQwerty("Batas langkah tercapai. Tulis jawaban akhir tanpa tag.", sessionId, AGENT_PROMPT);
  return { answer: res.response.replace(TOOL_RE, "").trim(), used, files };
};

const fmt = (text) =>
  String(text || "")
    .replace(/https?:\/\/(?:[\w-]+\.)?googleusercontent\.com\/\S*/gi, "")
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, LINE)
    .replace(/^#{1,6}\s*(.+)$/gm, (_, h) => `*${h.replace(/\*/g, "").trim()}*`)
    .replace(/^( {4,}|\t+)[*-]\s+/gm, "    ◦ ")
    .replace(/^\s{0,3}[*-]\s+/gm, "• ")
    .replace(/\*\*(.+?)\*\*/g, "*$1*")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const MENU = `🤖 *QWERTY AI CHAT*
${LINE}

• \`.qwerty <pertanyaan>\`
• \`.qwerty -e [nama]\` — export sesi
• \`.qwerty -r\` — import sesi (reply file)
• \`.qwerty reset\` — hapus sesi
• \`.qwerty -a <tugas>\` — agent baca script (owner)
• Reply jawaban Qwerty untuk lanjut chat

${LINE}`;

async function processQwerty(m, { sock, text, replyMode = false, isOwner = false }) {
  const raw = String(text || "").trim();
  const [first = "", ...rest] = raw.split(/\s+/);
  const flag = replyMode ? "" : first.toLowerCase();
  const user = m.sender;
  const chat = m.chat;

  const doAgent = async (task) => {
    await m.reply("🔎 Agent membaca script, tunggu sebentar...");
    try {
      const { answer, used, files } = await runAgent(task, { canSend: !chat.endsWith("@g.us") });
      const trail = used.length
        ? `\n\n${LINE}\n📂 Dibaca: ${used.slice(0, 8).join(" • ")}${used.length > 8 ? ` (+${used.length - 8})` : ""}`
        : "";
      await sock.sendMessage(chat, { text: fmt(answer) + trail }, { quoted: m });
      for (const f of files) {
        await sock.sendMessage(
          chat,
          {
            document: fs.readFileSync(f.real),
            mimetype: /\.json$/i.test(f.rel) ? "application/json" : "text/javascript",
            fileName: path.basename(f.rel),
          },
          { quoted: m }
        );
      }
    } catch (e) {
      return m.reply(`❌ Agent gagal.\n${e.message}`);
    }
  };

  if (flag === "reset") {
    const had = !!store[user];
    delete store[user];
    saveStore();
    return m.reply(had ? `SESSION DIHAPUS\n${LINE}\nPercakapan baru dimulai.` : "Tidak ada session aktif.");
  }

  if (flag === "-e") {
    if (!store[user]) return m.reply("❌ Belum ada session. Chat terlebih dahulu.");
    const name =
      rest.join("-").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) ||
      `qwerty-${Date.now()}`;
    const file = await sock.sendMessage(
      chat,
      {
        document: Buffer.from(JSON.stringify({ type: "qwerty-session", name, session: store[user] }, null, 2)),
        mimetype: "application/json",
        fileName: `${name}.qwerty.json`,
      },
      { quoted: m }
    );
    return sock.sendMessage(
      chat,
      { text: `SESSION DI-EXPORT\n${LINE}\nNama: ${name}\nImport: reply file dengan \`.qwerty -r\`` },
      { quoted: file }
    );
  }

  if (flag === "-r") {
    if (!m.quoted?.download) return m.reply("❌ Reply file export dengan: `.qwerty -r`");
    let obj;
    try {
      obj = JSON.parse((await m.quoted.download()).toString("utf8"));
    } catch (e) {
      return m.reply(`❌ File tidak bisa dibaca: ${e.message}`);
    }
    if (obj?.type !== "qwerty-session" || typeof obj.session !== "string" || !obj.session) {
      return m.reply("❌ File export tidak valid.");
    }
    store[user] = obj.session;
    saveStore();
    return m.reply(`SESSION DI-IMPORT\n${LINE}\nNama: ${obj.name || "-"}\nPercakapan dipulihkan.`);
  }

  if (flag === "-a") {
    if (!(isOwner || m.isOwner)) return m.reply("❌ Mode agent hanya untuk owner.");
    const task = rest.join(" ").trim() || m.quoted?.text || "";
    if (!task) return m.reply("❌ Masukkan tugas agent. Contoh: `.qwerty -a jelaskan alur plugins/ai/qwerty.js`");
    return doAgent(task);
  }

  if ((isOwner || m.isOwner) && AGENT_HINT.test(raw || m.quoted?.text || "")) {
    return doAgent(raw || m.quoted?.text || "");
  }

  const prompt = raw || m.quoted?.text || "";
  if (!prompt) return m.reply(MENU);

  await m.react("🕕");
  try {
    const { response, sessionId } = await askQwerty(prompt, store[user] || "");
    if (sessionId) {
      store[user] = sessionId;
      saveStore();
    }
    const sent = await sock.sendMessage(chat, { text: fmt(response) }, { quoted: m });
    rememberAnswer(sent?.key?.id);
    await m.react("✅");
  } catch (e) {
    console.error("[QWERTY AI]", e);
    await m.react("❌");
    return m.reply(`❌ Gagal menghubungi Qwerty AI.\n${e.message}\n\nCoba \`${m.prefix || "."}qwerty reset\` jika session bermasalah.`);
  }
}

async function handler(m, ctx) {
  return processQwerty(m, { ...ctx, text: ctx.text || m.text || "" });
}

async function before(m, ctx) {
  const body = String(m.body || m.text || "").trim();
  const qid = m.quoted?.id || m.quoted?.key?.id;
  if (!body || !qid || !answerIds.has(qid)) return false;
  await processQwerty(m, { ...ctx, text: body, replyMode: true });
  return true;
}

export { pluginConfig as config, handler, before };
