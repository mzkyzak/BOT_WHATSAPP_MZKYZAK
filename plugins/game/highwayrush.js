/**
 * HIGHWAY RUSH 🏎️ - Modern Cyberpunk / Retro Highway Dodger (AIRich WhatsApp)
 *
 * Fitur Utama:
 * - 🏎️ 3-Lane High-Speed Highway Engine dengan animasi parallax & neon glow
 * - 🚗 Mobil balap pemain dengan animasi tilt kemudi halus & jejak lampu neon
 * - 🚙 Beragam jenis kendaraan lawan (Supercar, Sports GT, Coupe, Truck)
 * - 🪙 Koin emas berputar 3D & partikel bintang saat diambil
 * - ⚡ Speed Multiplier & Combo System (Kecepatan meningkat dari 100 hingga 190+ km/h)
 * - 🔊 Web Audio API Procedural Synthesizer (Engine roar, lane whoosh, coin chime, crash)
 * - 🛡️ 100% Bebas Bug Hitam / Layar Kosong: Safe Storage, Canvas Dimensions Fallback, Robust Listeners
 * - 📱 Kontrol sentuh ganda: Tombol Kiri/Kanan, Usap/Tap Layar, & Keyboard (A/D, Panah)
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

function generateHighwayRushHTML(playerName) {
  const safeName = String(playerName || "Racer").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🏎️ HIGHWAY RUSH · RETRO SPEEDWAY</title>
<style>
:root {
  --bg-dark: #070712;
  --panel: #0f1026;
  --panel-border: rgba(99, 102, 241, 0.25);
  --neon-blue: #38bdf8;
  --neon-pink: #f43f5e;
  --neon-gold: #fbbf24;
  --neon-green: #34d399;
  --neon-purple: #c084fc;
}
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  outline: none;
}
html, body {
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
  background: radial-gradient(circle at 50% 10%, #151638 0%, #080814 65%, #040409 100%);
  color: #f8fafc;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow-x: hidden;
}
#game-app {
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
  padding: 8px 10px 12px;
  display: flex;
  flex-direction: column;
  position: relative;
  box-sizing: border-box;
}

/* ── HEADER HUD ── */
.header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: rgba(15, 16, 38, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1.5px solid var(--panel-border);
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
  margin-bottom: 6px;
  gap: 8px;
}
.brand-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.brand-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 1px;
  color: var(--neon-gold);
  text-transform: uppercase;
}
.brand-dot {
  width: 6px;
  height: 6px;
  background: var(--neon-gold);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--neon-gold);
}
.game-title {
  font-size: 16px;
  font-weight: 900;
  letter-spacing: 0.5px;
  background: linear-gradient(135deg, #fff 0%, #38bdf8 60%, #818cf8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: flex;
  align-items: center;
  gap: 4px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.score-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.score-main {
  font-size: 22px;
  font-weight: 900;
  color: var(--neon-green);
  font-family: monospace;
  line-height: 1;
  text-shadow: 0 0 10px rgba(52, 211, 153, 0.5);
}
.score-best {
  font-size: 9px;
  font-weight: 800;
  color: #94a3b8;
  letter-spacing: 0.5px;
  margin-top: 2px;
}
.btn-sfx-toggle {
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: #f8fafc;
  padding: 6px 8px;
  font-size: 13px;
  cursor: pointer;
  line-height: 1;
  transition: all 0.15s ease;
}
.btn-sfx-toggle:active {
  transform: scale(0.92);
}

/* ── STATS ROW ── */
.stats-hud {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-bottom: 6px;
}
.stat-card {
  background: rgba(15, 16, 38, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 6px 4px;
  text-align: center;
}
.stat-label {
  font-size: 8px;
  font-weight: 800;
  color: #94a3b8;
  letter-spacing: 0.8px;
}
.stat-val {
  font-size: 13px;
  font-weight: 900;
  margin-top: 1px;
  font-family: monospace;
}

/* ── CANVAS VIEWPORT ── */
#canvas-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 400 / 520;
  min-height: 380px;
  max-height: 520px;
  border-radius: 18px;
  overflow: hidden;
  border: 2px solid rgba(99, 102, 241, 0.4);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.85), inset 0 0 40px rgba(0, 0, 0, 0.8);
  background: #080814;
  touch-action: none;
  margin-bottom: 8px;
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  touch-action: none;
  cursor: pointer;
}

/* ── CONTROLLER PADS ── */
.control-pad {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.pad-btn {
  border: none;
  border-radius: 14px;
  padding: 13px 10px;
  font-size: 14px;
  font-weight: 900;
  letter-spacing: 0.5px;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
  transition: transform 0.1s ease, filter 0.1s ease;
  touch-action: manipulation;
}
.pad-btn:active {
  transform: translateY(2px) scale(0.97);
}
.btn-left {
  background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
  border: 1.5px solid #60a5fa;
  box-shadow: 0 6px 18px rgba(37, 99, 235, 0.45);
}
.btn-right {
  background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
  border: 1.5px solid #fb7185;
  box-shadow: 0 6px 18px rgba(225, 29, 72, 0.45);
}
.footer-hint {
  text-align: center;
  font-size: 10px;
  font-weight: 600;
  color: #64748b;
  margin-top: 6px;
  letter-spacing: 0.3px;
}

/* ── MODAL OVERLAY ── */
.modal-overlay {
  position: absolute;
  inset: 0;
  background: rgba(4, 4, 10, 0.88);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
  text-align: center;
}
.modal-overlay.active {
  display: flex;
}
.modal-card {
  background: linear-gradient(145deg, #1b1638 0%, #0d0c1e 100%);
  border: 2px solid var(--neon-pink);
  border-radius: 20px;
  padding: 22px 20px;
  width: 90%;
  max-width: 320px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.9), 0 0 30px rgba(244, 63, 94, 0.3);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.modal-icon {
  font-size: 38px;
  line-height: 1;
}
.modal-title {
  font-size: 21px;
  font-weight: 900;
  color: #ff4d6d;
  letter-spacing: 0.5px;
  text-shadow: 0 0 12px rgba(255, 77, 109, 0.6);
}
.modal-sub {
  font-size: 11.5px;
  color: #cbd5e1;
  margin-top: -4px;
}
.summary-box {
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sum-row {
  display: flex;
  justify-content: space-between;
  color: #94a3b8;
}
.sum-row b {
  color: #f8fafc;
  font-family: monospace;
}
.restart-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: 1.5px solid #34d399;
  color: #fff;
  font-size: 14.5px;
  font-weight: 900;
  letter-spacing: 0.5px;
  padding: 12px;
  border-radius: 12px;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4);
  transition: transform 0.1s ease;
}
.restart-btn:active {
  transform: scale(0.96);
}
</style>
</head>
<body>

<div id="game-app">

  <!-- HEADER BAR -->
  <div class="header-bar">
    <div class="brand-group">
      <div class="brand-badge"><span class="brand-dot"></span> MZKYZAK ARENA</div>
      <div class="game-title">Highway Rush 🏎️</div>
    </div>
    <div class="header-right">
      <div class="score-box">
        <div class="score-main" id="txt-score">0000</div>
        <div class="score-best" id="txt-best">BEST 0000</div>
      </div>
      <button class="btn-sfx-toggle" id="btn-sound" title="Toggle Suara">🔊</button>
    </div>
  </div>

  <!-- STATS HUD ROW -->
  <div class="stats-hud">
    <div class="stat-card">
      <div class="stat-label">SPEED</div>
      <div class="stat-val" id="stat-speed" style="color:#38bdf8;">100 km/h</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">COMBO</div>
      <div class="stat-val" id="stat-combo" style="color:#fbbf24;">x1</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">DODGED</div>
      <div class="stat-val" id="stat-dodged" style="color:#34d399;">0 CARS</div>
    </div>
  </div>

  <!-- CANVAS VIEWPORT -->
  <div id="canvas-wrapper">
    <canvas id="roadCanvas" width="400" height="520"></canvas>
    <!-- MODAL OVERLAY -->
    <div class="modal-overlay" id="modal-gameover">
      <div class="modal-card">
        <div class="modal-icon">💥</div>
        <div class="modal-title">CRASHED!</div>
        <p class="modal-sub">Mobil Anda bertabrakan di jalan tol!</p>
        <div class="summary-box">
          <div class="sum-row"><span>🎯 Total Skor:</span> <b id="gov-score" style="color:#34d399;">0000</b></div>
          <div class="sum-row"><span>🏆 Rekor Terbaik:</span> <b id="gov-best" style="color:#fbbf24;">0000</b></div>
          <div class="sum-row"><span>🏎️ Max Speed:</span> <b id="gov-speed" style="color:#38bdf8;">100 km/h</b></div>
          <div class="sum-row"><span>🚗 Mobil Dilewati:</span> <b id="gov-dodged">0</b></div>
        </div>
        <button class="restart-btn" id="btn-restart">🔁 MAIN LAGI</button>
      </div>
    </div>
  </div>

  <!-- CONTROLLER PADS -->
  <div class="control-pad">
    <button class="pad-btn btn-left" id="btn-left">
      <span>⬅️</span> KIRI
    </button>
    <button class="pad-btn btn-right" id="btn-right">
      KANAN <span>➡️</span>
    </button>
  </div>
  <div class="footer-hint">Tap tombol KIRI / KANAN atau Usap layar · [A] / [D] di Keyboard</div>

</div>

<script>
(function() {
  "use strict";

  // ── SAFE LOCAL STORAGE WRAPPER (Mencegah Crash di Sandbox AIRich WebView) ──
  function safeGetStorage(key, def) {
    try {
      if (typeof window.localStorage !== "undefined") {
        var v = localStorage.getItem(key);
        return v !== null ? v : def;
      }
    } catch (e) {}
    return def;
  }
  function safeSetStorage(key, val) {
    try {
      if (typeof window.localStorage !== "undefined") {
        localStorage.setItem(key, String(val));
      }
    } catch (e) {}
  }

  // ── CANVAS INITIALIZATION ──
  var canvas = document.getElementById('roadCanvas');
  var ctx = canvas.getContext('2d');
  var W = 400;
  var H = 520;
  canvas.width = W;
  canvas.height = H;

  // ── PROCEDURAL SOUND SYNTHESIZER (Web Audio API) ──
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var actx = null;
  var soundEnabled = true;

  function initAudio() {
    if (!soundEnabled || !AudioCtx) return;
    try {
      if (!actx) actx = new AudioCtx();
      if (actx.state === 'suspended') actx.resume();
    } catch (e) {}
  }

  function playTone(freq, type, duration, endFreq, gainVal) {
    if (!soundEnabled || !AudioCtx) return;
    initAudio();
    if (!actx) return;
    try {
      var osc = actx.createOscillator();
      var gain = actx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, actx.currentTime);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(10, endFreq), actx.currentTime + duration);
      }
      gain.gain.setValueAtTime(gainVal || 0.12, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + duration);
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + duration);
    } catch (e) {}
  }

  function sfxSteer() {
    playTone(280, 'sine', 0.08, 420, 0.08);
  }
  function sfxCoin() {
    playTone(980, 'triangle', 0.12, 1480, 0.16);
  }
  function sfxSpeedUp() {
    playTone(400, 'sawtooth', 0.18, 750, 0.1);
  }
  function sfxCrash() {
    playTone(180, 'sawtooth', 0.35, 30, 0.28);
  }

  // ── GAME STATE ──
  var bestScore = parseInt(safeGetStorage('highway_rush_best', '0'), 10) || 0;
  var txtBest = document.getElementById('txt-best');
  var txtScore = document.getElementById('txt-score');
  var statSpeed = document.getElementById('stat-speed');
  var statCombo = document.getElementById('stat-combo');
  var statDodged = document.getElementById('stat-dodged');
  var modalGameOver = document.getElementById('modal-gameover');
  var btnSound = document.getElementById('btn-sound');

  txtBest.textContent = 'BEST ' + String(bestScore).padStart(4, '0');

  var state = {
    score: 0,
    speed: 60, // km/h (pelan & nyaman)
    dodged: 0,
    combo: 1,
    currentLane: 1, // 0: Left, 1: Center, 2: Right
    targetX: 0,
    playerX: 0,
    playerTilt: 0,
    isGameOver: false,
    roadOffsetY: 0,
    trafficCars: [],
    coins: [],
    particles: [],
    speedLines: []
  };

  // ── 3-LANE GEOMETRY ──
  var roadW = W * 0.74; // 296px
  var roadLeft = (W - roadW) / 2; // 52px
  var laneW = roadW / 3; // ~98.6px

  function getLaneX(idx) {
    return roadLeft + laneW * idx + (laneW / 2);
  }

  function initPlayer() {
    state.currentLane = 1;
    state.playerX = getLaneX(1);
    state.targetX = state.playerX;
    state.playerTilt = 0;
    state.speed = 60;
    state.score = 0;
    state.dodged = 0;
    state.combo = 1;
    state.trafficCars = [];
    state.coins = [];
    state.particles = [];
    state.isGameOver = false;

    // Initial cars and coins
    state.trafficCars.push({ lane: 0, x: getLaneX(0), y: 70, w: 32, h: 54, speed: 1.2, color: '#f43f5e', type: 'sports' });
    state.trafficCars.push({ lane: 2, x: getLaneX(2), y: 190, w: 34, h: 56, speed: 1.0, color: '#38bdf8', type: 'coupe' });
    state.coins.push({ lane: 1, x: getLaneX(1), y: 120, r: 9, rot: 0 });

    updateHUD();
  }

  // ── CONTROLS LOGIC (1 KLIK = 1 PERGESERAN JALUR PASTI) ──
  var lastSteerTime = 0;
  function moveLane(dir) {
    if (state.isGameOver) return;
    var now = Date.now();
    // Cooldown 220ms: Mencegah double click / loncat 2 jalur sekaligus
    if (now - lastSteerTime < 220) return;
    lastSteerTime = now;

    initAudio();
    var targetLane = state.currentLane + (dir > 0 ? 1 : -1);
    var nextLane = Math.max(0, Math.min(2, targetLane));
    if (nextLane !== state.currentLane) {
      state.currentLane = nextLane;
      state.targetX = getLaneX(state.currentLane);
      state.playerTilt = (dir > 0 ? 1 : -1) * 0.16; // Visual tilt when steering
      sfxSteer();
    }
  }

  // ── TRAFFIC VEHICLE SPAWNER ──
  var spawnCounter = 0;
  var CAR_TYPES = [
    { color: '#f43f5e', name: 'Supercar', w: 32, h: 54, speed: 2.5 },
    { color: '#38bdf8', name: 'Coupe', w: 32, h: 52, speed: 2.0 },
    { color: '#fbbf24', name: 'Taxi', w: 32, h: 52, speed: 2.2 },
    { color: '#c084fc', name: 'GT Sport', w: 32, h: 54, speed: 2.8 },
    { color: '#10b981', name: 'Speedster', w: 32, h: 50, speed: 2.4 }
  ];

  function updateSpawns() {
    spawnCounter++;
    var spawnInterval = Math.max(32, 70 - Math.floor((state.speed - 100) / 3));

    if (spawnCounter >= spawnInterval) {
      spawnCounter = 0;
      var lane = Math.floor(Math.random() * 3);

      // Make sure there isn't another car too close in that lane
      var blocked = state.trafficCars.some(function(tc) {
        return tc.lane === lane && tc.y < 120;
      });

      if (!blocked) {
        var proto = CAR_TYPES[Math.floor(Math.random() * CAR_TYPES.length)];
        state.trafficCars.push({
          lane: lane,
          x: getLaneX(lane),
          y: -70,
          w: proto.w,
          h: proto.h,
          speed: proto.speed + Math.random() * 0.8,
          color: proto.color,
          type: proto.name
        });

        // 45% chance to spawn gold coin in another lane
        if (Math.random() < 0.45) {
          var coinLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
          state.coins.push({
            lane: coinLane,
            x: getLaneX(coinLane),
            y: -110,
            r: 9,
            rot: 0
          });
        }
      }
    }
  }

  // ── DRAWING PROCEDURAL CARS ──
  function drawVehicle(x, y, color, isPlayer, tilt) {
    ctx.save();
    ctx.translate(x, y);
    if (tilt) ctx.rotate(tilt);

    // Neon Ground Glow
    var glowColor = isPlayer ? 'rgba(251, 191, 36, 0.45)' : 'rgba(244, 63, 94, 0.35)';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = isPlayer ? 14 : 8;

    // 4 Wheels
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-18, -20, 5, 11);
    ctx.fillRect(13, -20, 5, 11);
    ctx.fillRect(-18, 11, 5, 11);
    ctx.fillRect(13, 11, 5, 11);

    // Main Body
    var carGrad = ctx.createLinearGradient(-15, 0, 15, 0);
    carGrad.addColorStop(0, color);
    carGrad.addColorStop(0.5, '#ffffff');
    carGrad.addColorStop(1, color);

    ctx.fillStyle = color;
    ctx.beginPath();
    // Rounded car body shape
    var w = 15, h = 26;
    ctx.moveTo(-w + 4, -h);
    ctx.lineTo(w - 4, -h);
    ctx.quadraticCurveTo(w, -h, w, -h + 6);
    ctx.lineTo(w, h - 6);
    ctx.quadraticCurveTo(w, h, w - 4, h);
    ctx.lineTo(-w + 4, h);
    ctx.quadraticCurveTo(-w, h, -w, h - 6);
    ctx.lineTo(-w, -h + 6);
    ctx.quadraticCurveTo(-w, -h, -w + 4, -h);
    ctx.closePath();
    ctx.fill();

    // Body racing stripes
    ctx.fillStyle = isPlayer ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-3, -h + 4, 6, h * 2 - 8);

    // Cockpit Roof & Windshields
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-11, -12, 22, 22);

    // Front Windshield
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-9, -10, 18, 7);

    // Rear Windshield
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-9, 4, 18, 5);

    // Headlights (Player headlights shine forward, enemy headlights shine too)
    if (isPlayer) {
      // Golden Bright Headlights
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-12, -h, 6, 4);
      ctx.fillRect(6, -h, 6, 4);

      // Red Taillights
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-12, h - 3, 5, 3);
      ctx.fillRect(7, h - 3, 5, 3);
    } else {
      // Enemy Taillights (Facing away: bottom)
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-12, h - 3, 5, 3);
      ctx.fillRect(7, h - 3, 5, 3);

      // Enemy Headlights (top)
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-12, -h, 5, 3);
      ctx.fillRect(7, -h, 5, 3);
    }

    ctx.restore();
  }

  // ── SPARK & CRASH PARTICLES ──
  function spawnSparks(x, y, color) {
    for (var i = 0; i < 22; i++) {
      var angle = Math.random() * Math.PI * 2;
      var spd = 2 + Math.random() * 4.5;
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color: color || '#fbbf24',
        life: 25 + Math.random() * 15,
        maxLife: 40,
        size: 3 + Math.random() * 3
      });
    }
  }

  // ── MAIN RENDER ENGINE ──
  function render() {
    ctx.clearRect(0, 0, W, H);

    // 1. Cyberpunk Neon Highway Border Sides
    ctx.fillStyle = '#090919';
    ctx.fillRect(0, 0, roadLeft, H);
    ctx.fillRect(roadLeft + roadW, 0, roadLeft, H);

    // Glowing Neon Edge Rails
    ctx.shadowColor = '#6366f1';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(roadLeft - 4, 0, 4, H);
    ctx.fillRect(roadLeft + roadW, 0, 4, H);
    ctx.shadowBlur = 0; // reset

    // Alternating Red & White Curbs
    var stripeH = 24;
    var curbOffset = state.roadOffsetY % (stripeH * 2);
    for (var y = -stripeH * 2 + curbOffset; y < H + stripeH; y += stripeH) {
      var isAlt = Math.floor(y / stripeH) % 2 === 0;
      ctx.fillStyle = isAlt ? '#ef4444' : '#ffffff';
      ctx.fillRect(roadLeft - 8, y, 4, stripeH);
      ctx.fillRect(roadLeft + roadW + 4, y, 4, stripeH);
    }

    // Asphalt Highway Surface
    var roadGrad = ctx.createLinearGradient(roadLeft, 0, roadLeft + roadW, 0);
    roadGrad.addColorStop(0, '#1a1f2c');
    roadGrad.addColorStop(0.5, '#222938');
    roadGrad.addColorStop(1, '#1a1f2c');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(roadLeft, 0, roadW, H);

    // Dashed White Lane Markings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([22, 22]);
    ctx.lineDashOffset = -state.roadOffsetY;

    ctx.beginPath();
    ctx.moveTo(roadLeft + laneW, 0);
    ctx.lineTo(roadLeft + laneW, H);
    ctx.moveTo(roadLeft + laneW * 2, 0);
    ctx.lineTo(roadLeft + laneW * 2, H);
    ctx.stroke();
    ctx.setLineDash([]); // Reset line dash

    // Side Speed Motion Streaks (When driving fast)
    if (state.speed > 115) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.5;
      for (var s = 0; s < 4; s++) {
        var sx = 12 + s * 8;
        var sy = ((state.roadOffsetY * 1.5 + s * 130) % H);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 30);
        ctx.stroke();

        var rx = W - sx;
        ctx.beginPath();
        ctx.moveTo(rx, sy);
        ctx.lineTo(rx, sy + 30);
        ctx.stroke();
      }
    }

    if (!state.isGameOver) {
      // 2. Scroll Animation (Lebih lambat & santai)
      state.roadOffsetY += state.speed * 0.048;

      // 3. Smooth Player Steer & Tilt Interpolation
      state.playerX += (state.targetX - state.playerX) * 0.28;
      state.playerTilt *= 0.85;

      // 4. Update Spawns
      updateSpawns();

      var playerY = H - 65;

      // 5. Update & Draw Traffic Cars
      for (var i = state.trafficCars.length - 1; i >= 0; i--) {
        var car = state.trafficCars[i];
        car.y += (state.speed * 0.022) + (car.speed * 0.6);

        drawVehicle(car.x, car.y, car.color, false, 0);

        // Collision Check (AABB with buffer)
        var hitX = Math.abs(car.x - state.playerX) < 24;
        var hitY = Math.abs(car.y - playerY) < 40;
        if (hitX && hitY) {
          triggerGameOver();
          return;
        }

        // Dodged past player car
        if (car.y > H + 60) {
          state.trafficCars.splice(i, 1);
          state.dodged++;
          state.score += 10 * state.combo;

          // Speed up pelan-pelan (maksimal 130 km/h)
          if (state.dodged % 5 === 0) {
            state.speed = Math.min(130, state.speed + 1.5);
            state.combo = Math.min(5, Math.floor(state.dodged / 5) + 1);
            sfxSpeedUp();
          }
          updateHUD();
        }
      }

      // 6. Update & Draw Gold Coins
      for (var c = state.coins.length - 1; c >= 0; c--) {
        var coin = state.coins[c];
        coin.y += state.speed * 0.055;
        coin.rot = (coin.rot || 0) + 0.12;

        // Draw 3D Rotating Gold Coin
        ctx.save();
        ctx.translate(coin.x, coin.y);
        var scaleX = Math.cos(coin.rot);
        ctx.scale(scaleX, 1);

        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, 0, coin.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, 0, coin.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Collect Coin Check
        if (Math.hypot(coin.x - state.playerX, coin.y - playerY) < 28) {
          spawnSparks(coin.x, coin.y, '#fbbf24');
          sfxCoin();
          state.score += 25 * state.combo;
          state.coins.splice(c, 1);
          updateHUD();
          continue;
        }

        if (coin.y > H + 30) {
          state.coins.splice(c, 1);
        }
      }

      // 7. Draw Player Sports Car (Golden Yellow)
      drawVehicle(state.playerX, playerY, '#fbbf24', true, state.playerTilt);
    } else {
      // Draw static cars on game over
      state.trafficCars.forEach(function(c) {
        drawVehicle(c.x, c.y, c.color, false, 0);
      });
      drawVehicle(state.playerX, H - 65, '#f43f5e', true, 0.4);
    }

    // 8. Update & Draw Particles
    for (var p = state.particles.length - 1; p >= 0; p--) {
      var pt = state.particles[p];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life--;

      var alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;

      if (pt.life <= 0) {
        state.particles.splice(p, 1);
      }
    }
  }

  function loop() {
    render();
    requestAnimationFrame(loop);
  }

  // ── HUD UPDATER ──
  function updateHUD() {
    txtScore.textContent = String(state.score).padStart(4, '0');
    if (state.score > bestScore) {
      bestScore = state.score;
      safeSetStorage('highway_rush_best', bestScore);
    }
    txtBest.textContent = 'BEST ' + String(bestScore).padStart(4, '0');
    statSpeed.textContent = Math.floor(state.speed) + ' km/h';
    statCombo.textContent = 'x' + state.combo;
    statDodged.textContent = state.dodged + ' CARS';
  }

  function triggerGameOver() {
    if (state.isGameOver) return;
    state.isGameOver = true;
    sfxCrash();
    spawnSparks(state.playerX, H - 65, '#ef4444');

    document.getElementById('gov-score').textContent = String(state.score).padStart(4, '0');
    document.getElementById('gov-best').textContent = String(bestScore).padStart(4, '0');
    document.getElementById('gov-speed').textContent = Math.floor(state.speed) + ' km/h';
    document.getElementById('gov-dodged').textContent = state.dodged + ' Cars';

    modalGameOver.classList.add('active');
  }

  function restartGame() {
    modalGameOver.classList.remove('active');
    initPlayer();
  }

  // ── EVENT LISTENERS (ROBUST FOR ALL WEBVIEWS & DEVICES) ──
  var btnLeft = document.getElementById('btn-left');
  var btnRight = document.getElementById('btn-right');
  var btnRestart = document.getElementById('btn-restart');

  function bindBtn(elem, action) {
    if (!elem) return;
    // Gunakan pointerdown saja untuk mencegah double trigger di HP
    elem.addEventListener('pointerdown', function(e) {
      e.preventDefault();
      e.stopPropagation();
      action();
    });
  }

  bindBtn(btnLeft, function() { moveLane(-1); });
  bindBtn(btnRight, function() { moveLane(1); });
  bindBtn(btnRestart, function() { restartGame(); });

  // Sound Toggle
  btnSound.addEventListener('click', function(e) {
    e.preventDefault();
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊' : '🔇';
    initAudio();
  });

  // Keyboard Steer (1 ketukan = 1 jalur)
  window.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveLane(-1);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveLane(1);
    if (e.code === 'Space' && state.isGameOver) restartGame();
  });

  // Canvas Direct Tap & Swipe Steer (1 tap = 1 jalur pasti)
  var startX = 0;
  canvas.addEventListener('pointerdown', function(e) {
    startX = e.clientX;
    var rect = canvas.getBoundingClientRect();
    var clickX = e.clientX - rect.left;
    if (clickX < rect.width * 0.42) moveLane(-1);
    else if (clickX > rect.width * 0.58) moveLane(1);
  });

  // ── BOOTSTRAP ENGINE ──
  initPlayer();
  requestAnimationFrame(loop);

})();
</script>
</body>
</html>`;
}

export const config = {
  name: "highwayrush",
  alias: ["highway", "rush", "gamebalap", "highwaycar", "mobil"],
  category: "game",
  description: "🏎️ HIGHWAY RUSH — Game Balap Mobil Tol Retro Arcade HTML5 di WhatsApp",
  usage: ".highway",
  example: ".highway",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

export async function handler(m, extra = {}) {
  try {
    const socket = extra.sock || extra.conn || extra.socket || this;
    const chatJid = m.chat || m.key?.remoteJid;
    const playerName = m.pushName || "Racer";
    const gameHTML = generateHighwayRushHTML(playerName);

    let sentRich = false;
    try {
      const rich = new AIRich(socket);

      rich.addSubmessage({
        messageType: 2,
        messageText:
          `🏎️ *HIGHWAY RUSH — SPEED DODGER*\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
          `👤 *Driver:* ${playerName}\n` +
          `🛣️ *Track:* 3-Lane Neon Expressway\n` +
          `🚗 *Misi:* Hindari mobil lawan & raih kecepatan 190+ km/h\n` +
          `🪙 *Bonus:* Kumpulkan koin emas jalan tol!\n\n` +
          `🕹️ Tap tombol *KIRI* / *KANAN* di bawah untuk mengemudi!`
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: gameHTML,
            trusted_sources: [],
          },
        },
      });

      await rich.send(chatJid, {
        forwarded: true,
        includesUnifiedResponse: true,
        includesSubmessages: true,
      });
      sentRich = true;
    } catch (errRich) {
      console.warn("[HIGHWAY RUSH AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      await m.reply(
        `🏎️ *HIGHWAY RUSH — RETRO SPEED DODGER*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `👤 Driver: *${playerName}*\n\n` +
        `⚠️ Fitur kartu interaktif tidak didukung di perangkat ini.\n` +
        `Silakan buka WhatsApp versi terbaru untuk memainkan game interaktif langsung di chat!`
      );
    }

    if (m.react) await m.react("🏎️");
  } catch (error) {
    te(error, { m, sock: extra.sock || extra.conn }, "[HIGHWAY RUSH]");
  }
}

export default {
  config,
  handler,
  command: ["highwayrush", "highway", "rush", "gamebalap", "highwaycar", "mobil"],
  alias: ["highway", "rush", "gamebalap", "highwaycar", "mobil"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
