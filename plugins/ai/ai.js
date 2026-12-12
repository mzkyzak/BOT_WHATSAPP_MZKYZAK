import gemini from '../../src/scraper/gemini.js';
import { AIRich } from '../../src/lib/mzkyzak-builder.js';
import { fetchBuffer } from '../../src/lib/mzkyzak-utils.js';
import { uploadImage } from '../../src/lib/mzkyzak-uploader.js';
import te from '../../src/lib/mzkyzak-error.js';

const pluginConfig = {
    name: 'ai',
    alias: ['ai4chat', 'gemini', 'googleai', 'bard'],
    category: 'ai',
    description: 'Chat cerdas dengan AI (mendukung gambar real-time, tabel, kode via AIRich)',
    usage: '.ai <pertanyaan atau permintaan gambar>',
    example: '.ai tolong gambar gajah',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
};

const sessions = {};

const systemPrompt = `Kamu adalah asisten AI yang cerdas dan canggih (Mzkyzak AI).
Gunakan format markdown secara ketat:
1. Jika membuat daftar perbandingan atau sekumpulan data, SELALU gunakan format tabel markdown (diawali dan diakhiri dengan '|').
2. Jika memberikan kode pemrograman, SELALU bungkus dengan markdown code block (\`\`\`bahasa ... \`\`\`).
3. Gunakan formatting teks tebal (*teks*) untuk menekankan sesuatu, atau hashtag (#) untuk judul / penjelas besar.
Pastikan semua respon terstruktur dengan baik agar sistem AIRich dapat merendernya dengan cantik.`;

/**
 * Deteksi apakah pengguna meminta untuk membuatkan / menggambar gambar
 * Contoh: "tolong gambar gajah", "buatkan gambar pemandangan", "lukiskan mobil sport", dll.
 */
function checkImageRequest(text) {
    if (!text) return null;
    const trimmed = text.trim();

    // Pola 1: perintah menggambar langsung (tolong gambarkan..., gambarkan..., lukiskan..., draw...)
    const drawVerbRegex = /^(?:tolong\s+|coba\s+|bisakah\s+(?:kamu\s+)?|bisa\s+)?(?:gambarkan|gambarin|lukiskan|lukisin|draw|paint)\s+(?:sebuah\s+|seekor\s+|seorang\s+)?(?:gambar|foto|lukisan|image|picture|photo)?\s*(?:tentang|dari)?\s*:?\s*(.+)$/i;
    let match = trimmed.match(drawVerbRegex);
    if (match && match[1]) {
        let p = match[1].trim().replace(/^(tentang|dari|sebuah|seekor|seorang)\s+/i, '');
        if (p.length >= 2) return p;
    }

    // Pola 2: (buatkan/bikin/generate/ciptakan) + (gambar/foto/lukisan/image/wallpaper/visual)
    const makeImageRegex = /^(?:tolong\s+|coba\s+|bisakah\s+(?:kamu\s+)?|bisa\s+)?(?:buatkan|buat|bikinin|bikin|ciptakan|generate|create|render)\s+(?:sebuah\s+|seekor\s+|seorang\s+)?(?:gambar|foto|lukisan|image|picture|photo|wallpaper|visual)\s*(?:tentang|dari)?\s*:?\s*(.+)$/i;
    match = trimmed.match(makeImageRegex);
    if (match && match[1]) {
        let p = match[1].trim().replace(/^(tentang|dari|sebuah|seekor|seorang)\s+/i, '');
        if (p.length >= 2) return p;
    }

    // Pola 3: (tolong\s+)?(gambar|foto|lukisan) + <subjek> (bukan pertanyaan penjelasan)
    const directRegex = /^(?:tolong\s+)?(?:gambar|foto|lukisan)\s+(?:sebuah\s+|seekor\s+|seorang\s+)?(?!apa|adalah|siapa|kenapa|mengapa|bagaimana|dimana|kapan)(.+)$/i;
    match = trimmed.match(directRegex);
    if (match && match[1]) {
        let p = match[1].trim().replace(/^(tentang|dari|sebuah|seekor|seorang)\s+/i, '');
        if (p.length >= 2) return p;
    }

    return null;
}

/**
 * Generate AI Image secara real-time dengan multi-source fallback
 */
async function generateAIImage(prompt) {
    if (!prompt) return null;
    const cleanPrompt = encodeURIComponent(prompt.trim());

    // 1. Pollinations AI (Real-time Flux/Turbo)
    try {
        const seed = Math.floor(Math.random() * 10000000);
        const url = `https://image.pollinations.ai/prompt/${cleanPrompt}?nologo=true&seed=${seed}`;
        const buffer = await fetchBuffer(url, { timeout: 25000 });
        if (buffer && buffer.length > 5000) {
            return buffer;
        }
    } catch (e) {
        console.warn('[AI Image Generator: Pollinations failed, trying Abztech]', e?.message);
    }

    // 2. Abztech AI Generator fallback
    try {
        const url = `https://api-abztech.zone.id/ai/genimg?text=${cleanPrompt}`;
        const buffer = await fetchBuffer(url, { timeout: 25000 });
        if (buffer && buffer.length > 5000) {
            return buffer;
        }
    } catch (e) {
        console.warn('[AI Image Generator: Abztech failed]', e?.message);
    }

    return null;
}

/**
 * Memasukkan struktur teks, kode, dan tabel markdown ke dalam AIRich
 */
function populateAIRichFromText(aiRich, replyText) {
    const lines = replyText.split('\n');
    let currentTable = [];
    let currentCode = [];
    let inCode = false;
    let codeLang = '';
    let textBuffer = [];

    const flushText = () => {
        if (textBuffer.length > 0) {
            aiRich.addText(textBuffer.join('\n').trim());
            textBuffer = [];
        }
    };

    const flushTable = () => {
        if (currentTable.length > 0) {
            const tableData = currentTable.map(line => {
                return line.split('|').map(c => c.trim()).filter((_, i, arr) => i !== 0 && i !== arr.length - 1);
            });
            const filteredTableData = tableData.filter(row => !row.every(c => /^[-:]+$/.test(c)));

            if (filteredTableData.length > 0 && filteredTableData.every(row => row.length > 0)) {
                aiRich.addTable(filteredTableData);
            } else {
                aiRich.addText(currentTable.join('\n'));
            }
            currentTable = [];
        }
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (line.trim().startsWith('```')) {
            if (!inCode) {
                flushText();
                flushTable();
                inCode = true;
                codeLang = line.trim().substring(3).trim() || 'text';
            } else {
                inCode = false;
                aiRich.addCode(codeLang, currentCode.join('\n'));
                currentCode = [];
            }
            continue;
        }

        if (inCode) {
            currentCode.push(line);
            continue;
        }

        if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
            flushText();
            currentTable.push(line.trim());
            continue;
        }

        flushTable();
        textBuffer.push(line);
    }

    flushText();
    flushTable();
}

async function handler(m, { sock }) {
    const text = m.text?.trim();

    if (!text) {
        return m.reply(
            `🤖 *AI*\n\n` +
            `> Halo! Aku asisten cerdas\n\n` +
            `*Cara penggunaan:*\n` +
            `> \`${m.prefix}ai <pertanyaan atau permintaan gambar>\`\n\n` +
            `*Contoh:*\n` +
            `> \`${m.prefix}ai tolong gambar gajah\`\n` +
            `> \`${m.prefix}ai buatkan tabel perbandingan vue dan react\``
        );
    }

    await m.react('🕕');

    const userJid = m.sender;
    const sessionId = sessions[userJid] || null;

    try {
        const imagePrompt = checkImageRequest(text);
        let replyText = '';
        let imageBuffer = null;

        if (imagePrompt) {
            // Mode Real-Time Image + Penjelasan Text (AIRich)
            const imageInstruction = `Kamu adalah asisten AI cerdas (Mzkyzak AI).
Pengguna meminta digambarkan: "${imagePrompt}". Gambar AI berkualitas tinggi sedang digenerate dan dikirim secara real-time bersama pesanmu.
Berikan respon yang ramah, antusias, dan jelaskan sedikit fakta menarik atau deskripsi visual tentang "${imagePrompt}".
Gunakan format markdown tebal (*teks*) dan rapi. JANGAN PERNAH mengatakan kamu tidak bisa membuat gambar.`;

            const [img, gemResult] = await Promise.all([
                generateAIImage(imagePrompt),
                gemini({
                    message: text,
                    instruction: imageInstruction,
                    sessionId: sessionId
                }).catch(err => {
                    console.warn('[AI Gemini Image Text Error]', err?.message);
                    return { text: `✨ Berikut adalah gambar *${imagePrompt}* yang kamu minta!\nDibuat secara real-time dengan AI.` };
                })
            ]);

            imageBuffer = img;

            if (gemResult && gemResult.sessionId) {
                sessions[userJid] = gemResult.sessionId;
            }

            replyText = gemResult?.text || `✨ Berikut adalah gambar *${imagePrompt}* yang kamu minta!`;

            // Dapatkan direct link HD untuk unduh langsung
            if (imageBuffer) {
                try {
                    const directUrl = await uploadImage(imageBuffer);
                    if (directUrl) {
                        replyText += `\n\n> 📥 *Link Unduh HD:* ${directUrl}`;
                    }
                } catch (upErr) {
                    console.warn('[AI Image Upload HD Error]', upErr?.message);
                }
            }
        } else {
            // Mode Chat biasa
            const result = await gemini({
                message: text,
                instruction: systemPrompt,
                sessionId: sessionId
            });

            if (result && result.sessionId) {
                sessions[userJid] = result.sessionId;
            }

            replyText = result?.text || '';
        }

        const aiRich = new AIRich(sock);

        // Jika ada gambar hasil generate AI, masukkan ke AIRich
        if (imageBuffer) {
            aiRich.addImage(imageBuffer);
        }

        // Masukkan struktur teks/tabel/kode
        populateAIRichFromText(aiRich, replyText);

        try {
            await aiRich.send(m.chat, { quoted: m });
        } catch (richError) {
            console.warn('[AIRich Send Error, fallback to standard message]', richError?.message);
            if (imageBuffer) {
                await sock.sendMessage(m.chat, {
                    image: imageBuffer,
                    caption: replyText
                }, { quoted: m });
            } else {
                await m.reply(replyText);
            }
            await m.react('✅');
            return;
        }

        // Kirim juga file gambar asli ke chat agar pengguna bisa 100% langsung mengunduh/menyimpannya ke galeri
        // (tombol "Unduh" bawaan kartu Meta GenAI di aplikasi WA sering diblokir oleh Meta untuk bot non-resmi)
        if (imageBuffer) {
            try {
                await sock.sendMessage(m.chat, {
                    image: imageBuffer,
                    caption: `📥 *Gambar AI Siap Disimpan*\n> Gambar telah dikirim agar bisa langsung kamu simpan ke galeri HP.`
                }, { quoted: m });
            } catch (mediaErr) {
                console.warn('[Auto send media image error]', mediaErr?.message);
            }
        }

        await m.react('✅');
    } catch (error) {
        console.error('[AI Error]', error);
        await m.react('☢');
        return m.reply(te(m.prefix, m.command, m.pushName));
    }
}

export { pluginConfig as config, handler };