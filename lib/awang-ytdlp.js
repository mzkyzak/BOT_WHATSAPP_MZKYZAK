import { spawn } from 'node:child_process'
import path from 'node:path'
import os from 'node:os'
import fs from 'fs-extra'
import { randomUUID } from 'node:crypto'
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg'

export async function ensureYtDlp() {
  return 'yt-dlp'
}

export async function getFfmpegBinPath() {
  if (ffmpegInstaller?.path) {
    try {
      if (await fs.pathExists(ffmpegInstaller.path)) {
        return ffmpegInstaller.path
      }
    } catch {}
  }
  return 'ffmpeg'
}

export async function ytDlpExtractAudio(url, maxSizeBytes = 25 * 1024 * 1024, options = {}) {
  const bin = await ensureYtDlp()
  const token = randomUUID()
  const prefix = options.prefix || 'yt-audio'
  const outputFile = path.join(os.tmpdir(), `${prefix}-${token}.m4a`)

  return new Promise((resolve, reject) => {
    const proc = spawn(
      bin,
      [
        url,
        '-x',
        '--audio-format',
        'm4a',
        '-o',
        outputFile,
        '--no-playlist',
        '--quiet',
        '--no-warnings',
      ],
      {
        windowsHide: true,
        stdio: ['ignore', 'ignore', 'pipe'],
      }
    )

    let stderr = ''
    proc.stderr?.on('data', chunk => {
      stderr += chunk.toString()
    })

    proc.on('close', async code => {
      if (code !== 0) {
        return reject(
          new Error(stderr.trim() || `yt-dlp extract audio failed (${code})`)
        )
      }

      try {
        const exists = await fs.pathExists(outputFile)
        if (!exists) {
          return reject(new Error('Audio file missing after yt-dlp extract.'))
        }
        resolve(outputFile)
      } catch (e) {
        reject(e)
      }
    })

    proc.on('error', reject)
  })
}
