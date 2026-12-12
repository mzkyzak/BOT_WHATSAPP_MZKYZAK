import { games } from '../../src/lib/mzkyzak-games.js'

games.register('tebakcode', {
    alias: ['guesscode', 'tcode', 'tebakkode', 'tebakoutput'],
    emoji: '👨‍💻',
    title: 'TEBAK CODE',
    description: 'Tebak output atau hasil dari potongan kode pemrograman',
    questionField: 'soal',
    answerField: 'jawaban'
})

const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakcode')
export { pluginConfig as config, handler, answerHandler }
