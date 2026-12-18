import axios from "axios";
import sharp from "../../src/lib/mzkyzak-image.js";
import instagramDownloader from "../../src/scraper/ig.js";

const pluginConfig = {
  name: "instagramdl",
  alias: ["igdl", "ig", "instagram"],
  category: "download",
  description: "Download semua foto & video Instagram (MP4/JPG otomatis)",
  usage: ".ig <url>",
  example: ".ig https://www.instagram.com/reel/xxx\n.ig https://www.instagram.com/p/xxx",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

const IG_REGEX = /instagram\.com\/(p|reel|reels|stories|tv)\//i;
const UA =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36";

function detectMediaType(buf, contentType = "", hintType = "") {
  if (Buffer.isBuffer(buf) && buf.length >= 12) {
    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return { kind: "image", mime: "image/jpeg", ext: "jpg" };
    }
    // PNG: 89 50 4E 47
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      return { kind: "image", mime: "image/png", ext: "png" };
    }
    // WEBP: RIFF....WEBP
    if (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    ) {
      return { kind: "webp", mime: "image/webp", ext: "webp" };
    }
    // MP4 / MOV: ....ftyp
    if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
      return { kind: "video", mime: "video/mp4", ext: "mp4" };
    }
  }

  const ct = String(contentType).toLowerCase();
  if (ct.includes("video")) return { kind: "video", mime: "video/mp4", ext: "mp4" };
  if (ct.includes("png")) return { kind: "image", mime: "image/png", ext: "png" };
  if (ct.includes("webp")) return { kind: "webp", mime: "image/webp", ext: "webp" };
  if (ct.includes("image")) return { kind: "image", mime: "image/jpeg", ext: "jpg" };

  if (hintType === "image" || hintType === "jpg" || hintType === "photo") {
    return { kind: "image", mime: "image/jpeg", ext: "jpg" };
  }
  return { kind: "video", mime: "video/mp4", ext: "mp4" };
}

async function fetchMediaBuffer(url) {
  const res = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: 45000,
    maxRedirects: 5,
    headers: {
      "User-Agent": UA,
      Accept: "*/*",
      Referer: "https://www.instagram.com/",
    },
  });
  return {
    buffer: Buffer.from(res.data),
    contentType: res.headers?.["content-type"] || "",
  };
}

async function handler(m, { sock }) {
  const url = m.text?.trim();

  if (!url) {
    return m.reply(
      `📸 *ɪɴsᴛᴀɢʀᴀᴍ ᴅᴏᴡɴʟᴏᴀᴅᴇʀ*\n\n` +
        `> \`${m.prefix}ig <url>\`\n\n` +
        `*ᴄᴏɴᴛᴏʜ:*\n` +
        `> \`${m.prefix}ig https://www.instagram.com/reel/xxx\`\n` +
        `> \`${m.prefix}ig https://www.instagram.com/p/xxx\``
    );
  }

  if (!IG_REGEX.test(url)) {
    return m.reply(
      `❌ URL tidak valid. Gunakan link Instagram (reel/post/story).`
    );
  }

  await m.react("🕕");

  try {
    const result = await instagramDownloader(url);

    if (!result?.media?.length) {
      await m.react("❌");
      return m.reply(`❌ Gagal mengambil media. Coba link lain.`);
    }

    // Deduplicate media URLs
    const seen = new Set();
    const items = [];
    for (const item of result.media) {
      if (!item?.url || item.url === "-" || seen.has(item.url)) continue;
      seen.add(item.url);
      items.push(item);
    }

    if (!items.length) {
      await m.react("❌");
      return m.reply(`❌ Tidak ada URL media valid yang ditemukan.`);
    }

    const isStory = url.includes("/stories/");
    let caption = `📸 *Instagram ${isStory ? "Story" : "Downloader"}*\n`;
    if (result.username && result.username !== "-")
      caption += `👤 @${result.username}\n`;
    if (result.likes && result.likes !== "-") caption += `❤️ ${result.likes}\n`;
    if (result.comment && result.comment !== "-")
      caption += `💬 ${result.comment}\n`;
    if (items.length > 1) caption += `📦 Total: ${items.length} media\n`;

    let sentCount = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const itemCaption = i === 0 ? caption.trim() : "";

      try {
        const { buffer, contentType } = await fetchMediaBuffer(item.url);
        let detected = detectMediaType(buffer, contentType, item.type);
        let finalBuf = buffer;

        // Convert WebP to JPG so it opens cleanly everywhere as a photo
        if (detected.kind === "webp") {
          finalBuf = await sharp(buffer).jpeg({ quality: 95 }).toBuffer();
          detected = { kind: "image", mime: "image/jpeg", ext: "jpg" };
        }

        if (detected.kind === "video") {
          await sock.sendMessage(
            m.chat,
            {
              video: finalBuf,
              mimetype: "video/mp4",
              fileName: `ig_${Date.now()}_${i + 1}.mp4`,
              caption: itemCaption,
            },
            { quoted: m }
          );
        } else {
          await sock.sendMessage(
            m.chat,
            {
              image: finalBuf,
              mimetype: detected.mime,
              fileName: `ig_${Date.now()}_${i + 1}.${detected.ext}`,
              caption: itemCaption,
            },
            { quoted: m }
          );
        }
        sentCount++;
      } catch (dlErr) {
        console.warn(`[IG] Buffer download failed for item ${i + 1}:`, dlErr.message);
        // Fallback to URL send
        if (item.type === "video" || item.type === "mp4") {
          await sock.sendMessage(
            m.chat,
            { video: { url: item.url }, mimetype: "video/mp4", caption: itemCaption },
            { quoted: m }
          );
        } else {
          await sock.sendMessage(
            m.chat,
            { image: { url: item.url }, caption: itemCaption },
            { quoted: m }
          );
        }
        sentCount++;
      }
    }

    await m.react(sentCount > 0 ? "✅" : "❌");
  } catch (err) {
    await m.react("❌");
    return m.reply(
      `❌ *ɢᴀɢᴀʟ ᴍᴇɴɢᴜɴᴅᴜʜ*\n\n> ${err.message}\n\n_Coba lagi atau gunakan .aio <url>_`
    );
  }
}

export { pluginConfig as config, handler };
