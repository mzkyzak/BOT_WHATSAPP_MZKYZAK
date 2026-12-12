import { cpus } from 'os'
import { spawn } from 'child_process'
import { logger } from './mzkyzak-logger.js'

const CONCURRENCY = Math.max(2, cpus().length)
const TIMEOUT = 60_000

let FFMPEG_BIN = 'ffmpeg'
try {
    const req = (await import('module')).createRequire(import.meta.url)
    const installed = req('@ffmpeg-installer/ffmpeg')
    if (installed?.path) FFMPEG_BIN = installed.path
} catch {}

let queue = []
let running = 0

function runNext() {
    while (running < CONCURRENCY && queue.length > 0) {
        const task = queue.shift()
        running++
        task.execute()
            .then(task.resolve)
            .catch(task.reject)
            .finally(() => {
                running--
                runNext()
            })
    }
}

function parseCommandToArgs(cmd) {
    if (Array.isArray(cmd)) return cmd
    const str = String(cmd || '').trim().replace(/^ffmpeg\s+/i, '')
    const args = []
    let current = ''
    let inQuote = false
    let quoteChar = ''

    for (let i = 0; i < str.length; i++) {
        const char = str[i]
        if (inQuote) {
            if (char === quoteChar) {
                inQuote = false
            } else {
                current += char
            }
        } else if (char === '"' || char === "'") {
            inQuote = true
            quoteChar = char
        } else if (/\s/.test(char)) {
            if (current.length > 0) {
                args.push(current)
                current = ''
            }
        } else {
            current += char
        }
    }
    if (current.length > 0) {
        args.push(current)
    }
    return args
}

function queueFFmpeg(command) {
    return new Promise((resolve, reject) => {
        const execute = () => new Promise((res, rej) => {
            const args = parseCommandToArgs(command)
            const child = spawn(FFMPEG_BIN, args)
            let timedOut = false
            let stderr = ''

            const timer = setTimeout(() => {
                timedOut = true
                child.kill('SIGKILL')
            }, TIMEOUT)

            child.stderr?.on('data', (chunk) => {
                stderr += chunk.toString()
                if (stderr.length > 2000) stderr = stderr.slice(-2000)
            })

            child.on('close', (code) => {
                clearTimeout(timer)
                if (timedOut) return rej(new Error(`FFmpeg timeout (${TIMEOUT / 1000}s)`))
                if (code !== 0) {
                    const lastLine = stderr.trim().split('\n').filter(Boolean).pop() || `Code ${code}`
                    return rej(new Error(`FFmpeg error: ${lastLine}`))
                }
                res()
            })

            child.on('error', (err) => {
                clearTimeout(timer)
                rej(err)
            })
        })

        queue.push({ execute, resolve, reject })
        runNext()
    })
}

function getQueueStats() {
    return {
        running,
        queued: queue.length,
        concurrency: CONCURRENCY
    }
}

export { queueFFmpeg, getQueueStats, CONCURRENCY, FFMPEG_BIN }
