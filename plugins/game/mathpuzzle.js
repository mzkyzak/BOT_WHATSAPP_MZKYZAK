/**
 * plugins/game/mathpuzzle.js — MZKYZAK BOT
 * =========================================================
 * GAME CROSSMATH / MATH PUZZLE PRO (AIRich HTML5)
 * ---------------------------------------------------------
 * - Persis game viral Play Store "Math Puzzle Games - Crossmath" (Guru Puzzle Game, 50jt+ download)
 * - Tampilan estetik klasik beige / neumorphic sesuai screenshot user
 * - Papan silang matematika 4 cluster saling terhubung (19 kotak isi)
 * - Bank angka di bawah (Number Tiles hijau estetik)
 * - Fitur Cek Jawaban otomatis, Undo, Hint Bohlam (💡), Restart, dan Audio Synthesizer
 * - Kompatibel WhatsApp AIRich (GenAIaeacdsnwHtmlPrimitive)
 * =========================================================
 */

'use strict';

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: 'mathpuzzle',
  alias: ['crossmath', 'mathcross', 'matematika', 'puzzlemtk'],
  category: 'game',
  description: 'Main game Crossmath / Math Puzzle teka-teki silang matematika estetik berjenjang',
  usage: '.mathpuzzle atau .crossmath',
  example: '.mathpuzzle',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function generateMathPuzzleHTML(playerName) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Crossmath - Math Puzzle Game Pro</title>
<style>
:root {
  --bg-main: #f5f5f3;
  --bg-card: #ffffff;
  --text-main: #1f2937;
  --text-sub: #6b7280;
  --cell-fix-bg: #fff9db;
  --cell-fix-border: #e6dab2;
  --cell-fix-text: #1a1a1a;
  --cell-slot-bg: #ffffff;
  --cell-slot-border: #dcd4b8;
  --cell-slot-text: #15803d;
  --cell-selected: #2563eb;
  --tile-bg: #ffffff;
  --tile-border: #52b788;
  --tile-text: #166534;
  --btn-hint: #3b82f6;
  --nav-icon: #4b5563;
  --shadow: 0 2px 8px rgba(0,0,0,0.06);
}

[data-theme="dark"] {
  --bg-main: #11141c;
  --bg-card: #1a1f2c;
  --text-main: #f3f4f6;
  --text-sub: #9ca3af;
  --cell-fix-bg: #2d2616;
  --cell-fix-border: #635327;
  --cell-fix-text: #fef08a;
  --cell-slot-bg: #1e2433;
  --cell-slot-border: #374151;
  --cell-slot-text: #4ade80;
  --cell-selected: #60a5fa;
  --tile-bg: #1e293b;
  --tile-border: #22c55e;
  --tile-text: #86efac;
  --btn-hint: #4f46e5;
  --nav-icon: #9ca3af;
  --shadow: 0 4px 16px rgba(0,0,0,0.4);
}

[data-theme="wood"] {
  --bg-main: #2b1d14;
  --bg-card: #3a281c;
  --text-main: #fde68a;
  --text-sub: #d97706;
  --cell-fix-bg: #451a03;
  --cell-fix-border: #92400e;
  --cell-fix-text: #fef3c7;
  --cell-slot-bg: #29180c;
  --cell-slot-border: #78350f;
  --cell-slot-text: #fbbf24;
  --cell-selected: #f59e0b;
  --tile-bg: #451a03;
  --tile-border: #d97706;
  --tile-text: #fef3c7;
  --btn-hint: #b45309;
  --nav-icon: #d97706;
  --shadow: 0 4px 16px rgba(0,0,0,0.5);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  -webkit-user-select: none;
}

body {
  background-color: var(--bg-main);
  color: var(--text-main);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  overflow-x: hidden;
  transition: background-color 0.25s, color 0.25s;
}

.game-container {
  width: 100%;
  max-width: 440px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 8px 10px 16px;
  position: relative;
}

/* TOP NAVBAR */
.top-navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0 8px;
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.nav-btn {
  background: none;
  border: none;
  color: var(--nav-icon);
  cursor: pointer;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  transition: background 0.15s, transform 0.1s;
}

.nav-btn:active {
  background: rgba(0,0,0,0.06);
  transform: scale(0.92);
}

/* DIFFICULTY HEADER */
.difficulty-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 6px;
  padding-left: 2px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timer-badge {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-sub);
  background: rgba(0,0,0,0.05);
  padding: 3px 8px;
  border-radius: 12px;
}

/* BOARD CONTAINER */
.board-viewport {
  background: var(--bg-card);
  border-radius: 18px;
  padding: 10px 6px;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 360px;
  overflow: auto;
  position: relative;
}

/* GRID SYSTEM */
.cm-grid {
  display: grid;
  gap: 2.5px;
  margin: auto;
  justify-content: center;
  align-content: center;
}

.cm-cell {
  width: clamp(23px, 6.8vw, 32px);
  height: clamp(23px, 6.8vw, 32px);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(11px, 3.2vw, 14px);
  font-weight: 700;
  transition: transform 0.12s, border-color 0.15s, background-color 0.15s;
}

/* Cell Variants */
.cm-cell.blank {
  visibility: hidden;
}

.cm-cell.fixed {
  background: var(--cell-fix-bg);
  border: 1px solid var(--cell-fix-border);
  color: var(--cell-fix-text);
}

.cm-cell.operator {
  background: var(--cell-fix-bg);
  border: 1px solid var(--cell-fix-border);
  color: var(--cell-fix-text);
  font-size: clamp(12px, 3.4vw, 15px);
}

.cm-cell.slot {
  background: var(--cell-slot-bg);
  border: 1.5px solid var(--cell-slot-border);
  color: var(--cell-slot-text);
  cursor: pointer;
}

.cm-cell.slot.active {
  border: 2px solid var(--cell-selected) !important;
  box-shadow: 0 0 0 2.5px rgba(37,99,235,0.25);
  transform: scale(1.06);
  z-index: 5;
}

.cm-cell.slot.filled {
  font-size: clamp(11px, 3.2vw, 14px);
  font-weight: 800;
  background: #f0fdf4;
  border-color: #86efac;
}

[data-theme="dark"] .cm-cell.slot.filled {
  background: #143522;
  border-color: #22c55e;
}

.cm-cell.slot.error {
  animation: shake 0.35s ease-in-out;
  border-color: #ef4444 !important;
  background: #fef2f2 !important;
  color: #dc2626 !important;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

/* TILES TRAY */
.tiles-tray-container {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tiles-pool {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  justify-content: center;
  align-items: center;
  min-height: 75px;
}

.num-tile {
  min-width: 32px;
  height: 35px;
  padding: 0 5px;
  background: var(--tile-bg);
  border: 1.5px solid var(--tile-border);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
  color: var(--tile-text);
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  cursor: pointer;
  transition: transform 0.12s, opacity 0.15s, background-color 0.15s;
}

.num-tile:active {
  transform: scale(0.9);
}

.num-tile.used {
  opacity: 0.2;
  pointer-events: none;
  border-color: #d1d5db;
  color: #9ca3af;
}

/* BOTTOM ACTION BAR */
.bottom-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 4px 0;
}

.bottom-action-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.circle-action-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1.5px solid #cbd5e1;
  background: var(--bg-card);
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  cursor: pointer;
  box-shadow: var(--shadow);
  transition: transform 0.12s, border-color 0.15s;
}

.circle-action-btn:active {
  transform: scale(0.9);
  border-color: #3b82f6;
  color: #3b82f6;
}

.hint-btn-wrapper {
  position: relative;
}

.hint-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #ffffff;
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(37,99,235,0.4);
  transition: transform 0.12s, box-shadow 0.15s;
}

.hint-btn:active {
  transform: scale(0.92);
}

.hint-badge {
  position: absolute;
  bottom: -3px;
  right: -3px;
  background: #312e81;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 10px;
  border: 1.5px solid #ffffff;
}

/* MODALS */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.65);
  backdrop-filter: blur(4px);
  display: none;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 14px;
}

.modal-card {
  background: var(--bg-card);
  color: var(--text-main);
  border-radius: 22px;
  padding: 20px;
  width: 100%;
  max-width: 350px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.3);
  text-align: center;
  animation: popIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes popIn {
  0% { transform: scale(0.85); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}

.modal-icon {
  font-size: 42px;
  margin-bottom: 10px;
}

.modal-title {
  font-size: 18px;
  font-weight: 800;
  margin-bottom: 6px;
}

.modal-desc {
  font-size: 12.5px;
  color: var(--text-sub);
  line-height: 1.5;
  margin-bottom: 18px;
}

.modal-btn {
  width: 100%;
  padding: 12px;
  border-radius: 12px;
  border: none;
  background: #2563eb;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.1s, opacity 0.15s;
  box-shadow: 0 4px 12px rgba(37,99,235,0.3);
}

.modal-btn:active {
  transform: scale(0.97);
}

.modal-btn.secondary {
  background: transparent;
  color: var(--text-sub);
  border: 1px solid #d1d5db;
  margin-top: 8px;
  box-shadow: none;
}

/* LEVEL PICKER GRID */
.level-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 14px 0;
  max-height: 240px;
  overflow-y: auto;
  padding: 4px;
}

.level-btn {
  background: var(--bg-main);
  border: 1.5px solid #d1d5db;
  color: var(--text-main);
  border-radius: 10px;
  padding: 10px 0;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}

.level-btn.active {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.theme-options {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin: 14px 0;
}

.theme-chip {
  padding: 7px 12px;
  border-radius: 10px;
  border: 1.5px solid #d1d5db;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
}

.theme-chip.active {
  border-color: #2563eb;
  background: rgba(37,99,235,0.1);
  color: #2563eb;
}
</style>
</head>
<body>

<div class="game-container">
  <!-- TOP NAVBAR -->
  <header class="top-navbar">
    <div class="nav-left">
      <button class="nav-btn" id="btn-back" title="Menu Levels">←</button>
      <button class="nav-btn" id="btn-restart" title="Reset Level">↺</button>
    </div>
    <div class="nav-right">
      <button class="nav-btn" id="btn-theme" title="Ubah Tema">🎨</button>
      <button class="nav-btn" id="btn-guide" title="Panduan">📖</button>
      <button class="nav-btn" id="btn-sound" title="Suara">🔊</button>
    </div>
  </header>

  <!-- DIFFICULTY & TIMER -->
  <div class="difficulty-title">
    <span id="level-title-text">Medium</span>
    <span class="timer-badge" id="timer-text">00:00</span>
  </div>

  <!-- BOARD CONTAINER -->
  <main class="board-viewport">
    <div class="cm-grid" id="cm-grid"></div>
  </main>

  <!-- TILES TRAY -->
  <section class="tiles-tray-container">
    <div class="tiles-pool" id="tiles-pool"></div>

    <!-- BOTTOM ACTION BAR -->
    <div class="bottom-bar">
      <div class="bottom-action-left">
        <button class="circle-action-btn" id="btn-sort" title="Urutkan Angka">⇅</button>
        <button class="circle-action-btn" id="btn-undo" title="Kembalikan Angka">↶</button>
      </div>
      <div class="hint-btn-wrapper">
        <button class="hint-btn" id="btn-hint" title="Bantuan Hint">💡</button>
        <span class="hint-badge" id="hint-count-badge">x3</span>
      </div>
    </div>
  </section>
</div>

<!-- MODAL: TUTORIAL PANDUAN AWAL -->
<div class="modal-overlay" id="modal-guide">
  <div class="modal-card">
    <div class="modal-icon">🧩</div>
    <h3 class="modal-title">Panduan Crossmath</h3>
    <p class="modal-desc">
      Halo <b>${playerName || 'Player'}</b>!<br><br>
      1. Ketuk kotak kosong pada papan silang.<br>
      2. Pilih angka dari deretan bawah untuk mengisinya.<br>
      3. Pastikan semua hitungan (+, -, x, /) bernilai <b>BENAR</b> secara horizontal & vertikal!<br>
      4. Gunakan tombol <b>💡 Hint</b> jika butuh petunjuk atau <b>↶ Undo</b> untuk membatalkan.
    </p>
    <button class="modal-btn" id="btn-close-guide">Mengerti & Main</button>
  </div>
</div>

<!-- MODAL: PILIH LEVEL -->
<div class="modal-overlay" id="modal-levels">
  <div class="modal-card">
    <div class="modal-icon">🏆</div>
    <h3 class="modal-title">Pilih Level</h3>
    <p class="modal-desc">Tantang otak matematikamu dari mudah hingga master!</p>
    <div class="level-grid" id="level-grid-container"></div>
    <button class="modal-btn secondary" id="btn-close-levels">Tutup</button>
  </div>
</div>

<!-- MODAL: TEMA TAMPILAN -->
<div class="modal-overlay" id="modal-theme">
  <div class="modal-card">
    <div class="modal-icon">🎨</div>
    <h3 class="modal-title">Pilih Tema</h3>
    <div class="theme-options">
      <div class="theme-chip active" data-theme="light">Klasik Beige</div>
      <div class="theme-chip" data-theme="dark">Dark Slate</div>
      <div class="theme-chip" data-theme="wood">Warm Wood</div>
    </div>
    <button class="modal-btn" id="btn-close-theme">Selesai</button>
  </div>
</div>

<!-- MODAL: MENANG LEVEL -->
<div class="modal-overlay" id="modal-win">
  <div class="modal-card">
    <div class="modal-icon">🎉</div>
    <h3 class="modal-title">Level Selesai!</h3>
    <p class="modal-desc" id="win-summary">Luar biasa! Otak matematikamu sangat tajam.</p>
    <button class="modal-btn" id="btn-next-level">Level Berikutnya ➔</button>
    <button class="modal-btn secondary" id="btn-win-replay">Mainkan Lagi ↺</button>
  </div>
</div>

<script>
(function() {
  'use strict';

  // AUDIO SYNTHESIZER
  let audioCtx = null;
  let isSound = true;

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playTone(freq, type, dur) {
    if (!isSound) return;
    try {
      initAudio();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch(e) {}
  }

  function soundClick() { playTone(600, 'sine', 0.04); }
  function soundPlace() { playTone(800, 'triangle', 0.08); }
  function soundRemove() { playTone(350, 'sine', 0.06); }
  function soundError() {
    playTone(180, 'sawtooth', 0.15);
    setTimeout(() => playTone(140, 'sawtooth', 0.2), 70);
  }
  function soundWin() {
    playTone(523.25, 'triangle', 0.12);
    setTimeout(() => playTone(659.25, 'triangle', 0.12), 100);
    setTimeout(() => playTone(783.99, 'triangle', 0.2), 200);
    setTimeout(() => playTone(1046.50, 'triangle', 0.35), 300);
  }

  // DATASET LEVEL: Termasuk level Screenshot 1 user yang legendaris
  const PUZZLE_LEVELS = [
    // Level 1: Easy (5x5 Cross)
    {
      name: "Easy 1",
      cols: 5, rows: 5,
      grid: [
        { r:0, c:0, v:"3", t:"fix" }, { r:0, c:1, v:"+", t:"op" }, { r:0, c:2, v:"5", t:"slot" }, { r:0, c:3, v:"=", t:"op" }, { r:0, c:4, v:"8", t:"fix" },
        { r:1, c:0, v:"+", t:"op" }, { r:1, c:1, v:"", t:"blank" }, { r:1, c:2, v:"+", t:"op" }, { r:1, c:3, v:"", t:"blank" }, { r:1, c:4, v:"+", t:"op" },
        { r:2, c:0, v:"4", t:"slot" }, { r:2, c:1, v:"+", t:"op" }, { r:2, c:2, v:"2", t:"fix" }, { r:2, c:3, v:"=", t:"op" }, { r:2, c:4, v:"6", t:"slot" },
        { r:3, c:0, v:"=", t:"op" }, { r:3, c:1, v:"", t:"blank" }, { r:3, c:2, v:"=", t:"op" }, { r:3, c:3, v:"", t:"blank" }, { r:3, c:4, v:"=", t:"op" },
        { r:4, c:0, v:"7", t:"fix" }, { r:4, c:1, v:"+", t:"op" }, { r:4, c:2, v:"7", t:"slot" }, { r:4, c:3, v:"=", t:"op" }, { r:4, c:4, v:"14", t:"fix" }
      ],
      tiles: ["5", "4", "6", "7", "2", "9"]
    },
    // Level 2: Easy 2 (Perkalian)
    {
      name: "Easy 2",
      cols: 5, rows: 5,
      grid: [
        { r:0, c:0, v:"2", t:"fix" }, { r:0, c:1, v:"x", t:"op" }, { r:0, c:2, v:"4", t:"slot" }, { r:0, c:3, v:"=", t:"op" }, { r:0, c:4, v:"8", t:"fix" },
        { r:1, c:0, v:"+", t:"op" }, { r:1, c:1, v:"", t:"blank" }, { r:1, c:2, v:"+", t:"op" }, { r:1, c:3, v:"", t:"blank" }, { r:1, c:4, v:"+", t:"op" },
        { r:2, c:0, v:"6", t:"slot" }, { r:2, c:1, v:"x", t:"op" }, { r:2, c:2, v:"3", t:"fix" }, { r:2, c:3, v:"=", t:"op" }, { r:2, c:4, v:"18", t:"slot" },
        { r:3, c:0, v:"=", t:"op" }, { r:3, c:1, v:"", t:"blank" }, { r:3, c:2, v:"=", t:"op" }, { r:3, c:3, v:"", t:"blank" }, { r:3, c:4, v:"=", t:"op" },
        { r:4, c:0, v:"8", t:"fix" }, { r:4, c:1, v:"+", t:"op" }, { r:4, c:2, v:"7", t:"slot" }, { r:4, c:3, v:"=", t:"op" }, { r:4, c:4, v:"26", t:"fix" }
      ],
      tiles: ["4", "6", "18", "7", "3", "5"]
    },
    // Level 3: Medium (Screenshot 1 Guru Puzzle Game - 19 Kotak Silang!)
    {
      name: "Medium (Spesial)",
      cols: 11, rows: 9,
      grid: [
        // Pod Atas Kiri (0..4, 0..4) & Pod Atas Kanan (6..10, 0..4)
        { r:0, c:0, v:"3", t:"fix" }, { r:0, c:1, v:"+", t:"op" }, { r:0, c:2, v:"11", t:"slot" }, { r:0, c:3, v:"=", t:"op" }, { r:0, c:4, v:"14", t:"fix" },
        { r:0, c:5, v:"", t:"blank" },
        { r:0, c:6, v:"5", t:"fix" }, { r:0, c:7, v:"+", t:"op" }, { r:0, c:8, v:"10", t:"fix" }, { r:0, c:9, v:"=", t:"op" }, { r:0, c:10, v:"15", t:"slot" },

        { r:1, c:0, v:"+", t:"op" }, { r:1, c:1, v:"", t:"blank" }, { r:1, c:2, v:"", t:"blank" }, { r:1, c:3, v:"", t:"blank" }, { r:1, c:4, v:"+", t:"op" },
        { r:1, c:5, v:"", t:"blank" },
        { r:1, c:6, v:"+", t:"op" }, { r:1, c:7, v:"", t:"blank" }, { r:1, c:8, v:"", t:"blank" }, { r:1, c:9, v:"", t:"blank" }, { r:1, c:10, v:"x", t:"op" },

        { r:2, c:0, v:"1", t:"fix" }, { r:2, c:1, v:"", t:"blank" }, { r:2, c:2, v:"", t:"blank" }, { r:2, c:3, v:"", t:"blank" },
        { r:2, c:4, v:"2", t:"fix" }, { r:2, c:5, v:"x", t:"op" }, { r:2, c:6, v:"2", t:"fix" }, { r:2, c:7, v:"=", t:"op" }, { r:2, c:8, v:"4", t:"slot" },
        { r:2, c:9, v:"", t:"blank" }, { r:2, c:10, v:"3", t:"slot" },

        { r:3, c:0, v:"=", t:"op" }, { r:3, c:1, v:"", t:"blank" }, { r:3, c:2, v:"", t:"blank" }, { r:3, c:3, v:"", t:"blank" }, { r:3, c:4, v:"=", t:"op" },
        { r:3, c:5, v:"", t:"blank" },
        { r:3, c:6, v:"=", t:"op" }, { r:3, c:7, v:"", t:"blank" }, { r:3, c:8, v:"", t:"blank" }, { r:3, c:9, v:"", t:"blank" }, { r:3, c:10, v:"=", t:"op" },

        { r:4, c:0, v:"4", t:"slot" }, { r:4, c:1, v:"x", t:"op" }, { r:4, c:2, v:"4", t:"fix" }, { r:4, c:3, v:"=", t:"op" }, { r:4, c:4, v:"16", t:"slot" },
        { r:4, c:5, v:"", t:"blank" },
        { r:4, c:6, v:"9", t:"slot" }, { r:4, c:7, v:"x", t:"op" }, { r:4, c:8, v:"5", t:"slot" }, { r:4, c:9, v:"=", t:"op" }, { r:4, c:10, v:"45", t:"fix" },

        // Penghubung Vertikal Tengah (r:5)
        { r:5, c:0, v:"", t:"blank" }, { r:5, c:1, v:"", t:"blank" }, { r:5, c:2, v:"x", t:"op" }, { r:5, c:3, v:"", t:"blank" }, { r:5, c:4, v:"", t:"blank" },
        { r:5, c:5, v:"", t:"blank" },
        { r:5, c:6, v:"", t:"blank" }, { r:5, c:7, v:"", t:"blank" }, { r:5, c:8, v:"-", t:"op" }, { r:5, c:9, v:"", t:"blank" }, { r:5, c:10, v:"", t:"blank" },

        { r:6, c:0, v:"", t:"blank" }, { r:6, c:1, v:"", t:"blank" }, { r:6, c:2, v:"=", t:"op" }, { r:6, c:3, v:"", t:"blank" }, { r:6, c:4, v:"", t:"blank" },
        { r:6, c:5, v:"", t:"blank" },
        { r:6, c:6, v:"", t:"blank" }, { r:6, c:7, v:"", t:"blank" }, { r:6, c:8, v:"3", t:"fix" }, { r:6, c:9, v:"", t:"blank" }, { r:6, c:10, v:"", t:"blank" },

        // Pod Bawah Kiri & Pod Bawah Kanan (r:7..9)
        { r:7, c:0, v:"3", t:"fix" }, { r:7, c:1, v:"x", t:"op" }, { r:7, c:2, v:"4", t:"slot" }, { r:7, c:3, v:"=", t:"op" }, { r:7, c:4, v:"12", t:"fix" },
        { r:7, c:5, v:"", t:"blank" },
        { r:7, c:6, v:"6", t:"fix" }, { r:7, c:7, v:"/", t:"op" }, { r:7, c:8, v:"2", t:"slot" }, { r:7, c:9, v:"=", t:"op" }, { r:7, c:10, v:"3", t:"slot" },

        { r:8, c:0, v:"+", t:"op" }, { r:8, c:1, v:"", t:"blank" }, { r:8, c:2, v:"", t:"blank" }, { r:8, c:3, v:"", t:"blank" }, { r:8, c:4, v:"-", t:"op" },
        { r:8, c:5, v:"", t:"blank" },
        { r:8, c:6, v:"+", t:"op" }, { r:8, c:7, v:"", t:"blank" }, { r:8, c:8, v:"", t:"blank" }, { r:8, c:9, v:"", t:"blank" }, { r:8, c:10, v:"x", t:"op" },

        { r:9, c:0, v:"17", t:"fix" }, { r:9, c:1, v:"", t:"blank" }, { r:9, c:2, v:"", t:"blank" }, { r:9, c:3, v:"", t:"blank" },
        { r:9, c:4, v:"8", t:"fix" }, { r:9, c:5, v:"+", t:"op" }, { r:9, c:6, v:"1", t:"slot" }, { r:9, c:7, v:"=", t:"op" }, { r:9, c:8, v:"9", t:"slot" },
        { r:9, c:9, v:"", t:"blank" }, { r:9, c:10, v:"5", t:"fix" },

        { r:10, c:0, v:"=", t:"op" }, { r:10, c:1, v:"", t:"blank" }, { r:10, c:2, v:"", t:"blank" }, { r:10, c:3, v:"", t:"blank" }, { r:10, c:4, v:"=", t:"op" },
        { r:10, c:5, v:"", t:"blank" },
        { r:10, c:6, v:"=", t:"op" }, { r:10, c:7, v:"", t:"blank" }, { r:10, c:8, v:"", t:"blank" }, { r:10, c:9, v:"", t:"blank" }, { r:10, c:10, v:"=", t:"op" },

        { r:11, c:0, v:"20", t:"slot" }, { r:11, c:1, v:"/", t:"op" }, { r:11, c:2, v:"5", t:"slot" }, { r:11, c:3, v:"=", t:"op" }, { r:11, c:4, v:"4", t:"slot" },
        { r:11, c:5, v:"", t:"blank" },
        { r:11, c:6, v:"1", t:"slot" }, { r:11, c:7, v:"x", t:"op" }, { r:11, c:8, v:"15", t:"slot" }, { r:11, c:9, v:"=", t:"op" }, { r:11, c:10, v:"15", t:"fix" }
      ],
      // 19 tiles persis di screenshot user:
      tiles: ["4", "16", "3", "9", "4", "4", "20", "1", "5", "15", "3", "9", "2", "5", "4", "1", "11", "1", "15"]
    },
    // Level 4: Hard (Screenshot 3 Guru Puzzle Game)
    {
      name: "Hard 4",
      cols: 11, rows: 9,
      grid: [
        { r:0, c:0, v:"10", t:"slot" }, { r:0, c:1, v:"-", t:"op" }, { r:0, c:2, v:"1", t:"fix" }, { r:0, c:3, v:"=", t:"op" }, { r:0, c:4, v:"9", t:"slot" },
        { r:0, c:5, v:"", t:"blank" },
        { r:0, c:6, v:"4", t:"slot" }, { r:0, c:7, v:"+", t:"op" }, { r:0, c:8, v:"4", t:"fix" }, { r:0, c:9, v:"=", t:"op" }, { r:0, c:10, v:"8", t:"slot" },

        { r:1, c:0, v:"+", t:"op" }, { r:1, c:1, v:"", t:"blank" }, { r:1, c:2, v:"+", t:"op" }, { r:1, c:3, v:"", t:"blank" }, { r:1, c:4, v:"+", t:"op" },
        { r:1, c:5, v:"", t:"blank" },
        { r:1, c:6, v:"-", t:"op" }, { r:1, c:7, v:"", t:"blank" }, { r:1, c:8, v:"", t:"blank" }, { r:1, c:9, v:"", t:"blank" }, { r:1, c:10, v:"-", t:"op" },

        { r:2, c:0, v:"3", t:"fix" }, { r:2, c:1, v:"", t:"blank" }, { r:2, c:2, v:"7", t:"slot" }, { r:2, c:3, v:"-", t:"op" }, { r:2, c:4, v:"2", t:"slot" }, { r:2, c:5, v:"=", t:"op" }, { r:2, c:6, v:"5", t:"slot" },
        { r:2, c:7, v:"", t:"blank" }, { r:2, c:8, v:"", t:"blank" }, { r:2, c:9, v:"", t:"blank" }, { r:2, c:10, v:"2", t:"slot" },

        { r:3, c:0, v:"=", t:"op" }, { r:3, c:1, v:"", t:"blank" }, { r:3, c:2, v:"=", t:"op" }, { r:3, c:3, v:"", t:"blank" }, { r:3, c:4, v:"=", t:"op" },
        { r:3, c:5, v:"", t:"blank" },
        { r:3, c:6, v:"=", t:"op" }, { r:3, c:7, v:"", t:"blank" }, { r:3, c:8, v:"", t:"blank" }, { r:3, c:9, v:"", t:"blank" }, { r:3, c:10, v:"=", t:"op" },

        { r:4, c:0, v:"13", t:"slot" }, { r:4, c:1, v:"", t:"blank" }, { r:4, c:2, v:"8", t:"slot" }, { r:4, c:3, v:"", t:"blank" }, { r:4, c:4, v:"8", t:"fix" },
        { r:4, c:5, v:"", t:"blank" },
        { r:4, c:6, v:"2", t:"slot" }, { r:4, c:7, v:"+", t:"op" }, { r:4, c:8, v:"4", t:"slot" }, { r:4, c:9, v:"=", t:"op" }, { r:4, c:10, v:"6", t:"fix" },

        { r:5, c:0, v:"", t:"blank" }, { r:5, c:1, v:"", t:"blank" }, { r:5, c:2, v:"", t:"blank" }, { r:5, c:3, v:"", t:"blank" }, { r:5, c:4, v:"", t:"blank" },
        { r:5, c:5, v:"", t:"blank" },
        { r:5, c:6, v:"", t:"blank" }, { r:5, c:7, v:"", t:"blank" }, { r:5, c:8, v:"-", t:"op" }, { r:5, c:9, v:"", t:"blank" }, { r:5, c:10, v:"", t:"blank" },

        { r:6, c:0, v:"", t:"blank" }, { r:6, c:1, v:"", t:"blank" }, { r:6, c:2, v:"", t:"blank" }, { r:6, c:3, v:"", t:"blank" }, { r:6, c:4, v:"", t:"blank" },
        { r:6, c:5, v:"", t:"blank" },
        { r:6, c:6, v:"", t:"blank" }, { r:6, c:7, v:"", t:"blank" }, { r:6, c:8, v:"1", t:"slot" }, { r:6, c:9, v:"", t:"blank" }, { r:6, c:10, v:"", t:"blank" },

        { r:7, c:0, v:"9", t:"fix" }, { r:7, c:1, v:"+", t:"op" }, { r:7, c:2, v:"9", t:"slot" }, { r:7, c:3, v:"=", t:"op" }, { r:7, c:4, v:"18", t:"fix" },
        { r:7, c:5, v:"", t:"blank" },
        { r:7, c:6, v:"6", t:"slot" }, { r:7, c:7, v:"-", t:"op" }, { r:7, c:8, v:"3", t:"slot" }, { r:7, c:9, v:"=", t:"op" }, { r:7, c:10, v:"3", t:"slot" },

        { r:8, c:0, v:"-", t:"op" }, { r:8, c:1, v:"", t:"blank" }, { r:8, c:2, v:"+", t:"op" }, { r:8, c:3, v:"", t:"blank" }, { r:8, c:4, v:"", t:"blank" },
        { r:8, c:5, v:"", t:"blank" },
        { r:8, c:6, v:"+", t:"op" }, { r:8, c:7, v:"", t:"blank" }, { r:8, c:8, v:"=", t:"op" }, { r:8, c:9, v:"", t:"blank" }, { r:8, c:10, v:"+", t:"op" },

        { r:9, c:0, v:"6", t:"fix" }, { r:9, c:1, v:"", t:"blank" }, { r:9, c:2, v:"4", t:"slot" }, { r:9, c:3, v:"x", t:"op" }, { r:9, c:4, v:"2", t:"fix" }, { r:9, c:5, v:"=", t:"op" }, { r:9, c:6, v:"8", t:"slot" },
        { r:9, c:7, v:"", t:"blank" }, { r:9, c:8, v:"3", t:"fix" }, { r:9, c:9, v:"", t:"blank" }, { r:9, c:10, v:"6", t:"fix" },

        { r:10, c:0, v:"=", t:"op" }, { r:10, c:1, v:"", t:"blank" }, { r:10, c:2, v:"=", t:"op" }, { r:10, c:3, v:"", t:"blank" }, { r:10, c:4, v:"", t:"blank" },
        { r:10, c:5, v:"", t:"blank" },
        { r:10, c:6, v:"=", t:"op" }, { r:10, c:7, v:"", t:"blank" }, { r:10, c:8, v:"", t:"blank" }, { r:10, c:9, v:"", t:"blank" }, { r:10, c:10, v:"=", t:"op" },

        { r:11, c:0, v:"3", t:"slot" }, { r:11, c:1, v:"+", t:"op" }, { r:11, c:2, v:"10", t:"slot" }, { r:11, c:3, v:"=", t:"op" }, { r:11, c:4, v:"13", t:"fix" },
        { r:11, c:5, v:"", t:"blank" },
        { r:11, c:6, v:"10", t:"fix" }, { r:11, c:7, v:"+", t:"op" }, { r:11, c:8, v:"2", t:"slot" }, { r:11, c:9, v:"=", t:"op" }, { r:11, c:10, v:"12", t:"slot" }
      ],
      tiles: ["10", "8", "7", "4", "3", "1", "3", "4", "8", "6", "9", "2", "2", "8", "2", "2", "7", "4", "13", "1", "5", "4"]
    }
  ];

  // Tambahkan level otomatis hingga 20 level
  for (let i = PUZZLE_LEVELS.length + 1; i <= 20; i++) {
    const base = PUZZLE_LEVELS[(i - 1) % 4];
    PUZZLE_LEVELS.push({
      name: "Level " + i,
      cols: base.cols,
      rows: base.rows,
      grid: JSON.parse(JSON.stringify(base.grid)),
      tiles: [...base.tiles].sort(() => Math.random() - 0.5)
    });
  }

  // STATE
  let curLevelIdx = 2; // Mulai langsung di level spesial Screenshot 1!
  let activeSlots = [];
  let currentTiles = [];
  let selectedSlotIdx = null;
  let moveHistory = [];
  let hintsRemaining = 3;
  let timerSec = 0;
  let timerInterval = null;

  // DOM ELEMENTS
  const cmGrid = document.getElementById('cm-grid');
  const tilesPool = document.getElementById('tiles-pool');
  const levelTitleText = document.getElementById('level-title-text');
  const timerText = document.getElementById('timer-text');
  const hintCountBadge = document.getElementById('hint-count-badge');

  // MODALS
  const modalGuide = document.getElementById('modal-guide');
  const modalLevels = document.getElementById('modal-levels');
  const modalTheme = document.getElementById('modal-theme');
  const modalWin = document.getElementById('modal-win');
  const levelGridContainer = document.getElementById('level-grid-container');

  function startTimer() {
    clearInterval(timerInterval);
    timerSec = 0;
    timerInterval = setInterval(() => {
      timerSec++;
      const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
      const s = String(timerSec % 60).padStart(2, '0');
      timerText.innerText = m + ':' + s;
    }, 1000);
  }

  function loadLevel(idx) {
    curLevelIdx = idx;
    const lvl = PUZZLE_LEVELS[curLevelIdx];
    levelTitleText.innerText = lvl.name;
    selectedSlotIdx = null;
    moveHistory = [];
    activeSlots = [];

    // Clone tiles
    currentTiles = lvl.tiles.map((val, id) => ({ id, val, used: false }));

    // Prepare grid
    renderGrid(lvl);
    renderTiles();
    startTimer();

    // Select first empty slot automatically
    if (activeSlots.length > 0) {
      selectSlot(0);
    }
  }

  function renderGrid(lvl) {
    cmGrid.innerHTML = '';
    cmGrid.style.gridTemplateColumns = 'repeat(' + lvl.cols + ', clamp(23px, 6.8vw, 32px))';

    activeSlots = [];
    lvl.grid.forEach((cell, cellIdx) => {
      const el = document.createElement('div');
      el.className = 'cm-cell ' + cell.t;

      if (cell.t === 'blank') {
        el.innerText = '';
      } else if (cell.t === 'fix' || cell.t === 'op') {
        el.innerText = cell.v;
      } else if (cell.t === 'slot') {
        const slotIdx = activeSlots.length;
        el.dataset.slotIdx = slotIdx;
        el.innerText = '';

        activeSlots.push({
          slotIdx,
          targetVal: cell.v,
          currentVal: null,
          tileId: null,
          el
        });

        el.addEventListener('click', () => {
          selectSlot(slotIdx);
        });
      }
      cmGrid.appendChild(el);
    });
  }

  function selectSlot(idx) {
    if (selectedSlotIdx !== null && activeSlots[selectedSlotIdx]) {
      activeSlots[selectedSlotIdx].el.classList.remove('active');
    }

    selectedSlotIdx = idx;
    if (idx !== null && activeSlots[idx]) {
      const slot = activeSlots[idx];
      slot.el.classList.add('active');
      soundClick();

      if (slot.currentVal !== null) {
        removeTileFromSlot(slot);
      }
    }
  }

  function removeTileFromSlot(slot) {
    if (slot.tileId !== null) {
      const tile = currentTiles.find(t => t.id === slot.tileId);
      if (tile) tile.used = false;
    }
    slot.currentVal = null;
    slot.tileId = null;
    slot.el.innerText = '';
    slot.el.classList.remove('filled', 'error');
    soundRemove();
    renderTiles();
  }

  function renderTiles() {
    tilesPool.innerHTML = '';
    currentTiles.forEach(tile => {
      const el = document.createElement('div');
      el.className = 'num-tile' + (tile.used ? ' used' : '');
      el.innerText = tile.val;

      el.addEventListener('click', () => {
        if (tile.used) return;
        placeTile(tile);
      });

      tilesPool.appendChild(el);
    });
  }

  function placeTile(tile) {
    if (selectedSlotIdx === null) {
      const emptyIdx = activeSlots.findIndex(s => s.currentVal === null);
      if (emptyIdx !== -1) selectedSlotIdx = emptyIdx;
      else return;
    }

    const slot = activeSlots[selectedSlotIdx];
    if (slot.currentVal !== null) {
      removeTileFromSlot(slot);
    }

    slot.currentVal = tile.val;
    slot.tileId = tile.id;
    slot.el.innerText = tile.val;
    slot.el.classList.add('filled');
    tile.used = true;

    moveHistory.push({ slotIdx: slot.slotIdx, tileId: tile.id });
    soundPlace();
    renderTiles();

    if (slot.currentVal !== slot.targetVal) {
      slot.el.classList.add('error');
      soundError();
      if (navigator.vibrate) navigator.vibrate(100);
      setTimeout(() => slot.el.classList.remove('error'), 400);
    }

    const nextSlot = activeSlots.find((s, i) => i > selectedSlotIdx && s.currentVal === null) ||
                     activeSlots.find(s => s.currentVal === null);

    if (nextSlot) {
      selectSlot(nextSlot.slotIdx);
    } else {
      checkWinCondition();
    }
  }

  function checkWinCondition() {
    const allFilled = activeSlots.every(s => s.currentVal !== null);
    if (!allFilled) return;

    const allCorrect = activeSlots.every(s => s.currentVal === s.targetVal);
    if (allCorrect) {
      clearInterval(timerInterval);
      soundWin();
      document.getElementById('win-summary').innerHTML =
        'Kamu berhasil menyelesaikan <b>' + PUZZLE_LEVELS[curLevelIdx].name + '</b> dalam waktu <b>' + timerText.innerText + '</b>!';
      modalWin.style.display = 'flex';
    }
  }

  // UNDO
  document.getElementById('btn-undo').addEventListener('click', () => {
    if (moveHistory.length === 0) return;
    const lastMove = moveHistory.pop();
    const slot = activeSlots[lastMove.slotIdx];
    if (slot) {
      removeTileFromSlot(slot);
      selectSlot(slot.slotIdx);
    }
  });

  // SORT TILES
  let sortAsc = true;
  document.getElementById('btn-sort').addEventListener('click', () => {
    currentTiles.sort((a, b) => {
      const numA = parseInt(a.val) || 0;
      const numB = parseInt(b.val) || 0;
      return sortAsc ? numA - numB : numB - numA;
    });
    sortAsc = !sortAsc;
    soundClick();
    renderTiles();
  });

  // HINT BUTTON
  document.getElementById('btn-hint').addEventListener('click', () => {
    if (hintsRemaining <= 0) {
      alert("Petunjuk (Hint) habis!");
      return;
    }

    const wrongSlot = activeSlots.find(s => s.currentVal !== s.targetVal);
    if (!wrongSlot) return;

    let targetTile = currentTiles.find(t => !t.used && t.val === wrongSlot.targetVal);
    if (!targetTile) {
      targetTile = currentTiles.find(t => t.val === wrongSlot.targetVal);
      if (targetTile) {
        const otherSlot = activeSlots.find(s => s.tileId === targetTile.id);
        if (otherSlot) removeTileFromSlot(otherSlot);
      }
    }

    if (targetTile) {
      hintsRemaining--;
      hintCountBadge.innerText = 'x' + hintsRemaining;
      selectSlot(wrongSlot.slotIdx);
      placeTile(targetTile);
      soundPlace();
    }
  });

  // RESTART
  document.getElementById('btn-restart').addEventListener('click', () => {
    soundClick();
    loadLevel(curLevelIdx);
  });

  // SOUND TOGGLE
  const btnSound = document.getElementById('btn-sound');
  btnSound.addEventListener('click', () => {
    isSound = !isSound;
    btnSound.innerText = isSound ? '🔊' : '🔇';
    if (isSound) soundClick();
  });

  // THEME TOGGLE MODAL
  const btnTheme = document.getElementById('btn-theme');
  btnTheme.addEventListener('click', () => {
    modalTheme.style.display = 'flex';
  });
  document.getElementById('btn-close-theme').addEventListener('click', () => {
    modalTheme.style.display = 'none';
  });
  document.querySelectorAll('.theme-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.theme-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const theme = chip.dataset.theme;
      document.body.setAttribute('data-theme', theme);
      soundClick();
    });
  });

  // GUIDE MODAL
  const btnGuide = document.getElementById('btn-guide');
  btnGuide.addEventListener('click', () => {
    modalGuide.style.display = 'flex';
  });
  document.getElementById('btn-close-guide').addEventListener('click', () => {
    modalGuide.style.display = 'none';
    soundClick();
  });

  // LEVELS MODAL
  const btnBack = document.getElementById('btn-back');
  btnBack.addEventListener('click', () => {
    renderLevelGrid();
    modalLevels.style.display = 'flex';
  });
  document.getElementById('btn-close-levels').addEventListener('click', () => {
    modalLevels.style.display = 'none';
  });

  function renderLevelGrid() {
    levelGridContainer.innerHTML = '';
    PUZZLE_LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.className = 'level-btn' + (idx === curLevelIdx ? ' active' : '');
      btn.innerText = idx + 1;
      btn.addEventListener('click', () => {
        modalLevels.style.display = 'none';
        loadLevel(idx);
      });
      levelGridContainer.appendChild(btn);
    });
  }

  // WIN MODAL ACTIONS
  document.getElementById('btn-next-level').addEventListener('click', () => {
    modalWin.style.display = 'none';
    const nextIdx = (curLevelIdx + 1) % PUZZLE_LEVELS.length;
    loadLevel(nextIdx);
  });
  document.getElementById('btn-win-replay').addEventListener('click', () => {
    modalWin.style.display = 'none';
    loadLevel(curLevelIdx);
  });

  // INITIAL BOOT: Level 3 (Screenshot 1 Guru Puzzle Game)
  loadLevel(2);
})();
</script>
</body>
</html>`;
}

const handler = async (m, { conn, sock }) => {
  const client = conn || sock;
  const chatJid = m?.chat || m?.key?.remoteJid;
  if (!chatJid || !client) return;

  const playerName = m?.pushName || "Player";
  const html = generateMathPuzzleHTML(playerName);

  const submessageText =
    `🔢 *MZKYZAK CROSSMATH - MATH PUZZLE PRO*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `🎮 *Konsep:* Math Puzzle Games Crossmath (Guru Puzzle Game, 50jt+ Download)\n` +
    `🗺️ *Fitur:* 20 Level (Easy, Medium, Hard, Master) + Menu Awal\n` +
    `🧩 *Papan:* Persamaan Silang Matematika (+, -, x, /) Estetik Klasik Beige\n` +
    `💡 *Bantuan:* Kotak Angka Tray Hijau, Undo (↶), Sortir (⇅), & Hint Bohlam (💡)\n` +
    `🎨 *Tema:* Klasik Beige, Dark Slate, Warm Wood\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `⚡ Powered by MZKYZAK BOT`;

  if (m.react) await m.react("➗").catch(() => {});

  try {
    const rich = new AIRich(client);

    rich.addSubmessage({
      messageType: 2,
      messageText: submessageText,
    });

    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: html,
          trusted_sources: [],
        },
      },
    });

    await rich.send(chatJid, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true,
    });

    if (m.react) await m.react("✅").catch(() => {});
  } catch (err) {
    console.warn("[MATHPUZZLE AIRich Fallback]", err && err.message ? err.message : err);
    try {
      await m.reply(
        submessageText +
        `\n\n⚠️ *Gagal memuat game HTML interaktif.*\n> ` +
        (typeof te === 'function' ? te(m.prefix, m.command, m.pushName) : '')
      );
    } catch (e) {}
    if (m.react) await m.react("❌").catch(() => {});
  }
};

handler.help = ['mathpuzzle', 'crossmath', 'puzzlemtk'];
handler.tags = ['game'];
handler.command = ['mathpuzzle', 'crossmath', 'mathcross', 'matematika', 'puzzlemtk'];

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ['mathpuzzle', 'crossmath', 'mathcross', 'matematika', 'puzzlemtk'],
  alias: ['mathpuzzle', 'crossmath', 'mathcross', 'matematika', 'puzzlemtk'],
  run: (ctx) => handler(ctx && (ctx.m || ctx.msg) ? (ctx.m || ctx.msg) : ctx, ctx || {}),
};
