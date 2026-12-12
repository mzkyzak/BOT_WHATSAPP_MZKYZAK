import config from "../../config.js";
import gemini from "../../src/scraper/gemini.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "roboguru",
  alias: ["rg", "tanyapelajaran"],
  category: "ai",
  description: "AI RoboGuru untuk membantu menjawab soal pelajaran sekolah",
  usage: ".roboguru <pertanyaan>",
  example: ".roboguru 1+1\n.roboguru jelaskan penyebab perang diponegoro",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

async function askLolhuman(query, grade = "sma", subject = "umum") {
  const key = config.APIkey?.lolhuman;
  if (!key || /APIKey-Milik|your_|isi_/i.test(key)) return null;

  const url =
    `https://api.lolhuman.xyz/api/roboguru?apikey=${encodeURIComponent(key)}` +
    `&query=${encodeURIComponent(query)}` +
    `&grade=${encodeURIComponent(grade)}` +
    `&subject=${encodeURIComponent(subject)}`;

  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) return null;
  const json = await res.json();
  if (json?.status === 200 && json?.result?.length) {
    return {
      question: json.result[0].question || query,
      answer: json.result[0].answer,
    };
  }
  return null;
}

async function handler(m, { sock, text, usedPrefix }) {
  const prefix = usedPrefix || m.prefix || ".";
  const query = (text || m.text || "").trim();

  if (!query) {
    return m.reply(
      `📘 *ROBOGURU AI*\n\n` +
        `> Masukkan pertanyaan pelajaran!\n` +
        `> Contoh: \`${prefix}${m.command || "roboguru"} 1+1\``
    );
  }

  await sock.sendMessage(m.chat, { react: { text: "🕒", key: m.key } });

  try {
    let result = await askLolhuman(query).catch(() => null);

    if (!result) {
      const prompt =
        `Kamu adalah RoboGuru, tutor pendidikan Indonesia yang ramah, jelas, dan akurat. ` +
        `Jawab pertanyaan siswa berikut secara ringkas, terstruktur, dan mudah dipahami:\n\n${query}`;
      const aiRes = await gemini({ message: prompt });
      const aiText = aiRes?.text || aiRes?.result || (typeof aiRes === "string" ? aiRes : "");
      if (aiText) {
        result = { question: query, answer: aiText.trim() };
      }
    }

    if (!result?.answer) {
      await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      return m.reply("❌ Tidak ditemukan jawaban untuk pertanyaan itu.");
    }

    const msg =
      `📘 *RoboGuru*\n\n` +
      `*Pertanyaan:*\n${result.question}\n\n` +
      `*Jawaban:*\n${result.answer}`;

    await m.reply(msg);
    await sock.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  } catch (e) {
    console.error("[ROBOGURU ERROR]", e);
    await sock.sendMessage(m.chat, { react: { text: "☢", key: m.key } });
    return m.reply(te(prefix, m.command || "roboguru", m.pushName));
  }
}

export { pluginConfig as config, handler };
