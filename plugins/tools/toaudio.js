/**
 * toaudio.js — Convert Video / VN / Voice Note / YouTube to MP3 Audio
 *
 * Supported inputs:
 * 1. Reply to video / audio / voice note
 * 2. Send video with caption .toaudio
 * 3. Link YouTube (e.g. .toaudio https://youtu.be/xxx)
 */

import { spawn } from 'child_process'
import { downloadMediaMessage, getContentType } from 'mzkyzak'
import { saluranCtx } from '../../src/lib/mzkyzak-context.js'
import btch from 'btch-downloader'
import axios from 'axios'
import fs from 'fs'
import os from 'os'
import path from 'path'

const pluginConfig = {
    name: 'toaudio',
    alias: ['tomp3', 'videotoaudio', 'extractaudio'],
    category: 'tools',
    description: 'Mengubah video, voice note, atau link YouTube menjadi audio MP3',
    usage: '.toaudio (reply/caption video/vn atau sertakan link youtube)',
    example: '.toaudio',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

// ── RESOLVE FFMPEG BINARY ───────────────────────────────────────────────────────
let FFMPEG_BIN = 'ffmpeg'
try {
    const req = (await import('module')).createRequire(import.meta.url)
    const installed = req('@ffmpeg-installer/ffmpeg')
    if (installed?.path) FFMPEG_BIN = installed.path
} catch {}

const YOUTUBE_REGEX = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|shorts\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i

// ── EXECUTE FFMPEG VIA SPAWN (ZERO CMD.EXE / QUOTE ISSUES) ─────────────────────
function convertToMp3(inputPath, outputPath) {
    return new Promise((resolve, reject) => {
        const args = [
            '-y',
            '-i', inputPath,
            '-vn',
            '-c:a', 'libmp3lame',
            '-ar', '44100',
            '-ac', '2',
            '-b:a', '192k',
            outputPath
        ]

        const ff = spawn(FFMPEG_BIN, args)
        let stderr = ''

        ff.stderr?.on('data', (d) => {
            stderr += d.toString()
            if (stderr.length > 2000) stderr = stderr.slice(-2000)
        })

        ff.on('close', (code) => {
            if (code === 0) return resolve()
            const errLine = stderr.trim().split('\n').filter(Boolean).pop() || `Exit code ${code}`
            reject(new Error(`FFmpeg error: ${errLine}`))
        })

        ff.on('error', (err) => {
            reject(new Error(`Gagal menjalankan FFmpeg (${FFMPEG_BIN}): ${err.message}`))
        })
    })
}

// ── DOWNLOAD MEDIA BUFFER RESILIENT ─────────────────────────────────────────────
async function downloadMediaBuffer(msg, sock) {
    // 1. Coba method bawaan msg.download()
    if (typeof msg.download === 'function') {
        try {
            const buf = await msg.download()
            if (buf && buf.length > 0) return buf
        } catch {}
    }

    // 2. Coba downloadMediaMessage dari mzkyzak
    try {
        const targetObj = msg.message ? msg : { key: msg.key, message: msg.message || msg }
        const buf = await downloadMediaMessage(
            targetObj,
            'buffer',
            {},
            { reuploadRequest: sock?.updateMediaMessage }
        )
        if (buf && buf.length > 0) return buf
    } catch {}

    // 3. Coba sock.downloadMediaMessage jika tersedia
    if (sock && typeof sock.downloadMediaMessage === 'function') {
        try {
            const buf = await sock.downloadMediaMessage(msg)
            if (buf && buf.length > 0) return buf
        } catch {}
    }

    return null
}

// ── HANDLER ─────────────────────────────────────────────────────────────────────
async function handler(m, { sock }) {
    const rawText = (m.args ? m.args.join(" ") : "") || m.text || ""
    const targetUrl = rawText.trim()

    // ── 1. JIKA USER MEMASUKKAN LINK YOUTUBE ──
    if (YOUTUBE_REGEX.test(targetUrl) || (m.quoted?.text && YOUTUBE_REGEX.test(m.quoted.text))) {
        const urlToUse = YOUTUBE_REGEX.test(targetUrl)
            ? targetUrl
            : m.quoted.text.match(/https?:\/\/[^\s]+/)?.[0]

        if (urlToUse) {
            await m.react('🕕').catch(() => {})
            await m.reply(`🕕 *ᴍᴇᴍᴘʀᴏsᴇs...*\n\n> Mengunduh audio dari YouTube...`)
            try {
                let audioUrl = null
                let title = "audio"

                // Coba Engine 1 (BTCH)
                try {
                    const res = await btch.youtube(urlToUse)
                    if (res?.status && (res.mp3 || res.mp4)) {
                        audioUrl = res.mp3 || res.mp4
                        title = res.title || title
                    }
                } catch {}

                // Coba Engine 2 (Nexray)
                if (!audioUrl) {
                    try {
                        const nexRes = await axios.get(
                            `https://api.nexray.web.id/downloader/ytmp3?url=${encodeURIComponent(urlToUse)}`,
                            { timeout: 15000 }
                        )
                        if (nexRes.data?.status && nexRes.data?.result?.url) {
                            audioUrl = nexRes.data.result.url
                            title = nexRes.data.result.title || title
                        }
                    } catch {}
                }

                if (!audioUrl) throw new Error("Gagal mengambil audio dari link YouTube")

                const audioBufRes = await axios.get(audioUrl, { responseType: 'arraybuffer', timeout: 120000 })
                const audioBuffer = Buffer.from(audioBufRes.data)

                await sock.sendMessage(m.chat, {
                    audio: audioBuffer,
                    mimetype: 'audio/mpeg',
                    fileName: `${title}.mp3`,
                    ptt: false,
                    contextInfo: saluranCtx()
                }, { quoted: m })

                await m.react('✅').catch(() => {})
                return
            } catch (err) {
                await m.react('❌').catch(() => {})
                return m.reply(`❌ *Gagal mengunduh audio YouTube:*\n\n_${err.message}_`)
            }
        }
    }

    // ── 2. JIKA USER REPLY / KIRIM VIDEO ATAU VOICE NOTE ──
    let isVideo = false
    let targetMsg = null

    const selfIsVideo = m.isVideo || m.type === 'videoMessage' || m.message?.videoMessage
    const selfIsAudio = m.isAudio || m.type === 'audioMessage' || m.message?.audioMessage
    const quotedIsVideo = m.quoted && (
        m.quoted.isVideo ||
        m.quoted.type === 'videoMessage' ||
        m.quoted.mtype === 'videoMessage' ||
        m.quoted.message?.videoMessage
    )
    const quotedIsAudio = m.quoted && (
        m.quoted.isAudio ||
        m.quoted.type === 'audioMessage' ||
        m.quoted.mtype === 'audioMessage' ||
        m.quoted.message?.audioMessage
    )

    if (selfIsVideo) {
        isVideo = true
        targetMsg = m
    } else if (selfIsAudio) {
        targetMsg = m
    } else if (quotedIsVideo) {
        isVideo = true
        targetMsg = m.quoted
    } else if (quotedIsAudio) {
        targetMsg = m.quoted
    }

    if (!targetMsg) {
        return m.reply(
            `❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ᴍᴇᴅɪᴀ*\n\n` +
            `> Tidak ada video, voice note, atau link YouTube yang terdeteksi!\n\n` +
            `*Cara penggunaan:*\n` +
            `> 1. Kirim video dengan caption \`${m.prefix}toaudio\`\n` +
            `> 2. Reply video / VN dengan perintah \`${m.prefix}toaudio\`\n` +
            `> 3. Ketik \`${m.prefix}toaudio <link youtube>\``
        )
    }

    await m.react('🕕').catch(() => {})
    await m.reply(`🕕 *ᴍᴇᴍᴘʀᴏsᴇs...*\n\n> Mengekstrak audio ke format MP3 192kbps...`)

    const tmpDir = os.tmpdir()
    const randTag = `${Date.now()}_${Math.random().toString(36).slice(2)}`
    const ext = isVideo ? 'mp4' : 'ogg'
    const inputPath = path.join(tmpDir, `toaudio_in_${randTag}.${ext}`)
    const outputPath = path.join(tmpDir, `toaudio_out_${randTag}.mp3`)

    try {
        const buffer = await downloadMediaBuffer(targetMsg, sock)

        if (!buffer || buffer.length === 0) {
            await m.react('❌').catch(() => {})
            return m.reply(
                `❌ *ɢᴀɢᴀʟ*\n\n` +
                `> Gagal mengunduh media dari WhatsApp.\n` +
                `> Media mungkin sudah kedaluwarsa atau ditarik pengirim.`
            )
        }

        await fs.promises.writeFile(inputPath, buffer)

        // Konversi langsung via FFmpeg spawn
        await convertToMp3(inputPath, outputPath)

        if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size < 1024) {
            await m.react('❌').catch(() => {})
            return m.reply(
                `❌ *ᴋᴏɴᴠᴇʀsɪ ɢᴀɢᴀʟ*\n\n` +
                `> Gagal mengekstrak audio dari media.\n` +
                `> Pastikan file video/audio tidak korup.`
            )
        }

        const audioBuffer = await fs.promises.readFile(outputPath)

        await sock.sendMessage(
            m.chat,
            {
                audio: audioBuffer,
                mimetype: 'audio/mpeg',
                fileName: 'audio.mp3',
                ptt: false,
                contextInfo: saluranCtx()
            },
            { quoted: m }
        )

        await m.react('✅').catch(() => {})
    } catch (error) {
        console.error('[TOAUDIO ERROR]', error)
        await m.react('❌').catch(() => {})
        await m.reply(
            `❌ *ᴇʀʀᴏʀ*\n\n` +
            `> Terjadi kesalahan saat memproses audio:\n` +
            `> _${error.message}_`
        )
    } finally {
        fs.promises.unlink(inputPath).catch(() => {})
        fs.promises.unlink(outputPath).catch(() => {})
    }
}

export { pluginConfig as config, handler }
