import { games } from '../../src/lib/mzkyzak-games.js'

games.register('tebakheroml', {
    alias: ['tebakhero', 'whohero', 'heroml'],
    emoji: '⚔️',
    title: 'TEBAK HERO ML',
    description: 'Tebak nama hero Mobile Legends beserta role & build itemnya',
    timeout: 90000,
    hasImage: true,
    questionField: 'deskripsi',
    hintCount: 3
})

const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakheroml')
export { pluginConfig as config, handler, answerHandler }
