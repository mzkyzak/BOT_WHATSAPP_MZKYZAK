import fs from 'fs'
import fsp from 'fs/promises'
import path from 'path'
import os from 'os'
import { randomBytes } from 'crypto'
import { exec, execFile } from 'child_process'
import { promisify } from 'util'
import * as baileys from 'mzkyzak'
import config from '../../config.js'
import te from '../../src/lib/mzkyzak-error.js'

let _ffmpegPath = null
async function getFfmpegPath() {
    if (_ffmpegPath) return _ffmpegPath
    try {
        const mod = await import('ffmpeg-static')
        if (mod.default) { _ffmpegPath = mod.default; return _ffmpegPath }
    } catch { }
    try {
        const mod = await import('@ffmpeg-installer/ffmpeg')
        if (mod.default?.path || mod.path) { _ffmpegPath = mod.default?.path || mod.path; return _ffmpegPath }
    } catch { }
    _ffmpegPath = 'ffmpeg'
    return _ffmpegPath
}

const execAsync = promisify(exec)
const execFileAsync = promisify(execFile)

const {
    prepareWAMessageMedia,
    proto,
    downloadMediaMessage,
    downloadContentFromMessage
} = baileys

/* ═══════════════════════════════════════════════════════════════
   🔊 AUDIO STICKER SYSTEM — by mzkyzak
   Mendukung:
   - .s   : Stiker biasa (gambar/video + opsi crop/resize/circle/rounded)
   - .s2  : Stiker video 1:1 langsung bersuara (video maks 25 detik)
   - .sa  : Sesi stiker bersuara (kirim gambar/video → lalu kirim audio/VN)
   ═══════════════════════════════════════════════════════════════ */

const SESSION_SECONDS = 60
const MAX_DURATION = 25

if (!globalThis.__audioStickerSessions) {
    globalThis.__audioStickerSessions = new Map()
}
const sessions = globalThis.__audioStickerSessions

/* ═══════════════════════════════════════════════════════════════
   PROTO PATCHING — inject audioMessage into StickerMessage
   StickerMessage field 26 → AudioMessage
   Message field 134 → audioStickerMessage (FutureProofMessage)
   ═══════════════════════════════════════════════════════════════ */

function patchProtoInstance(p) {
    const M = p?.Message
    if (!M || M.__audioStickerPatchedV3) return

    if (M.StickerMessage) {
        const prevStickerEncode = M.StickerMessage.encode
        M.StickerMessage.encode = function (message, writer) {
            const audio = message?.audioMessage
            if (audio && Object.prototype.hasOwnProperty.call(message, 'audioMessage')) {
                delete message.audioMessage
            }
            const w = prevStickerEncode.call(this, message, writer)
            if (audio && M.AudioMessage) {
                message.audioMessage = audio
                M.AudioMessage.encode(audio, w.uint32(210).fork()).ldelim()
            }
            return w
        }

        if (typeof M.StickerMessage.fromObject === 'function') {
            const prevStickerFromObj = M.StickerMessage.fromObject
            M.StickerMessage.fromObject = function (object) {
                const msg = prevStickerFromObj.call(this, object)
                if (object?.audioMessage) {
                    msg.audioMessage = M.AudioMessage?.fromObject
                        ? M.AudioMessage.fromObject(object.audioMessage)
                        : object.audioMessage
                }
                return msg
            }
        }
    }

    const prevMsgEncode = M.encode
    M.encode = function (message, writer) {
        const asm = message?.audioStickerMessage
        if (asm) {
            if (Object.prototype.hasOwnProperty.call(message, 'stickerMessage')) {
                delete message.stickerMessage
            }
            if (Object.prototype.hasOwnProperty.call(message, 'audioStickerMessage')) {
                delete message.audioStickerMessage
            }
        }
        const w = prevMsgEncode.call(this, message, writer)
        if (asm && M.FutureProofMessage) {
            message.audioStickerMessage = asm
            M.FutureProofMessage.encode(asm, w.uint32(1074).fork()).ldelim()
        }
        return w
    }

    if (typeof M.fromObject === 'function') {
        const prevMsgFromObj = M.fromObject
        M.fromObject = function (object) {
            const msg = prevMsgFromObj.call(this, object)
            if (object?.audioStickerMessage) {
                const inner = object.audioStickerMessage.message || object.audioStickerMessage
                if (inner?.stickerMessage && object.audioStickerMessage.message?.stickerMessage?.audioMessage) {
                    inner.stickerMessage.audioMessage = object.audioStickerMessage.message.stickerMessage.audioMessage
                }
                msg.audioStickerMessage = { message: inner }
                delete msg.stickerMessage
                if (inner) {
                    Object.setPrototypeOf(msg, inner)
                }
            }
            return msg
        }
    }

    M.__audioStickerPatchedV3 = true
}

function ensurePatched() {
    patchProtoInstance(proto)
    if (baileys?.default?.proto) patchProtoInstance(baileys.default.proto)
}

/* ═══════════════════════════════════════════════════════════════
   SESSION MANAGEMENT (.sa)
   ═══════════════════════════════════════════════════════════════ */

function sessionKey(m) {
    return `${m.chat || m.key?.remoteJid || ''}:${m.sender || m.key?.participant || m.key?.remoteJid || ''}`
}

function clearSession(key) {
    const s = sessions.get(key)
    if (s?.timer) clearTimeout(s.timer)
    sessions.delete(key)
}

/* ═══════════════════════════════════════════════════════════════
   MEDIA DETECTION & DOWNLOAD
   ═══════════════════════════════════════════════════════════════ */

function unwrapMessageContainer(raw) {
    let cur = raw
    for (let i = 0; i < 6 && cur; i++) {
        const next =
            cur.ephemeralMessage?.message ||
            cur.viewOnceMessageV2?.message ||
            cur.viewOnceMessageV2Extension?.message ||
            cur.viewOnceMessage?.message ||
            cur.documentWithCaptionMessage?.message ||
            cur.editedMessage?.message
        if (!next) break
        cur = next
    }
    return cur || {}
}

function detectMedia(node) {
    if (!node) return { kind: null, mime: '', seconds: 0, mediaObj: null, dlType: null }

    const ct = unwrapMessageContainer(node.message || node.fakeObj?.message || node.raw?.message || {})
    const mt = node.mtype || node.type ||
        Object.keys(ct).find(k => /imageMessage|videoMessage|stickerMessage|audioMessage|documentMessage/i.test(k)) || ''

    const dm = node.msg && typeof node.msg === 'object' &&
        (node.msg.mediaKey || node.msg.url || node.msg.directPath || node.msg.mimetype) ? node.msg : null

    const mo = dm || ct[mt] || ct.videoMessage || ct.imageMessage ||
        ct.stickerMessage || ct.audioMessage || ct.documentMessage ||
        ((node.mediaKey || node.url || node.directPath) ? node : null)

    const mime = String(node.mimetype || mo?.mimetype || '').toLowerCase()
    const sec = Number(mo?.seconds || node.seconds || node.msg?.seconds || 0)

    if (/video/i.test(mime) || /videoMessage/i.test(mt) || Boolean(node.isVideo)) {
        return { kind: 'video', mime: mime || 'video/mp4', seconds: sec, mediaObj: mo, dlType: /documentMessage/i.test(mt) ? 'document' : 'video' }
    }
    if (/webp/i.test(mime) || /stickerMessage/i.test(mt)) {
        return { kind: 'webp', mime: 'image/webp', seconds: sec, isAnimated: Boolean(mo?.isAnimated), mediaObj: mo, dlType: 'sticker' }
    }
    if (/image/i.test(mime) || /imageMessage/i.test(mt) || Boolean(node.isImage)) {
        return { kind: 'image', mime: mime || 'image/jpeg', seconds: 0, mediaObj: mo, dlType: /documentMessage/i.test(mt) ? 'document' : 'image' }
    }
    if (/audio|ogg|opus|mpeg|mp3|wav|m4a|aac/i.test(mime) || /audioMessage/i.test(mt) || Boolean(node.isAudio)) {
        return { kind: 'audio', mime: mime || 'audio/mpeg', seconds: sec, mediaObj: mo, dlType: /documentMessage/i.test(mt) ? 'document' : 'audio' }
    }

    return { kind: null, mime: '', seconds: 0, mediaObj: null, dlType: null }
}

async function dlBuffer(node, info, client) {
    if (!node) return null

    if (info?.mediaObj && info?.dlType && (info.mediaObj.mediaKey || info.mediaObj.directPath || info.mediaObj.url)) {
        try {
            const stream = await downloadContentFromMessage(info.mediaObj, info.dlType)
            const chunks = []
            for await (const chunk of stream) chunks.push(chunk)
            const buf = Buffer.concat(chunks)
            if (buf.length) return buf
        } catch { }
    }

    if (node.fakeObj?.message || node.raw?.message || node.message) {
        try {
            const msgObj = node.fakeObj?.message ? node.fakeObj : node.raw?.message ? node.raw : node
            const buf = await downloadMediaMessage(msgObj, 'buffer', {}, {
                logger: { info: () => { }, error: () => { }, warn: () => { } },
                reuploadRequest: client?.updateMediaMessage
            })
            if (buf?.length) return buf
        } catch { }
    }

    if (info?.mediaObj && info?.dlType) {
        try {
            const syn = {
                key: node.key || { remoteJid: node.chat || 'status@broadcast', id: '0' },
                message: { [`${info.dlType}Message`]: info.mediaObj }
            }
            const buf = await downloadMediaMessage(syn, 'buffer', {}, {
                logger: { info: () => { }, error: () => { }, warn: () => { } },
                reuploadRequest: client?.updateMediaMessage
            })
            if (buf?.length) return buf
        } catch { }
    }

    if (typeof node.download === 'function') {
        try {
            const buf = await node.download()
            if (buf?.length) return buf
        } catch { }
    }

    return null
}

/* ═══════════════════════════════════════════════════════════════
   EXIF & RIFF FALLBACK
   ═══════════════════════════════════════════════════════════════ */

function buildExifPayload(packname, author) {
    const json = {
        'sticker-pack-id': 'com.mzkyzak.audiosticker',
        'sticker-pack-name': String(packname ?? ''),
        'sticker-pack-publisher': String(author ?? ''),
        emojis: ['🔊']
    }
    const exifAttr = Buffer.from([
        0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
        0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x16, 0x00, 0x00, 0x00
    ])
    const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8')
    const exif = Buffer.concat([exifAttr, jsonBuff])
    exif.writeUIntLE(jsonBuff.length, 14, 4)
    return exif
}

function injectExifRiffFallback(webpBuffer, exifData) {
    if (
        !Buffer.isBuffer(webpBuffer) ||
        webpBuffer.length < 16 ||
        webpBuffer.toString('ascii', 0, 4) !== 'RIFF' ||
        webpBuffer.toString('ascii', 8, 12) !== 'WEBP'
    ) {
        return webpBuffer
    }

    const chunks = []
    let offset = 12
    let hasVp8x = false
    let isAnim = false

    while (offset + 8 <= webpBuffer.length) {
        const id = webpBuffer.toString('ascii', offset, offset + 4)
        const size = webpBuffer.readUInt32LE(offset + 4)
        const padded = size + (size % 2)
        const end = Math.min(webpBuffer.length, offset + 8 + padded)
        const rawChunk = Buffer.from(webpBuffer.subarray(offset, end))

        if (id === 'VP8X') hasVp8x = true
        if (id === 'ANIM' || id === 'ANMF') isAnim = true
        if (id !== 'EXIF') chunks.push({ id, rawChunk })

        offset = end
    }

    if (!hasVp8x) {
        const vp8x = Buffer.alloc(18)
        vp8x.write('VP8X', 0, 4, 'ascii')
        vp8x.writeUInt32LE(10, 4)
        vp8x[8] = 0x18
        vp8x.writeUIntLE(511, 12, 3)
        vp8x.writeUIntLE(511, 15, 3)
        chunks.unshift({ id: 'VP8X', rawChunk: vp8x })
    } else {
        const vp8xEntry = chunks.find(c => c.id === 'VP8X')
        if (vp8xEntry && vp8xEntry.rawChunk.length >= 18) {
            vp8xEntry.rawChunk[8] |= 0x08
            if (isAnim) vp8xEntry.rawChunk[8] |= 0x02
        }
    }

    const padByte = exifData.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0)
    const exifHeader = Buffer.alloc(8)
    exifHeader.write('EXIF', 0, 4, 'ascii')
    exifHeader.writeUInt32LE(exifData.length, 4)
    chunks.push({
        id: 'EXIF',
        rawChunk: Buffer.concat([exifHeader, exifData, padByte])
    })

    const body = Buffer.concat(chunks.map(c => c.rawChunk))
    const header = Buffer.alloc(12)
    header.write('RIFF', 0, 4, 'ascii')
    header.writeUInt32LE(body.length + 4, 4)
    header.write('WEBP', 8, 4, 'ascii')

    return Buffer.concat([header, body])
}

async function addStickerExif(webpBuffer, packname, author) {
    const exifData = buildExifPayload(packname, author)
    try {
        const webpMod = await import('node-webpmux')
        const WebpImage = webpMod.default?.Image || webpMod.Image || webpMod.default
        if (WebpImage) {
            const img = new WebpImage()
            await img.load(webpBuffer)
            img.exif = exifData
            return await img.save(null)
        }
    } catch { }
    return injectExifRiffFallback(webpBuffer, exifData)
}

/* ═══════════════════════════════════════════════════════════════
   FFMPEG HELPERS — probing, WebP adaptive, Opus OGG, waveform
   ═══════════════════════════════════════════════════════════════ */

async function probeVideoMeta(inPath, fallbackSeconds = 0) {
    let duration = fallbackSeconds || 0
    let hasAudio = true
    const ff = await getFfmpegPath()

    try {
        await execFileAsync(ff, ['-i', inPath])
    } catch (err) {
        const stderr = String(err?.stderr || '')
        const durMatch = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/)
        if (durMatch) {
            const sec = Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3])
            if (Number.isFinite(sec) && sec > 0) duration = sec
        }
        if (/Stream #\d+:\d+/.test(stderr)) {
            hasAudio = /Stream #\d+:\d+.*Audio:/i.test(stderr)
        }
    }

    return { duration, hasAudio }
}

function parseFfmpegDuration(stderrText) {
    const matches = [...String(stderrText || '').matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)]
    if (!matches.length) return 0
    const last = matches[matches.length - 1]
    const sec = Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3])
    return Number.isFinite(sec) ? sec : 0
}

function generateWaveform(seedBuf, length = 64) {
    const wf = Buffer.alloc(length)
    for (let i = 0; i < length; i++) {
        const b = seedBuf && seedBuf.length ? seedBuf[(i * 19 + 7) % seedBuf.length] : i * 11
        wf[i] = 18 + (b % 76)
    }
    return wf
}

async function convertVideoToSquareWebp(inPath, outPath, duration = 0) {
    const ff = await getFfmpegPath()
    const encodeAttempt = async (fps, qv) => {
        await execFileAsync(ff, [
            '-y',
            '-i', inPath,
            '-t', String(MAX_DURATION),
            '-vf', `fps=${fps},scale=512:512:force_original_aspect_ratio=increase:flags=lanczos,crop=512:512,setsar=1,unsharp=5:5:0.4:5:5:0.0`,
            '-c:v', 'libwebp',
            '-lossless', '0',
            '-compression_level', '6',
            '-q:v', String(qv),
            '-loop', '0',
            '-preset', 'picture',
            '-an',
            '-vsync', '0',
            outPath
        ])
        return await fsp.readFile(outPath)
    }

    // Mulai dari FPS tinggi (60 → 30 → 24 FPS HD) lalu otomatis turun jika > 880 KB
    const profiles =
        duration > 0 && duration <= 4
            ? [[60, 72], [30, 66], [24, 60], [15, 52], [12, 44], [8, 34], [5, 18]]
            : duration > 0 && duration <= 8
                ? [[30, 64], [24, 56], [15, 48], [12, 42], [8, 32], [6, 22], [5, 16]]
                : [[24, 54], [15, 46], [12, 40], [8, 32], [6, 22], [5, 16]]

    let webp = null
    for (const [fps, qv] of profiles) {
        webp = await encodeAttempt(fps, qv)
        if (webp.length <= 880 * 1024) break
    }
    return webp
}

async function toWebpForSession(buf, isVideo) {
    const ff = await getFfmpegPath()
    const id = randomBytes(6).toString('hex')
    const inp = path.join(os.tmpdir(), `sa_in_${id}.${isVideo ? 'mp4' : 'png'}`)
    const out = path.join(os.tmpdir(), `sa_out_${id}.webp`)
    await fsp.writeFile(inp, buf)
    try {
        if (isVideo) {
            return await convertVideoToSquareWebp(inp, out)
        }
        await execFileAsync(ff, [
            '-y',
            '-i', inp,
            '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000',
            '-c:v', 'libwebp',
            '-lossless', '0',
            '-compression_level', '4',
            '-q:v', '70',
            out
        ])
        return await fsp.readFile(out)
    } finally {
        await fsp.unlink(inp).catch(() => { })
        await fsp.unlink(out).catch(() => { })
    }
}

async function extractOggOpus(inPath, outPath) {
    const ff = await getFfmpegPath()
    const { stderr } = await execFileAsync(ff, [
        '-y',
        '-i', inPath,
        '-vn',
        '-map', '0:a:0',
        '-t', String(MAX_DURATION),
        '-af', 'aresample=48000:async=1:first_pts=0',
        '-c:a', 'libopus',
        '-b:a', '48k',
        '-vbr', 'on',
        '-compression_level', '10',
        '-ac', '1',
        '-ar', '48000',
        '-application', 'audio',
        '-avoid_negative_ts', 'make_zero',
        '-f', 'ogg',
        outPath
    ])

    const oggBuffer = await fsp.readFile(outPath)
    if (!oggBuffer || oggBuffer.length < 200) {
        throw new Error('Video/audio tidak memiliki suara yang valid.')
    }

    const realSeconds = parseFfmpegDuration(stderr)
    return { oggBuffer, realSeconds }
}

async function toOpusFromBuffer(buf, ext = 'mp3') {
    const id = randomBytes(6).toString('hex')
    const inp = path.join(os.tmpdir(), `sa_ain_${id}.${ext}`)
    const out = path.join(os.tmpdir(), `sa_aout_${id}.ogg`)
    await fsp.writeFile(inp, buf)
    try {
        return await extractOggOpus(inp, out)
    } finally {
        await fsp.unlink(inp).catch(() => { })
        await fsp.unlink(out).catch(() => { })
    }
}

/* ═══════════════════════════════════════════════════════════════
   SEND AUDIO STICKER — audio embedded DIDALAM stiker
   ═══════════════════════════════════════════════════════════════ */

async function sendEmbeddedAudioSticker(sock, chat, stickerBuffer, isAnimated, oggBuffer, durationSec, m) {
    ensurePatched()

    const [{ audioMessage }, prepared] = await Promise.all([
        prepareWAMessageMedia(
            {
                audio: oggBuffer,
                mimetype: 'audio/ogg; codecs=opus',
                ptt: true
            },
            { upload: sock.waUploadToServer }
        ),
        prepareWAMessageMedia(
            { sticker: stickerBuffer, isAnimated },
            { upload: sock.waUploadToServer }
        )
    ])

    audioMessage.seconds = Math.max(1, Math.min(MAX_DURATION, Math.round(durationSec || 5)))
    audioMessage.ptt = true
    audioMessage.mimetype = 'audio/ogg; codecs=opus'
    if (!audioMessage.waveform || !audioMessage.waveform.length) {
        audioMessage.waveform = generateWaveform(oggBuffer)
    }

    prepared.stickerMessage.isAnimated = isAnimated
    prepared.stickerMessage.audioMessage = audioMessage

    if (m?.key?.id && m?.message) {
        prepared.stickerMessage.contextInfo = {
            stanzaId: m.key.id,
            participant: m.key.participant || m.sender,
            quotedMessage: m.message
        }
    }

    const payload = {
        __proto__: prepared,
        audioStickerMessage: { message: prepared },
        messageContextInfo: { messageSecret: randomBytes(32) }
    }

    await sock.relayMessage(chat, payload, {})
}

/* ═══════════════════════════════════════════════════════════════
   SESSION FLOW (.sa)
   ═══════════════════════════════════════════════════════════════ */

function startSession({ m, sock, send, webpBuf, isAnim, packname, author, prefix, cmd }) {
    const key = sessionKey(m)
    clearSession(key)

    const timer = setTimeout(() => {
        if (sessions.has(key)) {
            sessions.delete(key)
            sock?.sendMessage?.(m.chat, {
                text: `⏰ *SESI AUDIO STICKER BERAKHIR*\n> _Waktu tunggu ${SESSION_SECONDS} detik habis. Silakan kirim ulang media._`
            }, { quoted: m }).catch(() => { })
        }
    }, SESSION_SECONDS * 1000)

    sessions.set(key, {
        webpBuf, isAnim, packname, author,
        expiresAt: Date.now() + SESSION_SECONDS * 1000,
        processing: false,
        timer
    })

    return send(
        `✦ *SESI AUDIO STICKER AKTIF* ✦\n` +
        `> _Media stiker disimpan. Kirim audio untuk digabung._\n\n` +
        `╭─「 *DETAIL SESI* 」\n` +
        `│ ◦ *Pack* : ${packname}\n` +
        `│ ◦ *Author* : ${author}\n` +
        `│ ◦ *Tipe* : ${isAnim ? '🎬 Animated' : '🖼️ Static'}\n` +
        `│ ◦ *Max Audio* : ${MAX_DURATION} Detik\n` +
        `│ ◦ *Timeout* : ${SESSION_SECONDS} Detik\n` +
        `╰───────────────\n\n` +
        `╭─「 *LANGKAH SELANJUTNYA* 」\n` +
        `│ 1. Kirim *Audio / Voice Note / Video* ke chat ini\n` +
        `│ 2. Atau *Reply* audio dengan \`${prefix}${cmd}\`\n` +
        `│ 3. Ketik \`${prefix}${cmd} batal\` untuk batal\n` +
        `╰───────────────\n\n` +
        `> _🔊 Audio akan di-embed DIDALAM stiker!_`
    )
}

async function consumeSession(m, sock, send, react, session, audioNode, audioInfo) {
    const key = sessionKey(m)
    session.processing = true
    await react('⏳')

    try {
        let abuf = await dlBuffer(audioNode, audioInfo, sock)
        if (!abuf?.length && typeof audioNode.download === 'function') abuf = await audioNode.download()
        if (!abuf?.length && m.quoted && typeof m.quoted.download === 'function') abuf = await m.quoted.download()
        if (!abuf?.length) throw new Error('Gagal mengunduh audio.')

        const ext = audioInfo.kind === 'video' ? 'mp4'
            : /ogg|opus/i.test(audioInfo.mime) ? 'ogg'
                : /mp4|m4a|aac/i.test(audioInfo.mime) ? 'm4a'
                    : /wav/i.test(audioInfo.mime) ? 'wav'
                        : 'mp3'

        const { oggBuffer, realSeconds } = await toOpusFromBuffer(abuf, ext)
        const chosenSec = realSeconds > 0 ? realSeconds : (audioInfo.seconds > 0 ? audioInfo.seconds : 5)

        await sendEmbeddedAudioSticker(sock, m.chat, session.webpBuf, session.isAnim, oggBuffer, chosenSec, m)

        clearSession(key)
        await react('✅')
    } catch (err) {
        session.processing = false
        console.error('[AUDIOSTICKER ERROR]', err)
        await react('❌')
        await send(`❌ Gagal membuat audio stiker: ${err?.message || String(err)}`)
    }
}

/* ═══════════════════════════════════════════════════════════════
   PLUGIN CONFIG & HELPERS
   ═══════════════════════════════════════════════════════════════ */

const pluginConfig = {
    name: 'sticker',
    alias: ['s', 'sa', 's2', 'stiker', 'stiker2', 'sticker2', 'stickergif', 'stickeraudio', 'stikeraudio'],
    category: 'sticker',
    description: 'Membuat sticker dari gambar/video (.s), stiker video bersuara 1:1 (.s2), dan sesi stiker bersuara (.sa)',
    usage: '.s [--crop] [--resize WxH] [--circle] [--rounded] | .s2 [pack|author] | .sa',
    example: '.s --crop\n.s2\n.s2 Mzkyzak|Bot\n.sa (reply gambar → lalu kirim audio)',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

function parseOptions(args) {
    const options = {
        crop: false, resize: null, circle: false,
        rounded: false, audio: false, packname: null, author: null
    }
    for (let i = 0; i < args.length; i++) {
        const arg = args[i]
        if (arg === '--crop' || arg === '-c') options.crop = true
        else if (arg === '--audio' || arg === '-a') options.audio = true
        else if ((arg === '--resize' || arg === '-r') && args[i + 1] && /^\d+x\d+$/i.test(args[i + 1])) { options.resize = args[++i] }
        else if (arg === '--circle') options.circle = true
        else if (arg === '--rounded') options.rounded = true
        else if (!arg.startsWith('-') && !options.packname) options.packname = arg
        else if (!arg.startsWith('-') && options.packname && !options.author) options.author = arg
    }
    return options
}

function parsePackAuthor(text, botConfig) {
    const defaultPack = botConfig?.sticker?.packname || config?.sticker?.packname || botConfig?.bot?.name || 'Mzkyzak-AI'
    const defaultAuthor = botConfig?.sticker?.author || config?.sticker?.author || botConfig?.owner?.name || 'Bot'

    const raw = String(text || '').trim()
    if (!raw) return { packname: defaultPack, author: defaultAuthor }

    if (raw.includes('|')) {
        const [p, a] = raw.split('|')
        return {
            packname: (p || '').trim() || defaultPack,
            author: (a || '').trim() || defaultAuthor
        }
    }

    return { packname: raw, author: defaultAuthor }
}

async function processImage(inputPath, outputPath, options) {
    let filters = []
    if (options.resize) {
        const [w, h] = options.resize.split('x').map(Number)
        filters.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease`)
        filters.push(`pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=0x00000000`)
    }
    if (options.crop) { filters.push(`crop='min(iw,ih)':'min(iw,ih)'`); filters.push(`scale=512:512`) }
    if (options.circle) {
        filters.push(`format=rgba`)
        filters.push(`geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(gt(pow(X-W/2,2)+pow(Y-H/2,2),pow(min(W,H)/2,2)),0,255)'`)
    }
    if (options.rounded) {
        const r = 50
        filters.push(`format=rgba`)
        filters.push(`geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lt(X,${r})*lt(Y,${r})*gt(pow(${r}-X,2)+pow(${r}-Y,2),pow(${r},2)),0,if(gt(X,W-${r})*lt(Y,${r})*gt(pow(X-W+${r},2)+pow(${r}-Y,2),pow(${r},2)),0,if(lt(X,${r})*gt(Y,H-${r})*gt(pow(${r}-X,2)+pow(Y-H+${r},2),pow(${r},2)),0,if(gt(X,W-${r})*gt(Y,H-${r})*gt(pow(X-W+${r},2)+pow(Y-H+${r},2),pow(${r},2)),0,255))))'`)
    }
    if (filters.length === 0) { fs.copyFileSync(inputPath, outputPath); return }
    const ff = await getFfmpegPath()
    await execAsync(`"${ff}" -i "${inputPath}" -vf "${filters.join(',')}" -y "${outputPath}"`)
}

async function processVideo(inputPath, outputPath, options) {
    let filters = []
    if (options.resize) {
        const [w, h] = options.resize.split('x').map(Number)
        filters.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease`)
        filters.push(`pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=black`)
    }
    if (options.crop) { filters.push(`crop='min(iw,ih)':'min(iw,ih)'`); filters.push(`scale=512:512`) }
    if (filters.length === 0) { fs.copyFileSync(inputPath, outputPath); return }
    const ff = await getFfmpegPath()
    await execAsync(`"${ff}" -i "${inputPath}" -vf "${filters.join(',')}" -c:a copy -y "${outputPath}"`)
}

/* ═══════════════════════════════════════════════════════════════
   DIRECT VIDEO AUDIO STICKER (.s2 / .sticker2 / .stiker2)
   ═══════════════════════════════════════════════════════════════ */

async function handleDirectVideoAudioSticker(m, { sock, config: botConfig }) {
    const quotedInfo = detectMedia(m.quoted)
    const ownInfo = detectMedia(m)
    const videoInfo = quotedInfo.kind === 'video' ? { ...quotedInfo, node: m.quoted }
        : ownInfo.kind === 'video' ? { ...ownInfo, node: m }
            : null

    if (!videoInfo) {
        return m.reply(
            `🎬 *sᴛɪᴄᴋᴇʀ ᴠɪᴅᴇᴏ ᴀᴜᴅɪᴏ*\n\n` +
            `Fitur \`${m.prefix}${m.command}\` khusus untuk *video* ya! Otomatis crop kotak 1:1 dan langsung menyertakan audio dari videonya.\n\n` +
            `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
            `> Kirim atau reply *video* (maks ${MAX_DURATION} detik) dengan \`${m.prefix}s2\` atau \`${m.prefix}sticker2\`\n` +
            `> Custom watermark: \`${m.prefix}s2 PackName|Author\`\n\n` +
            `_Kalau mau stiker gambar + audio terpisah, pakai \`${m.prefix}sa\`._`
        )
    }

    if (videoInfo.seconds && videoInfo.seconds > MAX_DURATION + 0.5) {
        return m.reply(
            `❌ *ᴠɪᴅᴇᴏ ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ*\n\n` +
            `> Durasi video: *${Math.round(videoInfo.seconds)} detik*\n` +
            `> Maksimal: *${MAX_DURATION} detik* (video & audio)`
        )
    }

    await m.react('🕕')

    const tmpId = randomBytes(6).toString('hex')
    const inPath = path.join(os.tmpdir(), `s2_in_${tmpId}.mp4`)
    const webpPath = path.join(os.tmpdir(), `s2_out_${tmpId}.webp`)
    const oggPath = path.join(os.tmpdir(), `s2_aud_${tmpId}.ogg`)

    try {
        const buffer = await dlBuffer(videoInfo.node, videoInfo, sock)
        if (!buffer || !buffer.length) {
            await m.react('❌')
            return m.reply('❌ Gagal mengunduh video. Coba kirim atau reply ulang videonya.')
        }

        await fsp.writeFile(inPath, buffer)

        const { duration, hasAudio } = await probeVideoMeta(inPath, videoInfo.seconds)

        if (duration > MAX_DURATION + 0.5) {
            await m.react('❌')
            return m.reply(
                `❌ *ᴠɪᴅᴇᴏ ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ*\n\n` +
                `> Durasi video: *${duration.toFixed(1)} detik*\n` +
                `> Maksimal: *${MAX_DURATION} detik* (video & audio)`
            )
        }

        if (!hasAudio) {
            await m.react('❌')
            return m.reply(
                `❌ Video ini tidak memiliki suara/audio!\n> Kalau mau bikin stiker video tanpa suara, gunakan \`${m.prefix}s\`.`
            )
        }

        const { packname, author } = parsePackAuthor(m.text, botConfig)

        const [rawWebp, audioResult] = await Promise.all([
            convertVideoToSquareWebp(inPath, webpPath, duration),
            extractOggOpus(inPath, oggPath)
        ])

        const stickerBuffer = await addStickerExif(rawWebp, packname, author)
        const chosenSec = audioResult.realSeconds > 0 ? audioResult.realSeconds : (duration > 0 ? duration : 5)

        await sendEmbeddedAudioSticker(sock, m.chat, stickerBuffer, true, audioResult.oggBuffer, chosenSec, m)
        await m.react('✅')
    } catch (err) {
        console.error('[sticker2]', err)
        await m.react('❌')
        const msg = String(err?.message || '')
        if (/stream specifier|does not contain any stream|tidak memiliki suara/i.test(msg)) {
            return m.reply(
                `❌ Video ini tidak memiliki jalur audio.\n> Gunakan \`${m.prefix}s\` untuk stiker video tanpa suara.`
            )
        }
        return m.reply(
            `❌ Gagal membuat stiker video bersuara.\n> _${msg || 'Terjadi kesalahan saat memproses video.'}_`
        )
    } finally {
        await fsp.unlink(inPath).catch(() => { })
        await fsp.unlink(webpPath).catch(() => { })
        await fsp.unlink(oggPath).catch(() => { })
    }
}

/* ═══════════════════════════════════════════════════════════════
   MAIN HANDLER — .s (normal), .s2 (direct video audio), .sa (session)
   ═══════════════════════════════════════════════════════════════ */

async function handler(m, extra) {
    const { sock, config: botConfig } = extra
    const cmd = (m.command || '').toLowerCase()

    // Route .s2 / .sticker2 / .stiker2 → direct 1:1 video audio sticker
    if (['s2', 'stiker2', 'sticker2'].includes(cmd)) {
        return await handleDirectVideoAudioSticker(m, extra)
    }

    const options = parseOptions(m.args || [])
    const isAudioMode = options.audio || ['sa', 'stickeraudio', 'stikeraudio'].includes(cmd)
    const rawText = (m.args || []).join(' ').trim()

    const send = (t) => m.reply(t)
    const react = async (emoji) => {
        if (sock?.sendMessage) {
            await sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => { })
        }
    }

    /* ─── .sa batal / cancel / stop ─── */
    if (isAudioMode && /^(batal|cancel|stop)$/i.test(rawText)) {
        const key = sessionKey(m)
        if (!sessions.has(key)) return send('⚠️ Tidak ada sesi Audio Sticker yang sedang aktif.')
        clearSession(key)
        await react('✅')
        return send('✅ Sesi Audio Sticker berhasil dibatalkan.')
    }

    /* ─── Check active session + incoming audio ─── */
    if (isAudioMode) {
        const key = sessionKey(m)
        const session = sessions.get(key)

        if (session && !session.processing) {
            const ownInfo = detectMedia(m)
            const quotedMsg = m.quoted || null
            const quotedInfo = detectMedia(quotedMsg)

            const hasOwnAudio = ownInfo.kind === 'audio'
            const hasQuotedAudio = quotedInfo.kind === 'audio'
            const hasOwnVisual = ownInfo.kind === 'video' || ownInfo.kind === 'image' || ownInfo.kind === 'webp'

            if ((hasOwnAudio || hasQuotedAudio) && !hasOwnVisual) {
                const node = hasOwnAudio ? m : quotedMsg
                const info = hasOwnAudio ? ownInfo : quotedInfo
                return await consumeSession(m, sock, send, react, session, node, info)
            }

            if (ownInfo.kind === 'video' || quotedInfo.kind === 'video') {
                const node = ownInfo.kind === 'video' ? m : quotedMsg
                const info = ownInfo.kind === 'video' ? ownInfo : quotedInfo
                return await consumeSession(m, sock, send, react, session, node, info)
            }

            if (!hasOwnVisual && !(quotedInfo.kind === 'video' || quotedInfo.kind === 'image' || quotedInfo.kind === 'webp')) {
                const rem = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 1000))
                return send(
                    `⏳ *SESI AUDIO STICKER MASIH AKTIF* (${rem}s)\n\n` +
                    `Kirim *Audio / VN / Video* untuk digabung.\n` +
                    `Atau ketik \`${m.prefix || '.'}${cmd} batal\` untuk batal.`
                )
            }
        }
    }

    /* ─── Detect visual media ─── */
    const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
    const isVideo = m.isVideo || (m.quoted && m.quoted.type === 'videoMessage')

    if (!isImage && !isVideo) {
        if (isAudioMode) {
            await m.reply(
                `🔊 *ᴀᴜᴅɪᴏ sᴛɪᴄᴋᴇʀ (.sa)*\n\n` +
                `╭─「 *CARA PAKAI* 」\n` +
                `│ 1. Reply/kirim *Video* dengan \`${m.prefix}${cmd}\` → langsung jadi stiker bersuara!\n` +
                `│ 2. Reply/kirim *Gambar* dengan \`${m.prefix}${cmd}\` → lalu kirim Audio / VN\n` +
                `│ 3. Ketik \`${m.prefix}${cmd} batal\` untuk membatalkan sesi\n` +
                `╰───────────────\n\n` +
                `> _🔊 Audio akan di-embed DIDALAM stiker (maks ${MAX_DURATION} detik)._`
            )
            return
        }
        await m.reply(
            `🖼️ *sᴛɪᴄᴋᴇʀ ᴍᴀᴋᴇʀ*\n\n` +
            `Kirim/reply gambar atau video dengan caption:\n` +
            `\`${m.prefix}s\` — Stiker biasa\n` +
            `\`${m.prefix}s2\` — 🎬 Stiker video 1:1 langsung bersuara (maks ${MAX_DURATION}s)\n` +
            `\`${m.prefix}sa\` — 🔊 Sesi stiker bersuara (gambar/video + audio terpisah)\n\n` +
            `*ᴏᴘsɪ (.s):*\n` +
            `> \`--crop\` - Crop jadi kotak\n` +
            `> \`--resize WxH\` - Resize ke ukuran\n` +
            `> \`--circle\` - Bentuk lingkaran\n` +
            `> \`--rounded\` - Sudut melengkung\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}s --crop\`\n` +
            `> \`${m.prefix}s2\` *(reply video bersuara)*\n` +
            `> \`${m.prefix}s2 Pack|Author\`\n` +
            `> \`${m.prefix}sa\` *(reply gambar → lalu kirim audio)*`
        )
        return
    }

    await react('🕕')

    try {
        let buffer
        if (m.quoted && m.quoted.isMedia) {
            buffer = await m.quoted.download()
        } else if (m.isMedia) {
            buffer = await m.download()
        }
        if (!buffer) {
            await m.reply('❌ Gagal mendownload media!')
            await react('❌')
            return
        }

        const tempDir = path.join(process.cwd(), 'temp')
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

        if (isVideo) {
            const tmpV = path.join(tempDir, `dur_${Date.now()}.mp4`)
            fs.writeFileSync(tmpV, buffer)
            try {
                const { duration } = await probeVideoMeta(tmpV, 0)
                const limit = isAudioMode ? MAX_DURATION : 10
                if (duration > limit + 0.5) {
                    await m.reply(`❌ Video terlalu panjang!\n\n> Durasi: ${duration.toFixed(1)}s\n> Maksimal: ${limit}s`)
                    await react('☢')
                    if (fs.existsSync(tmpV)) fs.unlinkSync(tmpV)
                    return
                }
            } catch { }
            if (fs.existsSync(tmpV)) fs.unlinkSync(tmpV)
        }

        const packname = options.packname || botConfig?.sticker?.packname || config?.sticker?.packname || botConfig?.bot?.name || 'Mzkyzak-AI'
        const author = options.author || botConfig?.sticker?.author || config?.sticker?.author || botConfig?.owner?.name || 'Bot'

        const hasProcessing = options.crop || options.resize || options.circle || options.rounded
        if (hasProcessing) {
            const ext = isVideo ? 'mp4' : 'png'
            const inp = path.join(tempDir, `stk_in_${Date.now()}.${ext}`)
            const out = path.join(tempDir, `stk_out_${Date.now()}.${ext}`)
            fs.writeFileSync(inp, buffer)
            try {
                if (isImage) await processImage(inp, out, options)
                else await processVideo(inp, out, options)
                buffer = fs.readFileSync(out)
            } catch { }
            if (fs.existsSync(inp)) fs.unlinkSync(inp)
            if (fs.existsSync(out)) fs.unlinkSync(out)
        }

        /* ─── AUDIO STICKER (.sa) ─── */
        if (isAudioMode) {
            // Jika video → langsung proses (loading) dan kirim stiker bersuara tanpa notif sesi!
            if (isVideo) {
                await react('⏳')
                const tmpId = randomBytes(6).toString('hex')
                const inPath = path.join(os.tmpdir(), `sa_vid_${tmpId}.mp4`)
                const webpPath = path.join(os.tmpdir(), `sa_webp_${tmpId}.webp`)
                const oggPath = path.join(os.tmpdir(), `sa_ogg_${tmpId}.ogg`)
                try {
                    await fsp.writeFile(inPath, buffer)
                    const { duration, hasAudio } = await probeVideoMeta(inPath, 0)
                    if (hasAudio) {
                        const [rawWebp, audioResult] = await Promise.all([
                            convertVideoToSquareWebp(inPath, webpPath, duration),
                            extractOggOpus(inPath, oggPath)
                        ])
                        const stickerBuffer = await addStickerExif(rawWebp, packname, author)
                        const chosenSec = audioResult.realSeconds > 0 ? audioResult.realSeconds : (duration > 0 ? duration : 5)
                        await sendEmbeddedAudioSticker(sock, m.chat, stickerBuffer, true, audioResult.oggBuffer, chosenSec, m)
                        await react('✅')
                        return
                    }
                } finally {
                    await fsp.unlink(inPath).catch(() => { })
                    await fsp.unlink(webpPath).catch(() => { })
                    await fsp.unlink(oggPath).catch(() => { })
                }
            }

            // Jika gambar (atau video tanpa audio) → mulai sesi menunggu audio
            await react('⏳')
            const webpBuf = await toWebpForSession(buffer, isVideo)
            const webpExif = await addStickerExif(webpBuf, packname, author)
            await react('🔊')
            return startSession({
                m, sock, send,
                webpBuf: webpExif,
                isAnim: isVideo,
                packname, author,
                prefix: m.prefix || '.',
                cmd
            })
        }

        /* ─── NORMAL STICKER MODE (.s) ─── */
        if (isImage) {
            await sock.sendImageAsSticker(m.chat, buffer, m, { packname, author })
        } else if (isVideo) {
            await sock.sendVideoAsSticker(m.chat, buffer, m, { packname, author })
        }

        await react('✅')
    } catch (error) {
        console.error('[STICKER ERROR]', error)
        m.reply(te(m.prefix, m.command, m.pushName))
        await react('❌')
    }
}

// SEBELUM KITA HANDLER auto consume audio dulu lalu Kapan .sa session active


async function before(m, { sock }) {
    if (m.isBaileys || m.isBot) return false
    if (m.command) return false

    const key = sessionKey(m)
    const session = sessions.get(key)
    if (!session || session.processing) return false

    const info = detectMedia(m)
    if (info.kind !== 'audio' && info.kind !== 'video') return false

    const send = (t) => sock?.sendMessage?.(m.chat, { text: t }, { quoted: m })
    const react = async (emoji) => {
        sock?.sendMessage?.(m.chat, { react: { text: emoji, key: m.key } }).catch(() => { })
    }

    await consumeSession(m, sock, send, react, session, m, info)
    return true
}

export { pluginConfig as config, handler, before }
