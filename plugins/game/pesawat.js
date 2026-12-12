/**
 * ✈️ PESAWAT - 1945 AIR FORCE ARCADE SHOOTER
 * Premium Vertical Scrolling Combat Flight Game for WhatsApp (AIRich)
 * 
 * Features:
 * - 60 FPS HTML5 Canvas Engine with Delta-Time Normalization
 * - Smooth Drag-and-Fly Pilot Control + On-Screen Touch Buttons
 * - 3 Health Hearts (❤️❤️❤️) with 1.5s Invulnerability Shield
 * - Dynamic 3-Stage Campaign (Pacific Ocean, Stormy Night, Volcano Fortress)
 * - 3 Enemy Classes (Zero Fighters, Heavy Bombers, Mega Fortress Bosses with HP Bar)
 * - Weapon Power-ups (Triple Guns, Mega Bomb Blast, Health Repair Kit, Star Medals)
 * - Real Procedural Web Audio API Sound Synthesizer
 * - Ultra-Glassmorphism TTT-Style Layout with Animated Background
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const config = {
  name: "pesawat",
  alias: ["spaceship", "shooter", "spaceplane", "1945", "airforce", "plane"],
  category: "game",
  description: "1945 Air Force - Tembak pesawat tempur musuh!",
  usage: ".pesawat",
  example: ".pesawat",
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function generateSpacePlaneHTML(playerName = "Pilot") {
  const safeName = String(playerName || "Pilot").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>✈️ 1945 AIR FORCE 3D - MZKYZAK</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}

body{
  min-height:100vh;
  padding:8px;
  font-family:'Segoe UI',Roboto,-apple-system,BlinkMacSystemFont,sans-serif;
  color:#fff;
  overflow-x:hidden;
  overflow-y:auto;
  position:relative;
  background:#070d1e;
  display:flex;
  flex-direction:column;
  align-items:center;
}

/* Animated Gradient Flow Background */
body::before{
  content:'';
  position:fixed;
  inset:0;
  background:linear-gradient(45deg,#070d1e,#0f2547,#1e1b4b,#061727);
  background-size:400% 400%;
  animation:gradientFlow 15s ease infinite;
  z-index:-2;
}
@keyframes gradientFlow{
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

/* Floating Light Particles */
body::after{
  content:'';
  position:fixed;
  inset:0;
  background-image:
    radial-gradient(circle at 15% 85%,rgba(56,189,248,.15) 1px,transparent 1px),
    radial-gradient(circle at 85% 15%,rgba(251,191,36,.12) 1px,transparent 1px),
    radial-gradient(circle at 50% 50%,rgba(255,255,255,.08) 1px,transparent 1px);
  background-size:60px 60px,90px 90px,120px 120px;
  animation:particlesFloat 25s linear infinite;
  z-index:-1;
  opacity:0.8;
}
@keyframes particlesFloat{
  0%{transform:translate(0,0)}
  100%{transform:translate(60px,60px)}
}

.container{width:100%;max-width:420px;padding:0;position:relative;z-index:1}

/* Header */
.header{
  text-align:center;
  margin-bottom:10px;
  background:rgba(15,23,42,.85);-
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:12px;
  box-shadow:0 8px 32px rgba(0,0,0,.4);
}
.title{
  font:900 24px 'Arial Black',Impact,sans-serif;
  background:linear-gradient(135deg,#38bdf8,#f59e0b,#ef4444);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  background-clip:text;
  letter-spacing:2px;
  margin-bottom:4px;
  animation:titleGlow 3s ease-in-out infinite;
}
@keyframes titleGlow{
  0%,100%{filter:brightness(1)}
  50%{filter:brightness(1.3)}
}
.subtitle{
  font-size:11px;
  color:rgba(255,255,255,.8);
  letter-spacing:1px;
  text-transform:uppercase;
}
.brand{
  font-size:9px;
  color:#38bdf8;
  margin-top:4px;
  font-weight:bold;
  letter-spacing:2px;
}

/* Info Bar Cards */
.info-bar{display:flex;gap:6px;margin-bottom:10px}
.info-card{
  flex:1;
  background:rgba(15,23,42,.85);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:12px;
  padding:8px 6px;
  text-align:center;
  box-shadow:0 4px 16px rgba(0,0,0,.2);
  transition:all .3s;
}
.info-label{font-size:9px;color:rgba(255,255,255,.7);margin-bottom:2px;text-transform:uppercase;letter-spacing:1px}
.info-value{font:bold 14px monospace;color:#fff}
.info-value.hp-val{color:#f87171;letter-spacing:2px;font-size:13px;}
.info-value.score-val{color:#38bdf8;text-shadow:0 0 10px rgba(56,189,248,.5);}
.info-value.stage-val{color:#fbbf24;text-shadow:0 0 10px rgba(251,191,36,.5);}
.info-value.combo-val{color:#4ade80;}

/* Game Canvas Container */
.canvas-wrap{
  background:rgba(15,23,42,.85);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:8px;
  margin-bottom:10px;
  box-shadow:0 12px 40px rgba(0,0,0,.5);
  display:flex;
  flex-direction:column;
  align-items:center;
  position:relative;
}

#gameCanvas{
  width:100%;
  max-width:380px;
  height:440px;
  background:#0b192e;
  border-radius:12px;
  display:block;
  border:1.5px solid rgba(255,255,255,0.15);
  touch-action:none;
  box-shadow:inset 0 0 20px rgba(0,0,0,0.8);
}

/* Controls */
.controls-bar{
  display:grid;
  grid-template-columns:1fr 1fr 1fr;
  gap:8px;
  margin-bottom:10px;
  width:100%;
}
.ctrl-btn{
  padding:14px 6px;
  border:none;
  border-radius:14px;
  color:#fff;
  font:900 13px sans-serif;
  cursor:pointer;
  transition:all .15s;
  box-shadow:0 6px 16px rgba(0,0,0,.4);
  text-transform:uppercase;
  letter-spacing:1px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:4px;
  touch-action:manipulation;
}
.ctrl-btn:active{
  transform:scale(0.94);
}
.btn-left{
  background:linear-gradient(135deg,#0284c7,#0369a1);
  border:2px solid #38bdf8;
  box-shadow:0 6px 16px rgba(56,189,248,.35);
}
.btn-bomb{
  background:linear-gradient(135deg,#dc2626,#991b1b);
  border:2px solid #f87171;
  box-shadow:0 6px 16px rgba(239,68,68,.4);
}
.btn-right{
  background:linear-gradient(135deg,#0284c7,#0369a1);
  border:2px solid #38bdf8;
  box-shadow:0 6px 16px rgba(56,189,248,.35);
}

/* Sub-Buttons Bar */
.buttons{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px}
.btn{
  padding:10px 6px;
  background:linear-gradient(135deg,#38bdf8,#0284c7);
  border:2px solid #38bdf8;
  border-radius:12px;
  color:#fff;
  font:bold 11px sans-serif;
  cursor:pointer;
  transition:all .2s;
  box-shadow:0 4px 12px rgba(56,189,248,.3);
  text-transform:uppercase;
  letter-spacing:0.8px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:4px;
}
.btn:hover{
  transform:translateY(-1px);
}
.btn.secondary{
  background:linear-gradient(135deg,#64748b,#475569);
  border-color:#64748b;
}
.btn.success{
  background:linear-gradient(135deg,#10b981,#059669);
  border-color:#10b981;
}

/* Glassmorphism Overlays */
.overlay{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.88);
  backdrop-filter:blur(12px);
  display:none;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  z-index:100;
  padding:20px;
}
.overlay.show{display:flex}
.overlay-content{
  background:rgba(15,23,42,.95);
  border:2px solid rgba(255,255,255,.2);
  border-radius:20px;
  padding:24px 20px;
  width:100%;
  max-width:320px;
  text-align:center;
  box-shadow:0 12px 40px rgba(0,0,0,.6);
}
.overlay-icon{font-size:54px;margin-bottom:12px;animation:bounceIn .6s}
@keyframes bounceIn{
  0%{transform:scale(0);opacity:0}
  50%{transform:scale(1.1)}
  100%{transform:scale(1);opacity:1}
}
.overlay-title{font:bold 24px sans-serif;color:#f87171;margin-bottom:8px;}
.overlay-msg{font-size:12px;color:rgba(255,255,255,.85);margin-bottom:16px}
.stats-box, .rules-box{
  background:rgba(0,0,0,0.4);
  border:1px solid rgba(255,255,255,0.1);
  border-radius:12px;
  padding:12px 14px;
  margin-bottom:18px;
  display:flex;
  flex-direction:column;
  gap:8px;
  text-align:left;
  font-size:11px;
  color:#cbd5e1;
  line-height:1.4;
}
.st-row{display:flex;justify-content:space-between;font-size:12px;color:#cbd5e1}
.st-row b{color:#fff;font-family:monospace}
.overlay-btn{
  width:100%;
  padding:14px 0;
  background:linear-gradient(135deg,#10b981,#059669);
  border:none;
  border-radius:12px;
  color:#fff;
  font:bold 15px sans-serif;
  cursor:pointer;
  box-shadow:0 6px 20px rgba(16,185,129,.4);
  text-transform:uppercase;
  letter-spacing:1px;
}
.overlay-btn:active{transform:scale(.96)}
</style>
</head>
<body>

<div class="container">
  <!-- Header -->
  <div class="header">
    <div class="title">✈️ 1945 AIR FORCE 3D</div>
    <div class="subtitle">Arcade Combat Flight Simulator</div>
    <div class="brand">⚡ PILOT: ${safeName.toUpperCase()}</div>
  </div>

  <!-- Info Bar -->
  <div class="info-bar">
    <div class="info-card">
      <div class="info-label">Nyawa</div>
      <div class="info-value hp-val" id="txt-hp">❤️❤️❤️</div>
    </div>
    <div class="info-card">
      <div class="info-label">Stage</div>
      <div class="info-value stage-val" id="txt-stage">1 / 3</div>
    </div>
    <div class="info-card">
      <div class="info-label">Combo</div>
      <div class="info-value combo-val" id="txt-combo">x1</div>
    </div>
    <div class="info-card">
      <div class="info-label">Score</div>
      <div class="info-value score-val" id="txt-score">0</div>
    </div>
  </div>

  <!-- Canvas Container -->
  <div class="canvas-wrap">
    <canvas id="gameCanvas" width="380" height="440"></canvas>
  </div>

  <!-- Controls Bar -->
  <div class="controls-bar">
    <button class="ctrl-btn btn-left" id="btn-left">◀ KIRI</button>
    <button class="ctrl-btn btn-bomb" id="btn-bomb">💣 BOM (<span id="txt-bombs">2</span>)</button>
    <button class="ctrl-btn btn-right" id="btn-right">KANAN ▶</button>
  </div>

  <!-- Action Sub-Buttons -->
  <div class="buttons">
    <button class="btn success" id="btn-restart">🔄 RESTART</button>
    <button class="btn secondary" id="btn-sound">🔊 SUARA</button>
    <button class="btn" id="btn-rules">💡 ATURAN</button>
  </div>

  <!-- Game Over Overlay -->
  <div class="overlay" id="overlay-gov">
    <div class="overlay-content">
      <div class="overlay-icon" id="gov-icon">💥</div>
      <div class="overlay-title" id="gov-title">MISSION FAILED</div>
      <div class="overlay-msg" id="gov-msg">Pesawat tempur tertembak jatuh!</div>
      <div class="stats-box">
        <div class="st-row"><span>🎯 Total Skor</span> <b id="gov-score">0</b></div>
        <div class="st-row"><span>🛩️ Musuh Hancur</span> <b id="gov-kills">0</b></div>
        <div class="st-row"><span>🔥 Max Combo</span> <b id="gov-max-combo">0</b></div>
        <div class="st-row"><span>🏆 Rekor Tertinggi</span> <b id="gov-best">0</b></div>
      </div>
      <button class="overlay-btn" id="btn-gov-restart">▶ TERBANG LAGI</button>
    </div>
  </div>

  <!-- Rules Overlay -->
  <div class="overlay" id="overlay-rules">
    <div class="overlay-content">
      <div class="overlay-icon">💡</div>
      <div class="overlay-title" style="color:#38bdf8;">CARA TERBANG</div>
      <div class="rules-box">
        <p>1. ✈️ <b>Gerakkan Pesawat:</b> Sentuh & geser langsung di layar ATAU tekan tombol <b>◀ KIRI / KANAN ▶</b>.</p>
        <p>2. 💥 <b>Otomatis Tembak:</b> Senapan mesin menembak peluru otomatis tanpa henti.</p>
        <p>3. 💣 <b>Tombol BOM:</b> Ledakkan semua peluru & musuh di layar seketika!</p>
        <p>4. 🎁 <b>Ambil Item:</b> ⭐ Medali skor, ⚡ Peluru ganda (Triple), ❤️ Perbaikan HP.</p>
        <p>5. 👑 <b>Kalahkan Mega Boss</b> di setiap stage untuk tamat!</p>
      </div>
      <button class="overlay-btn" id="btn-close-rules">SIAP TEMPUR!</button>
    </div>
  </div>
</div>

<script>
/* =========================================================
   1945 AIR FORCE 3D ARCADE ENGINE
   ========================================================= */

function safeGet(k, def) {
  try {
    if (typeof localStorage !== 'undefined') {
      const v = localStorage.getItem(k);
      return v !== null ? v : def;
    }
  } catch(e) {}
  return def;
}

function safeSet(k, val) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(k, String(val));
    }
  } catch(e) {}
}

/* SOUND SYNTHESIZER (WEB AUDIO API) */
let audioCtx = null;
let soundOn = true;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSound(type) {
  if (!soundOn) return;
  initAudio();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'shoot') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.1);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'explode') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(40, now + 0.25);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'bomb') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === 'powerup') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      osc.frequency.setValueAtTime(1046.50, now + 0.24);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(70, now + 0.4);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch(e) {}
}

function toggleSound() {
  soundOn = !soundOn;
  const btn = document.getElementById('btn-sound');
  if (btn) btn.innerHTML = soundOn ? '🔊 SUARA' : '🔇 MUTE';
}

/* CANVAS SETUP */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const CW = canvas.width;
const CH = canvas.height;

/* GAME STATE */
let hp = 3;
let maxHp = 3;
let score = 0;
let bestScore = parseInt(safeGet('1945_best', '0'), 10);
let stage = 1;
let kills = 0;
let combo = 1;
let maxCombo = 1;
let lastKillTime = 0;
let bombs = 2;
let invulnerableTime = 0;
let gameState = 'playing'; // 'playing', 'gameover', 'victory'
let tripleShotTimer = 0;

// Player Ship Object
const player = {
  x: CW / 2,
  y: CH - 60,
  w: 38,
  h: 42,
  speed: 4.8,
  targetX: CW / 2,
  tilt: 0
};

// Game Object Arrays
let bullets = [];
let enemyBullets = [];
let enemies = [];
let particles = [];
let powerups = [];
let clouds = [];
let islands = [];
let boss = null;
let bannerText = "";
let bannerTimer = 0;

// Background Entities Init
for (let i = 0; i < 6; i++) {
  clouds.push({
    x: Math.random() * CW,
    y: Math.random() * CH,
    r: 25 + Math.random() * 35,
    speed: 0.6 + Math.random() * 0.8
  });
}
for (let i = 0; i < 3; i++) {
  islands.push({
    x: Math.random() * (CW - 60) + 30,
    y: Math.random() * CH,
    w: 50 + Math.random() * 40,
    h: 40 + Math.random() * 30,
    speed: 0.4
  });
}

/* CONTROLS HANDLING */
let leftDown = false;
let rightDown = false;
let isDragging = false;

// Direct Touch Dragging on Canvas
function handleTouchMove(e) {
  e.preventDefault();
  initAudio();
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches ? e.touches[0] : e;
  const touchX = (touch.clientX - rect.left) * (CW / rect.width);
  const touchY = (touch.clientY - rect.top) * (CH / rect.height);
  player.x = Math.max(22, Math.min(CW - 22, touchX));
  player.y = Math.max(50, Math.min(CH - 30, touchY));
}

canvas.addEventListener('touchstart', (e) => { isDragging = true; handleTouchMove(e); }, { passive: false });
canvas.addEventListener('touchmove', (e) => { if (isDragging) handleTouchMove(e); }, { passive: false });
canvas.addEventListener('touchend', () => { isDragging = false; });
canvas.addEventListener('mousedown', (e) => { isDragging = true; handleTouchMove(e); });
window.addEventListener('mousemove', (e) => { if (isDragging) handleTouchMove(e); });
window.addEventListener('mouseup', () => { isDragging = false; });

// On-screen Buttons
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnBomb = document.getElementById('btn-bomb');

btnLeft.addEventListener('pointerdown', (e) => { e.preventDefault(); leftDown = true; });
btnLeft.addEventListener('pointerup', () => { leftDown = false; });
btnLeft.addEventListener('pointercancel', () => { leftDown = false; });

btnRight.addEventListener('pointerdown', (e) => { e.preventDefault(); rightDown = true; });
btnRight.addEventListener('pointerup', () => { rightDown = false; });
btnRight.addEventListener('pointercancel', () => { rightDown = false; });

btnBomb.addEventListener('click', useBomb);

function useBomb() {
  if (bombs <= 0 || gameState !== 'playing') return;
  bombs--;
  document.getElementById('txt-bombs').textContent = bombs;
  playSound('bomb');

  // Clear all enemy bullets
  enemyBullets = [];

  // Deal heavy damage to all enemies
  enemies.forEach(e => {
    e.hp -= 15;
    for (let i = 0; i < 12; i++) {
      particles.push({
        x: e.x,
        y: e.y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        color: '#f87171',
        life: 25,
        maxLife: 25
      });
    }
  });

  if (boss) {
    boss.hp -= 30;
  }

  showBanner("💥 MEGA BOMB BLAST! 💥", 60);
}

/* SHOOTING ENGINE */
let shootCooldown = 0;
function shootGuns() {
  if (gameState !== 'playing') return;
  playSound('shoot');

  if (tripleShotTimer > 0) {
    // Triple Spread
    bullets.push({ x: player.x, y: player.y - 18, vx: 0, vy: -9, color: '#38bdf8' });
    bullets.push({ x: player.x - 12, y: player.y - 14, vx: -2.2, vy: -8.5, color: '#fbbf24' });
    bullets.push({ x: player.x + 12, y: player.y - 14, vx: 2.2, vy: -8.5, color: '#fbbf24' });
  } else {
    // Dual Guns
    bullets.push({ x: player.x - 8, y: player.y - 16, vx: 0, vy: -9, color: '#38bdf8' });
    bullets.push({ x: player.x + 8, y: player.y - 16, vx: 0, vy: -9, color: '#38bdf8' });
  }
}

/* ENEMY SPAWNER */
let spawnTimer = 0;
function spawnEnemies(dt) {
  if (gameState !== 'playing') return;
  if (boss) return; // Boss stage active

  spawnTimer += dt;
  const spawnThreshold = stage === 1 ? 55 : (stage === 2 ? 45 : 35);

  if (spawnTimer >= spawnThreshold) {
    spawnTimer = 0;
    const rand = Math.random();

    if (rand < 0.6) {
      // Zero Fighter
      enemies.push({
        type: 'zero',
        x: 30 + Math.random() * (CW - 60),
        y: -30,
        w: 32,
        h: 30,
        hp: 2 + stage,
        speed: 1.8 + Math.random() * 0.8 + stage * 0.2,
        shootTimer: 40 + Math.random() * 60,
        sway: Math.random() * Math.PI * 2
      });
    } else {
      // Heavy Bomber
      enemies.push({
        type: 'bomber',
        x: 40 + Math.random() * (CW - 80),
        y: -40,
        w: 48,
        h: 42,
        hp: 6 + stage * 3,
        speed: 1.1 + stage * 0.15,
        shootTimer: 30 + Math.random() * 40,
        sway: Math.random() * Math.PI * 2
      });
    }
  }

  // Spawn Stage Boss after kills
  const bossKillReq = stage === 1 ? 12 : (stage === 2 ? 18 : 25);
  if (kills >= bossKillReq && !boss) {
    boss = {
      name: stage === 1 ? "YAMATO FLYING DREADNOUGHT" : (stage === 2 ? "SKY TITAN ZEUS" : "VOLCANO SUPREME FORTRESS"),
      x: CW / 2,
      y: -90,
      targetY: 70,
      w: 96,
      h: 70,
      hp: 60 + stage * 40,
      maxHp: 60 + stage * 40,
      speed: 1.2,
      shootTimer: 30,
      pattern: 0
    };
    playSound('powerup');
    showBanner("⚠️ WARNING: BOSS APPROACHING! ⚠️", 90);
  }
}

function showBanner(text, frames) {
  bannerText = text;
  bannerTimer = frames;
}

/* UPDATE LOGIC */
function update(dt) {
  if (bannerTimer > 0) bannerTimer -= dt;
  if (invulnerableTime > 0) invulnerableTime -= dt;
  if (tripleShotTimer > 0) tripleShotTimer -= dt;

  // Background Scroll
  clouds.forEach(c => {
    c.y += c.speed * dt;
    if (c.y - c.r > CH) {
      c.y = -c.r;
      c.x = Math.random() * CW;
    }
  });
  islands.forEach(isl => {
    isl.y += isl.speed * dt;
    if (isl.y - isl.h > CH) {
      isl.y = -isl.h;
      isl.x = Math.random() * (CW - 60) + 30;
    }
  });

  // Player Button Controls
  if (leftDown) {
    player.x = Math.max(22, player.x - player.speed * dt);
    player.tilt = -0.25;
  } else if (rightDown) {
    player.x = Math.min(CW - 22, player.x + player.speed * dt);
    player.tilt = 0.25;
  } else {
    player.tilt = 0;
  }

  // Continuous Auto-Fire
  shootCooldown += dt;
  if (shootCooldown >= 7) {
    shootCooldown = 0;
    shootGuns();
  }

  // Update Player Bullets
  bullets = bullets.filter(b => {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    return b.y > -20 && b.x > -10 && b.x < CW + 10;
  });

  // Update Enemy Bullets
  enemyBullets = enemyBullets.filter(eb => {
    eb.x += eb.vx * dt;
    eb.y += eb.vy * dt;

    // Check hit on player
    if (invulnerableTime <= 0 && gameState === 'playing') {
      const dist = Math.hypot(eb.x - player.x, eb.y - player.y);
      if (dist < 14) {
        takeDamage();
        return false;
      }
    }
    return eb.y < CH + 20 && eb.x > -20 && eb.x < CW + 20;
  });

  // Spawn & Update Enemies
  spawnEnemies(dt);

  enemies = enemies.filter(e => {
    e.y += e.speed * dt;
    e.sway += 0.04 * dt;
    e.x += Math.sin(e.sway) * (e.type === 'zero' ? 1.4 : 0.6) * dt;

    // Enemy Shooting
    e.shootTimer -= dt;
    if (e.shootTimer <= 0) {
      e.shootTimer = e.type === 'zero' ? 65 : 45;
      if (e.type === 'zero') {
        enemyBullets.push({ x: e.x, y: e.y + 14, vx: 0, vy: 3.8, color: '#f87171' });
      } else {
        enemyBullets.push({ x: e.x - 12, y: e.y + 16, vx: -0.8, vy: 3.2, color: '#f87171' });
        enemyBullets.push({ x: e.x + 12, y: e.y + 16, vx: 0.8, vy: 3.2, color: '#f87171' });
      }
    }

    // Bullet Collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (Math.abs(b.x - e.x) < e.w / 2 && Math.abs(b.y - e.y) < e.h / 2) {
        bullets.splice(i, 1);
        e.hp--;
        playSound('hit');

        // Spark FX
        particles.push({
          x: b.x,
          y: b.y,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          color: '#fbbf24',
          life: 12,
          maxLife: 12
        });

        if (e.hp <= 0) {
          onEnemyDestroyed(e.x, e.y, e.type);
          return false;
        }
      }
    }

    // Collision with Player Ship
    if (invulnerableTime <= 0 && gameState === 'playing') {
      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist < 26) {
        takeDamage();
        onEnemyDestroyed(e.x, e.y, e.type);
        return false;
      }
    }

    return e.y < CH + 50;
  });

  // Update Boss
  if (boss) {
    if (boss.y < boss.targetY) {
      boss.y += boss.speed * dt;
    } else {
      boss.x += Math.sin(Date.now() * 0.002) * 1.5 * dt;
    }

    boss.shootTimer -= dt;
    if (boss.shootTimer <= 0) {
      boss.shootTimer = 22;
      boss.pattern = (boss.pattern + 1) % 3;

      if (boss.pattern === 0) {
        // 5-way Bullet Fan
        for (let a = -0.4; a <= 0.4; a += 0.2) {
          enemyBullets.push({
            x: boss.x,
            y: boss.y + 30,
            vx: Math.sin(a) * 3.5,
            vy: Math.cos(a) * 3.5,
            color: '#ef4444'
          });
        }
      } else {
        // Dual Heavy Cannons
        enemyBullets.push({ x: boss.x - 30, y: boss.y + 25, vx: 0, vy: 4.2, color: '#f59e0b' });
        enemyBullets.push({ x: boss.x + 30, y: boss.y + 25, vx: 0, vy: 4.2, color: '#f59e0b' });
      }
    }

    // Boss Bullet Hit
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (Math.abs(b.x - boss.x) < boss.w / 2 && Math.abs(b.y - boss.y) < boss.h / 2) {
        bullets.splice(i, 1);
        boss.hp--;
        playSound('hit');

        if (boss.hp <= 0) {
          onBossDefeated();
          boss = null;
          break;
        }
      }
    }
  }

  // Update Powerups
  powerups = powerups.filter(p => {
    p.y += 1.4 * dt;
    const dist = Math.hypot(p.x - player.x, p.y - player.y);
    if (dist < 26) {
      applyPowerup(p.type);
      return false;
    }
    return p.y < CH + 30;
  });

  // Update Particles
  particles = particles.filter(pt => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    return pt.life > 0;
  });

  // Combo decay
  if (Date.now() - lastKillTime > 2500 && combo > 1) {
    combo = 1;
    document.getElementById('txt-combo').textContent = 'x1';
  }
}

function takeDamage() {
  hp--;
  invulnerableTime = 70; // ~1.2s shield
  playSound('hit');
  updateStatsUI();

  if (hp <= 0) {
    onGameOver();
  }
}

function onEnemyDestroyed(x, y, type) {
  playSound('explode');
  kills++;
  const killScore = (type === 'zero' ? 20 : 50) * combo;
  score += killScore;

  // Combo Streak
  if (Date.now() - lastKillTime < 2500) {
    combo = Math.min(10, combo + 1);
    if (combo > maxCombo) maxCombo = combo;
  } else {
    combo = 1;
  }
  lastKillTime = Date.now();

  // Explosion Particles
  for (let i = 0; i < 14; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      color: ['#fbbf24', '#f87171', '#ef4444', '#f59e0b'][Math.floor(Math.random() * 4)],
      life: 20 + Math.random() * 10,
      maxLife: 30
    });
  }

  // Powerup Drop Chance (18%)
  if (Math.random() < 0.18) {
    const types = ['triple', 'repair', 'bomb', 'star'];
    powerups.push({
      x: x,
      y: y,
      type: types[Math.floor(Math.random() * types.length)]
    });
  }

  updateStatsUI();
}

function onBossDefeated() {
  playSound('powerup');
  score += 1000 * stage;
  bombs = Math.min(3, bombs + 1);
  document.getElementById('txt-bombs').textContent = bombs;

  if (stage < 3) {
    stage++;
    kills = 0;
    showBanner("🎉 STAGE " + (stage - 1) + " CLEARED! ADVANCING TO STAGE " + stage + " 🎉", 90);
  } else {
    gameState = 'victory';
    showGameOver(true);
  }
  updateStatsUI();
}

function applyPowerup(type) {
  playSound('powerup');
  if (type === 'triple') {
    tripleShotTimer = 400; // ~6.5s
    showBanner("⚡ TRIPLE CANNON ACTIVE! ⚡", 45);
  } else if (type === 'repair') {
    hp = Math.min(maxHp, hp + 1);
    showBanner("❤️ HP REPAIRED +1! ❤️", 45);
  } else if (type === 'bomb') {
    bombs = Math.min(3, bombs + 1);
    document.getElementById('txt-bombs').textContent = bombs;
    showBanner("💣 +1 MEGA BOMB! 💣", 45);
  } else if (type === 'star') {
    score += 150 * combo;
    showBanner("⭐ +150 MEDAL BONUS! ⭐", 45);
  }
  updateStatsUI();
}

function updateStatsUI() {
  const hpStr = '❤️'.repeat(Math.max(0, hp)) + '🖤'.repeat(Math.max(0, maxHp - hp));
  document.getElementById('txt-hp').textContent = hpStr || '🖤🖤🖤';
  document.getElementById('txt-stage').textContent = stage + ' / 3';
  document.getElementById('txt-combo').textContent = 'x' + combo;
  document.getElementById('txt-score').textContent = score;

  if (score > bestScore) {
    bestScore = score;
    safeSet('1945_best', bestScore);
  }
}

function onGameOver() {
  gameState = 'gameover';
  playSound('gameover');
  showGameOver(false);
}

function showGameOver(isVictory) {
  const modal = document.getElementById('overlay-gov');
  document.getElementById('gov-icon').textContent = isVictory ? '🏆' : '💥';
  document.getElementById('gov-title').textContent = isVictory ? 'VICTORY! WAR WON!' : 'MISSION FAILED';
  document.getElementById('gov-title').style.color = isVictory ? '#4ade80' : '#f87171';
  document.getElementById('gov-msg').textContent = isVictory ? 'Selamat! Seluruh armada musuh dihancurkan!' : 'Pesawatmu tertembak jatuh!';
  document.getElementById('gov-score').textContent = score;
  document.getElementById('gov-kills').textContent = kills;
  document.getElementById('gov-max-combo').textContent = maxCombo + 'x';
  document.getElementById('gov-best').textContent = bestScore;
  modal.classList.add('show');
}

function restartGame() {
  hp = 3;
  score = 0;
  stage = 1;
  kills = 0;
  combo = 1;
  maxCombo = 1;
  bombs = 2;
  invulnerableTime = 0;
  tripleShotTimer = 0;
  gameState = 'playing';
  boss = null;
  bullets = [];
  enemyBullets = [];
  enemies = [];
  particles = [];
  powerups = [];
  player.x = CW / 2;
  player.y = CH - 60;
  document.getElementById('txt-bombs').textContent = bombs;
  document.getElementById('overlay-gov').classList.remove('show');
  document.getElementById('overlay-rules').classList.remove('show');
  updateStatsUI();
}

/* RENDER ENGINE */
function render() {
  ctx.clearRect(0, 0, CW, CH);

  // Background Theme based on Stage
  if (stage === 1) {
    // Pacific Blue Ocean
    ctx.fillStyle = '#0a2342';
    ctx.fillRect(0, 0, CW, CH);
  } else if (stage === 2) {
    // Stormy Night Sky
    ctx.fillStyle = '#060d1a';
    ctx.fillRect(0, 0, CW, CH);
  } else {
    // Volcano Fortress Crimson Sky
    ctx.fillStyle = '#1c0808';
    ctx.fillRect(0, 0, CW, CH);
  }

  // Draw Islands (Stage 1 & 2)
  islands.forEach(isl => {
    ctx.fillStyle = stage === 3 ? '#3f1515' : '#14532d';
    ctx.beginPath();
    ctx.ellipse(isl.x, isl.y, isl.w / 2, isl.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = stage === 3 ? '#5c1e1e' : '#166534';
    ctx.beginPath();
    ctx.ellipse(isl.x - 4, isl.y - 3, isl.w / 3, isl.h / 3, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Draw Clouds
  clouds.forEach(c => {
    ctx.fillStyle = stage === 2 ? 'rgba(30,41,59,0.45)' : (stage === 3 ? 'rgba(76,29,29,0.35)' : 'rgba(255,255,255,0.12)');
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.arc(c.x + c.r * 0.5, c.y - 4, c.r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Draw Powerups
  powerups.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.shadowBlur = 10;
    ctx.shadowColor = p.type === 'repair' ? '#ef4444' : (p.type === 'triple' ? '#38bdf8' : '#fbbf24');
    ctx.fillStyle = p.type === 'repair' ? '#ef4444' : (p.type === 'triple' ? '#0284c7' : '#d97706');
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.type === 'repair' ? '❤️' : (p.type === 'triple' ? '⚡' : (p.type === 'bomb' ? '💣' : '⭐')), 0, 0);
    ctx.restore();
  });

  // Draw Enemies
  enemies.forEach(e => {
    ctx.save();
    ctx.translate(e.x, e.y);

    if (e.type === 'zero') {
      // Zero Fighter (Green & Red Camo)
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(-14, -8);
      ctx.lineTo(-4, -14);
      ctx.lineTo(4, -14);
      ctx.lineTo(14, -8);
      ctx.closePath();
      ctx.fill();
      // Red Rising Sun Decal
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Heavy Bomber (Gray Armor)
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(-22, -10);
      ctx.lineTo(-8, -18);
      ctx.lineTo(8, -18);
      ctx.lineTo(22, -10);
      ctx.closePath();
      ctx.fill();
      // Wing engines
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-16, -14, 6, 12);
      ctx.fillRect(10, -14, 6, 12);
    }
    ctx.restore();
  });

  // Draw Boss
  if (boss) {
    ctx.save();
    ctx.translate(boss.x, boss.y);
    // Boss Main Hull
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(-44, -14);
    ctx.lineTo(-20, -32);
    ctx.lineTo(20, -32);
    ctx.lineTo(44, -14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Boss Cockpit & Cannons
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-10, -8, 20, 12);

    // Boss HP Bar
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(-35, -42, 70, 6);
    const hpPct = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = hpPct > 0.3 ? '#ef4444' : '#f59e0b';
    ctx.fillRect(-35, -42, 70 * hpPct, 6);
    ctx.restore();
  }

  // Draw Player Bullets
  bullets.forEach(b => {
    ctx.fillStyle = b.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = b.color;
    ctx.fillRect(b.x - 2, b.y - 6, 4, 12);
    ctx.shadowBlur = 0;
  });

  // Draw Enemy Bullets
  enemyBullets.forEach(eb => {
    ctx.fillStyle = eb.color;
    ctx.shadowBlur = 6;
    ctx.shadowColor = eb.color;
    ctx.beginPath();
    ctx.arc(eb.x, eb.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  // Draw Player Fighter (1945 Warplane)
  if (invulnerableTime % 8 < 4) {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.tilt);

    // Propeller Thruster Trail
    ctx.fillStyle = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#38bdf8';
    ctx.fillRect(-3, 16, 6, 10 + Math.random() * 6);
    ctx.shadowBlur = 0;

    // Wings
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-18, 10);
    ctx.lineTo(-6, 16);
    ctx.lineTo(6, 16);
    ctx.lineTo(18, 10);
    ctx.closePath();
    ctx.fill();

    // Fuselage
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(-5, -4);
    ctx.lineTo(-4, 16);
    ctx.lineTo(4, 16);
    ctx.lineTo(5, -4);
    ctx.closePath();
    ctx.fill();

    // Blue Cockpit Canopy
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.ellipse(0, -2, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shield Halo if Invulnerable
    if (invulnerableTime > 0) {
      ctx.strokeStyle = 'rgba(56,189,248,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw Particles
  particles.forEach(pt => {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // Draw Stage Banner Overlay
  if (bannerTimer > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, CH / 2 - 24, CW, 48);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bannerText, CW / 2, CH / 2);
  }
}

/* MAIN GAME LOOP */
let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(2.0, (now - lastTime) / 16.67);
  lastTime = now;

  if (gameState === 'playing') {
    update(dt);
  }
  render();
  requestAnimationFrame(gameLoop);
}

// BIND CONTROL BUTTONS & MODAL LISTENERS DIRECTLY
document.getElementById('btn-restart').addEventListener('click', restartGame);
document.getElementById('btn-sound').addEventListener('click', toggleSound);
document.getElementById('btn-rules').addEventListener('click', () => {
  document.getElementById('overlay-rules').classList.add('show');
});
document.getElementById('btn-close-rules').addEventListener('click', () => {
  document.getElementById('overlay-rules').classList.remove('show');
});
document.getElementById('btn-gov-restart').addEventListener('click', restartGame);

// Global Attachments
window.restartGame = restartGame;
window.toggleSound = toggleSound;

// Initialize & Launch Loop
updateStatsUI();
requestAnimationFrame(gameLoop);
</script>
</body>
</html>`;
}

async function handler(m, extra) {
  try {
    const sock = extra.sock || extra.conn;
    const chatJid = m.key?.remoteJid || m.chat;
    const playerName = m.pushName || "Pilot";

    if (m.react) await m.react("✈️");

    const gameHTML = generateSpacePlaneHTML(playerName);

    const rich = new AIRich(sock);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `✈️ *1945 AIR FORCE — COMBAT SHOOTER*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 Pilot: *${playerName}*\n` +
        `🎮 Mode: *1945 Vertical Arcade 3D*\n\n` +
        `💡 *Cara Main:*\n` +
        `• Sentuh & geser pesawat di layar / tombol ◀ ▶\n` +
        `• Tembak jatuh musuh & kumpulkan medali ⭐\n` +
        `• Gunakan 💣 BOM untuk ledakan darurat!\n` +
        `• Kalahkan Mega Boss di tiap stage!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ Powered by MZKYZAK Bot`,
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

    if (m.react) await m.react("✅");
  } catch (error) {
    te(error, { m, sock: extra.sock || extra.conn }, "[PESAWAT]");
  }
}

export default {
  config,
  handler,
  command: ["pesawat", "spaceship", "shooter", "spaceplane", "1945", "airforce", "plane"],
  alias: ["spaceship", "shooter", "spaceplane", "1945", "airforce", "plane"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
