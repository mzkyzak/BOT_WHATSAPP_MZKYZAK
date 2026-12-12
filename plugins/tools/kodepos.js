// ============================================================
// KODEPOS.JS — Pencarian Kode Pos Seluruh Indonesia
// Multi-source: kodepos.vercel.app + thecloudalert.com fallback
// ============================================================

const pluginConfig = {
    name: 'kodepos',
    alias: ['kodepos', 'pos', 'cekpos', 'postalcode', 'zipcode'],
    category: 'tools',
    description: 'Cari kode pos kelurahan, desa, kecamatan, atau kabupaten/kota di seluruh Indonesia',
    usage: '.kodepos <nama kelurahan/kecamatan/kota>',
    example: '.kodepos pademangan\n.kodepos tengki\n.kodepos petamburan\n.kodepos brebes',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true
}

// ── Search Primary: kodepos.vercel.app ─────────────────────────
async function searchVercel(query) {
    const url = `https://kodepos.vercel.app/search/?q=${encodeURIComponent(query)}`
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: AbortSignal.timeout(8000)
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    if (!json || !Array.isArray(json.data)) return []

    return json.data.map(item => ({
        code: String(item.code || ''),
        village: item.village || '',
        district: item.district || '',
        regency: item.regency || '',
        province: item.province || ''
    }))
}

// ── Search Fallback: alamat.thecloudalert.com ─────────────────
async function searchCloudAlert(query) {
    const url = `https://alamat.thecloudalert.com/api/cari/index/?keyword=${encodeURIComponent(query)}`
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: AbortSignal.timeout(8000)
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const list = json?.result || json?.data || []
    if (!Array.isArray(list)) return []

    return list.map(item => ({
        code: String(item.kodepos || item.code || ''),
        village: item.desakel || item.village || '',
        district: item.kecamatan || item.district || '',
        regency: item.kabkota || item.regency || '',
        province: item.provinsi || item.province || ''
    }))
}

// ── Unified Search ─────────────────────────────────────────────
async function searchKodePos(query) {
    let results = []

    try {
        results = await searchVercel(query)
    } catch {
        results = []
    }

    if (!results.length) {
        try {
            results = await searchCloudAlert(query)
        } catch {
            results = []
        }
    }

    // Deduplikasi berdasarkan code + village + district
    const seen = new Set()
    const unique = []
    for (const r of results) {
        const key = `${r.code}-${r.village.toLowerCase()}-${r.district.toLowerCase()}`
        if (!seen.has(key) && r.code) {
            seen.add(key)
            unique.push(r)
        }
    }

    return unique
}

// ── Handler ───────────────────────────────────────────────────
const handler = async (m, { text, sock }) => {
    const q = String(m.text || text || '').trim()

    if (!q) {
        return m.reply(
            `📮 *PENCARIAN KODE POS INDONESIA*\n\n` +
            `Ketik nama kelurahan, desa, kecamatan, atau kabupaten/kota yang ingin dicari.\n\n` +
            `*Contoh:* \n` +
            `• \`.kodepos pademangan\`\n` +
            `• \`.kodepos petamburan\`\n` +
            `• \`.kodepos senen\`\n` +
            `• \`.kodepos gambir\`\n` +
            `• \`.kodepos tengki\`\n` +
            `• \`.kodepos brebes\`\n\n` +
            `_Mencakup seluruh wilayah Indonesia 🇮🇩_`
        )
    }

    try {
        await m.reply('🔍 Sedang mencari kode pos...')
        const results = await searchKodePos(q)

        if (!results.length) {
            return m.reply(
                `❌ Kode pos untuk *"${q}"* tidak ditemukan.\n\n` +
                `Tips: Coba gunakan nama desa/kelurahan atau kecamatan saja.\n` +
                `Contoh: \`.kodepos pademangan\` atau \`.kodepos gambir\``
            )
        }

        const MAX = 15
        const displayed = results.slice(0, MAX)

        let msg = `📮 *HASIL PENCARIAN KODE POS*\n`
        msg += `🔎 Kata Kunci: *${q}* (Ditemukan: ${results.length})\n`
        msg += `─────────────────────────\n\n`

        displayed.forEach((item, i) => {
            msg += `*${i + 1}. ${item.village ? item.village.toUpperCase() : 'WILAYAH'}*\n`
            msg += `   📮 *Kode Pos*   : \`${item.code}\`\n`
            if (item.district) msg += `   📍 *Kecamatan*  : ${item.district}\n`
            if (item.regency) msg += `   🏙️ *Kab/Kota*   : ${item.regency}\n`
            if (item.province) msg += `   🗺️ *Provinsi*   : ${item.province}\n\n`
        })

        if (results.length > MAX) {
            msg += `─────────────────────────\n`
            msg += `_...dan ${results.length - MAX} wilayah lainnya._\n`
            msg += `_Ketik lebih spesifik jika belum menemukan yang dicari._\n`
        } else {
            msg += `─────────────────────────\n`
        }

        msg += `_Sumber: Data Kode Pos Indonesia_ 🇮🇩`

        return m.reply(msg)

    } catch (err) {
        console.error('[KODEPOS ERROR]:', err)
        return m.reply(`❌ Terjadi kesalahan saat mencari kode pos: ${err.message}`)
    }
}

export { pluginConfig as config, handler }
export default handler
