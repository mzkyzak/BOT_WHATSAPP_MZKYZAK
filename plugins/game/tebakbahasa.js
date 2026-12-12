import { games } from '../../src/lib/mzkyzak-games.js'

games.register('tebakbahasa', {
    alias: ['guesslang', 'tebakprog', 'tbahasa', 'tebakbahasapemrograman'],
    emoji: '💻',
    title: 'TEBAK BAHASA PEMROGRAMAN',
    description: 'Tebak nama bahasa pemrograman dari petunjuk atau sintaks',
    questionField: 'soal',
    answerField: 'jawaban'
})

const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakbahasa')
export { pluginConfig as config, handler, answerHandler }
