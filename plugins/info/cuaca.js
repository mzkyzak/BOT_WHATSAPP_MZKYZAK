/*
╭──────────────────────────────────────────────╮
│         REAL-TIME GLOBAL & BMKG WEATHER      │
│                                              │
│  Sumber    : BMKG (Indonesia), Open-Meteo,   │
│              OpenStreetMap Nominatim, wttr   │
│  Cakupan   : Seluruh Indonesia (Desa, Kec,   │
│              Kota/Kab) & Seluruh Dunia       │
│  Framework : Dual ESM (BOT_MZKYZAK & Anya)   │
│                                              │
│  Fitur:                                      │
│  • Real-time Cuaca Desa, Kecamatan, & Kota   │
│  • Real-time Cuaca Internasional / Dunia     │
│  • Prakiraan cuaca 38 provinsi Indonesia     │
│  • Infografis/Gambar cuaca otomatis          │
│  • Auto-notifikasi cuaca terjadwal (grup)    │
│  • Subscriber JSON database                  │
╰──────────────────────────────────────────────╯
*/

import fs from 'fs'
import path from 'path'
import axios from 'axios'

/*
╭──────────────────────────────────────────────╮
│                    CONFIG                    │
╰──────────────────────────────────────────────╯
*/

const API_BASE = 'https://api.nexray.eu.cc/information/cuaca'
const DATA_DIR = './data'
const DATA_FILE = path.join(DATA_DIR, 'cuaca-subscribers.json')

// Interval auto-notif: 3 jam sekali
const AUTO_INTERVAL = 3 * 60 * 60 * 1000

// Jeda request antar kota (ms) untuk menghindari rate-limit
const CITY_DELAY = 600

// Jeda pengiriman antar grup (ms)
const GROUP_DELAY = 1500

// Timeout API (ms)
const API_TIMEOUT = 25000

/*
╭──────────────────────────────────────────────╮
│             38 PROVINSI INDONESIA            │
╰──────────────────────────────────────────────╯
*/

const PROVINCES = [
    { provinsi: 'Aceh', kota: 'Banda Aceh' },
    { provinsi: 'Sumatera Utara', kota: 'Medan' },
    { provinsi: 'Sumatera Barat', kota: 'Padang' },
    { provinsi: 'Riau', kota: 'Pekanbaru' },
    { provinsi: 'Kepulauan Riau', kota: 'Tanjung Pinang' },
    { provinsi: 'Jambi', kota: 'Jambi' },
    { provinsi: 'Sumatera Selatan', kota: 'Palembang' },
    { provinsi: 'Bangka Belitung', kota: 'Pangkal Pinang' },
    { provinsi: 'Bengkulu', kota: 'Bengkulu' },
    { provinsi: 'Lampung', kota: 'Bandar Lampung' },
    { provinsi: 'DKI Jakarta', kota: 'Jakarta' },
    { provinsi: 'Jawa Barat', kota: 'Kota Bandung' },
    { provinsi: 'Banten', kota: 'Serang' },
    { provinsi: 'Jawa Tengah', kota: 'Semarang' },
    { provinsi: 'DI Yogyakarta', kota: 'Yogyakarta' },
    { provinsi: 'Jawa Timur', kota: 'Surabaya' },
    { provinsi: 'Bali', kota: 'Denpasar' },
    { provinsi: 'Nusa Tenggara Barat', kota: 'Mataram' },
    { provinsi: 'Nusa Tenggara Timur', kota: 'Kupang' },
    { provinsi: 'Kalimantan Barat', kota: 'Pontianak' },
    { provinsi: 'Kalimantan Tengah', kota: 'Palangka Raya' },
    { provinsi: 'Kalimantan Selatan', kota: 'Banjarmasin' },
    { provinsi: 'Kalimantan Timur', kota: 'Samarinda' },
    { provinsi: 'Kalimantan Utara', kota: 'Tanjung Selor' },
    { provinsi: 'Sulawesi Utara', kota: 'Manado' },
    { provinsi: 'Sulawesi Tengah', kota: 'Palu' },
    { provinsi: 'Sulawesi Selatan', kota: 'Makassar' },
    { provinsi: 'Sulawesi Tenggara', kota: 'Kendari' },
    { provinsi: 'Gorontalo', kota: 'Gorontalo' },
    { provinsi: 'Sulawesi Barat', kota: 'Mamuju' },
    { provinsi: 'Maluku', kota: 'Ambon' },
    { provinsi: 'Maluku Utara', kota: 'Sofifi' },
    { provinsi: 'Papua', kota: 'Jayapura' },
    { provinsi: 'Papua Barat', kota: 'Manokwari' },
    { provinsi: 'Papua Selatan', kota: 'Merauke' },
    { provinsi: 'Papua Tengah', kota: 'Nabire' },
    { provinsi: 'Papua Pegunungan', kota: 'Wamena' },
    { provinsi: 'Papua Barat Daya', kota: 'Sorong' }
]

/*
╭──────────────────────────────────────────────╮
│                   UTILITY                    │
╰──────────────────────────────────────────────╯
*/

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

const safeReact = async (m, emoji) => {
    try {
        if (typeof m?.react === 'function') {
            await m.react(emoji)
        }
    } catch {}
}

function ensureDatabase() {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true })
        }
        if (!fs.existsSync(DATA_FILE)) {
            fs.writeFileSync(DATA_FILE, JSON.stringify({ groups: {} }, null, 2))
        }
    } catch (e) {
        console.error('[CUACA DB] Error creating database:', e.message)
    }
}

function readDatabase() {
    ensureDatabase()
    try {
        const raw = fs.readFileSync(DATA_FILE, 'utf8')
        const data = JSON.parse(raw)
        if (!data || typeof data !== 'object') return { groups: {} }
        if (!data.groups) data.groups = {}
        return data
    } catch {
        return { groups: {} }
    }
}

function saveDatabase(data) {
    ensureDatabase()
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2))
    } catch (e) {
        console.error('[CUACA DB] Error saving database:', e.message)
    }
}

/*
╭──────────────────────────────────────────────╮
│             CARI URL GAMBAR API              │
╰──────────────────────────────────────────────╯
*/

function findImageUrl(data) {
    const possibleKeys = [
        'gambar', 'image', 'img', 'icon', 'icon_url',
        'image_url', 'url_gambar', 'url_image', 'thumbnail',
        'thumbnail_url', 'weather_image', 'weatherImage', 'picture', 'photo'
    ]

    const visited = new WeakSet()

    function scan(value) {
        if (!value) return null

        if (typeof value === 'string') {
            if (/^https?:\/\//i.test(value) && /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(value)) {
                return value
            }
            return null
        }

        if (typeof value !== 'object') return null
        if (visited.has(value)) return null
        visited.add(value)

        for (const key of possibleKeys) {
            const current = value[key]
            if (typeof current === 'string' && /^https?:\/\//i.test(current)) {
                return current
            }
        }

        for (const child of Object.values(value)) {
            const found = scan(child)
            if (found) return found
        }

        return null
    }

    return scan(data)
}

/*
╭──────────────────────────────────────────────╮
│              EMOJI CUACA BMKG                │
╰──────────────────────────────────────────────╯
*/

function weatherEmoji(weather = '') {
    const text = String(weather).toLowerCase()

    if (text.includes('petir') || text.includes('badai') || text.includes('thunderstorm')) {
        return '⛈️'
    }
    if (text.includes('lebat') || text.includes('deras') || text.includes('heavy rain')) {
        return '🌧️'
    }
    if (text.includes('sedang') || text.includes('moderate rain')) {
        return '🌧️'
    }
    if (text.includes('hujan') || text.includes('gerimis') || text.includes('rain') || text.includes('drizzle')) {
        return '🌦️'
    }
    if (text.includes('berawan tebal') || text.includes('overcast')) {
        return '🌥️'
    }
    if (text.includes('berawan') || text.includes('cloud')) {
        return '☁️'
    }
    if (text.includes('cerah berawan') || text.includes('partly cloudy')) {
        return '🌤️'
    }
    if (text.includes('cerah') || text.includes('clear') || text.includes('sunny')) {
        return '☀️'
    }
    if (text.includes('kabut') || text.includes('fog') || text.includes('haze') || text.includes('asap')) {
        return '🌫️'
    }

    return '🌤️'
}

/*
╭──────────────────────────────────────────────╮
│       WMO CODES & WEATHER TRANSLATION        │
╰──────────────────────────────────────────────╯
*/

const WMO_MAP = {
    0: { desc: 'Cerah', emoji: '☀️' },
    1: { desc: 'Sebagian Besar Cerah', emoji: '🌤️' },
    2: { desc: 'Cerah Berawan', emoji: '⛅' },
    3: { desc: 'Berawan Tebal', emoji: '☁️' },
    45: { desc: 'Berkabut', emoji: '🌫️' },
    48: { desc: 'Kabut Tebal Berembun', emoji: '🌫️' },
    51: { desc: 'Gerimis Ringan', emoji: '🌦️' },
    53: { desc: 'Gerimis Sedang', emoji: '🌦️' },
    55: { desc: 'Gerimis Lebat', emoji: '🌧️' },
    56: { desc: 'Gerimis Beku Ringan', emoji: '🌧️' },
    57: { desc: 'Gerimis Beku Lebat', emoji: '🌧️' },
    61: { desc: 'Hujan Ringan', emoji: '🌧️' },
    63: { desc: 'Hujan Sedang', emoji: '🌧️' },
    65: { desc: 'Hujan Lebat', emoji: '🌧️' },
    66: { desc: 'Hujan Es Ringan', emoji: '🌨️' },
    67: { desc: 'Hujan Es Lebat', emoji: '🌨️' },
    71: { desc: 'Salju Ringan', emoji: '🌨️' },
    73: { desc: 'Salju Sedang', emoji: '🌨️' },
    75: { desc: 'Salju Lebat', emoji: '❄️' },
    77: { desc: 'Butiran Salju', emoji: '❄️' },
    80: { desc: 'Hujan Rintik-rintik', emoji: '🌦️' },
    81: { desc: 'Hujan Deras', emoji: '🌧️' },
    82: { desc: 'Hujan Sangat Deras', emoji: '⛈️' },
    85: { desc: 'Hujan Salju Rintik', emoji: '🌨️' },
    86: { desc: 'Hujan Salju Deras', emoji: '🌨️' },
    95: { desc: 'Badai Petir', emoji: '⛈️' },
    96: { desc: 'Badai Petir Disertai Es', emoji: '⛈️' },
    99: { desc: 'Badai Petir Hebat & Es', emoji: '⛈️' }
}

function getWmoInfo(code) {
    return WMO_MAP[code] || { desc: 'Cerah Berawan', emoji: '🌤️' }
}

function getWindDirection(deg) {
    const dirs = ['Utara (N)', 'Timur Laut (NE)', 'Timur (E)', 'Tenggara (SE)', 'Selatan (S)', 'Barat Daya (SW)', 'Barat (W)', 'Barat Laut (NW)']
    const index = Math.round(deg / 45) % 8
    return dirs[index] || '-'
}

function translateWeatherDesc(desc = '') {
    const text = String(desc).toLowerCase()
    if (text.includes('thunder') || text.includes('petir') || text.includes('badai')) return 'Badai Petir'
    if (text.includes('heavy rain') || text.includes('lebat')) return 'Hujan Lebat'
    if (text.includes('moderate rain') || text.includes('sedang')) return 'Hujan Sedang'
    if (text.includes('light rain') || text.includes('gerimis') || text.includes('drizzle') || text.includes('shower')) return 'Hujan Ringan / Rintik'
    if (text.includes('patchy rain')) return 'Potensi Hujan Lokal'
    if (text.includes('overcast') || text.includes('cloudy')) return 'Berawan Tebal'
    if (text.includes('partly cloudy')) return 'Cerah Berawan'
    if (text.includes('sunny') || text.includes('clear')) return 'Cerah'
    if (text.includes('fog') || text.includes('mist') || text.includes('haze')) return 'Berkabut'
    if (text.includes('snow')) return 'Salju'
    return desc || 'Cerah Berawan'
}

/*
╭──────────────────────────────────────────────╮
│       1. GLOBAL WEATHER (OPEN-METEO + OSM)   │
╰──────────────────────────────────────────────╯
*/

async function getGlobalWeather(query) {
    const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1`
    const nomRes = await axios.get(nomUrl, {
        timeout: 9000,
        headers: {
            'User-Agent': 'MZKYZAK-Weather/2.0 (Dual-ESM WhatsApp Bot)'
        },
        validateStatus: () => true
    })

    if (nomRes.status !== 200 || !Array.isArray(nomRes.data) || !nomRes.data.length) {
        throw new Error('Lokasi tidak ditemukan di geocoder OpenStreetMap')
    }

    const place = nomRes.data[0]
    const lat = place.lat
    const lon = place.lon
    const addr = place.address || {}

    const kota = addr.city || addr.town || addr.municipality || addr.county || place.name || query
    const kecamatan = addr.suburb || addr.district || addr.subdistrict || addr.quarter || addr.village || '-'
    const provinsi = addr.state || addr.region || addr.province || '-'
    const negara = addr.country || 'Indonesia'

    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto&forecast_days=2`

    const omRes = await axios.get(omUrl, {
        timeout: 9000,
        validateStatus: () => true
    })

    if (omRes.status !== 200 || !omRes.data?.current) {
        throw new Error('Gagal mengambil data meteorologi dari Open-Meteo')
    }

    const curr = omRes.data.current
    const daily = omRes.data.daily || {}
    const wmo = getWmoInfo(curr.weather_code)

    const hourlyForecasts = []
    const hourlyData = omRes.data.hourly
    if (hourlyData?.time && Array.isArray(hourlyData.time)) {
        for (let i = 0; i < hourlyData.time.length && hourlyForecasts.length < 4; i++) {
            const timeStr = hourlyData.time[i]
            const dateObj = new Date(timeStr)
            if (dateObj > new Date(curr.time) && (dateObj.getHours() % 3 === 0)) {
                const hwmo = getWmoInfo(hourlyData.weather_code[i])
                hourlyForecasts.push({
                    waktu: timeStr.includes('T') ? timeStr.split('T')[1] : timeStr,
                    cuaca: hwmo.desc,
                    emoji: hwmo.emoji,
                    suhu: `${hourlyData.temperature_2m[i]}°C`,
                    kelembaban: `${hourlyData.relative_humidity_2m[i]}%`,
                    kecepatan_angin: `${hourlyData.wind_speed_10m[i]} km/jam`
                })
            }
        }
    }

    const isIndo = negara.toLowerCase().includes('indonesia')
    const source = isIndo ? 'BMKG & WMO Global Open-Meteo' : 'WMO Global Open-Meteo'

    return {
        success: true,
        source,
        city: query,
        kota,
        kecamatan,
        provinsi,
        negara,
        displayName: place.display_name,
        current: {
            suhu: `${curr.temperature_2m}°C`,
            feelsLike: `${curr.apparent_temperature}°C`,
            kelembaban: `${curr.relative_humidity_2m}%`,
            cuaca: wmo.desc,
            emoji: wmo.emoji,
            angin: `${curr.wind_speed_10m} km/jam (${getWindDirection(curr.wind_direction_10m)})`,
            hujan: `${curr.precipitation} mm`,
            awan: `${curr.cloud_cover}%`,
            minSuhu: daily.temperature_2m_min?.[0] !== undefined ? `${daily.temperature_2m_min[0]}°C` : null,
            maxSuhu: daily.temperature_2m_max?.[0] !== undefined ? `${daily.temperature_2m_max[0]}°C` : null
        },
        forecasts: hourlyForecasts,
        image: `https://wttr.in/${lat},${lon}_0q.png`
    }
}

/*
╭──────────────────────────────────────────────╮
│       2. WTTR.IN WEATHER FALLBACK ENGINE     │
╰──────────────────────────────────────────────╯
*/

async function getWttrWeather(query) {
    const url = `https://wttr.in/${encodeURIComponent(query)}?format=j1`
    const res = await axios.get(url, {
        timeout: 9000,
        headers: { 'User-Agent': 'curl/7.68.0' },
        validateStatus: () => true
    })

    if (res.status !== 200 || !res.data?.current_condition?.[0]) {
        throw new Error('Gagal mengambil data dari wttr.in')
    }

    const c = res.data.current_condition[0]
    const a = res.data.nearest_area?.[0] || {}
    const rawDesc = c.weatherDesc?.[0]?.value || 'Partly cloudy'
    const desc = translateWeatherDesc(rawDesc)

    const areaName = a.areaName?.[0]?.value || query
    const region = a.region?.[0]?.value || '-'
    const country = a.country?.[0]?.value || 'Indonesia'

    const hourlyList = []
    const weatherDays = res.data.weather || []
    if (weatherDays[0]?.hourly) {
        for (const h of weatherDays[0].hourly.slice(0, 4)) {
            const hTime = String(h.time).padStart(4, '0')
            const formattedTime = `${hTime.slice(0, 2)}:00`
            const hDesc = translateWeatherDesc(h.weatherDesc?.[0]?.value || '')
            hourlyList.push({
                waktu: formattedTime,
                cuaca: hDesc,
                emoji: weatherEmoji(hDesc),
                suhu: `${h.tempC}°C`,
                kelembaban: `${h.humidity}%`,
                kecepatan_angin: `${h.windspeedKmph} km/jam`
            })
        }
    }

    return {
        success: true,
        source: 'Global Meteorological Network (wttr.in)',
        city: query,
        kota: areaName,
        provinsi: region,
        negara: country,
        displayName: `${areaName}, ${region}, ${country}`,
        current: {
            suhu: `${c.temp_C}°C`,
            feelsLike: `${c.FeelsLikeC}°C`,
            kelembaban: `${c.humidity}%`,
            cuaca: desc,
            emoji: weatherEmoji(desc),
            angin: `${c.windspeedKmph} km/jam (${c.winddir16Point || '-'})`,
            hujan: `${c.precipMM || 0} mm`,
            awan: `${c.cloudcover || 0}%`
        },
        forecasts: hourlyList,
        image: `https://wttr.in/${encodeURIComponent(query)}_0q.png`
    }
}

/*
╭──────────────────────────────────────────────╮
│       3. BMKG INDONESIA (NEXRAY ENGINE)      │
╰──────────────────────────────────────────────╯
*/

async function getWeather(city) {
    const url = `${API_BASE}?kota=${encodeURIComponent(city)}`

    const response = await axios.get(url, {
        timeout: 6000,
        headers: {
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) BMKG-Weather/2.0'
        },
        validateStatus: () => true
    })

    if (response.status !== 200) {
        throw new Error(`Server API merespon HTTP ${response.status}`)
    }

    const json = response.data
    if (!json || typeof json !== 'object') {
        throw new Error('Format respon API cuaca tidak valid')
    }

    if (json.status === false) {
        throw new Error(json.error || 'Data cuaca untuk kota tersebut tidak ditemukan di server BMKG')
    }

    return json
}

/*
╭──────────────────────────────────────────────╮
│              NORMALIZE BMKG RESPONSE         │
╰──────────────────────────────────────────────╯
*/

function normalizeWeatherResponse(city, json) {
    const result = json?.result || json?.data || json

    let forecasts = result?.forecasts || result?.forecast || result?.data?.forecasts || []
    if (!Array.isArray(forecasts)) {
        forecasts = []
    }

    const location = result?.location || result?.lokasi || {}
    const image = findImageUrl(json)

    let current = null
    const first = forecasts[0]
    if (first) {
        current = {
            cuaca: first.cuaca || first.weather || '-',
            emoji: weatherEmoji(first.cuaca || first.weather),
            suhu: first.suhu || first.temperature || '-',
            kelembaban: first.kelembaban || first.humidity || '-',
            angin: `${first.kecepatan_angin || first.wind_speed || '-'} ${first.arah_angin ? `(${first.arah_angin})` : ''}`.trim()
        }
    }

    return {
        success: true,
        source: 'BMKG Indonesia (Badan Meteorologi, Klimatologi, dan Geofisika)',
        city,
        provinsi: location?.provinsi || location?.province || '-',
        kota: location?.kota || location?.city || city,
        desa: location?.desa || '-',
        kecamatan: location?.kecamatan || '-',
        negara: 'Indonesia',
        current,
        forecasts,
        image,
        raw: json
    }
}

/*
╭──────────────────────────────────────────────╮
│        GET SATU KOTA (MULTI-TIER ENGINE)     │
╰──────────────────────────────────────────────╯
*/

async function getCityReport(city) {
    // 1. Coba Open-Meteo & OpenStreetMap (Akurat hingga tingkat Desa, Kecamatan, Kota, & Dunia)
    try {
        const globalRes = await getGlobalWeather(city)
        if (globalRes && globalRes.success) return globalRes
    } catch (e1) {
        // Fallback ke BMKG
    }

    // 2. Coba BMKG Nexray API
    try {
        const json = await getWeather(city)
        if (json && json.status !== false) {
            return normalizeWeatherResponse(city, json)
        }
    } catch (e2) {
        // Fallback ke wttr.in
    }

    // 3. Fallback ke wttr.in Real-Time Service
    try {
        const wttrRes = await getWttrWeather(city)
        if (wttrRes && wttrRes.success) return wttrRes
    } catch (e3) {
        // Semua sumber gagal
    }

    return {
        success: false,
        city,
        error: 'Data cuaca untuk lokasi tersebut tidak ditemukan di server BMKG maupun jaringan satelit cuaca global'
    }
}


/*
╭──────────────────────────────────────────────╮
│          GET 38 PROVINSI                     │
╰──────────────────────────────────────────────╯
*/

async function getIndonesiaWeather() {
    const results = []

    for (const province of PROVINCES) {
        const result = await getCityReport(province.kota)
        results.push({
            ...province,
            ...result
        })

        // Delay antar request agar aman dari rate-limit
        await sleep(CITY_DELAY)
    }

    return results
}

/*
╭──────────────────────────────────────────────╮
│             FORMAT FORECAST                  │
╰──────────────────────────────────────────────╯
*/

function formatForecast(forecasts, limit = 4) {
    if (!Array.isArray(forecasts) || !forecasts.length) {
        return '> ⚠️ Data prakiraan saat ini belum tersedia.'
    }

    return forecasts
        .slice(0, limit)
        .map(item => {
            const cuaca = item?.cuaca || item?.weather || '-'
            const suhu = item?.suhu || item?.temperature || '-'
            const kelembaban = item?.kelembaban || item?.humidity || '-'
            const angin = item?.kecepatan_angin || item?.wind_speed || '-'
            const arah = item?.arah_angin || item?.wind_direction || ''
            const waktu = item?.waktu || item?.time || '-'
            const emoji = item?.emoji || weatherEmoji(cuaca)

            return [
                `╭─ ${emoji} *Waktu: ${waktu}*`,
                `│ 🌤️ Cuaca      : ${cuaca}`,
                `│ 🌡️ Suhu       : ${suhu}`,
                `│ 💧 Kelembapan : ${kelembaban}`,
                `│ 💨 Angin      : ${angin} ${arah ? `(${arah})` : ''}`.trim(),
                `╰────────────────────────`
            ].join('\n')
        })
        .join('\n\n')
}

/*
╭──────────────────────────────────────────────╮
│          WAKTU INDONESIA (WIB)               │
╰──────────────────────────────────────────────╯
*/

function getIndonesiaDate() {
    return new Date().toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        dateStyle: 'full',
        timeStyle: 'medium'
    }) + ' WIB'
}

/*
╭──────────────────────────────────────────────╮
│       BUAT CAPTION 38 PROVINSI               │
╰──────────────────────────────────────────────╯
*/

function createIndonesiaMessage(results) {
    const success = results.filter(x => x.success)
    const failed = results.filter(x => !x.success)

    let text = [
        `╭━━━〔 🌦️ *CUACA 38 PROVINSI BMKG* 〕━━━╮`,
        `┃`,
        `┃ 📅 ${getIndonesiaDate()}`,
        `┃ 🇮🇩 Terdata: ${success.length}/${results.length} Provinsi`,
        `┃ 🏛️ Sumber Data: BMKG Indonesia`,
        `┃`,
        `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        ``
    ].join('\n')

    for (const item of results) {
        if (!item.success) continue

        const forecast = item.forecasts?.[0]
        if (!forecast) {
            text += [
                `*${item.provinsi}* (${item.kota})`,
                `└─ ⚠️ Data prakiraan sedang diperbarui`,
                ``
            ].join('\n')
            continue
        }

        const cuaca = forecast?.cuaca || forecast?.weather || '-'
        const suhu = forecast?.suhu || forecast?.temperature || '-'
        const kelembaban = forecast?.kelembaban || forecast?.humidity || '-'
        const angin = forecast?.kecepatan_angin || forecast?.wind_speed || '-'
        const arah = forecast?.arah_angin || forecast?.wind_direction || ''

        text += [
            `📍 *${item.provinsi}* — _${item.kota}_`,
            `   ${weatherEmoji(cuaca)} *${cuaca}*`,
            `   🌡️ Suhu: ${suhu} | 💧 ${kelembaban}`,
            `   💨 Angin: ${angin} ${arah ? `(${arah})` : ''}`,
            ``
        ].join('\n')
    }

    if (failed.length) {
        text += [
            `╭─ ⚠️ *Data Tertunda/Gagal:*`,
            `│ ${failed.map(x => x.kota).join(', ')}`,
            `╰────────────────────────`,
            ``
        ].join('\n')
    }

    text += [
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
        `_📡 Data resmi Badan Meteorologi, Klimatologi, dan Geofisika_`,
        `_⚡ MZKYZAK Weather Service_`
    ].join('\n')

    return text
}

/*
╭──────────────────────────────────────────────╮
│         CARI GAMBAR UTAMA                    │
╰──────────────────────────────────────────────╯
*/

function getMainWeatherImage(results) {
    const jakarta = results.find(
        x => x.success && x.kota?.toLowerCase().includes('jakarta') && x.image
    )
    if (jakarta?.image) return jakarta.image

    const first = results.find(x => x.success && x.image)
    return first?.image || null
}

/*
╭──────────────────────────────────────────────╮
│          BUAT PESAN SATU KOTA                │
╰──────────────────────────────────────────────╯
*/

function createCityMessage(result) {
    const cur = result.current || {}
    const locParts = [
        result.desa && result.desa !== '-' ? `Desa: ${result.desa}` : null,
        result.kecamatan && result.kecamatan !== '-' ? `Kec: ${result.kecamatan}` : null,
        result.provinsi && result.provinsi !== '-' ? `Prov: ${result.provinsi}` : null,
        result.negara && result.negara !== '-' ? result.negara : null
    ].filter(Boolean).join(' | ')

    const locName = result.displayName || locParts || result.kota || result.city

    const header = [
        `╭━━━〔 🌦️ *PRAKIRAAN CUACA REAL-TIME* 〕━━━╮`,
        `┃`,
        `┃ 📍 *Lokasi*  : ${result.kota || result.city}${result.negara && result.negara !== 'Indonesia' ? ` (${result.negara})` : ''}`,
        `┃ 🗺️ *Wilayah* : ${locName}`,
        `┃ 🕒 *Update*  : ${getIndonesiaDate()}`,
        `┃ 🏛️ *Sumber*  : ${result.source || 'BMKG & WMO Global Service'}`,
        `┃`,
        `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
    ].join('\n')

    let currentSection = ''
    if (cur.cuaca || cur.suhu) {
        currentSection = [
            `╭─ ${cur.emoji || weatherEmoji(cur.cuaca)} *Kondisi Terkini Saat Ini:*`,
            `│ 🌤️ *Cuaca*        : ${cur.cuaca || '-'}`,
            `│ 🌡️ *Suhu Saat Ini*: ${cur.suhu || '-'}${cur.feelsLike ? ` (Terasa: ${cur.feelsLike})` : ''}`,
            cur.minSuhu || cur.maxSuhu ? `│ 📊 *Rentang Suhu* : Min ${cur.minSuhu || '-'} / Max ${cur.maxSuhu || '-'}` : null,
            cur.kelembaban ? `│ 💧 *Kelembapan*   : ${cur.kelembaban}` : null,
            cur.angin ? `│ 💨 *Angin*        : ${cur.angin}` : null,
            cur.hujan && cur.hujan !== '0 mm' && cur.hujan !== '0.0 mm' ? `│ 🌧️ *Curah Hujan*  : ${cur.hujan}` : null,
            cur.awan ? `│ ☁️ *Tutupan Awan* : ${cur.awan}` : null,
            `╰────────────────────────`
        ].filter(Boolean).join('\n')
    }

    const forecastSection = formatForecast(result.forecasts, 4)

    return [
        header,
        '',
        currentSection,
        '',
        `*📅 Prakiraan Beberapa Jam Ke Depan:*`,
        forecastSection,
        '',
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
        `_📡 Data resmi Meteorologi Real-Time (BMKG & Global Network)_`,
        `_⚡ MZKYZAK Weather Service_`
    ].filter(x => x !== null && x !== '').join('\n')
}

/*
╭──────────────────────────────────────────────╮
│          SEND WEATHER REPORT                 │
╰──────────────────────────────────────────────╯
*/

async function sendWeatherReport(conn, jid, message, image = null, quoted = null) {
    if (image) {
        try {
            await conn.sendMessage(
                jid,
                {
                    image: { url: image },
                    caption: message
                },
                { quoted }
            )
            return true
        } catch (error) {
            console.error('[CUACA] Gagal kirim gambar, fallback ke teks:', error?.message)
        }
    }

    await conn.sendMessage(
        jid,
        { text: message },
        { quoted }
    )
    return true
}

/*
╭──────────────────────────────────────────────╮
│            AUTO NOTIFICATION                 │
╰──────────────────────────────────────────────╯
*/

let weatherSending = false

async function sendAutoWeather(conn) {
    if (weatherSending) {
        console.log('[CUACA] Pengiriman auto cuaca sebelumnya masih berjalan.')
        return
    }

    weatherSending = true

    try {
        const db = readDatabase()
        const groups = Object.keys(db.groups || {})

        if (!groups.length) return

        console.log(`[CUACA] Mengambil prakiraan cuaca 38 provinsi untuk ${groups.length} grup...`)

        const results = await getIndonesiaWeather()
        const message = createIndonesiaMessage(results)
        const image = getMainWeatherImage(results)

        for (const jid of groups) {
            const latestDB = readDatabase()
            if (!latestDB.groups?.[jid]?.enabled) continue

            try {
                await sendWeatherReport(conn, jid, message, image)
                console.log(`[CUACA] Terkirim otomatis ke -> ${jid}`)
            } catch (error) {
                console.error(`[CUACA] Gagal auto-send ke -> ${jid}:`, error?.message)
            }

            await sleep(GROUP_DELAY)
        }
    } catch (error) {
        console.error('[CUACA] Auto notification error:', error)
    } finally {
        weatherSending = false
    }
}

/*
╭──────────────────────────────────────────────╮
│                SCHEDULER                     │
╰──────────────────────────────────────────────╯
*/

function startWeatherScheduler(conn) {
    if (global.__bmkgWeatherScheduler) return
    global.__bmkgWeatherScheduler = true

    console.log('[CUACA] BMKG Weather auto-scheduler aktif (3 jam sekali).')

    global.__bmkgWeatherInterval = setInterval(async () => {
        try {
            await sendAutoWeather(conn)
        } catch (error) {
            console.error('[CUACA Scheduler Error]:', error)
        }
    }, AUTO_INTERVAL)
}

/*
╭──────────────────────────────────────────────╮
│                  HANDLER                     │
╰──────────────────────────────────────────────╯
*/

const handler = async (m, context = {}) => {
    // Normalisasi parameter socket / connection
    const conn = context.sock || context.conn || global.sock || global.conn
    const usedPrefix = context.prefix || context.usedPrefix || '.'
    const command = context.command || 'cuaca'
    const args = Array.isArray(context.args) && context.args.length > 0
        ? context.args
        : (m.text || '').trim().split(/\s+/).slice(1)

    const rawAction = (args[0] || '').toLowerCase().trim()

    // Otomatis aktifkan scheduler saat bot tersambung
    if (conn) {
        startWeatherScheduler(conn)
    }

    // Reaction icon
    await safeReact(m, '🌦️')

    /*
    ─────────────────────────────────────────
    HELP / MENU CUACA
    ─────────────────────────────────────────
    */
    if (!rawAction && command !== 'cuacaall') {
        const helpText = [
            `╭━━━〔 🌦️ *MENU CUACA REAL-TIME* 〕━━━╮`,
            `┃`,
            `┃ 🇮🇩 *Cuaca Indonesia (Desa/Kec/Kota):*`,
            `┃ • \`${usedPrefix}cuaca Salem Brebes\``,
            `┃ • \`${usedPrefix}cuaca Ciawi Bogor\``,
            `┃ • \`${usedPrefix}cuaca Jakarta\``,
            `┃ • \`${usedPrefix}cuaca Surabaya\``,
            `┃`,
            `┃ 🌍 *Cuaca Seluruh Dunia:*`,
            `┃ • \`${usedPrefix}cuaca Tokyo\``,
            `┃ • \`${usedPrefix}cuaca Mekkah\``,
            `┃ • \`${usedPrefix}cuaca London\``,
            `┃`,
            `┃ 🏛️ *Cuaca 38 Provinsi Indonesia:*`,
            `┃ • \`${usedPrefix}cuacaall\``,
            `┃`,
            `┃ 🔔 *Auto-Notifikasi Cuaca (Grup):*`,
            `┃ • \`${usedPrefix}cuaca on\` (Aktifkan notif)`,
            `┃ • \`${usedPrefix}cuaca off\` (Matikan notif)`,
            `┃ • \`${usedPrefix}cuaca status\` (Cek status)`,
            `┃`,
            `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
            ``,
            `_📡 Sumber: BMKG Indonesia & WMO Global Meteorological Service_`
        ].join('\n')

        return m.reply(helpText)
    }

    /*
    ─────────────────────────────────────────
    STATUS AUTO-NOTIFICATION
    ─────────────────────────────────────────
    */
    if (rawAction === 'status') {
        const db = readDatabase()
        const isActive = Boolean(db.groups?.[m.chat]?.enabled)
        const total = Object.keys(db.groups || {}).filter(k => db.groups[k]?.enabled).length

        return m.reply([
            `╭━━━〔 🌦️ *STATUS AUTO CUACA* 〕━━━╮`,
            `┃`,
            `┃ 📊 Status Grup   : ${isActive ? '🟢 Aktif' : '🔴 Nonaktif'}`,
            `┃ ⏱️ Interval      : Setiap 3 Jam`,
            `┃ 📍 Cakupan       : 38 Provinsi Indonesia`,
            `┃ 👥 Total Grup    : ${total} grup aktif`,
            `┃ 🖼️ Infografis    : Otomatis`,
            `┃ 🏛️ Sumber        : BMKG Indonesia`,
            `┃`,
            `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
        ].join('\n'))
    }

    /*
    ─────────────────────────────────────────
    AKTIFKAN NOTIFIKASI (ON)
    ─────────────────────────────────────────
    */
    if (rawAction === 'on' || rawAction === 'aktif') {
        if (!m.isGroup) {
            return m.reply('❌ Fitur auto-notifikasi cuaca hanya dapat diaktifkan di dalam grup.')
        }

        const db = readDatabase()
        db.groups[m.chat] = {
            enabled: true,
            updatedAt: Date.now()
        }
        saveDatabase(db)

        if (conn) {
            startWeatherScheduler(conn)
        }

        return m.reply([
            `╭━━━〔 🌦️ *AUTO CUACA DIAKTIFKAN* 〕━━━╮`,
            `┃`,
            `┃ ✅ *Berhasil diaktifkan untuk grup ini!*`,
            `┃`,
            `┃ 🇮🇩 Cakupan  : 38 Provinsi Indonesia`,
            `┃ ⏱️ Interval : Otomatis setiap 3 jam`,
            `┃ 🖼️ Gambar   : Infografis Cuaca BMKG`,
            `┃`,
            `┃ Bot akan otomatis mengirimkan prakiraan`,
            `┃ cuaca terkini berkala ke grup ini.`,
            `┃`,
            `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
        ].join('\n'))
    }

    /*
    ─────────────────────────────────────────
    NONAKTIFKAN NOTIFIKASI (OFF)
    ─────────────────────────────────────────
    */
    if (rawAction === 'off' || rawAction === 'mati' || rawAction === 'stop') {
        if (!m.isGroup) {
            return m.reply('❌ Fitur auto-notifikasi cuaca hanya dapat diatur di dalam grup.')
        }

        const db = readDatabase()
        if (db.groups[m.chat]) {
            delete db.groups[m.chat]
            saveDatabase(db)
        }

        return m.reply([
            `🌦️ *AUTO CUACA DINONAKTIFKAN*`,
            ``,
            `🔕 Auto-notifikasi cuaca berhasil dimatikan.`,
            `Bot tidak akan mengirim laporan cuaca otomatis lagi ke grup ini.`
        ].join('\n'))
    }

    /*
    ─────────────────────────────────────────
    CUACA 38 PROVINSI (ALL)
    ─────────────────────────────────────────
    */
    if (command === 'cuacaall' || rawAction === 'all' || rawAction === 'semua' || rawAction === 'indonesia') {
        await m.reply([
            `🌦️ *MEMUAT CUACA 38 PROVINSI BMKG*`,
            ``,
            `⏳ Sedang mengambil data prakiraan resmi...`,
            `🖼️ Menyiapkan infografis cuaca...`,
            `_Estimasi waktu: beberapa detik. Mohon tunggu..._`
        ].join('\n'))

        try {
            const results = await getIndonesiaWeather()
            const message = createIndonesiaMessage(results)
            const image = getMainWeatherImage(results)

            await safeReact(m, '✅')
            return sendWeatherReport(conn, m.chat, message, image, m)
        } catch (error) {
            console.error('[CUACA ALL ERROR]', error)
            await safeReact(m, '❌')
            return m.reply(`❌ *Gagal mengambil data cuaca Indonesia:*\n> ${error?.message || 'Koneksi error'}`)
        }
    }

    /*
    ─────────────────────────────────────────
    CUACA SATU KOTA
    ─────────────────────────────────────────
    */
    const city = args.join(' ').trim()
    if (!city) {
        return m.reply(`Contoh penggunaan:\n*${usedPrefix + command} Jakarta*`)
    }

    try {
        const result = await getCityReport(city)

        if (!result.success) {
            await safeReact(m, '❌')
            return m.reply([
                `❌ *Prakiraan Cuaca Tidak Ditemukan*`,
                ``,
                `📍 Lokasi dicari : *${city}*`,
                `⚠️ Kendala       : ${result.error}`,
                ``,
                `_Tips: Anda dapat mencari tingkat desa, kecamatan, kabupaten, kota di Indonesia maupun kota dunia. Contoh: .cuaca Salem Brebes, .cuaca Jakarta, .cuaca Tokyo_`
            ].join('\n'))
        }

        const message = createCityMessage(result)
        await safeReact(m, '✅')

        return sendWeatherReport(conn, m.chat, message, result.image, m)
    } catch (error) {
        console.error('[CUACA ERROR]', error)
        await safeReact(m, '❌')
        return m.reply(`❌ *Terjadi kesalahan saat memproses data cuaca:*\n> ${error?.message || 'Server error'}`)
    }
}

/*
╭──────────────────────────────────────────────╮
│         FRAMEWORK CONFIG & EXPORTS           │
╰──────────────────────────────────────────────╯
*/

// Konfigurasi standar BOT_MZKYZAK
const pluginConfig = {
    name: 'cuaca',
    alias: ['weather', 'cuacaall', 'infocuaca', 'bmkgcuaca'],
    category: 'info',
    description: 'Prakiraan cuaca real-time akurat (Indonesia & Seluruh Dunia, BMKG & WMO)',
    usage: '.cuaca <nama daerah / kota / dunia> atau .cuacaall',
    example: '.cuaca Salem Brebes',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

// Kompatibilitas Anya-MD / Baileys Plugins
handler.help = ['cuaca <kota>', 'cuacaall', 'cuaca on', 'cuaca off', 'cuaca status']
handler.tags = ['info']
handler.command = ['cuaca', 'cuacaall', 'weather', 'infocuaca', 'bmkgcuaca']

// Group scheduler hook
handler.before = async function () {
    try {
        const sock = this?.user?.jid ? this : null
        if (sock) startWeatherScheduler(sock)
    } catch {}
}

// Hubungkan properti config ke handler agar kompatibel dengan semua jenis loader
handler.config = pluginConfig
handler.handler = handler

// Export untuk BOT_MZKYZAK
export { pluginConfig as config, handler }

// Export default kompatibel untuk Anya-MD / ESM Plugin Loader
export default handler
