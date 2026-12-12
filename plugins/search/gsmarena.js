import { search, detail } from "../../src/scraper/gsmarena.js";

const pluginConfig = {
  name: "gsmarena",
  alias: ["gsm", "phonespec", "cekspek"],
  category: "search",
  description: "Cari spesifikasi lengkap smartphone dan HP terbaru",
  usage: ".gsmarena <nama hp>",
  example: ".gsmarena infinix hot 50",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

function formatSpecs(data) {
  let txt = `📱 *SPESIFIKASI ${data.title.toUpperCase()}*\n\n`;

  if (data.release !== "-") txt += `🗓️ *Rilis:* ${data.release}\n`;
  if (data.network !== "-") txt += `📶 *Jaringan:* ${data.network}\n`;
  txt += `\n`;

  // Layar
  txt += `🖥️ *LAYAR*\n`;
  if (data.display.type !== "-") txt += `├ 📺 *Jenis:* ${data.display.type}\n`;
  if (data.display.size !== "-") txt += `├ 📏 *Ukuran:* ${data.display.size}\n`;
  if (data.display.refreshRate !== "-")
    txt += `├ ⚡ *Refresh Rate:* ${data.display.refreshRate}\n`;
  if (data.display.resolution !== "-")
    txt += `└ 📐 *Resolusi:* ${data.display.resolution}\n\n`;

  // Hardware / Dapur Pacu
  txt += `⚙️ *DAPUR PACU & PERFORMA*\n`;
  if (data.hardware.chipset !== "-")
    txt += `├ 🧠 *Chipset:* ${data.hardware.chipset}\n`;
  if (data.hardware.cpu !== "-") txt += `├ ⚙️ *CPU:* ${data.hardware.cpu}\n`;
  if (data.hardware.gpu !== "-") txt += `├ 🎮 *GPU:* ${data.hardware.gpu}\n`;
  if (data.hardware.os !== "-") txt += `└ 🤖 *OS:* ${data.hardware.os}\n\n`;

  // Memori
  txt += `💾 *MEMORI & PENYIMPANAN*\n`;
  if (data.memory.ram !== "-") txt += `├ 🚀 *RAM:* ${data.memory.ram}\n`;
  if (data.memory.internal !== "-")
    txt += `├ 🗄️ *Internal:* ${data.memory.internal}\n`;
  if (data.memory.external !== "-")
    txt += `└ 🗃️ *Eksternal:* ${data.memory.external}\n\n`;

  // Kamera Utama
  txt += `📸 *KAMERA BELAKANG*\n`;
  if (data.cameraMain.config !== "-")
    txt += `├ 📷 *Sensor:* ${data.cameraMain.config}\n`;
  if (data.cameraMain.video !== "-")
    txt += `└ 🎥 *Video:* ${data.cameraMain.video}\n\n`;

  // Baterai
  txt += `🔋 *BATERAI & DAYA*\n`;
  if (data.battery.capacity !== "-")
    txt += `├ ⚡ *Kapasitas:* ${data.battery.capacity}\n`;
  if (data.battery.charging !== "-")
    txt += `├ 🔌 *Pengisian Daya:* ${data.battery.charging}\n`;
  if (data.battery.bypass !== "-")
    txt += `└ 🛡️ *Bypass Charging:* ${data.battery.bypass}\n\n`;

  // Fitur & Bodi
  txt += `📡 *KONEKTIVITAS & BODI*\n`;
  if (data.connectivity.nfc !== "-")
    txt += `├ 💳 *NFC:* ${data.connectivity.nfc}\n`;
  if (data.design.dimensions !== "-")
    txt += `├ 📏 *Dimensi:* ${data.design.dimensions}\n`;
  if (data.design.weight !== "-")
    txt += `├ ⚖️ *Berat:* ${data.design.weight}\n`;
  if (data.design.colors !== "-")
    txt += `├ 🎨 *Warna:* ${data.design.colors}\n`;
  if (data.connectivity.sensor !== "-")
    txt += `└ 🔒 *Sensor:* ${data.connectivity.sensor}\n`;

  return txt.trim();
}

async function handler(m, { sock }) {
  const query = (m.text || m.args?.join(" ") || "").trim();

  if (!query) {
    m.react("❌");
    return m.reply(
      `📱 *PENCARIAN SPESIFIKASI SMARTPHONE*\n\n` +
        `Cari spesifikasi lengkap smartphone Android dan iOS terbaru.\n\n` +
        `*PENGGUNAAN:*\n` +
        `> *${m.prefix}gsmarena <nama hp>*\n\n` +
        `*CONTOH:*\n` +
        `> *${m.prefix}gsmarena infinix hot 50*\n` +
        `> *${m.prefix}gsmarena samsung s24 ultra*\n` +
        `> *${m.prefix}gsmarena iphone 16 pro*`,
    );
  }

  m.react("🕕");

  try {
    const results = await search(query);

    if (!results || results.length === 0) {
      m.react("❌");
      return m.reply(
        `❌ *Smartphone Tidak Ditemukan*\n\n` +
          `Tidak ada data untuk pencarian: *${query}*\n` +
          `💡 _Coba masukkan nama merk dan seri lebih spesifik (contoh: Infinix Hot 50, Redmi Note 13)._`,
      );
    }

    // Cek apakah ada kecocokan persis atau hanya 1 hasil
    const exactMatch = results.find(
      (r) =>
        r.name.toLowerCase() === query.toLowerCase() ||
        r.id.toLowerCase() === query.toLowerCase().replace(/\s+/g, "-"),
    );

    const targetDevice = results.length === 1 ? results[0] : exactMatch || null;

    if (targetDevice) {
      const device = await detail(targetDevice.url);
      if (!device) {
        m.react("❌");
        return m.reply(`❌ Gagal mengambil detail untuk *${targetDevice.name}*.`);
      }

      m.react("✅");
      const caption = formatSpecs(device);

      if (device.image && sock?.sendMessage) {
        return sock.sendMessage(
          m.chat,
          { image: { url: device.image }, caption },
          { quoted: m },
        );
      } else {
        return m.reply(caption);
      }
    }

    // Jika ada beberapa model yang cocok, tampilkan daftar pilihan
    m.react("✅");
    let txt = `📱 *HASIL PENCARIAN SMARTPHONE*\n`;
    txt += `🔎 Pencarian: *${query}*\n\n`;

    results.slice(0, 8).forEach((d, i) => {
      txt += `*${i + 1}.* 📱 *${d.name}*\n`;
      txt += `   └ 🔗 \`${m.prefix}gsmarena ${d.name}\`\n\n`;
    });

    txt += `💡 _Ketik salah satu perintah di atas untuk melihat spesifikasi lengkap beserta foto._`;
    return m.reply(txt.trim());
  } catch (error) {
    console.error("[GSMArena Plugin Error]:", error);
    m.react("☢");
    m.reply("❌ Terjadi kesalahan saat mencari spesifikasi HP. Coba lagi nanti.");
  }
}

export { pluginConfig as config, handler };
