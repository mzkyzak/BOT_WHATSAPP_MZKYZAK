

import { games } from '../../src/lib/mzkyzak-games.js'

// 1. REGISTRASI GAME KE ENGINE
games.register('tebaklaptop', {
    // === METADATA ===
    alias: ['tlaptop', 'mereklaptop', 'brandlaptop', 'tebaknotebook'],
    emoji: '💻',
    title: 'TEBAK MEREK LAPTOP',
    description: 'Tebak merek laptop berdasarkan petunjuk seri, fitur khas, atau ciri uniknya',

    // === BEHAVIOR & TIMING ===
    timeout: 60000,                       // 60 detik waktu jawab
    cooldown: 5,                          // Jeda 5 detik antar command

    // === REWARDS (Hadiah Game) ===
    rewards: {
        energi: 3,
        koin: 500,
        exp: 1000
    },

    // === DATA CONFIGURATION ===
    dataFile: 'tebaklaptop.json',
    questionField: 'soal',
    answerField: 'jawaban',

    // === IMAGE CONFIGURATION ===
    hasImage: false,                      // Murni teks

    // === EKSTRA ===
    hintCount: 3
})

// 2. EXPORT INSTANCE HANDLER (WAJIB STANDAR V2)
const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebaklaptop')
export { pluginConfig as config, handler, answerHandler }

