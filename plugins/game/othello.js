/**
 * othello.js — MZKYZAK OTHELLO LIVE EDITION
 *
 * Othello / Reversi lawan bot: papan 8x8, petunjuk langkah, 3 level, bot minimax.
 * Menggunakan AIRich untuk bermain langsung di WhatsApp.
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const SOURCE_URL = "https://raw.githubusercontent.com/YanLynnn/data/refs/heads/main/othellolive.html";
const TTL_MS = 900000;
let cache = null;
let cacheAt = 0;

async function loadHtml() {
  if (cache && Date.now() - cacheAt < TTL_MS) return cache;
  const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Gagal ambil kartu (status ${res.status})`);
  const html = await res.text();
  cache = html;
  cacheAt = Date.now();
  return html;
}

export const config = {
  name: "othello",
  alias: ["othellorich", "reversi", "othellolive"],
  category: "game",
  description: "⚫ Othello lawan bot: papan 8x8, petunjuk langkah, 3 level, bot minimax",
  usage: ".othello",
  example: ".othello",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "⚫", key: m.key } });

    const html = await loadHtml();
    const playerName = String(m.pushName || "Player").slice(0, 22);

    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText:
          `⚫ OTHELLO LIVE (MZKYZAK)\n` +
          `👤 Player: ${playerName}\n` +
          `🧠 Papan 8×8 · 3 Level · Bot Minimax`,
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: html,
            trusted_sources: [],
          },
        },
      });

      await rich.send(m.chat, {
        forwarded: true,
        includesUnifiedResponse: true,
        includesSubmessages: true,
      });
      sentRich = true;
    } catch (errRich) {
      console.warn("[OTHELLO AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      await m.reply(
        `⚫ *OTHELLO LIVE — MZKYZAK*\n` +
          `━━━━━━━━━━━━━━━━━━━━━\n` +
          `👤 Player: *${playerName}*\n\n` +
          `⚠️ Rich game tidak tersedia di perangkat ini.\n` +
          `Gunakan WhatsApp versi terbaru untuk memainkan Othello langsung di chat!`
      );
    }
  } catch (error) {
    console.error("[OTHELLO ERROR]", error);
    await m.react("☢️");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}

export default {
  config,
  handler,
};
