// ============================================================
// KODEWILAYAH.JS — Pencarian Kode Wilayah Resmi Kemendagri RI
// Multi-level lookup: Provinsi, Kab/Kota, Kecamatan, & Desa
// ============================================================

const BASE = 'https://wilayah.id/api'

// In-memory cache agar hemat request dan instan
const cache = new Map()
const CACHE_TTL = 24 * 60 * 60 * 1000 // 24 jam

async function getCachedJson(url) {
    const now = Date.now()
    if (cache.has(url)) {
        const item = cache.get(url)
        if (now - item.time < CACHE_TTL) return item.data
    }

    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: AbortSignal.timeout(10000)
    })

    if (!res.ok) {
        if (res.status === 404) return []
        throw new Error(`HTTP ${res.status}`)
    }

    const json = await res.json()
    const list = Array.isArray(json) ? json : (json?.data || [])
    cache.set(url, { time: now, data: list })
    return list
}

// ── Helpers Data Wilayah Kemendagri ───────────────────────────
async function getProvinces() {
    return getCachedJson(`${BASE}/provinces.json`)
}

async function getRegencies(provCode) {
    return getCachedJson(`${BASE}/regencies/${provCode}.json`)
}

async function getDistricts(regCode) {
    return getCachedJson(`${BASE}/districts/${regCode}.json`)
}

async function getVillages(disCode) {
    return getCachedJson(`${BASE}/villages/${disCode}.json`)
}

// Ambil seluruh kabupaten/kota se-Indonesia
async function getAllRegencies() {
    const cacheKey = 'all_regencies_indonesia'
    if (cache.has(cacheKey)) {
        const item = cache.get(cacheKey)
        if (Date.now() - item.time < CACHE_TTL) return item.data
    }

    const provinces = await getProvinces()
    const allRegs = []
    await Promise.all(
        provinces.map(async (p) => {
            try {
                const regs = await getRegencies(p.code)
                for (const r of regs) {
                    allRegs.push({ ...r, province_name: p.name, province_code: p.code })
                }
            } catch { }
        })
    )

    cache.set(cacheKey, { time: Date.now(), data: allRegs })
    return allRegs
}

// ── Fuzzy & Normalization ─────────────────────────────────────
function norm(str = '') {
    return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\b(kabupaten|kab|kota|provinsi|prov|kecamatan|kec)\b\.?/gi, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
}

function titleCase(str = '') {
    return String(str || '')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase())
}

function matchItems(items, query) {
    const q = norm(query)
    if (!q) return []

    // 1. Exact match
    const exact = items.filter((x) => norm(x.name) === q)
    if (exact.length) return exact

    // 2. Starts with
    const starts = items.filter((x) => norm(x.name).startsWith(q))
    if (starts.length) return starts

    // 3. Includes
    const includes = items.filter((x) => norm(x.name).includes(q))
    if (includes.length) return includes

    // 4. Token match
    const tokens = q.split(' ').filter(Boolean)
    return items.filter((x) => {
        const nameNorm = norm(x.name)
        return tokens.every((t) => nameNorm.includes(t))
    })
}

// Cepat temukan induk kab/kota dari nama kecamatan/kelurahan
async function fastLocate(query) {
    try {
        const u = `https://kodepos.vercel.app/search/?q=${encodeURIComponent(query)}`
        const r = await fetch(u, { signal: AbortSignal.timeout(4000) }).then(res => res.json()).catch(() => null)
        if (r && Array.isArray(r.data) && r.data.length > 0) {
            return r.data[0]
        }
    } catch { }

    try {
        const u2 = `https://alamat.thecloudalert.com/api/cari/index/?keyword=${encodeURIComponent(query)}`
        const r2 = await fetch(u2, { signal: AbortSignal.timeout(4000) }).then(res => res.json()).catch(() => null)
        const list = r2?.result || r2?.data
        if (Array.isArray(list) && list.length > 0) {
            const first = list[0]
            return {
                district: first.kecamatan,
                regency: first.kabkota,
                province: first.provinsi,
                village: first.desakel
            }
        }
    } catch { }

    return null
}

const MAX_LIST = 35
const fmt = (x) => `• \`${x.code}\`  ${titleCase(x.name)}`
function more(total) {
    return total > MAX_LIST ? `\n_...dan ${total - MAX_LIST} lainnya_\n` : ''
}

// ── Plugin Config ─────────────────────────────────────────────
const pluginConfig = {
    name: 'kodewilayah',
    alias: ['kodewilayah', 'wilayah', 'cekwilayah', 'kemendagri'],
    category: 'tools',
    description: 'Cari kode wilayah resmi Kemendagri Indonesia (Provinsi, Kab/Kota, Kecamatan, Kelurahan/Desa)',
    usage: '.kodewilayah <nama wilayah> atau .kodewilayah <kab/kota>|<kecamatan>',
    example: '.kodewilayah brebes\n.kodewilayah pademangan\n.kodewilayah brebes|jatibarang',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true
}

// ── Handler Utama ─────────────────────────────────────────────
const handler = async (m, { text, sock }) => {
    const input = String(m.text || text || '').trim()

    if (!input) {
        return m.reply(
            `📍 *KODE WILAYAH KEMENDAGRI RI*\n\n` +
            `Gunakan command ini untuk mencari kode wilayah resmi Kemendagri.\n\n` +
            `*Format Pencarian:*\n` +
            `1. Cari Provinsi / Kab / Kecamatan:\n` +
            `   • \`.kodewilayah brebes\`\n` +
            `   • \`.kodewilayah pademangan\`\n` +
            `   • \`.kodewilayah jawa tengah\`\n\n` +
            `2. Cari Kelurahan / Desa dalam Kecamatan:\n` +
            `   • \`.kodewilayah brebes|jatibarang\`\n` +
            `   • \`.kodewilayah kota bogor|bogor barat\`\n\n` +
            `_Sumber: Standar Kode Wilayah Kemendagri_ 🇮🇩`
        )
    }

    try {
        const parts = input.split('|').map((s) => s.trim()).filter(Boolean)

        // ══════════════════════════════════════════════════════════
        // MODE 2: <kabupaten/kota> | <kecamatan> → Kelurahan/Desa
        // ══════════════════════════════════════════════════════════
        if (parts.length >= 2) {
            await m.reply('🔍 Mencari daftar kelurahan/desa...')

            const regencies = await getAllRegencies()
            const matchedRegs = matchItems(regencies, parts[0])

            if (!matchedRegs.length) {
                return m.reply(`❌ Kabupaten/kota *"${parts[0]}"* tidak ditemukan.`)
            }

            if (matchedRegs.length > 1) {
                const list = matchedRegs.slice(0, 8).map((r) => `• \`${r.code}\` ${r.name} (${r.province_name})`).join('\n')
                return m.reply(
                    `⚠️ Ditemukan beberapa kabupaten/kota bernama *"${parts[0]}"*, tulis lebih spesifik:\n\n${list}`
                )
            }

            const targetReg = matchedRegs[0]
            const districts = await getDistricts(targetReg.code)
            const matchedDis = matchItems(districts, parts[1])

            if (!matchedDis.length) {
                return m.reply(`❌ Kecamatan *"${parts[1]}"* tidak ditemukan di ${titleCase(targetReg.name)}.`)
            }

            const targetDis = matchedDis[0]
            const villages = await getVillages(targetDis.code)

            if (!villages.length) {
                return m.reply(`❌ Belum ada data kelurahan/desa untuk kecamatan *${titleCase(targetDis.name)}*.`)
            }

            let resText = `📍 *DAFTAR KELURAHAN / DESA*\n`
            resText += `Kecamatan : *${titleCase(targetDis.name)}* (\`${targetDis.code}\`)\n`
            resText += `Kab/Kota  : *${titleCase(targetReg.name)}* (\`${targetReg.code}\`)\n`
            resText += `Provinsi  : *${titleCase(targetReg.province_name || '')}*\n`
            resText += `─────────────────────────\n\n`
            resText += villages.slice(0, MAX_LIST).map(fmt).join('\n')
            resText += more(villages.length)
            resText += `\n─────────────────────────\n`
            resText += `_Total: ${villages.length} Desa/Kelurahan • Kemendagri RI_ 🇮🇩`

            return m.reply(resText)
        }

        // ══════════════════════════════════════════════════════════
        // MODE 1: Pencarian Bebas
        // ══════════════════════════════════════════════════════════
        await m.reply('🔍 Mencari data wilayah...')

        const [provinces, regencies] = await Promise.all([
            getProvinces(),
            getAllRegencies()
        ])

        const matchedProvs = matchItems(provinces, input).slice(0, 5)
        const matchedRegs = matchItems(regencies, input)

        // 1. Jika cocok dengan Kabupaten/Kota
        if (matchedRegs.length > 0) {
            let out = `📍 *HASIL PENCARIAN KODE WILAYAH*\n`
            out += `🔎 Kata Kunci: *${input}*\n`
            out += `─────────────────────────\n\n`

            if (matchedProvs.length) {
                out += `*🗺 PROVINSI:*\n`
                out += matchedProvs.map(fmt).join('\n') + '\n\n'
            }

            out += `*🏙 KABUPATEN / KOTA:*\n`
            out += matchedRegs.slice(0, MAX_LIST).map(fmt).join('\n')
            out += more(matchedRegs.length) + '\n'

            // Jika cuma 1 kabupaten/kota, tampilkan langsung kecamatannya
            if (matchedRegs.length === 1) {
                const foundDistricts = await getDistricts(matchedRegs[0].code).catch(() => [])
                if (foundDistricts.length) {
                    out += `\n*🏘 DAFTAR KECAMATAN (${matchedRegs[0].name}):*\n`
                    out += foundDistricts.slice(0, MAX_LIST).map(fmt).join('\n')
                    out += more(foundDistricts.length)
                    out += `\n_💡 Untuk lihat desa: \`.kodewilayah ${matchedRegs[0].name}|<nama kecamatan>\`_\n`
                }
            }

            out += `─────────────────────────\n`
            out += `_Sumber: Standar Resmi Kemendagri RI_ 🇮🇩`
            return m.reply(out)
        }

        // 2. Jika cocok dengan Provinsi
        if (matchedProvs.length > 0) {
            let out = `📍 *HASIL PENCARIAN KODE WILAYAH*\n`
            out += `🔎 Kata Kunci: *${input}*\n`
            out += `─────────────────────────\n\n`
            out += `*🗺 PROVINSI:*\n`
            out += matchedProvs.map(fmt).join('\n') + '\n\n'

            // Ambil kabupaten di provinsi tersebut jika hanya 1 provinsi
            if (matchedProvs.length === 1) {
                const provRegs = await getRegencies(matchedProvs[0].code).catch(() => [])
                if (provRegs.length) {
                    out += `*🏙 DAFTAR KABUPATEN/KOTA (${matchedProvs[0].name}):*\n`
                    out += provRegs.slice(0, MAX_LIST).map(fmt).join('\n')
                    out += more(provRegs.length) + '\n'
                }
            }

            out += `─────────────────────────\n`
            out += `_Sumber: Standar Resmi Kemendagri RI_ 🇮🇩`
            return m.reply(out)
        }

        // 3. Jika bukan Provinsi / Kab/Kota, cari tahu apakah ini Kecamatan atau Kelurahan via Fast Locator
        const locationHint = await fastLocate(input)

        if (locationHint && (locationHint.district || locationHint.regency)) {
            const regTargetName = locationHint.regency || ''
            const disTargetName = locationHint.district || input

            // Cari kabupaten terkait
            const regHit = matchItems(regencies, regTargetName)
            if (regHit.length) {
                const reg = regHit[0]
                const districts = await getDistricts(reg.code).catch(() => [])
                const disHit = matchItems(districts, disTargetName)

                if (disHit.length) {
                    const dis = disHit[0]
                    const villages = await getVillages(dis.code).catch(() => [])

                    let out = `📍 *KODE WILAYAH KEMENDAGRI*\n`
                    out += `─────────────────────────\n\n`
                    out += `🏘️ *Kecamatan* : *${titleCase(dis.name)}* (\`${dis.code}\`)\n`
                    out += `🏙️ *Kab/Kota*   : *${titleCase(reg.name)}* (\`${reg.code}\`)\n`
                    out += `🗺️ *Provinsi*   : *${titleCase(reg.province_name || '')}*\n\n`

                    if (villages.length) {
                        out += `*📋 Daftar Kelurahan/Desa (${villages.length}):*\n`
                        out += villages.slice(0, MAX_LIST).map(fmt).join('\n')
                        out += more(villages.length) + '\n'
                    }

                    out += `─────────────────────────\n`
                    out += `_Sumber: Standar Resmi Kemendagri RI_ 🇮🇩`
                    return m.reply(out)
                }
            }
        }

        return m.reply(
            `❌ Wilayah *"${input}"* tidak ditemukan di database Kemendagri.\n\n` +
            `Contoh format pencarian:\n` +
            `• \`.kodewilayah brebes\`\n` +
            `• \`.kodewilayah pademangan\`\n` +
            `• \`.kodewilayah brebes|jatibarang\``
        )

    } catch (err) {
        console.error('[KODEWILAYAH ERROR]:', err)
        return m.reply(`❌ Terjadi kesalahan saat mencari kode wilayah: ${err.message}`)
    }
}

export { pluginConfig as config, handler }
export default handler
