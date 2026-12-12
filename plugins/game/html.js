/*
 * plugins/game/html.js
 * Kirim file .html APA SAJA (di area project & html_design) sebagai tampilan AIRich ke WhatsApp.
 *
 * - Command utama: .html (gampang diketik!)
 * - Alias: .popup, .popu, .popo, .airich, dll.
 * - Auto-detect Folder Baru: Buat folder apa saja di html_design (contoh: html_design/photo_smpn/index.html),
 *   bot otomatis membaca folder & filenya tanpa perlu setting manual!
 * - CSS Synchronization: File CSS di dalam folder yang sama (seperti style.css) otomatis sinkron
 *   dan di-inline langsung ke dalam HTML sebelum dikirim ke WhatsApp WebView.
 * - Auto-Forward File: Kirim file HTML sebagai dokumen Diteruskan (Forwarded) agar bisa langsung
 *   di-download atau dibuka di Chrome/browser HP!
 * - .html                  -> Menampilkan daftar menu halaman HTML yang tersedia ("Mau masuk mana?")
 * - .html 1 / .html 2      -> Buka halaman berdasarkan nomor urut
 * - .html <nama folder>    -> Buka langsung berdasarkan nama folder (contoh: .html photo_smpn)
 * - .html doc 1            -> Kirim file dokumennya langsung (Forwarded)
 */

import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import te from '../../src/lib/mzkyzak-error.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '../..')
const HTML_DESIGN_DIR = path.join(__dirname, 'html_design')

const SCAN_ROOTS = [HTML_DESIGN_DIR, __dirname, path.join(ROOT_DIR, 'plugins'), ROOT_DIR]
const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  '.vscode',
  'session',
  'storage',
  'database',
  'tmp',
  'temp',
  'scratch',
  'dist',
  'build',
  'coverage',
])
const MAX_DEPTH = 4
const MAX_FILES = 400
const CACHE_TTL_MS = 2500
const MAX_RICH_BYTES = 58700 // Batas aman WhatsApp GenAI rich response

const pluginConfig = {
  name: "html",
  alias: ["popup", "popu", "popo", "airich", "htmlpage", "popupdemo", "popup-demo", "demopopup", "apphtml"],
  category: "game",
  description: "Buka dan kirim file .html project sebagai AIRich atau dokumen Forwarded (CSS tersinkronisasi)",
  usage: ".html [nomor / nama folder / nama html] atau .html doc [nomor / nama]",
  example: ".html 1 atau .html photo_smpn",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 2,
  energi: 0,
  isEnabled: true,
}

let cache = { at: 0, files: [] }

// ─── RESOLVE & INLINE CSS / JS / ASSETS KE DALAM HTML ───
function resolveLocalFile(htmlPath, relPath) {
  if (!relPath || relPath.startsWith('http://') || relPath.startsWith('https://') || relPath.startsWith('//') || relPath.startsWith('data:')) {
    return null
  }

  const cleanHref = relPath.split('?')[0].split('#')[0]
  const htmlDir = path.dirname(htmlPath)

  const candidates = [
    // 1. Relatif terhadap file HTML itu sendiri (prioritas folder proyek)
    path.resolve(htmlDir, cleanHref),
    // 2. Di dalam folder html_design
    path.resolve(HTML_DESIGN_DIR, cleanHref),
    path.resolve(HTML_DESIGN_DIR, path.basename(cleanHref)),
    // 3. Di dalam folder plugins/game
    path.resolve(__dirname, cleanHref),
    path.resolve(__dirname, path.basename(cleanHref)),
    // 4. Di root project
    path.resolve(ROOT_DIR, cleanHref),
  ]

  for (const c of candidates) {
    if (fs.existsSync(c)) {
      try {
        if (fs.statSync(c).isFile()) return c
      } catch {}
    }
  }
  return null
}

function resolveCssFile(htmlPath, href) {
  return resolveLocalFile(htmlPath, href)
}

function resolveJsFile(htmlPath, src) {
  return resolveLocalFile(htmlPath, src)
}

function inlineAssetReferences(baseDir, text) {
  if (!text) return text
  // Ganti referensi aset gambar lokal (misal: "assets/xxx.jpg") dengan Data URI Base64
  return text.replace(/(["'])(assets\/[^"'\r\n]+)\1/g, (match, quote, relPath) => {
    const fullAsset = path.resolve(baseDir, relPath)
    if (fs.existsSync(fullAsset)) {
      try {
        const stat = fs.statSync(fullAsset)
        // Maks 3MB per aset gambar agar file dokumen tetap terkirim lancar
        if (stat.isFile() && stat.size <= 3 * 1024 * 1024) {
          const ext = path.extname(fullAsset).toLowerCase().replace('.', '')
          const mime = ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml' : ext === 'gif' ? 'image/gif' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
          const b64 = fs.readFileSync(fullAsset).toString('base64')
          return `${quote}data:${mime};base64,${b64}${quote}`
        }
      } catch {}
    }
    return match
  })
}

function loadPopupHtml(fullPath) {
  try {
    if (!fs.existsSync(fullPath)) return null
    let html = fs.readFileSync(fullPath, 'utf8')
    const htmlDir = path.dirname(fullPath)

    // 1. Ganti semua <link rel="stylesheet" href="..."> lokal dengan inline <style>
    html = html.replace(/<link\s+[^>]*rel=["']stylesheet["'][^>]*>/gi, (linkTag) => {
      const hrefMatch = linkTag.match(/href=["']([^"']+)["']/i)
      if (!hrefMatch) return linkTag

      const href = hrefMatch[1]
      const cssPath = resolveCssFile(fullPath, href)
      if (cssPath) {
        try {
          const cssContent = fs.readFileSync(cssPath, 'utf8')
          return `<!-- Inlined from ${path.basename(cssPath)} -->\n<style data-inlined="${path.basename(cssPath)}">\n${cssContent}\n</style>`
        } catch (e) {
          console.error(`[HTML CSS Inline Error ${cssPath}]:`, e.message)
        }
      }
      return linkTag
    })

    // 2. Ganti semua <script src="local.js"> lokal dengan inline <script>
    html = html.replace(/<script\s+([^>]*?)src=["']([^"']+)["']([^>]*?)>\s*<\/script>/gi, (scriptTag, pre, src, post) => {
      const jsPath = resolveJsFile(fullPath, src)
      if (jsPath) {
        try {
          let jsContent = fs.readFileSync(jsPath, 'utf8')
          // Auto inline referensi aset gambar lokal di dalam JS
          jsContent = inlineAssetReferences(htmlDir, jsContent)
          return `<!-- Inlined from ${path.basename(jsPath)} -->\n<script data-inlined="${path.basename(jsPath)}">\n${jsContent}\n</script>`
        } catch (e) {
          console.error(`[HTML JS Inline Error ${jsPath}]:`, e.message)
        }
      }
      return scriptTag
    })

    // 3. Auto-inline referensi aset gambar lokal di HTML (tag img atau background)
    html = inlineAssetReferences(htmlDir, html)

    // 4. Jika HTML berada di dalam folder yang punya style.css, dan tidak punya style sama sekali,
    // sisipkan style.css default
    const hasStyle = /<style[\s>]/i.test(html)
    if (!hasStyle) {
      const defaultCss = resolveCssFile(fullPath, 'style.css')
      if (defaultCss) {
        try {
          const cssContent = fs.readFileSync(defaultCss, 'utf8')
          const styleBlock = `\n<!-- Inlined default style.css -->\n<style data-inlined="style.css">\n${cssContent}\n</style>\n`
          if (/<\/head>/i.test(html)) {
            html = html.replace(/<\/head>/i, `${styleBlock}</head>`)
          } else {
            html = styleBlock + html
          }
        } catch {}
      }
    }

    return html
  } catch (err) {
    console.error('[HTML loadPopupHtml Error]:', err)
    return null
  }
}

function hasLocalMediaReferences(html) {
  if (!html) return false
  return (
    /<img[^>]+src=["'](?!https?:\/\/|\/\/|data:)/i.test(html) ||
    /<video[^>]+src=["'](?!https?:\/\/|\/\/|data:)/i.test(html) ||
    /galleryData\s*=/i.test(html)
  )
}

function getHtmlTitle(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r')
    const buf = Buffer.alloc(3072)
    const bytesRead = fs.readSync(fd, buf, 0, 3072, 0)
    fs.closeSync(fd)
    const snippet = buf.toString('utf8', 0, bytesRead)
    const match = snippet.match(/<title[^>]*>([^<]+)<\/title>/i)
    if (match && match[1]) {
      return match[1]
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim()
        .replace(/\s+/g, ' ')
    }
  } catch {}
  return ''
}

function walk(dir, depth, out) {
  if (depth > MAX_DEPTH || out.length >= MAX_FILES) return
  let entries
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }

  for (const entry of entries) {
    if (out.length >= MAX_FILES) return
    if (entry.name.startsWith('.')) continue

    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue
      walk(full, depth + 1, out)
    } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
      try {
        const stat = fs.statSync(full)
        const title = getHtmlTitle(full)
        const parentFolder = path.basename(dir)
        const isSubfolder =
          dir !== ROOT_DIR &&
          dir !== path.join(ROOT_DIR, 'plugins') &&
          dir !== __dirname &&
          dir !== HTML_DESIGN_DIR

        out.push({
          name: entry.name,
          full,
          size: stat.size,
          mtime: stat.mtimeMs,
          title: title || entry.name.replace(/\.html?$/i, ''),
          folder: isSubfolder ? parentFolder : '',
          // Nama unik untuk identifikasi, misal: "photo_smpn" jika nama filenya index.html
          slug: isSubfolder && entry.name.toLowerCase() === 'index.html'
            ? parentFolder
            : entry.name.replace(/\.html?$/i, ''),
        })
      } catch {}
    }
  }
}

function scanHtmlFiles() {
  const now = Date.now()
  if (now - cache.at < CACHE_TTL_MS && cache.files.length) return cache.files

  const out = []
  for (const root of SCAN_ROOTS) {
    if (fs.existsSync(root)) walk(root, 0, out)
  }

  // Deduplikasi berdasarkan path penuh & slug
  const mapByFull = new Map()
  for (const f of out) {
    if (!mapByFull.has(f.full)) {
      mapByFull.set(f.full, f)
    }
  }

  let unique = Array.from(mapByFull.values())

  // Jika ada file duplikat (misal photo_smpn.html di root dan di subfolder photo_smpn/index.html)
  // Prioritaskan yang ada di dalam subfolder html_design
  const mapBySlug = new Map()
  for (const f of unique) {
    const existing = mapBySlug.get(f.slug)
    if (!existing) {
      mapBySlug.set(f.slug, f)
    } else {
      if (f.full.includes('html_design') || f.mtime > existing.mtime) {
        mapBySlug.set(f.slug, f)
      }
    }
  }

  unique = Array.from(mapBySlug.values())

  unique.forEach((f) => {
    f.isAirich = f.size <= MAX_RICH_BYTES
  })

  // Urutkan: Siap AIRich di atas, lalu berdasarkan mtime terbaru
  unique.sort((a, b) => {
    const aRich = a.isAirich ? 0 : 1
    const bRich = b.isAirich ? 0 : 1
    if (aRich !== bRich) return aRich - bRich
    return (b.mtime || 0) - (a.mtime || 0)
  })

  cache = { at: now, files: unique }
  return unique
}

function findHtml(query) {
  const q = String(query || '').trim()
  const files = scanHtmlFiles()

  if (files.length === 0) {
    return { error: 'empty', files: [] }
  }

  if (!q || /^(list|daftar|menu|help)$/i.test(q)) {
    return { error: 'show_menu', files }
  }

  // 1. Cek nomor indeks
  if (/^\d+$/.test(q)) {
    const index = parseInt(q, 10) - 1
    if (index >= 0 && index < files.length) {
      return { file: files[index] }
    }
    return { error: 'invalid_index', max: files.length, files }
  }

  const qLower = q.toLowerCase()
  const bare = qLower.replace(/\.html?$/i, '')

  // 2. Exact match nama folder / slug (misal: "photo_smpn")
  const exactSlug = files.find((f) => f.slug.toLowerCase() === bare)
  if (exactSlug) return { file: exactSlug }

  // 3. Exact match nama file
  const exactName = files.find((f) => f.name.toLowerCase() === qLower)
  if (exactName) return { file: exactName }

  // 4. Match dengan ekstensi .html
  const withoutExt = files.find((f) => f.name.toLowerCase() === bare + '.html')
  if (withoutExt) return { file: withoutExt }

  // 5. Partial match nama folder atau file (termasuk format folder/index)
  const partial = files.filter(
    (f) =>
      f.slug.toLowerCase().includes(bare) ||
      f.name.toLowerCase().includes(bare) ||
      (f.folder && f.folder.toLowerCase().includes(bare)) ||
      (f.folder && `${f.folder}/${f.name}`.toLowerCase().replace(/\.html?$/i, '').includes(bare))
  )
  if (partial.length === 1) return { file: partial[0] }

  // 6. Match berdasarkan title halaman
  const matchTitle = files.filter((f) => f.title && f.title.toLowerCase().includes(bare))
  if (matchTitle.length === 1) return { file: matchTitle[0] }

  // 7. Jika ambigu
  const combined = [...new Set([...partial, ...matchTitle])]
  if (combined.length > 1) {
    return { error: 'ambiguous', options: combined.slice(0, 8), files }
  }

  return { error: 'notfound', query: q, files }
}

async function detectIncomingHtml(m) {
  try {
    if (m?.quoted) {
      const q = m.quoted
      const isHtml =
        (q.mimetype && q.mimetype.includes('html')) ||
        (q.fileName && /\.html?$/i.test(q.fileName))
      if (isHtml && typeof q.download === 'function') {
        const buf = await q.download()
        if (buf && buf.length > 0) {
          const rawName = q.fileName || `html_${Date.now()}.html`
          const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_')
          return { name: safeName, buffer: buf }
        }
      }
    }

    const isDocHtml =
      (m?.mimetype && m.mimetype.includes('html')) ||
      (m?.fileName && /\.html?$/i.test(m.fileName))
    if (isDocHtml && typeof m?.download === 'function') {
      const buf = await m.download()
      if (buf && buf.length > 0) {
        const rawName = m.fileName || `html_${Date.now()}.html`
        const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_')
        return { name: safeName, buffer: buf }
      }
    }
  } catch {}
  return null
}

// ─── KIRIM FILE DOKUMEN DITERUSKAN (FORWARDED) ───
async function kirimDocumentForwarded(conn, chatId, file, htmlContent, m) {
  const sizeKB = Math.round(Buffer.byteLength(htmlContent, 'utf8') / 1024)
  const titleText = file.title || file.slug || file.name

  const displayName = file.folder ? `${file.folder}/${file.name}` : file.name

  const downloadFileName = file.folder ? `${file.folder}.html` : file.name

  return conn.sendMessage(
    chatId,
    {
      document: Buffer.from(htmlContent, 'utf8'),
      mimetype: 'text/html',
      fileName: downloadFileName,
      caption:
        `📄 *${displayName}* (${sizeKB} KB)\n` +
        `🏷️ *Judul:* ${titleText}\n\n` +
        `💡 _File HTML telah disinkronkan dengan CSS terbaru. Ketuk file di atas untuk download & buka di Chrome / browser HP kamu!_`,
      contextInfo: {
        isForwarded: true,
        forwardingScore: 999,
        forwardedAiBotMessageInfo: { botJid: "867051314767696@bot" },
        forwardOrigin: 4,
      },
    },
    { quoted: m }
  )
}

// ─── KIRIM TAMPILAN AIRICH POPUP ───
async function kirimPopup(conn, chatId, file, customHtml = null) {
  const html = customHtml || loadPopupHtml(file.full)
  if (!html) throw new Error(`${file.name} tidak bisa dibaca`)

  const relay = conn?.relayMessage || conn?.sock?.relayMessage
  if (!relay) throw new Error("conn.relayMessage tidak tersedia")

  const responseId = randomUUID()
  const data = Buffer.from(
    JSON.stringify({
      __typename: 'GenAIUnifiedResponse',
      response_id: responseId,
      sections: [
        {
          __typename: 'GenAIUnifiedResponseSection',
          view_model: {
            __typename: 'GenAISingleLayoutViewModel',
            primitive: {
              __typename: 'GenAIaeacdsnwHtmlPrimitive',
              payload: html,
              trusted_sources: [],
            },
          },
        },
      ],
    })
  ).toString('base64')

  const titleText = file.title || file.slug || file.name.replace(/\.html?$/i, '')

  await relay.call(
    conn,
    chatId,
    {
      messageContextInfo: {
        deviceListMetadata: {},
        deviceListMetadataVersion: 2,
        botMetadata: {
          messageDisclaimerText: '',
          botResponseId: randomUUID(),
        },
      },
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: [
              {
                messageType: 2,
                messageText: `📱 ${titleText} · MZKYZAK`,
              },
            ],
            unifiedResponse: { data },
            contextInfo: {
              forwardingScore: 1,
              isForwarded: true,
              forwardedAiBotMessageInfo: { botJid: "867051314767696@bot" },
              forwardOrigin: 4,
            },
          },
        },
      },
    },
    {}
  )
}

function renderFileListMenu(files, prefix) {
  let text = `📱 *PILIH HALAMAN HTML (AIRICH)*\n\n`
  text += `Halo kak! Mau masuk ke halaman mana?\n`
  text += `Berikut daftar halaman HTML yang tersedia di sistem:\n\n`

  files.forEach((f, idx) => {
    const num = idx + 1
    const sizeKB = Math.round((f.size || 0) / 1024)
    const isAirich = (f.size || 0) <= MAX_RICH_BYTES
    const badge = isAirich ? `⚡ *[Siap AIRich]*` : `📄 *[Dokumen ${sizeKB}KB]*`

    const displayHeader = f.folder
      ? `📁 *${f.folder}* (${f.name})`
      : `📱 *${f.name}*`

    text += `*${num}.* ${displayHeader}\n`
    if (f.title && f.title !== f.name) {
      text += `   🏷️ ${f.title}\n`
    }
    text += `   📦 ${sizeKB} KB · ${badge}\n`
    text += `   👉 Ketik: \`${prefix}html ${num}\` atau \`${prefix}html ${f.slug}\`\n\n`
  })

  text += `──────────────────────────\n`
  text += `💡 *Cara Buka & Download:*\n`
  text += `• Ketik: \`${prefix}html <nomor>\` (contoh: \`${prefix}html 1\`)\n`
  text += `• Ketik: \`${prefix}html <nama folder>\` (contoh: \`${prefix}html photo_smpn\`)\n`
  text += `• Atau ketik: \`${prefix}html doc <nomor/nama>\` untuk langsung dikirim filenya (Forwarded)!\n\n`
  text += `✨ *Otomatis Kedeteksi:*\n`
  text += `Setiap kamu buat folder proyek baru di \`html_design\`, sistem otomatis mendeteksi halaman & CSS di dalamnya tanpa perlu ketik manual!`

  return text
}

const handler = async (m, ctx = {}) => {
  const conn = ctx.conn || ctx.sock || global.conn
  const targetChat = m?.chat || m?.key?.remoteJid || ctx?.from
  const prefix = m?.prefix || '.'

  if (!targetChat) return

  // 1. Cek jika pengguna mengirim / membalas dokumen HTML langsung di chat
  const incoming = await detectIncomingHtml(m)
  if (incoming) {
    const saveDir = path.join(HTML_DESIGN_DIR)
    if (!fs.existsSync(saveDir)) {
      fs.mkdirSync(saveDir, { recursive: true })
    }
    const savePath = path.join(saveDir, incoming.name)

    try {
      fs.writeFileSync(savePath, incoming.buffer)
      cache.at = 0

      const inlinedHtml = loadPopupHtml(savePath) || incoming.buffer.toString('utf8')
      const inlinedSize = Buffer.byteLength(inlinedHtml, 'utf8')
      const title = getHtmlTitle(savePath) || incoming.name.replace(/\.html?$/i, '')
      const fileObj = {
        name: incoming.name,
        full: savePath,
        size: inlinedSize,
        title,
        slug: incoming.name.replace(/\.html?$/i, ''),
      }

      await m?.reply?.(
        `✅ *FILE HTML BERHASIL DISIMPAN KE html_design!*\n\n` +
        `📄 *Nama:* ${incoming.name}\n` +
        `🏷️ *Judul:* ${title}\n` +
        `📦 *Ukuran:* ${Math.round(inlinedSize / 1024)} KB\n\n` +
        `_Mengirimkan tampilan AIRich dan file dokumen ke chat..._`
      )

      if (inlinedSize <= MAX_RICH_BYTES) {
        await kirimPopup(conn, targetChat, fileObj, inlinedHtml).catch(() => {})
      }
      return kirimDocumentForwarded(conn, targetChat, fileObj, inlinedHtml, m)
    } catch (err) {
      console.error('[HTML Error Save Incoming HTML]:', err)
    }
  }

  const rawQuery = String(m?.text || '').trim()

  // Cek flag "doc" atau "file"
  let wantDocOnly = false
  let query = rawQuery
  if (/^(doc|file|kirim|send|dokumen)\s+/i.test(rawQuery)) {
    wantDocOnly = true
    query = rawQuery.replace(/^(doc|file|kirim|send|dokumen)\s+/i, '').trim()
  } else if (/\s+(doc|file|kirim|send|dokumen)$/i.test(rawQuery)) {
    wantDocOnly = true
    query = rawQuery.replace(/\s+(doc|file|kirim|send|dokumen)$/i, '').trim()
  }

  // 2. Evaluasi query pencarian file HTML
  const found = findHtml(query)

  if (found.error === 'show_menu') {
    return m?.reply?.(renderFileListMenu(found.files, prefix))
  }

  if (found.error === 'empty') {
    return m?.reply?.(
      `⚠️ *BELUM ADA FILE HTML*\n\n` +
      `Belum ditemukan file *.html* di dalam folder project atau \`html_design\`.\n` +
      `Silakan masukkan file *.html* ke folder \`plugins/game/html_design/\` atau kirim dokumen *.html* ke sini!`
    )
  }

  if (found.error === 'invalid_index') {
    return m?.reply?.(
      `⚠️ *NOMOR TIDAK VALID*\n\n` +
      `Nomor halaman yang kamu masukkan salah. Pilih nomor antara *1* sampai *${found.max}*.\n\n` +
      `Ketik \`${prefix}html\` untuk melihat daftar lengkap halaman.`
    )
  }

  if (found.error === 'ambiguous') {
    let warn = `⚠️ *BEBERAPA HALAMAN DITEMUKAN*\n`
    warn += `Nama yang kamu ketik cocok dengan beberapa pilihan berikut. Silakan pilih salah satu:\n\n`
    found.options.forEach((f) => {
      const idx = found.files.findIndex((item) => item.full === f.full) + 1
      const label = f.folder ? `${f.folder} (${f.name})` : f.name
      warn += `• *${idx}. ${label}* (Ketik: \`${prefix}html ${idx}\` atau \`${prefix}html ${f.slug}\`)\n`
    })
    return m?.reply?.(warn)
  }

  if (found.error === 'notfound') {
    let nf = `❌ *HALAMAN TIDAK DITEMUKAN*\n\n`
    nf += `Tidak ditemukan file HTML dengan kata kunci: *${found.query}*\n\n`
    nf += `📄 *Halaman yang tersedia:*\n`
    found.files.slice(0, 10).forEach((f, idx) => {
      const label = f.folder ? `${f.folder} (${f.name})` : f.name
      nf += `• *${idx + 1}.* ${label}\n`
    })
    nf += `\nKetik: \`${prefix}html <nomor/nama>\``
    return m?.reply?.(nf)
  }

  // 3. File berhasil ditemukan -> Muat HTML dengan CSS ter-inline
  const file = found.file
  const finalHtml = loadPopupHtml(file.full)

  if (!finalHtml) {
    return m?.reply?.(`❌ File *${file.name}* tidak dapat dibaca dari disk.`)
  }

  const finalSize = Buffer.byteLength(finalHtml, 'utf8')

  const reactionKey = m?.raw?.key || m?.key
  if (reactionKey && conn?.sendMessage) {
    await conn.sendMessage(targetChat, { react: { text: '📱', key: reactionKey } }).catch(() => {})
  }

  // Langsung kirim sebagai dokumen Forwarded (tanpa AIRich popup)
  try {
    await kirimDocumentForwarded(conn, targetChat, file, finalHtml, m)
  } catch (error) {
    if (te) te(error, { m, sock: conn }, "[HTML]")
    if (m?.reply) {
      await m.reply(`❌ Gagal mengirim file ${file.name}: ${String(error?.message || error).slice(0, 300)}`).catch(() => {})
    }
  }
}

handler.help = ['html', 'popup', 'popu', 'airich']
handler.tags = ['game']
handler.command = /^(html|popup|popu|popo|airich)$/i
handler.category = 'game'
handler.description = 'Buka dan kirim file .html project sebagai AIRich atau dokumen Forwarded (CSS tersinkronisasi)'
handler.limit = false

export { pluginConfig as config, handler }
export default {
  config: pluginConfig,
  handler,
  command: ["html", "popup", "popu", "popo", "airich"],
  alias: ["popupdemo", "popup-demo", "demopopup", "apphtml", "htmlpage"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {}),
}
