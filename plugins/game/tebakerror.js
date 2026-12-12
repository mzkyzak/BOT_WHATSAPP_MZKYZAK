import { games } from '../../src/lib/mzkyzak-games.js'

games.register('tebakerror', {
    alias: ['guesserror', 'terror', 'jeniskeliruan', 'tebakbug'],
    emoji: '⚠️',
    title: 'TEBAK ERROR',
    description: 'Tebak jenis error atau kode status dari skenario bug pemrograman',
    questionField: 'soal',
    answerField: 'jawaban'
})

const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakerror')
export { pluginConfig as config, handler, answerHandler }
