import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "emojimix",
  alias: ["mixemoji", "emix"],
  category: "sticker",
  description: "Gabungkan 2 emoji menjadi 1",
  usage: ".emojimix <emoji1><emoji2>",
  example: ".emojimix 😂🔥",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

const METADATA_URL =
  "https://raw.githubusercontent.com/xsalazar/emoji-kitchen-backend/main/app/metadata.json";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
let metaCache = null;
let metaCacheAt = 0;

async function getMetadata() {
  if (metaCache && Date.now() - metaCacheAt < CACHE_TTL_MS) return metaCache;
  const res = await fetch(METADATA_URL, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Metadata HTTP ${res.status}`);
  const json = await res.json();
  if (!json?.data) throw new Error("Format metadata tidak valid");
  metaCache = json.data;
  metaCacheAt = Date.now();
  return metaCache;
}

function toCodepoints(emoji, keepFe0f = true) {
  return [...emoji]
    .map((c) => c.codePointAt(0).toString(16))
    .filter((cp) => keepFe0f || cp !== "fe0f")
    .join("-");
}

function findMixUrl(data, emoji1, emoji2) {
  const c1List = [toCodepoints(emoji1, true), toCodepoints(emoji1, false)];
  const c2List = [toCodepoints(emoji2, true), toCodepoints(emoji2, false)];

  for (const c1 of c1List) {
    const entry = data[c1];
    if (!entry?.combinations) continue;
    for (const c2 of c2List) {
      const list = entry.combinations[c2];
      if (Array.isArray(list) && list.length > 0) {
        const latest = list.find((x) => x.isLatest) || list[0];
        if (latest?.gStaticUrl) return latest.gStaticUrl;
      }
    }
  }
  return null;
}

async function handler(m, { sock }) {
  const text = m.text?.trim();

  if (!text) {
    return m.reply(
      `🎭 *ᴇᴍᴏᴊɪ ᴍɪx*\n\n` +
        `> Gabungkan 2 emoji menjadi 1\n\n` +
        `> Contoh: \`${m.prefix}emojimix 😂🔥\``
    );
  }

  const emojiRegex =
    /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
  const emojis = text.match(emojiRegex);

  if (!emojis || emojis.length < 2) {
    return m.reply(
      `❌ Masukkan minimal 2 emoji!\n\nContoh: ${m.prefix}emojimix 😂🔥`
    );
  }

  const emoji1 = emojis[0];
  const emoji2 = emojis[1];

  m.react("🕕");

  try {
    const data = await getMetadata();
    const imageUrl = findMixUrl(data, emoji1, emoji2);

    if (!imageUrl) {
      m.react("❌");
      return m.reply(
        `❌ Kombinasi emoji ${emoji1} + ${emoji2} tidak ditemukan!\n\nCoba emoji lain.`
      );
    }

    await sock.sendImageAsSticker(m.chat, imageUrl, m, {
      packname: config.sticker.packname,
      author: config.sticker.author,
    });

    m.react("✅");
  } catch (err) {
    console.error("[EMOJIMIX ERROR]", err);
    m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
