import AdmZip from 'adm-zip'
import { createRequire } from 'module'
import { downloadContentFromMessage } from 'mzkyzak'
import te from '../../src/lib/mzkyzak-error.js'

const require = createRequire(import.meta.url)
let PDFParse
try {
    const pdfModule = require('pdf-parse')
    PDFParse = pdfModule.PDFParse || pdfModule
} catch {
    PDFParse = null
}

const pluginConfig = {
    name: 'toword',
    alias: ['word', 'docx', 'doc', 'pdf2word', 'pdftoword', 'maketoword', 'createrword', 'text2word'],
    category: 'tools',
    description: 'Mengubah teks atau file PDF menjadi dokumen Microsoft Word (.docx)',
    usage: '.toword <teks> atau reply PDF/teks dengan .toword [nama_file]',
    example: '.toword *JUDUL ARTIKEL*\nIni teks isi dokumen...',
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

function escapeXml(str) {
    if (!str) return ''
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;')
}

/**
 * Parsing inline formatting seperti *tebal*, _miring_, ~coret~, `kode`
 */
function parseInlineRuns(text, isHeading = false) {
    const tokens = text.match(/(\*[^*]+\*|_[^_]+_|~[^~]+~|`[^`]+`|[^*_~`]+)/g) || [text]
    let runsXml = ''

    for (const token of tokens) {
        let isBold = isHeading
        let isItalic = false
        let isStrike = false
        let isCode = false
        let content = token

        if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
            isBold = true
            content = token.slice(1, -1)
        } else if (token.startsWith('_') && token.endsWith('_') && token.length > 2) {
            isItalic = true
            content = token.slice(1, -1)
        } else if (token.startsWith('~') && token.endsWith('~') && token.length > 2) {
            isStrike = true
            content = token.slice(1, -1)
        } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
            isCode = true
            content = token.slice(1, -1)
        }

        const rPrElements = []
        if (isHeading) {
            rPrElements.push('<w:sz w:val="32"/><w:szCs w:val="32"/>')
            rPrElements.push('<w:color w:val="000000"/>')
        }
        if (isBold) {
            rPrElements.push('<w:b/><w:bCs/>')
        }
        if (isItalic) {
            rPrElements.push('<w:i/><w:iCs/>')
        }
        if (isStrike) {
            rPrElements.push('<w:strike/>')
        }
        if (isCode) {
            rPrElements.push('<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>')
            rPrElements.push('<w:color w:val="C7254E"/>')
        }

        const rPr = rPrElements.join('')
        runsXml += `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}<w:t xml:space="preserve">${escapeXml(content)}</w:t></w:r>`
    }

    return runsXml
}

/**
 * Konversi teks mentah menjadi Buffer file DOCX
 */
function createDocxBuffer(rawText) {
    const lines = rawText.split(/\r?\n/)
    let paragraphsXml = ''

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()

        if (!line) {
            // Spasi jeda antar paragraf
            paragraphsXml += `<w:p><w:pPr><w:spacing w:after="120"/></w:pPr></w:p>`
            continue
        }

        // Deteksi Judul:
        // 1. Diawali & diakhiri tanda bintang penuh (*helo* atau *JUDUL DOKUMEN*)
        // 2. Format markdown (# Judul atau ## Judul)
        // 3. Teks kapital semua (ALL CAPS) dengan panjang minimal 3 karakter
        const isMarkdownHeading = /^#{1,4}\s+/.test(line)
        const isFullStar = /^\*[^*]+\*$/.test(line)
        const isAllCaps = line.length >= 3 && /^[A-Z0-9\s.,!?:;'"\-—()]+$/.test(line) && /[A-Z]/.test(line)

        const isHeading = isMarkdownHeading || isFullStar || isAllCaps

        let cleanText = line
        if (isMarkdownHeading) {
            cleanText = line.replace(/^#{1,4}\s+/, '')
        } else if (isFullStar) {
            cleanText = line.slice(1, -1)
        }

        if (isHeading) {
            paragraphsXml += `
            <w:p>
              <w:pPr>
                <w:spacing w:before="240" w:after="140"/>
                <w:jc w:val="center"/>
              </w:pPr>
              ${parseInlineRuns(cleanText, true)}
            </w:p>`
        } else {
            const isBullet = /^[-*•]\s+/.test(line) || /^\d+\.\s+/.test(line)
            paragraphsXml += `
            <w:p>
              <w:pPr>
                <w:spacing w:after="140" w:line="276" w:lineRule="auto"/>
                ${isBullet ? '<w:ind w:left="400"/>' : '<w:jc w:val="both"/>'}
              </w:pPr>
              ${parseInlineRuns(line, false)}
            </w:p>`
        }
    }

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="24"/>
        <w:szCs w:val="24"/>
        <w:color w:val="1A1A1A"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
</w:styles>`

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphsXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`

    const zip = new AdmZip()
    zip.addFile('[Content_Types].xml', Buffer.from(contentTypes, 'utf8'))
    zip.addFile('_rels/.rels', Buffer.from(rels, 'utf8'))
    zip.addFile('word/_rels/document.xml.rels', Buffer.from(docRels, 'utf8'))
    zip.addFile('word/styles.xml', Buffer.from(stylesXml, 'utf8'))
    zip.addFile('word/document.xml', Buffer.from(docXml, 'utf8'))

    return zip.toBuffer()
}

async function handler(m, { sock }) {
    const q = m.quoted ? m.quoted : m
    const rawMsg = q.msg || q || {}
    const mime = rawMsg.mimetype || q.mimetype || ''
    const origFileName = rawMsg.fileName || q.fileName || q.filename || ''

    // Cek apakah pesan atau reply berupa dokumen PDF
    const isQuotedDoc = m.quoted && (m.quoted.isDocument || m.quoted.type === 'documentMessage' || !!m.quoted.message?.documentMessage)
    const isDirectDoc = m.isDocument || m.type === 'documentMessage' || !!m.message?.documentMessage
    const isPdf = (isQuotedDoc || isDirectDoc) && (/pdf/i.test(mime) || /\.pdf$/i.test(origFileName))

    let textToProcess = ''
    let customFileName = ''
    let isFromPdf = false
    let pdfPages = 0

    if (isPdf) {
        await m.react('🕕')

        let pdfBuffer = null
        if (m.quoted && typeof m.quoted.download === 'function') {
            pdfBuffer = await m.quoted.download()
        } else if (typeof m.download === 'function') {
            pdfBuffer = await m.download()
        }

        // Fallback manual Baileys download
        if (!pdfBuffer || pdfBuffer.length === 0) {
            const targetMsg = m.quoted?.message?.documentMessage || m.message?.documentMessage
            if (targetMsg && (targetMsg.mediaKey || targetMsg.url)) {
                const stream = await downloadContentFromMessage(targetMsg, 'document')
                const chunks = []
                for await (const chunk of stream) chunks.push(chunk)
                pdfBuffer = Buffer.concat(chunks)
            }
        }

        if (!pdfBuffer || pdfBuffer.length === 0) {
            await m.react('❌')
            return m.reply('❌ Gagal mendownload file PDF. Pastikan file PDF masih aktif di WhatsApp.')
        }

        if (!PDFParse) {
            await m.react('❌')
            return m.reply('❌ Modul pemroses PDF belum terpasang.')
        }

        try {
            const parser = new PDFParse({ data: pdfBuffer })
            await parser.load()
            const parsed = await parser.getText()
            pdfPages = parsed.total || (parsed.pages ? parsed.pages.length : 1)
            textToProcess = (parsed.text || '').replace(/-- \d+ of \d+ --/g, '').trim()
            isFromPdf = true
        } catch (err) {
            console.error('[PDF PARSE ERROR]:', err)
            await m.react('❌')
            return m.reply(`❌ Gagal membaca teks dari PDF: ${err.message}`)
        }

        if (!textToProcess || textToProcess.length === 0) {
            await m.react('❌')
            return m.reply('⚠️ Dokumen PDF ini kosong atau merupakan hasil scan foto tanpa teks digital yang dapat diekstrak.')
        }

        // Nama file custom jika ada teks setelah command
        customFileName = (m.text || '').trim()
        if (!customFileName && origFileName) {
            customFileName = origFileName.replace(/\.pdf$/i, '')
        }

    } else {
        // Mode teks biasa / reply teks
        const isQuotedText = m.quoted && (m.quoted.text || m.quoted.body)

        if (isQuotedText) {
            textToProcess = (m.quoted.text || m.quoted.body || '').trim()
            customFileName = (m.text || '').trim()
        } else {
            const fullText = (m.text || '').trim()
            if (!fullText) {
                return m.reply(
                    `📝 *ᴛᴇxᴛ / ᴘᴅꜰ ᴛᴏ ᴡᴏʀᴅ (.ᴅᴏᴄx)*\n\n` +
                    `> Kirim teks, reply pesan teks, atau *reply file PDF* untuk diubah menjadi file dokumen Word (.docx)!\n\n` +
                    `*Cara Pakai:* \n` +
                    `1. *Dari File PDF:* Reply dokumen PDF dengan \`${m.prefix}toword [nama_file]\`\n` +
                    `2. *Dari Teks:* \`${m.prefix}toword *helo*\\nIni isi dokumen...\`\n` +
                    `3. *Reply Teks:* Balas teks panjang dengan \`${m.prefix}toword [nama_file]\``
                )
            }

            if (fullText.includes('|')) {
                const parts = fullText.split('|')
                customFileName = parts[0].trim()
                textToProcess = parts.slice(1).join('|').trim()
            } else {
                textToProcess = fullText
            }
        }
    }

    if (!textToProcess) {
        return m.reply(`⚠️ Isi dokumen kosong, tidak ada teks yang dapat diproses!`)
    }

    await m.react('🕕')

    try {
        const docxBuffer = createDocxBuffer(textToProcess)

        if (!docxBuffer || docxBuffer.length === 0) {
            throw new Error('Gagal membuat buffer dokumen Word.')
        }

        // Tentukan nama file
        let cleanName = customFileName.replace(/[/\\?%*:|"<>]/g, '').trim()
        if (!cleanName) {
            const firstLine = textToProcess.split(/\r?\n/)[0].replace(/[*_#]/g, '').trim()
            if (firstLine && firstLine.length <= 25) {
                cleanName = firstLine.replace(/[/\\?%*:|"<>]/g, '').replace(/\s+/g, '_')
            } else {
                cleanName = `Dokumen_${Date.now()}`
            }
        }
        const fileName = cleanName.toLowerCase().endsWith('.docx') ? cleanName : `${cleanName}.docx`

        const wordCount = textToProcess.split(/\s+/).filter(Boolean).length
        const lineCount = textToProcess.split(/\r?\n/).filter(l => l.trim().length > 0).length

        const caption =
            `📝 *${isFromPdf ? 'ᴘᴅꜰ ᴛᴏ ᴡᴏʀᴅ (.ᴅᴏᴄx)' : 'ᴡᴏʀᴅ ᴅᴏᴄᴜᴍᴇɴᴛ (.ᴅᴏᴄx)'}*\n\n` +
            ` ⋄ *Nama File* : ${fileName}\n` +
            (isFromPdf ? ` ⋄ *Asal PDF* : ${pdfPages} Halaman\n` : '') +
            ` ⋄ *Jumlah Kata* : ${wordCount} kata\n` +
            ` ⋄ *Paragraf* : ${lineCount} baris\n` +
            ` ⋄ *Ukuran* : ${formatSize(docxBuffer.length)}\n\n` +
            `> Berhasil mengubah ${isFromPdf ? 'file PDF' : 'teks'} menjadi dokumen Word (.docx) yang bisa langsung diedit di Microsoft Word / Google Docs / WPS.`

        const docMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

        try {
            await sock.sendMedia(m.chat, docxBuffer, caption, m, {
                type: 'document',
                fileName: fileName,
                mimetype: docMime,
                contextInfo: {
                    forwardingScore: 99,
                    isForwarded: true
                }
            })
        } catch {
            await sock.sendMessage(m.chat, {
                document: docxBuffer,
                fileName: fileName,
                mimetype: docMime,
                caption: caption
            }, { quoted: m })
        }

        await m.react('✅')

    } catch (error) {
        console.error('[TOWORD ERROR]:', error)
        await m.react('☢')
        await m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }
export default handler
