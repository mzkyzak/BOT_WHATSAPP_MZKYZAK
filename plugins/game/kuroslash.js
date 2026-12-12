
import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

function generateKuroSlashHTML(playerName) {
  const safeName = String(playerName || "Samurai").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,maximum-scale=1">
<meta name="referrer" content="no-referrer">
<title>⚔️ KURO SLASH</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}

body{
  background:#090714;
  font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
  color:#fff;
  overflow-x:hidden;
  min-height:100vh;
  padding:4px;
  display:flex;
  justify-content:center;
  align-items:flex-start;
}

#game-app{
  width:100%;
  max-width:380px;
  margin:0 auto;
  display:flex;
  flex-direction:column;
  position:relative;
  background:#0c0a18;
  border-radius:18px;
  border:1.5px solid #2d1825;
  overflow:hidden;
  box-shadow:0 10px 30px rgba(0,0,0,0.95);
}

/* TOP HEADER */
.header-bar{
  padding:10px 14px 8px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  background:#0c0a18;
  border-bottom:1px solid rgba(255,255,255,0.06);
}

.brand-col{
  display:flex;
  flex-direction:column;
}
.game-brand{
  font-size:18px;
  font-weight:900;
  color:#f8fafc;
  letter-spacing:0.8px;
  line-height:1.1;
}
.game-sub{
  font-size:7.5px;
  font-weight:800;
  color:#94a3b8;
  letter-spacing:1.2px;
  margin-top:2px;
}

.score-box{
  display:flex;
  align-items:center;
  gap:6px;
}
.sc-col{
  background:#141126;
  border:1px solid #2d244a;
  border-radius:8px;
  padding:4px 8px;
  display:flex;
  flex-direction:column;
  align-items:flex-end;
  min-width:56px;
}
.score-lbl{
  font-size:7px;
  font-weight:800;
  color:#94a3b8;
  letter-spacing:0.5px;
}
.score-val{
  font-size:15px;
  font-weight:900;
  color:#f8fafc;
  font-family:monospace;
  line-height:1.1;
}
.sound-btn{
  background:#141126;
  border:1px solid #2d244a;
  border-radius:8px;
  padding:5px 6px;
  font-size:12px;
  cursor:pointer;
  color:#fff;
}

/* CANVAS VIEWPORT WRAPPER */
#canvas-wrapper{
  position:relative;
  width:100%;
  height:330px;
  background:#09050b;
  overflow:hidden;
  cursor:crosshair;
  touch-action:none;
}

canvas{
  display:block;
  width:100%;
  height:100%;
}

/* TOP OVERLAYS (BOSS HP & HIT BADGE) */
.hud-top-overlay{
  position:absolute;
  top:8px;
  left:12px;
  right:12px;
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  pointer-events:none;
  z-index:15;
}

.boss-bar-wrap{
  width:140px;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.hp-track{
  width:100%;
  height:7px;
  background:#261019;
  border-radius:3px;
  overflow:hidden;
  border:1px solid #dc2626;
}
.hp-fill{
  height:100%;
  width:100%;
  background:linear-gradient(90deg,#ef4444,#dc2626);
  transition:width 0.15s;
}
.hp-info{
  font-size:7.5px;
  font-weight:800;
  color:#fca5a5;
  text-align:center;
}

.parry-aura-badge{
  display:flex;
  flex-direction:column;
  align-items:flex-end;
}
.parry-lbl{
  font-size:7px;
  font-weight:800;
  color:#94a3b8;
  letter-spacing:0.5px;
}
.hit-combo-badge{
  font-size:13px;
  font-weight:900;
  color:#fff;
  text-shadow:0 0 8px rgba(255,255,255,0.6);
  letter-spacing:0.5px;
}

.speed-alert{
  position:absolute;
  top:24%;
  left:50%;
  transform:translate(-50%,-50%);
  font-size:15px;
  font-weight:900;
  color:#0f172a;
  letter-spacing:2px;
  pointer-events:none;
  display:none;
  z-index:30;
  background:#ffffff;
  padding:3px 12px;
  border-radius:6px;
  box-shadow:0 0 15px rgba(255,255,255,0.8);
}

.map-alert{
  position:absolute;
  top:38%;
  left:50%;
  transform:translate(-50%,-50%);
  font-size:13px;
  font-weight:900;
  color:#fff;
  letter-spacing:1px;
  pointer-events:none;
  display:none;
  z-index:35;
  background:rgba(15,23,42,0.92);
  border:1.5px solid #facc15;
  padding:6px 14px;
  border-radius:10px;
  box-shadow:0 0 20px rgba(250,204,21,0.6);
  white-space:nowrap;
  text-align:center;
}

.track-telemetry{
  position:absolute;
  right:12px;
  bottom:10px;
  font-size:8px;
  font-weight:800;
  color:rgba(255,255,255,0.7);
  letter-spacing:0.5px;
  font-family:monospace;
  pointer-events:none;
  z-index:15;
}

.lives-telemetry{
  position:absolute;
  left:12px;
  bottom:10px;
  font-size:11px;
  pointer-events:none;
  z-index:15;
  letter-spacing:1px;
}

/* CONTROLLER SECTION */
.control-pad{
  padding:10px 14px;
  background:linear-gradient(180deg,#0c0a18,#160b13);
  display:flex;
  flex-direction:column;
  gap:8px;
  border-top:1px solid rgba(255,255,255,0.06);
  pointer-events:auto;
}

.btn-row-main{
  display:grid;
  grid-template-columns:1fr 1.8fr 1fr;
  gap:10px;
}

.pad-btn{
  border:none;
  border-radius:12px;
  padding:12px 6px;
  font-size:14px;
  font-weight:900;
  cursor:pointer;
  transition:transform 0.08s;
  box-shadow:0 4px 12px rgba(0,0,0,0.5);
  touch-action:manipulation;
  pointer-events:auto;
  display:flex;
  align-items:center;
  justify-content:center;
}
.pad-btn:active{
  transform:scale(0.93);
}

.btn-dir{
  background:linear-gradient(145deg,#181e2e,#0f1523);
  border:1px solid #2d3748;
  color:#f8fafc;
  font-size:16px;
}
.btn-dir:active{
  background:#2d3748;
}

.btn-tebas{
  background:linear-gradient(135deg,#b91c1c,#991b1b,#7f1d1d);
  border:1.5px solid #ef4444;
  color:#fff;
  letter-spacing:1px;
  font-size:14px;
  box-shadow:0 0 16px rgba(239,68,68,0.45);
}
.btn-tebas:active{
  background:#ef4444;
  box-shadow:0 0 25px #ef4444;
}

.btn-ulti{
  width:100%;
  border:1px solid #0284c7;
  border-radius:12px;
  padding:10px;
  font-size:12px;
  font-weight:900;
  color:#fff;
  background:linear-gradient(135deg,#0c1d33,#081526);
  box-shadow:0 0 12px rgba(2,132,199,0.25);
  cursor:pointer;
  touch-action:manipulation;
  pointer-events:auto;
  transition:transform 0.08s;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:4px;
}
.btn-ulti:active{
  transform:scale(0.95);
}
.btn-ulti.ready{
  background:linear-gradient(135deg,#0284c7,#0369a1);
  border-color:#38bdf8;
  box-shadow:0 0 18px rgba(56,189,248,0.6);
  animation:ultiPulse 1.2s infinite alternate;
}
@keyframes ultiPulse{
  from{transform:scale(1)}
  to{transform:scale(1.02)}
}

/* FOOTER RULES & WATERMARK */
.footer-rules{
  padding:4px 10px;
  font-size:8px;
  color:#64748b;
  text-align:center;
  font-weight:700;
  line-height:1.3;
}

.footer-watermark{
  padding:4px 10px 8px;
  font-size:8.5px;
  font-weight:900;
  color:#f59e0b;
  text-align:center;
  letter-spacing:1px;
}

/* GAME OVER MODAL */
.modal-overlay{
  position:absolute;
  inset:0;
  background:rgba(8,4,12,0.95);
  z-index:50;
  display:none;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:16px;
  text-align:center;
  pointer-events:auto;
}
.modal-overlay.active{
  display:flex;
}

.modal-card{
  width:90%;
  max-width:300px;
  background:#140a12;
  border:2px solid #ef4444;
  border-radius:16px;
  padding:18px 14px;
  box-shadow:0 0 30px rgba(239,68,68,0.35);
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:10px;
}

.game-over-title{
  font-size:18px;
  font-weight:900;
  color:#ef4444;
  letter-spacing:1px;
}

.summary-box{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:6px;
  width:100%;
  margin:4px 0;
}
.sum-row{
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.1);
  padding:5px;
  border-radius:6px;
  font-size:9.5px;
  color:#94a3b8;
  display:flex;
  flex-direction:column;
  align-items:center;
}
.sum-row b{
  font-size:13px;
  color:#fff;
  font-family:monospace;
}

.restart-btn{
  width:100%;
  padding:11px;
  border-radius:10px;
  border:none;
  background:linear-gradient(135deg,#ef4444,#dc2626);
  color:#fff;
  font-size:13px;
  font-weight:900;
  letter-spacing:1px;
  cursor:pointer;
  box-shadow:0 0 16px rgba(239,68,68,0.5);
  transition:transform 0.1s;
  pointer-events:auto;
  touch-action:manipulation;
}
.restart-btn:active{
  transform:scale(0.95);
}
</style>
</head>
<body>

<div id="game-app">
  <!-- TOP HEADER -->
  <div class="header-bar">
    <div class="brand-col">
      <div class="game-brand">⚔️ KURO SLASH</div>
      <div class="game-sub" id="txt-map-sub">⚡ MAP 1: JALAN TOL CYBER</div>
    </div>
    <div class="score-box">
      <div class="sc-col">
        <span class="score-lbl">SCORE</span>
        <span class="score-val" id="txt-score">0000</span>
      </div>
      <div class="sc-col">
        <span class="score-lbl">BEST</span>
        <span class="score-val" id="txt-best">0</span>
      </div>
      <button class="sound-btn" onclick="toggleAudio()">🔊</button>
      <button class="sound-btn" onclick="openStartScreen()">🏠</button>
    </div>
  </div>

  <!-- 3D CANVAS VIEWPORT -->
  <div id="canvas-wrapper" onclick="canvasTouchAction(event)">
    <canvas id="slashCanvas"></canvas>
    
    <!-- TOP HUD OVERLAYS -->
    <div class="hud-top-overlay">
      <div class="boss-bar-wrap" id="bossBarWrap">
        <div class="hp-track"><div class="hp-fill" id="bar-boss-hp"></div></div>
        <div class="hp-info" id="txt-boss-val">100 / 100</div>
      </div>
      <div class="parry-aura-badge">
        <span class="parry-lbl">PARRY AURA</span>
        <span class="hit-combo-badge" id="txt-hit-badge">0 HIT</span>
      </div>
    </div>

    <div class="speed-alert" id="txt-speed-alert">LEBIH CEPAT</div>
    <div class="map-alert" id="txt-map-alert">📍 MAP BARU: LEMBAH BATUAN!</div>
    <div class="lives-telemetry" id="livesDisplay">❤️❤️❤️❤️❤️</div>
    <div class="track-telemetry" id="txt-telemetry">MAP 1 • KILLS 0 • SPD 1.35</div>
  </div>

  <!-- CONTROLLER SECTION -->
  <div class="control-pad">
    <div class="btn-row-main">
      <button class="pad-btn btn-dir" onclick="moveLane(-1)">◀</button>
      <button class="pad-btn btn-tebas" onclick="doTebas()">⚔ TEBAS</button>
      <button class="pad-btn btn-dir" onclick="moveLane(1)">▶</button>
    </div>
    <button class="btn-ulti" id="btnUlti" onclick="useUlti()">🌊 ULTI — <span id="txt-ulti-val">50%</span></button>
  </div>

  <!-- FOOTER RULES & WATERMARK -->
  <div class="footer-rules">
    ⚔️ TEBAS musuh saat dekat • Ganti MAP otomatis seiring jarak & kill • PARRY peluru merah • Tangkis BOM 💣
  </div>
  <div class="footer-watermark">
    ENGINEERED BY MZKYZAK ⚡
  </div>

  <!-- START MENU MODAL (OPTIONAL VIA HOME BUTTON) -->
  <div class="modal-overlay" id="modal-start">
    <div class="modal-card" style="border-color:#ef4444;">
      <div style="font-size:38px;">⚔️</div>
      <div class="game-over-title" style="color:#f8fafc;">KURO <span style="color:#ef4444;">SLASH</span></div>
      <div style="background:rgba(255,255,255,0.06);padding:4px 12px;border-radius:12px;font-size:11px;font-weight:800;color:#cbd5e1;">👤 SAMURAI: ${safeName}</div>
      <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:8px 10px;font-size:9.5px;color:#94a3b8;line-height:1.4;text-align:left;width:100%;">
        <p>⚔️ <b>Tebas Musuh:</b> Gunakan tombol merah saat musuh mendekat.</p>
        <p>🛡️ <b>Parry Peluru:</b> Tebas peluru merah untuk bonus energi.</p>
        <p>🌊 <b>Ultimate Shockwave:</b> Sapu bersih semua musuh saat 100%.</p>
      </div>
      <button class="restart-btn" onclick="startGameFromMenu()">▶ MULAI BERTARUNG</button>
    </div>
  </div>

  <!-- GAME OVER MODAL -->
  <div class="modal-overlay" id="modal-gameover">
    <div class="modal-card">
      <div style="font-size:32px">💀</div>
      <div class="game-over-title">GUGUR DI MEDAN TEBAS</div>
      <p style="font-size:10.5px;color:#94a3b8;">Samurai Anda telah kehabisan nyawa!</p>
      
      <div class="summary-box">
        <div class="sum-row"><span>🎯 Total Skor</span> <b id="gov-score">0000</b></div>
        <div class="sum-row"><span>🏆 Best Skor</span> <b id="gov-best">0</b></div>
        <div class="sum-row"><span>⚔️ Musuh Ditebas</span> <b id="gov-kills">0 KILL</b></div>
        <div class="sum-row"><span>📍 Map Terjauh</span> <b id="gov-map">Jalan Tol Cyber</b></div>
        <div class="sum-row"><span>🛡️ Parry Counter</span> <b id="gov-parry">0</b></div>
      </div>

      <button class="restart-btn" onclick="restartGame()">🔁 MAIN LAGI</button>
    </div>
  </div>
</div>

<script>
/* =========================================================
   KURO SLASH ⚔️ - MULTI-BIOME 3D PERSPECTIVE ENGINE
   ========================================================= */
const canvas = document.getElementById('slashCanvas');
const ctx = canvas.getContext('2d');

const W = 360;
const H = 330;
canvas.width = W;
canvas.height = H;

// Polyfill roundRect for older Android WebViews
if (!ctx.roundRect) {
  ctx.roundRect = function(x, y, w, h, r) {
    var radius = typeof r === 'number' ? r : 4;
    this.beginPath();
    this.moveTo(x + radius, y);
    this.lineTo(x + w - radius, y);
    this.quadraticCurveTo(x + w, y, x + w, y + radius);
    this.lineTo(x + w, y + h - radius);
    this.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    this.lineTo(x + radius, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - radius);
    this.lineTo(x, y + radius);
    this.quadraticCurveTo(x, y, x + radius, y);
    this.closePath();
    return this;
  };
}

// Polyfill ellipse for older Android WebViews
if (!ctx.ellipse) {
  ctx.ellipse = function(cx, cy, rx, ry, rot, sa, ea) {
    this.save();
    this.translate(cx, cy);
    this.rotate(rot);
    this.scale(rx, ry);
    this.arc(0, 0, 1, sa, ea);
    this.restore();
  };
}

/* DYNAMIC BIOMES / MAP PROFILES */
const BIOMES = [
  {
    id: 'cyber',
    name: 'Jalan Tol Cyber',
    sub: '⚡ MAP 1: JALAN TOL CYBER',
    moonColor: '#f1f5f9',
    moonBorder: '#e2e8f0',
    roadColor: '#1e101a',
    railColor: '#ef4444',
    dividerColor: 'rgba(239,68,68,0.25)',
    dashColor: 'rgba(255,255,255,0.4)',
    sideBlockColor: '#0f0a12',
    sideBlockBorder: '#ef4444',
    bg: '#0a0812',
    reqKills: 0
  },
  {
    id: 'rock',
    name: 'Lembah Batuan',
    sub: '🪨 MAP 2: LEMBAH BATUAN',
    moonColor: '#fde047',
    moonBorder: '#f59e0b',
    roadColor: '#28201a',
    railColor: '#f97316',
    dividerColor: 'rgba(249,115,22,0.3)',
    dashColor: 'rgba(253,224,71,0.5)',
    sideBlockColor: '#382e2b',
    sideBlockBorder: '#f97316',
    bg: '#140c08',
    reqKills: 8
  },
  {
    id: 'highway',
    name: 'Tol Metropolis',
    sub: '🏎️ MAP 3: TOL METROPOLIS',
    moonColor: '#38bdf8',
    moonBorder: '#0284c7',
    roadColor: '#0f172a',
    railColor: '#06b6d4',
    dividerColor: 'rgba(6,182,212,0.3)',
    dashColor: 'rgba(56,189,248,0.6)',
    sideBlockColor: '#1e293b',
    sideBlockBorder: '#06b6d4',
    bg: '#050c18',
    reqKills: 20
  },
  {
    id: 'sakura',
    name: 'Kuil Sakura Bulan',
    sub: '🌸 MAP 4: KUIL SAKURA',
    moonColor: '#f472b6',
    moonBorder: '#db2777',
    roadColor: '#2e1065',
    railColor: '#c084fc',
    dividerColor: 'rgba(192,132,252,0.3)',
    dashColor: 'rgba(244,114,182,0.6)',
    sideBlockColor: '#3b0764',
    sideBlockBorder: '#c084fc',
    bg: '#130526',
    reqKills: 36
  }
];

/* PROCEDURAL SOUND SYNTHESIZER (WEB AUDIO API) */
let audioCtx = null;
let soundEnabled = true;

function toggleAudio() {
  soundEnabled = !soundEnabled;
}

function getAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function(){});
    }
  } catch(e) {}
  return audioCtx;
}

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const ac = getAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;

    if (type === 'slash') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(650, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.12);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.12);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.12);
    } else if (type === 'parry') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, t);
      osc.frequency.setValueAtTime(950, t + 0.04);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.22);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.22);
    } else if (type === 'hit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(280, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.08);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.08);
    } else if (type === 'ulti') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.linearRampToValueAtTime(700, t + 0.25);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.35);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.35);
    } else if (type === 'hurt') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, t);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.2);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.2);
    }
  } catch(e) {}
}

/* SAFE STORAGE (PROTECTED AGAINST IFRAME SECURITY EXCEPTIONS) */
function safeGetStorage(k, def) {
  try {
    if (typeof localStorage !== 'undefined') {
      const v = localStorage.getItem(k);
      return v !== null ? v : def;
    }
  } catch(e) {}
  return def;
}

function safeSetStorage(k, val) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(k, String(val));
    }
  } catch(e) {}
}

/* GAME STATE */
let bestScore = parseInt(safeGetStorage('kuro_slash_best', '0'), 10);
const bestEl = document.getElementById('txt-best');
if (bestEl) bestEl.innerText = bestScore;

const state = {
  score: 0,
  hits: 0,
  kills: 0,
  parries: 0,
  lives: 5,
  maxLives: 5,
  ultiPercent: 50,
  lane: 1,
  curX: 0,
  isGameOver: false,
  isSlashing: false,
  slashTimer: 0,
  invulnTimer: 0,
  runCycle: 0,
  currentBiomeIdx: 0,
  trackSpeed: 0.55,
  trackOffset: 0,
  enemies: [],
  effects: [],
  floatTexts: [],
  waves: [],
  boss: {
    active: false,
    hp: 100,
    maxHp: 100,
    lane: 1
  }
};

function initPlayer() {
  state.score = 0;
  state.hits = 0;
  state.kills = 0;
  state.parries = 0;
  state.lives = 5;
  state.ultiPercent = 50;
  state.lane = 1;
  state.curX = getTrackX(1, H - 45);
  state.isGameOver = false;
  state.isSlashing = false;
  state.slashTimer = 0;
  state.invulnTimer = 0;
  state.runCycle = 0;
  state.currentBiomeIdx = 0;
  state.trackSpeed = 1.35;
  state.enemies = [];
  state.effects = [];
  state.floatTexts = [];
  state.waves = [];
  state.boss.active = false;
  state.boss.hp = 100;

  // Moderate brisk starting enemies
  state.enemies.push({ lane: 1, y: -30, type: 'oni' });
  state.enemies.push({ lane: 0, y: -160, type: 'bullet' });

  updateLivesDisplay();
  updateHUD();
  updateBiomeDisplay();
}

function updateLivesDisplay() {
  const el = document.getElementById('livesDisplay');
  if (el) {
    let hearts = '';
    for (let i = 0; i < state.maxLives; i++) {
      hearts += i < state.lives ? '❤️' : '🖤';
    }
    el.innerText = hearts;
  }
}

function updateBiomeDisplay() {
  const curBiome = BIOMES[state.currentBiomeIdx] || BIOMES[0];
  const subEl = document.getElementById('txt-map-sub');
  if (subEl) subEl.innerText = curBiome.sub;
}

function showMapAlert(text) {
  const el = document.getElementById('txt-map-alert');
  if (el) {
    el.innerText = text;
    el.style.display = 'block';
    setTimeout(function() { el.style.display = 'none'; }, 2200);
  }
}

function checkBiomeAdvance() {
  let targetIdx = 0;
  for (let b = BIOMES.length - 1; b >= 0; b--) {
    if (state.kills >= BIOMES[b].reqKills) {
      targetIdx = b;
      break;
    }
  }

  if (targetIdx !== state.currentBiomeIdx) {
    state.currentBiomeIdx = targetIdx;
    const b = BIOMES[targetIdx];
    updateBiomeDisplay();
    showMapAlert('📍 MAP BARU: ' + b.name.toUpperCase() + '!');
    playSound('parry');

    // Spawn celebration particles
    for (let p = 0; p < 24; p++) {
      state.effects.push({
        x: W / 2,
        y: H / 2,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        r: 3.5,
        color: b.railColor,
        life: 28,
        maxLife: 28
      });
    }
  }
}

/* 3D PERSPECTIVE TRACK COORDINATE CALCULATION */
function getTrackX(lane, yProgress) {
  const factor = Math.max(0, Math.min(1, (yProgress - 20) / (H - 30)));
  const topW = W * 0.28;
  const botW = W * 0.88;
  const curW = topW + (botW - topW) * factor;

  const leftX = (W - curW) / 2;
  const laneW = curW / 3;
  return leftX + laneW * lane + laneW / 2;
}

/* CONTROLLER ACTIONS */
function moveLane(dir) {
  if (state.isGameOver) return;
  state.lane = Math.max(0, Math.min(2, state.lane + dir));
  playSound('hit');
}

function doTebas() {
  if (state.isGameOver) return;
  getAudio();
  state.isSlashing = true;
  state.slashTimer = 18;
  playSound('slash');

  const px = getTrackX(state.lane, H - 45);

  // Big Glowing Slash Burst
  for (let s = 0; s < 12; s++) {
    state.effects.push({
      x: px + (Math.random() - 0.5) * 20,
      y: H - 50 + (Math.random() - 0.5) * 15,
      vx: (Math.random() - 0.5) * 7,
      vy: -Math.random() * 4 - 2,
      r: Math.random() * 3 + 2,
      color: '#facc15',
      life: 14,
      maxLife: 14
    });
  }

  // Backward Loop Collision Detection (Generous Window)
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.lane === state.lane && e.y >= H - 170 && e.y <= H - 10) {
      const ex = getTrackX(e.lane, e.y);
      state.kills++;
      checkBiomeAdvance();

      if (e.type === 'bullet') {
        state.parries++;
        state.hits++;
        state.score += 60;
        state.ultiPercent = Math.min(100, state.ultiPercent + 15);
        playSound('parry');

        for (let k = 0; k < 14; k++) {
          state.effects.push({
            x: ex, y: e.y,
            vx: (Math.random() - 0.5) * 7,
            vy: (Math.random() - 0.5) * 7,
            r: 3.5,
            color: '#38bdf8',
            life: 16,
            maxLife: 16
          });
        }
        addFloatText('🛡️ PARRY!', ex, e.y - 15, '#38bdf8');
      } else if (e.type === 'bomb') {
        state.hits++;
        state.score += 90;
        state.ultiPercent = Math.min(100, state.ultiPercent + 10);
        playSound('parry');
        addFloatText('💣 DEFUSED!', ex, e.y - 15, '#fef08a');
      } else if (e.type === 'orb') {
        state.score += 120;
        state.ultiPercent = Math.min(100, state.ultiPercent + 25);
        playSound('parry');
        addFloatText('🌟 +120!', ex, e.y - 15, '#facc15');
      } else {
        state.hits++;
        state.score += 40;
        state.ultiPercent = Math.min(100, state.ultiPercent + 8);
        playSound('hit');

        for (let k = 0; k < 12; k++) {
          state.effects.push({
            x: ex, y: e.y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            r: 3,
            color: '#ef4444',
            life: 14,
            maxLife: 14
          });
        }
        addFloatText('⚔️ SLASH!', ex, e.y - 15, '#ef4444');
      }

      state.enemies.splice(i, 1);
      updateHUD();
    }
  }

  if (state.boss.active && state.lane === state.boss.lane) {
    state.boss.hp = Math.max(0, state.boss.hp - 15);
    const bar = document.getElementById('bar-boss-hp');
    const txt = document.getElementById('txt-boss-val');
    if (bar) bar.style.width = (state.boss.hp / state.boss.maxHp * 100) + '%';
    if (txt) txt.innerText = state.boss.hp + ' / ' + state.boss.maxHp;
    playSound('hit');

    if (state.boss.hp <= 0) {
      state.score += 400;
      state.kills += 3;
      state.boss.active = false;
      addFloatText('👹 BOSS DEFEATED!', W / 2, H / 3, '#fef08a');
      checkBiomeAdvance();
      updateHUD();
    }
  }
}

function useUlti() {
  if (state.isGameOver || state.ultiPercent < 100) return;
  getAudio();
  state.ultiPercent = 0;
  playSound('ulti');
  updateHUD();

  state.waves.push({ y: H - 40, vy: -10 });
  state.score += 150;
  addFloatText('🌊 ULTIMATE SHOCKWAVE!', W / 2, H / 2, '#38bdf8');
}

function addFloatText(txt, x, y, color) {
  state.floatTexts.push({
    text: txt,
    x: x,
    y: y,
    color: color || '#fff',
    life: 30,
    maxLife: 30
  });
}

function canvasTouchAction(e) {
  if (state.isGameOver) return;
  const rect = canvas.getBoundingClientRect();
  const clickX = (e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - rect.left;
  const wThird = rect.width / 3;

  if (clickX < wThird) {
    moveLane(-1);
  } else if (clickX > wThird * 2) {
    moveLane(1);
  } else {
    doTebas();
  }
}

/* KEYBOARD CONTROLS */
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') moveLane(-1);
  if (k === 'arrowright' || k === 'd') moveLane(1);
  if (k === ' ' || k === 'x' || k === 'j') doTebas();
  if (k === 'z' || k === 'k') useUlti();
});

/* SPAWN SYSTEM - MODERATE BRISK PACING (SEDANG) */
let spawnTimer = 0;
function updateSpawns(dt) {
  spawnTimer += dt;
  // Brisk moderate interval ~75 frames (~1.25 seconds per enemy)
  const baseInterval = Math.max(45, 75 - Math.min(30, Math.floor(state.kills * 0.35)));
  if (spawnTimer >= baseInterval) {
    spawnTimer = 0;
    const lane = Math.floor(Math.random() * 3);
    const r = Math.random();
    let type = 'oni';

    if (r > 0.88) type = 'orb';
    else if (r > 0.72) type = 'bullet';
    else if (r > 0.58) type = 'bomb';

    state.enemies.push({
      lane: lane,
      y: -35,
      type: type
    });
  }

  // Boss fight trigger
  if (state.score > 0 && state.score % 1200 < 50 && !state.boss.active) {
    state.boss.active = true;
    state.boss.hp = 100;
    state.boss.lane = 1;
    const bar = document.getElementById('bar-boss-hp');
    const txt = document.getElementById('txt-boss-val');
    if (bar) bar.style.width = '100%';
    if (txt) txt.innerText = '100 / 100';
    showSpeedAlert();
  }
}

function showSpeedAlert() {
  const el = document.getElementById('txt-speed-alert');
  if (el) {
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 1200);
  }
}

/* =========================================================
   MAIN GAME LOOP & CARTOON SAMURAI RENDERING
   ========================================================= */
let lastLoopTime = performance.now();

function loop(nowTimestamp) {
  try {
    const now = nowTimestamp || performance.now();
    const rawDt = (now - lastLoopTime) / 16.666;
    lastLoopTime = now;
    // Delta-time normalization: Prevents high-refresh (90Hz/120Hz) displays from running too fast
    const dt = Math.min(2.0, Math.max(0.1, rawDt));

    ctx.clearRect(0, 0, W, H);
    
    // Smooth Moderate Brisk Motion (Starts at 1.35)
    state.trackSpeed = 1.35 + Math.min(1.2, state.kills * 0.025);
    const moveAmt = state.trackSpeed * dt;
    state.trackOffset = (state.trackOffset + moveAmt) % 40;
    state.runCycle = (state.runCycle + 0.16 * dt) % (Math.PI * 2);

    const currentBiome = BIOMES[state.currentBiomeIdx] || BIOMES[0];

    // 1. Viewport Background
    ctx.fillStyle = currentBiome.bg;
    ctx.fillRect(0, 0, W, H);

    // 2. BRIGHT SPOTLIGHT MOON CIRCLE (ADAPTS TO BIOME)
    const centerX = W / 2;
    const centerY = H / 2;
    const radius = Math.min(W, H) * 0.46;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = currentBiome.moonColor;
    ctx.fill();
    ctx.strokeStyle = currentBiome.moonBorder;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // 3. 3D PERSPECTIVE HIGHWAY / ROAD
    const topW = W * 0.28;
    const botW = W * 0.88;
    const topX = (W - topW) / 2;
    const botX = (W - botW) / 2;

    // Road Surface
    ctx.fillStyle = currentBiome.roadColor;
    ctx.beginPath();
    ctx.moveTo(topX, 20);
    ctx.lineTo(topX + topW, 20);
    ctx.lineTo(botX + botW, H - 5);
    ctx.lineTo(botX, H - 5);
    ctx.closePath();
    ctx.fill();

    // 3D Stepped Barrier Side Blocks (Rock/Highway Barrier)
    for (let yStep = 20; yStep < H - 5; yStep += 24) {
      const yScrolled = (yStep + state.trackOffset) % (H - 25) + 20;
      const factor = (yScrolled - 20) / (H - 25);
      const curW = topW + (botW - topW) * factor;
      const lX = (W - curW) / 2;
      const rX = lX + curW;
      const blockW = Math.max(8, 20 * factor);
      const blockH = Math.max(4, 12 * factor);

      // Left 3D Side Railing / Rock Block
      ctx.fillStyle = currentBiome.sideBlockColor;
      ctx.fillRect(lX - blockW - 2, yScrolled - blockH / 2, blockW, blockH);
      ctx.strokeStyle = currentBiome.sideBlockBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(lX - blockW - 2, yScrolled - blockH / 2, blockW, blockH);

      // Right 3D Side Railing / Rock Block
      ctx.fillStyle = currentBiome.sideBlockColor;
      ctx.fillRect(rX + 2, yScrolled - blockH / 2, blockW, blockH);
      ctx.strokeStyle = currentBiome.sideBlockBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(rX + 2, yScrolled - blockH / 2, blockW, blockH);
    }

    // Glowing Road Edge Rails
    ctx.strokeStyle = currentBiome.railColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(topX, 20); ctx.lineTo(botX, H - 5);
    ctx.moveTo(topX + topW, 20); ctx.lineTo(botX + botW, H - 5);
    ctx.stroke();

    // Lane Divider Lines
    ctx.strokeStyle = currentBiome.dividerColor;
    ctx.lineWidth = 1.5;
    for (let l = 1; l <= 2; l++) {
      const tX = topX + (topW / 3) * l;
      const bX = botX + (botW / 3) * l;
      ctx.beginPath();
      ctx.moveTo(tX, 20);
      ctx.lineTo(bX, H - 5);
      ctx.stroke();
    }

    // Moving Center Dash Stripes
    ctx.strokeStyle = currentBiome.dashColor;
    ctx.lineWidth = 2;
    if (ctx.setLineDash) {
      ctx.setLineDash([12, 14]);
      ctx.lineDashOffset = -state.trackOffset * 1.5;
    }
    for (let l = 1; l <= 2; l++) {
      const tX = topX + (topW / 3) * l;
      const bX = botX + (botW / 3) * l;
      ctx.beginPath();
      ctx.moveTo(tX, 20);
      ctx.lineTo(bX, H - 5);
      ctx.stroke();
    }
    if (ctx.setLineDash) ctx.setLineDash([]);

    // Slash Zone Glowing Guide Line
    ctx.strokeStyle = state.isSlashing ? currentBiome.railColor : 'rgba(239,68,68,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(getTrackX(0, H - 45) - 24, H - 45);
    ctx.lineTo(getTrackX(2, H - 45) + 24, H - 45);
    ctx.stroke();

    if (!state.isGameOver) {
      updateSpawns(dt);

      if (state.invulnTimer > 0) {
        state.invulnTimer -= dt;
      }

      // Update & Draw Enemies moving from top down towards player
      for (let i = state.enemies.length - 1; i >= 0; i--) {
        const e = state.enemies[i];
        e.y += moveAmt;
        const ex = getTrackX(e.lane, e.y);
        const scale = 0.35 + Math.max(0, (e.y / H)) * 0.85;

        if (e.y >= 0) {
          ctx.save();
          ctx.translate(ex, e.y);
          ctx.scale(scale, scale);

          if (e.type === 'bullet') {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(0, 0, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.type === 'bomb') {
            ctx.fillStyle = '#1e1822';
            ctx.beginPath();
            ctx.arc(0, 0, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ef4444';
            ctx.stroke();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-2, -18, 4, 6);
          } else if (e.type === 'orb') {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(0, 0, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(-2, -2, 4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // 👹 Oni Demon Head Mask
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(-12, -12, 24, 24, 4);
            else ctx.rect(-12, -12, 24, 24);
            ctx.fill();
            // Horns
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(-10, -12); ctx.lineTo(-14, -20); ctx.lineTo(-6, -12);
            ctx.moveTo(10, -12); ctx.lineTo(14, -20); ctx.lineTo(6, -12);
            ctx.fill();
            // Eyes
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(-8, -4, 5, 4);
            ctx.fillRect(3, -4, 5, 4);
            // Fangs
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-6, 5, 3, 5);
            ctx.fillRect(3, 5, 3, 5);
          }

          ctx.restore();
        }

        // Missed Enemy (Takes damage with 1.5s invulnerability protection)
        if (e.y > H - 20) {
          if (e.lane === state.lane && e.type !== 'orb') {
            if (state.invulnTimer <= 0) {
              state.lives--;
              state.invulnTimer = 90; // ~1.5s immunity
              playSound('hurt');
              updateLivesDisplay();
              addFloatText('💔 HIT!', ex, H - 60, '#ef4444');

              if (state.lives <= 0) {
                triggerGameOver();
              }
            }
          }
          state.enemies.splice(i, 1);
        }
      }

      // Draw Boss if active
      if (state.boss.active) {
        const bx = getTrackX(state.boss.lane, 50);
        ctx.save();
        ctx.translate(bx, 50);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(-22, -22, 44, 44);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-12, -8, 8, 6);
        ctx.fillRect(4, -8, 8, 6);
        ctx.restore();
      }

      // Draw Shockwave Waves
      for (let wIdx = state.waves.length - 1; wIdx >= 0; wIdx--) {
        const w = state.waves[wIdx];
        w.y += w.vy * dt;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(W / 2, w.y, W * 0.45, 0, Math.PI, true);
        ctx.stroke();

        for (let eIdx = state.enemies.length - 1; eIdx >= 0; eIdx--) {
          const e = state.enemies[eIdx];
          if (Math.abs(e.y - w.y) < 25) {
            state.kills++;
            state.enemies.splice(eIdx, 1);
          }
        }

        if (w.y < 20) state.waves.splice(wIdx, 1);
      }

      // ==========================================
      // DRAW LIVELY CARTOON SAMURAI CHARACTER 🥷
      // ==========================================
      const targetX = getTrackX(state.lane, H - 45);
      state.curX += (targetX - state.curX) * (0.28 * dt);

      // Body Bobbing & Running Motion
      const bodyBob = Math.sin(state.runCycle * 2) * 2.8;
      const legSin = Math.sin(state.runCycle);
      const legCos = Math.cos(state.runCycle);
      const armSin = Math.sin(state.runCycle);

      ctx.save();
      ctx.translate(state.curX, H - 45 + bodyBob);

      // Blinking flash during invulnerability
      if (state.invulnTimer > 0 && Math.floor(state.invulnTimer / 4) % 2 === 0) {
        ctx.globalAlpha = 0.35;
      }

      // Dynamic Ground Shadow Under Feet
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      if (ctx.ellipse) ctx.ellipse(0, 16 - bodyBob, 14 + legCos * 2, 5, 0, 0, Math.PI * 2);
      else {
        ctx.arc(0, 16 - bodyBob, 12, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();

      // 1. Lively Cartoon Legs & Red Waraji Ninja Sandals
      // Left Leg (Swinging)
      ctx.save();
      ctx.translate(-5, 5);
      ctx.rotate(legSin * 0.55);
      ctx.fillStyle = '#1e293b'; // Hakama upper leg
      ctx.fillRect(-3, 0, 6, 8);
      ctx.fillStyle = '#f8fafc'; // White Tabi sock
      ctx.fillRect(-2.5, 7, 5, 6);
      ctx.fillStyle = '#ef4444'; // Red Waraji Sandal / wrap
      ctx.fillRect(-3, 11, 6, 3.5);
      ctx.restore();

      // Right Leg (Opposite Swing)
      ctx.save();
      ctx.translate(5, 5);
      ctx.rotate(-legSin * 0.55);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-3, 0, 6, 8);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-2.5, 7, 5, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-3, 11, 6, 3.5);
      ctx.restore();

      // 2. Flowing Red Scarf Tails Behind Neck
      const scarfWave = Math.sin(state.runCycle * 1.5) * 5;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.quadraticCurveTo(-14 + scarfWave, -10, -22 + scarfWave, -4);
      ctx.lineTo(-20 + scarfWave, -1);
      ctx.quadraticCurveTo(-12 + scarfWave, -8, -2, -11);
      ctx.closePath();
      ctx.fill();

      // 3. Cartoon Samurai Body (Hakama & White Kimono Haori)
      ctx.fillStyle = '#0f172a'; // Deep hakama skirt
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(10, -2);
      ctx.lineTo(12, 8);
      ctx.lineTo(-12, 8);
      ctx.closePath();
      ctx.fill();

      // White Haori Jacket
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-10, -17, 20, 16, 4);
      else ctx.rect(-10, -17, 20, 16);
      ctx.fill();

      // Crimson Chest Lapel (Kimono collar)
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(-4, -17);
      ctx.lineTo(0, -6);
      ctx.lineTo(4, -17);
      ctx.fill();

      // Red Belt Obi & Gold Buckle
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-10, -5, 20, 4.5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-3, -5.5, 6, 5.5);

      // Left Arm (Swinging naturally with stride)
      ctx.save();
      ctx.translate(-10, -13);
      ctx.rotate(-armSin * 0.45);
      ctx.fillStyle = '#f8fafc'; // Sleeve
      ctx.fillRect(-3, 0, 6, 11);
      ctx.fillStyle = '#fed7aa'; // Hand
      ctx.beginPath(); ctx.arc(0, 12, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 4. Cartoon Human Anime Face & Head
      ctx.fillStyle = '#fed7aa'; // Cute Anime Skin Tone
      ctx.beginPath();
      ctx.arc(0, -24, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Anime Blush Cheeks
      ctx.fillStyle = 'rgba(239,68,68,0.35)';
      ctx.beginPath();
      ctx.arc(-5, -21, 2.5, 0, Math.PI * 2);
      ctx.arc(5, -21, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Big Anime Eyes with White Twinkle Shine
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-3.5, -24.5, 2.2, 0, Math.PI * 2);
      ctx.arc(3.5, -24.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Twinkle Shine
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4.2, -25.2, 0.9, 0, Math.PI * 2);
      ctx.arc(2.8, -25.2, 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Cute Smile
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, -20, 2.2, 0.1, Math.PI - 0.1);
      ctx.stroke();

      // 5. Spiky Anime Ninja Hair & Red Headband
      ctx.fillStyle = '#0f172a'; // Spiky Hair
      ctx.beginPath();
      ctx.arc(0, -26, 10.5, Math.PI, Math.PI * 2);
      ctx.lineTo(9, -26);
      ctx.lineTo(0, -35);
      ctx.lineTo(-9, -26);
      ctx.closePath();
      ctx.fill();

      // Red Ninja Headband
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-10, -29, 20, 4);
      ctx.fillStyle = '#f8fafc'; // Silver Metal Ninja Plate
      ctx.fillRect(-3.5, -29.5, 7, 4.5);

      // Fluttering Headband Tails
      const ribbonWave = Math.sin(state.runCycle * 2) * 3.5;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(-9, -28);
      ctx.quadraticCurveTo(-16 + ribbonWave, -26, -24 + ribbonWave, -19);
      ctx.lineTo(-22 + ribbonWave, -16);
      ctx.quadraticCurveTo(-14 + ribbonWave, -23, -9, -25);
      ctx.fill();

      // 6. Dynamic Katana & Glowing Slash Wave Arc
      if (state.isSlashing) {
        // Attack Posture: Katana extended with vibrant multi-layer slash arc
        ctx.save();
        ctx.rotate(-0.18);

        // Katana Blade
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(6, -9);
        ctx.lineTo(28, -20);
        ctx.stroke();

        // Katana Gold Guard & Red Hilt
        ctx.fillStyle = '#facc15';
        ctx.fillRect(4, -11, 4.5, 3.5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(1, -8, 6, 3.5);

        // Glowing Crescent Slash Arc
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, -14, 38, -Math.PI * 0.85, Math.PI * 0.25);
        ctx.stroke();

        ctx.strokeStyle = currentBiome.railColor;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, -14, 36, -Math.PI * 0.85, Math.PI * 0.25);
        ctx.stroke();

        // Outer Flame Trail
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, -14, 42, -Math.PI * 0.75, Math.PI * 0.15);
        ctx.stroke();

        ctx.restore();
      } else {
        // Right Arm resting with Sheathed Katana on Hip
        ctx.save();
        // Right Arm
        ctx.translate(10, -13);
        ctx.rotate(armSin * 0.35);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-3, 0, 6, 10);
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(0, 11, 3, 0, Math.PI * 2); ctx.fill();

        // Katana Sheath & Hilt
        ctx.fillStyle = '#334155'; // Sheath
        ctx.fillRect(-2, 2, 4, 18);
        ctx.fillStyle = '#facc15'; // Guard
        ctx.fillRect(-3, 0, 6, 2.5);
        ctx.fillStyle = '#ef4444'; // Hilt
        ctx.fillRect(-1.5, -6, 3, 6);
        ctx.restore();
      }

      ctx.restore();

      if (state.slashTimer > 0) {
        state.slashTimer -= dt;
        if (state.slashTimer <= 0) {
          state.isSlashing = false;
        }
      }
    }

    // Draw Particles & Effects
    for (let i = state.effects.length - 1; i >= 0; i--) {
      const ef = state.effects[i];
      if (ef.vx) {
        ef.x += ef.vx * dt;
        ef.y += ef.vy * dt;
      }
      ef.life -= dt;
      ctx.fillStyle = ef.color;
      ctx.globalAlpha = Math.max(0, ef.life / ef.maxLife);
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;

      if (ef.life <= 0) state.effects.splice(i, 1);
    }

    // Draw Floating Texts
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.y -= 0.8 * dt;
      ft.life -= dt;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = ft.color;
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 4;
      ctx.fillText(ft.text, ft.x - 20, ft.y);
      ctx.shadowBlur = 0;

      if (ft.life <= 0) state.floatTexts.splice(i, 1);
    }

    // Telemetry HUD Update
    const spdVal = (state.trackSpeed).toFixed(2);
    const telEl = document.getElementById('txt-telemetry');
    if (telEl) telEl.innerText = 'MAP ' + (state.currentBiomeIdx + 1) + ' • KILLS ' + state.kills + ' • SPD ' + spdVal;

  } catch(err) {
    console.error('[KuroSlash Error]', err);
  }

  requestAnimationFrame(loop);
}

function updateHUD() {
  const scEl = document.getElementById('txt-score');
  const bestEl = document.getElementById('txt-best');
  const hitEl = document.getElementById('txt-hit-badge');
  const ultiValEl = document.getElementById('txt-ulti-val');
  const btnUlti = document.getElementById('btnUlti');

  if (scEl) scEl.innerText = String(state.score).padStart(4, '0');
  if (state.score > bestScore) {
    bestScore = state.score;
    safeSetStorage('kuro_slash_best', bestScore);
  }
  if (bestEl) bestEl.innerText = bestScore;
  if (hitEl) hitEl.innerText = state.hits + ' HIT';
  if (ultiValEl) ultiValEl.innerText = Math.floor(state.ultiPercent) + '%';
  if (btnUlti) {
    if (state.ultiPercent >= 100) {
      btnUlti.classList.add('ready');
      btnUlti.innerText = '⚡ ULTI READY! (100%)';
    } else {
      btnUlti.classList.remove('ready');
      btnUlti.innerHTML = '🌊 ULTI — <span id="txt-ulti-val">' + Math.floor(state.ultiPercent) + '%</span>';
    }
  }
}

function triggerGameOver() {
  state.isGameOver = true;
  playSound('hurt');
  const curBiome = BIOMES[state.currentBiomeIdx] || BIOMES[0];
  if (document.getElementById('gov-score')) document.getElementById('gov-score').innerText = String(state.score).padStart(4, '0');
  if (document.getElementById('gov-best')) document.getElementById('gov-best').innerText = bestScore;
  if (document.getElementById('gov-kills')) document.getElementById('gov-kills').innerText = state.kills + ' KILL';
  if (document.getElementById('gov-map')) document.getElementById('gov-map').innerText = curBiome.name;
  if (document.getElementById('gov-parry')) document.getElementById('gov-parry').innerText = state.parries;

  const modal = document.getElementById('modal-gameover');
  if (modal) modal.classList.add('active');
}

function startGameFromMenu() {
  getAudio();
  playSound('slash');
  const modal = document.getElementById('modal-start');
  if (modal) modal.classList.remove('active');
  initPlayer();
}

function openStartScreen() {
  const modal = document.getElementById('modal-start');
  if (modal) modal.classList.add('active');
}

function restartGame() {
  const modal = document.getElementById('modal-gameover');
  if (modal) modal.classList.remove('active');
  initPlayer();
}

/* GLOBAL HANDLER EXPORTS */
window.moveLane = moveLane;
window.doTebas = doTebas;
window.useUlti = useUlti;
window.restartGame = restartGame;
window.toggleAudio = toggleAudio;
window.canvasTouchAction = canvasTouchAction;
window.startGameFromMenu = startGameFromMenu;
window.openStartScreen = openStartScreen;

// Start Engine
initPlayer();
lastLoopTime = performance.now();
requestAnimationFrame(loop);

// Heartbeat Fallback for WhatsApp WebView Lifecycle
setInterval(function() {
  if (!state.isGameOver && performance.now() - lastLoopTime > 300) {
    requestAnimationFrame(loop);
  }
}, 500);

document.addEventListener('visibilitychange', function() {
  if (!document.hidden && !state.isGameOver) {
    requestAnimationFrame(loop);
  }
});
</script>
</body>
</html>`;
}

export const config = {
  name: "kuroslash",
  alias: ["kuro", "slash", "tebas", "gamekuro", "kurogame"],
  command: ["kuroslash", "kuro", "slash", "tebas", "gamekuro", "kurogame"],
  category: "game",
  description: "KURO SLASH ⚔️ - Game Slash Action & Parry HTML5 di WhatsApp",
  usage: ".kuro",
  example: ".kuro",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
};

export async function handler(m, extra = {}) {
  try {
    const socket = extra.sock || extra.conn || extra.socket || this;
    const chatJid = m.chat || m.key?.remoteJid;
    if (!chatJid) return;

    const playerName = m.pushName || "Samurai";
    const gameHTML = generateKuroSlashHTML(playerName);

    const rich = new AIRich(socket);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `⚔️ *KURO SLASH - SAMURAI ACTION*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 *Warrior:* ${playerName}\n` +
        `⚔️ *Game:* 3D Samurai Slash Action\n` +
        `🎮 *Kontrol:* ◀ Gerak │ ⚔ TEBAS │ ▶ Gerak\n\n` +
        `👇 *Tap di bawah untuk mulai menebas!*`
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

    if (m.react) await m.react("⚔️");
  } catch (error) {
    te(error, { m, sock: extra.sock || extra.conn }, "[KURO SLASH]");
  }
}

export default {
  config,
  handler,
  command: ["kuroslash", "kuro", "slash", "tebas", "gamekuro", "kurogame"],
  alias: ["kuro", "slash", "tebas", "gamekuro", "kurogame"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
