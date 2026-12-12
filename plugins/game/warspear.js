/**
 * WARSPEAR ONLINE 2D MMORPG - Interactive HTML5 Game for WhatsApp
 * Expanded 3200x3200 World Map & Cinematic Blur Portal Transition System:
 * - 3200x3200 Massive Open World Map with Camera Tracking & Spaced Out Regional Landmarks
 * - Multi-Zone Layout: Central Plaza (1600,1600), Hutan Taman (West), Kota (East), Benteng Void (South)
 * - Ultra-Smooth Blur Portal Transition ("🌀 PORTAL SCENE TELEPORTING...") with Swirling Vortex & Glowing Particles
 * - 2D Retro RPG Pixel Art Humanoid Characters with Walking Animations
 * - Active Enemy AI Attack System & Floating Damage Indicators
 * - Death Modal ("💀 ANDA MATI!") with Stats & Interactive "🔁 RESPAWN SEKARANG" Button
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

function generateWarspearHTML(playerName) {
  const safeName = String(playerName || "Ksatria").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,maximum-scale=1">
<meta name="referrer" content="no-referrer">
<title>⚔️ WARSPEAR ONLINE 2D</title>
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
  max-width:440px;
  margin:0 auto;
  display:flex;
  flex-direction:column;
  position:relative;
  background:#0c0a17;
  border-radius:14px;
  border:1.5px solid #2e264d;
  overflow:hidden;
  box-shadow:0 8px 24px rgba(0,0,0,0.9);
}

/* TOP CANVAS SECTION */
#canvas-wrapper{
  position:relative;
  width:100%;
  height:215px;
  background:#101511;
  overflow:hidden;
  border-radius:12px 12px 0 0;
}

canvas{
  display:block;
  width:100%;
  height:100%;
  image-rendering:pixelated;
}

/* HUD OVERLAYS ON CANVAS */
#hud-player{
  position:absolute;
  top:6px;
  left:6px;
  background:rgba(18,14,34,0.92);
  border:1.5px solid #fbbf24;
  border-radius:6px;
  padding:4px 8px;
  display:flex;
  align-items:center;
  gap:6px;
  backdrop-filter:blur(5px);
  -webkit-backdrop-filter:blur(5px);
  z-index:10;
  box-shadow:0 3px 8px rgba(0,0,0,0.6);
}

.avatar-box{
  width:26px;
  height:26px;
  background:#2e224e;
  border:1px solid #eab308;
  border-radius:5px;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:13px;
}

.player-info{
  display:flex;
  flex-direction:column;
  gap:2px;
}

.player-title{
  font-size:10px;
  font-weight:bold;
  color:#fef08a;
  letter-spacing:0.3px;
  display:flex;
  align-items:center;
  gap:4px;
}

.lvl-badge{
  background:#9333ea;
  color:#fff;
  font-size:8px;
  padding:1px 4px;
  border-radius:3px;
}

.bar-wrap{
  width:80px;
  height:7px;
  background:rgba(0,0,0,0.6);
  border-radius:4px;
  overflow:hidden;
  border:1px solid rgba(255,255,255,0.2);
  position:relative;
}

.bar-fill-hp{
  height:100%;
  width:100%;
  background:linear-gradient(90deg,#ef4444,#dc2626);
  transition:width 0.2s;
}

.bar-fill-mp{
  height:100%;
  width:100%;
  background:linear-gradient(90deg,#3b82f6,#2563eb);
  transition:width 0.2s;
}

/* SCENE & KILL BADGE OVERLAY */
#hud-scene{
  position:absolute;
  top:6px;
  right:6px;
  background:rgba(18,14,34,0.92);
  border:1.5px solid #38bdf8;
  border-radius:6px;
  padding:4px 8px;
  display:flex;
  flex-direction:column;
  align-items:flex-end;
  gap:2px;
  z-index:10;
  box-shadow:0 3px 8px rgba(0,0,0,0.6);
  backdrop-filter:blur(5px);
}

.scene-title{
  font-size:9.5px;
  font-weight:bold;
  color:#38bdf8;
}

.kill-count{
  font-size:9px;
  font-weight:bold;
  color:#fef08a;
}

/* MINIMAP OVERLAY */
#minimap-card{
  position:absolute;
  bottom:6px;
  right:6px;
  width:64px;
  height:64px;
  background:rgba(12,10,23,0.92);
  border:1.5px solid #64748b;
  border-radius:6px;
  overflow:hidden;
  z-index:10;
  box-shadow:0 3px 10px rgba(0,0,0,0.7);
}

#minimap-canvas{
  width:100%;
  height:100%;
}

/* FLOATING SPEECH BUBBLES */
.speech-bubble{
  position:absolute;
  background:#ffffff;
  color:#1e1b4b;
  font-size:9.5px;
  font-weight:bold;
  padding:3px 7px;
  border-radius:6px;
  border:1px solid #475569;
  box-shadow:0 2px 5px rgba(0,0,0,0.4);
  pointer-events:none;
  transform:translate(-50%,-100%);
  white-space:nowrap;
  z-index:15;
  transition:all 0.1s;
}
.speech-bubble::after{
  content:'';
  position:absolute;
  bottom:-4px;
  left:50%;
  transform:translateX(-50%);
  border-width:4px 4px 0;
  border-style:solid;
  border-color:#ffffff transparent;
}

/* FLOATING COMBAT TEXT */
.dmg-text{
  position:absolute;
  font-weight:900;
  font-size:12px;
  pointer-events:none;
  z-index:20;
  animation:floatUp 0.8s ease-out forwards;
}
@keyframes floatUp{
  0%{opacity:1;transform:translate(-50%,0) scale(0.8);}
  50%{transform:translate(-50%,-16px) scale(1.18);}
  100%{opacity:0;transform:translate(-50%,-30px) scale(1);}
}

/* MIDDLE TOOLBAR */
#mid-bar{
  background:#1a172e;
  border-top:1.5px solid #332d56;
  border-bottom:1.5px solid #332d56;
  padding:5px 6px;
  display:grid;
  grid-template-columns:1fr 1fr 1fr;
  gap:5px;
  z-index:30;
  flex-shrink:0;
}

.mid-btn{
  background:#2e284a;
  border:1px solid #5b4b8a;
  color:#e2e8f0;
  font-size:10.5px;
  font-weight:bold;
  padding:6px 2px;
  border-radius:5px;
  cursor:pointer;
  text-align:center;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:3px;
  box-shadow:0 2px 4px rgba(0,0,0,0.3);
  transition:background 0.15s, transform 0.1s;
}
.mid-btn:active{
  transform:scale(0.96);
}

.mid-btn.btn-tombol{
  background:linear-gradient(180deg,#4c3b6e,#372954);
  color:#f1f5f9;
}
.mid-btn.btn-auto{
  background:linear-gradient(180deg,#4ade80,#22c55e);
  color:#052e16;
  border-color:#86efac;
}
.mid-btn.btn-auto.off{
  background:linear-gradient(180deg,#475569,#334155);
  color:#94a3b8;
  border-color:#64748b;
}
.mid-btn.btn-esc{
  background:linear-gradient(180deg,#d97706,#b45309);
  color:#fef3c7;
  border-color:#fde047;
}

/* BOTTOM GAMEPAD CONTROLLER */
#gamepad{
  background:linear-gradient(180deg,#1c1738,#130f28);
  padding:8px 6px;
  display:flex;
  flex-direction:column;
  gap:6px;
  flex-shrink:0;
  z-index:30;
}

.pad-top-row{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:8px;
}

/* D-PAD DIRECTIONAL CROSS */
.dpad-container{
  width:110px;
  height:110px;
  position:relative;
  flex-shrink:0;
}
.dpad-btn{
  position:absolute;
  background:linear-gradient(180deg,#3b335c,#282142);
  border:1px solid #5b4b8a;
  color:#cbd5e1;
  font-size:13px;
  border-radius:6px;
  display:flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  box-shadow:0 2px 4px rgba(0,0,0,0.4);
}
.dpad-btn:active{
  background:#6d56a0;
  color:#fff;
  transform:scale(0.92);
}
.dpad-up{top:0;left:37px;width:36px;height:36px;}
.dpad-down{bottom:0;left:37px;width:36px;height:36px;}
.dpad-left{top:37px;left:0;width:36px;height:36px;}
.dpad-right{top:37px;right:0;width:36px;height:36px;}
.dpad-center{top:37px;left:37px;width:36px;height:36px;background:#201a38;border-color:#3f3563;pointer-events:none;}

/* ACTION & SKILL GRID */
.action-grid{
  display:grid;
  grid-template-columns:1.2fr 1fr;
  grid-template-rows:1fr 1fr;
  gap:4px;
  flex:1;
}

.act-btn{
  background:linear-gradient(180deg,#38305c,#241e42);
  border:1px solid #5b4b8a;
  border-radius:6px;
  color:#fff;
  font-weight:bold;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  padding:4px 2px;
  box-shadow:0 2px 5px rgba(0,0,0,0.4);
  transition:all 0.1s;
}
.act-btn:active{
  transform:scale(0.94);
  background:#6d56a0;
}
.act-btn .main-txt{
  font-size:10px;
  color:#ffffff;
  letter-spacing:0.3px;
}
.act-btn .sub-txt{
  font-size:8px;
  color:#94a3b8;
  margin-top:1px;
}

.act-basic{
  grid-row:span 2;
  background:linear-gradient(180deg,#5b21b6,#3b0764);
  border-color:#a855f7;
  box-shadow:0 0 10px rgba(168,85,247,0.3);
}
.act-basic .main-txt{
  font-size:12px;
  color:#f3e8ff;
}
.act-skill1{
  background:linear-gradient(180deg,#1e3a8a,#1e1b4b);
  border-color:#3b82f6;
}
.act-skill2{
  background:linear-gradient(180deg,#065f46,#022c22);
  border-color:#10b981;
}
.act-skill3{
  background:linear-gradient(180deg,#991b1b,#450a0a);
  border-color:#ef4444;
}

/* SECOND ACTION ROW (LARI, AKSI, NYAWA, MANA) */
.quick-row{
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:4px;
}
.q-btn{
  background:linear-gradient(180deg,#2e274d,#1e1938);
  border:1.5px solid #4c3f7a;
  border-radius:5px;
  padding:6px 2px;
  color:#e2e8f0;
  font-size:9.5px;
  font-weight:bold;
  text-align:center;
  cursor:pointer;
  box-shadow:0 2px 4px rgba(0,0,0,0.3);
}
.q-btn:active{
  transform:scale(0.95);
  background:#4c3f7a;
}
.q-btn.hp-btn{border-color:#ef4444;color:#fca5a5;}
.q-btn.mp-btn{border-color:#3b82f6;color:#93c5fd;}

/* MENU ROW (TAS, KARAKTER, SKILL, KOTA, BANTUAN) */
.menu-row{
  display:grid;
  grid-template-columns:repeat(5,1fr);
  gap:4px;
}
.m-btn{
  background:linear-gradient(180deg,#272144,#18142d);
  border:1.5px solid #3f3466;
  border-radius:5px;
  padding:6px 2px;
  color:#cbd5e1;
  font-size:9px;
  font-weight:bold;
  text-align:center;
  cursor:pointer;
}

/* MODALS */
.modal-overlay{
  position:absolute;
  inset:0;
  background:rgba(8,6,18,0.88);
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
  display:none;
  align-items:center;
  justify-content:center;
  z-index:100;
  padding:15px;
}
.modal-overlay.active{
  display:flex;
}
.modal-card{
  background:linear-gradient(180deg,#1e1938,#130f26);
  border:2px solid #eab308;
  border-radius:12px;
  width:100%;
  max-width:320px;
  padding:16px;
  box-shadow:0 10px 25px rgba(0,0,0,0.8);
  display:flex;
  flex-direction:column;
  gap:12px;
}
.modal-head{
  display:flex;
  justify-content:space-between;
  align-items:center;
  border-bottom:1px solid #372f5c;
  padding-bottom:8px;
}
.modal-title{
  font-size:14px;
  font-weight:bold;
  color:#fef08a;
}
.modal-close{
  background:none;
  border:none;
  color:#ef4444;
  font-size:18px;
  font-weight:bold;
  cursor:pointer;
}
.modal-body{
  font-size:12px;
  color:#cbd5e1;
  line-height:1.5;
  max-height:220px;
  overflow-y:auto;
}
.modal-item{
  display:flex;
  justify-content:space-between;
  padding:6px 0;
  border-bottom:1px dashed #2e264d;
}

/* CINEMATIC BLUR PORTAL TRANSITION OVERLAY */
.portal-overlay{
  display:none;
  position:absolute;
  inset:0;
  background:rgba(10,8,22,0.88);
  backdrop-filter:blur(25px);
  -webkit-backdrop-filter:blur(25px);
  z-index:180;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  gap:12px;
  text-align:center;
  transition:all 0.5s ease-in-out;
}
.portal-ring{
  width:68px;
  height:68px;
  border:4px solid transparent;
  border-top-color:#38bdf8;
  border-right-color:#a855f7;
  border-bottom-color:#eab308;
  border-radius:50%;
  animation:spinPortal 0.9s cubic-bezier(0.68, -0.55, 0.27, 1.55) infinite;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:32px;
  box-shadow:0 0 25px rgba(56,189,248,0.5);
}
@keyframes spinPortal { 
  0%{transform:rotate(0deg) scale(0.85);} 
  50%{transform:rotate(180deg) scale(1.25);} 
  100%{transform:rotate(360deg) scale(0.85);} 
}
</style>
</head>
<body>

<div id="game-app">

  <!-- CANVAS SCENE AREA -->
  <div id="canvas-wrapper">
    <canvas id="gameCanvas"></canvas>

    <!-- CINEMATIC PORTAL SCENE TRANSITION OVERLAY -->
    <div class="portal-overlay" id="portal-overlay">
      <div class="portal-ring">🌀</div>
      <div style="font-size:15px;font-weight:900;color:#38bdf8;letter-spacing:1.2px;text-shadow:0 0 15px #38bdf8;" id="portal-title">🌀 PORTAL SCENE TELEPORTING...</div>
      <div style="font-size:11.5px;color:#fef08a;font-weight:600;" id="portal-sub">Menuju Kota Zamrud...</div>
    </div>

    <!-- PLAYER HUD OVERLAY -->
    <div id="hud-player">
      <div class="avatar-box">🧙‍♂️</div>
      <div class="player-info">
        <div class="player-title">
          <span id="txt-player-name">${safeName}</span>
          <span class="lvl-badge" id="txt-lvl">Lv. 15</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:2px;">
          <div class="bar-wrap"><div class="bar-fill-hp" id="bar-hp"></div></div>
          <div class="bar-wrap"><div class="bar-fill-mp" id="bar-mp"></div></div>
        </div>
      </div>
    </div>

    <!-- SCENE & KILL BADGE OVERLAY -->
    <div id="hud-scene">
      <div class="scene-title" id="txt-scene-name">🌴 SCENE 1: TAMAN</div>
      <div class="kill-count" id="txt-kills">💀 Musuh: 0 / 25</div>
    </div>

    <!-- MINIMAP OVERLAY -->
    <div id="minimap-card">
      <canvas id="minimap-canvas"></canvas>
    </div>

    <!-- FLOATING SPEECH BUBBLE -->
    <div class="speech-bubble" id="speech-bubble" style="display:none;">Menuju portal...</div>
  </div>

  <!-- MIDDLE TOOLBAR -->
  <div id="mid-bar">
    <div class="mid-btn btn-tombol" onclick="toggleLayout()">◄► TOMBOL</div>
    <div class="mid-btn btn-auto" id="btn-auto-toggle" onclick="toggleAuto()">o AUTO: ON</div>
    <div class="mid-btn btn-esc" onclick="openModal('jeda')">✕ ESC / JEDA</div>
  </div>

  <!-- BOTTOM GAMEPAD CONTROLLER -->
  <div id="gamepad">
    <div class="pad-top-row">
      <!-- D-PAD -->
      <div class="dpad-container">
        <div class="dpad-btn dpad-up" onmousedown="pressDir('up')" onmouseup="stopDir()" ontouchstart="pressDir('up')" ontouchend="stopDir()">▲</div>
        <div class="dpad-btn dpad-left" onmousedown="pressDir('left')" onmouseup="stopDir()" ontouchstart="pressDir('left')" ontouchend="stopDir()">◄</div>
        <div class="dpad-btn dpad-center"></div>
        <div class="dpad-btn dpad-right" onmousedown="pressDir('right')" onmouseup="stopDir()" ontouchstart="pressDir('right')" ontouchend="stopDir()">►</div>
        <div class="dpad-btn dpad-down" onmousedown="pressDir('down')" onmouseup="stopDir()" ontouchstart="pressDir('down')" ontouchend="stopDir()">▼</div>
      </div>

      <!-- ACTION & SKILL GRID -->
      <div class="action-grid">
        <div class="act-btn act-basic" onclick="doAttack()">
          <span class="main-txt">BASIC</span>
          <span class="sub-txt">KIRI</span>
        </div>
        <div class="act-btn act-skill1" onclick="useSkill(1)">
          <span class="main-txt">1</span>
          <span class="sub-txt">KANAN</span>
        </div>
        <div class="act-btn act-skill2" onclick="useSkill(2)">
          <span class="main-txt">2</span>
          <span class="sub-txt">Q</span>
        </div>
        <div class="act-btn act-skill3" onclick="useSkill(3)">
          <span class="main-txt">3</span>
          <span class="sub-txt">E</span>
        </div>
      </div>
    </div>

    <!-- QUICK ACTIONS -->
    <div class="quick-row">
      <div class="q-btn" onclick="toggleRun()">LARI</div>
      <div class="q-btn" onclick="doAction()">AKSI</div>
      <div class="q-btn hp-btn" onclick="usePotion('hp')">NYAWA</div>
      <div class="q-btn mp-btn" onclick="usePotion('mp')">MANA</div>
    </div>

    <!-- MENUS -->
    <div class="menu-row">
      <div class="m-btn" onclick="openModal('tas')">TAS</div>
      <div class="m-btn" onclick="openModal('karakter')">KARAKTER</div>
      <div class="m-btn" onclick="openModal('skill')">SKILL</div>
      <div class="m-btn" onclick="teleportTown()">KOTA</div>
      <div class="m-btn" onclick="openModal('bantuan')">BANTUAN</div>
    </div>
  </div>

  <!-- GENERAL MODAL -->
  <div class="modal-overlay" id="modal-box">
    <div class="modal-card">
      <div class="modal-head">
        <span class="modal-title" id="modal-title">INFO</span>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body" id="modal-content">
        <!-- Dynamic content -->
      </div>
    </div>
  </div>

  <!-- DEATH / GAME OVER OVERLAY MODAL -->
  <div class="modal-overlay" id="modal-death" style="z-index:200;">
    <div class="modal-card" style="border-color:#ef4444;text-align:center;background:linear-gradient(180deg,#2a0a0a,#140505);">
      <div style="font-size:36px;margin-bottom:4px;">💀</div>
      <div style="font-size:18px;font-weight:900;color:#ef4444;text-shadow:0 0 10px rgba(239,68,68,0.6);">ANDA MATI!</div>
      <p style="font-size:11px;color:#fca5a5;margin-bottom:8px;">Karakter Anda telah gugur di pertempuran.</p>
      <div id="death-stats" style="background:rgba(0,0,0,0.5);border-radius:8px;padding:8px;font-size:11px;color:#cbd5e1;margin-bottom:12px;"></div>
      <button class="m-btn" style="background:linear-gradient(180deg,#22c55e,#15803d);border-color:#4ade80;color:#fff;font-size:13px;padding:10px;width:100%;border-radius:8px;font-weight:bold;cursor:pointer;" onclick="respawnPlayer()">🔁 RESPAWN SEKARANG</button>
    </div>
  </div>

</div>

<script>
// CANVAS ENGINE SETUP - EXPANDED 3200x3200 WORLD MAP
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const miniCanvas = document.getElementById('minimap-canvas');
const mctx = miniCanvas.getContext('2d');

const MAP_W = 3200;
const MAP_H = 3200;

const W = 360, H = 215;
canvas.width = W;
canvas.height = H;
miniCanvas.width = 60;
miniCanvas.height = 60;

// Canvas roundRect polyfill for older Android WebViews
if (!ctx.roundRect) {
  ctx.roundRect = function(x, y, w, h, r) {
    const radius = typeof r === 'number' ? r : 3;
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

// MULTI-SCENE CONFIGURATION WITH DISTANT LANDMARKS
const SCENES = [
  {
    id: 1,
    name: '🌴 SCENE 1: TAMAN',
    targetKills: 25,
    bgGrass: '#1b3318',
    treeColor: '#122610',
    pathColor: '#85663d',
    centerPos: { x: 800, y: 800 },
    enemyTypes: [
      { name: 'Slime Hijau', color: '#22c55e', headColor: '#86efac', hatColor: '', maxHp: 50, atk: 4, speed: 1.2 },
      { name: 'Goblin Taman', color: '#10b981', headColor: '#a7f3d0', hatColor: '#047857', maxHp: 70, atk: 6, speed: 1.5 }
    ]
  },
  {
    id: 2,
    name: '🏙️ SCENE 2: KOTA',
    targetKills: 35,
    bgGrass: '#243042',
    treeColor: '#18202c',
    pathColor: '#526177',
    centerPos: { x: 2400, y: 800 },
    enemyTypes: [
      { name: 'Skeleton Guard', color: '#cbd5e1', headColor: '#f1f5f9', hatColor: '#475569', maxHp: 100, atk: 10, speed: 1.8 },
      { name: 'City Bandit', color: '#eab308', headColor: '#fde047', hatColor: '#854d0e', maxHp: 130, atk: 14, speed: 2.0 }
    ]
  },
  {
    id: 3,
    name: '🔥 SCENE 3: BENTENG VOID',
    targetKills: 50,
    bgGrass: '#141416',
    treeColor: '#202023',
    pathColor: '#dc2626',
    centerPos: { x: 2400, y: 2400 },
    enemyTypes: [
      { name: 'Orc Warlord', color: '#dc2626', headColor: '#fca5a5', hatColor: '#991b1b', maxHp: 180, atk: 20, speed: 2.2 },
      { name: 'Dark Demon', color: '#a855f7', headColor: '#f0abfc', hatColor: '#581c87', maxHp: 240, atk: 26, speed: 2.5 }
    ]
  }
];

// GAME STATE
const state = {
  currentSceneIdx: 0,
  sceneKills: 0,
  player: {
    x: 800, // Start at Scene 1 Taman Hutan (800, 800)
    y: 800,
    hp: 120,
    maxHp: 120,
    mp: 60,
    maxMp: 60,
    lvl: 15,
    exp: 0,
    gold: 1500,
    speed: 4.5,
    running: false,
    auto: true,
    isDead: false
  },
  npcs: [
    { x: 1520, y: 1540, name: 'Penjaga Plaza', talk: 'Map 3200x3200 sangat luas!', color: '#3b82f6', headColor: '#93c5fd', hatColor: '#1d4ed8' },
    { x: 1680, y: 1540, name: 'Penyihir Portal', talk: 'Masuki portal untuk berpindah!', color: '#a855f7', headColor: '#e9d5ff', hatColor: '#7e22ce' }
  ],
  monsters: [],
  effects: [],
  currentKeyDir: null,
  isWarping: false
};

// SPAWN MONSTERS ACROSS EXPANDED MAP IN MULTI-DIRECTIONAL 360 DEGREE SPREAD
function spawnSceneMonsters() {
  state.monsters = [];
  const curScene = SCENES[state.currentSceneIdx];
  const count = Math.min(14, curScene.targetKills);
  const cX = curScene.centerPos.x;
  const cY = curScene.centerPos.y;

  for (let i = 0; i < count; i++) {
    const t = curScene.enemyTypes[Math.floor(Math.random() * curScene.enemyTypes.length)];
    // Distribute evenly across 360 degree angles (North, South, East, West, NE, NW, SE, SW)
    const baseAngle = (i / count) * Math.PI * 2;
    const angle = baseAngle + (Math.random() * 0.3 - 0.15);
    const dist = 160 + Math.random() * 550; // Spread out across wide radius
    
    const mX = Math.max(100, Math.min(MAP_W - 100, cX + Math.cos(angle) * dist));
    const mY = Math.max(100, Math.min(MAP_H - 100, cY + Math.sin(angle) * dist));

    state.monsters.push({
      x: mX,
      y: mY,
      hp: t.maxHp,
      maxHp: t.maxHp,
      name: t.name,
      color: t.color,
      headColor: t.headColor,
      hatColor: t.hatColor,
      atk: t.atk,
      speed: t.speed,
      lastAtk: 0
    });
  }
  updateHUD();
}
spawnSceneMonsters();

function updateHUD() {
  const curScene = SCENES[state.currentSceneIdx];
  document.getElementById('txt-scene-name').innerText = curScene.name;
  document.getElementById('txt-kills').innerText = '💀 Musuh: ' + state.sceneKills + ' / ' + curScene.targetKills;
  document.getElementById('txt-lvl').innerText = 'Lv. ' + state.player.lvl;
  document.getElementById('bar-hp').style.width = Math.max(0, (state.player.hp / state.player.maxHp * 100)) + '%';
  document.getElementById('bar-mp').style.width = Math.max(0, (state.player.mp / state.player.maxMp * 100)) + '%';
}

// 🎨 PIXEL ART HUMANOID CHARACTER SPRITE DRAWER
function drawHumanoidCharacter(ctx, x, y, options) {
  const {
    bodyColor = '#9333ea',
    headColor = '#fcd34d',
    hatColor = '#eab308',
    weaponColor = '#38bdf8',
    isPlayer = false,
    name = '',
    isMoving = false
  } = options;

  ctx.save();
  ctx.translate(x, y);

  const bob = isMoving ? Math.sin(Date.now() / 90) * 2.5 : 0;

  // 1. Foot Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 13, 11.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Legs / Boots
  ctx.fillStyle = '#1e293b';
  const legOffset = isMoving ? Math.sin(Date.now() / 80) * 3.5 : 0;
  ctx.fillRect(-5, 5 + bob, 3.5, 7 + legOffset);
  ctx.fillRect(2, 5 + bob, 3.5, 7 - legOffset);

  // 3. Torso / Body Armor
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.roundRect(-7, -6 + bob, 14, 12, 3);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Gold Belt
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-5, 1 + bob, 10, 2);

  // 4. Left Arm & Shield
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(-9, -1 + bob, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-10, -2 + bob, 2, 4);

  // 5. Right Arm & Weapon Sword
  ctx.fillStyle = bodyColor;
  ctx.fillRect(7, -4 + bob, 3.5, 5);
  ctx.fillStyle = weaponColor;
  ctx.fillRect(9, -13 + bob, 3, 11);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(7, -2 + bob, 6, 2);

  // 6. Head
  ctx.fillStyle = headColor;
  ctx.beginPath();
  ctx.arc(0, -11 + bob, 6, 0, Math.PI * 2);
  ctx.fill();

  // Dark Eyes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-3, -12 + bob, 2, 2);
  ctx.fillRect(1, -12 + bob, 2, 2);

  // 7. Hat / Helmet / Crown
  if (hatColor) {
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.arc(0, -15 + bob, 5.5, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-6, -15 + bob, 12, 2);
  }

  ctx.restore();

  // Name Tag
  if (name) {
    ctx.fillStyle = isPlayer ? '#fef08a' : '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name, x, y - 22);
  }
}

// DRAW EXPANDED 3200x3200 WORLD MAP WITH PROFESSIONAL 2D TERRAIN & LEAF DETAILS
function drawMap() {
  const curScene = SCENES[state.currentSceneIdx];
  const viewX = state.player.x - W / 2;
  const viewY = state.player.y - H / 2;

  // 1. Base Terrain Ground Grid
  ctx.fillStyle = curScene.bgGrass;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(-viewX, -viewY);

  // 2. Professional 2D Tile Grid & Foliage / Leaf Details Across World
  const tileSize = 60;
  const startTileX = Math.floor(Math.max(0, viewX) / tileSize) * tileSize;
  const endTileX = Math.min(MAP_W, Math.ceil((viewX + W) / tileSize) * tileSize);
  const startTileY = Math.floor(Math.max(0, viewY) / tileSize) * tileSize;
  const endTileY = Math.min(MAP_H, Math.ceil((viewY + H) / tileSize) * tileSize);

  for (let x = startTileX; x < endTileX; x += tileSize) {
    for (let y = startTileY; y < endTileY; y += tileSize) {
      const isAlt = ((x / tileSize) + (y / tileSize)) % 2 === 0;

      if (state.currentSceneIdx === 0) { // Scene 1: Taman Hutan
        ctx.fillStyle = isAlt ? '#1d3819' : '#172d14';
        ctx.fillRect(x, y, tileSize, tileSize);

        // Scattered Fallen Green & Golden Leaves 🍃🍂
        if ((x + y) % 180 === 0) {
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(x + 12, y + 16, 5, 3);
          ctx.fillRect(x + 15, y + 14, 3, 5);
          ctx.fillStyle = '#eab308';
          ctx.fillRect(x + 38, y + 42, 4, 3);
        }
        // Small Wild Flowers 🌸🌼
        if ((x * y) % 320 === 0) {
          ctx.fillStyle = '#f472b6';
          ctx.beginPath();
          ctx.arc(x + 28, y + 22, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (state.currentSceneIdx === 1) { // Scene 2: Kota Pavement
        ctx.fillStyle = isAlt ? '#2a374a' : '#202a39';
        ctx.fillRect(x, y, tileSize, tileSize);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.strokeRect(x, y, tileSize, tileSize);

        // Autumn Leaves on Sidewalks 🍁
        if ((x + y) % 200 === 0) {
          ctx.fillStyle = '#f97316';
          ctx.fillRect(x + 20, y + 30, 5, 3);
          ctx.fillRect(x + 23, y + 27, 3, 5);
        }
      } else { // Scene 3: Benteng Void Ash & Lava Cracks 🔥
        ctx.fillStyle = isAlt ? '#18181b' : '#121214';
        ctx.fillRect(x, y, tileSize, tileSize);

        // Pulsing Lava Veins & Glowing Embers 🍂🔥
        if ((x + y) % 240 === 0) {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(x + 10, y + 10);
          ctx.lineTo(x + 35, y + 25);
          ctx.lineTo(x + 50, y + 45);
          ctx.lineWidth = 2;
          ctx.strokeStyle = 'rgba(239,68,68,0.7)';
          ctx.stroke();

          // Burnt Dark Red Leaf & Ember
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(x + 40, y + 15, 4, 3);
        }
      }
    }
  }

  // Outer World Boundary Line
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 8;
  ctx.strokeRect(0, 0, MAP_W, MAP_H);

  // 3. Regional Landmarks across 3200x3200 Map
  // Central Town Plaza (1600, 1600)
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.arc(1600, 1600, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(1600, 1600, 190, 0, Math.PI * 2);
  ctx.fill();

  // Major Connecting Highways / Cobblestone Paths
  ctx.fillStyle = curScene.pathColor;
  ctx.fillRect(1540, 0, 120, MAP_H); // North-South Main Highway
  ctx.fillRect(0, 1540, MAP_W, 120); // East-West Main Highway

  // Scene 1 Hutan Zone (800, 800)
  ctx.fillStyle = '#142a12';
  ctx.beginPath();
  ctx.arc(800, 800, 320, 0, Math.PI * 2);
  ctx.fill();

  // Scene 2 City Zone (2400, 800)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(2100, 500, 600, 600);

  // Scene 3 Benteng Void Zone (2400, 2400)
  ctx.fillStyle = '#27272a';
  ctx.beginPath();
  ctx.arc(2400, 2400, 360, 0, Math.PI * 2);
  ctx.fill();

  // 4. Detailed 2D Canopy Trees & City Buildings with Shadow & Leaves
  for (let x = 200; x <= MAP_W - 200; x += 260) {
    for (let y = 200; y <= MAP_H - 200; y += 260) {
      if (Math.hypot(x - 1600, y - 1600) > 260) {
        if (x > 2000 && y < 1200) { // City Brick Buildings
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(x - 30, y - 30, 75, 75); // Ground Shadow
          ctx.fillStyle = '#334155';
          ctx.fillRect(x - 35, y - 35, 70, 70);
          ctx.fillStyle = '#475569';
          ctx.fillRect(x - 28, y - 28, 56, 56);
          // Glowing Windows 🪟
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(x - 20, y - 20, 10, 10);
          ctx.fillRect(x + 10, y - 20, 10, 10);
        } else { // 2D Oak Canopy Trees with Fallen Leaf Droppings 🌳🍃
          // Tree Shadow
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.beginPath();
          ctx.ellipse(x, y + 10, 30, 12, 0, 0, Math.PI * 2);
          ctx.fill();

          // Trunk Bark
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x - 5, y - 5, 10, 18);

          // Canopy Leaves Outer Ring
          ctx.fillStyle = curScene.treeColor;
          ctx.beginPath();
          ctx.arc(x, y - 10, 32, 0, Math.PI * 2);
          ctx.fill();

          // Canopy Leaves Inner Highlight
          ctx.fillStyle = state.currentSceneIdx === 2 ? '#dc2626' : state.currentSceneIdx === 1 ? '#3b82f6' : '#22c55e';
          ctx.beginPath();
          ctx.arc(x - 4, y - 14, 20, 0, Math.PI * 2);
          ctx.fill();

          // Fallen Leaves around Tree Root 🍃
          ctx.fillStyle = '#86efac';
          ctx.fillRect(x - 16, y + 12, 4, 3);
          ctx.fillRect(x + 12, y + 8, 3, 4);
        }
      }
    }
  }

  // Central Scene Portal Gate (1600, 1600)
  const portalColor = state.currentSceneIdx === 2 ? '#dc2626' : state.currentSceneIdx === 1 ? '#eab308' : '#0284c7';
  ctx.fillStyle = portalColor;
  ctx.beginPath();
  ctx.arc(1600, 1600, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(1600, 1600, 25 + Math.sin(Date.now() / 180) * 6, 0, Math.PI * 2);
  ctx.fill();

  // 3. Draw NPCs
  state.npcs.forEach(npc => {
    drawHumanoidCharacter(ctx, npc.x, npc.y, {
      bodyColor: npc.color,
      headColor: npc.headColor,
      hatColor: npc.hatColor,
      weaponColor: '#fef08a',
      name: npc.name
    });
  });

  // 4. Draw Enemies & Active AI Attacks
  const now = Date.now();
  state.monsters.forEach(m => {
    if (m.hp <= 0) return;

    if (!state.player.isDead && !state.isWarping) {
      const dx = state.player.x - m.x;
      const dy = state.player.y - m.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 25) {
        m.x += (dx / dist) * m.speed;
        m.y += (dy / dist) * m.speed;
        m.isMoving = true;
      } else {
        m.isMoving = false;
        if (now - m.lastAtk > 1400) {
          m.lastAtk = now;
          const dmg = Math.floor(m.atk * (0.8 + Math.random() * 0.4));
          state.player.hp = Math.max(0, state.player.hp - dmg);
          showDmgText('-' + dmg + ' HP', state.player.x, state.player.y, '#ef4444');
          updateHUD();

          state.effects.push({ x: state.player.x, y: state.player.y, r: 16, color: 'rgba(239,68,68,0.7)', alpha: 1 });

          if (state.player.hp <= 0 && !state.player.isDead) {
            triggerPlayerDeath();
          }
        }
      }
    }

    drawHumanoidCharacter(ctx, m.x, m.y, {
      bodyColor: m.color,
      headColor: m.headColor,
      hatColor: m.hatColor,
      weaponColor: '#dc2626',
      name: m.name,
      isMoving: m.isMoving
    });

    ctx.fillStyle = '#000';
    ctx.fillRect(m.x - 15, m.y - 28, 30, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(m.x - 15, m.y - 28, (m.hp / m.maxHp) * 30, 4);
  });

  // 5. Draw Player
  if (!state.player.isDead) {
    drawHumanoidCharacter(ctx, state.player.x, state.player.y, {
      bodyColor: '#9333ea',
      headColor: '#fcd34d',
      hatColor: '#eab308',
      weaponColor: '#38bdf8',
      isPlayer: true,
      name: '${safeName}',
      isMoving: state.player.isMoving
    });
  }

  // 6. Visual Particle Effects
  state.effects.forEach((ef, idx) => {
    ctx.fillStyle = ef.color;
    ctx.beginPath();
    ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
    ctx.fill();
    ef.r += 1.4;
    ef.alpha -= 0.05;
    if (ef.alpha <= 0) state.effects.splice(idx, 1);
  });

  ctx.restore();
}

// MINIMAP RADAR FOR 3200x3200 MAP
function drawMinimap() {
  mctx.fillStyle = '#0f172a';
  mctx.fillRect(0, 0, 60, 60);

  const scale = 60 / MAP_W;

  // Draw Central Plaza Dot
  mctx.fillStyle = '#0284c7';
  mctx.fillRect(1600 * scale - 2, 1600 * scale - 2, 4, 4);

  // Draw Enemies
  mctx.fillStyle = '#ef4444';
  state.monsters.forEach(m => {
    if (m.hp > 0) mctx.fillRect(m.x * scale - 1.5, m.y * scale - 1.5, 3, 3);
  });

  // Draw Player
  mctx.fillStyle = '#38bdf8';
  mctx.fillRect(state.player.x * scale - 2.5, state.player.y * scale - 2.5, 5, 5);
}

// UPDATE SPEECH BUBBLE
function updateSpeechBubble() {
  const bubble = document.getElementById('speech-bubble');
  const viewX = state.player.x - W / 2;
  const viewY = state.player.y - H / 2;

  const screenX = (1520 - viewX);
  const screenY = (1540 - viewY) - 28;

  bubble.style.left = screenX + 'px';
  bubble.style.top = screenY + 'px';
  bubble.style.display = 'block';
}

// PLAYER DEATH MODAL & RESPAWN SYSTEM
function triggerPlayerDeath() {
  state.player.isDead = true;
  state.player.hp = 0;
  updateHUD();

  const deathModal = document.getElementById('modal-death');
  const statsBox = document.getElementById('death-stats');
  if (statsBox) {
    statsBox.innerHTML = \`
      <div class="modal-item"><span>💀 Musuh Kills:</span> <b>\${state.sceneKills}</b></div>
      <div class="modal-item"><span>⭐ Level:</span> <b>Lv. \${state.player.lvl}</b></div>
      <div class="modal-item"><span>💰 Gold:</span> <b>\${state.player.gold} G</b></div>
    \`;
  }
  if (deathModal) deathModal.classList.add('active');
}

function respawnPlayer() {
  const deathModal = document.getElementById('modal-death');
  if (deathModal) deathModal.classList.remove('active');

  state.player.isDead = false;
  state.player.hp = state.player.maxHp;
  state.player.mp = state.player.maxMp;
  teleportTown();
  updateHUD();
  showDmgText('✨ RESPAWN! SEHAT KEMBALI', 1600, 1600, '#22c55e');
}

// MAIN ENGINE LOOP
function loop() {
  if (!state.player.isDead && !state.isWarping) {
    const spd = state.player.running ? state.player.speed * 1.6 : state.player.speed;
    let moved = false;

    if (state.currentKeyDir === 'up') { state.player.y -= spd; moved = true; }
    if (state.currentKeyDir === 'down') { state.player.y += spd; moved = true; }
    if (state.currentKeyDir === 'left') { state.player.x -= spd; moved = true; }
    if (state.currentKeyDir === 'right') { state.player.x += spd; moved = true; }
    state.player.isMoving = moved;

    // Auto-attack mode
    if (state.player.auto && !state.currentKeyDir) {
      let target = state.monsters.find(m => m.hp > 0);
      if (target) {
        const dx = target.x - state.player.x;
        const dy = target.y - state.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 35) {
          state.player.x += (dx / dist) * (spd * 0.75);
          state.player.y += (dy / dist) * (spd * 0.75);
          state.player.isMoving = true;
        } else {
          state.player.isMoving = false;
          if (Math.random() < 0.06) doAttack();
        }
      }
    }

    state.player.x = Math.max(60, Math.min(MAP_W - 60, state.player.x));
    state.player.y = Math.max(60, Math.min(MAP_H - 60, state.player.y));

    // Check proximity to central portal ring (1600, 1600)
    if (Math.hypot(state.player.x - 1600, state.player.y - 1600) < 40 && state.sceneKills >= SCENES[state.currentSceneIdx].targetKills) {
      advanceScene();
    }
  }

  drawMap();
  drawMinimap();
  updateSpeechBubble();

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// CONTROLLER & ATTACK LOGIC
function pressDir(dir) { state.currentKeyDir = dir; }
function stopDir() { state.currentKeyDir = null; }

function doAttack() {
  if (state.player.isDead || state.isWarping) return;
  state.effects.push({ x: state.player.x, y: state.player.y, r: 14, color: 'rgba(168,85,247,0.8)', alpha: 1 });

  state.monsters.forEach(m => {
    if (m.hp > 0 && Math.hypot(m.x - state.player.x, m.y - state.player.y) < 70) {
      const dmg = Math.floor(35 + Math.random() * 25);
      m.hp -= dmg;
      showDmgText('-' + dmg, m.x, m.y, '#fef08a');

      if (m.hp <= 0) {
        state.sceneKills++;
        state.player.exp += 40;
        state.player.gold += 150;
        showDmgText('+40 EXP 💰+150', m.x, m.y, '#22c55e');
        updateHUD();

        const curScene = SCENES[state.currentSceneIdx];
        if (state.sceneKills >= curScene.targetKills) {
          advanceScene();
        } else {
          const t = curScene.enemyTypes[Math.floor(Math.random() * curScene.enemyTypes.length)];
          const angle = Math.random() * Math.PI * 2;
          const cX = curScene.centerPos.x;
          const cY = curScene.centerPos.y;
          const dist = 180 + Math.random() * 700;
          setTimeout(() => {
            m.hp = t.maxHp;
            m.maxHp = t.maxHp;
            m.name = t.name;
            m.color = t.color;
            m.headColor = t.headColor;
            m.hatColor = t.hatColor;
            m.atk = t.atk;
            m.x = cX + Math.cos(angle) * dist;
            m.y = cY + Math.sin(angle) * dist;
          }, 1400);
        }
      }
    }
  });
}

// CINEMATIC BLUR PORTAL TRANSITION FUNCTION
function advanceScene() {
  if (state.isWarping) return;

  if (state.currentSceneIdx < SCENES.length - 1) {
    state.isWarping = true;
    state.currentSceneIdx++;
    state.sceneKills = 0;

    const nextScene = SCENES[state.currentSceneIdx];
    const portalOverlay = document.getElementById('portal-overlay');
    const portalTitle = document.getElementById('portal-title');
    const portalSub = document.getElementById('portal-sub');

    if (portalOverlay) {
      portalTitle.innerText = '🌀 PORTAL SCENE TELEPORTING...';
      portalSub.innerText = 'Menuju ' + nextScene.name + '!';
      portalOverlay.style.display = 'flex';
    }

    // Portal particle vortex burst effect
    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 20 + Math.random() * 120;
      state.effects.push({ x: state.player.x + Math.cos(angle)*r, y: state.player.y + Math.sin(angle)*r, r: 10, color: '#38bdf8', alpha: 1 });
    }

    // Hold blur portal screen cover for 2.2 seconds before warp
    setTimeout(() => {
      state.player.x = nextScene.centerPos.x;
      state.player.y = nextScene.centerPos.y;
      spawnSceneMonsters();
      if (portalOverlay) portalOverlay.style.display = 'none';
      state.isWarping = false;
      showDmgText('✨ WELCOME TO ' + nextScene.name, state.player.x, state.player.y, '#38bdf8');
    }, 2200);

  } else {
    showDmgText('🏆 WARSPEAR CHAMPION! TAMAT!', state.player.x, state.player.y, '#eab308');
  }
}

function useSkill(num) {
  if (state.player.isDead || state.isWarping) return;
  if (state.player.mp < 12) return showDmgText('MANA HABIS!', state.player.x, state.player.y, '#3b82f6');
  state.player.mp -= 12;
  updateHUD();

  if (num === 1) {
    state.effects.push({ x: state.player.x, y: state.player.y, r: 35, color: 'rgba(59,130,246,0.8)', alpha: 1 });
    doAttack();
  } else if (num === 2) {
    state.effects.push({ x: state.player.x, y: state.player.y, r: 50, color: 'rgba(16,185,129,0.8)', alpha: 1 });
    doAttack();
  } else if (num === 3) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 45);
    updateHUD();
    showDmgText('+45 HP (HEAL)', state.player.x, state.player.y, '#22c55e');
  }
}

function toggleRun() {
  state.player.running = !state.player.running;
  showDmgText(state.player.running ? 'LARI: ON' : 'LARI: OFF', state.player.x, state.player.y, '#cbd5e1');
}

function usePotion(type) {
  if (state.player.isDead || state.isWarping) return;
  if (type === 'hp') {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 50);
    updateHUD();
    showDmgText('+50 HP', state.player.x, state.player.y, '#22c55e');
  } else {
    state.player.mp = Math.min(state.player.maxMp, state.player.mp + 40);
    updateHUD();
    showDmgText('+40 MP', state.player.x, state.player.y, '#3b82f6');
  }
}

function doAction() {
  showDmgText('Bicara / Aksi NPC', state.player.x, state.player.y, '#fef08a');
}

function teleportTown() {
  state.player.x = 1600;
  state.player.y = 1600;
  showDmgText('Teleport Plaza!', 1600, 1600, '#38bdf8');
}

function toggleAuto() {
  state.player.auto = !state.player.auto;
  const btn = document.getElementById('btn-auto-toggle');
  if (state.player.auto) {
    btn.className = 'mid-btn btn-auto';
    btn.innerHTML = 'o AUTO: ON';
  } else {
    btn.className = 'mid-btn btn-auto off';
    btn.innerHTML = 'o AUTO: OFF';
  }
}

function toggleLayout() {
  showDmgText('Layout Tombol Updated', state.player.x, state.player.y, '#a855f7');
}

function showDmgText(txt, worldX, worldY, color) {
  const el = document.createElement('div');
  el.className = 'dmg-text';
  el.innerText = txt;
  el.style.color = color;

  const viewX = state.player.x - W / 2;
  const viewY = state.player.y - H / 2;
  el.style.left = (worldX - viewX) + 'px';
  el.style.top = (worldY - viewY) + 'px';

  document.getElementById('canvas-wrapper').appendChild(el);
  setTimeout(() => el.remove(), 850);
}

// MODAL WINDOW SYSTEM
function openModal(type) {
  const box = document.getElementById('modal-box');
  const title = document.getElementById('modal-title');
  const content = document.getElementById('modal-content');

  box.classList.add('active');

  if (type === 'tas') {
    title.innerText = '🎒 INVENTORY TAS';
    content.innerHTML = \`
      <div class="modal-item"><span>💰 Gold:</span> <b style="color:#fef08a;">\${state.player.gold} G</b></div>
      <div class="modal-item"><span>⚔️ Pedang Zamrud:</span> <b>+45 ATK</b></div>
      <div class="modal-item"><span>🛡️ Perisai Ksatria:</span> <b>+20 DEF</b></div>
      <div class="modal-item"><span>🧪 Ramuan Nyawa:</span> <b>15 Biji</b></div>
      <div class="modal-item"><span>🧪 Ramuan Mana:</span> <b>10 Biji</b></div>
    \`;
  } else if (type === 'karakter') {
    title.innerText = '👤 STATUS KARAKTER';
    content.innerHTML = \`
      <div class="modal-item"><span>Nama:</span> <b>\${safeName}</b></div>
      <div class="modal-item"><span>Level:</span> <b>Lv. \${state.player.lvl}</b></div>
      <div class="modal-item"><span>Status HP:</span> <b style="color:#ef4444;">\${state.player.hp}/\${state.player.maxHp}</b></div>
      <div class="modal-item"><span>Status MP:</span> <b style="color:#3b82f6;">\${state.player.mp}/\${state.player.maxMp}</b></div>
      <div class="modal-item"><span>Scene Progress:</span> <b>Scene \${state.currentSceneIdx + 1} / 3</b></div>
    \`;
  } else if (type === 'skill') {
    title.innerText = '⚡ SKILL POHON';
    content.innerHTML = \`
      <div class="modal-item"><span>[1] Tebasan Petir:</span> <b>12 MP (Active)</b></div>
      <div class="modal-item"><span>[2] Tebasan Badai:</span> <b>12 MP (Active)</b></div>
      <div class="modal-item"><span>[3] Cahaya Penyembuh:</span> <b>12 MP (Active)</b></div>
    \`;
  } else if (type === 'bantuan') {
    title.innerText = '❓ BANTUAN & KONTROL';
    content.innerHTML = \`
      <p><b>🕹️ Cara Bermain:</b></p>
      <p>• <b>Map Luas:</b> 3200x3200 Pixel World Map</p>
      <p>• <b>Portal Scene:</b> Transisi Blur & Animasi Vortex</p>
      <p>• <b>Scene 1:</b> Taman Hutan (800,800)</p>
      <p>• <b>Scene 2:</b> Kota Gedung (2400,800)</p>
      <p>• <b>Scene 3:</b> Benteng Void (2400,2400)</p>
    \`;
  } else if (type === 'jeda') {
    title.innerText = '⏸️ MENU JEDA';
    content.innerHTML = \`
      <p style="text-align:center;margin-bottom:12px;">Game Paused</p>
      <button class="m-btn" style="width:100%;padding:10px;margin-bottom:6px;background:#16a34a;" onclick="closeModal()">Lanjutkan</button>
      <button class="m-btn" style="width:100%;padding:10px;background:#dc2626;" onclick="teleportTown();closeModal();">Kembali Ke Kota</button>
    \`;
  }
}

function closeModal() {
  document.getElementById('modal-box').classList.remove('active');
}
</script>
</body>
</html>`;
}

export const config = {
  name: "warspear",
  alias: ["rpgmini", "warspearonline", "mmorpg"],
  command: ["warspear", "rpgmini", "warspearonline", "mmorpg"],
  category: "game",
  description: "WARSPEAR ONLINE 2D MMORPG - Interactive HTML5 Game in WhatsApp",
  usage: ".warspear",
  example: ".warspear",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
};

export async function handler(m, extra = {}) {
  try {
    const socket = extra.sock || extra.conn || extra.socket || this;
    const chatJid = m.chat || m.key?.remoteJid;
    const playerName = m.pushName || "Ksatria";
    const gameHTML = generateWarspearHTML(playerName);

    const rich = new AIRich(socket);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `⚔️ *WARSPEAR ONLINE 2D MMORPG*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 *Player:* ${playerName}\n` +
        `🗺️ *Map Size:* 3200x3200 World Map (Super Luas)\n` +
        `🌀 *Portal Transition:* Cinematic Blur Vortex\n` +
        `🌴 *Scene 1:* Taman Hutan (25 Musuh)\n` +
        `🏙️ *Scene 2:* Kota Gedung (35 Musuh)\n` +
        `🔥 *Scene 3:* Benteng Void (50 Musuh)\n\n` +
        ` Tap layar di bawah untuk bermain!`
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
    te(error, { m, sock: extra.sock || extra.conn }, "[WARSPEAR]");
  }
}

export default {
  config,
  handler,
  command: ["warspear", "rpgmini", "warspearonline", "mmorpg"],
  alias: ["rpgmini", "warspearonline", "mmorpg"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};

