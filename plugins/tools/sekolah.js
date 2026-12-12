// ============================================================
// SEKOLAH.JS — Pencarian Sekolah Resmi Seluruh Indonesia
// Sumber Data: Kemendikdasmen RI (Kementerian Pendidikan Dasar & Menengah)
// ============================================================

const API_URL = 'https://sekolah.data.kemendikdasmen.go.id/v1/sekolah-service/sekolah/cari-sekolah'

const pluginConfig = {
    name: 'sekolah',
    alias: ['sekolah', 'carisekolah', 'npsn', 'kemendikdasmen', 'sekolahkita', 'sekolahid'],
    category: 'tools',
    description: 'Cari data sekolah resmi se-Indonesia (NPSN, Jenjang, Akreditasi, Alamat) via Kemendikdasmen RI',
    usage: '.sekolah <nama sekolah/NPSN> atau .sekolah <nama>|<kab/kota>|<jenjang>',
    example: '.sekolah SMAN 1 Brebes\n.sekolah 20326488\n.sekolah telkom|bandung|SMK',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 4,
    energi: 1,
    isEnabled: true
}

function titleCase(str = '') {
    return String(str || '')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase())
}

/**
 * Format nama kabupaten/kota untuk API Kemendikdasmen
 * Contoh: "brebes" -> "Kab. Brebes", "bandung" -> "Kota Bandung" atau "Kab. Bandung"
 */
function formatKabKota(kab) {
    if (!kab) return ''
    const clean = kab.trim()
    if (/^(kab|kota)\.?\s+/i.test(clean)) {
        if (/^kab\.?\s+/i.test(clean)) {
            return 'Kab. ' + titleCase(clean.replace(/^kab\.?\s+/i, ''))
        }
        if (/^kota\s+/i.test(clean)) {
            return 'Kota ' + titleCase(clean.replace(/^kota\s+/i, ''))
        }
    }
    // Default prefix Kab. (atau coba Kota jika daerah perkotaan populer)
    const kotaBesar = ['jakarta', 'bandung', 'surabaya', 'semarang', 'medan', 'makassar', 'palembang', 'bekasi', 'depok', 'tangerang', 'bogor']
    const lower = clean.toLowerCase()
    if (kotaBesar.some(k => lower.includes(k))) {
        return 'Kota ' + titleCase(clean)
    }
    return 'Kab. ' + titleCase(clean)
}

/**
 * Cerdas memisahkan keyword, kabupaten/kota, jenjang, dan status
 */
function parseSmartInput(rawText) {
    const parts = rawText.split('|').map((v) => v.trim()).filter(Boolean)

    let keyword = parts[0] || ''
    let kabupatenKota = ''
    let bentukPendidikan = ''
    let statusSekolah = ''
    let limit = 10

    // Mode pemisah pipa: .sekolah nama|kabupaten|jenjang|status
    if (parts.length >= 2) {
        if (/^\d+$/.test(parts[1])) {
            limit = Math.min(Math.max(parseInt(parts[1], 10), 1), 30)
            kabupatenKota = formatKabKota(parts[2] || '')
            bentukPendidikan = (parts[3] || '').toUpperCase()
            statusSekolah = (parts[4] || '').toUpperCase()
        } else {
            kabupatenKota = formatKabKota(parts[1] || '')
            bentukPendidikan = (parts[2] || '').toUpperCase()
            statusSekolah = (parts[3] || '').toUpperCase()
        }
        return { keyword, limit, kabupatenKota, bentukPendidikan, statusSekolah }
    }

    // Mode single text tanpa pipa: .sekolah SMAN 1 Brebes
    // 1. Cek jika input angka 8 digit -> NPSN murni
    if (/^\d{8}$/.test(keyword)) {
        return { keyword, limit: 5, kabupatenKota: '', bentukPendidikan: '', statusSekolah: '' }
    }

    // 2. Deteksi singkatan jenjang dan status
    let kw = keyword
    if (/\bSMAN\b/i.test(kw)) {
        bentukPendidikan = 'SMA'
        statusSekolah = 'NEGERI'
        kw = kw.replace(/\bSMAN\b/gi, 'SMA NEGERI')
    } else if (/\bSMKN\b/i.test(kw)) {
        bentukPendidikan = 'SMK'
        statusSekolah = 'NEGERI'
        kw = kw.replace(/\bSMKN\b/gi, 'SMK NEGERI')
    } else if (/\bSMPN\b/i.test(kw)) {
        bentukPendidikan = 'SMP'
        statusSekolah = 'NEGERI'
        kw = kw.replace(/\bSMPN\b/gi, 'SMP NEGERI')
    } else if (/\bSDN\b/i.test(kw)) {
        bentukPendidikan = 'SD'
        statusSekolah = 'NEGERI'
        kw = kw.replace(/\bSDN\b/gi, 'SD NEGERI')
    }

    // 3. Deteksi kata terakhir sebagai nama kota/kabupaten
    // Contoh: "SMA NEGERI 1 Brebes" -> keyword: "SMA NEGERI 1", kab: "Kab. Brebes"
    const words = kw.split(/\s+/)
    if (words.length >= 3) {
        const lastWord = words[words.length - 1]
        // Jika kata terakhir bukan angka dan bukan kata umum
        if (!/^\d+$/.test(lastWord) && lastWord.length >= 4) {
            kabupatenKota = formatKabKota(lastWord)
            // Simpan kemungkinan pencarian spesifik
            kw = words.slice(0, -1).join(' ')
        }
    }

    return { keyword: kw || keyword, limit, kabupatenKota, bentukPendidikan, statusSekolah, originalKeyword: keyword }
}

/**
 * Request pencarian ke API Kemendikdasmen
 */
async function fetchSekolah(payload) {
    const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/plain, */*',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Referer': `https://sekolah.data.kemendikdasmen.go.id/sekolah`
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000)
    })

    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    return json
}

async function cariSekolah(opts) {
    // 1. Coba pencarian dengan parameter terstruktur
    const payload1 = {
        page: 0,
        size: opts.limit || 10,
        keyword: opts.keyword,
        kabupaten_kota: opts.kabupatenKota || '',
        bentuk_pendidikan: opts.bentukPendidikan || '',
        status_sekolah: opts.statusSekolah || ''
    }

    let json = await fetchSekolah(payload1).catch(() => null)

    // 2. Jika dengan kabupaten kosong, coba tanpa filter kabupaten
    if ((!json || !json.data || !json.data.length) && opts.kabupatenKota) {
        const payload2 = {
            page: 0,
            size: opts.limit || 10,
            keyword: opts.originalKeyword || opts.keyword,
            kabupaten_kota: '',
            bentuk_pendidikan: opts.bentukPendidikan || '',
            status_sekolah: ''
        }
        json = await fetchSekolah(payload2).catch(() => null)
    }

    // 3. Jika masih kosong, coba keyword asli
    if ((!json || !json.data || !json.data.length) && opts.originalKeyword && opts.originalKeyword !== opts.keyword) {
        const payload3 = {
            page: 0,
            size: opts.limit || 10,
            keyword: opts.originalKeyword,
            kabupaten_kota: '',
            bentuk_pendidikan: '',
            status_sekolah: ''
        }
        json = await fetchSekolah(payload3).catch(() => null)
    }

    const items = Array.isArray(json?.data) ? json.data : []

    return {
        total: json?.total || items.length,
        count: items.length,
        sekolah: items.map((s) => ({
            nama: s.nama || '-',
            npsn: s.npsn || '-',
            bentuk_pendidikan: s.bentuk_pendidikan || '-',
            status_sekolah: (s.status_sekolah || '-').toUpperCase(),
            akreditasi: s.akreditasi || '-',
            alamat: s.alamat_jalan || '-',
            dusun: s.nama_dusun || '',
            kecamatan: s.kecamatan || '-',
            kabupaten: s.kabupaten || '-',
            provinsi: s.provinsi || '-',
            kode_pos: s.kode_pos || '-',
            foto: s.path_file || null
        }))
    }
}

/**
 * Format pesan hasil pencarian sekolah
 */
function formatHasilSekolah(data, keyword) {
    if (!data.sekolah.length) {
        return (
            `🏫 *PENCARIAN DATA SEKOLAH*\n` +
            `🔎 Kata Kunci: *${keyword}*\n` +
            `─────────────────────────\n\n` +
            `❌ Data sekolah tidak ditemukan.\n\n` +
            `*Tips Pencarian:*\n` +
            `• Cari dengan NPSN: \`.sekolah 20326488\`\n` +
            `• Cari dengan filter: \`.sekolah SMAN 1|Brebes\`\n` +
            `• Cari nama umum: \`.sekolah telkom bandung\``
        )
    }

    let msg = `🏫 *DATA SEKOLAH INDONESIA*\n`
    msg += `🔎 Kata Kunci: *${keyword}*\n`
    msg += `📊 Ditemukan: *${data.total}* sekolah (Menampilkan ${data.count})\n`
    msg += `─────────────────────────\n\n`

    data.sekolah.forEach((s, i) => {
        const badgeStatus = s.status_sekolah === 'NEGERI' ? '🏛️ NEGERI' : '🏢 SWASTA'
        msg += `*${i + 1}. ${s.nama.toUpperCase()}*\n`
        msg += `   Status     : *${badgeStatus}*\n`
        msg += `   🆔 NPSN    : \`${s.npsn}\`\n`
        msg += `   🎓 Jenjang : ${s.bentuk_pendidikan}\n`
        msg += `   🎖️ Akred.  : ${s.akreditasi}\n`
        msg += `   📍 Kec.    : ${s.kecamatan}\n`
        msg += `   🏙️ Kab/Kota : ${s.kabupaten}\n`
        msg += `   🗺️ Prov.   : ${s.provinsi}\n`
        if (s.alamat && s.alamat !== '-') msg += `   🏠 Alamat  : ${s.alamat}\n`
        if (s.kode_pos && s.kode_pos !== '-') msg += `   📮 Kode Pos: ${s.kode_pos}\n`
        msg += `\n`
    })

    msg += `─────────────────────────\n`
    msg += `_Sumber: Kemendikdasmen RI (Data Pokok Pendidikan)_ 🇮🇩`

    return msg
}

// ── Handler Utama ─────────────────────────────────────────────
const handler = async (m, { text, sock }) => {
    const raw = String(m.text || text || '').trim()

    if (!raw) {
        return m.reply(
            `🏫 *PENCARIAN SEKOLAH SE-INDONESIA*\n\n` +
            `Cari informasi sekolah resmi dari database Kemendikdasmen RI.\n\n` +
            `*Cara Pakai:*\n` +
            `• \`.sekolah <nama sekolah/NPSN>\`\n` +
            `• \`.sekolah <nama>|<kab/kota>\`\n` +
            `• \`.sekolah <nama>|<kab/kota>|<jenjang>\`\n\n` +
            `*Contoh:*\n` +
            `• \`.sekolah SMAN 1 Brebes\`\n` +
            `• \`.sekolah 20326488\`\n` +
            `• \`.sekolah SMAN 1|Brebes\`\n` +
            `• \`.sekolah telkom|bandung|SMK\`\n` +
            `• \`.sekolah bina bangsa|surabaya|SMA|Swasta\`\n\n` +
            `_Mencakup jenjang SD, SMP, SMA, SMK se-Indonesia_ 🇮🇩`
        )
    }

    try {
        const opts = parseSmartInput(raw)

        if (!opts.keyword) {
            return m.reply('❌ Masukkan nama sekolah atau nomor NPSN yang valid.')
        }

        await m.reply('🔍 Sedang mencari data sekolah ke server Kemendikdasmen...')

        const data = await cariSekolah(opts)

        return m.reply(formatHasilSekolah(data, raw))

    } catch (err) {
        console.error('[SEKOLAH ERROR]:', err)
        return m.reply(
            `❌ Gagal mengambil data sekolah.\n` +
            `Detail: ${err.message}\n\n` +
            `_Silakan coba beberapa saat lagi._`
        )
    }
}

export { pluginConfig as config, handler }
export default handler
