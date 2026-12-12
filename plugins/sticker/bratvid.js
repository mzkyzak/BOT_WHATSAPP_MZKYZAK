import { createCanvas } from '@napi-rs/canvas'
import { writeFileSync, mkdtempSync, rmSync, readFileSync } from 'fs'
import path from 'path'
import os from 'os'
import { execFile } from 'child_process'
import { promisify } from 'util'
import ffmpegPath from 'ffmpeg-static'
import config from '../../config.js'
import { addExifToWebp, DEFAULT_METADATA } from '../../src/lib/mzkyzak-exif.js'

const execFileAsync = promisify(execFile)

const pluginConfig = {
    name: ['bratvid', 'bratgif', 'bratvid1'],
    alias: [],
    category: 'sticker',
    description: 'Animasi stiker brat typewriter loop berwarna font besar',
    usage: '.bratvid <teks>',
    example: '.bratvid Halo Guys',
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

// Color themes yang bisa di-rotate
const COLOR_THEMES = [
    { bg1: '#8b5cf6', bg2: '#ec4899', text: '#ffffff' },  // Ungu-Pink
    { bg1: '#06b6d4', bg2: '#3b82f6', text: '#ffffff' },  // Cyan-Biru
    { bg1: '#10b981', bg2: '#059669', text: '#ffffff' },  // Emerald
    { bg1: '#f59e0b', bg2: '#ef4444', text: '#ffffff' },  // Kuning-Merah
    { bg1: '#8ace00', bg2: '#22c55e', text: '#000000' },  // Brat Green klasik
]

function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ')
    const lines = []
    let currentLine = ''
    for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word
        if (ctx.measureText(testLine).width > maxWidth && currentLine) {
            lines.push(currentLine)
            currentLine = word
        } else {
            currentLine = testLine
        }
    }
    if (currentLine) lines.push(currentLine)
    return lines
}

function calculateLayout(text, maxWidth, maxHeight) {
    const dummy = createCanvas(512, 512)
    const ctx = dummy.getContext('2d')

    // Start dari font BESAR
    let fontSize = 110
    const minFontSize = 32

    while (fontSize > minFontSize) {
        ctx.font = `900 ${fontSize}px sans-serif`
        const lines = wrapText(ctx, text, maxWidth)
        const lineHeight = fontSize * 1.15
        const totalHeight = lines.length * lineHeight
        const widest = Math.max(...lines.map(l => ctx.measureText(l).width))
        if (widest <= maxWidth && totalHeight <= maxHeight) {
            return { fontSize, lines, lineHeight, totalHeight }
        }
        fontSize -= 4
    }

    ctx.font = `900 ${minFontSize}px sans-serif`
    const lines = wrapText(ctx, text, maxWidth)
    const lineHeight = minFontSize * 1.15
    return { fontSize: minFontSize, lines, lineHeight, totalHeight: lines.length * lineHeight }
}

async function generateBratvid(fullText) {
    const text = fullText.trim()
    if (!text) throw new Error('Teks tidak boleh kosong')

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'bratvid-'))

    try {
        const size = 512
        const margin = 40
        const maxWidth = size - margin * 2
        const maxHeight = size - margin * 2

        const { fontSize, lines, lineHeight, totalHeight } = calculateLayout(text, maxWidth, maxHeight)
        const startY = margin + Math.max(0, (maxHeight - totalHeight) / 2)

        // Pilih theme warna random
        const theme = COLOR_THEMES[Math.floor(Math.random() * COLOR_THEMES.length)]

        let runningCharCount = 0
        const lineMeta = lines.map(lineStr => {
            const start = runningCharCount
            runningCharCount += lineStr.length + 1
            return { text: lineStr, startChar: start, endChar: start + lineStr.length }
        })

        const totalChars = text.length
        const step = totalChars <= 30 ? 1 : Math.ceil(totalChars / 30)

        const charCounts = []
        for (let c = 1; c <= totalChars; c += step) charCounts.push(c)
        if (charCounts[charCounts.length - 1] !== totalChars) charCounts.push(totalChars)

        const frames = []
        const canvas = createCanvas(size, size)
        const ctx = canvas.getContext('2d')

        for (let idx = 0; idx < charCounts.length; idx++) {
            const visibleChars = charCounts[idx]

            // === BACKGROUND GRADIENT BERWARNA ===
            const grad = ctx.createLinearGradient(0, 0, size, size)
            grad.addColorStop(0, theme.bg1)
            grad.addColorStop(1, theme.bg2)
            ctx.fillStyle = grad
            ctx.fillRect(0, 0, size, size)

            // Subtle noise/texture overlay
            ctx.fillStyle = 'rgba(255,255,255,0.06)'
            for (let y = 0; y < size; y += 4) {
                for (let x = 0; x < size; x += 4) {
                    if (Math.random() > 0.7) {
                        ctx.fillRect(x, y, 2, 2)
                    }
                }
            }

            // === FONT BESAR TEBAL ===
            ctx.font = `900 ${fontSize}px sans-serif`
            ctx.textAlign = 'left'
            ctx.textBaseline = 'top'

            let curY = startY
            for (const lm of lineMeta) {
                if (visibleChars <= lm.startChar) {
                    curY += lineHeight
                    continue
                }
                const charsForThisLine = Math.min(lm.text.length, visibleChars - lm.startChar)
                const partialText = lm.text.slice(0, charsForThisLine)

                // Text shadow (gelap di belakang)
                ctx.fillStyle = 'rgba(0,0,0,0.25)'
                ctx.fillText(partialText, margin + 3, curY + 3)

                // Teks utama (putih/hitam tergantung tema)
                ctx.fillStyle = theme.text
                ctx.fillText(partialText, margin, curY)

                curY += lineHeight
            }

            const framePath = path.join(tmpDir, `f_${String(idx).padStart(5, '0')}.png`)
            writeFileSync(framePath, canvas.toBuffer('image/png'))
            frames.push({ path: framePath, duration: 0.09 })
        }

        // Hold frame full text
        frames.push({ path: frames[frames.length - 1].path, duration: 1.5 })

        // Build concat.txt
        const manifestLines = []
        for (const f of frames) {
            manifestLines.push(`file '${f.path.replace(/'/g, "'\\''")}'`)
            manifestLines.push(`duration ${f.duration}`)
        }
        manifestLines.push(`file '${frames[frames.length - 1].path.replace(/'/g, "'\\''")}'`)

        const concatPath = path.join(tmpDir, 'concat.txt')
        writeFileSync(concatPath, manifestLines.join('\n'))

        const outPath = path.join(tmpDir, 'output.webp')
        await execFileAsync(ffmpegPath, [
            '-y', '-f', 'concat', '-safe', '0', '-i', concatPath,
            '-vf', 'fps=12,scale=512:512:flags=lanczos',
            '-vcodec', 'libwebp', '-lossless', '0', '-qscale', '75',
            '-loop', '0', '-an',
            outPath
        ])

        return readFileSync(outPath)
    } finally {
        try { rmSync(tmpDir, { recursive: true, force: true }) } catch {}
    }
}

async function handler(m, { sock, text }) {
    try {
        const input = text || (m.args && m.args.join(' ')) || ''
        if (!input.trim()) {
            await m.react('❌')
            return m.reply(`🎬 *BRAT VIDEO (TYPEWRITER)*\n\n> Masukkan teks!\n\n*Contoh:* \`${m.prefix}bratvid Halo Guys\``)
        }

        await m.react('🕒')

        const webpRaw = await generateBratvid(input)
        if (!webpRaw) throw new Error('Gagal merender stiker')

        const packname = config.sticker?.packname || DEFAULT_METADATA.packname || 'MZKYZAK'
        const author = config.sticker?.author || DEFAULT_METADATA.author || 'Bot'

        let finalWebp = webpRaw
        try {
            finalWebp = await addExifToWebp(webpRaw, { packname, author })
        } catch (e) {
            console.error('[bratvid] EXIF error:', e.message)
        }

        await sock.sendMessage(m.chat, { sticker: finalWebp }, { quoted: m })
        await m.react('✨')
    } catch (e) {
        console.error('[bratvid] Error:', e)
        await m.react('❌')
        m.reply(`Gagal: ${e.message || e}`)
    }
}

export { pluginConfig as config, handler }
