/**
 * plugins/tools/fotolive.js — MZKYZAK BOT
 * =========================================================
 * FOTO LIVE / LIVE PHOTO (WHATSAPP DUAL PAIRED MEDIA)
 * ---------------------------------------------------------
 * - Mengubah video pendek menjadi WhatsApp Live Photo
 * - Otomatis ekstrak frame pertama untuk Thumbnail JPEG
 * - PairedMediaType: 5 (Image) & PairedMediaType: 6 (Live Video)
 * =========================================================
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import ffmpeg from 'fluent-ffmpeg';
import { prepareWAMessageMedia, generateWAMessageFromContent } from 'mzkyzak';

try {
    if (ffmpegInstaller && ffmpegInstaller.path) {
        ffmpeg.setFfmpegPath(ffmpegInstaller.path);
    }
} catch (_) { }

const pluginConfig = {
    name: 'fotolive',
    alias: ['livephoto', 'livepic', 'photolive'],
    category: 'tools',
    description: 'Mengubah video menjadi WhatsApp Live Photo (Foto Bergerak)',
    usage: '.fotolive (reply video)',
    example: '.fotolive',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true
};

const handler = async (m, { sock, conn }) => {
    const client = sock || conn;
    if (!client) return;

    const flTmpVideo = path.join(os.tmpdir(), `lv_video_${Date.now()}_${Math.random().toString(36).substring(7)}.mp4`);
    const flTmpThumb = path.join(os.tmpdir(), `lv_thumb_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`);

    try {
        const q = m.quoted ? m.quoted : m;
        const mime = (q.msg || q).mimetype || q.mimetype || '';

        if (!mime.includes('video')) {
            return m.reply('⚠️ Balas/reply video pendek yang ingin dijadikan *Live Photo* ya!');
        }

        if (m.react) await m.react('⏳').catch(() => { });

        let flVideoBuffer;
        if (typeof q.download === 'function') {
            flVideoBuffer = await q.download();
        } else if (typeof m.download === 'function') {
            flVideoBuffer = await m.download();
        }

        if (!flVideoBuffer || flVideoBuffer.length === 0) {
            if (m.react) await m.react('❌').catch(() => { });
            return m.reply('❌ Gagal mendownload video, coba kirim ulang videonya!');
        }

        // Tulis buffer video ke temporary file
        fs.writeFileSync(flTmpVideo, flVideoBuffer);

        // Ekstrak frame pertama untuk cover/thumbnail foto menggunakan ffmpeg
        await new Promise((resolve, reject) => {
            ffmpeg(flTmpVideo)
                .outputOptions(['-vframes 1', '-q:v 2'])
                .output(flTmpThumb)
                .on('end', resolve)
                .on('error', reject)
                .run();
        });

        if (!fs.existsSync(flTmpThumb)) {
            throw new Error('Gagal mengekstrak thumbnail video');
        }

        const flThumbBuffer = fs.readFileSync(flTmpThumb);

        // Persiapkan media untuk upload WhatsApp
        const flImageMedia = await prepareWAMessageMedia(
            { image: flThumbBuffer },
            { upload: client.waUploadToServer }
        );
        const flVideoMedia = await prepareWAMessageMedia(
            { video: flVideoBuffer },
            { upload: client.waUploadToServer }
        );

        // Buat pesan gambar dengan status paired live
        const flPhotoMsg = generateWAMessageFromContent(
            m.chat,
            {
                imageMessage: {
                    ...flImageMedia.imageMessage,
                    contextInfo: { pairedMediaType: 5, statusSourceType: 0 }
                }
            },
            { quoted: m }
        );

        // Relay pesan foto utama
        await client.relayMessage(m.chat, flPhotoMsg.message, { messageId: flPhotoMsg.key.id });

        // Relay pesan video sebagai pasangan Live Photo (associated parent)
        await client.relayMessage(
            m.chat,
            {
                videoMessage: {
                    ...flVideoMedia.videoMessage,
                    contextInfo: { pairedMediaType: 6, statusSourceType: 0 }
                },
                messageContextInfo: {
                    messageAssociation: { associationType: 12, parentMessageKey: flPhotoMsg.key }
                }
            },
            {}
        );

        if (m.react) await m.react('✅').catch(() => { });

    } catch (e) {
        console.error('[FOTOLIVE ERROR]:', e);
        if (m.react) await m.react('❌').catch(() => { });
        m.reply('❌ Gagal membuat Live Photo. Pastikan videonya berdurasi pendek dan tidak corrupt!');
    } finally {
        try { if (fs.existsSync(flTmpVideo)) fs.unlinkSync(flTmpVideo); } catch (_) { }
        try { if (fs.existsSync(flTmpThumb)) fs.unlinkSync(flTmpThumb); } catch (_) { }
    }
};

handler.help = ['fotolive'];
handler.tags = ['tools', 'media'];
handler.command = /^(fotolive|livephoto|livepic|photolive)$/i;

export { pluginConfig as config, handler };
export default {
    config: pluginConfig,
    handler,
    command: ['fotolive', 'livephoto', 'livepic', 'photolive'],
    alias: ['livephoto', 'livepic', 'photolive'],
    run: (ctx) => handler(ctx && (ctx.m || ctx.msg) ? (ctx.m || ctx.msg) : ctx, ctx || {})
};

