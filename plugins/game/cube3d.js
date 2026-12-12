/**
 * 🕹️ CUBE 3D: CYBER ARSENAL ARENA 3D FPS SHOOTER
 * Mode Otomatis (Auto-Bot AI) & Mode Sendiri (Manual Player)
 *
 * Features:
 * - 🤖 Mode Otomatis (Auto-Bot AI): AI bermain otomatis (Auto-Aim, Auto-Fire, Auto-Dodge, Auto-Weapon Switch & Wave Clear)
 * - 👤 Mode Sendiri (Manual Mode): Pemain mengontrol penuh dengan D-Pad 8-Arah, Touch Aim 360°, Tembak, Dash & Ganti Senjata
 * - 🔄 Segmented Mode Selector Tab yang jelas dan responsif
 * - Big Expansive 3D Viewport with Cyber Glassmorphism HUD
 * - Multi-Part 3D Cyborg Soldiers (Visor, Torso, Limbs, Aiming Rifles, Walking Leg Physics)
 * - Giant Mecha Bosses with Dual Shoulder Cannons & Ground Shockwaves
 * - 4 Sci-Fi Weapons: Cyber Vulcan Rifle, Apocalypse Shotgun, Hyperion Railgun, Doomsday RPG
 * - Detailed 3D First-Person Gun with Recoil Blowback, Muzzle Flare & Laser Sight
 * - Dynamic Kill Feed, Floating Damage Popups, 360° Sweep Radar, Screen Shake
 * - 60 FPS Procedural Web Audio API Sound Synthesizer
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

function generateCube3DHTML(playerName) {
  const safeName = String(playerName || "Agent").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="referrer" content="no-referrer">
<title>🕹️ ARSENAL 3D — ${safeName}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}

html, body{
  width:100%;
  min-height:100vh;
  padding:4px;
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
  color:#fff;
  background:#04060e;
  display:flex;
  justify-content:center;
  align-items:flex-start;
  overflow-x:hidden;
  touch-action:none;
}

#app-container{
  width:100%;
  max-width:440px;
  background:#080c18;
  border-radius:20px;
  border:1.5px solid rgba(0,242,254,0.35);
  box-shadow:0 16px 48px rgba(0,0,0,0.95), 0 0 30px rgba(0,242,254,0.2);
  display:flex;
  flex-direction:column;
  position:relative;
  overflow:hidden;
}

/* TOP STATUS BAR */
.top-bar{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:8px 12px;
  background:linear-gradient(180deg,#0f1b36,#080c18);
  border-bottom:1px solid rgba(0,242,254,0.2);
}

.brand-title{
  font-size:15px;
  font-weight:900;
  background:linear-gradient(135deg,#00f2fe,#4facfe,#00ff87);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  background-clip:text;
  letter-spacing:1px;
}
.brand-sub{
  font-size:8.5px;
  color:#7dd3fc;
  letter-spacing:1.5px;
  font-weight:700;
}

.stat-badges{
  display:flex;
  align-items:center;
  gap:6px;
}

.stat-pill{
  background:rgba(0,242,254,0.08);
  border:1px solid rgba(0,242,254,0.3);
  padding:4px 8px;
  border-radius:8px;
  font-size:9.5px;
  font-weight:800;
  color:#38bdf8;
  display:flex;
  flex-direction:column;
  align-items:flex-end;
}
.stat-pill b{
  font-size:13px;
  color:#fff;
  font-family:monospace;
}

/* DUAL MODE SELECTOR TAB BAR */
.mode-selector-bar{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:4px;
  padding:6px 10px;
  background:#0b1328;
  border-bottom:1px solid rgba(0,242,254,0.25);
}

.mode-tab-btn{
  background:rgba(255,255,255,0.05);
  border:1.5px solid rgba(255,255,255,0.12);
  color:#94a3b8;
  padding:7px 4px;
  border-radius:10px;
  font-size:11px;
  font-weight:900;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  letter-spacing:0.5px;
  transition:all 0.2s cubic-bezier(0.175,0.885,0.32,1.275);
}
.mode-tab-btn.active.auto{
  background:linear-gradient(135deg,#10b981,#059669);
  border-color:#34d399;
  color:#ffffff;
  box-shadow:0 0 14px rgba(16,185,129,0.5);
  transform:scale(1.02);
}
.mode-tab-btn.active.manual{
  background:linear-gradient(135deg,#f59e0b,#d97706);
  border-color:#fde047;
  color:#ffffff;
  box-shadow:0 0 14px rgba(245,158,11,0.5);
  transform:scale(1.02);
}

/* BIG EXPANSIVE 3D VIEWPORT */
.canvas-wrapper{
  position:relative;
  width:100%;
  height:320px;
  background:#02040a;
  overflow:hidden;
  cursor:crosshair;
  touch-action:none;
}

canvas#gameCanvas{
  width:100%;
  height:100%;
  display:block;
  image-rendering:crisp-edges;
}

/* HEAD-UP DISPLAY OVERLAYS */
.hud-layer{
  position:absolute;
  inset:0;
  pointer-events:none;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  padding:10px;
}

.hud-top{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
}

.player-status-card{
  background:rgba(8,16,32,0.85);
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
  border:1px solid rgba(0,242,254,0.3);
  border-radius:10px;
  padding:6px 10px;
  display:flex;
  flex-direction:column;
  gap:4px;
  min-width:125px;
}

.bar-row{
  display:flex;
  align-items:center;
  gap:6px;
  font-size:9px;
  font-weight:800;
}
.bar-track{
  flex:1;
  height:6px;
  background:#111827;
  border-radius:3px;
  overflow:hidden;
  border:0.5px solid rgba(255,255,255,0.1);
}
.bar-fill-hp{
  width:100%;
  height:100%;
  background:linear-gradient(90deg,#ef4444,#10b981);
  transition:width 0.1s ease-out;
}
.bar-fill-shield{
  width:100%;
  height:100%;
  background:linear-gradient(90deg,#0284c7,#38bdf8);
  transition:width 0.1s ease-out;
}

/* 360 RADAR */
.radar-box{
  width:50px;
  height:50px;
  border-radius:50%;
  background:rgba(8,16,32,0.85);
  border:1.5px solid rgba(0,242,254,0.45);
  position:relative;
  box-shadow:0 0 10px rgba(0,242,254,0.3);
}
.radar-grid{
  position:absolute;
  inset:3px;
  border-radius:50%;
  border:1px dashed rgba(0,242,254,0.25);
}
.radar-sweep{
  position:absolute;
  inset:0;
  border-radius:50%;
  background:conic-gradient(from 0deg,rgba(0,242,254,0.4) 0deg,transparent 60deg,transparent 360deg);
  animation:radarSpin 2s linear infinite;
}
@keyframes radarSpin{
  from{transform:rotate(0deg)}
  to{transform:rotate(360deg)}
}
.radar-player{
  position:absolute;
  left:50%;
  top:50%;
  width:5px;
  height:5px;
  background:#00ff87;
  border-radius:50%;
  transform:translate(-50%,-50%);
  box-shadow:0 0 6px #00ff87;
}

/* CROSSHAIR & POPUPS */
.crosshair-center{
  position:absolute;
  left:50%;
  top:50%;
  transform:translate(-50%,-50%);
  width:24px;
  height:24px;
  pointer-events:none;
}
.crosshair-center::before, .crosshair-center::after{
  content:'';
  position:absolute;
  background:#00f2fe;
  box-shadow:0 0 6px #00f2fe;
}
.crosshair-center::before{left:11px;top:0;width:2px;height:24px}
.crosshair-center::after{left:0;top:11px;width:24px;height:2px}
.crosshair-ring{
  position:absolute;
  inset:2px;
  border:1.5px solid rgba(0,242,254,0.6);
  border-radius:50%;
  transition:transform 0.08s, border-color 0.08s;
}
.crosshair-hit{
  transform:scale(1.5);
  border-color:#ef4444!important;
}

.mode-badge-hud{
  position:absolute;
  top:6px;
  left:50%;
  transform:translateX(-50%);
  font-size:9.5px;
  font-weight:900;
  color:#10b981;
  background:rgba(16,185,129,0.18);
  border:1px solid #10b981;
  padding:2px 8px;
  border-radius:6px;
  letter-spacing:1px;
  box-shadow:0 0 10px rgba(16,185,129,0.4);
  animation:pulseBadge 1.2s infinite alternate;
}
.mode-badge-hud.manual{
  color:#f59e0b;
  background:rgba(245,158,11,0.18);
  border-color:#f59e0b;
  box-shadow:0 0 10px rgba(245,158,11,0.4);
}
@keyframes pulseBadge{
  from{opacity:0.75}
  to{opacity:1}
}

.toast-banner{
  position:absolute;
  top:30px;
  left:50%;
  transform:translateX(-50%);
  font-size:11px;
  font-weight:900;
  padding:3px 10px;
  border-radius:20px;
  background:rgba(0,0,0,0.85);
  border:1px solid #00f2fe;
  color:#00f2fe;
  box-shadow:0 0 12px rgba(0,242,254,0.4);
  opacity:0;
  transition:all 0.3s;
  pointer-events:none;
  white-space:nowrap;
  z-index:30;
}

.combo-banner{
  position:absolute;
  top:52px;
  left:50%;
  transform:translateX(-50%);
  font-size:13px;
  font-weight:900;
  color:#facc15;
  text-shadow:0 0 10px rgba(250,204,21,0.9);
  opacity:0;
  transition:opacity 0.2s;
  letter-spacing:1px;
}

.wave-notify{
  position:absolute;
  top:40%;
  left:50%;
  transform:translate(-50%,-50%) scale(0.9);
  font-size:18px;
  font-weight:900;
  color:#38bdf8;
  text-shadow:0 0 16px #38bdf8;
  opacity:0;
  transition:all 0.3s cubic-bezier(0.175,0.885,0.32,1.275);
  white-space:nowrap;
  z-index:20;
}

.kill-feed{
  position:absolute;
  top:50px;
  right:10px;
  display:flex;
  flex-direction:column;
  gap:3px;
  align-items:flex-end;
  pointer-events:none;
}
.feed-item{
  font:bold 9.5px monospace;
  background:rgba(0,0,0,0.75);
  padding:2px 6px;
  border-radius:4px;
  border-left:2px solid #ef4444;
  color:#f3f4f6;
  animation:fadeFeed 2.2s forwards;
}
@keyframes fadeFeed{
  0%{opacity:1;transform:translateX(10px)}
  15%{opacity:1;transform:translateX(0)}
  80%{opacity:1}
  100%{opacity:0;transform:translateY(-8px)}
}

/* BOTTOM HUD */
.hud-bottom{
  display:flex;
  justify-content:space-between;
  align-items:flex-end;
}
.ammo-pill{
  background:rgba(8,16,32,0.85);
  border:1px solid rgba(0,242,254,0.3);
  padding:4px 10px;
  border-radius:8px;
  font-size:9.5px;
  font-weight:800;
  color:#38bdf8;
}
.ammo-pill b{
  font-size:14px;
  color:#fff;
  font-family:monospace;
}

.weapon-badge{
  background:rgba(8,16,32,0.85);
  border:1px solid rgba(0,242,254,0.3);
  padding:4px 10px;
  border-radius:8px;
  font-size:10px;
  font-weight:800;
  color:#f59e0b;
}

/* CONTROLS SECTION */
.controls-section{
  padding:10px 12px;
  background:linear-gradient(180deg,#0a1124,#050813);
  display:flex;
  flex-direction:column;
  gap:8px;
  touch-action:none;
}

.mobile-grid-ctrl{
  display:grid;
  grid-template-columns:1fr 1.15fr;
  gap:10px;
  align-items:center;
}

/* D-PAD */
.dpad-container{
  display:grid;
  grid-template-columns:repeat(3,44px);
  grid-template-rows:repeat(3,44px);
  gap:4px;
  justify-content:center;
  align-items:center;
}

.d-btn{
  background:linear-gradient(145deg,#13223f,#0a1329);
  border:1.5px solid rgba(0,242,254,0.3);
  color:#00f2fe;
  font-size:18px;
  font-weight:900;
  border-radius:10px;
  display:flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  box-shadow:0 4px 10px rgba(0,0,0,0.6);
  transition:transform 0.1s;
  touch-action:none;
}
.d-btn:active, .d-btn.active{
  transform:scale(0.9);
  background:#00f2fe;
  color:#000;
  box-shadow:0 0 14px #00f2fe;
}
.d-empty{visibility:hidden}

/* ACTION BUTTONS */
.action-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:6px;
}

.act-btn{
  padding:9px 5px;
  border-radius:10px;
  border:1.5px solid rgba(255,255,255,0.15);
  background:linear-gradient(145deg,#182848,#0d1a33);
  color:#fff;
  font-size:10.5px;
  font-weight:900;
  display:flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  box-shadow:0 4px 12px rgba(0,0,0,0.5);
  touch-action:none;
  transition:transform 0.1s;
}
.act-btn:active, .act-btn.active{
  transform:scale(0.92);
}

.btn-fire{
  grid-column:span 2;
  padding:12px 8px;
  background:linear-gradient(135deg,#ef4444,#dc2626,#991b1b);
  border-color:#f87171;
  font-size:14px;
  letter-spacing:1px;
  box-shadow:0 0 18px rgba(239,68,68,0.5);
}
.btn-fire:active, .btn-fire.active{
  background:#f87171;
  color:#fff;
  box-shadow:0 0 24px #ef4444;
}

.btn-aim{
  background:linear-gradient(145deg,#0284c7,#0369a1);
  border-color:#38bdf8;
}
.btn-wpn{
  background:linear-gradient(145deg,#d97706,#b45309);
  border-color:#fbbf24;
}
.btn-dash{
  background:linear-gradient(145deg,#059669,#047857);
  border-color:#34d399;
}

.hint-bar{
  text-align:center;
  font-size:9.5px;
  color:#64748b;
  font-weight:700;
  letter-spacing:0.5px;
}

/* GAME OVER MODAL */
.modal-overlay{
  position:absolute;
  inset:0;
  background:rgba(4,8,18,0.95);
  z-index:50;
  display:none;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:16px;
  text-align:center;
}

.modal-box{
  width:90%;
  max-width:320px;
  background:#091224;
  border:2px solid #ef4444;
  border-radius:18px;
  padding:20px 16px;
  box-shadow:0 0 35px rgba(239,68,68,0.4);
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:12px;
}

.modal-title{
  font-size:22px;
  font-weight:900;
  color:#ef4444;
  letter-spacing:1px;
}

.modal-stats{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8px;
  width:100%;
  margin:4px 0;
}
.stat-item{
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.1);
  padding:6px;
  border-radius:8px;
  font-size:10px;
  color:#94a3b8;
}
.stat-item b{
  display:block;
  font-size:14px;
  color:#fff;
  font-family:monospace;
}

.modal-btn-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8px;
  width:100%;
}

.start-btn{
  padding:11px 8px;
  border-radius:12px;
  border:none;
  font-size:12px;
  font-weight:900;
  letter-spacing:0.5px;
  cursor:pointer;
  transition:transform 0.1s;
}
.start-btn.btn-bot{
  background:linear-gradient(135deg,#10b981,#059669);
  color:#ffffff;
  box-shadow:0 0 16px rgba(16,185,129,0.5);
}
.start-btn.btn-solo{
  background:linear-gradient(135deg,#00f2fe,#0284c7);
  color:#041124;
  box-shadow:0 0 16px rgba(0,242,254,0.5);
}
.start-btn:active{
  transform:scale(0.95);
}
</style>
</head>
<body>

<div id="app-container">
  <!-- TOP STATUS -->
  <div class="top-bar">
    <div>
      <div class="brand-title">🕹️ ARSENAL 3D</div>
      <div class="brand-sub">CYBER FPS SHOOTER</div>
    </div>
    <div class="stat-badges">
      <div class="stat-pill">
        <span>SCORE</span>
        <b id="hudScore">0</b>
      </div>
      <div class="stat-pill">
        <span>WAVE</span>
        <b id="hudWave">1</b>
      </div>
    </div>
  </div>

  <!-- DUAL MODE SELECTOR TAB BAR -->
  <div class="mode-selector-bar">
    <button class="mode-tab-btn active auto" id="tabAutoMode">
      <span>🤖 MODE OTOMATIS</span>
    </button>
    <button class="mode-tab-btn" id="tabManualMode">
      <span>👤 MODE SENDIRI</span>
    </button>
  </div>

  <!-- BIG 3D VIEWPORT -->
  <div class="canvas-wrapper" id="viewContainer">
    <canvas id="gameCanvas" width="400" height="320"></canvas>

    <!-- HUD OVERLAY -->
    <div class="hud-layer">
      <div class="hud-top">
        <div class="player-status-card">
          <div class="bar-row">
            <span style="color:#ef4444">❤️ HP</span>
            <div class="bar-track"><div id="hpFill" class="bar-fill-hp"></div></div>
            <span id="hpText" style="font-size:8.5px;color:#fff">100</span>
          </div>
          <div class="bar-row">
            <span style="color:#38bdf8">🛡️ SHIELD</span>
            <div class="bar-track"><div id="shieldFill" class="bar-fill-shield"></div></div>
            <span id="shieldText" style="font-size:8.5px;color:#fff">100</span>
          </div>
        </div>

        <div class="radar-box">
          <div class="radar-grid"></div>
          <div class="radar-sweep"></div>
          <div class="radar-player"></div>
          <div id="radarBlips"></div>
        </div>
      </div>

      <!-- CENTER RETICLE & POPUPS -->
      <div class="crosshair-center">
        <div id="crossRing" class="crosshair-ring"></div>
      </div>
      <div id="hudModeBadge" class="mode-badge-hud">🤖 AUTO-BOT AKTIF</div>
      <div id="toastBanner" class="toast-banner">🤖 Mode Otomatis Aktif</div>
      <div id="comboBanner" class="combo-banner">3X COMBO! 🔥</div>
      <div id="waveBanner" class="wave-notify">⚠️ WAVE 1 INCOMING!</div>
      <div class="kill-feed" id="killFeed"></div>

      <!-- BOTTOM HUD -->
      <div class="hud-bottom">
        <div class="weapon-badge" id="hudWeapon">⚡ CYBER VULCAN</div>
        <div class="ammo-pill">
          <span>AMMO</span>
          <b id="hudAmmo">∞</b>
        </div>
      </div>
    </div>
  </div>

  <!-- CONTROLS -->
  <div class="controls-section">
    <div class="mobile-grid-ctrl">
      <!-- MOVEMENT DPAD -->
      <div class="dpad-container">
        <div class="d-empty"></div>
        <button class="d-btn" id="btnFwd">▲</button>
        <div class="d-empty"></div>

        <button class="d-btn" id="btnLeft">◀</button>
        <button class="d-btn" id="btnDash">⚡</button>
        <button class="d-btn" id="btnRight">▶</button>

        <div class="d-empty"></div>
        <button class="d-btn" id="btnBack">▼</button>
        <div class="d-empty"></div>
      </div>

      <!-- COMBAT ACTIONS -->
      <div class="action-grid">
        <button class="act-btn btn-fire" id="btnFire">
          <span>🔥 TEMBAK</span>
        </button>
        <button class="act-btn btn-aim" id="btnTurnL">
          <span>↺ PUTAR KIRI</span>
        </button>
        <button class="act-btn btn-aim" id="btnTurnR">
          <span>PUTAR KANAN ↻</span>
        </button>
        <button class="act-btn btn-wpn" id="btnSwitchWpn">
          <span>🔄 SENJATA</span>
        </button>
        <button class="act-btn btn-dash" id="btnShield">
          <span>🛡️ OVERCHARGE</span>
        </button>
      </div>
    </div>

    <div class="hint-bar">
      💡 Mode Otomatis: AI bertarung sendiri • Mode Sendiri: D-Pad & Touch Layar 360°
    </div>
  </div>

  <!-- GAME OVER MODAL -->
  <div class="modal-overlay" id="gameModal">
    <div class="modal-box">
      <div class="modal-title">💀 GAME OVER</div>
      <p style="font-size:11.5px;color:#94a3b8;line-height:1.4">
        Pertahanan Cyber Grid mu telah runtuh!
      </p>

      <div class="modal-stats">
        <div class="stat-item">KILLS<b id="resKills">0</b></div>
        <div class="stat-item">WAVE<b id="resWave">1</b></div>
        <div class="stat-item">SCORE<b id="resScore">0</b></div>
        <div class="stat-item">BEST<b id="resBest">0</b></div>
      </div>

      <div class="modal-btn-grid">
        <button class="start-btn btn-bot" id="btnRestartBot">🤖 MAIN OTOMATIS</button>
        <button class="start-btn btn-solo" id="btnRestartSolo">👤 MAIN SENDIRI</button>
      </div>
    </div>
  </div>
</div>

<script>
/* =========================================================
   PURE 3D FPS ARSENAL ENGINE (60 FPS NATIVE CANVAS 3D)
   ========================================================= */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const viewContainer = document.getElementById('viewContainer');

let W = canvas.width = 400;
let H = canvas.height = 320;

function updateDimensions() {
  const rect = viewContainer.getBoundingClientRect();
  const cw = rect.width > 0 ? rect.width : 400;
  const ch = rect.height > 0 ? rect.height : 320;
  W = canvas.width = Math.floor(cw);
  H = canvas.height = Math.floor(ch);
}
updateDimensions();
window.addEventListener('resize', updateDimensions);

/* PROCEDURAL SOUND SYNTHESIZER (WEB AUDIO API) */
let audioCtx = null;
function getAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playSound(type) {
  try {
    const ac = getAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;

    if (type === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(900, t);
      osc.frequency.exponentialRampToValueAtTime(150, t + 0.1);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.1);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.1);
    } else if (type === 'shotgun') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(50, t + 0.18);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.18);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.18);
    } else if (type === 'railgun') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, t);
      osc.frequency.exponentialRampToValueAtTime(90, t + 0.25);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.25);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.25);
    } else if (type === 'rocket') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.3);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.3);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.3);
    } else if (type === 'hit') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.05);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.05);
    } else if (type === 'explode') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, t);
      osc.frequency.exponentialRampToValueAtTime(20, t + 0.35);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.35);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.35);
    } else if (type === 'powerup') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, t);
      osc.frequency.linearRampToValueAtTime(800, t + 0.15);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.15);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.15);
    }
  } catch(e) {}
}

/* GAME STATE */
const state = {
  running: true,
  autoBot: true, // Default: Mode Otomatis
  score: 0,
  kills: 0,
  wave: 1,
  waveEnemiesLeft: 0,
  combo: 0,
  comboTimer: 0,
  gunRecoil: 0,
  gunBob: 0,
  screenShake: 0,
  bestScore: 0,
  autoStrafeTimer: 0,
  autoStrafeDir: 1,
  player: {
    x: 0,
    y: 1.4,
    z: 0,
    yaw: 0,
    pitch: 0,
    hp: 100,
    maxHp: 100,
    shield: 100,
    maxShield: 100,
    shieldRechargeTimer: 0,
    speed: 0.28,
    weapon: 0,
    ammo: [Infinity, 45, 18, 12],
    shootCooldown: 0,
    dashCooldown: 0
  },
  keys: { fwd: false, back: false, left: false, right: false, turnL: false, turnR: false, fire: false },
  bullets: [],
  enemyBullets: [],
  enemies: [],
  particles: [],
  pickups: [],
  dmgNumbers: [],
  stars: [],
  pillars: []
};

// 50 Stars & 8 Monoliths
for (let i = 0; i < 50; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = (Math.random() - 0.2) * Math.PI;
  const r = 70 + Math.random() * 30;
  state.stars.push({
    x: Math.cos(theta) * Math.cos(phi) * r,
    y: Math.sin(phi) * r + 15,
    z: Math.sin(theta) * Math.cos(phi) * r,
    size: 1.2 + Math.random() * 2,
    color: Math.random() < 0.5 ? '#00f2fe' : '#38bdf8'
  });
}

const pillarAngles = [0, 45, 90, 135, 180, 225, 270, 315];
for (let ang of pillarAngles) {
  const rad = ang * (Math.PI / 180);
  state.pillars.push({
    x: Math.sin(rad) * 30,
    z: Math.cos(rad) * 30,
    size: 2.5,
    height: 10,
    color: '#00f2fe'
  });
}

/* WEAPONS CONFIG */
const WEAPONS = [
  { name: '⚡ CYBER VULCAN', cd: 5, dmg: 40, speed: 1.8, count: 1, spread: 0.02, sfx: 'laser', color: '#00f2fe' },
  { name: '💥 APOCALYPSE SHOTGUN', cd: 16, dmg: 30, speed: 1.5, count: 7, spread: 0.15, sfx: 'shotgun', color: '#f59e0b' },
  { name: '🔮 HYPERION RAILGUN', cd: 20, dmg: 130, speed: 2.6, count: 1, spread: 0, sfx: 'railgun', color: '#a855f7' },
  { name: '🚀 DOOMSDAY RPG', cd: 28, dmg: 220, speed: 1.2, count: 1, spread: 0, sfx: 'rocket', color: '#ef4444' }
];

/* 3D PROJECTION MATH */
const FOV = 300;

function project3D(x, y, z) {
  const p = state.player;
  const dx = x - p.x;
  const dy = y - p.y;
  const dz = z - p.z;

  const cosY = Math.cos(-p.yaw);
  const sinY = Math.sin(-p.yaw);
  const rx = dx * cosY - dz * sinY;
  const rz = dx * sinY + dz * cosY;

  const cosP = Math.cos(-p.pitch);
  const sinP = Math.sin(-p.pitch);
  const ry = dy * cosP - rz * sinP;
  const finalZ = dy * sinP + rz * cosP;

  if (finalZ < 0.3) return null;

  const scale = FOV / finalZ;
  return {
    sx: (W / 2) + rx * scale,
    sy: (H / 2) - ry * scale,
    scale: scale,
    depth: finalZ
  };
}

/* 3D CYBORG SOLDIER / MECHA RENDERER */
function render3DCyborgSoldier(cx, cy, cz, size, rotY, color, isBoss, walkCycle) {
  const pCenter = project3D(cx, cy, cz);
  if (!pCenter) return null;

  const depth = pCenter.depth;

  return {
    depth: depth,
    draw: function() {
      // Ground Shadow
      const shadowProj = project3D(cx, 0.05, cz);
      if (shadowProj) {
        const sw = size * shadowProj.scale * 0.9;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.beginPath();
        ctx.ellipse(shadowProj.sx, shadowProj.sy, sw, sw * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const torsoH = 0.8 * size;
      const legH = 0.9 * size;
      const legSwing = Math.sin(walkCycle) * 0.25;

      const pLegL = project3D(cx - 0.25 * size, cy - torsoH / 2 - legH / 2 + legSwing, cz);
      const pLegR = project3D(cx + 0.25 * size, cy - torsoH / 2 - legH / 2 - legSwing, cz);

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, 35 / depth);

      if (pLegL) {
        const lw = 0.22 * size * pLegL.scale;
        const lh = 0.55 * size * pLegL.scale;
        ctx.fillRect(pLegL.sx - lw / 2, pLegL.sy - lh / 2, lw, lh);
        ctx.strokeRect(pLegL.sx - lw / 2, pLegL.sy - lh / 2, lw, lh);
      }
      if (pLegR) {
        const lw = 0.22 * size * pLegR.scale;
        const lh = 0.55 * size * pLegR.scale;
        ctx.fillRect(pLegR.sx - lw / 2, pLegR.sy - lh / 2, lw, lh);
        ctx.strokeRect(pLegR.sx - lw / 2, pLegR.sy - lh / 2, lw, lh);
      }

      // Torso / Body Armor
      const pTorso = project3D(cx, cy, cz);
      if (pTorso) {
        const tw = (isBoss ? 0.9 : 0.65) * size * pTorso.scale;
        const th = 0.75 * size * pTorso.scale;

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(pTorso.sx - tw / 2, pTorso.sy - th / 2, tw, th);
        ctx.strokeRect(pTorso.sx - tw / 2, pTorso.sy - th / 2, tw, th);

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pTorso.sx, pTorso.sy, Math.max(2, 0.12 * size * pTorso.scale), 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Head & Glowing Visor
      const pHead = project3D(cx, cy + torsoH * 0.65, cz);
      if (pHead) {
        const hw = 0.45 * size * pHead.scale;
        const hh = 0.45 * size * pHead.scale;

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(pHead.sx - hw / 2, pHead.sy - hh / 2, hw, hh);
        ctx.strokeRect(pHead.sx - hw / 2, pHead.sy - hh / 2, hw, hh);

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.fillRect(pHead.sx - hw * 0.35, pHead.sy - hh * 0.15, hw * 0.7, hh * 0.25);
        ctx.shadowBlur = 0;
      }

      // Right Arm Holding Weapon
      const pArmR = project3D(cx + 0.45 * size, cy, cz - 0.3 * size);
      if (pArmR) {
        const gw = 0.2 * size * pArmR.scale;
        const gh = 0.4 * size * pArmR.scale;
        ctx.fillStyle = '#020617';
        ctx.fillRect(pArmR.sx - gw / 2, pArmR.sy - gh / 2, gw, gh);

        ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pArmR.sx, pArmR.sy);
        ctx.lineTo(W / 2 + (Math.random() - 0.5) * 20, H / 2 + (Math.random() - 0.5) * 20);
        ctx.stroke();
      }
    }
  };
}

/* SPAWN 3D ENEMY SOLDIER / MECHA */
function spawnEnemy(isBoss) {
  const p = state.player;
  const angle = p.yaw + (Math.random() - 0.5) * 1.8;
  const dist = isBoss ? 26 : (14 + Math.random() * 16);
  const ex = p.x + Math.sin(angle) * dist;
  const ez = p.z + Math.cos(angle) * dist;

  const typeRoll = isBoss ? 'boss' : (Math.random() < 0.3 ? 'fast' : (Math.random() < 0.25 ? 'heavy' : 'soldier'));

  const enemy = {
    x: ex,
    y: typeRoll === 'boss' ? 2.5 : 1.2,
    z: ez,
    type: typeRoll,
    size: typeRoll === 'boss' ? 4.2 : (typeRoll === 'heavy' ? 2.5 : (typeRoll === 'fast' ? 1.4 : 1.9)),
    hp: typeRoll === 'boss' ? (380 + state.wave * 120) : (typeRoll === 'heavy' ? 120 : (typeRoll === 'fast' ? 40 : 65)),
    maxHp: 0,
    speed: typeRoll === 'boss' ? 0.04 : (typeRoll === 'fast' ? 0.12 : (typeRoll === 'heavy' ? 0.05 : 0.08)),
    walkCycle: Math.random() * Math.PI * 2,
    shootTimer: Math.floor(Math.random() * 50),
    color: typeRoll === 'boss' ? '#ef4444' : (typeRoll === 'fast' ? '#eab308' : (typeRoll === 'heavy' ? '#ec4899' : '#00f2fe'))
  };
  enemy.maxHp = enemy.hp;
  state.enemies.push(enemy);
}

function startWave(num) {
  state.wave = num;
  state.waveEnemiesLeft = 5 + num * 2;
  const waveBadge = document.getElementById('hudWave');
  if (waveBadge) waveBadge.textContent = num;

  const banner = document.getElementById('waveBanner');
  if (banner) {
    banner.textContent = num % 4 === 0 ? ('👹 BOSS WAVE ' + num + '!') : ('⚠️ WAVE ' + num + ' INCOMING!');
    banner.style.opacity = '1';
    banner.style.transform = 'translate(-50%,-50%) scale(1.1)';
    setTimeout(() => {
      banner.style.opacity = '0';
      banner.style.transform = 'translate(-50%,-50%) scale(0.9)';
    }, 1800);
  }

  const initial = Math.min(4, state.waveEnemiesLeft);
  for (let i = 0; i < initial; i++) {
    spawnEnemy(num % 4 === 0 && i === 0);
  }
}

function addKillFeed(text) {
  const feed = document.getElementById('killFeed');
  if (!feed) return;
  const item = document.createElement('div');
  item.className = 'feed-item';
  item.textContent = text;
  feed.appendChild(item);
  setTimeout(() => item.remove(), 2200);
}

function showToast(msg) {
  const toast = document.getElementById('toastBanner');
  if (!toast) return;
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(-6px)';
  }, 1600);
}

/* BULLET FIRING */
function shootWeapon() {
  const p = state.player;
  if (p.shootCooldown > 0) return;

  const w = WEAPONS[p.weapon];
  if (p.ammo[p.weapon] <= 0) {
    p.weapon = 0;
    updateWeaponHUD();
    return;
  }

  if (p.ammo[p.weapon] !== Infinity) {
    p.ammo[p.weapon]--;
    const ammoEl = document.getElementById('hudAmmo');
    if (ammoEl) ammoEl.textContent = p.ammo[p.weapon];
  }

  p.shootCooldown = w.cd;
  state.gunRecoil = 16;
  state.screenShake = 3;
  playSound(w.sfx);

  const ring = document.getElementById('crossRing');
  if (ring) {
    ring.style.transform = 'scale(1.4)';
    setTimeout(() => { ring.style.transform = 'scale(1)'; }, 80);
  }

  for (let i = 0; i < w.count; i++) {
    const spreadAngle = (Math.random() - 0.5) * w.spread;
    const bulletYaw = p.yaw + spreadAngle;
    const bulletPitch = p.pitch + (Math.random() - 0.5) * w.spread * 0.5;

    state.bullets.push({
      x: p.x,
      y: p.y - 0.2,
      z: p.z,
      vx: Math.sin(bulletYaw) * Math.cos(bulletPitch) * w.speed,
      vy: Math.sin(bulletPitch) * w.speed,
      vz: Math.cos(bulletYaw) * Math.cos(bulletPitch) * w.speed,
      dmg: w.dmg,
      color: w.color,
      isRocket: p.weapon === 3,
      life: 55
    });
  }
}

function createExplosion(x, y, z, color, count) {
  const total = count || 18;
  for (let i = 0; i < total; i++) {
    state.particles.push({
      x: x, y: y, z: z,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.1) * 0.6,
      vz: (Math.random() - 0.5) * 0.6,
      size: 0.3 + Math.random() * 0.4,
      color: color,
      life: 25 + Math.random() * 20
    });
  }
}

function spawnDmgNum(x, y, z, text, color) {
  state.dmgNumbers.push({
    x: x, y: y + 1.0, z: z,
    text: text,
    color: color || '#facc15',
    life: 35
  });
}

/* AI AUTO-PILOT ENGINE (MODE OTOMATIS) */
function runAutoPilotAI() {
  const p = state.player;
  if (!state.autoBot) return;

  // 1. Find Closest Enemy
  let closestEnemy = null;
  let minDist = Infinity;
  for (let e of state.enemies) {
    const d = Math.hypot(e.x - p.x, e.z - p.z);
    if (d < minDist) {
      minDist = d;
      closestEnemy = e;
    }
  }

  // 2. Scan for pickups if HP/Shield low
  let nearestPickup = null;
  let minPkDist = Infinity;
  if (p.hp < 70 || p.shield < 50 || p.ammo[1] < 10) {
    for (let pk of state.pickups) {
      const d = Math.hypot(pk.x - p.x, pk.z - p.z);
      if (d < minPkDist) {
        minPkDist = d;
        nearestPickup = pk;
      }
    }
  }

  if (nearestPickup && minPkDist < 18) {
    // Steer towards pickup crate
    const pkAngle = Math.atan2(nearestPickup.x - p.x, nearestPickup.z - p.z);
    p.x += Math.sin(pkAngle) * p.speed;
    p.z += Math.cos(pkAngle) * p.speed;
  }

  if (closestEnemy) {
    const targetAngle = Math.atan2(closestEnemy.x - p.x, closestEnemy.z - p.z);
    // Smooth Aim Rotation
    let diffYaw = targetAngle - p.yaw;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    p.yaw += diffYaw * 0.2;

    const targetPitch = Math.max(-0.4, Math.min(0.4, (closestEnemy.y - p.y) / (minDist || 1)));
    p.pitch += (targetPitch - p.pitch) * 0.2;

    // Tactical Movement & Strafing
    state.autoStrafeTimer++;
    if (state.autoStrafeTimer > 35) {
      state.autoStrafeTimer = 0;
      state.autoStrafeDir = Math.random() < 0.5 ? -1 : 1;
    }

    if (minDist > 15) {
      // Advance toward target
      p.x += Math.sin(p.yaw) * p.speed;
      p.z += Math.cos(p.yaw) * p.speed;
    } else if (minDist < 6) {
      // Backpedal from close danger
      p.x -= Math.sin(p.yaw) * p.speed;
      p.z -= Math.cos(p.yaw) * p.speed;
    }

    // Side Strafe to dodge bullets
    p.x += Math.cos(p.yaw) * (p.speed * 0.75 * state.autoStrafeDir);
    p.z -= Math.sin(p.yaw) * (p.speed * 0.75 * state.autoStrafeDir);
    state.gunBob += 0.18;

    // Smart Weapon Switch
    if (minDist < 9 && p.ammo[1] > 0) {
      p.weapon = 1; // Shotgun close range
    } else if (closestEnemy.type === 'boss' && p.ammo[3] > 0) {
      p.weapon = 3; // RPG for boss
    } else if (minDist > 18 && p.ammo[2] > 0) {
      p.weapon = 2; // Railgun sniper long range
    } else {
      p.weapon = 0; // Vulcan default
    }
    updateWeaponHUD();

    // Auto-Shoot when crosshair is aligned
    if (Math.abs(diffYaw) < 0.28) {
      shootWeapon();
    }

    // Auto Shield Overcharge
    if (p.shield < 30) {
      doShield();
    }
  } else {
    // Idle 360 Radar Scan
    p.yaw += 0.015;
  }
}

/* UPDATE GAME TICK */
function update() {
  const p = state.player;

  // Run Mode Engine
  if (state.autoBot) {
    runAutoPilotAI();
  } else {
    // Mode Sendiri (Manual Keys & D-Pad)
    if (state.keys.turnL) p.yaw -= 0.045;
    if (state.keys.turnR) p.yaw += 0.045;

    let moveX = 0, moveZ = 0;
    if (state.keys.fwd) { moveX += Math.sin(p.yaw); moveZ += Math.cos(p.yaw); }
    if (state.keys.back) { moveX -= Math.sin(p.yaw); moveZ -= Math.cos(p.yaw); }
    if (state.keys.left) { moveX -= Math.cos(p.yaw); moveZ += Math.sin(p.yaw); }
    if (state.keys.right) { moveX += Math.cos(p.yaw); moveZ -= Math.sin(p.yaw); }

    const len = Math.hypot(moveX, moveZ);
    if (len > 0) {
      p.x += (moveX / len) * p.speed;
      p.z += (moveZ / len) * p.speed;
      state.gunBob += 0.18;
    }

    if (state.keys.fire) {
      shootWeapon();
    }
  }

  if (p.shootCooldown > 0) p.shootCooldown--;
  if (p.dashCooldown > 0) p.dashCooldown--;
  if (state.gunRecoil > 0) state.gunRecoil *= 0.8;
  if (state.screenShake > 0) state.screenShake *= 0.8;

  if (p.shield < p.maxShield) {
    p.shieldRechargeTimer++;
    if (p.shieldRechargeTimer > 150) {
      p.shield = Math.min(p.maxShield, p.shield + 0.4);
      updatePlayerBars();
    }
  }

  if (state.comboTimer > 0) {
    state.comboTimer--;
    if (state.comboTimer <= 0) {
      state.combo = 0;
      const cb = document.getElementById('comboBanner');
      if (cb) cb.style.opacity = '0';
    }
  }

  // Update Player Bullets
  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const b = state.bullets[i];
    b.x += b.vx;
    b.y += b.vy;
    b.z += b.vz;
    b.life--;

    let hit = false;
    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j];
      const dist = Math.hypot(b.x - e.x, b.y - e.y, b.z - e.z);
      if (dist < e.size * 0.95) {
        e.hp -= b.dmg;
        hit = true;
        playSound('hit');
        spawnDmgNum(e.x, e.y, e.z, '-' + b.dmg, b.color);

        const ring = document.getElementById('crossRing');
        if (ring) {
          ring.classList.add('crosshair-hit');
          setTimeout(() => ring.classList.remove('crosshair-hit'), 80);
        }

        if (b.isRocket) {
          createExplosion(b.x, b.y, b.z, '#ef4444', 26);
          playSound('explode');
        }

        if (e.hp <= 0) {
          state.kills++;
          state.combo++;
          state.comboTimer = 160;
          const comboMult = Math.min(5, state.combo);
          const gainedScore = (e.type === 'boss' ? 1000 : (e.type === 'heavy' ? 250 : 100)) * comboMult;
          state.score += gainedScore;
          const scEl = document.getElementById('hudScore');
          if (scEl) scEl.textContent = state.score;

          addKillFeed('🎯 ELIMINATED ' + e.type.toUpperCase() + ' (+' + gainedScore + ')');

          const comboEl = document.getElementById('comboBanner');
          if (comboEl) {
            comboEl.textContent = state.combo + 'X COMBO! 🔥 (+' + gainedScore + ')';
            comboEl.style.opacity = '1';
          }

          createExplosion(e.x, e.y, e.z, e.color, e.type === 'boss' ? 38 : 20);
          playSound('explode');

          if (Math.random() < 0.45) {
            state.pickups.push({
              x: e.x, y: 0.8, z: e.z,
              type: Math.random() < 0.4 ? 'hp' : (Math.random() < 0.5 ? 'ammo' : 'shield'),
              rot: 0
            });
          }

          state.enemies.splice(j, 1);
          state.waveEnemiesLeft--;

          if (state.waveEnemiesLeft > 0 && state.enemies.length < 4) {
            spawnEnemy();
          } else if (state.waveEnemiesLeft <= 0 && state.enemies.length === 0) {
            setTimeout(() => startWave(state.wave + 1), 1200);
          }
        }
        break;
      }
    }

    if (hit || b.life <= 0) {
      state.bullets.splice(i, 1);
    }
  }

  // Update Enemy Bullets
  for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
    const eb = state.enemyBullets[i];
    eb.x += eb.vx;
    eb.y += eb.vy;
    eb.z += eb.vz;
    eb.life--;

    const pDist = Math.hypot(eb.x - p.x, eb.y - p.y, eb.z - p.z);
    if (pDist < 1.2) {
      takePlayerDamage(eb.dmg);
      state.enemyBullets.splice(i, 1);
      continue;
    }

    if (eb.life <= 0) state.enemyBullets.splice(i, 1);
  }

  // Update Enemies AI
  for (let e of state.enemies) {
    const dx = p.x - e.x;
    const dz = p.z - e.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 2.2) {
      e.x += (dx / dist) * e.speed;
      e.z += (dz / dist) * e.speed;
    } else {
      takePlayerDamage(0.35);
    }

    e.walkCycle += 0.08;
    e.y = 1.0 + Math.sin(e.walkCycle) * 0.12;

    e.shootTimer++;
    if (e.shootTimer > (e.type === 'boss' ? 45 : 95) && dist < 35) {
      e.shootTimer = 0;
      const angle = Math.atan2(p.x - e.x, p.z - e.z);
      state.enemyBullets.push({
        x: e.x, y: e.y + 0.3, z: e.z,
        vx: Math.sin(angle) * 0.45,
        vy: (p.y - e.y) / dist * 0.45,
        vz: Math.cos(angle) * 0.45,
        dmg: e.type === 'boss' ? 22 : 12,
        color: '#ef4444',
        life: 130
      });
    }
  }

  // Update Pickups
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i];
    pk.rot += 0.04;
    const pDist = Math.hypot(pk.x - p.x, pk.z - p.z);
    if (pDist < 2.0) {
      if (pk.type === 'hp') {
        p.hp = Math.min(p.maxHp, p.hp + 35);
      } else if (pk.type === 'shield') {
        p.shield = p.maxShield;
      } else if (pk.type === 'ammo') {
        p.ammo[1] += 25;
        p.ammo[2] += 12;
        p.ammo[3] += 6;
        const ammoEl = document.getElementById('hudAmmo');
        if (ammoEl) ammoEl.textContent = p.ammo[p.weapon];
      }
      updatePlayerBars();
      playSound('powerup');
      state.pickups.splice(i, 1);
    }
  }

  // Update Damage Numbers & Particles
  for (let i = state.dmgNumbers.length - 1; i >= 0; i--) {
    const dm = state.dmgNumbers[i];
    dm.y += 0.03;
    dm.life--;
    if (dm.life <= 0) state.dmgNumbers.splice(i, 1);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.z += pt.vz;
    pt.vy -= 0.012;
    pt.life--;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  updateRadar();
}

function takePlayerDamage(dmg) {
  const p = state.player;
  p.shieldRechargeTimer = 0;
  state.screenShake = 6;
  if (p.shield > 0) {
    p.shield = Math.max(0, p.shield - dmg);
  } else {
    p.hp = Math.max(0, p.hp - dmg);
  }
  updatePlayerBars();
  playSound('hit');

  if (p.hp <= 0) {
    gameOver();
  }
}

function updatePlayerBars() {
  const p = state.player;
  const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
  const shPct = Math.max(0, (p.shield / p.maxShield) * 100);

  const hpFill = document.getElementById('hpFill');
  const hpText = document.getElementById('hpText');
  const shFill = document.getElementById('shieldFill');
  const shText = document.getElementById('shieldText');

  if (hpFill) hpFill.style.width = hpPct + '%';
  if (hpText) hpText.textContent = Math.ceil(p.hp);
  if (shFill) shFill.style.width = shPct + '%';
  if (shText) shText.textContent = Math.ceil(p.shield);
}

function updateWeaponHUD() {
  const p = state.player;
  const w = WEAPONS[p.weapon];
  const wpnEl = document.getElementById('hudWeapon');
  const ammoEl = document.getElementById('hudAmmo');
  if (wpnEl) wpnEl.textContent = w.name;
  if (ammoEl) ammoEl.textContent = p.ammo[p.weapon];
}

function updateRadar() {
  const radarEl = document.getElementById('radarBlips');
  if (!radarEl) return;
  let blipHTML = '';
  for (let e of state.enemies) {
    const dx = e.x - state.player.x;
    const dz = e.z - state.player.z;
    const cosY = Math.cos(-state.player.yaw);
    const sinY = Math.sin(-state.player.yaw);
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;

    const radarRange = 40;
    const bx = 25 + (rx / radarRange) * 19;
    const by = 25 - (rz / radarRange) * 19;

    if (bx >= 4 && bx <= 46 && by >= 4 && by <= 46) {
      const bColor = e.type === 'boss' ? '#ef4444' : '#f59e0b';
      const bSize = e.type === 'boss' ? 6 : 4;
      blipHTML += '<div style="position:absolute;left:' + bx + 'px;top:' + by + 'px;width:' + bSize + 'px;height:' + bSize + 'px;background:' + bColor + ';border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 5px ' + bColor + ';"></div>';
    }
  }
  radarEl.innerHTML = blipHTML;
}

/* =========================================================
   3D RENDER LOOP
   ========================================================= */
function draw() {
  ctx.save();
  if (state.screenShake > 0.5) {
    ctx.translate((Math.random() - 0.5) * state.screenShake, (Math.random() - 0.5) * state.screenShake);
  }

  // Clear Skybox
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, '#030612');
  skyGrad.addColorStop(0.5, '#09152b');
  skyGrad.addColorStop(0.52, '#00f2fe33');
  skyGrad.addColorStop(1, '#020610');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // Background 3D Stars
  for (let st of state.stars) {
    const pStar = project3D(st.x, st.y, st.z);
    if (pStar) {
      ctx.fillStyle = st.color;
      ctx.fillRect(pStar.sx, pStar.sy, st.size, st.size);
    }
  }

  // 3D Infinite Cyber Grid Floor
  ctx.strokeStyle = '#00f2fe';
  ctx.lineWidth = 1;
  const p = state.player;
  const pxGrid = p.x % 6;
  const pzGrid = p.z % 6;

  for (let z = 2; z < 55; z += 4) {
    const p1 = project3D(p.x - 45, 0, p.z + z - pzGrid);
    const p2 = project3D(p.x + 45, 0, p.z + z - pzGrid);
    if (p1 && p2) {
      ctx.globalAlpha = Math.max(0.1, 1 - (z / 55));
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
    }
  }

  for (let x = -40; x <= 40; x += 6) {
    const p1 = project3D(p.x + x - pxGrid, 0, p.z + 2);
    const p2 = project3D(p.x + x - pxGrid, 0, p.z + 55);
    if (p1 && p2) {
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1.0;

  // Collect All 3D Renderables to Depth-Sort
  const renderList = [];

  // Arena Monoliths
  for (let pil of state.pillars) {
    const pBottom = project3D(pil.x, 0, pil.z);
    const pTop = project3D(pil.x, pil.height, pil.z);
    if (pBottom && pTop) {
      const pw = pil.size * pBottom.scale * 0.8;
      renderList.push({
        depth: pBottom.depth,
        draw: function() {
          const grad = ctx.createLinearGradient(0, pTop.sy, 0, pBottom.sy);
          grad.addColorStop(0, '#00f2fe');
          grad.addColorStop(0.5, '#0a1a36');
          grad.addColorStop(1, '#020610');
          ctx.fillStyle = grad;
          ctx.fillRect(pBottom.sx - pw / 2, pTop.sy, pw, pBottom.sy - pTop.sy);
          ctx.strokeStyle = '#00f2fe';
          ctx.lineWidth = Math.max(1, 25 / pBottom.depth);
          ctx.strokeRect(pBottom.sx - pw / 2, pTop.sy, pw, pBottom.sy - pTop.sy);
        }
      });
    }
  }

  // Pickups
  for (let pk of state.pickups) {
    const pPk = project3D(pk.x, pk.y, pk.z);
    if (pPk) {
      renderList.push({
        depth: pPk.depth,
        draw: function() {
          const sz = Math.max(4, 0.7 * pPk.scale);
          ctx.fillStyle = pk.type === 'hp' ? '#ef4444' : (pk.type === 'ammo' ? '#f59e0b' : '#38bdf8');
          ctx.beginPath();
          ctx.arc(pPk.sx, pPk.sy, sz, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    }
  }

  // 3D Cyborg Soldiers & Mechas
  for (let e of state.enemies) {
    const soldierMesh = render3DCyborgSoldier(e.x, e.y, e.z, e.size, 0, e.color, e.type === 'boss', e.walkCycle);
    if (soldierMesh) {
      renderList.push({
        depth: soldierMesh.depth,
        draw: function() {
          soldierMesh.draw();
          const pHead = project3D(e.x, e.y + e.size * 0.9, e.z);
          if (pHead) {
            const barW = Math.max(26, Math.min(65, 480 / pHead.depth));
            const barH = 5;
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(pHead.sx - barW / 2, pHead.sy - 12, barW, barH);
            ctx.fillStyle = e.color;
            ctx.fillRect(pHead.sx - barW / 2, pHead.sy - 12, barW * (e.hp / e.maxHp), barH);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 0.8;
            ctx.strokeRect(pHead.sx - barW / 2, pHead.sy - 12, barW, barH);
          }
        }
      });
    }
  }

  // Floating Damage Numbers
  for (let dm of state.dmgNumbers) {
    const pDm = project3D(dm.x, dm.y, dm.z);
    if (pDm) {
      renderList.push({
        depth: pDm.depth,
        draw: function() {
          ctx.font = '900 ' + Math.max(11, Math.min(24, 300 / pDm.depth)) + 'px sans-serif';
          ctx.fillStyle = dm.color;
          ctx.shadowColor = '#000';
          ctx.shadowBlur = 5;
          ctx.fillText(dm.text, pDm.sx, pDm.sy);
          ctx.shadowBlur = 0;
        }
      });
    }
  }

  // Bullets
  for (let b of state.bullets) {
    const p1 = project3D(b.x, b.y, b.z);
    const p2 = project3D(b.x - b.vx * 0.8, b.y - b.vy * 0.8, b.z - b.vz * 0.8);
    if (p1 && p2) {
      renderList.push({
        depth: p1.depth,
        draw: function() {
          ctx.strokeStyle = b.color;
          ctx.lineWidth = Math.max(2.5, 80 / p1.depth);
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();
        }
      });
    }
  }

  // Enemy Bullets
  for (let eb of state.enemyBullets) {
    const pEb = project3D(eb.x, eb.y, eb.z);
    if (pEb) {
      renderList.push({
        depth: pEb.depth,
        draw: function() {
          const r = Math.max(3.5, 110 / pEb.depth);
          ctx.fillStyle = eb.color;
          ctx.beginPath();
          ctx.arc(pEb.sx, pEb.sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }
  }

  // Particles
  for (let pt of state.particles) {
    const pPt = project3D(pt.x, pt.y, pt.z);
    if (pPt) {
      renderList.push({
        depth: pPt.depth,
        draw: function() {
          const s = Math.max(2, pt.size * pPt.scale);
          ctx.fillStyle = pt.color;
          ctx.fillRect(pPt.sx - s / 2, pPt.sy - s / 2, s, s);
        }
      });
    }
  }

  // Sort back-to-front
  renderList.sort((a, b) => b.depth - a.depth);
  for (let item of renderList) {
    item.draw();
  }

  // 3D FIRST PERSON GUN VIEW
  drawFPSGun();
  ctx.restore();
}

function drawFPSGun() {
  const w = WEAPONS[state.player.weapon];
  const gunX = W * 0.7 + Math.cos(state.gunBob) * 5;
  const gunY = H - 20 + Math.sin(state.gunBob * 2) * 4 + state.gunRecoil;

  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = w.color;
  ctx.lineWidth = 2.5;

  ctx.beginPath();
  ctx.roundRect(gunX - 25, gunY - 75, 50, 90, [10, 10, 4, 4]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(gunX - 12, gunY - 105, 24, 34);
  ctx.strokeRect(gunX - 12, gunY - 105, 24, 34);

  ctx.fillStyle = w.color;
  ctx.shadowColor = w.color;
  ctx.shadowBlur = 14;
  ctx.fillRect(gunX - 6, gunY - 65, 12, 28);
  ctx.shadowBlur = 0;

  if (state.gunRecoil > 6) {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = w.color;
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(gunX, gunY - 110, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

/* MAIN ANIMATION LOOP */
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

/* LIFECYCLE & RESTART */
function restartGame(mode) {
  getAudio();
  state.score = 0;
  state.kills = 0;
  state.combo = 0;
  state.enemies = [];
  state.bullets = [];
  state.enemyBullets = [];
  state.particles = [];
  state.pickups = [];

  const p = state.player;
  p.x = 0;
  p.y = 1.4;
  p.z = 0;
  p.yaw = 0;
  p.pitch = 0;
  p.hp = 100;
  p.shield = 100;
  p.ammo = [Infinity, 45, 18, 12];
  p.weapon = 0;

  if (typeof mode === 'boolean') {
    setGameMode(mode);
  }

  const scoreEl = document.getElementById('hudScore');
  if (scoreEl) scoreEl.textContent = '0';
  const modalEl = document.getElementById('gameModal');
  if (modalEl) modalEl.style.display = 'none';

  updatePlayerBars();
  updateWeaponHUD();
  startWave(1);
}

function gameOver() {
  playSound('explode');
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
  }

  const modalEl = document.getElementById('gameModal');
  if (document.getElementById('resKills')) document.getElementById('resKills').textContent = state.kills;
  if (document.getElementById('resWave')) document.getElementById('resWave').textContent = state.wave;
  if (document.getElementById('resScore')) document.getElementById('resScore').textContent = state.score;
  if (document.getElementById('resBest')) document.getElementById('resBest').textContent = state.bestScore;
  if (modalEl) modalEl.style.display = 'flex';
}

function setGameMode(isAuto) {
  state.autoBot = isAuto;
  const tabAuto = document.getElementById('tabAutoMode');
  const tabManual = document.getElementById('tabManualMode');
  const hudBadge = document.getElementById('hudModeBadge');

  if (isAuto) {
    tabAuto.classList.add('active', 'auto');
    tabManual.classList.remove('active', 'manual');
    hudBadge.className = 'mode-badge-hud';
    hudBadge.textContent = '🤖 AUTO-BOT AKTIF';
    showToast('🤖 Mode Otomatis Aktif (AI Bermain)');
    playSound('powerup');
  } else {
    tabManual.classList.add('active', 'manual');
    tabAuto.classList.remove('active', 'auto');
    hudBadge.className = 'mode-badge-hud manual';
    hudBadge.textContent = '👤 MODE SENDIRI AKTIF';
    showToast('👤 Mode Sendiri Aktif (Kontrol Manual)');
    playSound('hit');
  }
}

function doShield() {
  if (state.player.shield < state.player.maxShield) {
    state.player.shield = state.player.maxShield;
    updatePlayerBars();
    playSound('powerup');
  }
}

/* TOUCH CONTROLS EVENT ATTACHMENT */
function bindButton(id, onStart, onEnd) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    getAudio();
    if (state.autoBot) setGameMode(false); // Switch to manual upon touching control
    onStart();
    btn.classList.add('active');
  }, { passive: false });
  btn.addEventListener('touchend', (e) => {
    e.preventDefault();
    onEnd && onEnd();
    btn.classList.remove('active');
  }, { passive: false });
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    getAudio();
    if (state.autoBot) setGameMode(false);
    onStart();
    btn.classList.add('active');
  });
  btn.addEventListener('pointerup', (e) => {
    e.preventDefault();
    onEnd && onEnd();
    btn.classList.remove('active');
  });
  btn.addEventListener('pointercancel', (e) => {
    onEnd && onEnd();
    btn.classList.remove('active');
  });
}

bindButton('btnFwd', () => { state.keys.fwd = true; }, () => { state.keys.fwd = false; });
bindButton('btnBack', () => { state.keys.back = true; }, () => { state.keys.back = false; });
bindButton('btnLeft', () => { state.keys.left = true; }, () => { state.keys.left = false; });
bindButton('btnRight', () => { state.keys.right = true; }, () => { state.keys.right = false; });
bindButton('btnTurnL', () => { state.keys.turnL = true; }, () => { state.keys.turnL = false; });
bindButton('btnTurnR', () => { state.keys.turnR = true; }, () => { state.keys.turnR = false; });
bindButton('btnFire', () => { state.keys.fire = true; shootWeapon(); }, () => { state.keys.fire = false; });

bindButton('btnDash', () => {
  if (state.player.dashCooldown <= 0) {
    state.player.dashCooldown = 30;
    state.player.x += Math.sin(state.player.yaw) * 4.5;
    state.player.z += Math.cos(state.player.yaw) * 4.5;
    playSound('laser');
  }
});

bindButton('btnSwitchWpn', () => {
  state.player.weapon = (state.player.weapon + 1) % WEAPONS.length;
  updateWeaponHUD();
  playSound('powerup');
});

bindButton('btnShield', () => {
  doShield();
});

// Mode Selector Tabs
document.getElementById('tabAutoMode').addEventListener('click', () => setGameMode(true));
document.getElementById('tabManualMode').addEventListener('click', () => setGameMode(false));

// Restart Buttons
document.getElementById('btnRestartBot').addEventListener('click', () => restartGame(true));
document.getElementById('btnRestartSolo').addEventListener('click', () => restartGame(false));

/* TOUCH AIM DRAG ON VIEWPORT */
let isDragging = false;
let lastTouchX = 0, lastTouchY = 0;

viewContainer.addEventListener('pointerdown', (e) => {
  getAudio();
  if (state.autoBot) setGameMode(false); // Switch to manual upon aiming manually
  isDragging = true;
  lastTouchX = e.clientX;
  lastTouchY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastTouchX;
  const dy = e.clientY - lastTouchY;
  lastTouchX = e.clientX;
  lastTouchY = e.clientY;

  state.player.yaw += dx * 0.007;
  state.player.pitch = Math.max(-0.6, Math.min(0.6, state.player.pitch + dy * 0.005));
});
window.addEventListener('pointerup', () => { isDragging = false; });
window.addEventListener('pointercancel', () => { isDragging = false; });

// Keyboard Controls (WASD / Arrows / Space / Shift / Q / E)
window.addEventListener('keydown', (e) => {
  getAudio();
  if (state.autoBot) setGameMode(false);
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') state.keys.fwd = true;
  if (k === 's' || k === 'arrowdown') state.keys.back = true;
  if (k === 'a') state.keys.left = true;
  if (k === 'd') state.keys.right = true;
  if (k === 'arrowleft') state.keys.turnL = true;
  if (k === 'arrowright') state.keys.turnR = true;
  if (k === ' ' || k === 'f') { state.keys.fire = true; shootWeapon(); }
  if (k === 'shift' || k === 'e') {
    if (state.player.dashCooldown <= 0) {
      state.player.dashCooldown = 30;
      state.player.x += Math.sin(state.player.yaw) * 4.5;
      state.player.z += Math.cos(state.player.yaw) * 4.5;
      playSound('laser');
    }
  }
  if (k === 'q') {
    state.player.weapon = (state.player.weapon + 1) % WEAPONS.length;
    updateWeaponHUD();
    playSound('powerup');
  }
  if (k === 'c') {
    doShield();
  }
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') state.keys.fwd = false;
  if (k === 's' || k === 'arrowdown') state.keys.back = false;
  if (k === 'a') state.keys.left = false;
  if (k === 'd') state.keys.right = false;
  if (k === 'arrowleft') state.keys.turnL = false;
  if (k === 'arrowright') state.keys.turnR = false;
  if (k === ' ' || k === 'f') state.keys.fire = false;
});

// Unlock audio on any interaction
document.body.addEventListener('touchstart', getAudio, { once: true });
document.body.addEventListener('click', getAudio, { once: true });

// Boot in Mode Otomatis
updatePlayerBars();
updateWeaponHUD();
startWave(1);
</script>
</body>
</html>`;
}

export const config = {
  name: "cube3d",
  alias: ["3d", "shooter", "cube", "voxel3d", "arsenal", "arsenal3d"],
  category: "game",
  description: "ARSENAL 3D - Cyber FPS Shooter (Mode Otomatis AI & Mode Sendiri)",
  usage: ".cube3d",
  example: ".cube3d",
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

    const playerName = m.pushName || "Agent";
    const gameHTML = generateCube3DHTML(playerName);

    const rich = new AIRich(socket);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `🕹️ *ARSENAL 3D: CYBER FPS ARENA*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 *Agent:* ${playerName}\n` +
        `🎯 *Gameplay:* 3D First Person Perspective Shooter\n` +
        `⚡ *Grafis:* Native 60 FPS Canvas 3D Cyber Engine\n` +
        `🔫 *Senjata:* Cyber Vulcan, Apocalypse Shotgun, Railgun & RPG\n\n` +
        `🎮 *PILIHAN DUA MODE PERMAINAN:*\n` +
        `1️⃣ 🤖 *MODE OTOMATIS (AUTO-BOT AI)*\n` +
        `   • AI autopilot bermain sendiri secara otomatis!\n` +
        `   • Auto-Aim, Auto-Fire, Auto-Dodge & Auto Ganti Senjata.\n` +
        `   • Sangat seru ditonton & langsung aksi tanpa capek.\n\n` +
        `2️⃣ 👤 *MODE SENDIRI (MANUAL SOLO)*\n` +
        `   • Kendali penuh di tanganmu!\n` +
        `   • D-Pad 8-Arah untuk jalan & dash kilat ⚡\n` +
        `   • Geser layar untuk membidik 360° & tombol tembak 🔥\n\n` +
        `🔄 *Ganti Mode:* Tinggal ketuk tombol *[🤖 MODE OTOMATIS]* atau *[👤 MODE SENDIRI]* di atas game!\n\n` +
        `👇 Mainkan sekarang di bawah!`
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

    if (m.react) await m.react("🕹️");
  } catch (error) {
    te(error, { m, sock: extra.sock || extra.conn || this }, "[CUBE3D]");
  }
}

export default {
  config,
  handler,
  command: ["cube3d", "3d", "shooter", "cube", "voxel3d", "arsenal", "arsenal3d"],
  alias: ["3d", "shooter", "cube", "voxel3d", "arsenal", "arsenal3d"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
