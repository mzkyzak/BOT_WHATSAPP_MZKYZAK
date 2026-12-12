// ============================================================
// JARAK.JS — Estimasi Jarak & Rute Antar Kota
// Format: Standar Bot MZKYZAK
// ============================================================

const pluginConfig = {
    name: 'jarak',
    alias: ['jarak', 'distance', 'rute', 'jarakkota', 'cekjarak'],
    category: 'tools',
    description: 'Menghitung estimasi jarak dan waktu tempuh perjalanan antar kota',
    usage: '.jarak <kota asal> | <kota tujuan>',
    example: '.jarak Jakarta | Bandung\n.jarak Surabaya | Yogyakarta',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 4,
    energi: 1,
    isEnabled: true
}

// Haversine Formula untuk hitung jarak 2 koordinat bumi
function hitungJarakKm(lat1, lon1, lat2, lon2) {
    const R = 6371 // Radius bumi dalam KM
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return Math.round(R * c)
}

async function getCoordinates(city) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`
    const res = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) BOT_MZKYZAK/1.0',
            'Accept-Language': 'id,en;q=0.9'
        },
        signal: AbortSignal.timeout(10000)
    })

    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!Array.isArray(data) || !data.length) return null

    return {
        name: data[0].display_name.split(',')[0],
        fullName: data[0].display_name,
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon)
    }
}

const handler = async (m, { text, sock }) => {
    const raw = String(m.text || text || '').trim()

    if (!raw || !raw.includes('|')) {
        return m.reply(
            `📍 *ESTIMASI JARAK & RUTE KOTA*\n\n` +
            `Gunakan pemisah tanda pipa (\`|\`) antara kota asal dan kota tujuan.\n\n` +
            `*Format Penggunaan:*\n` +
            `• \`.jarak <kota asal> | <kota tujuan>\`\n\n` +
            `*Contoh:*\n` +
            `• \`.jarak Jakarta | Bandung\`\n` +
            `• \`.jarak Surabaya | Yogyakarta\`\n` +
            `• \`.jarak Medan | Padang\``
        )
    }

    const [from, to] = raw.split('|').map((s) => s.trim())
    if (!from || !to) {
        return m.reply('❌ Masukkan nama kota asal dan tujuan dengan benar!\nContoh: `.jarak Jakarta | Bandung`')
    }

    try {
        await m.reply(`⏳ Menghitung estimasi jarak dari *${from}* ke *${to}*...`)

        const [loc1, loc2] = await Promise.all([
            getCoordinates(from),
            getCoordinates(to)
        ])

        if (!loc1 && !loc2) {
            return m.reply(`❌ Kota *"${from}"* dan *"${to}"* tidak ditemukan di peta.`)
        }
        if (!loc1) {
            return m.reply(`❌ Kota asal *"${from}"* tidak ditemukan di peta.`)
        }
        if (!loc2) {
            return m.reply(`❌ Kota tujuan *"${to}"* tidak ditemukan di peta.`)
        }

        const distance = hitungJarakKm(loc1.lat, loc1.lon, loc2.lat, loc2.lon)

        // Estimasi waktu tempuh rata-rata perjalanan darat
        const mobilJam = (distance / 60).toFixed(1)
        const motorJam = (distance / 50).toFixed(1)

        const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}`

        let out = `╭───「 📍 ESTIMASI JARAK 」───\n`
        out += `│ 🚩 *Asal*     : ${loc1.name}\n`
        out += `│ 🏁 *Tujuan*   : ${loc2.name}\n`
        out += `│ 📏 *Jarak*    : ± ${distance.toLocaleString('id-ID')} km (garis lurus)\n`
        out += `│ 🚗 *Mobil*    : ± ${mobilJam} jam (kecepatan rata-rata 60 km/h)\n`
        out += `│ 🏍️ *Motor*    : ± ${motorJam} jam (kecepatan rata-rata 50 km/h)\n`
        out += `╰─────────────────────────\n\n`
        out += `🗺️ *Rute Google Maps:*\n${mapsUrl}\n\n`
        out += `_Tetap berhati-hati di jalan dan utamakan keselamatan!_ 🚀`

        return m.reply(out)

    } catch (err) {
        console.error('[JARAK ERROR]:', err)
        return m.reply(`❌ Gagal menghitung jarak: ${err.message}`)
    }
}

export { pluginConfig as config, handler }
export default handler
