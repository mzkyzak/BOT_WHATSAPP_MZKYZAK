/**
 * SpongeBob Brat Meme Plugin
 * Command: .bratspongebob / .bratsbb
 */

import { createCanvas, loadImage } from "@napi-rs/canvas";
import axios from "axios";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const STICKER_PACK = config?.sticker?.packname || "mzkyzak";
const STICKER_AUTHOR = config?.sticker?.author || "by Taufiq";

const IMAGE_URL = "https://img1.pixhost.to/images/11791/687260942_vynaa-valerie.jpg";
let cachedImage = null;

async function getImage() {
  if (cachedImage) return cachedImage;
  const res = await axios.get(IMAGE_URL, {
    responseType: "arraybuffer",
    timeout: 15000,
  });
  cachedImage = await loadImage(Buffer.from(res.data));
  return cachedImage;
}

const pluginConfig = {
  name: "bratspongebob",
  alias: ["bratsbb", "spongebobbrat", "bratsponge"],
  category: "sticker",
  description: "Bikin stiker meme SpongeBob papan tulis dengan teks custom",
  usage: ".bratspongebob <teks>",
  example: ".bratspongebob Halo kawan",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  let line = "";
  let lines = [];

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      lines.push(line.trim());
      line = words[i] + " ";
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    lines.push(line.trim());
  }

  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return lines.length * lineHeight;
}

async function renderSpongebob(text) {
  const img = await getImage();

  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext("2d");

  ctx.drawImage(img, 0, 0, img.width, img.height);

  const boardX = img.width * 0.55;
  const boardY = img.height * 0.18;
  const boardW = img.width * 0.35;
  const boardH = img.height * 0.42;

  ctx.fillStyle = "#000000";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  let fontSize = 52;
  let textHeight = Infinity;

  while (fontSize > 16) {
    ctx.font = `bold ${fontSize}px Arial`;
    const lineHeight = fontSize + 6;
    textHeight = wrapText(ctx, text, -9999, -9999, boardW, lineHeight);
    if (textHeight <= boardH) break;
    fontSize -= 2;
  }

  ctx.font = `bold ${fontSize}px Arial`;
  const lineHeight = fontSize + 6;
  const startY = boardY + Math.max(0, (boardH - textHeight) / 2);

  wrapText(ctx, text, boardX + boardW / 2, startY, boardW, lineHeight);

  return await canvas.encode("png");
}

async function handler(m, { sock, conn }) {
  const client = sock || conn;
  const text = m.text?.trim() || "";

  if (!text) {
    return m.reply(
      `🧽 *SPONGEBOB BRAT MEME*\n\n` +
        `> Masukkan teks yang mau ditulis di papan SpongeBob.\n\n` +
        `*Penggunaan:*\n` +
        `> \`${m.prefix}${m.command} <teks>\`\n\n` +
        `*Contoh:*\n` +
        `> \`${m.prefix}${m.command} Halo semuanya!\``
    );
  }

  if (m.react) m.react("🕕");

  try {
    const pngBuffer = await renderSpongebob(text);

    await client.sendImageAsSticker(m.chat, pngBuffer, m, {
      packname: STICKER_PACK,
      author: STICKER_AUTHOR,
    });

    if (m.react) m.react("✅");
  } catch (e) {
    console.error("[bratspongebob] Error:", e);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler, renderSpongebob };
export default handler;
