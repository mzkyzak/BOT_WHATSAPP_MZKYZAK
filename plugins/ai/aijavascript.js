import gemini from "../../src/scraper/gemini.js";
import { GPT5 } from "../../src/scraper/gpt5.js";
import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "aijavascript",
  alias: ["aijs", "aihtml"],
  category: "ai",
  description: "AI Code Generator khusus JavaScript & HTML bersih",
  usage: ".aijavascript <prompt>",
  example: ".aijs buatkan fungsi filter array unik\n.aihtml buatkan card profil modern",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function generateCode(prompt) {
  try {
    const res = await gemini({ message: prompt });
    const txt = res?.text || res?.result || (typeof res === "string" ? res : "");
    if (txt) return String(txt);
  } catch {}

  const gpt = await GPT5(prompt);
  if (gpt?.status && (gpt.result || gpt.text)) {
    return String(gpt.result || gpt.text);
  }
  return "";
}

async function handler(m, { sock, text, usedPrefix, command }) {
  const prefix = usedPrefix || m.prefix || ".";
  const cmd = command || m.command || "aijavascript";
  const input = (text || m.text || m.quoted?.text || m.quoted?.caption || "").trim();

  if (!input) {
    return m.reply(
      `💻 *AI CODE GENERATOR*\n\n` +
        `*Contoh Penggunaan:*\n` +
        `• \`${prefix}${cmd} buatkan kode fungsi filter array unik\`\n` +
        `• \`${prefix}aihtml buatkan tombol neon css\`\n` +
        `• Balas teks prompt dengan \`${prefix}${cmd}\``
    );
  }

  await sock.sendMessage(m.chat, { react: { text: "⏳", key: m.key } }).catch(() => null);

  const isHtml = /^aihtml$/i.test(cmd);
  const language = isHtml ? "HTML" : "JavaScript";
  const codeTag = isHtml ? "html" : "javascript";

  const prompt =
    `Buatkan kode ${language} sesuai permintaan berikut:\n\n${input}\n\n` +
    `HANYA kembalikan blok kode murni dalam format markdown code block (\`\`\`${codeTag} ... \`\`\`). ` +
    `JANGAN memberikan penjelasan teks apa pun di luar code block. ` +
    `Kode harus bersih tanpa komentar apa pun (tanpa //, /* */, atau <!-- -->).`;

  try {
    let result = await generateCode(prompt);
    if (!result) {
      await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => null);
      return m.reply("❌ Gagal menghasilkan kode.");
    }

    result = result.replace(/https?:\/\/googleusercontent\.com\/\S+/gi, "").trim();
    const codeMatch = result.match(/```(?:html|javascript|js)?\s*([\s\S]*?)```/i);
    let code = codeMatch ? codeMatch[1].trim() : result.trim();

    code = code
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/^\s*<!--[\s\S]*?-->\s*$/gm, "")
      .replace(/^\s*<!--.*?-->\s*$/gm, "")
      .trim();

    await sock.sendMessage(m.chat, { react: { text: "✨", key: m.key } }).catch(() => null);

    try {
      const rich = new AIRich(sock);
      rich.addText(`💻 *${language} Generator*`);
      rich.addCode(codeTag, code);
      await rich.send(m.chat, { quoted: m });
      return;
    } catch {}

    return await m.reply(`\`\`\`${codeTag}\n${code}\n\`\`\``);
  } catch (e) {
    console.error("[AI CODE GENERATOR ERROR]:", e);
    await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => null);
    return m.reply(te(prefix, cmd, m.pushName));
  }
}

export { pluginConfig as config, handler };
