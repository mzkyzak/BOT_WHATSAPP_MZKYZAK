import axios from 'axios'
import config from '../../config.js'

const TTSEARCH_API = 'https://api.azbry.com/api/search/ttsearch?q='

function normalizeUrl(url) {
    if (!url || typeof url !== 'string') return null
    const matches = url.match(/https?:\/\//g) || []
    if (matches.length <= 1) return url
    const lastIndex = url.lastIndexOf('http')
    return url.slice(lastIndex)
}

function normalizeNumber(value) {
    if (typeof value === 'string') {
        const val = value.trim().toLowerCase()
        if (val.endsWith('k')) return Math.round(parseFloat(val) * 1000)
        if (val.endsWith('m')) return Math.round(parseFloat(val) * 1000000)
    }
    const number = Number(value)
    return Number.isFinite(number) ? number : 0
}

function normalizeItem(item) {
    const videoUrl = item?.url_nowm || item?.url_wm || item?.link || item?.video_url
    return {
        title: item?.title || item?.desc || '',
        cover: normalizeUrl(item?.cover),
        originCover: normalizeUrl(item?.origin_cover || item?.cover),
        link: normalizeUrl(videoUrl),
        watermarkLink: normalizeUrl(item?.url_wm || item?.watermark_link),
        music: normalizeUrl(item?.music?.url || item?.music),
        author: {
            nickname: item?.author?.nickname || item?.author?.username || '',
            avatar: normalizeUrl(item?.author?.avatar)
        },
        stats: {
            plays: normalizeNumber(item?.stats?.views || item?.stats?.plays),
            likes: normalizeNumber(item?.stats?.likes),
            comments: normalizeNumber(item?.stats?.comments),
            shares: normalizeNumber(item?.stats?.shares)
        }
    }
}

async function tiktokSearchVideo(query) {
    const apikey = config.APIkey?.neoxr || 'OxGHis'

    // Try api-faa first
    try {
        const { data } = await axios.get(`https://api-faa.my.id/faa/tiktok-search?q=${encodeURIComponent(query)}&apikey=${encodeURIComponent(apikey)}`, {
            timeout: 25000,
            headers: {
                'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            }
        })

        if (data?.status && Array.isArray(data?.result) && data.result.length > 0) {
            return data.result.map(normalizeItem).filter((item) => item.link)
        }
    } catch {}

    // Fallback to azbry
    try {
        const { data } = await axios.get(`${TTSEARCH_API}${encodeURIComponent(query)}`, {
            timeout: 25000,
            headers: {
                'user-agent': 'Mozilla/5.0'
            }
        })

        if (data?.status && Array.isArray(data?.result)) {
            return data.result.map(normalizeItem).filter((item) => item.link)
        }
    } catch {}

    throw new Error('TikTok search gagal')
}

export { tiktokSearchVideo }
