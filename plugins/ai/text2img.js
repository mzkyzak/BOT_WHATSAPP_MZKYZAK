import { Txt2Img2 } from "../../src/scraper/txt2img2.js";
import { fluxImage } from "../../src/scraper/seaart.js";
import te from "../../src/lib/mzkyzak-error.js";
const pluginConfig = {
  name: "text2img",
  alias: [],
  category: "ai",
  description: "Buat gambar dari teks",
  usage: ".text2img <teks>",
  example: ".text2img Buat gambar dari teks",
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
      `📿 *ᴛᴇxᴛ ᴛᴏ ɪᴍᴀɢᴇ*\n\n> Masukkan teks\n\n\`Contoh: ${m.prefix}text2img Buat gambar dari teks\``,
    );
  }

  m.react("🕕");

  try {
    let imageUrl = null;
    try {
      const res = await Txt2Img2(text);
      if (res?.status && res?.url) imageUrl = res.url;
    } catch { }

    if (!imageUrl) {
      const fallback = await fluxImage(text, "1:1");
      imageUrl = fallback?.url || fallback?.image || fallback?.data?.url || null;
    }

    if (!imageUrl) {
      throw new Error("Semua provider gambar gagal merespons");
    }

    m.react("✅");
    await sock.sendMedia(m.chat, imageUrl, text, m, {
      type: "image",
    });
  } catch (error) {
    console.error(error);
    m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
