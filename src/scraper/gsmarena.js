import axios from "axios";
import * as cheerio from "cheerio";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function cleanText(text) {
  if (!text || typeof text !== "string") return "";
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Cari daftar HP berdasarkan nama / seri
 */
async function searchPhones(query) {
  if (!query || typeof query !== "string" || !query.trim()) return [];

  try {
    const res = await axios.get(
      `https://carisinyal.com/hp/?s=${encodeURIComponent(query.trim())}`,
      {
        headers: { "User-Agent": UA },
        timeout: 8000,
      },
    );

    const $ = cheerio.load(res.data);
    const results = [];
    const seenUrls = new Set();

    $("article a, .post-item a, a[href*='/hp/']").each((_, a) => {
      const href = $(a).attr("href") || "";
      const match = href.match(/\/hp\/([a-z0-9-]+)\/?$/i);

      if (
        match &&
        match[1] !== "hp" &&
        !href.includes("_pagination") &&
        !href.includes("?") &&
        !seenUrls.has(href)
      ) {
        seenUrls.add(href);
        let name = cleanText($(a).text());

        // Jika teks link generic, ambil nama dari slug URL
        if (
          !name ||
          name.toLowerCase() === "spesifikasi" ||
          name.toLowerCase().includes("hasil pencarian")
        ) {
          name = match[1]
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
        }

        results.push({
          id: match[1],
          name,
          url: href,
        });
      }
    });

    return results;
  } catch (err) {
    return [];
  }
}

/**
 * Ambil spesifikasi lengkap dan foto HP dari URL detail
 */
async function getPhoneDetail(urlOrId) {
  if (!urlOrId) return null;

  let url = urlOrId;
  if (!url.startsWith("http")) {
    url = `https://carisinyal.com/hp/${urlOrId}/`;
  }

  try {
    const res = await axios.get(url, {
      headers: { "User-Agent": UA },
      timeout: 9000,
    });

    const $ = cheerio.load(res.data);
    const title =
      cleanText($("h1").first().text()) || "Spesifikasi Smartphone";

    // Ambil gambar perangkat
    const image =
      $("img[src*='/wp-content/uploads/']")
        .filter((_, img) => {
          const src = $(img).attr("src") || "";
          return (
            !src.includes("banner") &&
            !src.includes("shopee") &&
            !src.includes("logo")
          );
        })
        .first()
        .attr("src") || null;

    const specsMap = {};
    const specsList = [];

    $(".box-baris").each((_, el) => {
      const children = $(el).children();
      if (children.length >= 2) {
        const k = cleanText($(children[0]).text());
        const v = cleanText($(children[1]).text());
        if (k && v && !specsMap[k]) {
          specsMap[k] = v;
          specsList.push({ name: k, value: v });
        }
      }
    });

    const get = (...keys) => {
      for (const k of keys) {
        if (specsMap[k]) return specsMap[k];
      }
      return "-";
    };

    return {
      status: true,
      title,
      image,
      url,
      release: get("Rilis", "Tahun Rilis"),
      network: get("Jaringan"),
      design: {
        dimensions: get("Dimensi"),
        weight: get("Berat"),
        resistance: get("Ketahanan", "Fitur Lainnya"),
        sim: get("SIM Card"),
        esim: get("eSIM"),
        colors: get("Warna"),
      },
      display: {
        type: get("Jenis", "Jenis Layar"),
        size: get("Ukuran", "Ukuran Layar"),
        refreshRate: get("Refresh Rate"),
        resolution: get("Resolusi"),
        ratio: get("Rasio"),
        density: get("Kerapatan"),
      },
      hardware: {
        chipset: get("Chipset"),
        cpu: get("CPU"),
        gpu: get("GPU"),
        os: get("OS (Saat Rilis)", "OS"),
      },
      memory: {
        ram: get("RAM"),
        ramType: get("Jenis RAM"),
        internal: get("Memori Internal"),
        storageType: get("Jenis Memori"),
        external: get("Memori Eksternal"),
      },
      cameraMain: {
        total: get("Jumlah Kamera"),
        config: get("Konfigurasi"),
        features: get("Fitur"),
        video: get("Resolusi Video"),
      },
      battery: {
        capacity: get("Kapasitas"),
        charging: get("Daya Pengisian"),
        wireless: get("Wireless Charging"),
        bypass: get("Bypass Charging"),
      },
      connectivity: {
        nfc: get("NFC"),
        wlan: get("WLAN"),
        bluetooth: get("Bluetooth"),
        usb: get("USB"),
        jack: get("Jack 3.5mm"),
        sensor: get("Sensor"),
      },
      rawSpecs: specsList,
    };
  } catch (err) {
    return null;
  }
}

export { searchPhones as search, getPhoneDetail as detail };
