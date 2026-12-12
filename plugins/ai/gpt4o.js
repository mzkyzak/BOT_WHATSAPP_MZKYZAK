import te from "../../src/lib/mzkyzak-error.js";
import { GPT5 } from "../../src/scraper/gpt5.js";
import gemini from "../../src/scraper/gemini.js";

const pluginConfig = {
  name: "gpt4o",
  alias: ["gpt4", "chatgpt4"],
  category: "ai",
  description: "Chat dengan GPT-4o",
  usage: ".gpt4o <pertanyaan>",
  example: ".gpt4o Hai apa kabar?",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const text = m.args.join(" ");
  if (!text) {
    return m.reply(
      `🧠 *ɢᴘᴛ-4ᴏ*\n\n> Masukkan pertanyaan\n\n\`Contoh: ${m.prefix}gpt4o Hai apa kabar?\``,
    );
  }

  await m.react("🕕");

  try {
    let replyText = "";
    try {
      const res = await GPT5(text, { model: "openai/gpt-4o" });
      if (res && res.answer) {
        replyText = res.answer;
      }
    } catch (e) {
      console.warn("[GPT-4o fallback to Gemini]", e?.message);
    }

    // Fallback ke Gemini jika engine overchat lambat
    if (!replyText) {
      const gemRes = await gemini({ message: text });
      replyText = gemRes?.text || "";
    }

    if (!replyText) {
      throw new Error("Tidak ada respon dari AI");
    }

    await m.react("✅");
    await m.reply(replyText.trim());
  } catch (error) {
    console.error("[GPT-4o Error]", error);
    await m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
