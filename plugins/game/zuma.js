/**
 * zuma.js — MZKYZAK ZUMA DELUXE
 *
 * Game tembak kelereng legendaris HTML5 Touch & Sound (Zuma Deluxe)
 * Menggunakan AIRich (Meta AI interactive response) untuk pengalaman interaktif
 * langsung di WhatsApp.
 *
 * Fitur Utama:
 * - 🐸 Kodok Zuma Shooter 360° yang berputar mengikuti sentuhan/kursor
 * - 🌀 Lintasan Spiral Kuno Suku Maya dengan jalur rel batu pahat 3D
 * - 🔮 Kelereng kristal 5 warna (Ruby, Topas, Zamrud, Safir, Ametis) dengan pantulan cahaya glossy
 * - 💥 Mekanika Match-3, Rantai Magnetik (Rollback Combo), dan Efek Partikel Ledakan
 * - 💀 Tengkorak Emas Kuno di ujung rel dengan mata membara saat bahaya
 * - 🎵 Web Audio API Procedural Synthesizer (Tembakan, Ledakan, Combo Chime, Sirine Bahaya)
 * - 🔄 Fitur Tukar Kelereng (Swap Ball) via tombol atau Spacebar
 * - 🏆 Sistem Skor, Combo Streak, Level Progression, dan Zuma Gauge Bar
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

// ── ZUMA HTML5 INLINE GAME ───────────────────────────────────────────────────
const ZUMA_INLINE_HTML = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🐸 ZUMA DELUXE · MZKYZAK ARENA</title>
<style>
:root {
  --bg-dark: #0a0e14;
  --gold: #f59e0b;
  --gold-light: #fef08a;
  --ruby: #ef4444;
  --amber: #f59e0b;
  --emerald: #10b981;
  --sapphire: #3b82f6;
  --amethyst: #a855f7;
}
* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
  outline: none;
  margin: 0;
  padding: 0;
}
html, body {
  width: 100%;
  margin: 0;
  padding: 0;
  background: radial-gradient(circle at 50% 20%, #15222e 0%, #0c141d 55%, #05080c 100%);
  color: #f8fafc;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  user-select: none;
  -webkit-user-select: none;
  overflow-x: hidden;
}
#app {
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
  padding: 8px 10px 14px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  position: relative;
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1.5px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  margin-bottom: 6px;
  gap: 6px;
  flex-wrap: wrap;
}
.logo-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}
.logo {
  font-weight: 900;
  font-style: italic;
  font-size: 24px;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #FFF066 0%, #F5C518 50%, #EA580C 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 2px 8px rgba(245, 197, 24, 0.5));
}
.logo-tag {
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
  background: rgba(245, 197, 24, 0.15);
  padding: 2px 6px;
  border-radius: 6px;
  color: #FDE047;
  border: 1px solid rgba(245, 197, 24, 0.3);
}
.hud {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}
.pill {
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.14);
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 4px;
}
.pill-val {
  color: #fde047;
  font-family: monospace;
  font-size: 13.5px;
  font-weight: 900;
}
.zuma-meter-wrap {
  flex: 1 1 100%;
  max-width: 100%;
  height: 7px;
  background: rgba(0, 0, 0, 0.55);
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  margin-top: 2px;
  position: relative;
}
.zuma-meter-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #10B981, #F5C518, #EA580C);
  border-radius: 999px;
  box-shadow: 0 0 10px #f5c518;
  transition: width 0.25s ease;
}

/* ── GAME CONTAINER (FIXED RESPONSIVE HEIGHT - NEVER COLLAPSES) ── */
#gameContainer {
  position: relative;
  width: 100%;
  height: clamp(380px, 60vh, 520px);
  min-height: 400px;
  border-radius: 18px;
  overflow: hidden;
  border: 2px solid rgba(245, 197, 24, 0.45);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.75), inset 0 0 35px rgba(0, 0, 0, 0.85);
  background: radial-gradient(circle at 50% 50%, #0d1a24 0%, #071017 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  margin: 6px 0 8px;
}
@media (max-width: 480px) {
  #gameContainer {
    height: 400px;
    min-height: 380px;
  }
}
@media (max-width: 360px) {
  #gameContainer {
    height: 350px;
    min-height: 330px;
  }
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  touch-action: none;
  cursor: crosshair;
}

/* ── CONTROLS ── */
#controls {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr;
  gap: 8px;
  padding: 4px 2px;
  width: 100%;
}
.btn {
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.5px;
  border: none;
  border-radius: 12px;
  padding: 10px 4px;
  min-height: 44px;
  cursor: pointer;
  color: #fff;
  background: #1e293b;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.2);
  white-space: nowrap;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: all 0.18s ease;
}
.btn:active { transform: translateY(2px); box-shadow: 0 2px 6px rgba(0,0,0,0.4); }
.btn-swap {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #0f172a;
  box-shadow: 0 6px 18px rgba(245, 158, 11, 0.45);
}
.btn-sound {
  background: linear-gradient(135deg, #334155 0%, #1e293b 100%);
}
.btn-restart {
  background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
}
#help {
  text-align: center;
  font-size: 11px;
  opacity: 0.8;
  padding: 4px 8px 0;
  color: #94a3b8;
}

/* ── MODAL OVERLAY ── */
#modalOverlay {
  position: absolute;
  inset: 0;
  background: rgba(3, 7, 18, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: none;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  z-index: 100;
}
.modal-box {
  background: linear-gradient(145deg, #132433, #091319);
  border: 2px solid rgba(245, 197, 24, 0.4);
  border-radius: 20px;
  padding: 24px 26px;
  text-align: center;
  max-width: 360px;
  width: 90%;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(245, 197, 24, 0.2);
}
.modal-title {
  font-size: 24px;
  font-weight: 900;
  margin-bottom: 6px;
  background: linear-gradient(135deg, #FFF066, #F5C518, #EA580C);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.modal-sub {
  font-size: 13px;
  color: #cbd5e1;
  margin-bottom: 16px;
}
.modal-score {
  font-size: 20px;
  font-weight: 900;
  color: #fde047;
  font-family: monospace;
  margin-bottom: 18px;
}
.btn-play {
  width: 100%;
  padding: 12px 18px;
  border-radius: 12px;
  background: linear-gradient(135deg, #F5C518, #EA580C);
  color: #0f172a;
  font-size: 15px;
  font-weight: 900;
  letter-spacing: 0.5px;
  border: none;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(245, 197, 24, 0.4);
}
.btn-play:active { transform: scale(0.96); }

#floatingNotice {
  position: absolute;
  top: 18%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(15, 23, 42, 0.92);
  border: 1.5px solid #F5C518;
  color: #FDE047;
  font-weight: 900;
  font-size: 14px;
  padding: 6px 18px;
  border-radius: 999px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.7), 0 0 20px rgba(245, 197, 24, 0.4);
  pointer-events: none;
  opacity: 0;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  z-index: 50;
}
#floatingNotice.show { opacity: 1; transform: translateX(-50%) translateY(-8px) scale(1.06); }
</style>
</head>
<body>
<div id="app">
  <header>
    <div class="logo-wrap">
      <div class="logo">ZUMA</div>
      <span class="logo-tag">By:mzkyzak</span>
    </div>
    <div class="hud">
      <div class="pill">LVL <span class="pill-val" id="hudLevel">1</span></div>
      <div class="pill">SKOR <span class="pill-val" id="hudScore">0</span></div>
      <div class="pill">BEST <span class="pill-val" id="hudBest">0</span></div>
      <div class="pill">COMBO <span class="pill-val" id="hudCombo">x1</span></div>
    </div>
    <div class="zuma-meter-wrap" title="Zuma Meter Progress">
      <div class="zuma-meter-fill" id="zumaMeter"></div>
    </div>
  </header>

  <div id="gameContainer">
    <canvas id="canvas" width="800" height="600"></canvas>
    <div id="floatingNotice">COMBO x2!</div>
    <div id="modalOverlay">
      <div class="modal-box">
        <h2 class="modal-title" id="modalTitle">ZUMA DELUXE</h2>
        <p class="modal-sub" id="modalSub">Hancurkan kelereng sebelum mencapai Tengkorak Emas!</p>
        <div class="modal-score" id="modalScoreDisplay"></div>
        <button class="btn-play" id="btnModalAction">▶ MULAI MAIN</button>
      </div>
    </div>
  </div>

  <div id="controls">
    <button class="btn btn-swap" id="btnSwap">🔄 TUKAR [SPACE]</button>
    <button class="btn btn-sound" id="btnSound">🔊 SFX: ON</button>
    <button class="btn btn-restart" id="btnRestart">🔁 ULANGI</button>
  </div>
  <div id="help">Arahkan kursor/sentuh layar untuk membidik & menembak · Tap kodok atau tombol Tukar untuk ganti kelereng · [Spasi] di PC</div>
</div>

<script>
(function() {
  "use strict";

  // Polyfill roundRect for older WebViews
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h) {
      this.rect(x, y, w, h);
    };
  }

  // ── SOUND SYNTHESIZER (Web Audio API) ──────────────────────────────────────
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var actx = null;
  var soundEnabled = true;

  function initAudio() {
    if (!actx && AudioCtx) {
      actx = new AudioCtx();
    }
    if (actx && actx.state === 'suspended') {
      actx.resume();
    }
  }

  function playTone(freq, type, duration, endFreq, vol) {
    if (!soundEnabled) return;
    try {
      initAudio();
      if (!actx) return;
      var osc = actx.createOscillator();
      var gain = actx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, actx.currentTime);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(10, endFreq), actx.currentTime + duration);
      }
      gain.gain.setValueAtTime(vol || 0.25, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + duration);
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + duration);
    } catch(e) {}
  }

  function sfxShoot() {
    playTone(700, 'triangle', 0.12, 1200, 0.2);
  }
  function sfxSwap() {
    playTone(400, 'sine', 0.08, 600, 0.2);
  }
  function sfxPop(pitchStep) {
    var base = 350 + (pitchStep || 0) * 80;
    playTone(base, 'triangle', 0.18, base * 1.6, 0.35);
  }
  function sfxCombo(combo) {
    var notes = [440, 554, 659, 880, 1108];
    var n = notes[Math.min(combo - 1, notes.length - 1)];
    playTone(n, 'sine', 0.3, n * 1.25, 0.4);
  }
  function sfxDanger() {
    playTone(180, 'sawtooth', 0.25, 120, 0.25);
  }
  function sfxRollback() {
    playTone(220, 'sine', 0.08, 140, 0.22);
  }
  function sfxRollbackHit() {
    playTone(160, 'triangle', 0.12, 70, 0.35);
  }
  function sfxWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function(f, i) {
      setTimeout(function() { playTone(f, 'sine', 0.35, f, 0.3); }, i * 110);
    });
  }
  function sfxLose() {
    [320, 260, 200, 140].forEach(function(f, i) {
      setTimeout(function() { playTone(f, 'sawtooth', 0.3, f * 0.8, 0.3); }, i * 120);
    });
  }

  // ── CONSTANTS & PALETTES ───────────────────────────────────────────────────
  var CANVAS_W = 800;
  var CANVAS_H = 600;
  var MARBLE_R = 14;
  var MARBLE_D = MARBLE_R * 2;
  var SHOOT_SPEED = 16;

  var PALETTE = {
    red:    { base: '#EF4444', high: '#FCA5A5', dark: '#991B1B', glow: 'rgba(239, 68, 68, 0.5)' },
    yellow: { base: '#F59E0B', high: '#FEF08A', dark: '#B45309', glow: 'rgba(245, 158, 11, 0.5)' },
    green:  { base: '#10B981', high: '#A7F3D0', dark: '#047857', glow: 'rgba(16, 185, 129, 0.5)' },
    blue:   { base: '#3B82F6', high: '#BFDBFE', dark: '#1D4ED8', glow: 'rgba(59, 130, 246, 0.5)' },
    purple: { base: '#A855F7', high: '#E9D5FF', dark: '#6B21A8', glow: 'rgba(168, 85, 247, 0.5)' }
  };
  var COLOR_KEYS = ['red', 'yellow', 'green', 'blue', 'purple'];

  // Shooter Frog Position
  var FROG_X = 400;
  var FROG_Y = 300;

  // ── WINDING SPIRAL PATH ENGINE ─────────────────────────────────────────────
  var CONTROL_POINTS = [
    {x: 40,  y: 60},
    {x: 240, y: 50},
    {x: 540, y: 50},
    {x: 740, y: 70},
    {x: 760, y: 220},
    {x: 745, y: 420},
    {x: 660, y: 535},
    {x: 420, y: 545},
    {x: 180, y: 530},
    {x: 65,  y: 440},
    {x: 55,  y: 260},
    {x: 110, y: 150},
    {x: 270, y: 135},
    {x: 540, y: 135},
    {x: 670, y: 220},
    {x: 660, y: 390},
    {x: 570, y: 465},
    {x: 390, y: 465},
    {x: 230, y: 420},
    {x: 165, y: 320},
    {x: 200, y: 220},
    {x: 340, y: 195},
    {x: 490, y: 215},
    {x: 545, y: 310},
    {x: 490, y: 400},
    {x: 370, y: 400} // Golden Skull Endpoint
  ];

  var PATH = [];
  function buildPath() {
    var raw = [];
    var steps = 140;
    for (var i = 0; i < CONTROL_POINTS.length - 1; i++) {
      var p0 = CONTROL_POINTS[Math.max(0, i - 1)];
      var p1 = CONTROL_POINTS[i];
      var p2 = CONTROL_POINTS[i + 1];
      var p3 = CONTROL_POINTS[Math.min(CONTROL_POINTS.length - 1, i + 2)];
      for (var t = 0; t < 1; t += 1 / steps) {
        var t2 = t * t;
        var t3 = t2 * t;
        var x = 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
        var y = 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
        raw.push({ x: x, y: y });
      }
    }
    PATH = [];
    if (!raw.length) return;
    PATH.push({ x: raw[0].x, y: raw[0].y, angle: 0 });
    var targetDist = 1.0;
    var acc = 0;
    for (var k = 0; k < raw.length - 1; k++) {
      var dx = raw[k + 1].x - raw[k].x;
      var dy = raw[k + 1].y - raw[k].y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d <= 0.0001) continue;
      acc += d;
      while (acc >= targetDist) {
        var over = acc - targetDist;
        var ratio = 1 - (over / d);
        var nx = raw[k].x + dx * ratio;
        var ny = raw[k].y + dy * ratio;
        var ang = Math.atan2(dy, dx);
        PATH.push({ x: nx, y: ny, angle: ang });
        acc -= targetDist;
      }
    }
  }
  buildPath();

  // ── GAME STATE ─────────────────────────────────────────────────────────────
  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d');

  var score = 0;
  var highScore = 0;
  var level = 1;
  var comboCount = 0;
  var gameState = 'ready';
  var dangerAlarm = false;

  var chain = [];
  var flyingBalls = [];
  var particles = [];
  var floatingTexts = [];

  var totalMarblesToSpawn = 40;
  var spawnedMarblesCount = 0;
  var poppedMarblesCount = 0;
  var chainSpeed = 0.85;

  var frogAngle = 0;
  var currentBallColor = 'red';
  var nextBallColor = 'yellow';

  function randomColor(availableKeys) {
    var keys = availableKeys || COLOR_KEYS.slice(0, Math.min(3 + level, 5));
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function getAvailableColorsInChain() {
    var set = {};
    for (var i = 0; i < chain.length; i++) {
      set[chain[i].color] = true;
    }
    var keys = Object.keys(set);
    if (!keys.length) {
      return COLOR_KEYS.slice(0, Math.min(3 + level, 5));
    }
    return keys;
  }

  // ── INIT & RESET ───────────────────────────────────────────────────────────
  function initGame(lvl) {
    level = lvl || 1;
    gameState = 'playing';
    chain = [];
    flyingBalls = [];
    particles = [];
    floatingTexts = [];
    comboCount = 0;
    dangerAlarm = false;

    totalMarblesToSpawn = 35 + level * 15;
    spawnedMarblesCount = 0;
    poppedMarblesCount = 0;
    chainSpeed = 0.8 + (level * 0.12);

    currentBallColor = randomColor();
    nextBallColor = randomColor();

    updateHUD();
    hideModal();
    notice('LEVEL ' + level + ' MULAI!');
  }

  function updateHUD() {
    document.getElementById('hudLevel').textContent = level;
    document.getElementById('hudScore').textContent = score;
    document.getElementById('hudBest').textContent = highScore;
    document.getElementById('hudCombo').textContent = comboCount > 1 ? ('x' + comboCount) : 'x1';
    var pct = Math.min(100, Math.round((poppedMarblesCount / totalMarblesToSpawn) * 100));
    document.getElementById('zumaMeter').style.width = pct + '%';
  }

  function notice(text) {
    var el = document.getElementById('floatingNotice');
    el.textContent = text;
    el.classList.add('show');
    setTimeout(function() { el.classList.remove('show'); }, 1400);
  }

  function swapBalls() {
    if (gameState !== 'playing') return;
    var tmp = currentBallColor;
    currentBallColor = nextBallColor;
    nextBallColor = tmp;
    sfxSwap();
  }

  function shootBall(targetX, targetY) {
    if (gameState !== 'playing') return;
    initAudio();
    var dx = targetX - FROG_X;
    var dy = targetY - FROG_Y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 10) return;

    var vx = (dx / dist) * SHOOT_SPEED;
    var vy = (dy / dist) * SHOOT_SPEED;

    flyingBalls.push({
      x: FROG_X + (dx / dist) * 26,
      y: FROG_Y + (dy / dist) * 26,
      vx: vx,
      vy: vy,
      color: currentBallColor,
      r: MARBLE_R
    });

    sfxShoot();

    var avail = getAvailableColorsInChain();
    currentBallColor = nextBallColor;
    nextBallColor = randomColor(avail);
  }

  // ── MARBLE CHAIN PHYSICS & ATTRACTION (SISTEM FULL MUNDUR PS2) ───────────
  function updateChain() {
    if (gameState !== 'playing') return;

    // 1. Spawning kelereng baru di gerbang awal
    if (spawnedMarblesCount < totalMarblesToSpawn) {
      if (chain.length === 0 || chain[0].dist >= MARBLE_D) {
        var c = randomColor();
        chain.unshift({
          color: c,
          dist: 0
        });
        spawnedMarblesCount++;
      }
    }

    if (chain.length === 0) {
      if (spawnedMarblesCount >= totalMarblesToSpawn) {
        triggerWin();
      }
      return;
    }

    // 2. Identifikasi segmen kelereng berdasarkan celah / gap
    var segments = [];
    var curStart = 0;
    for (var i = 1; i < chain.length; i++) {
      if (chain[i].dist - chain[i - 1].dist > MARBLE_D + 1.5) {
        segments.push({ start: curStart, end: i - 1 });
        curStart = i;
      }
    }
    segments.push({ start: curStart, end: chain.length - 1 });

    // 3. Dorong Segmen 0 (paling belakang dekat gerbang) maju ke depan
    chain[0].dist += chainSpeed;
    var seg0 = segments[0];
    for (var j = seg0.start + 1; j <= seg0.end; j++) {
      if (chain[j].dist < chain[j - 1].dist + MARBLE_D) {
        chain[j].dist = chain[j - 1].dist + MARBLE_D;
      }
    }

    // 4. Proses Celah (Gap Attraction / FULL MUNDUR Magnetik gaya Zuma PS2)
    var isAnyRollingBack = false;
    for (var s = 0; s < segments.length - 1; s++) {
      var segA = segments[s];
      var segB = segments[s + 1];
      var tailA = chain[segA.end];
      var headB = chain[segB.start];

      if (tailA && headB && tailA.color === headB.color) {
        // 🔥 FULL MUNDUR! Warna sama di kedua ujung celah -> tarik mundur seluruh gerbong depan!
        isAnyRollingBack = true;
        var pullSpeed = 6.2; // Kecepatan mundur magnetik yang cepat & mantap

        // Tarik mundur semua kelereng dari segmen B ke depan
        for (var bIdx = segB.start; bIdx < chain.length; bIdx++) {
          chain[bIdx].dist -= pullSpeed;
        }

        // Cek jika gerbong depan sudah bertabrakan rapat dengan gerbong belakang
        if (headB.dist <= tailA.dist + MARBLE_D) {
          headB.dist = tailA.dist + MARBLE_D;
          // Rapikan posisi kelereng berikutnya
          for (var k = segB.start + 1; k < chain.length; k++) {
            if (chain[k].dist < chain[k - 1].dist + MARBLE_D) {
              chain[k].dist = chain[k - 1].dist + MARBLE_D;
            }
          }
          sfxRollbackHit();
          // Ledakkan combo jika tabrakan menghasilkan 3 kelereng sewarna atau lebih!
          checkMatches(segA.end);
          return;
        }
      } else {
        // Warna berbeda: Gerbong depan melambat sampai didorong oleh gerbong belakang
        var fwdSpeed = chainSpeed * 0.35;
        for (var fIdx = segB.start; fIdx <= segB.end; fIdx++) {
          chain[fIdx].dist += fwdSpeed;
        }
        if (headB.dist < tailA.dist + MARBLE_D) {
          headB.dist = tailA.dist + MARBLE_D;
          for (var q = segB.start + 1; q <= segB.end; q++) {
            if (chain[q].dist < chain[q - 1].dist + MARBLE_D) {
              chain[q].dist = chain[q - 1].dist + MARBLE_D;
            }
          }
        }
      }
    }

    if (isAnyRollingBack && Math.random() < 0.22) {
      sfxRollback();
    }

    // 5. Cek Bahaya & Tabrakan dengan Tengkorak Emas
    var skullDist = PATH.length - 1;
    var leadMarble = chain[chain.length - 1];
    if (leadMarble) {
      if (leadMarble.dist >= skullDist - 220) {
        if (!dangerAlarm) {
          dangerAlarm = true;
          sfxDanger();
        }
      } else {
        dangerAlarm = false;
      }

      if (leadMarble.dist >= skullDist - 16) {
        triggerGameOver();
        return;
      }
    }

    // 6. Cek Menang Level
    if (spawnedMarblesCount >= totalMarblesToSpawn && chain.length === 0) {
      triggerWin();
    }
  }

  // ── MATCH 3+ POP & EXPLOSIONS (DENGAN EFEK RECOIL KICKBACK) ────────────────
  function checkMatches(startIndex) {
    if (startIndex < 0 || startIndex >= chain.length) return;
    var targetColor = chain[startIndex].color;

    var left = startIndex;
    while (left > 0 && chain[left - 1].color === targetColor) {
      left--;
    }

    var right = startIndex;
    while (right < chain.length - 1 && chain[right + 1].color === targetColor) {
      right++;
    }

    var count = (right - left) + 1;
    if (count >= 3) {
      comboCount++;
      var points = count * 50 * comboCount;
      score += points;
      if (score > highScore) highScore = score;

      for (var k = left; k <= right; k++) {
        var pt = getPathPoint(chain[k].dist);
        spawnExplosion(pt.x, pt.y, targetColor);
      }
      var midPt = getPathPoint(chain[Math.floor((left + right) / 2)].dist);
      floatingTexts.push({
        x: midPt.x,
        y: midPt.y - 12,
        text: comboCount > 1 ? ('+' + points + ' COMBO x' + comboCount + '!') : ('+' + points),
        color: PALETTE[targetColor].high,
        alpha: 1.0,
        vy: -1.4
      });

      if (comboCount > 1) {
        sfxCombo(comboCount);
        notice('COMBO x' + comboCount + '! FULL MUNDUR ⏪');
      } else {
        sfxPop(count - 3);
      }

      poppedMarblesCount += count;
      chain.splice(left, count);

      // 💥 RECOIL KICKBACK: Setiap letupan memukul mundur semua kelereng menjauhi tengkorak!
      var recoil = 28 + (count - 3) * 10;
      for (var m = 0; m < chain.length; m++) {
        chain[m].dist = Math.max(0, chain[m].dist - recoil);
      }

      updateHUD();
    } else {
      comboCount = 0;
      updateHUD();
    }
  }

  // ── FLYING BALLS & COLLISION ──────────────────────────────────────────────
  function updateFlyingBalls() {
    for (var b = flyingBalls.length - 1; b >= 0; b--) {
      var ball = flyingBalls[b];
      ball.x += ball.vx;
      ball.y += ball.vy;

      if (ball.x < -40 || ball.x > CANVAS_W + 40 || ball.y < -40 || ball.y > CANVAS_H + 40) {
        flyingBalls.splice(b, 1);
        continue;
      }

      var hit = false;
      for (var i = 0; i < chain.length; i++) {
        var mPt = getPathPoint(chain[i].dist);
        var dx = ball.x - mPt.x;
        var dy = ball.y - mPt.y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= MARBLE_D) {
          hit = true;
          var insertIndex = i;
          var tangent = getPathPoint(chain[i].dist + 2);
          var dot = (ball.vx * (tangent.x - mPt.x)) + (ball.vy * (tangent.y - mPt.y));
          if (dot > 0) {
            insertIndex = i + 1;
          }

          var newDist = (insertIndex < chain.length) ? chain[insertIndex].dist : (chain[chain.length - 1].dist + MARBLE_D);
          chain.splice(insertIndex, 0, {
            color: ball.color,
            dist: newDist,
            gapVel: 0
          });

          for (var j = insertIndex + 1; j < chain.length; j++) {
            if (chain[j].dist < chain[j - 1].dist + MARBLE_D) {
              chain[j].dist = chain[j - 1].dist + MARBLE_D;
            }
          }

          flyingBalls.splice(b, 1);
          checkMatches(insertIndex);
          break;
        }
      }
    }
  }

  function getPathPoint(distance) {
    var d = Math.max(0, Math.min(PATH.length - 1, Math.round(distance)));
    return PATH[d] || { x: 0, y: 0, angle: 0 };
  }

  // ── PARTICLES & EFFECTS ───────────────────────────────────────────────────
  function spawnExplosion(x, y, colorKey) {
    var pColor = PALETTE[colorKey] ? PALETTE[colorKey].base : '#F5C518';
    var pHigh = PALETTE[colorKey] ? PALETTE[colorKey].high : '#FFF066';
    for (var i = 0; i < 16; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 2 + Math.random() * 5;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: (i % 2 === 0) ? pHigh : pColor,
        r: 3 + Math.random() * 3,
        alpha: 1.0,
        decay: 0.03 + Math.random() * 0.03
      });
    }
  }

  function updateParticles() {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }
    for (var t = floatingTexts.length - 1; t >= 0; t--) {
      var ft = floatingTexts[t];
      ft.y += ft.vy;
      ft.alpha -= 0.022;
      if (ft.alpha <= 0) {
        floatingTexts.splice(t, 1);
      }
    }
  }

  // ── GAME OVER & WIN MODALS ────────────────────────────────────────────────
  function triggerGameOver() {
    gameState = 'gameover';
    sfxLose();
    showModal('💀 TENGKORAK MENELAN!', 'Kelereng mencapai kuil suci. Coba lagi!', '🔁 MAIN LAGI');
  }

  function triggerWin() {
    gameState = 'win';
    sfxWin();
    var bonus = 1000 * level;
    score += bonus;
    if (score > highScore) highScore = score;
    updateHUD();
    showModal('🎉 ZUMA VICTORY!', 'Semua kelereng hancur! Bonus +' + bonus + ' poin.', '▶ LEVEL ' + (level + 1));
  }

  function showModal(title, sub, btnText) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalSub').textContent = sub;
    document.getElementById('modalScoreDisplay').textContent = 'TOTAL SKOR: ' + score;
    document.getElementById('btnModalAction').textContent = btnText;
    document.getElementById('modalOverlay').style.display = 'flex';
  }

  function hideModal() {
    document.getElementById('modalOverlay').style.display = 'none';
  }

  // ── RENDERING ENGINE ───────────────────────────────────────────────────────
  function drawBackground() {
    ctx.fillStyle = '#071017';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Stone tile grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (var x = 0; x < CANVAS_W; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_H);
      ctx.stroke();
    }
    for (var y = 0; y < CANVAS_H; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }

    // Sacred center circle rune around frog
    ctx.strokeStyle = 'rgba(245, 197, 24, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(FROG_X, FROG_Y, 70, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(FROG_X, FROG_Y, 110, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawTrack() {
    // 1. Carved stone trench shadow
    ctx.lineWidth = MARBLE_D + 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#020508';
    ctx.beginPath();
    for (var i = 0; i < PATH.length; i += 4) {
      if (i === 0) ctx.moveTo(PATH[i].x, PATH[i].y);
      else ctx.lineTo(PATH[i].x, PATH[i].y);
    }
    ctx.stroke();

    // 2. Temple Stone Path Inset
    ctx.lineWidth = MARBLE_D + 4;
    ctx.strokeStyle = '#122330';
    ctx.beginPath();
    for (var j = 0; j < PATH.length; j += 4) {
      if (j === 0) ctx.moveTo(PATH[j].x, PATH[j].y);
      else ctx.lineTo(PATH[j].x, PATH[j].y);
    }
    ctx.stroke();

    // 3. Ancient Center Rune Groove
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(245, 197, 24, 0.25)';
    ctx.stroke();
  }

  function drawGoldenSkull() {
    var pt = PATH[PATH.length - 1];
    var x = pt.x;
    var y = pt.y;

    ctx.save();
    ctx.translate(x, y);

    if (dangerAlarm) {
      ctx.shadowColor = '#EF4444';
      ctx.shadowBlur = 24;
    } else {
      ctx.shadowColor = '#F5C518';
      ctx.shadowBlur = 12;
    }

    var grad = ctx.createRadialGradient(-4, -6, 4, 0, 0, 36);
    grad.addColorStop(0, '#FFE066');
    grad.addColorStop(0.5, '#F59E0B');
    grad.addColorStop(1, '#92400E');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -6, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(-16, 12, 32, 16, 6);
    ctx.fill();

    ctx.fillStyle = dangerAlarm ? '#FF2222' : '#1e1b18';
    ctx.beginPath();
    ctx.arc(-10, -8, 6.5, 0, Math.PI * 2);
    ctx.arc(10, -8, 6.5, 0, Math.PI * 2);
    ctx.fill();

    if (dangerAlarm) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-10, -8, 2.5, 0, Math.PI * 2);
      ctx.arc(10, -8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#1e1b18';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-4, 4);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;
    for (var t = -10; t <= 10; t += 5) {
      ctx.beginPath();
      ctx.moveTo(t, 12);
      ctx.lineTo(t, 24);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawMarble(x, y, colorKey) {
    var p = PALETTE[colorKey] || PALETTE.red;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;

    var grad = ctx.createRadialGradient(x - MARBLE_R * 0.35, y - MARBLE_R * 0.35, MARBLE_R * 0.1, x, y, MARBLE_R);
    grad.addColorStop(0, p.high);
    grad.addColorStop(0.35, p.base);
    grad.addColorStop(1, p.dark);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, MARBLE_R, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();

    var specGrad = ctx.createRadialGradient(x - MARBLE_R * 0.3, y - MARBLE_R * 0.4, 1, x - MARBLE_R * 0.3, y - MARBLE_R * 0.4, 6);
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.arc(x - MARBLE_R * 0.3, y - MARBLE_R * 0.4, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFrog() {
    ctx.save();
    ctx.translate(FROG_X, FROG_Y);
    ctx.rotate(frogAngle);

    // Aim Laser Guide
    ctx.strokeStyle = 'rgba(245, 197, 24, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.lineTo(380, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.shadowColor = 'rgba(16, 185, 129, 0.5)';
    ctx.shadowBlur = 18;

    ctx.fillStyle = '#064E3B';
    ctx.beginPath();
    ctx.ellipse(-18, -26, 16, 10, -0.4, 0, Math.PI * 2);
    ctx.ellipse(-18, 26, 16, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();

    var bodyGrad = ctx.createRadialGradient(-4, -4, 6, 0, 0, 36);
    bodyGrad.addColorStop(0, '#34D399');
    bodyGrad.addColorStop(0.5, '#059669');
    bodyGrad.addColorStop(1, '#064E3B');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#F5C518';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#022C22';
    ctx.beginPath();
    ctx.arc(16, -18, 7, 0, Math.PI * 2);
    ctx.arc(16, 18, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(17, -18, 4.5, 0, Math.PI * 2);
    ctx.arc(17, 18, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#022c22';
    ctx.beginPath();
    ctx.arc(18, 0, 16, -Math.PI / 2, Math.PI / 2);
    ctx.fill();

    drawMarble(-14, 0, nextBallColor);
    drawMarble(18, 0, currentBallColor);

    ctx.restore();
  }

  function render() {
    drawBackground();
    drawTrack();
    drawGoldenSkull();

    for (var i = 0; i < chain.length; i++) {
      var pt = getPathPoint(chain[i].dist);
      drawMarble(pt.x, pt.y, chain[i].color);
    }

    for (var b = 0; b < flyingBalls.length; b++) {
      var ball = flyingBalls[b];
      drawMarble(ball.x, ball.y, ball.color);
    }

    drawFrog();

    for (var p = 0; p < particles.length; p++) {
      var part = particles[p];
      ctx.save();
      ctx.globalAlpha = Math.max(0, part.alpha);
      ctx.fillStyle = part.color;
      ctx.shadowColor = part.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(part.x, part.y, part.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (var t = 0; t < floatingTexts.length; t++) {
      var ft = floatingTexts[t];
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.font = '900 16px monospace';
      ctx.fillStyle = ft.color;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x - 20, ft.y);
      ctx.fillText(ft.text, ft.x - 20, ft.y);
      ctx.restore();
    }
  }

  // ── GAME LOOP ──────────────────────────────────────────────────────────────
  function loop() {
    updateChain();
    updateFlyingBalls();
    updateParticles();
    render();
    requestAnimationFrame(loop);
  }

  // ── INPUT HANDLING (Touch & Mouse) ─────────────────────────────────────────
  function getCanvasCoords(e) {
    var rect = canvas.getBoundingClientRect();
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    var clientY = e.touches ? e.touches[0].clientY : e.clientY;
    var rw = rect.width || CANVAS_W;
    var rh = rect.height || CANVAS_H;
    var scaleX = CANVAS_W / rw;
    var scaleY = CANVAS_H / rh;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function handleAim(e) {
    var pos = getCanvasCoords(e);
    frogAngle = Math.atan2(pos.y - FROG_Y, pos.x - FROG_X);
  }

  function handleClick(e) {
    e.preventDefault();
    initAudio();
    var pos = getCanvasCoords(e);
    var distFromFrog = Math.sqrt(Math.pow(pos.x - FROG_X, 2) + Math.pow(pos.y - FROG_Y, 2));

    if (distFromFrog <= 38) {
      swapBalls();
    } else {
      shootBall(pos.x, pos.y);
    }
  }

  canvas.addEventListener('mousemove', handleAim);
  canvas.addEventListener('touchmove', function(e) {
    handleAim(e);
    e.preventDefault();
  }, { passive: false });

  canvas.addEventListener('mousedown', handleClick);
  canvas.addEventListener('touchstart', function(e) {
    handleAim(e);
    handleClick(e);
  }, { passive: false });

  window.addEventListener('keydown', function(e) {
    if (e.code === 'Space') {
      e.preventDefault();
      swapBalls();
    }
  });

  document.getElementById('btnSwap').addEventListener('click', swapBalls);

  document.getElementById('btnSound').addEventListener('click', function() {
    soundEnabled = !soundEnabled;
    this.textContent = soundEnabled ? '🔊 SFX: ON' : '🔇 SFX: OFF';
    initAudio();
  });

  document.getElementById('btnRestart').addEventListener('click', function() {
    initGame(level);
  });

  document.getElementById('btnModalAction').addEventListener('click', function() {
    if (gameState === 'win') {
      initGame(level + 1);
    } else {
      initGame(1);
    }
  });

  // ── BOOT ───────────────────────────────────────────────────────────────────
  initGame(1);
  render();
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;

// ── Plugin Config 
export const config = {
  name: "zuma",
  alias: ["zumagame", "game-zuma", "zuma-deluxe", "kodokzuma", "zumaonline"],
  category: "game",
  description: "🐸 Zuma Deluxe — Game tembak kelereng legendaris HTML5 Touch & Sound by MZKYZAK",
  usage: ".zuma",
  example: ".zuma",
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

// Plugin Handler 
export async function handler(m, { sock }) {
  try {
    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText: `🐸 MZKYZAK ZUMA DELUXE — Marble Shooter\n🎮 Mode: Winding Aztec Temple\n👤 Player: ${m.pushName || "Player"}\n🎯 Tembak & pecahkan kelereng sebelum mencapai Tengkorak Emas!`,
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: ZUMA_INLINE_HTML,
            trusted_sources: [],
          },
        },
      });

      await rich.send(m.chat, {
        forwarded: true,
        includesUnifiedResponse: true,
        includesSubmessages: true,
      });
      sentRich = true;
    } catch (errRich) {
      console.warn("[ZUMA AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      await m.reply(
        `🐸 *MZKYZAK ZUMA DELUXE*\n` +
        `━━━━━━━━━━━━━━━━━━━━━\n` +
        `🎯 Mode: Winding Aztec Temple\n` +
        `👤 Player: *${m.pushName || "Player"}*\n\n` +
        `⚠️ Rich game tidak tersedia di perangkat ini.\n` +
        `Coba buka WhatsApp versi terbaru untuk memainkan game interaktif langsung di chat!`
      );
    }
  } catch (error) {
    console.error("[ZUMA ERROR]", error);
    await m.react("☢️");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}
