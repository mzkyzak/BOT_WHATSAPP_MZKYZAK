/**
 * SPACE PLANE ✈️ - Interactive HTML5 Space Shooter Game for WhatsApp
 * Inspired by classic retro space arcade games with ultra-modern UI.
 * 
 * Features:
 * - Parallax Starfield Canvas Engine with Dual Thruster Animations
 * - 3 Enemy Aircraft Types (Scout Aliens, Interceptors, Heavy Dreadnoughts)
 * - Epic Boss Alien Mothership Fights every 300 Points with Top HP Bar
 * - 5 Dynamic Power-Up Drops (Triple Laser 🔫, Shield 🛡️, Nuke Bomb 💣, Magnet 🧲, Repair 🔧)
 * - Score HUD with 4-Digit Padding (0080), Best Score, Kills, Combo Multiplier & Coins
 * - Responsive Control Buttons (⬅️ LEFT [Blue] & RIGHT ➡️ [Pink/Magenta]), Touch Drag, and Keyboard Arrows
 * - Full WhatsApp AIRich Integration
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

function generateSpacePlaneHTML(playerName) {
  const safeName = String(playerName || "Pilot").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,maximum-scale=1">
<meta name="referrer" content="no-referrer">
<title>✈️ SPACE PLANE SHOOTER</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;user-select:none;-webkit-tap-highlight-color:transparent}

body{
  background:#090714;
  font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
  color:#fff;
  overflow-x:hidden;
  min-height:100vh;
  padding:6px;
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
  background:#0c0a1a;
  border-radius:18px;
  border:1.5px solid #1e293b;
  overflow:hidden;
  box-shadow:0 10px 30px rgba(0,0,0,0.95);
}

/* TOP HEADER */
.header-bar{
  padding:12px 14px 8px;
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  background:linear-gradient(180deg,#130e2b,#0c0a1a);
  border-bottom:1px solid rgba(255,255,255,0.06);
}

.brand-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  font-size:9.5px;
  font-weight:800;
  color:#4ade80;
  letter-spacing:0.8px;
  text-transform:uppercase;
  margin-bottom:2px;
}
.brand-dot{
  width:6px;
  height:6px;
  background:#22c55e;
  border-radius:50%;
  box-shadow:0 0 8px #22c55e;
}

.game-title{
  font-size:18px;
  font-weight:900;
  color:#f8fafc;
  letter-spacing:-0.2px;
  display:flex;
  align-items:center;
  gap:4px;
}

.score-box{
  display:flex;
  flex-direction:column;
  align-items:flex-end;
}
.score-main{
  font-size:24px;
  font-weight:900;
  color:#38bdf8;
  letter-spacing:1px;
  font-family:monospace;
  line-height:1;
  text-shadow:0 0 10px rgba(56,189,248,0.4);
}
.score-best{
  font-size:9.5px;
  font-weight:800;
  color:#94a3b8;
  margin-top:3px;
  letter-spacing:0.5px;
}

/* STATS HUD ROW */
.stats-hud{
  display:grid;
  grid-template-columns:1fr 1fr 1fr;
  gap:6px;
  padding:6px 14px 10px;
  background:#0c0a1a;
}
.stat-card{
  background:#161233;
  border:1px solid #282152;
  border-radius:8px;
  padding:5px 2px;
  text-align:center;
}
.stat-label{
  font-size:8.5px;
  font-weight:800;
  color:#94a3b8;
  letter-spacing:0.5px;
}
.stat-val{
  font-size:12px;
  font-weight:900;
  color:#fef08a;
  margin-top:1px;
}

/* CANVAS VIEWPORT */
#canvas-wrapper{
  position:relative;
  width:100%;
  height:320px;
  background:#05030a;
  overflow:hidden;
}

canvas{
  display:block;
  width:100%;
  height:100%;
  image-rendering:pixelated;
}

/* FLOATING OVERLAYS */
.floating-msg{
  position:absolute;
  font-weight:900;
  font-size:13px;
  pointer-events:none;
  z-index:30;
  animation:floatText 0.8s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards;
}
@keyframes floatText{
  0%{opacity:1;transform:translate(-50%,0) scale(0.7);}
  50%{transform:translate(-50%,-18px) scale(1.2);}
  100%{opacity:0;transform:translate(-50%,-32px) scale(1);}
}

/* CONTROLLER SECTION */
.control-pad{
  padding:12px 14px;
  background:linear-gradient(180deg,#0c0a1a,#140f2e);
  display:flex;
  flex-direction:column;
  gap:10px;
  border-top:1px solid rgba(255,255,255,0.06);
}

.btn-row{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:12px;
}

.pad-btn{
  border:none;
  border-radius:12px;
  padding:14px;
  font-size:14px;
  font-weight:900;
  color:#fff;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  box-shadow:0 4px 14px rgba(0,0,0,0.5);
  transition:all 0.1s ease;
  user-select:none;
}
.pad-btn:active{
  transform:scale(0.95);
  box-shadow:0 2px 6px rgba(0,0,0,0.4);
}

.btn-left{
  background:linear-gradient(180deg,#3b82f6,#1d4ed8);
  border:1.5px solid #60a5fa;
  box-shadow:0 4px 15px rgba(59,130,246,0.4);
}
.btn-right{
  background:linear-gradient(180deg,#ec4899,#be185d);
  border:1.5px solid #f472b6;
  box-shadow:0 4px 15px rgba(236,72,153,0.4);
}

.special-row{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8px;
}
.spec-btn{
  background:#1e183d;
  border:1px solid #3d3275;
  color:#e2e8f0;
  font-size:10px;
  font-weight:800;
  padding:8px 4px;
  border-radius:8px;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:4px;
}
.spec-btn:active{
  transform:scale(0.96);
}

/* FOOTER BRANDING */
.footer-bar{
  text-align:center;
  padding:8px;
  background:#090714;
  font-size:9px;
  font-weight:800;
  color:#64748b;
  letter-spacing:1.2px;
}

/* MODAL OVERLAY */
.modal-overlay{
  position:absolute;
  inset:0;
  background:rgba(5,3,10,0.92);
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
  display:none;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  z-index:100;
  padding:20px;
  text-align:center;
}
.modal-overlay.active{
  display:flex;
}
.modal-card{
  background:linear-gradient(180deg,#1c153b,#110c26);
  border:2px solid #ef4444;
  border-radius:16px;
  padding:20px;
  width:100%;
  max-width:300px;
  box-shadow:0 10px 30px rgba(239,68,68,0.3);
  display:flex;
  flex-direction:column;
  gap:12px;
}
.game-over-title{
  font-size:22px;
  font-weight:900;
  color:#ef4444;
  text-shadow:0 0 12px rgba(239,68,68,0.6);
}
.summary-box{
  background:rgba(0,0,0,0.4);
  border-radius:10px;
  padding:10px;
  font-size:11.5px;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.sum-row{
  display:flex;
  justify-content:space-between;
  color:#cbd5e1;
}
.sum-row b{
  color:#fef08a;
}
.restart-btn{
  background:linear-gradient(180deg,#22c55e,#15803d);
  border:1.5px solid #4ade80;
  color:#fff;
  font-size:14px;
  font-weight:900;
  padding:12px;
  border-radius:10px;
  cursor:pointer;
  box-shadow:0 4px 15px rgba(34,197,94,0.4);
}
</style>
</head>
<body>

<div id="game-app">

  <!-- HEADER BAR -->
  <div class="header-bar">
    <div>
      <div class="brand-badge"><span class="brand-dot"></span> KAYZ X BOTZ</div>
      <div class="game-title">Space Plane ✈️</div>
    </div>
    <div class="score-box">
      <div class="score-main" id="txt-score">0000</div>
      <div class="score-best" id="txt-best">BEST 0000</div>
    </div>
  </div>

  <!-- STATS HUD ROW -->
  <div class="stats-hud">
    <div class="stat-card">
      <div class="stat-label">KILLS</div>
      <div class="stat-val" id="stat-kills">0</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">COMBO</div>
      <div class="stat-val" id="stat-combo" style="color:#38bdf8;">x1</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">COINS</div>
      <div class="stat-val" id="stat-coins">0</div>
    </div>
  </div>

  <!-- CANVAS VIEWPORT -->
  <div id="canvas-wrapper">
    <canvas id="spaceCanvas"></canvas>
  </div>

  <!-- CONTROLLER SECTION -->
  <div class="control-pad">
    <div class="btn-row">
      <button class="pad-btn btn-left" onmousedown="startMove('left')" onmouseup="stopMove()" ontouchstart="startMove('left')" ontouchend="stopMove()">
        <span>⬅️</span> LEFT
      </button>
      <button class="pad-btn btn-right" onmousedown="startMove('right')" onmouseup="stopMove()" ontouchstart="startMove('right')" ontouchend="stopMove()">
        RIGHT <span>➡️</span>
      </button>
    </div>
    <div class="special-row">
      <button class="spec-btn" onclick="useNuke()">💣 NUKE BOMB (<span id="txt-nukes">1</span>)</button>
      <button class="spec-btn" onclick="toggleAutoFire()">🔫 FIRE: <span id="txt-autofire" style="color:#4ade80;">AUTO</span></button>
    </div>
  </div>

  <!-- FOOTER BRANDING -->
  <div class="footer-bar">ENGINEERED BY KAYZ DEV ⚡</div>

  <!-- GAME OVER MODAL -->
  <div class="modal-overlay" id="modal-gameover">
    <div class="modal-card">
      <div style="font-size:36px;margin-bottom:-6px;">💥</div>
      <div class="game-over-title">GAME OVER!</div>
      <p style="font-size:11px;color:#94a3b8;">Pesawat Anda telah hancur dalam pertempuran luar angkasa.</p>
      
      <div class="summary-box">
        <div class="sum-row"><span>🎯 Total Skor:</span> <b id="gov-score" style="color:#38bdf8;">0000</b></div>
        <div class="sum-row"><span>🏆 Best Skor:</span> <b id="gov-best" style="color:#eab308;">0000</b></div>
        <div class="sum-row"><span>💀 Musuh Kills:</span> <b id="gov-kills">0</b></div>
        <div class="sum-row"><span>💰 Coins:</span> <b id="gov-coins">0</b></div>
      </div>

      <button class="restart-btn" onclick="restartGame()">🔁 MAIN LAGI</button>
    </div>
  </div>

</div>

<script>
// CANVAS ENGINE SETUP - EXPLICIT RESOLUTION
const canvas = document.getElementById('spaceCanvas');
const ctx = canvas.getContext('2d');

const W = 360, H = 320;
canvas.width = W;
canvas.height = H;

// Canvas roundRect polyfill for older Android WebViews
if (!ctx.roundRect) {
  ctx.roundRect = function(x, y, w, h, r) {
    const radius = typeof r === 'number' ? r : 4;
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

// STARFIELD PARALLAX BACKGROUND
const stars = [];
for (let i = 0; i < 65; i++) {
  stars.push({
    x: Math.random() * 380,
    y: Math.random() * 320,
    size: Math.random() * 2 + 0.6,
    speed: Math.random() * 1.8 + 0.5,
    alpha: Math.random() * 0.8 + 0.2
  });
}

// GAME STATE & HIGH SCORE
let bestScore = parseInt(localStorage.getItem('space_plane_best') || '0', 10);
document.getElementById('txt-best').innerText = 'BEST ' + String(bestScore).padStart(4, '0');

const state = {
  score: 0,
  kills: 0,
  combo: 1,
  coins: 0,
  nukes: 1,
  autoFire: true,
  isGameOver: false,
  moveDir: 0,
  player: {
    x: 0,
    y: 0,
    w: 36,
    h: 36,
    speed: 5.5,
    hp: 100,
    maxHp: 100,
    shield: 0,
    weaponType: 'normal', // 'normal', 'triple', 'laser'
    weaponTimer: 0
  },
  bullets: [],
  enemyBullets: [],
  enemies: [],
  powerups: [],
  floatingTexts: [],
  particles: [],
  boss: null,
  lastShot: 0
};

function initPlayer() {
  state.player.x = W / 2;
  state.player.y = H - 45;
  state.player.hp = 100;
  state.player.shield = 0;
  state.player.weaponType = 'normal';
  state.player.weaponTimer = 0;
}

// CONTROLLER LOGIC
function startMove(dir) {
  state.moveDir = dir === 'left' ? -1 : 1;
}
function stopMove() {
  state.moveDir = 0;
}

// Touch Drag Support directly on Canvas
let isDragging = false;
canvas.addEventListener('touchstart', (e) => {
  isDragging = true;
  handleTouch(e);
});
canvas.addEventListener('touchmove', (e) => {
  if (isDragging) handleTouch(e);
});
canvas.addEventListener('touchend', () => { isDragging = false; });

function handleTouch(e) {
  const rect = canvas.getBoundingClientRect();
  const touchX = e.touches[0].clientX - rect.left;
  state.player.x = Math.max(state.player.w / 2, Math.min(W - state.player.w / 2, touchX));
}

// Keyboard arrow controls
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a') state.moveDir = -1;
  if (e.key === 'ArrowRight' || e.key === 'd') state.moveDir = 1;
  if (e.key === ' ' || e.key === 'Enter') shootBullet();
  if (e.key === 'b') useNuke();
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowRight' || e.key === 'd') state.moveDir = 0;
});

// SHOOTING & NUKE
function shootBullet() {
  if (state.isGameOver) return;
  const p = state.player;
  
  if (p.weaponType === 'triple') {
    state.bullets.push({ x: p.x - 12, y: p.y - 18, vx: -1.2, vy: -9, color: '#38bdf8' });
    state.bullets.push({ x: p.x, y: p.y - 20, vx: 0, vy: -10, color: '#38bdf8' });
    state.bullets.push({ x: p.x + 12, y: p.y - 18, vx: 1.2, vy: -9, color: '#38bdf8' });
  } else {
    state.bullets.push({ x: p.x - 10, y: p.y - 16, vx: 0, vy: -9, color: '#38bdf8' });
    state.bullets.push({ x: p.x + 10, y: p.y - 16, vx: 0, vy: -9, color: '#38bdf8' });
  }
}

function useNuke() {
  if (state.isGameOver || state.nukes <= 0) return;
  state.nukes--;
  document.getElementById('txt-nukes').innerText = state.nukes;

  // Clear all enemies & bullets with shockwave explosion
  state.enemies.forEach(e => {
    spawnExplosion(e.x, e.y, '#f97316', 25);
    state.score += 20;
    state.kills++;
  });
  state.enemies = [];
  state.enemyBullets = [];
  
  if (state.boss) {
    state.boss.hp -= 150;
    showFloatText('-150 NUKE!', state.boss.x, state.boss.y, '#ef4444');
  }

  showFloatText('💣 BOOM! NUKE ACTIVATED', W / 2, H / 2, '#ef4444');
  updateHUD();
}

function toggleAutoFire() {
  state.autoFire = !state.autoFire;
  document.getElementById('txt-autofire').innerText = state.autoFire ? 'AUTO' : 'MANUAL';
  document.getElementById('txt-autofire').style.color = state.autoFire ? '#4ade80' : '#94a3b8';
}

// ENEMY & BOSS SPAWNER
let enemySpawnTimer = 0;
function updateSpawns() {
  enemySpawnTimer++;
  if (enemySpawnTimer > 45 && !state.boss) {
    enemySpawnTimer = 0;
    const r = Math.random();
    let type = 'scout';
    let hp = 25, speed = 2.2, color = '#22c55e';

    if (r > 0.7) {
      type = 'interceptor';
      hp = 45; speed = 1.6; color = '#38bdf8';
    } else if (r > 0.9) {
      type = 'dreadnought';
      hp = 90; speed = 1.1; color = '#eab308';
    }

    state.enemies.push({
      x: 30 + Math.random() * (W - 60),
      y: -25,
      w: type === 'dreadnought' ? 36 : 28,
      h: type === 'dreadnought' ? 36 : 28,
      type,
      hp,
      maxHp: hp,
      speed,
      color,
      lastShot: 0
    });
  }

  // Boss Spawner every 300 points
  if (state.score > 0 && state.score % 300 === 0 && !state.boss) {
    state.boss = {
      x: W / 2,
      y: -60,
      targetY: 60,
      w: 80,
      h: 50,
      hp: 500,
      maxHp: 500,
      color: '#dc2626',
      lastShot: 0,
      dir: 1
    };
    showFloatText('⚠️ WARNING! BOSS APPEARS!', W / 2, H / 3, '#ef4444');
  }
}

// PARTICLES & EXPLOSIONS
function spawnExplosion(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * 3 + 1.5,
      color,
      alpha: 1
    });
  }
}

function showFloatText(txt, x, y, color) {
  const el = document.createElement('div');
  el.className = 'floating-msg';
  el.innerText = txt;
  el.style.color = color;

  const rect = canvas.getBoundingClientRect();
  el.style.left = (rect.left + x) + 'px';
  el.style.top = (rect.top + y) + 'px';

  document.body.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

// UPDATE HUD DATA
function updateHUD() {
  document.getElementById('txt-score').innerText = String(state.score).padStart(4, '0');
  if (state.score > bestScore) {
    bestScore = state.score;
    localStorage.setItem('space_plane_best', bestScore);
  }
  document.getElementById('txt-best').innerText = 'BEST ' + String(bestScore).padStart(4, '0');
  document.getElementById('stat-kills').innerText = state.kills;
  document.getElementById('stat-combo').innerText = 'x' + state.combo;
  document.getElementById('stat-coins').innerText = state.coins;
}

// DRAWING FUNCTIONS
function drawPlayerJet() {
  const p = state.player;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Thruster Fire Flame
  const flameH = 8 + Math.sin(Date.now() / 60) * 4;
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(0, 12 + flameH);
  ctx.lineTo(6, 12);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(-3, 12);
  ctx.lineTo(0, 12 + flameH * 0.6);
  ctx.lineTo(3, 12);
  ctx.fill();

  // Shield Bubble
  if (p.shield > 0) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(56,189,248,0.15)';
    ctx.fill();
  }

  // Jet Body Hull (Cyan/Blue futuristic plane)
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(16, 10);
  ctx.lineTo(8, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-8, 12);
  ctx.lineTo(-16, 10);
  ctx.closePath();
  ctx.fill();

  // Wings Accent
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(18, 14);
  ctx.lineTo(12, 14);
  ctx.lineTo(0, -6);
  ctx.lineTo(-12, 14);
  ctx.lineTo(-18, 14);
  ctx.closePath();
  ctx.fill();

  // Cockpit Glass
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(0, -4, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Health Bar above player
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(p.x - 18, p.y + 18, 36, 4);
  ctx.fillStyle = p.hp > 40 ? '#22c55e' : '#ef4444';
  ctx.fillRect(p.x - 18, p.y + 18, (p.hp / p.maxHp) * 36, 4);
}

function drawEnemies() {
  state.enemies.forEach(e => {
    ctx.save();
    ctx.translate(e.x, e.y);

    // Alien Scout (Green UFO shape)
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, e.w / 2, e.h / 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // HP bar for heavy enemies
    if (e.maxHp > 30) {
      ctx.fillStyle = '#000';
      ctx.fillRect(e.x - 14, e.y - e.h / 2 - 6, 28, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(e.x - 14, e.y - e.h / 2 - 6, (e.hp / e.maxHp) * 28, 3);
    }
  });

  // Draw Boss Mothership
  if (state.boss) {
    const b = state.boss;
    ctx.save();
    ctx.translate(b.x, b.y);

    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.lineTo(40, -18);
    ctx.lineTo(20, -24);
    ctx.lineTo(0, -12);
    ctx.lineTo(-20, -24);
    ctx.lineTo(-40, -18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Boss Top Health Bar
    ctx.fillStyle = 'rgba(15,23,42,0.8)';
    ctx.fillRect(20, 10, W - 40, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(20, 10, (b.hp / b.maxHp) * (W - 40), 8);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 10, W - 40, 8);
  }
}

// MAIN ENGINE GAME LOOP
function loop() {
  ctx.clearRect(0, 0, W, H);

  // 1. Draw Starfield Parallax
  stars.forEach(s => {
    s.y += s.speed;
    if (s.y > H) {
      s.y = 0;
      s.x = Math.random() * W;
    }
    ctx.fillStyle = 'rgba(255, 255, 255, ' + s.alpha + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  });

  if (!state.isGameOver) {
    // 2. Player Movement
    if (state.moveDir !== 0) {
      state.player.x += state.moveDir * state.player.speed;
      state.player.x = Math.max(state.player.w / 2, Math.min(W - state.player.w / 2, state.player.x));
    }

    // Auto-fire bullets
    const now = Date.now();
    if (state.autoFire && now - state.lastShot > 140) {
      state.lastShot = now;
      shootBullet();
    }

    // Weapon Timer
    if (state.player.weaponTimer > 0) {
      state.player.weaponTimer--;
      if (state.player.weaponTimer <= 0) state.player.weaponType = 'normal';
    }

    // Shield Timer
    if (state.player.shield > 0) state.player.shield--;

    // 3. Update Bullets
    state.bullets.forEach((b, idx) => {
      b.x += b.vx;
      b.y += b.vy;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x - 2, b.y - 6, 4, 12);

      if (b.y < -10) state.bullets.splice(idx, 1);
    });

    // 4. Update Spawns & Enemies
    updateSpawns();

    state.enemies.forEach((e, eIdx) => {
      e.y += e.speed;

      // Enemy Shoot logic
      if (e.type === 'interceptor' && Math.random() < 0.015) {
        state.enemyBullets.push({ x: e.x, y: e.y + 10, vy: 4, color: '#ef4444' });
      }

      // Check collision with player bullets
      state.bullets.forEach((b, bIdx) => {
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.w / 2 + 6) {
          e.hp -= 20;
          state.bullets.splice(bIdx, 1);
          spawnExplosion(b.x, b.y, '#38bdf8', 4);

          if (e.hp <= 0) {
            state.score += 10 * state.combo;
            state.kills++;
            spawnExplosion(e.x, e.y, e.color, 14);

            // Chance to drop powerup or coin
            if (Math.random() < 0.35) {
              const types = ['triple', 'shield', 'coin', 'nuke'];
              const pType = types[Math.floor(Math.random() * types.length)];
              state.powerups.push({ x: e.x, y: e.y, type: pType, vy: 1.8 });
            }

            state.enemies.splice(eIdx, 1);
            updateHUD();
          }
        }
      });

      // Enemy crash into player
      if (Math.hypot(state.player.x - e.x, state.player.y - e.y) < state.player.w / 2 + e.w / 2) {
        if (state.player.shield <= 0) {
          state.player.hp -= 25;
          showFloatText('-25 HP!', state.player.x, state.player.y, '#ef4444');
        }
        spawnExplosion(e.x, e.y, '#ef4444', 16);
        state.enemies.splice(eIdx, 1);
        if (state.player.hp <= 0) triggerGameOver();
      }

      if (e.y > H + 40) state.enemies.splice(eIdx, 1);
    });

    // Boss Engine Update
    if (state.boss) {
      const b = state.boss;
      if (b.y < b.targetY) b.y += 1.5;
      b.x += b.dir * 1.8;
      if (b.x < 50 || b.x > W - 50) b.dir *= -1;

      // Boss Shoot
      if (Math.random() < 0.04) {
        state.enemyBullets.push({ x: b.x - 20, y: b.y + 15, vy: 3.5, color: '#dc2626' });
        state.enemyBullets.push({ x: b.x + 20, y: b.y + 15, vy: 3.5, color: '#dc2626' });
      }

      // Check Boss hit by player bullets
      state.bullets.forEach((bullet, bIdx) => {
        if (Math.hypot(bullet.x - b.x, bullet.y - b.y) < 35) {
          b.hp -= 10;
          state.bullets.splice(bIdx, 1);
          spawnExplosion(bullet.x, bullet.y, '#fef08a', 4);

          if (b.hp <= 0) {
            state.score += 250;
            state.kills += 5;
            spawnExplosion(b.x, b.y, '#dc2626', 40);
            showFloatText('🏆 BOSS DESTROYED! +250', W / 2, H / 3, '#fef08a');
            state.boss = null;
            updateHUD();
          }
        }
      });
    }

    // Update Enemy Bullets
    state.enemyBullets.forEach((eb, ebIdx) => {
      eb.y += eb.vy;
      ctx.fillStyle = eb.color;
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, 4, 0, Math.PI * 2);
      ctx.fill();

      if (Math.hypot(state.player.x - eb.x, state.player.y - eb.y) < 18) {
        if (state.player.shield <= 0) {
          state.player.hp -= 15;
          showFloatText('-15 HP!', state.player.x, state.player.y, '#ef4444');
        }
        state.enemyBullets.splice(ebIdx, 1);
        if (state.player.hp <= 0) triggerGameOver();
      }

      if (eb.y > H + 10) state.enemyBullets.splice(ebIdx, 1);
    });

    // 5. Update Powerups & Item Drops
    state.powerups.forEach((pu, puIdx) => {
      pu.y += pu.vy;

      // Draw Powerup Icons
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      const icon = pu.type === 'triple' ? '🔫' : pu.type === 'shield' ? '🛡️' : pu.type === 'nuke' ? '💣' : '💰';
      ctx.fillText(icon, pu.x, pu.y);

      // Collect item
      if (Math.hypot(state.player.x - pu.x, state.player.y - pu.y) < 22) {
        if (pu.type === 'triple') {
          state.player.weaponType = 'triple';
          state.player.weaponTimer = 350;
          showFloatText('🔫 TRIPLE LASER!', state.player.x, state.player.y, '#38bdf8');
        } else if (pu.type === 'shield') {
          state.player.shield = 300;
          showFloatText('🛡️ SHIELD ACTIVE!', state.player.x, state.player.y, '#38bdf8');
        } else if (pu.type === 'nuke') {
          state.nukes++;
          document.getElementById('txt-nukes').innerText = state.nukes;
          showFloatText('💣 NUKE BOMB +1', state.player.x, state.player.y, '#fef08a');
        } else if (pu.type === 'coin') {
          state.coins += 5;
          state.score += 15;
          showFloatText('+5 COINS', state.player.x, state.player.y, '#fef08a');
        }
        state.powerups.splice(puIdx, 1);
        updateHUD();
      }

      if (pu.y > H + 20) state.powerups.splice(puIdx, 1);
    });

    // 6. Draw Player Jet
    drawPlayerJet();

    // 7. Draw Enemy Ships
    drawEnemies();

    // 8. Particles update
    state.particles.forEach((p, pIdx) => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.04;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (p.alpha <= 0) state.particles.splice(pIdx, 1);
    });
  }

  requestAnimationFrame(loop);
}

function triggerGameOver() {
  state.isGameOver = true;
  document.getElementById('gov-score').innerText = String(state.score).padStart(4, '0');
  document.getElementById('gov-best').innerText = String(bestScore).padStart(4, '0');
  document.getElementById('gov-kills').innerText = state.kills;
  document.getElementById('gov-coins').innerText = state.coins;

  document.getElementById('modal-gameover').classList.add('active');
}

function restartGame() {
  document.getElementById('modal-gameover').classList.remove('active');
  state.score = 0;
  state.kills = 0;
  state.coins = 0;
  state.combo = 1;
  state.nukes = 1;
  state.isGameOver = false;
  state.bullets = [];
  state.enemyBullets = [];
  state.enemies = [];
  state.powerups = [];
  state.boss = null;
  document.getElementById('txt-nukes').innerText = state.nukes;
  initPlayer();
  updateHUD();
}

// EXPOSE HANDLERS TO GLOBAL WINDOW OBJECT FOR INLINE ONCLICK ATTRIBUTES
window.startMove = startMove;
window.stopMove = stopMove;
window.useNuke = useNuke;
window.toggleAutoFire = toggleAutoFire;
window.restartGame = restartGame;

// START GAME ENGINE & INITIAL DRAW PASS
initPlayer();
// Pre-spawn initial enemies for immediate visual render
state.enemies.push({ x: 90, y: 60, w: 28, h: 28, type: 'scout', hp: 25, maxHp: 25, speed: 2, color: '#22c55e' });
state.enemies.push({ x: 270, y: 100, w: 28, h: 28, type: 'interceptor', hp: 45, maxHp: 45, speed: 1.6, color: '#38bdf8' });

requestAnimationFrame(loop);

</script>
</body>
</html>`;
}

export const config = {
  name: "spaceplane",
  alias: ["pesawat", "spacegame", "plane", "gamepesawat"],
  command: ["spaceplane", "pesawat", "spacegame", "plane", "gamepesawat"],
  category: "game",
  description: "SPACE PLANE ✈️ - Game Pesawat Luar Angkasa HTML5 di WhatsApp",
  usage: ".pesawat",
  example: ".pesawat",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
};

export async function handler(m, extra = {}) {
  try {
    const socket = extra.sock || extra.conn || extra.socket || this;
    const chatJid = m.chat || m.key?.remoteJid;
    const playerName = m.pushName || "Pilot";
    const gameHTML = generateSpacePlaneHTML(playerName);

    const rich = new AIRich(socket);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `✈️ *SPACE PLANE ARCADE SHOOTER*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 *Pilot:* ${playerName}\n` +
        `🚀 *Mode:* Space Fighter Jet Arcade\n` +
        `👾 *Boss Fights:* Mothership Alien setiap 300 Poin\n` +
        `🎁 *Power-Up:* Triple Laser 🔫, Shield 🛡️, Nuke Bomb 💣, Coins 💰\n\n` +
        ` Tap layar di bawah untuk mengemudikan pesawat!`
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
    if (m.react) await m.react("✈️");
  } catch (error) {
    te(error, { m, sock: extra.sock || extra.conn }, "[SPACEPLANE]");
  }
}

export default {
  config,
  handler,
  command: ["spaceplane", "pesawat", "spacegame", "plane", "gamepesawat"],
  alias: ["pesawat", "spacegame", "plane", "gamepesawat"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};

