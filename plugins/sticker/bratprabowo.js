import path from "path";
import axios from "axios";
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const STICKER_PACK = config?.sticker?.packname || "mzkyzak";
const STICKER_AUTHOR = config?.sticker?.author || "by Taufiq";

// Foto asli Pak Prabowo memegang kertas putih kosong
const PRABOWO_IMAGE_PATH = path.resolve("./assets/images/prabowokertas.jpg");

const FONT_URL = "https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/Brat/Poppins.ttf";
const FONT_NAME = "PoppinsBrat";

let isFontLoaded = false;
async function initFont() {
  if (isFontLoaded) return;
  try {
    const res = await axios.get(FONT_URL, {
      responseType: "arraybuffer",
      timeout: 10000,
    });
    GlobalFonts.register(Buffer.from(res.data), FONT_NAME);
    isFontLoaded = true;
  } catch {
    // Fallback ke font sistem
  }
}

// Koordinat area kertas putih kosong di foto Pak Prabowo
const PAPER_AREA = {
  centerX: 342,
  centerY: 490,
  maxWidth: 290,
  maxHeight: 200,
  initialFontSize: 38,
  minFontSize: 14,
};

const pluginConfig = {
  name: "bratprabowo",
  alias: [
    "bartprabowo",
    "prabowobrat",
    "prabowokertas",
    "stikerprabowo",
    "stickerprabowo",
    "prabowostiker",
    "prabowomeme",
  ],
  category: "sticker",
  description: "Bikin stiker foto asli Pak Prabowo memegang kertas dengan tulisan custom",
  usage: ".bratprabowo <teks> atau .bartprabowo <teks>",
  example: ".bratprabowo Saudara, kita harus berdaulat!",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

async function renderPrabowoKertas(text) {
  await initFont();

  const image = await loadImage(PRABOWO_IMAGE_PATH);

  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext("2d");

  // 1. Gambar foto asli Pak Prabowo memegang kertas putih
  ctx.drawImage(image, 0, 0, image.width, image.height);

  const fontFamily = isFontLoaded ? FONT_NAME : "sans-serif";
  const { centerX, centerY, maxWidth, maxHeight, initialFontSize, minFontSize } = PAPER_AREA;

  // 2. Hitung ukuran font dinamis agar teks muat pas di kertas
  let fontSize = initialFontSize;
  let lines = [];
  let lineHeight = fontSize * 1.25;

  while (fontSize >= minFontSize) {
    ctx.font = `bold ${fontSize}px "${fontFamily}"`;
    lines = wrapText(ctx, text, maxWidth);
    lineHeight = fontSize * 1.25;
    const totalHeight = lines.length * lineHeight;

    if (totalHeight <= maxHeight) {
      break;
    }
    fontSize -= 2;
  }

  // 3. Tulis teks tepat di atas kertas putih
  const totalTextHeight = lines.length * lineHeight;
  const startY = centerY - totalTextHeight / 2 + lineHeight / 2;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#111827"; // Warna tinta hitam tebal
  ctx.font = `bold ${fontSize}px "${fontFamily}"`;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const y = startY + i * lineHeight;
    ctx.fillText(line, centerX, y);
  }
  ctx.restore();

  return await canvas.encode("png");
}

async function handler(m, { sock }) {
  const rawText = m.text?.trim() || "";
  if (!rawText) {
    return m.reply(
      `🇮🇩 *STIKER PRABOWO PEGANG KERTAS*\n\n` +
        `> Masukkan teks yang ingin ditulis di kertas Pak Prabowo.\n\n` +
        `*Penggunaan:*\n` +
        `> \`${m.prefix}${m.command} <teks>\`\n\n` +
        `*Contoh:*\n` +
        `> \`${m.prefix}bartprabowo Saudara sekalian, kita harus menang!\`\n` +
        `> \`${m.prefix}bratprabowo Hidup sawit!\``
    );
  }

  if (m.react) m.react("🕕");

  try {
    const buffer = await renderPrabowoKertas(rawText);

    await sock.sendImageAsSticker(m.chat, buffer, m, {
      packname: STICKER_PACK,
      author: STICKER_AUTHOR,
    });

    if (m.react) m.react("✅");
  } catch (error) {
    console.error("[bratprabowo] Error:", error);
    if (m.react) m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler, renderPrabowoKertas };
export default handler;
