
import botConfig from "../../config.js";
import { getDatabase } from "../../src/lib/mzkyzak-database.js";

if (!global.ratingFeedbackSessions) {
  global.ratingFeedbackSessions = new Map();
}

const SESSION_TTL_MS = 10 * 60 * 1000;

const DEFAULT_INTRO = `👋 Halo! Perkenalkan, saya adalah sistem Bot WhatsApp MZKYZAK-MD, sebuah bot yang dirancang dan dikembangkan untuk membantu serta melayani kebutuhan Anda.

🤖 Saya bukan manusia, melainkan sebuah sistem yang dibangun dari baris-baris kode, melalui proses pengembangan, pembaruan, dan perbaikan secara bertahap.

📅 Sejak Juli hingga Desember 2026, perjalanan pengembangan bot ini telah melewati banyak perubahan, mulai dari Versi 0 hingga Versi 50. Berbagai fitur telah dibuat, dikembangkan, dan diperbaiki agar semakin bermanfaat bagi para pengguna.

Sekarang, saya ingin mengetahui pendapat Anda!

💬 Apakah Anda menyukai BOT MZKYZAK-MD? Apakah fitur-fitur yang tersedia sudah sesuai dengan harapan Anda?

Anda bebas untuk memberikan penilaian ataupun tidak. Tidak ada kewajiban untuk menjawab.

Namun, saya sangat merekomendasikan Anda menekan salah satu tombol rating di bawah ini untuk menunjukkan seberapa besar Anda menyukai bot ini dan bagaimana pengalaman Anda selama menggunakannya.

⭐ Berikan penilaian sesuai pengalaman Anda yang sebenarnya. Tidak perlu memberikan bintang tinggi hanya untuk menyenangkan Owner.

❤️ Setiap penilaian, kritik, saran, dan masukan akan menjadi bahan evaluasi untuk pengembangan MZKYZAK selanjutnya.

Terima kasih telah menjadi bagian dari perjalanan Versi 0 hingga Versi 50!

🔗 https://github.com/mzkyzak/BOT_WHATSAPP_MZKYZAK/`;

// ==========================================
// PESAN KHUSUS SETIAP RATING
// ==========================================

const RATING_MESSAGES = {
  1: {
    text: (name) =>
      `🙏 *Terima kasih sudah memberikan penilaian secara jujur.*

⭐ Rating Anda: *1/5*

Kami menyadari bahwa pengalaman Anda menggunakan ${name} mungkin masih jauh dari harapan.

Kami ingin mengetahui kekurangan utama yang Anda temukan.

🔎 Apakah bot sering mengalami error?
🔎 Apakah banyak fitur yang tidak berfungsi?
🔎 Apakah respons bot kurang memuaskan?
🔎 Apakah ada kendala lain yang mengganggu penggunaan?

💬 *Mohon ceritakan masalah yang Anda alami secara detail.*

📩 Kritik Anda akan diteruskan kepada Owner untuk dievaluasi dan diperbaiki.

Kami menghargai kejujuran Anda. ❤️`,
    feedback: true,
  },

  2: {
    text: (name) =>
      `🙏 *Terima kasih atas penilaian Anda!*

⭐⭐ Rating Anda: *2/5*

Kami menghargai kesempatan untuk mengetahui pengalaman Anda menggunakan ${name}.

Kami ingin memahami bagian mana yang masih belum memuaskan.

💡 Apakah ada fitur yang kurang menarik?
💡 Apakah terdapat fungsi yang belum berjalan dengan baik?
💡 Apakah pengalaman penggunaan masih membingungkan?
💡 Apa yang seharusnya kami tingkatkan?

💬 *Silakan tuliskan bagian yang menurut Anda masih kurang.*

📩 Masukan Anda akan disampaikan kepada Owner sebagai bahan evaluasi.

Terima kasih sudah membantu kami berkembang! ❤️`,
    feedback: true,
  },

  3: {
    text: (name) =>
      `💙 *Terima kasih sudah memberikan penilaian!*

⭐⭐⭐ Rating Anda: *3/5*

Kami senang mengetahui bahwa pengalaman Anda menggunakan ${name} cukup baik.

Namun, kami juga ingin membuatnya menjadi lebih baik lagi.

🚀 Fitur apa yang ingin Anda tambahkan?
🚀 Bagian mana yang perlu ditingkatkan?
🚀 Apa yang bisa membuat bot ini lebih nyaman digunakan?
🚀 Apakah Anda memiliki ide atau rekomendasi baru?

💬 *Berikan saran terbaik Anda untuk pengembangan berikutnya.*

📩 Saran Anda akan diteruskan kepada Owner.

Setiap masukan membantu perjalanan pengembangan MZKYZAK! ❤️`,
    feedback: true,
  },

  4: {
    text: (name) =>
      `🌟 *Terima kasih banyak atas dukungan Anda!*

⭐⭐⭐⭐ Rating Anda: *4/5*

Kami sangat menghargai penilaian positif yang Anda berikan kepada ${name}.

Senang mengetahui bahwa bot ini telah memberikan pengalaman yang baik bagi Anda.

Dukungan tersebut menjadi motivasi bagi kami untuk terus:

✅ Mengembangkan fitur baru.
✅ Meningkatkan stabilitas sistem.
✅ Memperbaiki bug dan kendala.
✅ Memberikan pengalaman penggunaan yang lebih baik.

💙 Terima kasih telah menjadi bagian dari perjalanan MZKYZAK dari Versi 0 hingga Versi 50!

Kami akan terus berusaha memberikan yang terbaik.`,
    feedback: false,
  },

  5: {
    text: (name) =>
      `🎉 *LUAR BIASA! TERIMA KASIH BANYAK!*

⭐⭐⭐⭐⭐ Rating Anda: *5/5*

Kami sangat senang dan mengapresiasi dukungan luar biasa yang Anda berikan kepada ${name}!

❤️ Penilaian Anda menjadi salah satu motivasi terbesar dalam perjalanan pengembangan bot ini.

🚀 Dari proses pengembangan Versi 0 hingga Versi 50, setiap pembaruan, perbaikan, dan fitur dikembangkan agar semakin bermanfaat bagi pengguna.

Terima kasih karena telah menggunakan, mendukung, dan menjadi bagian dari perjalanan BOT MZKYZAK-MD.

💙 Kami akan terus berkembang dan menghadirkan pengalaman yang lebih baik!

*THANK YOU FOR SUPPORTING MZKYZAK!*`,
    feedback: false,
  },
};

// ==========================================
// DATABASE
// ==========================================

function ensureRatingStore(db) {
  if (!db?.data?.settings) return null;

  if (
    !db.data.settings.botRatings ||
    typeof db.data.settings.botRatings !== "object"
  ) {
    db.data.settings.botRatings = {
      counts: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
      users: {},
      feedbacks: [],
    };
  }

  const store = db.data.settings.botRatings;

  store.counts ||= { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
  store.users ||= {};
  store.feedbacks = Array.isArray(store.feedbacks)
    ? store.feedbacks
    : [];

  return store;
}

async function saveDatabase(db) {
  if (typeof db?.save === "function") {
    await db.save();
  }
}

function getBotName() {
  return botConfig.bot?.name || "MZKYZAK-MD";
}

// ==========================================
// SEND RATING PROMPT
// ==========================================

export async function sendRatingPrompt(
  sock,
  jid,
  quoted = undefined,
  introText = "",
) {
  const prefix = botConfig.command?.prefix || ".";
  const botName = getBotName();

  const intro = (introText || DEFAULT_INTRO)
    .replaceAll("MZKYZAK-MD", botName)
    .trim();

  return await sock.sendMessage(
    jid,
    {
      text:
        `${intro}\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⭐ *RATING ${botName.toUpperCase()}* ⭐\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `Seberapa besar Anda menyukai bot ini?\n\n` +
        `Silakan pilih penilaian *1 sampai 5 bintang* di bawah ini.\n\n` +
        `💬 Bintang 1–3 dapat disertai kritik, alasan, atau laporan bug.`,
      footer: "Penilaian Anda membantu pengembangan MZKYZAK ❤️",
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

// ==========================================
// FEEDBACK HANDLER
// ==========================================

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

    await saveDatabase(db);
  }

  const owners = Array.isArray(botConfig.owner?.number)
    ? botConfig.owner.number
    : [];

  const reportText =
    `📩 *FEEDBACK RATING BOT MZKYZAK*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `⭐ *Rating:* ${"⭐".repeat(session.rating)} (${session.rating}/5)\n` +
    `👤 *Dari:* ${m.pushName || "User"} (@${sender.split("@")[0]})\n` +
    `💬 *Kritik / Alasan / Bug:*\n${text}\n\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📅 *Waktu:* ${new Date().toLocaleString("id-ID")}`;

  let delivered = false;

  for (const num of owners) {
    const clean = String(num || "").replace(/\D/g, "");

    if (!clean) continue;

    try {
      await sock.sendMessage(`${clean}@s.whatsapp.net`, {
        text: reportText,
        mentions: [sender],
      });

      delivered = true;
    } catch (error) {
      console.error("[RATING] Gagal mengirim feedback ke Owner:", error);
    }
  }

  await m.reply(
    delivered
      ? `✅ Terima kasih sudah memberikan masukan!\n\n` +
      `⭐ Rating Anda: *${session.rating}/5*\n` +
      `💬 Kritik atau laporan Anda telah diteruskan kepada Owner.\n\n` +
      `Masukan Anda akan menjadi bahan evaluasi untuk pengembangan BOT MZKYZAK-MD berikutnya. ❤️`
      : `✅ Terima kasih atas masukannya!\n\n` +
      `💬 Feedback Anda sudah diterima oleh sistem, tetapi pengiriman ke Owner belum berhasil. Silakan coba lagi nanti.`,
  );

  return true;
}

// ==========================================
// NORMALIZE TARGET
// ==========================================

function normalizeTargetJid(raw) {
  let num = String(raw || "").replace(/\D/g, "");

  if (!num) return null;

  if (num.startsWith("0")) {
    num = "62" + num.slice(1);
  }

  if (num.length < 8 || num.length > 15) return null;

  return `${num}@s.whatsapp.net`;
}

// ==========================================
// MAIN HANDLER
// ==========================================

export async function handler(m, { sock }) {
  const args = Array.isArray(m.args) ? m.args : [];
  const arg = String(args[0] || "").toLowerCase();

  const db = getDatabase();
  const store = ensureRatingStore(db);

  // ==========================================
  // RATING 1-5
  // ==========================================

  if (["1", "2", "3", "4", "5"].includes(arg)) {
    const stars = Number(arg);
    const botName = getBotName();

    if (store) {
      const prev = store.users[m.sender];

      if (prev && store.counts[String(prev)] > 0) {
        store.counts[String(prev)]--;
      }

      store.users[m.sender] = stars;
      store.counts[String(stars)] =
        (store.counts[String(stars)] || 0) + 1;

      if (db.dirty) db.dirty.settings = true;

      await saveDatabase(db);
    }

    const ratingMessage = RATING_MESSAGES[stars];

    // ==========================================
    // RATING 4-5: UCAPAN TERIMA KASIH
    // ==========================================

    if (!ratingMessage.feedback) {
      global.ratingFeedbackSessions.delete(`${m.chat}:${m.sender}`);

      return await m.reply(ratingMessage.text(botName));
    }

    // ==========================================
    // RATING 1-3: MEMINTA KRITIK / SARAN
    // ==========================================

    const key = `${m.chat}:${m.sender}`;

    global.ratingFeedbackSessions.set(key, {
      rating: stars,
      chat: m.chat,
      timestamp: Date.now(),
    });

    return await m.reply(ratingMessage.text(botName));
  }

  // ==========================================
  // STATISTIK RATING
  // ==========================================

  if (arg === "stats" || arg === "list") {
    if (!m.isOwner) {
      return m.reply("❌ Khusus Owner bot.");
    }

    const counts = store?.counts || {
      "1": 0,
      "2": 0,
      "3": 0,
      "4": 0,
      "5": 0,
    };

    const total = Object.values(counts).reduce(
      (a, b) => a + Number(b || 0),
      0,
    );

    const sum = Object.entries(counts).reduce(
      (a, [k, v]) => a + Number(k) * Number(v || 0),
      0,
    );

    const avg = total > 0 ? (sum / total).toFixed(2) : "0.00";

    const recent = (store?.feedbacks || [])
      .slice(-5)
      .reverse();

    let msg =
      `📊 *STATISTIK RATING BOT*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n` +
      `🤖 *Bot:* ${getBotName()}\n` +
      `⭐ *Rata-rata:* ${avg}/5\n` +
      `👥 *Total suara:* ${total}\n\n` +
      `⭐⭐⭐⭐⭐ 5: ${counts["5"]}\n` +
      `⭐⭐⭐⭐ 4: ${counts["4"]}\n` +
      `⭐⭐⭐ 3: ${counts["3"]}\n` +
      `⭐⭐ 2: ${counts["2"]}\n` +
      `⭐ 1: ${counts["1"]}\n\n` +
      `📡 *Auto-SW Rating:* ${db.setting?.("autoSwRating") ? "AKTIF" : "NONAKTIF"}\n`;

    if (recent.length > 0) {
      msg += `\n📝 *5 Feedback Terbaru:*\n`;

      for (const fb of recent) {
        msg +=
          `\n• [${fb.rating}⭐] *${fb.pushName || "User"}*\n` +
          `${fb.reason}\n`;
      }
    }

    return await m.reply(msg);
  }

  // ==========================================
  // AUTO SW ON/OFF
  // ==========================================

  if (arg === "autosw") {
    if (!m.isOwner) {
      return m.reply("❌ Khusus Owner bot.");
    }

    const mode = String(args[1] || "").toLowerCase();

    if (mode && !["on", "off"].includes(mode)) {
      return m.reply(
        `Contoh:\n` +
        `• ${m.prefix}rating autosw on\n` +
        `• ${m.prefix}rating autosw off`,
      );
    }

    const next =
      mode === "on"
        ? true
        : mode === "off"
          ? false
          : !db.setting?.("autoSwRating");

    db.setting("autoSwRating", next);

    await saveDatabase(db);

    return await m.reply(
      `📡 *Auto-SW Rating sekarang ${next ? "AKTIF ✅" : "NONAKTIF ❌"}*\n\n` +
      (
        next
          ? `Pengaturan Auto-SW Rating telah diaktifkan.\nPastikan event pendeteksi viewer Status WhatsApp sudah terhubung agar pengiriman prompt rating dapat berjalan.`
          : `Pengiriman rating otomatis telah dinonaktifkan.`
      ),
    );
  }

  // ==========================================
  // POST STATUS WHATSAPP
  // ==========================================

  if (arg === "sw") {
    if (!m.isOwner) {
      return m.reply("❌ Khusus Owner bot.");
    }

    const swText = args.slice(1).join(" ").trim();

    if (!swText) {
      return m.reply(
        `Contoh:\n${m.prefix}rating sw 🚀 BOT MZKYZAK v50 Online!`,
      );
    }

    try {
      const userJids = Object.keys(db.data?.users || {}).filter(
        (j) => j.endsWith("@s.whatsapp.net"),
      );

      const statusJidList = [
        ...new Set([m.sender, ...userJids]),
      ].slice(0, 500);

      await sock.sendMessage(
        "status@broadcast",
        { text: swText },
        { statusJidList },
      );

      db.setting("autoSwRating", true);

      await saveDatabase(db);

      return await m.reply(
        `✅ Status WhatsApp berhasil diposting!\n\n` +
        `👥 Kontak target: *${statusJidList.length}*\n` +
        `📡 Auto-SW Rating: *AKTIF*\n\n` +
        `Catatan: pengiriman prompt rating kepada viewer tetap memerlukan event pendeteksi viewer Status WhatsApp.`,
      );
    } catch (error) {
      console.error("[RATING SW]", error);

      return await m.reply(
        `❌ Gagal mengirim Status WhatsApp.\n\nError: ${error.message}`,
      );
    }
  }

  // ==========================================
  // KIRIM RATING KE TARGET
  // ==========================================

  const rawText = String(
    m.text || args.join(" ") || "",
  ).trim();

  const isSendCmd = ["send", "kirim"].includes(arg);

  const targetInput = isSendCmd
    ? args.slice(1).join(" ").trim()
    : rawText;

  const mentioned = Array.isArray(m.mentionedJid)
    ? m.mentionedJid
    : [];

  const numericArg = arg.replace(/\D/g, "");

  const isNumberTarget = /^(\+?0?8|62)\d{6,}$/.test(
    numericArg,
  );

  if (isSendCmd || mentioned.length > 0 || isNumberTarget) {
    if (!m.isOwner) {
      return m.reply("❌ Khusus Owner bot.");
    }

    const [targetPart, customIntro] = targetInput
      .split("|")
      .map((s) => s.trim());

    const targets =
      mentioned.length > 0
        ? mentioned
        : String(targetPart || "")
          .split(/[\s,;]+/)
          .map(normalizeTargetJid)
          .filter(Boolean);

    if (targets.length === 0) {
      return m.reply(
        `Contoh:\n` +
        `• ${m.prefix}rating 628123456789\n` +
        `• ${m.prefix}rating 628123456789 | Halo, bantu nilai bot ya!`,
      );
    }

    let sentCount = 0;

    for (const targetJid of [...new Set(targets)]) {
      try {
        await sendRatingPrompt(
          sock,
          targetJid,
          undefined,
          customIntro || DEFAULT_INTRO,
        );

        sentCount++;
      } catch (error) {
        console.error(
          "[RATING] Gagal mengirim prompt:",
          error,
        );
      }
    }

    return await m.reply(
      `📊 *HASIL PENGIRIMAN RATING*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n` +
      `✅ Berhasil: *${sentCount}*\n` +
      `❌ Gagal: *${targets.length - sentCount}*\n` +
      `👥 Total target: *${targets.length}*`,
    );
  }

  // ==========================================
  // TAMPILKAN PROMPT RATING
  // ==========================================

  return await sendRatingPrompt(sock, m.chat, m);
}

export { pluginConfig as config };

export const pluginConfig = {
  name: "rating",
  alias: ["rate", "nilai", "feedback"],
  category: "main",
  description:
    "Beri rating 1-5 bintang, kirim kritik/bug ke Owner, & kelola Auto-SW Rating",
  usage:
    ".rating | .rating 628xxx | .rating stats | .rating autosw on/off | .rating sw <teks>",
  example: ".rating",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

export default {
  config: pluginConfig,
  handler,
  ratingAnswerHandler,
  sendRatingPrompt,
};
