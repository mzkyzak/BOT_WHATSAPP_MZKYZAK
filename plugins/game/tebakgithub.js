import { games } from '../../src/lib/mzkyzak-games.js'

games.register('tebakgithub', {
    alias: ['guessgithub', 'tgithub', 'tebakrepo', 'tebaktool'],
    emoji: '🐙',
    title: 'TEBAK GITHUB & TOOLS',
    description: 'Tebak repository GitHub, library, dan tools developer ekosistem mzkyzak',
    questionField: 'soal',
    answerField: 'jawaban'
})

const { config: pluginConfig, handler, answerHandler } = games.createPlugin('tebakgithub')
export { pluginConfig as config, handler, answerHandler }
