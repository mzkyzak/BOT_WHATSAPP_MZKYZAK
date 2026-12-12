import { createRequire } from 'module'
const _require = createRequire(import.meta.url)
const ExcelJS = _require('exceljs')
import * as _tesseract from 'tesseract.js'
import { downloadContentFromMessage } from 'mzkyzak'
import { GPT5 } from '../../src/scraper/gpt5.js'
import gemini from '../../src/scraper/gemini.js'
import te from '../../src/lib/mzkyzak-error.js'

const pluginConfig = {
    name: 'toexcel',
    alias: ['toexel', 'excel', 'xlsx', 'tabletoexcel', 'ai2excel', 'imagetoexcel'],
    category: 'tools',
    description: 'Membuat file Excel (.xlsx) profesional dari teks, prompt AI, atau foto tabel dengan validasi AI',
    usage: '.toexcel <prompt/data> atau reply foto tabel dengan .toexcel [instruksi]',
    example: '.toexcel data penjualan 5 toko selama 3 bulan',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 8,
    energi: 2,
    isEnabled: true
}

function formatSize(bytes) {
    if (!bytes || bytes === 0) return '0 B'
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + ' MB'
    if (bytes >= 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return bytes + ' B'
}

/**
 * Panggil AI (GPT-5 / Gemini fallback) untuk memvalidasi dan menyusun data ke format JSON terstruktur
 */
async function callAiForTable(prompt) {
    const systemPrompt = 
`Kamu adalah asisten ahli data spreadsheet dan akuntan profesional.
Tugasmu adalah menghasilkan data tabel yang sangat rapi, akurat, dan valid dalam format JSON murni.
Format JSON HARUS PERSIS seperti ini:
{
  "title": "JUDUL DOKUMEN DALAM HURUF BESAR",
  "sheetName": "NamaSheetSingkat",
  "headers": ["Kolom 1", "Kolom 2", "Kolom 3", ...],
  "rows": [
    ["Nilai 1", 1000, "Ket 1"],
    ["Nilai 2", 2500, "Ket 2"]
  ],
  "hasTotal": true/false (true jika ada kolom angka yang cocok untuk dijumlahkan),
  "numericColIndices": [1] (indeks kolom angka berbasis 0 untuk diformat ribuan dan dijumlahkan)
}
PENTING:
- Angka pada rows HARUS berupa number murni (contoh: 1500000, BUKAN "Rp 1.500.000").
- Berikan hanya JSON valid tanpa teks pengantar atau penutup.`

    const fullPrompt = `${systemPrompt}\n\nPermintaan pengguna:\n${prompt}`

    // 1. Coba GPT-5
    try {
        const res = await GPT5(fullPrompt, { model: 'openai/gpt-4.1-nano-2025-04-14' })
        if (res && res.answer) {
            const parsed = extractJson(res.answer)
            if (parsed && Array.isArray(parsed.headers) && Array.isArray(parsed.rows)) {
                return parsed
            }
        }
    } catch (e) {
        console.warn('[TOEXCEL] GPT-5 error, mencoba fallback Gemini:', e?.message)
    }

    // 2. Fallback Gemini
    try {
        const gemRes = await gemini({ message: fullPrompt })
        if (gemRes && gemRes.text) {
            const parsed = extractJson(gemRes.text)
            if (parsed && Array.isArray(parsed.headers) && Array.isArray(parsed.rows)) {
                return parsed
            }
        }
    } catch (e) {
        console.warn('[TOEXCEL] Gemini fallback error:', e?.message)
    }

    throw new Error('Gagal memvalidasi data tabel dengan AI.')
}

/**
 * Ekstrak JSON dari respon teks AI
 */
function extractJson(text) {
    if (!text) return null
    try {
        const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim()
        // Cari blok kurung kurawal terluar
        const start = cleaned.indexOf('{')
        const end = cleaned.lastIndexOf('}')
        if (start !== -1 && end !== -1 && end > start) {
            const jsonStr = cleaned.slice(start, end + 1)
            return JSON.parse(jsonStr)
        }
        return JSON.parse(cleaned)
    } catch {
        return null
    }
}

/**
 * Buat file Excel profesional dengan styling modern
 */
async function generateProfessionalExcel(tableData) {
    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'MZKYZAK AI'
    workbook.created = new Date()

    const rawSheetName = (tableData.sheetName || 'Laporan Data').slice(0, 31).replace(/[*?:/\\[\\]]/g, '')
    const sheet = workbook.addWorksheet(rawSheetName || 'Sheet1', {
        views: [{ showGridLines: true }]
    })

    const title = tableData.title || 'LAPORAN DATA TABEL'
    const subtitle = `Dibuat & Divalidasi Otomatis oleh MZKYZAK AI • ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}`
    const headers = tableData.headers || ['No', 'Data']
    const rows = tableData.rows || []
    const hasTotal = Boolean(tableData.hasTotal && rows.length > 0)
    const numericCols = new Set(tableData.numericColIndices || [])

    const numCols = Math.max(headers.length, 1)
    const lastColLetter = String.fromCharCode(64 + Math.min(numCols, 26))

    // 1. Title Banner (Baris 1)
    sheet.mergeCells(`A1:${lastColLetter}1`)
    const titleCell = sheet.getCell('A1')
    titleCell.value = title
    titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FFFFFFFF' } }
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } } // Elegant Navy Blue
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
    sheet.getRow(1).height = 36

    // 2. Subtitle (Baris 2)
    sheet.mergeCells(`A2:${lastColLetter}2`)
    const subCell = sheet.getCell('A2')
    subCell.value = subtitle
    subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF64748B' } }
    subCell.alignment = { horizontal: 'center', vertical: 'middle' }
    sheet.getRow(2).height = 20

    // 3. Spacer (Baris 3)
    sheet.getRow(3).height = 10

    // 4. Header Row (Baris 4)
    const headerRow = sheet.getRow(4)
    headerRow.height = 28

    headers.forEach((h, idx) => {
        const cell = headerRow.getCell(idx + 1)
        cell.value = h
        cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } } // Royal Blue Header
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
        cell.border = {
            top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            bottom: { style: 'medium', color: { argb: 'FF1E3A8A' } },
            right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
        }
    })

    // 5. Data Rows (Mulai Baris 5)
    let currentRowIdx = 5
    rows.forEach((row, rIdx) => {
        const dataRow = sheet.getRow(currentRowIdx)
        dataRow.height = 22
        const isEven = rIdx % 2 === 0
        const bgColor = isEven ? 'FFFFFFFF' : 'FFF8FAFC' // Zebra striping

        row.forEach((val, cIdx) => {
            const cell = dataRow.getCell(cIdx + 1)
            const isNumericCol = numericCols.has(cIdx) || typeof val === 'number'

            // Parse angka jika format teks mengandung angka murni
            let parsedVal = val
            if (typeof val === 'string' && isNumericCol && !isNaN(Number(val.replace(/,/g, '')))) {
                parsedVal = Number(val.replace(/,/g, ''))
            }

            cell.value = parsedVal
            cell.font = { name: 'Calibri', size: 10.5, color: { argb: 'FF1E293B' } }
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } }
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
            }

            // Aturan perataan dan format angka akuntansi
            if (typeof parsedVal === 'number') {
                if (cIdx === 0 && (headers[0]?.toLowerCase() === 'no' || headers[0]?.toLowerCase() === 'id')) {
                    cell.alignment = { horizontal: 'center', vertical: 'middle' }
                } else if (Math.abs(parsedVal) >= 1000) {
                    cell.numFmt = '#,##0'
                    cell.alignment = { horizontal: 'right', vertical: 'middle' }
                } else {
                    cell.alignment = { horizontal: 'right', vertical: 'middle' }
                }
            } else {
                const str = String(parsedVal || '').trim()
                if (cIdx === 0 || (/^[A-Z0-9\-_]{1,10}$/i.test(str))) {
                    cell.alignment = { horizontal: 'center', vertical: 'middle' }
                } else {
                    cell.alignment = { horizontal: 'left', vertical: 'middle' }
                }
            }
        })

        currentRowIdx++
    })

    // 6. Summary / Total Row (Jika ada kolom numerik)
    if (hasTotal && currentRowIdx > 5) {
        const totalRow = sheet.getRow(currentRowIdx)
        totalRow.height = 26

        // Label TOTAL di kolom pertama
        totalRow.getCell(1).value = 'TOTAL KESELURUHAN'
        totalRow.getCell(1).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF1E293B' } }
        totalRow.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' }

        headers.forEach((h, cIdx) => {
            const cell = totalRow.getCell(cIdx + 1)
            cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF1E293B' } }
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } }
            cell.border = {
                top: { style: 'thin', color: { argb: 'FF94A3B8' } },
                bottom: { style: 'double', color: { argb: 'FF1E293B' } }
            }

            if (numericCols.has(cIdx) && cIdx > 0) {
                const colLetter = String.fromCharCode(65 + cIdx)
                cell.value = { formula: `SUM(${colLetter}5:${colLetter}${currentRowIdx - 1})` }
                cell.numFmt = '#,##0'
                cell.alignment = { horizontal: 'right', vertical: 'middle' }
            }
        })
    }

    // 7. Auto-fit Lebar Kolom
    sheet.columns.forEach((col) => {
        let maxLen = 12
        col.eachCell({ includeEmpty: false }, (cell, rowNum) => {
            if (rowNum > 2) { // Lewati baris judul banner
                const cellText = cell.value ? String(cell.value.formula || cell.value) : ''
                if (cellText.length > maxLen) maxLen = cellText.length
            }
        })
        col.width = Math.min(Math.max(maxLen + 4, 12), 45)
    })

    return await workbook.xlsx.writeBuffer()
}

async function handler(m, { sock }) {
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || q.mimetype || ''

    const isImageDirect = m.isImage || m.type === 'imageMessage' || !!m.message?.imageMessage
    const isQuotedImage = m.quoted && (
        m.quoted.isImage || 
        m.quoted.type === 'imageMessage' || 
        m.quoted.mtype === 'imageMessage' || 
        !!m.quoted.message?.imageMessage ||
        /image/i.test(mime)
    )

    let promptText = (m.text || '').trim()

    // ----------------------------------------------------
    // KASUS 1: INPUT DARI GAMBAR TABEL (OCR + AI VALIDASI)
    // ----------------------------------------------------
    if (isImageDirect || isQuotedImage) {
        await m.react('🕕')
        await m.reply('🔍 *ᴍᴇᴍʙᴀᴄᴀ ᴛᴀʙᴇʟ ᴅᴀʀɪ ɢᴀᴍʙᴀʀ...*\n\n> AI sedang mengekstrak dan memvalidasi struktur tabel...')

        let imgBuffer = null
        if (m.quoted && typeof m.quoted.download === 'function') {
            imgBuffer = await m.quoted.download()
        } else if (typeof m.download === 'function') {
            imgBuffer = await m.download()
        }

        if (!imgBuffer || imgBuffer.length === 0) {
            const rawMsg = m.quoted?.message || m.message || {}
            const target = rawMsg.imageMessage || rawMsg.viewOnceMessage?.message?.imageMessage || rawMsg.viewOnceMessageV2?.message?.imageMessage
            if (target) {
                const stream = await downloadContentFromMessage(target, 'image')
                const chunks = []
                for await (const chunk of stream) chunks.push(chunk)
                imgBuffer = Buffer.concat(chunks)
            }
        }

        if (!imgBuffer || imgBuffer.length === 0) {
            await m.react('❌')
            return m.reply('❌ Gagal mengunduh gambar tabel.')
        }

        try {
            // Ekstrak teks dengan OCR
            const { data: { text: ocrText } } = await _tesseract.recognize(imgBuffer, 'ind+eng', {})
            
            if (!ocrText || ocrText.trim().length === 0) {
                await m.react('❌')
                return m.reply('❌ Tidak dapat mendeteksi teks dari gambar tabel tersebut. Pastikan foto jelas dan tidak buram.')
            }

            const aiPrompt = 
`Berikut adalah teks mentah hasil scan OCR dari foto tabel/dokumen:
${ocrText.trim()}

${promptText ? `Instruksi tambahan dari pengguna: ${promptText}` : ''}

Tolong rapikan, perbaiki typo OCR, identifikasi nama kolom dan baris data dengan tepat, lalu validasi menjadi struktur tabel Excel profesional.`

            const tableData = await callAiForTable(aiPrompt)
            const excelBuffer = await generateProfessionalExcel(tableData)

            const cleanFileName = (tableData.title || 'Laporan_Tabel')
                .replace(/[/\\?%*:|"<>]/g, '')
                .replace(/\s+/g, '_')
                .slice(0, 35) + '.xlsx'

            const caption =
                `📊 *ᴇxᴄᴇʟ ᴘʀᴏꜰᴇsɪᴏɴᴀʟ (.xʟsxs)*\n\n` +
                ` ⋄ *Judul* : ${tableData.title || 'Laporan Data'}\n` +
                ` ⋄ *Sumber* : Hasil OCR Foto Tabel\n` +
                ` ⋄ *Kolom* : ${tableData.headers?.length || 0} Kolom\n` +
                ` ⋄ *Baris Data* : ${tableData.rows?.length || 0} Baris\n` +
                ` ⋄ *Ukuran File* : ${formatSize(excelBuffer.length)}\n\n` +
                `> Data telah divalidasi dan diformat otomatis oleh AI dengan styling profesional (Zebra Striping, Header Royal Blue, Auto Rumus Total).`

            await sock.sendMedia(m.chat, excelBuffer, caption, m, {
                type: 'document',
                fileName: cleanFileName,
                mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                contextInfo: {
                    forwardingScore: 99,
                    isForwarded: true
                }
            })

            await m.react('✅')
            return

        } catch (err) {
            console.error('[TOEXCEL OCR ERROR]:', err)
            await m.react('☢')
            return m.reply(`❌ Gagal memproses gambar ke Excel: ${err.message}`)
        }
    }

    // ----------------------------------------------------
    // KASUS 2: INPUT DARI TEKS / PROMPT AI
    // ----------------------------------------------------
    if (!promptText) {
        return m.reply(
            `📊 *ᴀɪ ᴛᴏ ᴇxᴄᴇʟ (.xʟsxs) ᴘʀᴏꜰᴇsɪᴏɴᴀʟ*\n\n` +
            `> Buat spreadsheet Excel resmi & profesional dari prompt teks atau foto tabel!\n\n` +
            `*Cara Pakai:*\n` +
            `1. *Kirim/Reply Foto Tabel:* Balas gambar tabel dengan \`${m.prefix}toexcel\`\n` +
            `2. *Minta AI Buat Tabel:* \`${m.prefix}toexcel data penjualan 5 toko laptop 6 bulan\`\n` +
            `3. *Jadwal / Absensi:* \`${m.prefix}toexcel jadwal piket kantor hari senin-jumat 10 orang\`\n` +
            `4. *Data Keuangan:* \`${m.prefix}toexcel laporan kas RT bulan maret pemasukan dan pengeluaran\``
        )
    }

    await m.react('🕕')
    await m.reply('⚡ *AI sᴇᴅᴀɴɢ ᴍᴇɴʏᴜsᴜɴ ᴅᴀᴛᴀ ᴇxᴄᴇʟ...*\n\n> Memvalidasi data, rumus, dan merancang format spreadsheet profesional...')

    try {
        const tableData = await callAiForTable(promptText)
        const excelBuffer = await generateProfessionalExcel(tableData)

        const cleanFileName = (tableData.title || 'Laporan_Data')
            .replace(/[/\\?%*:|"<>]/g, '')
            .replace(/\s+/g, '_')
            .slice(0, 35) + '.xlsx'

        const caption =
            `📊 *ᴇxᴄᴇʟ ᴘʀᴏꜰᴇsɪᴏɴᴀʟ (.xʟsxs)*\n\n` +
            ` ⋄ *Judul* : ${tableData.title || 'Laporan Data'}\n` +
            ` ⋄ *Sheet* : ${tableData.sheetName || 'Sheet1'}\n` +
            ` ⋄ *Kolom* : ${tableData.headers?.length || 0} Kolom\n` +
            ` ⋄ *Baris Data* : ${tableData.rows?.length || 0} Baris\n` +
            ` ⋄ *Ukuran File* : ${formatSize(excelBuffer.length)}\n\n` +
            `> File Excel profesional siap dibuka di Microsoft Excel, Google Spreadsheet, atau WPS Office.`

        const docMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

        try {
            await sock.sendMedia(m.chat, excelBuffer, caption, m, {
                type: 'document',
                fileName: cleanFileName,
                mimetype: docMime,
                contextInfo: {
                    forwardingScore: 99,
                    isForwarded: true
                }
            })
        } catch {
            await sock.sendMessage(m.chat, {
                document: excelBuffer,
                fileName: cleanFileName,
                mimetype: docMime,
                caption
            }, { quoted: m })
        }

        await m.react('✅')

    } catch (error) {
        console.error('[TOEXCEL ERROR]:', error)
        await m.react('☢')
        await m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }
export default handler

