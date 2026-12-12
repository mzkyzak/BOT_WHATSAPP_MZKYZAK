import { games } from '../../src/lib/mzkyzak-games.js'

games.register('tebakbuah', {
    alias: ['buah', 'guessfruit'],
    emoji: '🍉',
    title: 'TEBAK BUAH',
    description: 'Game tebak nama buah-buahan dari ciri-ciri dan karakteristiknya',
    timeout: 60000,
    hasImage: false,
    questionField: 'soal',
    answerField: 'jawaban',
    hintCount: 3
})

const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakbuah')
export { pluginConfig as config, handler, answerHandler }

