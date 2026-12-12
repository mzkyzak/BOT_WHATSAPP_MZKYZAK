import { games } from '../../src/lib/mzkyzak-games.js'

// 1. REGISTRASI GAME KE ENGINE
games.register('tebakkota', {
    // === METADATA ===
    alias: ['tkota', 'tebakancity', 'cityguess', 'guesscity'],
    emoji: '🏙️',
    title: 'TEBAK KOTA',
    description: 'Tebak nama kota di Indonesia dan dunia berdasarkan ciri khas, julukan, ikon, atau fakta menariknya',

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
    dataFile: 'tebakkota.json',
    questionField: 'soal',
    answerField: 'jawaban',

    // === IMAGE CONFIGURATION ===
    hasImage: false,                      // Murni teks

    // === EKSTRA ===
    hintCount: 3
})

// 2. EXPORT INSTANCE HANDLER (WAJIB STANDAR V2)
const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakkota')
export { pluginConfig as config, handler, answerHandler }

