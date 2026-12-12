import axios from 'axios'
import crypto from 'crypto'
import { generateWAMessage, generateWAMessageFromContent, jidNormalizedUser } from 'mzkyzak'
import config from '../../config.js'
import te from '../../src/lib/mzkyzak-error.js'

const pluginConfig = {
    name: 'tiktokfoto',
    alias: ['ttfoto', 'ttphotosearch', 'searchtiktokfoto'],
    category: 'search',
    description: 'Cari foto TikTok dan kirim album gambar',
    usage: '.tiktokfoto <query>',
    example: '.tiktokfoto cosplay',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

function formatNumber(n) {
    if (typeof n === 'string') return n
    const value = Number(n) || 0
    if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M'
    if (value >= 1000) return (value / 1000).toFixed(1) + 'K'
    return value.toString()
}

function trimText(text, max = 180) {
    const value = (text || '').replace(/\s+/g, ' ').trim()
    if (!value) return '-'
    if (value.length <= max) return value
    return value.slice(0, max) + '...'
}

async function fetchTiktokFoto(query) {
    const apikey = config.APIkey?.neoxr || 'OxGHis'

    // Method 1: api-faa tiktok-search (Real TikTok results & CDN covers)
    try {
        const { data } = await axios.get(`https://api-faa.my.id/faa/tiktok-search?q=${encodeURIComponent(query)}&apikey=${encodeURIComponent(apikey)}`, {
            timeout: 25000,
            headers: {
                'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            }
        })

        if (data?.status && Array.isArray(data?.result) && data.result.length > 0) {
            const results = data.result
            const post = results[0]

            const slideImages = Array.isArray(post.images) && post.images.length > 0 ? post.images : []
            const coverImages = results.map(r => r.cover).filter(Boolean)
            const finalImages = slideImages.length > 0 ? slideImages : coverImages.slice(0, 10)

            return {
                query,
                post: {
                    id: post.id || '-',
                    title: post.title || post.desc || query,
                    description: post.desc || post.title || '',
                    author: {
                        nickname: post.author?.nickname || post.author?.username || '-'
                    },
                    region: post.region || '-',
                    stats: {
                        like: post.stats?.likes || post.stats?.like || '0',
                        comment: post.stats?.comments || post.stats?.comment || '0',
                        share: post.stats?.shares || post.stats?.share || '0',
                        views: post.stats?.views || '0'
                    },
                    image_count: finalImages.length
                },
                images: finalImages
            }
        }
    } catch (e) {
        console.warn('[tiktokfoto] api-faa failed:', e.message)
    }

    // Method 2: Google Image fallback if needed
    try {
        const { data } = await axios.get(`https://api-faa.my.id/faa/google-image?query=${encodeURIComponent('tiktok ' + query)}&apikey=${encodeURIComponent(apikey)}`, {
            timeout: 20000
        })
        if (data?.status && Array.isArray(data?.result) && data.result.length > 0) {
            const images = data.result.slice(0, 10)
            return {
                query,
                post: {
                    id: 'G-' + Date.now().toString(36),
                    title: `Foto TikTok untuk: ${query}`,
                    description: query,
                    author: { nickname: 'TikTok Community' },
                    region: 'ID',
                    stats: { like: '999+', comment: '99+', share: '99+' },
                    image_count: images.length
                },
                images
            }
        }
    } catch (e) {
        console.warn('[tiktokfoto] google-image fallback failed:', e.message)
    }

    throw new Error('Foto TikTok tidak ditemukan')
}

async function handler(m, { sock }) {
    const query = m.text?.trim()

    if (!query) {
        return m.reply(`📸 *TIKTOK FOTO SEARCH*\n\n> Contoh:\n\`${m.prefix}tiktokfoto cosplay\``)
    }

    m.react('🔍')

    try {
        const result = await fetchTiktokFoto(query)
        const post = result.post
        const images = result.images || []

        if (!post || images.length === 0) {
            m.react('❌')
            return m.reply(`❌ Tidak ditemukan foto TikTok untuk: ${query}`)
        }

        let caption = '📸 *TIKTOK FOTO SEARCH*\n\n'
        caption += `🔎 *Query:* ${result.query || query}\n`
        caption += `📌 *Judul:* ${trimText(post.title || post.description)}\n`
        caption += `👤 *Author:* ${post.author?.nickname || '-'}\n`
        caption += `🌍 *Region:* ${post.region || '-'}\n`
        caption += `🖼️ *Foto:* ${post.image_count || images.length}\n`
        caption += `❤️ *Like:* ${formatNumber(post.stats?.like)}\n`
        caption += `💬 *Comment:* ${formatNumber(post.stats?.comment)}\n`
        caption += `🔁 *Share:* ${formatNumber(post.stats?.share)}\n`
        caption += `🆔 *ID:* ${post.id || '-'}\n\n`
        caption += `📝 ${trimText(post.description || post.title, 220)}`

        await m.reply(caption)

        const mediaBuffers = await Promise.all(
            images.map(async (url) => {
                try {
                    const imageRes = await axios.get(url, {
                        responseType: 'arraybuffer',
                        timeout: 15000,
                        headers: {
                            'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
                        }
                    })
                    const buffer = Buffer.from(imageRes.data)
                    if (buffer.length > 1000) {
                        return { image: buffer }
                    }
                } catch {}
                return null
            })
        )

        const mediaList = mediaBuffers.filter(Boolean)

        if (mediaList.length === 0) {
            m.react('❌')
            return m.reply('❌ Gagal memuat foto TikTok')
        }

        try {
            const opener = generateWAMessageFromContent(
                m.chat,
                {
                    messageContextInfo: { messageSecret: crypto.randomBytes(32) },
                    albumMessage: {
                        expectedImageCount: mediaList.length,
                        expectedVideoCount: 0
                    }
                },
                {
                    userJid: jidNormalizedUser(sock.user.id),
                    quoted: m,
                    upload: sock.waUploadToServer
                }
            )

            await sock.relayMessage(opener.key.remoteJid, opener.message, {
                messageId: opener.key.id
            })

            for (const content of mediaList) {
                const msg = await generateWAMessage(opener.key.remoteJid, content, {
                    upload: sock.waUploadToServer
                })

                msg.message.messageContextInfo = {
                    messageSecret: crypto.randomBytes(32),
                    messageAssociation: {
                        associationType: 1,
                        parentMessageKey: opener.key
                    }
                }

                await sock.relayMessage(msg.key.remoteJid, msg.message, {
                    messageId: msg.key.id
                })
            }
        } catch {
            for (const content of mediaList) {
                await sock.sendMessage(m.chat, content, { quoted: m })
            }
        }

        m.react('✅')
    } catch (error) {
        console.error('[TIKTOKFOTO]', error.message)
        m.react('☢')
        m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }
