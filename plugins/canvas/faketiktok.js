import { createCanvas, loadImage } from "@napi-rs/canvas";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "faketiktok",
  alias: ["fakett", "ttfake", "tiktokfake", "tiktokdm"],
  category: "canvas",
  description: "Membuat fake screenshot DM / Chat TikTok",
  usage: ".faketiktok <username>|<pesan> (reply foto untuk avatar)",
  example: ".faketiktok Hilman|Halo semuanya 😂",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

function drawCircleAvatar(ctx, img, x, y, size) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, x, y, size, size);
  ctx.restore();
}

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

async function renderFakeTikTok(username, chatText, avatarBuffer) {
  const width = 720;
  let avatarImg = null;

  if (avatarBuffer) {
    try {
      avatarImg = await loadImage(avatarBuffer);
    } catch {
      avatarImg = null;
    }
  }

  // Ukur kebutuhan tinggi chat
  const tempCanvas = createCanvas(100, 100);
  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.font = "26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  const maxBubbleWidth = 460;
  const lines = wrapText(tempCtx, chatText, maxBubbleWidth);
  const lineHeight = 34;
  const bubbleTextHeight = lines.length * lineHeight;
  const bubblePaddingY = 16;
  const bubbleHeight = Math.max(52, bubbleTextHeight + bubblePaddingY * 2);

  // Ukur lebar bubble berdasarkan baris terpanjang
  let maxLineWidth = 0;
  for (const l of lines) {
    const w = tempCtx.measureText(l).width;
    if (w > maxLineWidth) maxLineWidth = w;
  }
  const bubbleWidth = Math.min(maxBubbleWidth + 36, Math.max(120, maxLineWidth + 36));

  const headerHeight = 110;
  const footerHeight = 100;
  const height = headerHeight + bubbleHeight + footerHeight + 40;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // 1. Background dark TikTok
  ctx.fillStyle = "#121212";
  ctx.fillRect(0, 0, width, height);

  // 2. Header DM TikTok
  // Tombol Back (<)
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(38, 55);
  ctx.lineTo(24, 68);
  ctx.lineTo(38, 81);
  ctx.stroke();

  // Header Avatar
  const headerAvatarSize = 56;
  const headerAvatarX = 64;
  const headerAvatarY = 40;

  if (avatarImg) {
    drawCircleAvatar(ctx, avatarImg, headerAvatarX, headerAvatarY, headerAvatarSize);
  } else {
    // Default avatar abu-abu
    ctx.fillStyle = "#333333";
    ctx.beginPath();
    ctx.arc(headerAvatarX + headerAvatarSize / 2, headerAvatarY + headerAvatarSize / 2, headerAvatarSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#888888";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((username[0] || "T").toUpperCase(), headerAvatarX + headerAvatarSize / 2, headerAvatarY + headerAvatarSize / 2);
  }

  // Nama Pengguna di Header
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(username, 136, 44);

  // Handle @username di bawah nama
  ctx.fillStyle = "#737373";
  ctx.font = "18px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  const userTag = username.startsWith("@") ? username.toLowerCase() : `@${username.toLowerCase().replace(/\s+/g, "_")}`;
  ctx.fillText(userTag, 136, 73);

  // Ikon call & option (...) di kanan header
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(660, 68, 3.5, 0, Math.PI * 2);
  ctx.arc(674, 68, 3.5, 0, Math.PI * 2);
  ctx.arc(688, 68, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Garis separator header
  ctx.strokeStyle = "#1F1F1F";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, headerHeight);
  ctx.lineTo(width, headerHeight);
  ctx.stroke();

  // 3. Chat Area
  const chatY = headerHeight + 25;
  const chatAvatarSize = 44;
  const chatAvatarX = 24;

  if (avatarImg) {
    drawCircleAvatar(ctx, avatarImg, chatAvatarX, chatY + bubbleHeight - chatAvatarSize, chatAvatarSize);
  } else {
    ctx.fillStyle = "#333333";
    ctx.beginPath();
    ctx.arc(chatAvatarX + chatAvatarSize / 2, chatY + bubbleHeight - chatAvatarSize / 2, chatAvatarSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#888888";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((username[0] || "T").toUpperCase(), chatAvatarX + chatAvatarSize / 2, chatY + bubbleHeight - chatAvatarSize / 2);
  }

  // Bubble Chat TikTok (Abu-abu gelap #262626)
  const bubbleX = 82;
  const bubbleRadius = 18;

  ctx.fillStyle = "#262626";
  ctx.beginPath();
  ctx.roundRect(bubbleX, chatY, bubbleWidth, bubbleHeight, bubbleRadius);
  ctx.fill();

  // Teks Pesan di dalam Bubble
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#F5F5F5";
  ctx.font = "24px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], bubbleX + 18, chatY + bubblePaddingY + i * lineHeight);
  }

  // 4. Footer Bar DM TikTok (Input box)
  const footerY = height - 70;
  const inputX = 24;
  const inputW = width - 48;
  const inputH = 48;

  ctx.fillStyle = "#1E1E1E";
  ctx.beginPath();
  ctx.roundRect(inputX, footerY, inputW, inputH, 24);
  ctx.fill();

  ctx.fillStyle = "#666666";
  ctx.font = "20px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Kirim pesan...", inputX + 22, footerY + 14);

  return await canvas.encode("png");
}

async function handler(m, { sock, conn }) {
  const client = sock || conn;
  const text = m.text?.trim() || "";

  if (!text || !text.includes("|")) {
    return m.reply(
      `📱 *FAKE TIKTOK DM*\n\n` +
        `> Buat tangkapan layar DM TikTok palsu.\n\n` +
        `*Format:*\n` +
        `> \`${m.prefix}${m.command} <username>|<pesan>\`\n\n` +
        `*Contoh:*\n` +
        `> \`${m.prefix}${m.command} Hilman|Halo semuanya 😂\`\n\n` +
        `💡 *Tips:* Reply foto untuk memasang foto profil pengguna TikTok!`
    );
  }

  const [username, ...msgParts] = text.split("|");
  const chatText = msgParts.join("|").trim();

  if (!username.trim() || !chatText) {
    return m.reply(
      `⚠️ *Format salah!*\n\n` +
        `Gunakan pemisah tanda \`|\` antara username dan pesan.\n\n` +
        `Contoh: \`${m.prefix}${m.command} Hilman|Halo semuanya 😂\``
    );
  }

  if (m.react) m.react("🕒");

  let avatarBuffer = null;
  const q = m.quoted || m;
  const mime = (q.msg || q).mimetype || "";

  if (/image/i.test(mime)) {
    try {
      avatarBuffer = await q.download();
    } catch {
      avatarBuffer = null;
    }
  }

  try {
    const buffer = await renderFakeTikTok(username.trim(), chatText, avatarBuffer);

    await client.sendMessage(
      m.chat,
      {
        image: buffer,
        caption: `📱 *Fake TikTok DM: @${username.trim()}*`,
      },
      { quoted: m }
    );

    if (m.react) m.react("✅");
  } catch (e) {
    console.error("[faketiktok] Error:", e);
    if (m.react) m.react("❌");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler, renderFakeTikTok };
export default handler;
