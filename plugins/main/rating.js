import botConfig from "../../config.js";
import { getDatabase } from "../../src/lib/mzkyzak-database.js";

if (!global.ratingFeedbackSessions) {
  global.ratingFeedbackSessions = new Map();
}

const SESSION_TTL_MS = 10 * 60 * 1000;

export const pluginConfig = {
  name: "rating",
  alias: ["rate", "nilai", "feedback"],
  category: "main",
  description: "Beri rating 1-5 bintang untuk bot, kirim alasan/bug ke Owner, & kelola Auto-SW Rating",
  usage: ".rating | .rating 628xxx | .rating stats | .rating autosw on/off | .rating sw <teks>",
  example: ".rating",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

function ensureRatingStore(db) {
  if (!db?.data?.settings) return null;
  if (!db.data.settings.botRatings || typeof db.data.settings.botRatings !== "object") {
    db.data.settings.botRatings = {
      counts: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
      users: {},
      feedbacks: [],
    };
  }
  const store = db.data.settings.botRatings;
  store.counts = store.counts || { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
  store.users = store.users || {};
  store.feedbacks = Array.isArray(store.feedbacks) ? store.feedbacks : [];
  return store;
}

export async function sendRatingPrompt(sock, jid, quoted = undefined, introText = "") {
  const prefix = botConfig.command?.prefix || ".";
  const botName = botConfig.bot?.name || "MZKYZAK-MD";
  const defaultIntro =
    `Halo... 🤖✨\n` +
    `Perkenalkan, saya adalah *sistem Bot WhatsApp (${botName})*, bukan manusia.\n` +
    `Saya diciptakan & dirangkai baris demi baris kode hingga akhirnya selesai dan hadir di GitHub. Sedih rasanya kalau saya aktif melayani tanpa pernah tahu apakah kamu menyukai sistem saya... 🥺\n` +
    `🔗 https://github.com/mzkyzak/BOT_WHATSAPP_MZKYZAK/`;
  const header = `${(introText || defaultIntro).trim()}\n\n`;

  return await sock.sendMessage(
    jid,
    {
      text:
        `${header}⭐ *RATING ${botName.toUpperCase()}* ⭐\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Apakah kamu suka dengan bot ini?\n` +
        `Pilih rating *1 sampai 5 bintang* di bawah ini ya!`,
      footer: "💬 Bintang 1-3 bisa langsung kirim alasan/bug ke Owner",
      interactiveButtons: [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⭐ 1",
            id: `${prefix}rating 1`,
          }),
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⭐⭐ 2",
            id: `${prefix}rating 2`,
          }),
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⭐⭐⭐ 3",
            id: `${prefix}rating 3`,
          }),
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⭐⭐⭐⭐ 4",
            id: `${prefix}rating 4`,
          }),
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⭐⭐⭐⭐⭐ 5",
            id: `${prefix}rating 5`,
          }),
        },
      ],
    },
    quoted ? { quoted } : {},
  );
}

export async function ratingAnswerHandler(m, sock) {
  if (!m || m.isFromMe || !m.body) return false;
  const sender = m.sender || m.key?.participant || m.chat;
  const key = `${m.chat}:${sender}`;
  const session = global.ratingFeedbackSessions?.get(key);
  if (!session) return false;

  if (Date.now() - session.timestamp > SESSION_TTL_MS) {
    global.ratingFeedbackSessions.delete(key);
    return false;
  }

  const text = String(m.body || "").trim();
  if (!text || m.isCommand) return false;

  global.ratingFeedbackSessions.delete(key);

  const db = getDatabase();
  const store = ensureRatingStore(db);
  if (store) {
    store.feedbacks.push({
      sender,
      pushName: m.pushName || "User",
      rating: session.rating,
      reason: text,
      at: new Date().toISOString(),
    });
    if (store.feedbacks.length > 100) {
      store.feedbacks = store.feedbacks.slice(-100);
    }
    if (db.dirty) db.dirty.settings = true;
    db.save?.();
  }

  const owners = Array.isArray(botConfig.owner?.number) ? botConfig.owner.number : [];
  const reportText =
    `📩 *CONFESS / FEEDBACK RATING BOT*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `⭐ *Rating:* ${"⭐".repeat(session.rating)} (${session.rating}/5)\n` +
    `👤 *Dari:* ${m.pushName || "User"} (@${sender.split("@")[0]})\n` +
    `💬 *Alasan / Bug:*\n${text}`;

  for (const num of owners) {
    const clean = String(num || "").replace(/\D/g, "");
    if (!clean) continue;
    try {
      await sock.sendMessage(`${clean}@s.whatsapp.net`, {
        text: reportText,
        mentions: [sender],
      });
    } catch {}
  }

  await m.reply(
    `✅ Terima kasih! Alasan/laporan kamu untuk rating *${session.rating}/5* sudah diterima dan diteruskan ke Owner.`,
  );
  return true;
}

function normalizeTargetJid(raw) {
  let num = String(raw || "").replace(/\D/g, "");
  if (!num) return null;
  if (num.startsWith("0")) num = "62" + num.slice(1);
  if (num.length < 8) return null;
  return `${num}@s.whatsapp.net`;
}

export async function handler(m, { sock }) {
  const arg = String(m.args?.[0] || "").toLowerCase();
  const db = getDatabase();
  const store = ensureRatingStore(db);

  if (["1", "2", "3", "4", "5"].includes(arg)) {
    const stars = Number(arg);
    if (store) {
      const prev = store.users[m.sender];
      if (prev && store.counts[String(prev)] > 0) {
        store.counts[String(prev)]--;
      }
      store.users[m.sender] = stars;
      store.counts[String(stars)] = (store.counts[String(stars)] || 0) + 1;
      if (db.dirty) db.dirty.settings = true;
      db.save?.();
    }

    if (stars >= 4) {
      return await m.reply(
        `🌟 *Terima kasih atas bantuan & dukungan kamu!*\n` +
          `Kamu memberi rating *${"⭐".repeat(stars)} (${stars}/5)*.\n` +
          `Semoga *${botConfig.bot?.name || "MZKYZAK-MD"}* selalu bermanfaat! 💖`,
      );
    }

    const key = `${m.chat}:${m.sender}`;
    global.ratingFeedbackSessions.set(key, {
      rating: stars,
      chat: m.chat,
      timestamp: Date.now(),
    });

    return await m.reply(
      `😔 *Terima kasih sudah jujur memberi bintang ${stars}/5.*\n\n` +
        `Kenapa nih alasannya? Apakah ada *bug*, error, atau fitur yang kurang?\n` +
        `Silakan *balas pesan ini* (ketik alasanmu) — pesanmu akan langsung diteruskan ke *Owner* seperti confess!`,
    );
  }

  if (arg === "stats" || arg === "list") {
    if (!m.isOwner) return m.reply("❌ Khusus Owner bot.");
    const counts = store?.counts || { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const sum = Object.entries(counts).reduce((a, [k, v]) => a + Number(k) * v, 0);
    const avg = total > 0 ? (sum / total).toFixed(2) : "0.00";
    const recent = (store?.feedbacks || []).slice(-5).reverse();

    let msg =
      `📊 *STATISTIK RATING BOT*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n` +
      `⭐ Rata-rata: *${avg}/5* (${total} suara)\n` +
      `5⭐: ${counts["5"]} | 4⭐: ${counts["4"]} | 3⭐: ${counts["3"]} | 2⭐: ${counts["2"]} | 1⭐: ${counts["1"]}\n` +
      `📡 Auto-SW Rating: *${db.setting?.("autoSwRating") ? "AKTIF" : "NONAKTIF"}*\n`;

    if (recent.length > 0) {
      msg += `\n📝 *5 Alasan / Bug Terbaru:*\n`;
      for (const fb of recent) {
        msg += `• [${fb.rating}⭐] *${fb.pushName}*: ${fb.reason}\n`;
      }
    }
    return await m.reply(msg);
  }

  if (arg === "autosw") {
    if (!m.isOwner) return m.reply("❌ Khusus Owner bot.");
    const mode = String(m.args?.[1] || "").toLowerCase();
    const next = mode === "on" ? true : mode === "off" ? false : !db.setting?.("autoSwRating");
    db.setting("autoSwRating", next);
    return await m.reply(
      `📡 *Auto-SW Rating* sekarang *${next ? "AKTIF ✅" : "NONAKTIF ❌"}*.\n` +
        (next
          ? "Setiap orang yang melihat Status WhatsApp (SW) bot akan otomatis dikirimi pesan rating 1-5!"
          : "Pengiriman rating otomatis ke viewer SW dimatikan."),
    );
  }

  if (arg === "sw") {
    if (!m.isOwner) return m.reply("❌ Khusus Owner bot.");
    const swText = m.args.slice(1).join(" ").trim();
    if (!swText) {
      return m.reply(`Contoh: *${m.prefix}rating sw 🚀 Bot MZKYZAK v50 Online!*`);
    }
    const userJids = Object.keys(db.data?.users || {}).filter((j) => j.endsWith("@s.whatsapp.net"));
    const statusJidList = [...new Set([m.sender, ...userJids])].slice(0, 500);
    db.setting("autoSwRating", true);
    await sock.sendMessage(
      "status@broadcast",
      { text: swText },
      { statusJidList },
    );
    return await m.reply(
      `✅ Status WhatsApp (SW) berhasil diposting ke *${statusJidList.length}* kontak & *Auto-SW Rating* aktif!\n` +
        `Yang melihat SW akan otomatis dikirimi tombol rating 1-5.`,
    );
  }

  const rawText = (m.text || m.args.join(" ") || "").trim();
  const isSendCmd = arg === "send" || arg === "kirim";
  const targetInput = isSendCmd ? m.args.slice(1).join(" ").trim() : rawText;
  const mentioned = Array.isArray(m.mentionedJid) ? m.mentionedJid : [];

  if (isSendCmd || mentioned.length > 0 || /^(\+?0?8|62)\d{6,}/.test(arg.replace(/\D/g, ""))) {
    if (!m.isOwner) return m.reply("❌ Khusus Owner bot.");
    const [targetPart, customIntro] = targetInput.split("|").map((s) => s.trim());
    const targets =
      mentioned.length > 0
        ? mentioned
        : String(targetPart || "")
            .split(/[\s,;]+/)
            .map(normalizeTargetJid)
            .filter(Boolean);

    if (targets.length === 0) {
      return m.reply(`Contoh: *${m.prefix}rating 628123456789* atau *${m.prefix}rating 628123456789 | Halo kak, bantu nilai bot ya!*`);
    }

    let sentCount = 0;
    for (const targetJid of [...new Set(targets)]) {
      try {
        await sendRatingPrompt(
          sock,
          targetJid,
          undefined,
          customIntro ||
            `Halo... 🤖✨ Saya adalah *sistem Bot WhatsApp (${botConfig.bot?.name || "MZKYZAK-MD"})*, bukan manusia.\n` +
              `Saya dibangun dari nol hingga akhirnya selesai di GitHub, dan penilaianmu sangat berarti bagi pengembangan sistem saya 🥺🙏\n` +
              `🔗 https://github.com/mzkyzak/BOT_WHATSAPP_MZKYZAK/`,
        );
        sentCount++;
      } catch {}
    }

    return await m.reply(
      `✅ Pesan rating 1-5 bintang berhasil dikirim ke *${sentCount}/${targets.length}* nomor target!`,
    );
  }

  return await sendRatingPrompt(sock, m.chat, m);
}

export { pluginConfig as config };
export default { config: pluginConfig, handler, ratingAnswerHandler, sendRatingPrompt };
