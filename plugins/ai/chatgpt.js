import { GPT5 } from "../../src/scraper/gpt5.js";
import gemini from "../../src/scraper/gemini.js";
import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "chatgpt",
  alias: ["cai", "gpt"],
  category: "ai",
  description: "Chat dengan ChatGPT (mendukung render kode via AIRich)",
  usage: ".chatgpt <pesan>",
  example: ".chatgpt hai\n.chatgpt buatkan fungsi fibonacci javascript",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function askChatGPT(prompt) {
  try {
    const res = await GPT5(prompt);
    if (res?.status && (res.result || res.text || res.answer)) {
      return String(res.result || res.text || res.answer).trim();
    }
  } catch {}

  const gem = await gemini({ message: prompt });
  const gemText = gem?.text || gem?.result || (typeof gem === "string" ? gem : "");
  return gemText ? String(gemText).trim() : null;
}

async function handler(m, { sock, text, usedPrefix }) {
  const prefix = usedPrefix || m.prefix || ".";
  const prompt = (text || m.text || "").trim();

  if (!prompt) {
    return m.reply(
      `🤖 *CHATGPT AI*\n\n` +
        `> Contoh:\n` +
        `> \`${prefix}${m.command || "chatgpt"} hai\``
    );
  }

  await sock.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

  try {
    const result = await askChatGPT(prompt);
    if (!result) {
      await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      return m.reply("❌ Gagal mendapatkan respon dari ChatGPT.");
    }

    const codeBlockRegex = /```(\w+)?\r?\n([\s\S]*?)```/g;
    const codeMatches = [...result.matchAll(codeBlockRegex)];

    if (codeMatches.length > 0) {
      try {
        const rich = new AIRich(sock);
        let lastIndex = 0;

        for (const match of codeMatches) {
          const textBefore = result.substring(lastIndex, match.index).trim();
          if (textBefore) rich.addText(textBefore);

          const lang = (match[1] || "javascript").toLowerCase();
          const codeContent = match[2].trim();
          rich.addCode(lang, codeContent);
          lastIndex = match.index + match[0].length;
        }

        const textAfter = result.substring(lastIndex).trim();
        if (textAfter) rich.addText(textAfter);

        await rich.send(m.chat, { quoted: m });
        await sock.sendMessage(m.chat, { react: { text: "✨", key: m.key } });
        return;
      } catch (errRich) {
        console.error("[AIRich ChatGPT Error]:", errRich);
      }
    }

    await m.reply(result);
    await sock.sendMessage(m.chat, { react: { text: "✨", key: m.key } });
  } catch (e) {
    console.error("[CHATGPT PLUGIN ERROR]:", e);
    await sock.sendMessage(m.chat, { react: { text: "⚠️", key: m.key } });
    return m.reply(te(prefix, m.command || "chatgpt", m.pushName));
  }
}

export { pluginConfig as config, handler };
