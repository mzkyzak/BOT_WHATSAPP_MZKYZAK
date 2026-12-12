import axios from 'axios'
import config from '../../config.js'
import te from '../../src/lib/mzkyzak-error.js'
const pluginConfig = {
    name: 'dolphin',
    alias: ['dolphinai', 'dphn'],
    category: 'ai',
    description: 'Chat dengan Dolphin AI (24B Model)',
    usage: '.dolphin <pertanyaan> atau .dolphin --<template> <pertanyaan>',
    example: '.dolphin jelaskan tentang AI',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

import { GPT5 } from '../../src/scraper/gpt5.js'
import gemini from '../../src/scraper/gemini.js'

const TEMPLATES = ['logical', 'creative', 'summarize', 'code-beginner', 'code-advanced']

async function dolphinAI(question, template = 'logical') {
    const templatePrompts = {
        logical: 'Jawab dengan analisis logis, sistematis, dan terstruktur.',
        creative: 'Jawab dengan gaya kreatif, ekspresif, dan menarik.',
        summarize: 'Buat ringkasan yang padat, jelas, dan to the point.',
        'code-beginner': 'Jawab dengan penjelasan kode yang mudah dipahami pemula.',
        'code-advanced': 'Jawab dengan kode tingkat lanjut yang efisien dan optimal.'
    };

    const instruction = `Kamu adalah Dolphin AI (24B Model). Mode: ${template}. ${templatePrompts[template] || ''} Berikan jawaban yang lugas, cerdas, dan tidak kaku.`;

    try {
        const res = await GPT5(question, {
            model: 'deepseek/deepseek-chat',
            history: [{ role: 'system', content: instruction }]
        });
        if (res && res.answer) return res.answer;
    } catch (e) {
        console.warn('[Dolphin fallback to Gemini]', e?.message);
    }

    const gemRes = await gemini({ message: question, instruction });
    if (gemRes && gemRes.text) return gemRes.text;

    throw new Error('Tidak ada respon dari AI');
}

async function handler(m, { sock }) {
    let text = m.text?.trim()
    
    if (!text) {
        return m.reply(
            `🐬 *ᴅᴏʟᴘʜɪɴ ᴀɪ*\n\n` +
            `> Chat dengan Dolphin AI 24B Model\n\n` +
            `╭┈┈⬡「 📋 *ᴛᴇᴍᴘʟᴀᴛᴇs* 」\n` +
            `┃ • \`logical\` - Jawaban logis\n` +
            `┃ • \`creative\` - Jawaban kreatif\n` +
            `┃ • \`summarize\` - Ringkasan\n` +
            `┃ • \`code-beginner\` - Kode pemula\n` +
            `┃ • \`code-advanced\` - Kode lanjutan\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `> *Contoh:*\n` +
            `> ${m.prefix}dolphin apa itu AI?\n` +
            `> ${m.prefix}dolphin --creative buat puisi`
        )
    }
    
    let template = 'logical'
    
    const templateMatch = text.match(/^--(\S+)\s+/)
    if (templateMatch) {
        const requestedTemplate = templateMatch[1].toLowerCase()
        if (TEMPLATES.includes(requestedTemplate)) {
            template = requestedTemplate
            text = text.replace(templateMatch[0], '').trim()
        }
    }
    
    if (!text) {
        return m.reply(`❌ Masukkan pertanyaan!`)
    }
    
    await m.react('🕕')
    
    try {
        const result = await dolphinAI(text, template)
        await m.reply(result)
        
        await m.react('✅')
        
    } catch (error) {
        await m.react('☢')
        m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }