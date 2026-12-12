import { games } from '../../src/lib/mzkyzak-games.js'

// 1. REGISTRASI GAME KE ENGINE
games.register('tebaknovel', {
    // === METADATA ===
    alias: ['tnovel', 'novel', 'tebakbuku', 'guessnovel'],
    emoji: '📚',
    title: 'TEBAK NOVEL',
    description: 'Tebak judul novel Indonesia / fiksi populer berdasarkan sinopsis, kutipan, tokoh cerita, atau premisnya',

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
    dataFile: 'tebaknovel.json',
    questionField: 'soal',
    answerField: 'jawaban',

    // === IMAGE CONFIGURATION ===
    hasImage: false,                      // Murni teks

    // === EKSTRA ===
    hintCount: 3
})

// 2. EXPORT INSTANCE HANDLER (STANDAR V2)
const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebaknovel')
export { pluginConfig as config, handler, answerHandler }

