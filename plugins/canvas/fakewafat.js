import path from "path";
import fs from "fs";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import config from "../../config.js";
import te from "../../src/lib/mzkyzak-error.js";

const FRAME_PATH = path.resolve("./assets/images/fakewafat.png");

const pluginConfig = {
  name: "fakewafat",
  alias: ["wafat", "rip", "bukuyasin", "fakeyasin"],
  category: "canvas",
  description: "Membuat ucapan belasungkawa / buku Yasin wafat custom",
  usage: ".fakewafat <nama>|<tahun lahir>|<tahun wafat> (reply foto)",
  example: ".fakewafat Hilman|1995|2026",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

function drawCircleImage(ctx, img, x, y, size) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
  ctx.restore();
}

async function renderFakeWafat(nama, lahir, wafat, photoBuffer) {
  const width = 800;
  const height = 1140;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // 1. Background Elegan Krem / Buku Yasin
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#FBF9F5");
  grad.addColorStop(1, "#F3ECE1");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // 2. Ornamen Border Emas Islami
  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  ctx.strokeStyle = "#8C6D37";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  // Hiasan Sudut
  const corners = [
    [54, 54],
    [width - 54, 54],
    [54, height - 54],
    [width - 54, height - 54],
  ];
  ctx.fillStyle = "#C5A059";
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Teks Kaligrafi / Header
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#3B2F2F";
  ctx.font = "italic bold 30px 'Times New Roman', Georgia, serif";
  ctx.fillText("إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ", width / 2, 110);

  ctx.fillStyle = "#6B5845";
  ctx.font = "bold 22px 'Times New Roman', Georgia, serif";
  ctx.fillText("Mengenang Wafatnya", width / 2, 160);

  // Garis Pemisah
  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 120, 190);
  ctx.lineTo(width / 2 + 120, 190);
  ctx.stroke();

  // 4. Foto Almarhum / Almarhumah
  const photoCenterX = width / 2;
  const photoCenterY = 430;
  const photoSize = 380;

  // Bingkai Lingkaran Emas
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(photoCenterX, photoCenterY, photoSize / 2 + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(photoCenterX, photoCenterY, photoSize / 2 + 6, 0, Math.PI * 2);
  ctx.stroke();

  // Gambar foto
  let personImg = null;
  if (photoBuffer) {
    try {
      personImg = await loadImage(photoBuffer);
    } catch {
      personImg = null;
    }
  }

  if (personImg) {
    drawCircleImage(ctx, personImg, photoCenterX, photoCenterY, photoSize);
  } else {
    // Placeholder siluet jika tidak ada foto
    ctx.fillStyle = "#D9D0C3";
    ctx.beginPath();
    ctx.arc(photoCenterX, photoCenterY, photoSize / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8C7B6B";
    ctx.font = "bold 80px sans-serif";
    ctx.fillText("RIP", photoCenterX, photoCenterY);
  }

  // 5. Nama Almarhum / Almarhumah
  ctx.fillStyle = "#2D1E18";
  ctx.font = "bold 44px 'Times New Roman', Georgia, serif";
  ctx.fillText(nama, width / 2, 700);

  // Garis Bawah Nama
  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 160, 735);
  ctx.lineTo(width / 2 + 160, 735);
  ctx.stroke();

  // 6. Tanggal / Tahun Lahir - Wafat
  ctx.fillStyle = "#5E4D3E";
  ctx.font = "bold 28px 'Times New Roman', Georgia, serif";
  ctx.fillText(`Lahir: ${lahir}  •  Wafat: ${wafat}`, width / 2, 780);

  // 7. Doa Belasungkawa
  ctx.fillStyle = "#6B5B4E";
  ctx.font = "italic 22px 'Times New Roman', Georgia, serif";
  ctx.fillText("Semoga segala amal ibadahnya diterima di sisi Allah SWT", width / 2, 850);
  ctx.fillText("dan diampuni segala dosa serta kesalahannya.", width / 2, 890);
  ctx.fillText("Aamiin Yaa Rabbal 'Aalamiin", width / 2, 940);

  return await canvas.encode("png");
}

async function handler(m, { sock, conn }) {
  const client = sock || conn;
  const text = m.text?.trim() || "";

  if (!text || !text.includes("|")) {
    return m.reply(
      `⚰️ *BUKU YASIN / FAKE WAFAT*\n\n` +
        `> Buat gambar mengenang wafatnya seseorang.\n\n` +
        `*Format:*\n` +
        `> \`${m.prefix}${m.command} <Nama>|<Tahun Lahir>|<Tahun Wafat>\`\n\n` +
        `*Contoh:*\n` +
        `> \`${m.prefix}${m.command} Hilman bin Fulan|1995|2026\`\n\n` +
        `💡 *Tips:* Reply foto orang yang ingin dimasukkan ke dalam bingkai!`
    );
  }

  const [nama, lahir, wafat] = text.split("|").map((s) => s.trim());

  if (!nama || !lahir || !wafat) {
    return m.reply(
      `⚠️ *Format salah!*\n\n` +
        `Contoh: \`${m.prefix}${m.command} Hilman bin Fulan|1995|2026\`\n(Reply foto)`
    );
  }

  if (m.react) m.react("🕒");

  let photoBuffer = null;
  const q = m.quoted || m;
  const mime = (q.msg || q).mimetype || "";

  if (/image/i.test(mime)) {
    try {
      photoBuffer = await q.download();
    } catch {
      photoBuffer = null;
    }
  }

  try {
    const buffer = await renderFakeWafat(nama, lahir, wafat, photoBuffer);

    await client.sendMessage(
      m.chat,
      {
        image: buffer,
        caption: `🕊️ *Mengenang Wafatnya: ${nama} (${lahir} - ${wafat})*`,
      },
      { quoted: m }
    );

    if (m.react) m.react("✅");
  } catch (e) {
    console.error("[fakewafat] Error:", e);
    if (m.react) m.react("❌");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler, renderFakeWafat };
export default handler;
