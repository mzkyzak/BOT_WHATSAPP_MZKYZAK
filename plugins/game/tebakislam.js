import { games } from '../../src/lib/mzkyzak-games.js'

games.register('tebakislam', {
    alias: ['ti', 'quizislam', 'islamquiz'],
    emoji: '☪️',
    title: 'TEBAK ISLAM',
    description: 'Tebak pengetahuan Islam (Sejarah Nabi, Fikih, Al-Quran, Akhlak)',
    timeout: 90000,
    hintCount: 2
})

const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakislam')
export { pluginConfig as config, handler, answerHandler }
