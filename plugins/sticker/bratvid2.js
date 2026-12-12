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
    name: 'bratvid2',
    alias: ['bratv2', 'bratpro'],
    category: 'sticker',
    description: 'Animasi stiker modern profesional background hidup + font besar typewriter khas bot design',
    usage: '.bratvid2 <teks>',
    example: '.bratvid2 Modern AI Bot',
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

/**
 * Split text into wrapped lines for a given font size
 */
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

/**
 * Find best large font size so full text fits nicely inside the modern card
 */
function calculateLayout(text, maxWidth, maxHeight) {
    const dummy = createCanvas(512, 512)
    const ctx = dummy.getContext('2d')

    let fontSize = 80
    const minFontSize = 24

    while (fontSize > minFontSize) {
        ctx.font = `900 ${fontSize}px sans-serif`
        const lines = wrapText(ctx, text, maxWidth)
        const lineHeight = fontSize * 1.25
        const totalHeight = lines.length * lineHeight

        const widest = Math.max(...lines.map(l => ctx.measureText(l).width))
        if (widest <= maxWidth && totalHeight <= maxHeight) {
            return { fontSize, lines, lineHeight, totalHeight }
        }
        fontSize -= 3
    }

    ctx.font = `900 ${minFontSize}px sans-serif`
    const lines = wrapText(ctx, text, maxWidth)
    const lineHeight = minFontSize * 1.25
    return { fontSize: minFontSize, lines, lineHeight, totalHeight: lines.length * lineHeight }
}

/**
 * Draw rounded rectangle helper
 */
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
}

/**
 * Generate modern professional living-background animated typewriter
 */
async function generateBratvid2(fullText) {
    const text = fullText.trim()
    if (!text) throw new Error('Teks tidak boleh kosong')

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'bratvid2-'))

    try {
        const size = 512
        const cardMargin = 28
        const cardWidth = size - cardMargin * 2
        const cardHeight = size - cardMargin * 2

        const textPaddingX = 35
        const textPaddingTop = 85
        const textPaddingBottom = 35
        const maxTextWidth = cardWidth - textPaddingX * 2
        const maxTextHeight = cardHeight - textPaddingTop - textPaddingBottom

        const { fontSize, lines, lineHeight, totalHeight } = calculateLayout(text, maxTextWidth, maxTextHeight)

        // Starting Y inside the card (vertically centered in text area)
        const textStartY = cardMargin + textPaddingTop + Math.max(0, (maxTextHeight - totalHeight) / 2)
        const textStartX = cardMargin + textPaddingX

        // Precompute line character ranges so typewriter is strictly stable
        let runningCharCount = 0
        const lineMeta = lines.map(lineStr => {
            const start = runningCharCount
            runningCharCount += lineStr.length + 1
            return {
                text: lineStr,
                startChar: start,
                endChar: start + lineStr.length
            }
        })

        const totalChars = text.length
        const step = totalChars <= 28 ? 1 : Math.ceil(totalChars / 28)

        const charCounts = []
        for (let c = 1; c <= totalChars; c += step) {
            charCounts.push(c)
        }
        if (charCounts[charCounts.length - 1] !== totalChars) {
            charCounts.push(totalChars)
        }

        // We'll add 8 hold frames at the end to create a breathing living background + blinking cursor effect
        const totalHoldFrames = 8
        const totalFramesCount = charCounts.length + totalHoldFrames

        const frames = []
        const canvas = createCanvas(size, size)
        const ctx = canvas.getContext('2d')

        for (let frameIdx = 0; frameIdx < totalFramesCount; frameIdx++) {
            const t = frameIdx / totalFramesCount // 0.0 to 1.0 (smooth loop cycle)
            const isHoldFrame = frameIdx >= charCounts.length
            const visibleChars = isHoldFrame ? totalChars : charCounts[frameIdx]

            // 1. BASE DEEP DARK BACKGROUND (Bot Design)
            ctx.fillStyle = '#060911'
            ctx.fillRect(0, 0, size, size)

            // 2. LIVING AMBIENT ORB 1 (Cyber Emerald)
            const ox1 = 140 + Math.sin(t * Math.PI * 2) * 80
            const oy1 = 150 + Math.cos(t * Math.PI * 2) * 60
            const g1 = ctx.createRadialGradient(ox1, oy1, 10, ox1, oy1, 260)
            g1.addColorStop(0, 'rgba(16, 185, 129, 0.32)')
            g1.addColorStop(0.5, 'rgba(16, 185, 129, 0.12)')
            g1.addColorStop(1, 'rgba(16, 185, 129, 0)')
            ctx.fillStyle = g1
            ctx.fillRect(0, 0, size, size)

            // 3. LIVING AMBIENT ORB 2 (Electric Cyan / Indigo)
            const ox2 = 370 - Math.sin(t * Math.PI * 2) * 80
            const oy2 = 360 + Math.sin(t * Math.PI * 2) * 70
            const g2 = ctx.createRadialGradient(ox2, oy2, 10, ox2, oy2, 250)
            g2.addColorStop(0, 'rgba(6, 182, 212, 0.28)')
            g2.addColorStop(0.5, 'rgba(99, 102, 241, 0.10)')
            g2.addColorStop(1, 'rgba(6, 182, 212, 0)')
            ctx.fillStyle = g2
            ctx.fillRect(0, 0, size, size)

            // 4. SUBTLE TECH SCANLINES / GRID
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)'
            ctx.lineWidth = 1
            for (let y = 0; y < size; y += 32) {
                ctx.beginPath()
                ctx.moveTo(0, y)
                ctx.lineTo(size, y)
                ctx.stroke()
            }

            // 5. MODERN GLASSMORPHISM CARD CONTAINER
            ctx.save()
            roundRect(ctx, cardMargin, cardMargin, cardWidth, cardHeight, 22)
            ctx.fillStyle = 'rgba(15, 23, 42, 0.55)'
            ctx.fill()

            // Card glowing border pulse
            const borderAlpha = 0.35 + 0.20 * Math.sin(t * Math.PI * 2)
            ctx.strokeStyle = `rgba(16, 185, 129, ${borderAlpha})`
            ctx.lineWidth = 2.5
            ctx.stroke()
            ctx.restore()

            // Corner tech accents
            ctx.strokeStyle = '#10b981'
            ctx.lineWidth = 3
            // Top-left
            ctx.beginPath()
            ctx.moveTo(cardMargin + 8, cardMargin + 25)
            ctx.lineTo(cardMargin + 8, cardMargin + 8)
            ctx.lineTo(cardMargin + 25, cardMargin + 8)
            ctx.stroke()
            // Bottom-right
            ctx.beginPath()
            ctx.moveTo(cardMargin + cardWidth - 25, cardMargin + cardHeight - 8)
            ctx.lineTo(cardMargin + cardWidth - 8, cardMargin + cardHeight - 8)
            ctx.lineTo(cardMargin + cardWidth - 8, cardMargin + cardHeight - 25)
            ctx.stroke()

            // 6. BOT DESIGN HEADER & STATUS BADGE
            // Status Dot
            ctx.fillStyle = '#10b981'
            ctx.beginPath()
            ctx.arc(cardMargin + 24, cardMargin + 32, 5, 0, Math.PI * 2)
            ctx.fill()

            // Header text
            ctx.font = 'bold 13px sans-serif'
            ctx.fillStyle = '#10b981'
            ctx.textAlign = 'left'
            ctx.textBaseline = 'middle'
            ctx.fillText('MZKYZAK AI', cardMargin + 35, cardMargin + 32)

            // Right header badge
            ctx.font = 'bold 11px sans-serif'
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
            ctx.textAlign = 'right'
            ctx.fillText('LIVE // TYPEWRITER', cardMargin + cardWidth - 20, cardMargin + 32)

            // Divider Line
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(cardMargin + 16, cardMargin + 50)
            ctx.lineTo(cardMargin + cardWidth - 16, cardMargin + 50)
            ctx.stroke()

            // 7. PROFESSIONAL HIGH-IMPACT TYPOGRAPHY
            ctx.font = `900 ${fontSize}px sans-serif`
            ctx.textAlign = 'left'
            ctx.textBaseline = 'top'

            let curY = textStartY
            let cursorX = textStartX
            let cursorY = textStartY
            let cursorH = fontSize * 0.95

            for (const lm of lineMeta) {
                if (visibleChars <= lm.startChar) {
                    curY += lineHeight
                    continue
                }

                const charsForThisLine = Math.min(lm.text.length, visibleChars - lm.startChar)
                const partialText = lm.text.slice(0, charsForThisLine)

                // Text shadow glow
                ctx.save()
                ctx.shadowColor = 'rgba(16, 185, 129, 0.45)'
                ctx.shadowBlur = 14
                ctx.fillStyle = '#ffffff'
                ctx.fillText(partialText, textStartX, curY)
                ctx.restore()

                // Calculate cursor position at end of active typed text
                if (charsForThisLine > 0 && (visibleChars <= lm.endChar || lm === lineMeta[lineMeta.length - 1])) {
                    cursorX = textStartX + ctx.measureText(partialText).width + 3
                    cursorY = curY + (lineHeight - cursorH) / 2
                }

                curY += lineHeight
            }

            // 8. ACTIVE BLINKING TYPEWRITER CURSOR
            // Cursor blinks during hold or stays visible during active typing
            const showCursor = !isHoldFrame || (frameIdx % 2 === 0)
            if (showCursor) {
                ctx.save()
                ctx.fillStyle = '#10b981'
                ctx.shadowColor = 'rgba(16, 185, 129, 0.9)'
                ctx.shadowBlur = 10
                ctx.fillRect(cursorX, cursorY, Math.max(4, fontSize * 0.12), cursorH)
                ctx.restore()
            }

            const framePath = path.join(tmpDir, `f_${String(frameIdx).padStart(5, '0')}.png`)
            writeFileSync(framePath, canvas.toBuffer('image/png'))

            // Typing frames: 0.09s, hold frames: 0.18s each
            const frameDuration = isHoldFrame ? 0.20 : 0.09
            frames.push({ path: framePath, duration: frameDuration })
        }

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
            '-y',
            '-f', 'concat',
            '-safe', '0',
            '-i', concatPath,
            '-vf', 'fps=12,scale=512:512:flags=lanczos',
            '-vcodec', 'libwebp',
            '-lossless', '0',
            '-qscale', '75',
            '-loop', '0',
            '-an',
            outPath
        ])

        const webpBuffer = readFileSync(outPath)
        return webpBuffer
    } finally {
        try {
            rmSync(tmpDir, { recursive: true, force: true })
        } catch {}
    }
}

async function handler(m, { sock, text }) {
    try {
        const input = text || (m.args && m.args.join(' ')) || ''
        if (!input.trim()) {
            await m.react('❌')
            return m.reply(`⚡ *BRAT VIDEO V2 (PRO MODERN)*\n\n> Masukkan teks untuk stiker modern living background!\n\n*Contoh:* \`${m.prefix}bratvid2 Modern AI Bot\``)
        }

        await m.react('🕒')

        const webpRaw = await generateBratvid2(input)
        if (!webpRaw) throw new Error('Gagal merender stiker bratvid2')

        const packname = config.sticker?.packname || DEFAULT_METADATA.packname || 'MZKYZAK'
        const author = config.sticker?.author || DEFAULT_METADATA.author || 'Bot'

        let finalWebp = webpRaw
        try {
            finalWebp = await addExifToWebp(webpRaw, { packname, author })
        } catch (e) {
            console.error('[bratvid2] EXIF error:', e.message)
        }

        await sock.sendMessage(m.chat, { sticker: finalWebp }, { quoted: m })
        await m.react('✨')
    } catch (e) {
        console.error('[bratvid2] Error:', e)
        await m.react('❌')
        m.reply(`Gagal membuat stiker bratvid2: ${e.message || e}`)
    }
}

export { pluginConfig as config, handler }
