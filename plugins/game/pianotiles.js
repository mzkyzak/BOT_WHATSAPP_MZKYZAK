/**
 * plugins/game/pianotiles.js — MZKYZAK BOT
 * =========================================================
 * GAME PIANO TILES / MAGIC TILES 3 PROFESSIONAL MOBILE WEB
 * ---------------------------------------------------------
 * - 4 Lanes scrolling 60 FPS Canvas (Hardware Accelerated)
 * - Tampilan langsung aktif: Balok START siap ketuk tanpa popup macet
 * - Real Grand Piano Web Audio Synthesizer (polifonik, zero-latency)
 * - Mendukung cari lagu dari YouTube via .piano <judul lagu>
 * - Koleksi lagu hit bawaan (Faded, Canon in D, Für Elise, Turkish March, Golden Hour, dll)
 * - Efek visual partikel percikan, gelombang ripple, & judgment (PERFECT/GREAT/COOL)
 * - Multi-touch mobile swipe/tap + Keyboard shortcut (D, F, J, K / 1, 2, 3, 4)
 * - Bebas dari broken image (100% Full Vector SVG & Canvas)
 * =========================================================
 */

'use strict';

import yts from 'yt-search';
import { AIRich } from '../../src/lib/mzkyzak-builder.js';
import te from '../../src/lib/mzkyzak-error.js';

const pluginConfig = {
  name: 'pianotiles',
  alias: ['piano', 'magictiles', 'pianotile', 'ptiles'],
  category: 'game',
  description: 'Main game Piano Tiles / Magic Tiles lagu populer dengan suara grand piano & efek real-time',
  usage: '.piano [judul lagu]',
  example: '.piano faded atau .piano canon in d',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJSON(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

/**
 * Template HTML5 Piano Tiles Game Profesional (Direct Play, Zero Broken Image)
 */
function generatePianoTilesHTML(songData, playerName) {
  const safePlayer = escapeHTML(playerName || 'Player');
  const safeTitle = escapeHTML(songData.title || 'Alan Walker - Faded');
  const safeArtist = escapeHTML(songData.artist || 'Alan Walker');
  const songJson = escapeJSON(songData);

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>🎹 PIANO TILES PRO - MZKYZAK</title>
<style>
:root {
  --bg-dark: #070914;
  --bg-card: rgba(18, 22, 40, 0.85);
  --border-glass: rgba(255, 255, 255, 0.12);
  --accent-cyan: #00f2fe;
  --accent-blue: #4facfe;
  --accent-purple: #7f00ff;
  --accent-pink: #e100ff;
  --gold: #ffd700;
  --gold-glow: rgba(255, 215, 0, 0.6);
  --text-main: #ffffff;
  --text-dim: #9aa8bf;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: var(--bg-dark);
  font-family: var(--font-family);
  color: var(--text-main);
  touch-action: manipulation;
}

/* Background Animated Gradient Mesh */
body::before {
  content: '';
  position: fixed;
  inset: -10px;
  background: radial-gradient(circle at 20% 30%, rgba(127, 0, 255, 0.22) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(0, 242, 254, 0.2) 0%, transparent 50%),
              radial-gradient(circle at 50% 90%, rgba(225, 0, 255, 0.15) 0%, transparent 60%);
  filter: blur(35px);
  z-index: 0;
}

#game-container {
  position: relative;
  width: 100%;
  max-width: 440px;
  height: 100vh;
  height: 100dvh;
  margin: 0 auto;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: rgba(9, 12, 24, 0.7);
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.8), inset 0 0 0 1px var(--border-glass);
  z-index: 1;
}

/* TOP STATUS BAR */
.top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 8px 12px;
  z-index: 20;
  background: linear-gradient(180deg, rgba(7, 9, 20, 0.95) 0%, rgba(7, 9, 20, 0.7) 70%, rgba(7, 9, 20, 0) 100%);
  display: flex;
  flex-direction: column;
  gap: 6px;
  pointer-events: none;
}

.top-bar * {
  pointer-events: auto;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.song-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--border-glass);
  padding: 4px 10px;
  border-radius: 20px;
  max-width: 65%;
  cursor: pointer;
}

.song-badge:active {
  background: rgba(255, 255, 255, 0.16);
}

.piano-icon-svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: var(--accent-cyan);
}

.song-meta {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: left;
}

.song-title-text {
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.song-artist-text {
  font-size: 8.5px;
  color: var(--text-dim);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--border-glass);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 13px;
  transition: transform 0.15s, background 0.15s;
}

.icon-btn:active {
  transform: scale(0.9);
  background: rgba(255, 255, 255, 0.2);
}

/* PROGRESS & STAR BAR */
.progress-container {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.stars-track {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
}

.star-icon {
  color: rgba(255, 255, 255, 0.2);
  transition: color 0.3s, transform 0.3s;
}

.star-icon.active {
  color: var(--gold);
  text-shadow: 0 0 8px var(--gold-glow);
  transform: scale(1.15);
}

.progress-bar-bg {
  flex: 1;
  height: 5px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, var(--accent-cyan), var(--accent-purple), var(--accent-pink));
  border-radius: 5px;
  transition: width 0.1s linear;
  box-shadow: 0 0 8px rgba(0, 242, 254, 0.5);
}

/* LIVE SCORE DISPLAY */
.score-board {
  text-align: center;
  margin-top: 2px;
}

.score-num {
  font-size: 32px;
  font-weight: 900;
  letter-spacing: 1px;
  background: linear-gradient(180deg, #ffffff 40%, #b8c4d8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.combo-text {
  font-size: 11px;
  font-weight: 800;
  color: var(--accent-cyan);
  text-shadow: 0 0 8px rgba(0, 242, 254, 0.8);
  opacity: 0;
  transform: scale(0.85);
  transition: opacity 0.18s, transform 0.18s;
  margin-top: 2px;
}

.combo-text.show {
  opacity: 1;
  transform: scale(1);
}

/* CANVAS GAME AREA */
#canvas-wrap {
  position: relative;
  width: 100%;
  flex: 1;
  overflow: hidden;
  touch-action: none;
}

#pianoCanvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* JUDGMENT FLOATING POPUP */
.judgment-popup {
  position: absolute;
  bottom: 24%;
  left: 50%;
  transform: translate(-50%, 0) scale(0.6);
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 2px;
  pointer-events: none;
  opacity: 0;
  transition: transform 0.16s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.25s;
  z-index: 15;
}

.judgment-popup.perfect {
  color: var(--gold);
  text-shadow: 0 0 15px var(--gold-glow), 0 0 30px rgba(255, 215, 0, 0.5);
}

.judgment-popup.great {
  color: var(--accent-cyan);
  text-shadow: 0 0 15px rgba(0, 242, 254, 0.8);
}

.judgment-popup.cool {
  color: #38ef7d;
  text-shadow: 0 0 15px rgba(56, 239, 125, 0.8);
}

.judgment-popup.show {
  opacity: 1;
  transform: translate(-50%, -24px) scale(1.1);
}

/* OVERLAYS (GAME OVER & SONG SELECTOR ONLY) */
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(6, 8, 18, 0.9);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
  z-index: 50;
  opacity: 1;
  visibility: visible;
  transition: opacity 0.25s, visibility 0.25s;
  text-align: center;
}

.overlay.hidden {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

/* GAME OVER SCREEN */
.gameover-badge {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #ff4b72;
  text-transform: uppercase;
  margin-bottom: 6px;
}

.rank-badge {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--gold) 0%, #b8860b 100%);
  color: #000;
  font-size: 30px;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 25px var(--gold-glow);
  margin-bottom: 12px;
}

.final-score {
  font-size: 40px;
  font-weight: 900;
  color: #fff;
  line-height: 1;
  margin-bottom: 4px;
  font-variant-numeric: tabular-nums;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  width: 100%;
  max-width: 300px;
  margin: 14px 0 20px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--border-glass);
  border-radius: 10px;
  padding: 8px;
  text-align: center;
}

.stat-label {
  font-size: 9px;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  margin-top: 2px;
}

.actions-row {
  display: flex;
  gap: 10px;
  width: 100%;
  max-width: 300px;
}

.btn-action {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  border: none;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: transform 0.15s;
}

.btn-action:active {
  transform: scale(0.95);
}

.btn-primary {
  background: linear-gradient(135deg, var(--accent-cyan), var(--accent-blue));
  color: #070914;
  box-shadow: 0 6px 18px rgba(0, 242, 254, 0.35);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid var(--border-glass);
  color: #fff;
}

/* SONG SELECTOR DRAWER */
.song-list-wrap {
  width: 100%;
  max-width: 320px;
  max-height: 260px;
  overflow-y: auto;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid var(--border-glass);
  margin: 14px 0;
  padding: 6px;
  scrollbar-width: thin;
}

.song-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  margin-bottom: 6px;
  cursor: pointer;
  transition: background 0.15s;
}

.song-item:active, .song-item.active {
  background: rgba(0, 242, 254, 0.18);
  border: 1px solid rgba(0, 242, 254, 0.4);
}

.song-item-info {
  text-align: left;
  overflow: hidden;
  padding-right: 8px;
}

.song-item-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-item-author {
  font-size: 9.5px;
  color: var(--text-dim);
}

.song-item-diff {
  font-size: 10px;
  color: var(--gold);
  flex-shrink: 0;
}
</style>
</head>
<body>

<div id="game-container">
  <!-- TOP STATUS BAR -->
  <div class="top-bar">
    <div class="header-row">
      <div class="song-badge" id="btn-song-menu" title="Klik untuk ganti lagu">
        <svg class="piano-icon-svg" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 7h2v6H7zm4 0h2v6h-2zm4 0h2v6h-2z"/>
        </svg>
        <div class="song-meta">
          <div class="song-title-text" id="hud-song-title">${safeTitle}</div>
          <div class="song-artist-text" id="hud-song-artist">${safeArtist}</div>
        </div>
      </div>
      <div class="header-actions">
        <button class="icon-btn" id="btn-sound" title="Suara Mute/Aktif">🔊</button>
        <button class="icon-btn" id="btn-list" title="Pilih Lagu Lain">🎵</button>
      </div>
    </div>

    <!-- STAR & PROGRESS BAR -->
    <div class="progress-container">
      <div class="stars-track">
        <span class="star-icon" id="star-1">★</span>
        <span class="star-icon" id="star-2">★</span>
        <span class="star-icon" id="star-3">★</span>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill" id="progress-fill"></div>
      </div>
    </div>

    <!-- SCORE & COMBO -->
    <div class="score-board">
      <div class="score-num" id="hud-score">0</div>
      <div class="combo-text" id="hud-combo">🔥 COMBO x0</div>
    </div>
  </div>

  <!-- CANVAS FOR PIANO LANES -->
  <div id="canvas-wrap">
    <canvas id="pianoCanvas"></canvas>
    <div class="judgment-popup" id="judgment">PERFECT</div>
  </div>

  <!-- GAME OVER OVERLAY -->
  <div class="overlay hidden" id="gameover-overlay">
    <div class="gameover-badge" id="gov-badge">GAME OVER</div>
    <div class="rank-badge" id="gov-rank">S</div>
    <div class="final-score" id="gov-score">0</div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Terbaik</div>
        <div class="stat-value" id="gov-best">0</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Max Combo</div>
        <div class="stat-value" id="gov-maxcombo">0</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Akurasi</div>
        <div class="stat-value" id="gov-acc">100%</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Tiles</div>
        <div class="stat-value" id="gov-tiles">0</div>
      </div>
    </div>
    <div class="actions-row">
      <button class="btn-action btn-primary" id="btn-restart">🔄 Main Lagi</button>
      <button class="btn-action btn-secondary" id="btn-change-song">🎵 Ganti Lagu</button>
    </div>
  </div>

  <!-- SONG SELECTOR OVERLAY -->
  <div class="overlay hidden" id="song-overlay">
    <h2 style="font-size: 18px; font-weight: 800; margin-bottom: 4px;">PILIH LAGU HIT</h2>
    <p style="font-size: 10.5px; color: var(--text-dim);">Pilih lagu piano favoritmu untuk dimainkan</p>
    <div class="song-list-wrap" id="song-list-container">
      <!-- Song items injected here -->
    </div>
    <button class="btn-action btn-secondary" id="btn-close-songs" style="max-width: 180px;">Tutup</button>
  </div>
</div>

<script>
/**
 * AUDIO ENGINE: REAL GRAND PIANO SYNTHESIZER
 * Zero Latency Web Audio Multi-Harmonic
 */
class PianoAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.noteFrequencies = {
      'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
      'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
      'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
      'C6': 1046.50, 'D6': 1174.66, 'E6': 1318.51, 'G6': 1567.98
    };
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playNote(noteName, duration = 0.8) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const freq = this.noteFrequencies[noteName] || 440;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.7, now + 0.008);
    gainNode.gain.exponentialRampToValueAtTime(0.22, now + 0.15);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
  }

  playMissSound() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.3);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playPerfectChime() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(1700, now + 0.1);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}

/**
 * PRESET POPULAR SONGS (PLAY STORE STYLE)
 */
const SONG_PRESETS = [
  {
    id: 'faded',
    title: 'Alan Walker - Faded',
    artist: 'Alan Walker',
    diff: '★★★',
    notes: ['D#4', 'A#4', 'F#4', 'G#4', 'D#4', 'A#4', 'F#4', 'G#4', 'D#5', 'C#5', 'B4', 'A#4', 'F#4', 'G#4', 'D#4', 'F#4', 'G#4', 'A#4', 'B4', 'C#5', 'D#5', 'A#4', 'F#4', 'G#4', 'D#4', 'C#4', 'B3', 'A#3', 'D#4', 'A#4', 'F#4', 'G#4']
  },
  {
    id: 'canon',
    title: 'Canon in D',
    artist: 'Johann Pachelbel',
    diff: '★★☆',
    notes: ['D5', 'C#5', 'B4', 'A4', 'G4', 'F#4', 'G4', 'A4', 'D4', 'F#4', 'A4', 'G4', 'F#4', 'D4', 'F#4', 'E4', 'D4', 'C#4', 'B3', 'A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'F#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5']
  },
  {
    id: 'furelise',
    title: 'Für Elise',
    artist: 'L. v. Beethoven',
    diff: '★★★',
    notes: ['E5', 'D#5', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'A4', 'C4', 'E4', 'A4', 'B4', 'E4', 'G#4', 'B4', 'C5', 'E4', 'E5', 'D#5', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'A4', 'C4', 'E4', 'A4', 'B4', 'E4', 'C5', 'B4', 'A4']
  },
  {
    id: 'turkish',
    title: 'Turkish March',
    artist: 'W. A. Mozart',
    diff: '★★★★',
    notes: ['B4', 'A4', 'G#4', 'A4', 'C5', 'D5', 'C5', 'B4', 'C5', 'E5', 'F5', 'E5', 'D#5', 'E5', 'B5', 'A5', 'G#5', 'A5', 'B5', 'A5', 'G#5', 'A5', 'C6', 'A5', 'C6', 'B5', 'A5', 'G5', 'F#5', 'E5']
  },
  {
    id: 'goldenhour',
    title: 'Golden Hour',
    artist: 'JVKE',
    diff: '★★★',
    notes: ['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'F#5', 'E5', 'D5', 'B4', 'G4', 'A4', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4', 'G4', 'E4', 'G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'G5', 'F#5', 'E5', 'D5']
  },
  {
    id: 'badapple',
    title: 'Bad Apple!!',
    artist: 'ZUN / Alstroemeria',
    diff: '★★★★',
    notes: ['D4', 'E4', 'F4', 'G4', 'A4', 'A#4', 'A4', 'G4', 'F4', 'E4', 'D4', 'F4', 'A4', 'D5', 'C5', 'A#4', 'A4', 'G4', 'A4', 'A#4', 'C5', 'A4', 'F4', 'G4', 'A4', 'F4', 'D4', 'E4', 'F4', 'E4', 'D4', 'C#4', 'D4']
  }
];

const initialSong = ${songJson};
const audio = new PianoAudioEngine();

let currentSong = {
  title: initialSong.title || SONG_PRESETS[0].title,
  artist: initialSong.artist || SONG_PRESETS[0].artist,
  notes: SONG_PRESETS[0].notes
};

// Check preset match or generate melody sequence
const matchedPreset = SONG_PRESETS.find(p => currentSong.title.toLowerCase().includes(p.id) || currentSong.title.toLowerCase().includes(p.artist.toLowerCase()));
if (matchedPreset) {
  currentSong.notes = matchedPreset.notes;
} else {
  const baseScale = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
  currentSong.notes = Array.from({ length: 60 }, (_, i) => baseScale[i % baseScale.length]);
}

// DOM Elements
const canvas = document.getElementById('pianoCanvas');
const ctx = canvas.getContext('2d');
const gameoverOverlay = document.getElementById('gameover-overlay');
const songOverlay = document.getElementById('song-overlay');
const songListContainer = document.getElementById('song-list-container');
const judgmentEl = document.getElementById('judgment');

const hudScore = document.getElementById('hud-score');
const hudCombo = document.getElementById('hud-combo');
const progressFill = document.getElementById('progress-fill');
const star1 = document.getElementById('star-1');
const star2 = document.getElementById('star-2');
const star3 = document.getElementById('star-3');

const govScore = document.getElementById('gov-score');
const govBest = document.getElementById('gov-best');
const govMaxCombo = document.getElementById('gov-maxcombo');
const govAcc = document.getElementById('gov-acc');
const govTiles = document.getElementById('gov-tiles');
const govRank = document.getElementById('gov-rank');
const govBadge = document.getElementById('gov-badge');

// Game State Variables
let W = 0, H = 0;
let laneWidth = 0;
let isWaitingStart = true; // Game starts directly with glowing START tile!
let isPlaying = false;
let isGameOver = false;
let score = 0;
let combo = 0;
let maxCombo = 0;
let totalHits = 0;
let perfectHits = 0;
let noteIndex = 0;
let speed = 4.2;
let tiles = [];
let particles = [];
let ripples = [];
let totalSongTiles = 75;
let tilesPassedCount = 0;

// High Score Persistence
const HIGH_SCORE_KEY = 'mzkyzak_piano_highscore_' + (initialSong.title || 'default').replace(/[^a-zA-Z0-9]/g, '_');
let highScore = parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  W = rect.width;
  H = rect.height;
  canvas.width = W;
  canvas.height = H;
  laneWidth = W / 4;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createTile(lane, y, isLong = false, length = 180, isStartTile = false) {
  return {
    lane,
    x: lane * laneWidth,
    y,
    width: laneWidth,
    height: isLong ? length : laneWidth * 1.45,
    isLong,
    isStartTile,
    active: true,
    note: currentSong.notes[noteIndex % currentSong.notes.length],
    tapped: false,
    alpha: 1
  };
}

function spawnTile() {
  const lane = Math.floor(Math.random() * 4);
  const isLong = Math.random() < 0.2;
  const topY = - (isLong ? 200 : laneWidth * 1.45);
  tiles.push(createTile(lane, topY, isLong, isLong ? 200 : 0));
  noteIndex++;
}

function addParticles(x, y, color = '#00f2fe') {
  for (let i = 0; i < 15; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 2 + Math.random() * 4.5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 1.2,
      size: 2 + Math.random() * 3,
      alpha: 1,
      color
    });
  }
}

function addRipple(x, y) {
  ripples.push({
    x, y,
    radius: 10,
    maxRadius: laneWidth * 0.85,
    alpha: 0.8
  });
}

function showJudgment(text, type = 'perfect') {
  judgmentEl.textContent = text;
  judgmentEl.className = 'judgment-popup ' + type + ' show';
  setTimeout(() => {
    judgmentEl.classList.remove('show');
  }, 400);
}

/**
 * RESET KE STATE AWAL (BALOK START READY)
 */
function setupReadyGame() {
  isWaitingStart = true;
  isPlaying = false;
  isGameOver = false;
  score = 0;
  combo = 0;
  maxCombo = 0;
  totalHits = 0;
  perfectHits = 0;
  noteIndex = 0;
  tilesPassedCount = 0;
  speed = 4.4;
  tiles = [];
  particles = [];
  ripples = [];

  updateHUD();
  gameoverOverlay.classList.add('hidden');
  songOverlay.classList.add('hidden');

  const judgeY = H - 110;
  const tileH = laneWidth * 1.45;

  // Initial tiles with START tile at bottom ready to tap!
  tiles.push(createTile(1, judgeY - tileH * 0.65, false, 0, true)); // Start Tile in Lane 1
  tiles.push(createTile(2, judgeY - tileH * 2.1));
  tiles.push(createTile(0, judgeY - tileH * 3.5));
  tiles.push(createTile(3, judgeY - tileH * 4.9));
}

function triggerGameOver(reason = 'Miss') {
  if (isGameOver) return;
  isGameOver = true;
  isPlaying = false;
  audio.playMissSound();

  if (navigator.vibrate) navigator.vibrate([60, 40, 100]);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
  }

  const acc = totalHits > 0 ? Math.round((perfectHits / totalHits) * 100) : 100;
  let rank = 'C';
  if (acc >= 95 && score >= 2000) rank = 'SSS';
  else if (acc >= 90 && score >= 1200) rank = 'S';
  else if (acc >= 80) rank = 'A';
  else if (acc >= 65) rank = 'B';

  govScore.textContent = score.toLocaleString();
  govBest.textContent = highScore.toLocaleString();
  govMaxCombo.textContent = maxCombo;
  govAcc.textContent = acc + '%';
  govTiles.textContent = totalHits;
  govRank.textContent = rank;
  govBadge.textContent = reason === 'Complete' ? 'LAGU SELESAI! 🎉' : 'GAME OVER';

  setTimeout(() => {
    gameoverOverlay.classList.remove('hidden');
  }, 350);
}

function updateHUD() {
  hudScore.textContent = score.toLocaleString();
  if (combo > 1) {
    hudCombo.textContent = '🔥 COMBO x' + combo;
    hudCombo.classList.add('show');
  } else {
    hudCombo.classList.remove('show');
  }

  const progressRatio = Math.min(1, tilesPassedCount / totalSongTiles);
  progressFill.style.width = (progressRatio * 100) + '%';

  if (progressRatio >= 0.33) star1.classList.add('active'); else star1.classList.remove('active');
  if (progressRatio >= 0.66) star2.classList.add('active'); else star2.classList.remove('active');
  if (progressRatio >= 1.0) star3.classList.add('active'); else star3.classList.remove('active');
}

/**
 * TAP ON LANE
 */
function handleLaneTap(laneIndex) {
  if (isGameOver) return;
  audio.init();

  const judgeY = H - 110;

  // FIRST TAP: START THE GAME!
  if (isWaitingStart) {
    // Find the start tile
    const startTile = tiles.find(t => t.isStartTile && t.active);
    if (startTile && startTile.lane === laneIndex) {
      isWaitingStart = false;
      isPlaying = true;
      startTile.tapped = true;
      startTile.active = false;
      audio.playNote(startTile.note);
      addParticles(startTile.x + laneWidth / 2, startTile.y + startTile.height / 2, '#00f2fe');
      addRipple(startTile.x + laneWidth / 2, judgeY);
      score += 300;
      combo = 1;
      maxCombo = 1;
      totalHits = 1;
      perfectHits = 1;
      showJudgment('PERFECT!', 'perfect');
      updateHUD();
      return;
    }
  }

  if (!isPlaying) return;

  let hitTile = null;
  let minDistance = Infinity;

  for (const tile of tiles) {
    if (tile.lane === laneIndex && tile.active && !tile.tapped) {
      const tileBottom = tile.y + tile.height;
      const distance = Math.abs(tileBottom - judgeY);
      if (distance < minDistance) {
        minDistance = distance;
        hitTile = tile;
      }
    }
  }

  if (hitTile && minDistance < 135) {
    hitTile.tapped = true;
    hitTile.active = false;
    audio.playNote(hitTile.note);

    totalHits++;
    tilesPassedCount++;

    if (minDistance < 35) {
      score += 300;
      combo++;
      perfectHits++;
      showJudgment('PERFECT!', 'perfect');
      audio.playPerfectChime();
      addParticles(hitTile.x + laneWidth / 2, judgeY, '#ffd700');
    } else if (minDistance < 70) {
      score += 200;
      combo++;
      showJudgment('GREAT!', 'great');
      addParticles(hitTile.x + laneWidth / 2, judgeY, '#00f2fe');
    } else {
      score += 100;
      combo++;
      showJudgment('COOL', 'cool');
      addParticles(hitTile.x + laneWidth / 2, judgeY, '#38ef7d');
    }

    if (combo > maxCombo) maxCombo = combo;
    addRipple(hitTile.x + laneWidth / 2, judgeY);
    if (navigator.vibrate) navigator.vibrate(15);

    speed = Math.min(10.5, 4.4 + (score / 750));

    if (tilesPassedCount >= totalSongTiles) {
      triggerGameOver('Complete');
    }

    updateHUD();
  } else {
    // Miss penalty
    audio.playMissSound();
    addRipple(laneIndex * laneWidth + laneWidth / 2, judgeY);
    if (combo > 0) combo = 0;
    updateHUD();
  }
}

/**
 * 60 FPS MAIN RENDER LOOP
 */
function gameLoop() {
  ctx.clearRect(0, 0, W, H);

  const judgeY = H - 110;

  // 1. Draw 4 Lanes
  for (let i = 0; i < 4; i++) {
    const lx = i * laneWidth;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, H);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    const keys = ['D', 'F', 'J', 'K'];
    ctx.fillText(keys[i], lx + laneWidth / 2, H - 20);
  }

  // 2. Draw Judgment Line
  const gradLine = ctx.createLinearGradient(0, judgeY, W, judgeY);
  gradLine.addColorStop(0, 'rgba(0, 242, 254, 0.2)');
  gradLine.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
  gradLine.addColorStop(1, 'rgba(225, 0, 255, 0.2)');
  ctx.strokeStyle = gradLine;
  ctx.lineWidth = 3;
  ctx.shadowColor = '#00f2fe';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, judgeY);
  ctx.lineTo(W, judgeY);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // 3. Move & Draw Tiles
  for (let i = tiles.length - 1; i >= 0; i--) {
    const tile = tiles[i];

    // Only scroll down if currently playing
    if (isPlaying) {
      tile.y += speed;

      // Miss check
      if (tile.active && !tile.tapped && tile.y > H - 30) {
        triggerGameOver('Miss');
        break;
      }
    }

    if (tile.tapped) {
      tile.alpha -= 0.12;
    }

    if (tile.alpha > 0) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, tile.alpha);

      const rad = 8;
      const tx = tile.x + 3;
      const ty = tile.y;
      const tw = tile.width - 6;
      const th = tile.height;

      // START TILE SPECIAL GLOW (PLAY STORE STYLE)
      if (tile.isStartTile && isWaitingStart) {
        const pulse = Math.sin(Date.now() * 0.006) * 0.3 + 0.7;
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = 18 * pulse;

        const startGrad = ctx.createLinearGradient(tx, ty, tx, ty + th);
        startGrad.addColorStop(0, '#00f2fe');
        startGrad.addColorStop(0.5, '#1e3c72');
        startGrad.addColorStop(1, '#070914');
        ctx.fillStyle = startGrad;

        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, th, rad);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('▶ START', tx + tw / 2, ty + th / 2);
      } else {
        // Normal Piano Tile
        const tileGrad = ctx.createLinearGradient(tx, ty, tx, ty + th);
        if (tile.isLong) {
          tileGrad.addColorStop(0, '#00f2fe');
          tileGrad.addColorStop(0.25, '#1b2845');
          tileGrad.addColorStop(1, '#4facfe');
        } else {
          tileGrad.addColorStop(0, '#24324a');
          tileGrad.addColorStop(0.5, '#0f1728');
          tileGrad.addColorStop(1, '#060a12');
        }

        ctx.fillStyle = tileGrad;
        ctx.shadowColor = tile.isLong ? '#00f2fe' : 'rgba(0,0,0,0.7)';
        ctx.shadowBlur = tile.isLong ? 12 : 6;

        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, th, rad);
        ctx.fill();

        // Top highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.roundRect(tx + 4, ty + 4, tw - 8, Math.min(16, th * 0.2), rad / 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♪', tx + tw / 2, ty + th / 2);
      }

      ctx.restore();
    }

    if (tile.y > H + 50 || tile.alpha <= 0) {
      tiles.splice(i, 1);
    }
  }

  // Auto spawn new tiles when playing
  if (isPlaying) {
    if (tiles.length === 0 || (tiles[tiles.length - 1].y > 0)) {
      spawnTile();
    }
  }

  // 4. Draw Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.alpha -= 0.035;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
    } else {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 5. Draw Ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.radius += 3.5;
    r.alpha -= 0.05;

    if (r.alpha <= 0) {
      ripples.splice(i, 1);
    } else {
      ctx.save();
      ctx.globalAlpha = r.alpha;
      ctx.strokeStyle = '#00f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  requestAnimationFrame(gameLoop);
}

/**
 * MULTI-TOUCH & INPUT BINDINGS
 */
function handleInputCoord(clientX) {
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const lane = Math.floor(x / laneWidth);
  if (lane >= 0 && lane <= 3) {
    handleLaneTap(lane);
  }
}

canvas.addEventListener('pointerdown', (e) => {
  handleInputCoord(e.clientX);
});

canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  for (let i = 0; i < e.changedTouches.length; i++) {
    handleInputCoord(e.changedTouches[i].clientX);
  }
}, { passive: false });

window.addEventListener('keydown', (e) => {
  const key = e.key.toUpperCase();
  if (key === 'D' || key === '1') handleLaneTap(0);
  else if (key === 'F' || key === '2') handleLaneTap(1);
  else if (key === 'J' || key === '3') handleLaneTap(2);
  else if (key === 'K' || key === '4') handleLaneTap(3);
});

document.getElementById('btn-sound').addEventListener('click', () => {
  audio.isMuted = !audio.isMuted;
  document.getElementById('btn-sound').textContent = audio.isMuted ? '🔇' : '🔊';
});

function renderSongList() {
  songListContainer.innerHTML = '';
  SONG_PRESETS.forEach(preset => {
    const item = document.createElement('div');
    item.className = 'song-item' + (currentSong.title === preset.title ? ' active' : '');
    item.innerHTML = \`
      <div class="song-item-info">
        <div class="song-item-title">\${preset.title}</div>
        <div class="song-item-author">\${preset.artist}</div>
      </div>
      <div class="song-item-diff">\${preset.diff}</div>
    \`;
    item.onclick = () => {
      currentSong = { ...preset };
      document.getElementById('hud-song-title').textContent = preset.title;
      document.getElementById('hud-song-artist').textContent = preset.artist;
      songOverlay.classList.add('hidden');
      setupReadyGame();
    };
    songListContainer.appendChild(item);
  });
}

document.getElementById('btn-list').addEventListener('click', () => {
  renderSongList();
  songOverlay.classList.remove('hidden');
});

document.getElementById('btn-song-menu').addEventListener('click', () => {
  renderSongList();
  songOverlay.classList.remove('hidden');
});

document.getElementById('btn-close-songs').addEventListener('click', () => {
  songOverlay.classList.add('hidden');
});

document.getElementById('btn-restart').addEventListener('click', setupReadyGame);
document.getElementById('btn-change-song').addEventListener('click', () => {
  renderSongList();
  songOverlay.classList.remove('hidden');
});

// START GAME INITIALIZATION
setupReadyGame();
requestAnimationFrame(gameLoop);
</script>
</body>
</html>`;
}

async function handler(m, extra) {
  const sock = extra.sock || extra.conn;
  const chatJid = m.key?.remoteJid || m.chat;
  const playerName = m.pushName || 'Player';
  const query = (m.args && m.args.length > 0) ? m.args.join(' ').trim() : '';

  if (m.react) await m.react('🎹').catch(() => {});

  let songData = {
    title: 'Alan Walker - Faded',
    artist: 'Alan Walker',
    duration: '3:33',
    url: 'https://youtube.com/watch?v=60ItHLz5WEA'
  };

  if (query) {
    try {
      const searchRes = await yts(query);
      if (searchRes && searchRes.videos && searchRes.videos.length > 0) {
        const topVideo = searchRes.videos[0];
        songData = {
          title: topVideo.title || query,
          artist: topVideo.author?.name || 'YouTube Music',
          duration: topVideo.timestamp || '3:00',
          url: topVideo.url
        };
      }
    } catch (err) {
      console.warn('[PIANO TILES yts error]', err?.message);
    }
  }

  const gameHTML = generatePianoTilesHTML(songData, playerName);

  const submessageText =
    `🎹 *PIANO TILES PRO — MAGIC TILES 3*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
    `🎵 *Lagu:* ${songData.title}\n` +
    `👤 *Penyanyi:* ${songData.artist}\n` +
    `⏱️ *Durasi:* ${songData.duration}\n` +
    `🎮 *Player:* ${playerName}\n\n` +
    `💡 *Cara Main Play Store Style:*\n` +
    `• Ketuk balok *▶ START* yang bercahaya di layar untuk langsung main!\n` +
    `• Ketuk balok hitam berikutnya sesuai irama musik!\n` +
    `• Jangan sampai ada balok yang terlewat atau ketuk ruang kosong!\n` +
    `• Dapatkan kombo *PERFECT* untuk raih 3 Bintang ⭐️⭐️⭐️ dan Mahkota 👑!\n\n` +
    `⌨️ *Shortcut Keyboard (PC):* [ D ] [ F ] [ J ] [ K ]\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `⚡ Powered by MZKYZAK Bot`;

  try {
    const rich = new AIRich(sock);

    rich.addSubmessage({
      messageType: 2,
      messageText: submessageText,
    });

    rich.addSection({
      __typename: 'GenAIUnifiedResponseSection',
      view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
          __typename: 'GenAIaeacdsnwHtmlPrimitive',
          payload: gameHTML,
          trusted_sources: [],
        },
      },
    });

    await rich.send(chatJid, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true,
      quoted: m,
    });

    if (m.react) await m.react('✅').catch(() => {});
  } catch (err) {
    console.warn('[PIANO TILES AIRich Error]', err?.message);
    try {
      await m.reply(
        submessageText +
        `\n\n⚠️ *Gagal merender game interaktif di WhatsApp ini.*\n> ` +
        te(m.prefix, m.command, m.pushName)
      );
    } catch (e) {}
    if (m.react) await m.react('❌').catch(() => {});
  }
}

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ['pianotiles', 'piano', 'magictiles', 'pianotile', 'ptiles'],
  alias: ['piano', 'magictiles', 'pianotile', 'ptiles'],
  run: (ctx) => handler(ctx && (ctx.m || ctx.msg) ? (ctx.m || ctx.msg) : ctx, ctx || {}),
};
