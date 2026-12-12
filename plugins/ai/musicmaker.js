import axios from "axios";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "musicmaker",
  alias: ["bikinlagu", "suno"],
  category: "ai",
  description: "Membuat musik/lagu MP3 + lirik menggunakan AI dari teks (prompt)",
  usage: ".musicmaker <prompt>",
  example: ".musicmaker Lagu sedih tentang perpisahan dengan musik piano",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 30,
  energi: 3,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const prompt = (m.text || m.args?.join(" ") || "").trim();

  if (!prompt) {
    return m.reply(
      `🎵 *MUSIC MAKER AI*\n\n` +
        `> Masukkan deskripsi lagu yang ingin dibuat.\n` +
        `> Contoh: \`${m.prefix || "."}musicmaker Lagu pop romantis yang ceria\``
    );
  }

  await m.react("🕕");
  await m.reply("🎵 *Sedang membuat lagu MP3 & lirik AI...*\n> Mohon tunggu ±15–30 detik.");

  try {
    const apiUrl = `https://api.nexray.eu.cc/ai/suno?prompt=${encodeURIComponent(prompt)}`;
    const res = await axios.get(apiUrl, {
      timeout: 180000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
    });

    const data = res.data;
    if (!data?.status || !data?.result?.url) {
      await m.react("❌");
      return m.reply("⚠️ AI gagal membuat lagu. Coba gunakan prompt (deskripsi) yang lain.");
    }

    const r = data.result;
    const title = r.title || "AI Song";
    const tags = r.tags || "ai, music";
    const duration = r.duration ? `${r.duration} detik` : "-";
    const lyrics = (r.lyrics || "").trim() || "(Instrumental / Lirik tidak tersedia)";

    const caption =
      `🎵 *MUSIC MAKER AI* 🎵\n\n` +
      `📌 *Judul:* ${title}\n` +
      `🏷️ *Genre/Tags:* ${tags}\n` +
      `⏱️ *Durasi:* ${duration}\n\n` +
      `📝 *Lirik:*\n${lyrics}`;

    // 1. Kirim Cover + Lirik (fallback ke teks jika thumbnail gagal)
    if (r.thumbnail) {
      try {
        const imgRes = await axios.get(r.thumbnail, {
          responseType: "arraybuffer",
          timeout: 20000,
        });
        await sock.sendMessage(
          m.chat,
          { image: Buffer.from(imgRes.data), caption },
          { quoted: m }
        );
      } catch {
        await m.reply(caption);
      }
    } else {
      await m.reply(caption);
    }

    // 2. Download & kirim MP3 Audio sebagai Buffer agar stabil di WhatsApp
    let audioPayload;
    try {
      const mp3Res = await axios.get(r.url, {
        responseType: "arraybuffer",
        timeout: 60000,
      });
      audioPayload = Buffer.from(mp3Res.data);
    } catch {
      audioPayload = { url: r.url };
    }

    const safeFileName = `${title.replace(/[^\w\s-]/g, "").trim() || "music-ai"}.mp3`;
    await sock.sendMessage(
      m.chat,
      {
        audio: audioPayload,
        mimetype: "audio/mpeg",
        fileName: safeFileName,
        ptt: false,
      },
      { quoted: m }
    );

    await m.react("✅");
  } catch (error) {
    console.error("[Music Maker AI]", error.message);
    await m.react("☢");
    return m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
