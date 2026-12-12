/**
 * lib/sticker.js
 * Converts image/video buffer to WebP sticker buffer
 * Uses wa-sticker-formatter (already installed)
 */

import { Sticker, StickerTypes } from 'wa-sticker-formatter'

/**
 * Convert media buffer to WebP sticker
 * @param {Buffer} img - Image or video buffer
 * @param {Boolean} isVideo - Whether the buffer is a video (unused, auto-detected)
 * @param {String} packname - Sticker pack name
 * @param {String} author - Sticker author name
 * @returns {Promise<Buffer>} WebP sticker buffer
 */
export async function sticker(img, isVideo = false, packname = '', author = '') {
    const stickerObj = new Sticker(img, {
        pack: packname || 'BOT',
        author: author || 'MZKYZAK',
        type: StickerTypes.FULL,
        quality: 70
    })

    return await stickerObj.toBuffer()
}

export default sticker

