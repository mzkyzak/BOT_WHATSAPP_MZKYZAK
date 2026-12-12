/**
 * src/lib/tka/airich-adapter.js
 * Adapter Integrasi WhatsApp AIRich & WhatsApp Fallback untuk Sistem TKA
 */

import { AIRich } from "../mzkyzak-builder.js";
import { getBaseUrl } from "../../web/server.js";

/**
 * Menghasilkan URL WebApp TKA yang valid untuk pengguna
 */
export function generateTkaWebUrl(userId, action = "dashboard", extraParams = {}) {
  const baseUrl = getBaseUrl() || "http://localhost:3000";
  const urlObj = new URL(`${baseUrl}/tka`);
  urlObj.searchParams.set("user", userId || "guest");
  urlObj.searchParams.set("action", action);

  for (const [k, v] of Object.entries(extraParams)) {
    if (v !== undefined && v !== null) {
      urlObj.searchParams.set(k, String(v));
    }
  }

  return urlObj.toString();
}

/**
 * Format pesan TKA Menu dalam format AIRich dengan HTML Interactive Card
 */
export async function sendTkaAirichMenu(sock, m, { stats, subjects = [], majors = [] }) {
  const userId = m.sender || "user";
  const webUrl = generateTkaWebUrl(userId, "dashboard");

  const messageText = 
    `🎓 *MZKYZAK TKA CENTER* — Sistem Ujian Akademik\n\n` +
    `Selamat datang di platform simulasi dan ujian TKA modern.\n` +
    `• Mata Pelajaran: ${subjects.map(s => s.name).join(", ") || "Bahasa Indonesia, Matematika, Bahasa Inggris"}\n` +
    `• Pilihan Jurusan: ${majors.map(m => m.code).join(", ") || "PPLG, KIK"}\n\n` +
    `📊 *Statistik Anda*:\n` +
    `• Total Ujian Selesai: ${stats?.totalExams || 0}\n` +
    `• Nilai Tertinggi: ${stats?.highestScore || 0}\n` +
    `• Nilai Terakhir: ${stats?.latestScore || 0}\n` +
    `• Rata-rata: ${stats?.averageScore || 0}\n\n` +
    `🌐 *Buka Ujian di Web Portal*:\n${webUrl}`;

  // Mini HTML card untuk primitive AIRich
  const cardHtml = `
    <div style="font-family:sans-serif;background:#0d1117;color:#e6edf3;padding:16px;border-radius:12px;border:1px solid #30363d;">
      <h3 style="color:#58a6ff;margin:0 0 8px 0;">🎓 MZKYZAK TKA CENTER</h3>
      <p style="font-size:13px;color:#8b949e;margin:0 0 12px 0;">Sistem Evaluasi Akademik & Simulasi Ujian Standar Nasional</p>
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <span style="background:#238636;color:#fff;padding:4px 8px;border-radius:6px;font-size:11px;">PPLG</span>
        <span style="background:#1f6feb;color:#fff;padding:4px 8px;border-radius:6px;font-size:11px;">KIK</span>
        <span style="background:#8957e5;color:#fff;padding:4px 8px;border-radius:6px;font-size:11px;">TKA 2026</span>
      </div>
      <a href="${webUrl}" style="display:inline-block;background:#238636;color:#fff;text-decoration:none;padding:8px 16px;border-radius:6px;font-weight:bold;font-size:13px;">Buka Web Ujian</a>
    </div>
  `.trim();

  // 1. Coba kirimkan melalui AIRich
  try {
    const rich = new AIRich(sock);
    rich.addSubmessage({
      messageType: 2,
      messageText
    });
    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: cardHtml,
          trusted_sources: []
        }
      }
    });

    await rich.send(m.chat, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true
    });
    return { success: true, mode: "airich" };
  } catch (err) {
    // 2. Fallback WhatsApp standar jika AIRich tidak didukung
    console.warn("[TKA AIRich Fallback]", err.message);

    try {
      if (sock.sendButton) {
        await sock.sendButton(m.chat, {
          title: "🎓 *MZKYZAK TKA CENTER*",
          body: messageText,
          footer: "MZKYZAK Modern TKA System",
          buttons: [
            { type: "url", text: "🌐 Buka Web Ujian", value: webUrl },
            { type: "reply", text: "📊 Cek Nilai", id: ".tka nilai" },
            { type: "reply", text: "📜 Riwayat", id: ".tka riwayat" }
          ]
        }, { quoted: m });
        return { success: true, mode: "button_fallback" };
      }
    } catch {}

    // Fallback teks biasa yang aman
    await sock.sendMessage(m.chat, { text: messageText }, { quoted: m });
    return { success: true, mode: "text_fallback" };
  }
}

/**
 * Format ringkasan nilai pengguna
 */
export async function sendTkaStatsMessage(sock, m, stats) {
  const userId = m.sender || "user";
  const webUrl = generateTkaWebUrl(userId, "history");

  let text = `📊 *HASIL & STATISTIK TKA ANDA*\n\n`;
  text += `👤 *Peserta*: @${userId.split("@")[0]}\n`;
  text += `🏆 *Nilai Tertinggi*: *${stats.highestScore}* / 100\n`;
  text += `⏱️ *Nilai Terakhir*: *${stats.latestScore}* / 100\n`;
  text += `📈 *Rata-rata Nilai*: *${stats.averageScore}*\n`;
  text += `📝 *Total Ujian*: ${stats.totalExams} sesi selesai\n\n`;

  if (stats.history.length > 0) {
    text += `*3 Ujian Terakhir:*\n`;
    stats.history.slice(0, 3).forEach((h, i) => {
      const date = new Date(h.submittedAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
      text += `${i + 1}. *${h.subjectName}* (${h.majorName || "Umum"}): *${h.score}* (${date})\n`;
    });
  } else {
    text += `_Anda belum pernah menyelesaikan ujian TKA._\n`;
  }

  text += `\n🌐 *Buka Rincian Riwayat di Web*:\n${webUrl}`;

  await sock.sendMessage(m.chat, {
    text,
    mentions: [userId]
  }, { quoted: m });
}
