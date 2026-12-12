import sharp from 'sharp'
import { Canvas, Image } from 'skia-canvas'
import { downloadContentFromMessage } from 'mzkyzak'
import te from '../../src/lib/mzkyzak-error.js'

const pluginConfig = {
    name: 'topdf',
    alias: ['imgtopdf', 'imagetopdf', 'pdf', 'image2pdf', 'img2pdf'],
    category: 'tools',
    description: 'Mengubah foto / gambar menjadi dokumen PDF',
    usage: '.topdf [nama_file] (reply atau kirim gambar)',
    example: '.topdf catatan_tugas',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

function formatSize(bytes) {
    if (!bytes || bytes === 0) return '0 B'
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + ' MB'
    if (bytes >= 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return bytes + ' B'
}

async function handler(m, { sock }) {
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || q.mimetype || q.mediaType || ''
    
    const isImageDirect = m.isImage || m.type === 'imageMessage' || !!m.message?.imageMessage
    const isQuotedImage = m.quoted && (
        m.quoted.isImage || 
        m.quoted.type === 'imageMessage' || 
        m.quoted.mtype === 'imageMessage' || 
        !!m.quoted.message?.imageMessage
    )
    const isQuotedSticker = m.quoted && (
        m.quoted.isSticker || 
        m.quoted.type === 'stickerMessage' || 
        m.quoted.mtype === 'stickerMessage' || 
        !!m.quoted.message?.stickerMessage
    )
    const isImageMime = /image\/(jpeg|png|webp|jpg)/i.test(mime) || /image/i.test(mime)

    if (!isImageDirect && !isQuotedImage && !isQuotedSticker && !isImageMime) {
        return m.reply(
            `📄 *ɪᴍᴀɢᴇ ᴛᴏ ᴘᴅꜰ*\n\n` +
            `> Kirim gambar dengan caption \`${m.prefix}topdf\`\n` +
            `> Atau balas/reply gambar dengan \`${m.prefix}topdf [nama_file]\`\n\n` +
            `*Contoh:* \`${m.prefix}topdf tugas_sekolah\``
        )
    }

    await m.react('🕕')

    try {
        let buffer = null

        // 1. Coba download lewat fungsi bawaan
        if (m.quoted && typeof m.quoted.download === 'function') {
            buffer = await m.quoted.download()
        } else if (typeof m.download === 'function') {
            buffer = await m.download()
        }

        // 2. Fallback manual Baileys bila buffer kosong
        if (!buffer || buffer.length === 0) {
            const rawMsg = m.quoted?.message || m.message || {}
            const targetMsg = rawMsg.imageMessage || 
                              rawMsg.viewOnceMessage?.message?.imageMessage || 
                              rawMsg.viewOnceMessageV2?.message?.imageMessage || 
                              rawMsg.stickerMessage ||
                              (rawMsg.documentMessage && /image/i.test(rawMsg.documentMessage?.mimetype) ? rawMsg.documentMessage : null)

            if (targetMsg && (targetMsg.mediaKey || targetMsg.url)) {
                const streamType = rawMsg.stickerMessage ? 'sticker' : (rawMsg.documentMessage ? 'document' : 'image')
                const stream = await downloadContentFromMessage(targetMsg, streamType)
                const chunks = []
                for await (const chunk of stream) chunks.push(chunk)
                buffer = Buffer.concat(chunks)
            }
        }

        if (!buffer || buffer.length === 0) {
            await m.react('❌')
            return m.reply('❌ Gagal mengunduh gambar. Pastikan gambar masih tersedia dan tidak kadaluarsa.')
        }

        // Putar otomatis orientasi berdasarkan metadata EXIF dan normalisasi ke PNG/JPEG
        const rotatedBuffer = await sharp(buffer)
            .rotate()
            .toBuffer()

        const meta = await sharp(rotatedBuffer).metadata()
        const width = meta.width || 800
        const height = meta.height || 1100

        // Buat kanvas seukuran gambar dan render ke PDF
        const canvas = new Canvas(width, height)
        const ctx = canvas.getContext('2d')

        // Background putih untuk dokumen PDF bersih (terutama jika ada transparansi PNG/WebP)
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, width, height)

        const img = new Image()
        img.src = rotatedBuffer
        ctx.drawImage(img, 0, 0, width, height)

        const pdfBuffer = await canvas.toBuffer('pdf')

        if (!pdfBuffer || pdfBuffer.length === 0) {
            throw new Error('Gagal menghasilkan buffer PDF.')
        }

        // Tentukan nama file dari argumen pengguna
        let rawName = (m.text || '').trim().replace(/[/\\?%*:|"<>]/g, '').trim()
        if (!rawName) {
            rawName = `Dokumen_${Date.now()}`
        }
        const fileName = rawName.toLowerCase().endsWith('.pdf') ? rawName : `${rawName}.pdf`

        const caption = 
            `📄 *ɪᴍᴀɢᴇ ᴛᴏ ᴘᴅꜰ*\n\n` +
            ` ⋄ *Nama File* : ${fileName}\n` +
            ` ⋄ *Dimensi* : ${width} × ${height} px\n` +
            ` ⋄ *Ukuran* : ${formatSize(pdfBuffer.length)}\n` +
            ` ⋄ *Halaman* : 1 Halaman\n\n` +
            `> Berhasil mengubah gambar menjadi dokumen PDF.`

        try {
            await sock.sendMedia(m.chat, pdfBuffer, caption, m, {
                type: 'document',
                fileName: fileName,
                mimetype: 'application/pdf',
                contextInfo: {
                    forwardingScore: 99,
                    isForwarded: true
                }
            })
        } catch {
            await sock.sendMessage(m.chat, {
                document: pdfBuffer,
                fileName: fileName,
                mimetype: 'application/pdf',
                caption: caption
            }, { quoted: m })
        }

        await m.react('✅')

    } catch (error) {
        console.error('[TOPDF ERROR]:', error)
        await m.react('☢')
        await m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }
export default handler
