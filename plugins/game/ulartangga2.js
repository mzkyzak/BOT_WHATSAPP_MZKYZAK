/**
 * plugins/game/ulartangga2.js
 * Game Ular Tangga 2 (Snakes & Ladders King) HTML5 Web Interaktif
 * Responsive AIRich Web Card for WhatsApp Baileys
 * 
 * Features:
 * - Menu Pilihan Map (Klasik, Rimba Ular, Menara Langit)
 * - Pilihan Jumlah Pemain (2 s/d 4 Pemain)
 * - Mode Fleksibel: Pemain Manusia (Pass & Play) & Bot AI di setiap slot
 * - Visual Board persis game Play Store (panah alur, ular berbintik, tangga 3D, pin bidak)
 * - Web Audio API SFX & Confetti Victory
 * 
 * Command: .ulartangga2
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "ulartangga2",
  alias: ["ut2", "snakeladder2", "sl2", "ular2"],
  category: "game",
  description: "Game Ular Tangga 2 Play Store Style (Multi-Map & 2-4 Player / Bot) HTML5 Web Interaktif",
  usage: ".ulartangga2",
  example: ".ulartangga2",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>🐍 Ular Tangga King</title>
<style>
:root{
  --bg:#090d16;--card:#131a29;--card2:#1a2336;--border:#26354f;
  --text:#f8fafc;--muted:#94a3b8;--gold:#f59e0b;--accent:#38bdf8;
  --p1:#ef4444;--p2:#3b82f6;--p3:#10b981;--p4:#eab308;
  --tile-even:#f1e7d0;--tile-odd:#edd9be;--tile-text:#47341e;
}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
html,body{
  min-height:100vh;background:radial-gradient(120% 100% at 50% 0%,#1e293b 0%,var(--bg) 60%);
  color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,sans-serif;
  overflow-x:hidden;display:flex;justify-content:center;align-items:flex-start;padding:6px;
}
.app{width:100%;max-width:440px;display:flex;flex-direction:column;gap:8px}

/* SCREENS */
.screen{display:none;flex-direction:column;gap:10px;width:100%}
.screen.active{display:flex}

/* HEADER */
.top-bar{
  background:linear-gradient(135deg,#1e293b,#0f172a);border:1.5px solid var(--border);
  border-radius:18px;padding:9px 12px;display:flex;align-items:center;justify-content:space-between;
  box-shadow:0 8px 24px rgba(0,0,0,.5);
}
.logo-box{display:flex;align-items:center;gap:9px}
.logo-icon{
  width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#eab308,#ca8a04);
  display:grid;place-items:center;font-size:22px;box-shadow:0 0 16px rgba(234,179,8,.4);
}
.logo-text h1{font-size:15px;font-weight:900;letter-spacing:.3px;background:linear-gradient(90deg,#fde047,#38bdf8);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.logo-text p{font-size:9px;color:var(--muted);margin-top:2px}
.top-actions{display:flex;gap:6px}
.icon-btn{
  background:rgba(255,255,255,.06);border:1px solid var(--border);color:var(--text);
  border-radius:10px;padding:5px 9px;font-size:11px;font-weight:800;cursor:pointer;
}

/* LOBBY / MENU */
.card-section{
  background:var(--card);border:1.5px solid var(--border);border-radius:18px;padding:12px;
  display:flex;flex-direction:column;gap:10px;box-shadow:0 6px 20px rgba(0,0,0,.4);
}
.sec-title{font-size:11.5px;font-weight:900;color:var(--accent);display:flex;align-items:center;gap:6px}

/* MAP SELECTOR */
.map-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.map-card{
  background:var(--card2);border:1.5px solid var(--border);border-radius:12px;padding:9px 6px;
  text-align:center;cursor:pointer;transition:all .2s;
}
.map-card.selected{
  border-color:var(--gold);background:linear-gradient(180deg,#2a334a,#1a2336);
  box-shadow:0 0 14px rgba(245,158,11,.35);transform:scale(1.02);
}
.map-icon{font-size:22px;margin-bottom:3px}
.map-name{font-size:10px;font-weight:900;color:var(--text)}
.map-desc{font-size:8px;color:var(--muted);margin-top:2px}

/* PLAYER COUNT & SLOTS */
.count-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.count-btn{
  background:var(--card2);border:1.5px solid var(--border);color:var(--muted);border-radius:10px;
  padding:8px 4px;font-size:11px;font-weight:800;cursor:pointer;
}
.count-btn.active{
  border-color:var(--accent);background:rgba(56,189,248,.12);color:var(--accent);
}
.slots-list{display:flex;flex-direction:column;gap:6px}
.slot-item{
  background:var(--card2);border:1px solid var(--border);border-radius:12px;padding:7px 10px;
  display:flex;align-items:center;justify-content:space-between;
}
.slot-left{display:flex;align-items:center;gap:8px}
.slot-pin{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;box-shadow:0 2px 6px rgba(0,0,0,.5)}
.slot-name{font-size:11px;font-weight:800}
.slot-toggle{
  background:rgba(255,255,255,.05);border:1px solid var(--border);border-radius:8px;
  padding:4px 8px;font-size:9.5px;font-weight:800;color:var(--text);cursor:pointer;
}
.slot-toggle.bot{border-color:var(--accent);color:var(--accent)}

/* PLAY BUTTON */
.btn-start{
  min-height:46px;border-radius:14px;border:none;background:linear-gradient(135deg,#0284c7,#2563eb);
  color:#fff;font-size:14px;font-weight:900;letter-spacing:.3px;cursor:pointer;box-shadow:0 6px 20px rgba(37,99,235,.4);
  display:flex;align-items:center;justify-content:center;gap:8px;transition:transform .15s;
}
.btn-start:active{transform:scale(.98)}

/* ================= GAMEPLAY SCREEN ================= */
.game-top-bar{
  display:flex;align-items:center;justify-content:space-between;background:var(--card);
  border:1px solid var(--border);border-radius:14px;padding:6px 10px;font-size:10px;font-weight:800;
}
.players-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.p-badge{
  background:var(--card);border:1px solid var(--border);border-radius:10px;padding:5px 4px;
  text-align:center;display:flex;flex-direction:column;align-items:center;position:relative;transition:all .2s;
}
.p-badge.turn{
  border-color:var(--gold);background:linear-gradient(180deg,#2a334a,#1a2336);
  box-shadow:0 0 12px rgba(245,158,11,.35);transform:scale(1.02);
}
.p-badge.turn::after{
  content:'ROLL';position:absolute;top:-5px;font-size:6.5px;font-weight:900;
  background:var(--gold);color:#000;padding:1px 4px;border-radius:999px;
}
.p-avatar{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:10px;margin-bottom:2px}
.p-title{font-size:8.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.p-box-num{font-size:8px;font-weight:900;color:var(--gold)}

/* BOARD WRAPPER (PLAY STORE STYLE) */
.board-wrap{
  position:relative;width:100%;aspect-ratio:1;border-radius:16px;padding:4px;
  background:linear-gradient(145deg,#5c3a21,#2a180e);border:3px solid #7c4f2c;
  box-shadow:0 18px 40px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.2);
}
.board{
  position:relative;width:100%;height:100%;display:grid;grid-template-columns:repeat(10,1fr);
  grid-template-rows:repeat(10,1fr);border-radius:10px;overflow:hidden;background:#f3e8d2;
}

/* TILES */
.tile{
  position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;
  font-size:8.5px;font-weight:900;color:var(--tile-text);border:0.5px solid rgba(120,80,40,.2);
}
.tile.even{background:var(--tile-even)}
.tile.odd{background:var(--tile-odd)}
.tile.start{background:#86efac;color:#065f46}
.tile.win{background:#fde047;color:#713f12}
.tile-num{position:absolute;top:1px;left:2px;font-size:7px;font-weight:900;opacity:.85}
.tile-arrow{position:absolute;font-size:11px;font-weight:900;opacity:.15;color:#000;pointer-events:none}
.tile-flag{position:absolute;font-size:10px;top:1px;right:1px}

/* SVG OVERLAY FOR SNAKES & LADDERS */
.board-svg{
  position:absolute;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px);
  pointer-events:none;z-index:5;
}

/* PAWNS (MAP PIN STYLE) */
.pawn{
  position:absolute;width:6.8%;height:6.8%;z-index:10;pointer-events:none;
  transform:translate(-50%,-80%);transition:left .26s ease,top .26s ease,transform .26s;
  display:grid;place-items:center;filter:drop-shadow(0 4px 6px rgba(0,0,0,.75));
}
.pawn.jump{transform:translate(-50%,-105%) scale(1.25)}
.pawn-svg{width:100%;height:100%}

/* CONTROLS AREA */
.ctrl-card{
  background:var(--card);border:1.5px solid var(--border);border-radius:18px;padding:10px;
  display:flex;flex-direction:column;gap:8px;
}
.ctrl-row{display:flex;align-items:center;gap:10px}
.dice-wrap{
  width:58px;height:58px;border-radius:14px;background:linear-gradient(145deg,#ffffff,#e2e8f0);
  border:2px solid #cbd5e1;box-shadow:0 8px 16px rgba(0,0,0,.5);display:grid;place-items:center;
  cursor:pointer;flex-shrink:0;transition:transform .15s;
}
.dice-wrap:active{transform:scale(.95)}
.dice-wrap.rolling{animation:diceSpin .35s ease infinite}
@keyframes diceSpin{
  0%,100%{transform:rotate(0deg) scale(1)}
  25%{transform:rotate(-14deg) scale(1.08)}
  75%{transform:rotate(14deg) scale(1.08)}
}
.pips-grid{
  width:100%;height:100%;padding:7px;display:grid;grid-template-columns:repeat(3,1fr);
  grid-template-rows:repeat(3,1fr);place-items:center;
}
.pip{width:7.5px;height:7.5px;border-radius:50%;background:#0f172a}

.turn-info{flex:1;min-width:0}
.turn-title{font-size:12px;font-weight:900;display:flex;align-items:center;gap:5px}
.turn-msg{font-size:9.5px;color:var(--muted);margin-top:2px;line-height:1.3}

.action-row{display:grid;grid-template-columns:2fr 1fr;gap:6px}
.btn-action{
  min-height:40px;border-radius:12px;font-size:12px;font-weight:900;cursor:pointer;
  display:flex;align-items:center;justify-content:center;gap:6px;border:none;
}
.btn-action.roll{background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;box-shadow:0 4px 12px rgba(37,99,235,.4)}
.btn-action.roll:disabled{filter:grayscale(.7) opacity(.6);cursor:not-allowed;box-shadow:none}
.btn-action.sub{background:var(--card2);border:1px solid var(--border);color:var(--text)}

/* LIVE FEED LOG */
.feed-box{
  background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.05);border-radius:10px;
  padding:6px 8px;font-size:9px;color:var(--muted);max-height:42px;overflow-y:auto;
}
.feed-box p{margin:0;line-height:1.35}
.feed-box p b{color:var(--text)}

/* MODAL */
.modal-overlay{
  position:fixed;inset:0;background:rgba(0,0,0,.85);backdrop-filter:blur(6px);
  display:none;place-items:center;z-index:99;padding:16px;
}
.modal-overlay.show{display:grid}
.modal{
  background:linear-gradient(145deg,#1e2638,#131826);border:1.5px solid var(--gold);
  border-radius:22px;padding:22px 18px;text-align:center;width:min(90vw,340px);
  box-shadow:0 20px 60px rgba(0,0,0,.8),0 0 24px rgba(245,158,11,.3);
}
canvas#confetti{position:fixed;inset:0;pointer-events:none;z-index:98}
</style>
</head>
<body>
<canvas id="confetti"></canvas>
<div class="app">

  <!-- ================= LOBBY SCREEN ================= -->
  <div class="screen active" id="screenLobby">
    <div class="top-bar">
      <div class="logo-box">
        <div class="logo-icon">👑</div>
        <div class="logo-text">
          <h1>Ular Tangga King</h1>
          <p>Klasik Play Store Edition</p>
        </div>
      </div>
      <div class="top-actions">
        <button class="icon-btn" id="soundToggleLobby">🔊 Sound</button>
      </div>
    </div>

    <!-- MAP SELECTION -->
    <div class="card-section">
      <div class="sec-title">🗺️ Pilih Papan Permainan</div>
      <div class="map-grid">
        <div class="map-card selected" data-map="klasik">
          <div class="map-icon">🏰</div>
          <div class="map-name">Klasik</div>
          <div class="map-desc">Seimbang & Seru</div>
        </div>
        <div class="map-card" data-map="rimba">
          <div class="map-icon">🌴</div>
          <div class="map-name">Rimba Ular</div>
          <div class="map-desc">Banyak Ular!</div>
        </div>
        <div class="map-card" data-map="menara">
          <div class="map-icon">🪜</div>
          <div class="map-name">Menara Langit</div>
          <div class="map-desc">Banyak Tangga!</div>
        </div>
      </div>
    </div>

    <!-- PLAYER SETUP (2 - 4 PLAYERS) -->
    <div class="card-section">
      <div class="sec-title">👥 Jumlah Pemain</div>
      <div class="count-row">
        <button class="count-btn active" data-count="2">2 Pemain</button>
        <button class="count-btn" data-count="3">3 Pemain</button>
        <button class="count-btn" data-count="4">4 Pemain</button>
      </div>

      <div class="sec-title" style="margin-top:4px">⚙️ Pengaturan Pemain (Manusia / Bot)</div>
      <div class="slots-list" id="slotsList"></div>
    </div>

    <button class="btn-start" id="btnPlayGame">▶️ MULAI PERMAINAN</button>
  </div>

  <!-- ================= GAMEPLAY SCREEN ================= -->
  <div class="screen" id="screenGame">
    <div class="game-top-bar">
      <div>
        <span id="currentMapName" style="color:var(--gold)">🏰 Map Klasik</span>
      </div>
      <div style="display:flex;gap:6px">
        <button class="icon-btn" id="btnBackMenu">🏠 Menu</button>
        <button class="icon-btn" id="soundToggleGame">🔊 Sound</button>
      </div>
    </div>

    <!-- PLAYERS STATUS BAR -->
    <div class="players-bar" id="playersBar"></div>

    <!-- BOARD WRAPPER -->
    <div class="board-wrap">
      <div class="board" id="boardGrid"></div>
      <svg class="board-svg" id="boardSvg" viewBox="0 0 1000 1000"></svg>
      <div id="pawnsLayer"></div>
    </div>

    <!-- CONTROLS -->
    <div class="ctrl-card">
      <div class="ctrl-row">
        <div class="dice-wrap" id="diceBtn">
          <div class="pips-grid" id="dicePips"></div>
        </div>
        <div class="turn-info">
          <div class="turn-title" id="turnTitle">Giliran Kamu</div>
          <div class="turn-msg" id="turnMsg">Ketuk dadu untuk melangkah!</div>
        </div>
      </div>

      <div class="action-row">
        <button class="btn-action roll" id="rollBtn">🎲 LEMPAR DADU</button>
        <button class="btn-action sub" id="btnRestart">🔄 Ulang</button>
      </div>

      <div class="feed-box" id="feedBox">
        <p>Game dimulai! Capai kotak <b>100</b> untuk menang.</p>
      </div>
    </div>
  </div>

</div>

<!-- WINNER MODAL -->
<div class="modal-overlay" id="winModal">
  <div class="modal">
    <div style="font-size:48px;line-height:1;margin-bottom:6px">🏆</div>
    <h2 id="winTitle" style="color:var(--gold);font-size:18px;font-weight:900">Juara Ular Tangga!</h2>
    <p id="winDesc" style="color:var(--muted);font-size:11px;margin:8px 0 16px">Selamat! Kamu berhasil mencapai puncak kotak 100!</p>
    <button class="btn-start" id="btnModalPlayAgain" style="width:100%;min-height:42px">🎉 Main Lagi</button>
  </div>
</div>

<script>
(function(){
  // --- SOUND SYNTHESIZER ---
  let soundEnabled = true;
  let audioCtx = null;
  function getAudioContext(){
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function playTone(freq, type, duration, gainVal = 0.15) {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch(e){}
  }
  function sfxStep(){ playTone(480, 'sine', 0.08, 0.2); }
  function sfxLadder(){
    if (!soundEnabled) return;
    [380, 500, 640, 800].forEach((f, i) => setTimeout(() => playTone(f, 'triangle', 0.12, 0.2), i * 65));
  }
  function sfxSnake(){
    if (!soundEnabled) return;
    [620, 480, 340, 220].forEach((f, i) => setTimeout(() => playTone(f, 'sawtooth', 0.14, 0.15), i * 75));
  }
  function sfxRoll(){
    if (!soundEnabled) return;
    for (let i = 0; i < 4; i++) setTimeout(() => playTone(180 + Math.random() * 80, 'square', 0.04, 0.08), i * 35);
  }
  function sfxWin(){
    if (!soundEnabled) return;
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 'triangle', 0.35, 0.25), i * 140));
  }

  // --- PROCEDURAL DYNAMIC MAP GENERATOR (ACAK POSISI TIAP MAIN) ---
  let currentMap = null;

  function generateDynamicMap(presetKey) {
    const ladders = {};
    const snakes = {};
    const occupied = new Set([1, 100]); // 1 dan 100 tidak boleh ada ular/tangga

    let ladderCount = 8;
    let snakeCount = 12; // "minimal ular banyak": default 12 ular!

    if (presetKey === 'rimba') {
      ladderCount = 6;
      snakeCount = 15; // Rimba: ekstra banyak ular (15 ekor ular!)
    } else if (presetKey === 'menara') {
      ladderCount = 13;
      snakeCount = 9;
    }

    function rand(min, max) {
      if (window.crypto && window.crypto.getRandomValues) {
        const a = new Uint32Array(1);
        window.crypto.getRandomValues(a);
        return min + (a[0] % (max - min + 1));
      }
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 1. Generate Ladders (kaki ke puncak)
    let lTries = 0;
    while (Object.keys(ladders).length < ladderCount && lTries < 400) {
      lTries++;
      const foot = rand(2, 79);
      if (occupied.has(foot)) continue;

      const footRow = Math.floor((foot - 1) / 10);
      const minTop = (footRow + 1) * 10 + 1;
      const maxTop = Math.min(99, minTop + 36);
      if (minTop >= 99) continue;

      const top = rand(minTop, maxTop);
      if (top <= foot || occupied.has(top)) continue;

      ladders[foot] = top;
      occupied.add(foot);
      occupied.add(top);
    }

    // 2. Ular pamungkas di dekat kotak 100
    const dangerHead = rand(97, 99);
    if (!occupied.has(dangerHead)) {
      const dangerTail = rand(60, 79);
      if (!occupied.has(dangerTail)) {
        snakes[dangerHead] = dangerTail;
        occupied.add(dangerHead);
        occupied.add(dangerTail);
      }
    }

    // 3. Generate Snakes ("minimal ular banyak")
    let sTries = 0;
    while (Object.keys(snakes).length < snakeCount && sTries < 600) {
      sTries++;
      const head = rand(15, 98);
      if (occupied.has(head)) continue;

      const headRow = Math.floor((head - 1) / 10);
      const maxTail = headRow * 10 - 1;
      const minTail = Math.max(2, maxTail - 42);
      if (minTail >= head) continue;

      const tail = rand(minTail, maxTail);
      if (tail >= head || occupied.has(tail)) continue;

      snakes[head] = tail;
      occupied.add(head);
      occupied.add(tail);
    }

    const titles = {
      klasik: '🏰 Map Klasik (' + Object.keys(snakes).length + ' Ular Acak)',
      rimba: '🌴 Rimba Ular (' + Object.keys(snakes).length + ' Ular Buas!)',
      menara: '🪜 Menara Langit (' + Object.keys(ladders).length + ' Tangga, ' + Object.keys(snakes).length + ' Ular)'
    };

    return {
      name: titles[presetKey] || 'Map Ular Tangga',
      ladders,
      snakes
    };
  }

  // --- PLAYERS DEFINITION ---
  const ALL_SLOTS = [
    { id: 0, name: 'P1 (Merah)', color: '#ef4444', isBot: false, pos: 1 },
    { id: 1, name: 'P2 (Biru)', color: '#3b82f6', isBot: true, pos: 1 },
    { id: 2, name: 'P3 (Hijau)', color: '#10b981', isBot: true, pos: 1 },
    { id: 3, name: 'P4 (Kuning)', color: '#eab308', isBot: true, pos: 1 }
  ];

  let selectedMapKey = 'klasik';
  let playerCount = 2;
  let activePlayers = [];
  let currentTurn = 0;
  let isRolling = false;
  let isMoving = false;
  let gameOver = false;

  // --- LOBBY SETUP ---
  const slotsList = document.getElementById('slotsList');

  function renderLobbySlots() {
    slotsList.innerHTML = '';
    for (let i = 0; i < playerCount; i++) {
      const slot = ALL_SLOTS[i];
      const div = document.createElement('div');
      div.className = 'slot-item';
      div.innerHTML = 
        '<div class="slot-left">' +
          '<div class="slot-pin" style="background:' + slot.color + ';color:#fff">' + (i + 1) + '</div>' +
          '<div class="slot-name">' + slot.name + '</div>' +
        '</div>' +
        '<button class="slot-toggle ' + (slot.isBot ? 'bot' : '') + '" data-idx="' + i + '">' +
          (slot.isBot ? '🤖 Bot AI' : '👤 Manusia') +
        '</button>';
      slotsList.appendChild(div);
    }

    document.querySelectorAll('.slot-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        ALL_SLOTS[idx].isBot = !ALL_SLOTS[idx].isBot;
        renderLobbySlots();
      });
    });
  }

  // MAP SELECT LISTENERS
  document.querySelectorAll('.map-card').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('.map-card').forEach(x => x.classList.remove('selected'));
      c.classList.add('selected');
      selectedMapKey = c.dataset.map;
    });
  });

  // PLAYER COUNT LISTENERS
  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      playerCount = parseInt(btn.dataset.count, 10);
      renderLobbySlots();
    });
  });

  // SCREEN SWITCH
  const screenLobby = document.getElementById('screenLobby');
  const screenGame = document.getElementById('screenGame');

  function showScreen(name) {
    screenLobby.classList.toggle('active', name === 'lobby');
    screenGame.classList.toggle('active', name === 'game');
  }

  document.getElementById('btnPlayGame').addEventListener('click', () => {
    startGame();
  });
  document.getElementById('btnBackMenu').addEventListener('click', () => {
    showScreen('lobby');
  });

  // --- TILE COORDINATES HELPER ---
  function tileToCoord(n) {
    const row = Math.floor((n - 1) / 10);
    const rem = (n - 1) % 10;
    const col = (row % 2 === 0) ? rem : (9 - rem);
    const x = col * 100 + 50;
    const y = (9 - row) * 100 + 50;
    return { x, y, col, row };
  }

  // --- BUILD 10x10 BOARD ---
  const boardGrid = document.getElementById('boardGrid');
  const boardSvg = document.getElementById('boardSvg');
  const pawnsLayer = document.getElementById('pawnsLayer');

  function buildBoardGrid(mapConfig) {
    boardGrid.innerHTML = '';
    const ladders = (mapConfig && mapConfig.ladders) || {};
    const snakes = (mapConfig && mapConfig.snakes) || {};

    for (let r = 9; r >= 0; r--) {
      for (let c = 0; c < 10; c++) {
        const rem = (r % 2 === 0) ? c : (9 - c);
        const tileNum = r * 10 + rem + 1;
        const div = document.createElement('div');
        div.className = 'tile ' + (tileNum % 2 === 0 ? 'even' : 'odd');
        if (tileNum === 1) div.classList.add('start');
        if (tileNum === 100) div.classList.add('win');

        // Direction Arrow in tile background (Play Store style)
        const arrow = (r % 2 === 0) ? '›' : '‹';

        let badge = '';
        if (ladders[tileNum]) badge = '<span style="color:#0284c7;font-size:7px;position:absolute;bottom:1px;right:2px;font-weight:900">🪜' + ladders[tileNum] + '</span>';
        if (snakes[tileNum]) badge = '<span style="color:#dc2626;font-size:7px;position:absolute;bottom:1px;right:2px;font-weight:900">🐍' + snakes[tileNum] + '</span>';

        div.innerHTML = 
          '<span class="tile-num">' + tileNum + '</span>' +
          '<span class="tile-arrow">' + arrow + '</span>' +
          badge +
          (tileNum === 100 ? '<span class="tile-flag">🚩</span>' : '') +
          (tileNum === 1 ? '<span class="tile-flag" style="bottom:1px;left:auto;right:1px">🏠</span>' : '');

        boardGrid.appendChild(div);
      }
    }
  }

  // --- DRAW SNAKES & LADDERS (PLAY STORE GRAPHICS) ---
  function drawSvgMap(mapConfig) {
    let svgHtml = '<defs>' +
      '<filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">' +
        '<feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.6"/>' +
      '</filter>' +
      // Ladder Cyan / Sky Blue Gradient
      '<linearGradient id="ladderRail" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#bae6fd"/>' +
        '<stop offset="100%" stop-color="#38bdf8"/>' +
      '</linearGradient>' +
      // Snake Green Gradient with Spots
      '<linearGradient id="snakeBody" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#22c55e"/>' +
        '<stop offset="60%" stop-color="#15803d"/>' +
        '<stop offset="100%" stop-color="#166534"/>' +
      '</linearGradient>' +
    '</defs>';

    // Draw Ladders (Realistic 3D light-blue ladders like image)
    Object.keys(mapConfig.ladders).forEach(startStr => {
      const start = parseInt(startStr, 10);
      const end = mapConfig.ladders[start];
      const p1 = tileToCoord(start);
      const p2 = tileToCoord(end);

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      const ux = (-dy / len) * 13;
      const uy = (dx / len) * 13;

      // Two Rails with 3D drop shadow
      svgHtml += '<line x1="' + (p1.x + ux) + '" y1="' + (p1.y + uy) + '" x2="' + (p2.x + ux) + '" y2="' + (p2.y + uy) + '" stroke="url(#ladderRail)" stroke-width="6" stroke-linecap="round" filter="url(#shadow)"/>';
      svgHtml += '<line x1="' + (p1.x - ux) + '" y1="' + (p1.y - uy) + '" x2="' + (p2.x - ux) + '" y2="' + (p2.y - uy) + '" stroke="url(#ladderRail)" stroke-width="6" stroke-linecap="round" filter="url(#shadow)"/>';

      // Rungs
      const rungs = Math.floor(len / 28);
      for (let r = 1; r < rungs; r++) {
        const t = r / rungs;
        const rx = p1.x + dx * t;
        const ry = p1.y + dy * t;
        svgHtml += '<line x1="' + (rx + ux) + '" y1="' + (ry + uy) + '" x2="' + (rx - ux) + '" y2="' + (ry - uy) + '" stroke="#e0f2fe" stroke-width="4" stroke-linecap="round"/>';
      }
    });

    // Draw Snakes (Curved spotted green snakes like image)
    Object.keys(mapConfig.snakes).forEach(headStr => {
      const head = parseInt(headStr, 10);
      const tail = mapConfig.snakes[head];
      const pHead = tileToCoord(head);
      const pTail = tileToCoord(tail);

      const dx = pTail.x - pHead.x;
      const dy = pTail.y - pHead.y;
      const len = Math.hypot(dx, dy);
      const wave = (len > 320 ? 55 : 35);
      const nx = (-dy / len) * wave;
      const ny = (dx / len) * wave;

      const c1x = pHead.x + dx * 0.3 + nx;
      const c1y = pHead.y + dy * 0.3 + ny;
      const c2x = pHead.x + dx * 0.7 - nx;
      const c2y = pHead.y + dy * 0.7 - ny;

      // Snake Body Outline & Body
      svgHtml += '<path d="M ' + pHead.x + ' ' + pHead.y + ' C ' + c1x + ' ' + c1y + ', ' + c2x + ' ' + c2y + ', ' + pTail.x + ' ' + pTail.y + '" fill="none" stroke="#064e3b" stroke-width="11" stroke-linecap="round" filter="url(#shadow)"/>';
      svgHtml += '<path d="M ' + pHead.x + ' ' + pHead.y + ' C ' + c1x + ' ' + c1y + ', ' + c2x + ' ' + c2y + ', ' + pTail.x + ' ' + pTail.y + '" fill="none" stroke="url(#snakeBody)" stroke-width="8" stroke-linecap="round"/>';

      // Snake Spots (Dotted overlay)
      svgHtml += '<path d="M ' + pHead.x + ' ' + pHead.y + ' C ' + c1x + ' ' + c1y + ', ' + c2x + ' ' + c2y + ', ' + pTail.x + ' ' + pTail.y + '" fill="none" stroke="#86efac" stroke-width="3" stroke-dasharray="3, 16" stroke-linecap="round"/>';

      // Snake Head (Friendly/Cute snake)
      svgHtml += '<circle cx="' + pHead.x + '" cy="' + pHead.y + '" r="10" fill="#22c55e" stroke="#064e3b" stroke-width="2"/>';
      svgHtml += '<circle cx="' + (pHead.x - 3) + '" cy="' + (pHead.y - 2) + '" r="2.5" fill="#000"/>';
      svgHtml += '<circle cx="' + (pHead.x + 3) + '" cy="' + (pHead.y - 2) + '" r="2.5" fill="#000"/>';
      svgHtml += '<circle cx="' + (pHead.x - 2) + '" cy="' + (pHead.y - 3) + '" r="1" fill="#fff"/>';
      svgHtml += '<circle cx="' + (pHead.x + 4) + '" cy="' + (pHead.y - 3) + '" r="1" fill="#fff"/>';

      // Snake Tongue
      svgHtml += '<path d="M ' + pHead.x + ' ' + (pHead.y - 10) + ' L ' + pHead.x + ' ' + (pHead.y - 15) + ' M ' + pHead.x + ' ' + (pHead.y - 15) + ' L ' + (pHead.x - 3) + ' ' + (pHead.y - 18) + ' M ' + pHead.x + ' ' + (pHead.y - 15) + ' L ' + (pHead.x + 3) + ' ' + (pHead.y - 18) + '" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/>';

      // Tail Tip
      svgHtml += '<circle cx="' + pTail.x + '" cy="' + pTail.y + '" r="3" fill="#14532d"/>';
    });

    boardSvg.innerHTML = svgHtml;
  }

  // --- PAWNS AS MAP PINS (PLAY STORE REFERENCE) ---
  function updatePawns() {
    pawnsLayer.innerHTML = '';
    const onTile = {};
    activePlayers.forEach(p => {
      onTile[p.pos] = onTile[p.pos] || [];
      onTile[p.pos].push(p);
    });

    activePlayers.forEach(p => {
      const coord = tileToCoord(p.pos);
      const leftPct = (coord.col * 10) + 5;
      const topPct = ((9 - coord.row) * 10) + 5;

      const group = onTile[p.pos] || [];
      const idx = group.indexOf(p);
      let offX = 0, offY = 0;
      if (group.length === 2) {
        offX = idx === 0 ? -5 : 5;
      } else if (group.length > 2) {
        const angles = [0, 90, 180, 270];
        const rad = (angles[idx % 4] * Math.PI) / 180;
        offX = Math.cos(rad) * 6;
        offY = Math.sin(rad) * 6;
      }

      const pawnEl = document.createElement('div');
      pawnEl.className = 'pawn';
      pawnEl.id = 'pawn-' + p.id;
      pawnEl.style.left = 'calc(' + leftPct + '% + ' + offX + 'px)';
      pawnEl.style.top = 'calc(' + topPct + '% + ' + offY + 'px)';

      // SVG PIN MARKER (like image reference)
      pawnEl.innerHTML = 
        '<svg class="pawn-svg" viewBox="0 0 24 32">' +
          '<path d="M12 0C5.37 0 0 5.37 0 12c0 8.5 12 20 12 20s12-11.5 12-20c0-6.63-5.37-12-12-12z" fill="' + p.color + '" stroke="#fff" stroke-width="1.8"/>' +
          '<circle cx="12" cy="11" r="5" fill="#fff"/>' +
          '<text x="12" y="14" font-size="8" font-weight="900" text-anchor="middle" fill="' + p.color + '">' + (p.id + 1) + '</text>' +
        '</svg>';

      pawnsLayer.appendChild(pawnEl);
    });
  }

  // --- SCOREBOARD & STATUS ---
  const playersBar = document.getElementById('playersBar');
  const turnTitle = document.getElementById('turnTitle');
  const turnMsg = document.getElementById('turnMsg');
  const rollBtn = document.getElementById('rollBtn');
  const feedBox = document.getElementById('feedBox');

  function updateScoreboard() {
    playersBar.innerHTML = '';
    activePlayers.forEach((p, i) => {
      const b = document.createElement('div');
      b.className = 'p-badge ' + (i === currentTurn && !gameOver ? 'turn' : '');
      b.innerHTML = 
        '<div class="p-avatar" style="background:' + p.color + ';color:#fff">' + (i + 1) + '</div>' +
        '<div class="p-title">' + (p.isBot ? '🤖 ' : '👤 ') + p.name + '</div>' +
        '<div class="p-box-num">Kotak ' + p.pos + '</div>';
      playersBar.appendChild(b);
    });

    const activeP = activePlayers[currentTurn];
    if (gameOver) {
      turnTitle.innerHTML = '🏆 Permainan Selesai!';
      turnMsg.textContent = 'Tekan Ulang untuk bermain lagi.';
      rollBtn.disabled = true;
    } else if (activeP.isBot) {
      turnTitle.innerHTML = '<span style="color:' + activeP.color + '">🤖 ' + activeP.name + '</span>';
      turnMsg.textContent = 'Sedang melempar dadu...';
      rollBtn.disabled = true;
    } else {
      turnTitle.innerHTML = '<span style="color:' + activeP.color + '">👤 ' + activeP.name + '</span>';
      turnMsg.textContent = 'Ketuk dadu atau tombol Lempar Dadu!';
      rollBtn.disabled = isRolling || isMoving;
    }
  }

  function addLog(msg) {
    const p = document.createElement('p');
    p.innerHTML = msg;
    feedBox.appendChild(p);
    feedBox.scrollTop = feedBox.scrollHeight;
  }

  // --- DICE RENDERING & ROLL ---
  const dicePips = document.getElementById('dicePips');
  const diceBtn = document.getElementById('diceBtn');

  function renderDice(num) {
    dicePips.innerHTML = '';
    const matrix = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    const active = matrix[num] || [4];
    for (let i = 0; i < 9; i++) {
      const d = document.createElement('div');
      if (active.includes(i)) d.className = 'pip';
      dicePips.appendChild(d);
    }
  }

  // --- CRYPTO FAIR RANDOM DICE GENERATOR (CSPRNG) ---
  function getFairDiceRoll() {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return (arr[0] % 6) + 1;
    }
    return Math.floor(Math.random() * 6) + 1;
  }

  function rollAnimation(finalNum, callback) {
    isRolling = true;
    diceBtn.classList.add('rolling');
    sfxRoll();
    let count = 0;
    const maxTumbles = 12 + Math.floor(Math.random() * 6);
    const interval = setInterval(() => {
      const rnd = getFairDiceRoll();
      renderDice(rnd);
      count++;
      if (count > maxTumbles) {
        clearInterval(interval);
        diceBtn.classList.remove('rolling');
        renderDice(finalNum);
        isRolling = false;
        callback();
      }
    }, 40);
  }

  // --- MOVE PLAYER STEP-BY-STEP ---
  async function movePlayer(player, steps) {
    isMoving = true;
    rollBtn.disabled = true;
    addLog('<b>' + player.name + '</b> melempar: <b>' + steps + '</b>');

    const map = currentMap || generateDynamicMap(selectedMapKey);

    // Step by step hop
    for (let i = 0; i < steps; i++) {
      if (player.pos < 100) {
        player.pos++;
        sfxStep();
        const pEl = document.getElementById('pawn-' + player.id);
        if (pEl) pEl.classList.add('jump');
        updatePawns();
        updateScoreboard();
        await new Promise(r => setTimeout(r, 220));
        if (pEl) pEl.classList.remove('jump');
      } else {
        break;
      }
    }

    // Check Ladder
    if (map.ladders[player.pos]) {
      const target = map.ladders[player.pos];
      addLog('🪜 <b>NAIK TANGGA!</b> ' + player.name + ' melesat dari <b>' + player.pos + '</b> ke <b>' + target + '</b>!');
      sfxLadder();
      await new Promise(r => setTimeout(r, 380));
      player.pos = target;
      updatePawns();
      updateScoreboard();
    }
    // Check Snake
    else if (map.snakes[player.pos]) {
      const target = map.snakes[player.pos];
      addLog('🐍 <b>KENA ULAR!</b> ' + player.name + ' melorot dari <b>' + player.pos + '</b> turun ke <b>' + target + '</b>!');
      sfxSnake();
      await new Promise(r => setTimeout(r, 380));
      player.pos = target;
      updatePawns();
      updateScoreboard();
    }

    // Check Win
    if (player.pos >= 100) {
      player.pos = 100;
      updatePawns();
      updateScoreboard();
      gameOver = true;
      sfxWin();
      showWinner(player);
      isMoving = false;
      return;
    }

    // Next player (setiap lemparan termasuk angka 6 langsung bergantian)
    currentTurn = (currentTurn + 1) % activePlayers.length;
    isMoving = false;
    updateScoreboard();

    if (activePlayers[currentTurn].isBot && !gameOver) {
      setTimeout(handleBotTurn, 850);
    }
  }

  function handleBotTurn() {
    if (gameOver || isRolling || isMoving) return;
    const bot = activePlayers[currentTurn];
    if (!bot || !bot.isBot) return;

    const diceNum = getFairDiceRoll();
    rollAnimation(diceNum, () => {
      movePlayer(bot, diceNum);
    });
  }

  function handleHumanRoll() {
    if (gameOver || isRolling || isMoving) return;
    const activeP = activePlayers[currentTurn];
    if (activeP.isBot) return;

    const diceNum = getFairDiceRoll();
    rollAnimation(diceNum, () => {
      movePlayer(activeP, diceNum);
    });
  }

  // --- WINNER CELEBRATION ---
  const winModal = document.getElementById('winModal');
  const winTitle = document.getElementById('winTitle');
  const winDesc = document.getElementById('winDesc');

  function showWinner(winner) {
    winTitle.textContent = (winner.isBot ? '🤖 ' : '🎉 ') + winner.name + ' Menang!';
    winDesc.textContent = winner.name + ' berhasil mencapai kotak 100!';
    winModal.classList.add('show');
    startConfetti();
  }

  function startConfetti() {
    const canvas = document.getElementById('confetti');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces = [];
    const colors = ['#ef4444','#38bdf8','#10b981','#eab308','#ec4899'];
    for (let i = 0; i < 90; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        w: Math.random() * 8 + 4,
        h: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        vy: Math.random() * 3 + 2,
        vx: Math.random() * 2 - 1,
        rot: Math.random() * 360
      });
    }
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.y += p.vy;
        p.x += p.vx;
        p.rot += 3;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        if (p.y > canvas.height) p.y = -10;
      });
      if (winModal.classList.contains('show')) {
        requestAnimationFrame(loop);
      }
    }
    loop();
  }

  // --- START GAME ---
  function startGame() {
    currentMap = generateDynamicMap(selectedMapKey);
    document.getElementById('currentMapName').textContent = currentMap.name;
    winModal.classList.remove('show');
    gameOver = false;
    currentTurn = 0;
    isRolling = false;
    isMoving = false;

    activePlayers = ALL_SLOTS.slice(0, playerCount).map(s => Object.assign({}, s, { pos: 1 }));

    feedBox.innerHTML = '<p>Game dimulai! ' + currentMap.name + ' (' + playerCount + ' Pemain). Silakan lempar dadu!</p>';
    renderDice(1);

    buildBoardGrid(currentMap);
    drawSvgMap(currentMap);
    updatePawns();
    updateScoreboard();

    showScreen('game');

    if (activePlayers[0].isBot) {
      setTimeout(handleBotTurn, 900);
    }
  }

  // --- EVENTS ---
  rollBtn.addEventListener('click', handleHumanRoll);
  diceBtn.addEventListener('click', handleHumanRoll);

  document.getElementById('btnRestart').addEventListener('click', () => {
    startGame();
  });
  document.getElementById('btnModalPlayAgain').addEventListener('click', () => {
    winModal.classList.remove('show');
    showScreen('lobby');
  });

  // Sound Toggles
  function toggleSound(btn) {
    soundEnabled = !soundEnabled;
    const txt = soundEnabled ? '🔊 Sound' : '🔇 Mute';
    document.getElementById('soundToggleLobby').textContent = txt;
    document.getElementById('soundToggleGame').textContent = txt;
  }
  document.getElementById('soundToggleLobby').addEventListener('click', toggleSound);
  document.getElementById('soundToggleGame').addEventListener('click', toggleSound);

  // INIT LOBBY
  renderLobbySlots();
})();
</script>
</body>
</html>`;

async function handler(m, { sock }) {
  try {
    let richSent = false;
    if (false && AIRich) {
      try {
        const ai = new AIRich()
          .setChat(m.chat)
          .setBot(sock)
          .setForwardingScore(1)
          .setIsForwarded(true)
          .setMessageText("Ular Tangga King 👑🐍🎲")
          .setHtmlPayload(html);
        await ai.send(m.chat, sock);
        richSent = true;
      } catch (e) {
        richSent = false;
      }
    }

    if (!richSent) {
      await sock.relayMessage(
        m.chat,
        {
          messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: {},
          },
          botForwardedMessage: {
            message: {
              richResponseMessage: {
                messageType: 1,
                submessages: [
                  {
                    messageType: 2,
                    messageText: "Ular Tangga King 👑🐍🎲",
                  },
                ],
                unifiedResponse: {
                  data: Buffer.from(
                    JSON.stringify({
                      "__typename": "GenAIUnifiedResponse",
response_id: "qiro-ai-ulartangga2-2026",
                      sections: [
                        {
                          "__typename": "GenAIUnifiedResponseSection",
view_model: {
                            primitive: {
                              __typename: "GenAIaeacdsnwHtmlPrimitive",
                              payload: html,
                              trusted_sources: [],
                            },
                            __typename: "GenAISingleLayoutViewModel",
                          },
                        },
                      ],
                    })
                  ).toString("base64"),
                },
                contextInfo: {
                  forwardingScore: 1,
                  isForwarded: true,
                  forwardedAiBotMessageInfo: {
                    botJid: "0@bot",
                  },
                  forwardOrigin: 4,
                },
              },
            },
          },
        },
        {}
      ).catch(() => {});
    }
  } catch (err) {
    if (te) te(err, { m, sock }, "[ULARTANGGA2]");
  }
}

handler.help = ["ulartangga2", "ut2", "snakeladder2", "sl2", "ular2"];
handler.tags = ["game"];
handler.command = /^(ulartangga2|ut2|snakeladder2|sl2|ular2)$/i;
handler.category = "game";
handler.groupOnly = false;
handler.limit = false;
handler.description = "Game Ular Tangga 2 Play Store Style (Multi-Map & 2-4 Player / Bot) HTML5 Web Interaktif";

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ["ulartangga2", "ut2", "snakeladder2", "sl2", "ular2"],
  alias: ["ut2", "snakeladder2", "sl2", "ular2"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {}),
};
