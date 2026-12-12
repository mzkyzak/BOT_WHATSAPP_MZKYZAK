import axios from "axios";
import { nikParser } from "nik-parser";

/**
 * Menghitung zodiak berdasarkan tanggal dan bulan lahir
 */
function getZodiac(day, month) {
  const dates = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22];
  const signs = [
    "Capricorn ♑",
    "Aquarius ♒",
    "Pisces ♓",
    "Aries ♈",
    "Taurus ♉",
    "Gemini ♊",
    "Cancer ♋",
    "Leo ♌",
    "Virgo ♍",
    "Libra ♎",
    "Scorpio ♏",
    "Sagittarius ♐",
  ];
  let idx = month - 1;
  if (day >= dates[idx]) idx = (idx + 1) % 12;
  return signs[idx];
}

// mencari data lewat database kjp
async function lookupPublicBansos(nik) {
  const client = axios.create({
    baseURL: "https://edu.jakarta.go.id/kjp-portal/api/api/v2.0.0",
    timeout: 3500,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Referer: "https://edu.jakarta.go.id/kjp-portal/cek-bansos",
    },
  });

  const activeTahapList = [
    "Tahap 1 Tahun 2026",
    "Tahap 2 Tahun 2026",
    "Tahap 2 Tahun 2025",
    "Tahap 1 Tahun 2025",
    "Tahap 2 Tahun 2024",
  ];

  // 1. Cek KJP (Kartu Jakarta Pintar)
  for (const tahap of activeTahapList) {
    try {
      const res = await client.get(`/kjp/penetapan-kjp-publik`, {
        params: { nik, tahap },
      });
      if (res.data?.status && res.data?.data?.nama) {
        return {
          found: true,
          program: "KJP (Kartu Jakarta Pintar)",
          nama: res.data.data.nama,
          sekolah: res.data.data.nama_sekolah || "-",
          status: res.data.data.keterangan || "Ditetapkan sebagai penerima",
          cabang: res.data.data.cabang || "-",
          tahap: res.data.data.tahap || tahap,
        };
      }
    } catch (_) { }
  }

  // 2. Cek BPMS (Bantuan Personal Pendidikan Masuk Sekolah)
  for (const tahap of activeTahapList) {
    try {
      const res = await client.get(`/kjp/penetapan-bpms-publik`, {
        params: { nik, tahap },
      });
      if (res.data?.status && res.data?.data?.nama) {
        return {
          found: true,
          program: "BPMS (Bantuan Biaya Masuk Sekolah)",
          nama: res.data.data.nama,
          sekolah: res.data.data.nama_sekolah || "-",
          status: res.data.data.keterangan || "Ditetapkan sebagai penerima",
          cabang: res.data.data.cabang || "-",
          tahap: res.data.data.tahap || tahap,
        };
      }
    } catch (_) { }
  }

  // 3. Cek KJMU (Kartu Jakarta Mahasiswa Unggul)
  for (const tahap of activeTahapList) {
    try {
      const res = await client.get(`/kjp/penetapan-kjmu-publik`, {
        params: { nik, tahap },
      });
      if (res.data?.status && res.data?.data?.nama) {
        return {
          found: true,
          program: "KJMU (Kartu Jakarta Mahasiswa Unggul)",
          nama: res.data.data.nama,
          sekolah:
            res.data.data.nama_sekolah || res.data.data.nama_ptn || "-",
          status: res.data.data.keterangan || "Ditetapkan sebagai penerima",
          cabang: res.data.data.cabang || "-",
          tahap: res.data.data.tahap || tahap,
        };
      }
    } catch (_) { }
  }

  return { found: false };
}

/**
 * Parse NIK lengkap dengan wilayah, tanggal lahir, zodiak, usia, dan pencarian nama publik
 */
async function parseNIK(rawNik) {
  const nik = String(rawNik || "").replace(/\D/g, "");

  if (!nik || nik.length !== 16) {
    return {
      status: false,
      error: "NIK harus berjumlah tepat 16 digit angka.",
    };
  }

  // Parse wilayah & struktur dengan nik-parser (offline database)
  let parsed;
  try {
    parsed = nikParser(nik);
  } catch (err) {
    return {
      status: false,
      error: "Gagal memproses struktur NIK: " + err.message,
    };
  }

  if (!parsed || !parsed.isValid()) {
    return {
      status: false,
      error:
        "Kombinasi digit NIK tidak valid berdasarkan standar Kemendagri.",
    };
  }

  // Hitung tanggal lahir & usia secara akurat
  const rawDD = parseInt(nik.slice(6, 8), 10);
  const rawMM = parseInt(nik.slice(8, 10), 10);
  const rawYY = parseInt(nik.slice(10, 12), 10);

  const isFemale = rawDD > 40;
  const birthDay = isFemale ? rawDD - 40 : rawDD;
  const birthMonth = rawMM;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentYY = currentYear % 100;

  // Jika tahun <= 2 digit tahun ini (misal 09 <= 26), default 2000-an
  let birthYear = rawYY <= currentYY ? 2000 + rawYY : 1900 + rawYY;

  const birthDateObj = new Date(birthYear, birthMonth - 1, birthDay);
  let age = currentYear - birthYear;
  const monthDiff = now.getMonth() - (birthMonth - 1);
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDay)) {
    age--;
  }

  const monthsID = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const daysID = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];

  const dayName = daysID[birthDateObj.getDay()] || "-";
  const formattedBirth = `${dayName}, ${birthDay} ${monthsID[birthMonth - 1] || ""} ${birthYear}`;

  // Cek pencarian nama publik secara async
  const bansosData = await lookupPublicBansos(nik).catch(() => ({
    found: false,
  }));

  return {
    status: true,
    nik,
    gender: isFemale ? "Wanita ♀️" : "Pria ♂️",
    birthDate: formattedBirth,
    birthDay,
    birthMonth,
    birthYear,
    age: `${Math.max(0, age)} Tahun`,
    zodiac: getZodiac(birthDay, birthMonth),
    provinceId: parsed.provinceId(),
    province: parsed.province(),
    kabupatenKotaId: parsed.kabupatenKotaId(),
    kabupatenKota: parsed.kabupatenKota(),
    kecamatanId: parsed.kecamatanId(),
    kecamatan: parsed.kecamatan(),
    kodepos: parsed.kodepos(),
    uniqcode: parsed.uniqcode(),
    bansos: bansosData.found ? bansosData : null,
  };
}

export { parseNIK };

