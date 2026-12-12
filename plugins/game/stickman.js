import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const config = {
  name: 'stickman',
  alias: ['stick', 'stickgame', 'stickmanmultiverse', 'stickportal'],
  category: 'game',
  description: 'Game Stickman Multiverse - jelajahi dimensi lain lewat portal kosmik!',
  usage: '.stickman',
  example: '.stickman',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true
};

const HTML = `<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;margin:0;padding:0}
body{background:#030014;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#fff;touch-action:manipulation}
.st-wrap{width:100%;max-width:800px;margin:auto;padding:6px}
.st-card{background:rgba(10,12,24,0.98);border:1.5px solid rgba(0,243,255,0.4);border-radius:18px;overflow:hidden;box-shadow:0 10px 40px rgba(0,243,255,0.2),0 0 25px rgba(157,78,221,0.25);position:relative}
.st-header{padding:9px 14px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center;background:linear-gradient(90deg,rgba(0,243,255,0.1),rgba(157,78,221,0.12))}
.st-brand{display:flex;align-items:center;gap:8px}
.st-icon{width:26px;height:26px;background:#00f3ff;border:2px solid #fff;border-radius:6px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px #00f3ff;font-size:13px}
.st-title-box{display:flex;flex-direction:column}
.st-sub{font-size:8px;letter-spacing:2px;color:#00f3ff;font-weight:800;text-transform:uppercase}
.st-title{font-size:15px;font-weight:900;color:#fff;text-shadow:0 0 12px rgba(0,243,255,0.8);letter-spacing:0.5px}
.st-controls{display:flex;align-items:center;gap:5px}
.st-btn{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:7px;padding:4px 9px;font-size:10px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all 0.2s}
.st-btn:active{transform:scale(0.92);background:rgba(0,243,255,0.25)}
.st-body{padding:8px 10px 10px;position:relative}

/* HUD BAR */
.st-hud{display:flex;justify-content:space-between;align-items:center;background:rgba(6,8,18,0.9);padding:7px 12px;border-radius:8px 8px 0 0;border:1px solid rgba(0,243,255,0.2);border-bottom:none;font-size:10.5px;font-weight:800}
.st-hud-left{display:flex;align-items:center;gap:10px}
.st-hp-wrap{width:110px;height:9px;background:rgba(255,255,255,0.1);border-radius:999px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);position:relative}
.st-hp-bar{width:100%;height:100%;background:linear-gradient(90deg,#ff0055,#00f3ff);border-radius:999px;transition:width 0.15s}
.st-dim-badge{background:linear-gradient(90deg,#9d4edd,#00f3ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:900;font-size:10.5px;letter-spacing:1px}
.st-hud-stats{display:flex;align-items:center;gap:12px;font-size:11px}
.st-stat-orb{color:#ffd700}
.st-stat-kill{color:#ff4757}

/* CANVAS WRAP */
.st-canvas-wrap{position:relative;width:100%;border-radius:0 0 10px 10px;overflow:hidden;border:1.5px solid rgba(0,243,255,0.3);border-top:none;box-shadow:inset 0 0 30px rgba(0,0,0,0.8)}
canvas#game{width:100%;height:auto;display:block;background:#050711;cursor:pointer}

/* TOUCH CONTROLS */
.st-touch-controls{margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.st-dpad{display:flex;gap:8px}
.st-tbtn{background:linear-gradient(180deg,#1e2538,#111524);border:1.5px solid #2f3b58;color:#fff;font-weight:900;font-size:15px;border-radius:12px;width:56px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,0.5);user-select:none}
.st-tbtn:active{transform:scale(0.92);background:#2c3650;border-color:#00f3ff}
.st-actions{display:flex;gap:8px}
.st-btn-atk{background:linear-gradient(180deg,#ff4757,#b31b2c);border:2px solid #ff6b81;width:58px;height:48px;border-radius:12px;font-size:13px;font-weight:900;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 15px rgba(255,71,87,0.4);cursor:pointer}
.st-btn-dash{background:linear-gradient(180deg,#3742fa,#1e272e);border:2px solid #70a1ff;width:52px;height:48px;border-radius:12px;font-size:12px;font-weight:900;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(55,66,250,0.4);cursor:pointer}
.st-btn-jump{background:linear-gradient(180deg,#00f3ff,#0984e3);border:2px solid #74b9ff;width:54px;height:48px;border-radius:12px;font-size:13px;font-weight:900;color:#050711;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 15px rgba(0,243,255,0.4);cursor:pointer}
.st-btn-atk:active,.st-btn-dash:active,.st-btn-jump:active{transform:scale(0.90)}

/* OVERLAYS (MENU & PANDUAN) */
.st-overlay{position:absolute;inset:0;background:rgba(3,0,20,0.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:999;display:none;align-items:center;justify-content:center;padding:10px;box-sizing:border-box}
.st-overlay.active{display:flex}

/* TAMPILAN MENU AWAL */
.st-menu-card{background:linear-gradient(180deg,rgba(16,21,40,0.98),rgba(7,9,20,0.98));border:1.5px solid #00f3ff;border-radius:16px;padding:14px 18px;max-width:440px;width:96%;text-align:center;box-shadow:0 0 35px rgba(0,243,255,0.35);display:flex;flex-direction:column;align-items:center;gap:7px}
.st-menu-badge{font-size:8px;letter-spacing:2px;color:#00f3ff;font-weight:800}
.st-menu-title{font-size:22px;font-weight:900;color:#fff;letter-spacing:1.5px;text-shadow:0 0 16px #00f3ff;margin-top:-3px}
.st-menu-sub{font-size:8px;letter-spacing:3px;color:#9d4edd;font-weight:800;margin-top:-6px}
.st-menu-sprite{width:46px;height:46px;margin:3px auto;position:relative}
.st-menu-stats{display:flex;gap:8px;justify-content:center;width:100%;margin:2px 0 5px}
.st-mstat{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:7px;padding:4px 10px;min-width:65px}
.st-mstat-lbl{display:block;font-size:7.5px;color:#94a3b8;font-weight:800;letter-spacing:0.5px}
.st-mstat-val{display:block;font-size:12px;font-weight:900;color:#00f3ff;margin-top:1px}
.st-menu-btns{display:flex;flex-direction:column;gap:6px;width:100%;max-width:250px}
.st-btn-main{background:linear-gradient(135deg,#00f3ff,#7158e2);color:#030014;font-weight:900;font-size:13px;letter-spacing:1px;border:none;padding:10px 18px;border-radius:999px;cursor:pointer;box-shadow:0 4px 16px rgba(0,243,255,0.5);transition:transform 0.15s}
.st-btn-main:active{transform:scale(0.95)}
.st-menu-row{display:flex;gap:6px;width:100%}
.st-btn-sub{flex:1;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;font-weight:800;font-size:10.5px;padding:6px 8px;border-radius:999px;cursor:pointer;transition:all 0.15s}
.st-btn-sub:active{background:rgba(0,243,255,0.2)}

/* PANDUAN LEBAR & TIDAK TERPOTONG */
.st-modal-box{background:rgba(11,15,32,0.98);border:1.5px solid #00f3ff;border-radius:16px;padding:10px 12px;max-width:580px;width:97%;box-shadow:0 0 35px rgba(0,243,255,0.35);display:flex;flex-direction:column}
.st-modal-title{font-size:13.5px;font-weight:900;color:#00f3ff;margin-bottom:7px;text-transform:uppercase;letter-spacing:1px;text-align:center}
.st-guide-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:9px}
.st-guide-card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:5px 7px;display:flex;align-items:flex-start;gap:5px}
.st-gc-icon{font-size:13px;line-height:1.2;flex-shrink:0}
.st-gc-text b{color:#00f3ff;font-size:9.5px;display:block;margin-bottom:1px}
.st-gc-text p{margin:0;font-size:8.5px;color:#cbd5e1;line-height:1.3}
.st-btn-play{background:linear-gradient(135deg,#00f3ff,#9d4edd);color:#030014;font-weight:900;font-size:11.5px;text-transform:uppercase;letter-spacing:1px;border:none;padding:7px 20px;border-radius:999px;cursor:pointer;box-shadow:0 4px 15px rgba(0,243,255,0.45);align-self:center;transition:transform 0.15s}
.st-btn-play:active{transform:scale(0.95)}
</style>

<div class="st-wrap">
  <div class="st-card">
    <div class="st-header">
      <div class="st-brand">
        <div class="st-icon">⚔️</div>
        <div class="st-title-box">
          <span class="st-sub">MZKYZAK MULTIVERSE</span>
          <span class="st-title">STICKMAN PORTAL REALM</span>
        </div>
      </div>
      <div class="st-controls">
        <button id="btnHeaderMenu" class="st-btn" title="Kembali ke Menu">🏠 Menu</button>
        <button id="btnGuide" class="st-btn" title="Panduan Main">❓ Panduan</button>
        <button id="btnSound" class="st-btn" title="Suara">🔊 Musik</button>
      </div>
    </div>

    <div class="st-body">
      <div class="st-hud">
        <div class="st-hud-left">
          <div class="st-hp-wrap"><div class="st-hp-bar" id="hpBar"></div></div>
          <span class="st-dim-badge" id="dimBadge">🌌 DIMENSI 1: CYBER FOREST</span>
        </div>
        <div class="st-hud-stats">
          <span class="st-stat-orb">✨ <b id="orbCount">0</b></span>
          <span class="st-stat-kill">💀 <b id="killCount">0</b></span>
        </div>
      </div>

      <div class="st-canvas-wrap">
        <canvas id="game" width="720" height="400"></canvas>
      </div>

      <div class="st-touch-controls">
        <div class="st-dpad">
          <button class="st-tbtn" id="btnLeft">◀</button>
          <button class="st-tbtn" id="btnRight">▶</button>
        </div>
        <div class="st-actions">
          <button class="st-btn-dash" id="btnDash">⚡<span style="font-size:7px">DASH</span></button>
          <button class="st-btn-atk" id="btnAtk">⚔️<span style="font-size:7px">TEBAS</span></button>
          <button class="st-btn-jump" id="btnJump">▲<span style="font-size:7px">LOMPAT</span></button>
        </div>
      </div>
    </div>

    <div class="st-overlay active" id="menuOverlay">
      <div class="st-menu-card">
        <div class="st-menu-badge">MZKYZAK MULTIVERSE ADVENTURE</div>
        <div class="st-menu-title">STICKMAN PORTAL</div>
        <div class="st-menu-sub">EXPLORE REALMS & DIMENSIONS</div>
        
        <div class="st-menu-sprite">
          <canvas id="menuStickCanvas" width="46" height="46"></canvas>
        </div>

        <div class="st-menu-stats">
          <div class="st-mstat"><span class="st-mstat-lbl">DUNIA</span><span id="menuWorld" class="st-mstat-val">1 / 3</span></div>
          <div class="st-mstat"><span class="st-mstat-lbl">SOUL ORB</span><span id="menuOrbs" class="st-mstat-val">✨ 0</span></div>
          <div class="st-mstat"><span class="st-mstat-lbl">KILLS</span><span id="menuKills" class="st-mstat-val">💀 0</span></div>
        </div>

        <div class="st-menu-btns">
          <button class="st-btn-main" id="btnStartGame">▶ MULAI PETUALANGAN</button>
          <div class="st-menu-row">
            <button class="st-btn-sub" id="btnMenuGuide">📖 Panduan</button>
            <button class="st-btn-sub" id="btnMenuSound">🔊 Musik: ON</button>
          </div>
        </div>
      </div>
    </div>

    <div class="st-overlay" id="guideModal">
      <div class="st-modal-box">
        <div class="st-modal-title">⚔️ PANDUAN CARA BERMAIN</div>
        <div class="st-guide-grid">
          <div class="st-guide-card">
            <span class="st-gc-icon">🕹️</span>
            <div class="st-gc-text"><b>GERAK & LARI</b><p>Tombol ◀ ▶ di layar atau tombol A / D / Panah Keyboard.</p></div>
          </div>
          <div class="st-guide-card">
            <span class="st-gc-icon">🚀</span>
            <div class="st-gc-text"><b>DOUBLE JUMP (LOMPAT)</b><p>Tap ▲ atau Spasi 2x untuk salto salto tinggi di udara!</p></div>
          </div>
          <div class="st-guide-card">
            <span class="st-gc-icon">⚡</span>
            <div class="st-gc-text"><b>SHADOW DASH</b><p>Tap tombol ⚡ DASH / Shift untuk menerobos musuh & rintangan.</p></div>
          </div>
          <div class="st-guide-card">
            <span class="st-gc-icon">⚔️</span>
            <div class="st-gc-text"><b>PEDANG NEON</b><p>Tap ⚔️ / J / Z untuk kombo tebasan tebasan katana bercahaya!</p></div>
          </div>
          <div class="st-guide-card">
            <span class="st-gc-icon">🌀</span>
            <div class="st-gc-text"><b>PORTAL DIMENSI</b><p>Jelajahi peta hingga ujung untuk masuk portal ke dunia lain!</p></div>
          </div>
          <div class="st-guide-card">
            <span class="st-gc-icon">✨</span>
            <div class="st-gc-text"><b>DUNIA & SOUL ORB</b><p>Kumpulkan Soul Orb berkilau & kalahkan bayangan musuh.</p></div>
          </div>
        </div>
        <button class="st-btn-play" id="btnCloseGuide">✕ TUTUP & MAIN ▶</button>
      </div>
    </div>
  </div>
</div>

<script>
(function() {
  const c = document.getElementById('game');
  const ctx = c.getContext('2d');
  const hpBar = document.getElementById('hpBar');
  const dimBadge = document.getElementById('dimBadge');
  const orbCount = document.getElementById('orbCount');
  const killCount = document.getElementById('killCount');
  const btnSound = document.getElementById('btnSound');
  const btnGuide = document.getElementById('btnGuide');
  const btnHeaderMenu = document.getElementById('btnHeaderMenu');
  const guideModal = document.getElementById('guideModal');
  const btnCloseGuide = document.getElementById('btnCloseGuide');

  const menuOverlay = document.getElementById('menuOverlay');
  const btnStartGame = document.getElementById('btnStartGame');
  const btnMenuGuide = document.getElementById('btnMenuGuide');
  const btnMenuSound = document.getElementById('btnMenuSound');
  const menuWorld = document.getElementById('menuWorld');
  const menuOrbs = document.getElementById('menuOrbs');
  const menuKills = document.getElementById('menuKills');

  const btnLeft = document.getElementById('btnLeft');
  const btnRight = document.getElementById('btnRight');
  const btnJump = document.getElementById('btnJump');
  const btnAtk = document.getElementById('btnAtk');
  const btnDash = document.getElementById('btnDash');

  const GY = 330;

  // ─── AUDIO SYNTHESIZER ───
  let audioCtx = null, isMuted = false, bgmTimer = null, bgmStep = 0;

  function initAudio() {
    if (!audioCtx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) audioCtx = new C();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  // 3 Distinct World Themes (Cyberpunk Arp, Sunset Mystic, Void Ambient)
  const bgmThemes = [
    [220,130, 261,130, 329,130, 392,130, 440,130, 329,130, 261,130, 196,130], // Cyber Forest
    [293,160, 329,160, 392,160, 440,160, 587,200, 440,160, 392,160, 329,160], // Sunset Shrine
    [164,220, 220,220, 246,220, 329,260, 246,220, 220,220, 196,220, 146,260]  // Void Abyss
  ];

  function playBgmStep() {
    if (isMuted || !audioCtx || gameState !== 'PLAYING') return;
    try {
      const notes = bgmThemes[currentWorld % 3];
      const idx = (bgmStep * 2) % notes.length;
      const freq = notes[idx], dur = notes[idx + 1];
      if (freq > 0) {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = currentWorld === 0 ? 'sawtooth' : currentWorld === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        g.gain.setValueAtTime(0.045, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur / 1000));
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime); osc.stop(audioCtx.currentTime + (dur / 1000));
      }
      bgmStep++;
      bgmTimer = setTimeout(playBgmStep, dur + 30);
    } catch(e) {}
  }

  function startBgm() { if (bgmTimer) clearTimeout(bgmTimer); bgmStep = 0; playBgmStep(); }
  function stopBgm() { if (bgmTimer) clearTimeout(bgmTimer); }

  function playSfx(type) {
    if (isMuted || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      if (type === 'slash') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(580, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.11);
      } else if (type === 'dash') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.12);
        g.gain.setValueAtTime(0.2, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.12);
      } else if (type === 'jump') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 0.14);
        g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.14);
      } else if (type === 'orb') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(784, now);
        osc.frequency.setValueAtTime(1174, now + 0.08);
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.25);
      } else if (type === 'warp') {
        // Portal Cosmic Teleport
        [180, 280, 440, 700, 1100].forEach((f, i) => {
          const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(f, now + i * 0.07);
          g.gain.setValueAtTime(0.2, now + i * 0.07);
          g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.07 + 0.25);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(now + i * 0.07); osc.stop(now + i * 0.07 + 0.25);
        });
      } else if (type === 'hit') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'square'; osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.1);
      }
    } catch(e) {}
  }

  // ─── 3 BEAUTIFUL WORLDS & PORTAL LOGIC ───
  const worldConfigs = [
    {
      name: 'DIMENSI 1: CYBER FOREST',
      bgTop: '#0d0826', bgBottom: '#1a0b36',
      accent: '#00f3ff', subAccent: '#ff007f',
      groundBase: '#12172b', groundLine: '#00f3ff',
      portalColor: '#00f3ff'
    },
    {
      name: 'DIMENSI 2: SUNSET SHRINE',
      bgTop: '#3b0d28', bgBottom: '#f39c12',
      accent: '#f1c40f', subAccent: '#e74c3c',
      groundBase: '#2c1820', groundLine: '#f1c40f',
      portalColor: '#f39c12'
    },
    {
      name: 'DIMENSI 3: VOID ABYSS',
      bgTop: '#050212', bgBottom: '#240046',
      accent: '#9d4edd', subAccent: '#00f3ff',
      groundBase: '#0c071e', groundLine: '#9d4edd',
      portalColor: '#9d4edd'
    }
  ];

  let currentWorld = 0;
  let gameState = 'MENU';
  let player, enemies, platforms, orbs, particles, afterImages, floatingTexts;
  let orbsCollected = 0, enemiesKilled = 0;
  let scrollX = 0, worldWidth = 2600;
  let lastTime = 0, warpFlash = 0;
  let keys = { left: false, right: false };

  function buildWorld(worldIdx) {
    currentWorld = worldIdx % 3;
    platforms = []; enemies = []; orbs = []; particles = []; afterImages = []; floatingTexts = [];
    dimBadge.textContent = '🌌 ' + worldConfigs[currentWorld].name;

    // Floating Platforms
    const platData = [
      [240, GY - 70, 110], [420, GY - 110, 120], [600, GY - 70, 90],
      [800, GY - 90, 130], [1050, GY - 120, 110], [1280, GY - 80, 140],
      [1500, GY - 110, 120], [1760, GY - 90, 150], [2020, GY - 120, 130]
    ];
    platData.forEach(([px, py, pw]) => {
      platforms.push({ x: px, y: py, w: pw, h: 14 });
      // Orbs on platforms
      orbs.push({ x: px + pw / 2, y: py - 22, rot: Math.random() * Math.PI, collected: false });
    });

    // Ground orbs
    for (let gx = 180; gx < 2300; gx += 220) {
      orbs.push({ x: gx, y: GY - 30, rot: Math.random() * Math.PI, collected: false });
    }

    // Shadow Enemies with world scaling
    const enemySpawns = [380, 720, 1140, 1420, 1850, 2180];
    enemySpawns.forEach(ex => {
      enemies.push({
        x: ex, y: GY - 52, w: 26, h: 52,
        vx: -1.2, hp: 60 + currentWorld * 25, maxHp: 60 + currentWorld * 25,
        hitTimer: 0, dead: false
      });
    });

    // Portal at end of map (x: 2420)
    worldWidth = 2600;
  }

  function resetPlayer() {
    player = {
      x: 80, y: GY - 54, w: 22, h: 54,
      vx: 0, vy: 0, hp: 100, maxHp: 100,
      isGrounded: true, jumpsLeft: 2,
      facing: 1, runTimer: 0,
      dashTimer: 0, dashCooldown: 0,
      atkTimer: 0, atkCombo: 0,
      scarfPoints: []
    };
    for (let i = 0; i < 6; i++) player.scarfPoints.push({ x: player.x, y: player.y + 12 });
    scrollX = 0;
    updateHud();
  }

  function updateHud() {
    hpBar.style.width = Math.max(0, (player.hp / player.maxHp) * 100) + '%';
    orbCount.textContent = orbsCollected;
    killCount.textContent = enemiesKilled;
    menuWorld.textContent = (currentWorld + 1) + ' / 3';
    menuOrbs.textContent = '✨ ' + orbsCollected;
    menuKills.textContent = '💀 ' + enemiesKilled;
  }

  function enterPortal() {
    playSfx('warp');
    warpFlash = 1.0;
    currentWorld = (currentWorld + 1) % 3;
    floatingTexts.push({ x: 2420, y: GY - 160, text: 'WARPING REALM...', life: 90 });
    setTimeout(() => {
      buildWorld(currentWorld);
      player.x = 80;
      player.y = GY - 54;
      player.vx = 0; player.vy = 0;
      scrollX = 0;
      updateHud();
      startBgm();
    }, 300);
  }

  function startGame() {
    initAudio();
    orbsCollected = 0; enemiesKilled = 0;
    buildWorld(0);
    resetPlayer();
    gameState = 'PLAYING';
    menuOverlay.classList.remove('active');
    guideModal.classList.remove('active');
    startBgm();
  }

  function openMenu() {
    gameState = 'MENU';
    stopBgm();
    menuOverlay.classList.add('active');
    guideModal.classList.remove('active');
    updateHud();
  }

  // Controls triggers
  function doJump() {
    if (gameState !== 'PLAYING') return;
    if (player.jumpsLeft > 0) {
      player.vy = player.jumpsLeft === 2 ? -11.5 : -12.5;
      player.jumpsLeft--;
      player.isGrounded = false;
      playSfx('jump');
      for (let i = 0; i < 6; i++) {
        particles.push({
          x: player.x + 10, y: player.y + player.h,
          vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 2,
          life: 15, color: '#00f3ff'
        });
      }
    }
  }

  function doDash() {
    if (gameState !== 'PLAYING' || player.dashCooldown > 0) return;
    player.dashTimer = 14;
    player.dashCooldown = 45;
    player.vx = player.facing * 11;
    playSfx('dash');
  }

  function doAttack() {
    if (gameState !== 'PLAYING' || player.atkTimer > 0) return;
    player.atkTimer = 16;
    player.atkCombo = (player.atkCombo + 1) % 3;
    playSfx('slash');

    // Hit enemies
    enemies.forEach(e => {
      if (!e.dead && Math.abs(e.x - player.x) < 85 && Math.abs(e.y - player.y) < 60) {
        e.hp -= 35;
        e.hitTimer = 12;
        playSfx('hit');
        floatingTexts.push({ x: e.x, y: e.y - 10, text: '-35', life: 25 });
        if (e.hp <= 0) {
          e.dead = true;
          enemiesKilled++;
          orbsCollected += 2;
          updateHud();
          floatingTexts.push({ x: e.x, y: e.y - 25, text: '+2 ORBS', life: 35 });
        }
      }
    });
  }

  // Listeners
  btnStartGame.addEventListener('click', (e) => { e.stopPropagation(); startGame(); });
  btnMenuGuide.addEventListener('click', (e) => { e.stopPropagation(); guideModal.classList.add('active'); });
  btnGuide.addEventListener('click', (e) => { e.stopPropagation(); guideModal.classList.add('active'); });
  btnCloseGuide.addEventListener('click', (e) => {
    e.stopPropagation(); guideModal.classList.remove('active');
    if (gameState === 'MENU') startGame();
  });
  btnHeaderMenu.addEventListener('click', (e) => { e.stopPropagation(); openMenu(); });

  function toggleAudio() {
    initAudio(); isMuted = !isMuted;
    btnSound.textContent = isMuted ? '🔇 Bisu' : '🔊 Musik';
    btnMenuSound.textContent = isMuted ? '🔇 Musik: OFF' : '🔊 Musik: ON';
    if (!isMuted && gameState === 'PLAYING') startBgm(); else stopBgm();
  }
  btnMenuSound.addEventListener('click', (e) => { e.stopPropagation(); toggleAudio(); });
  btnSound.addEventListener('click', (e) => { e.stopPropagation(); toggleAudio(); });

  function bindTouch(btn, onDown, onUp) {
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); initAudio(); onDown(); }, { passive: false });
    btn.addEventListener('touchend', (e) => { e.preventDefault(); if (onUp) onUp(); }, { passive: false });
    btn.addEventListener('mousedown', (e) => { e.preventDefault(); initAudio(); onDown(); });
    btn.addEventListener('mouseup', (e) => { e.preventDefault(); if (onUp) onUp(); });
    btn.addEventListener('mouseleave', (e) => { if (onUp) onUp(); });
  }

  bindTouch(btnLeft, () => { keys.left = true; }, () => { keys.left = false; });
  bindTouch(btnRight, () => { keys.right = true; }, () => { keys.right = false; });
  bindTouch(btnJump, doJump);
  bindTouch(btnAtk, doAttack);
  bindTouch(btnDash, doDash);

  window.addEventListener('keydown', (e) => {
    initAudio();
    if (gameState === 'MENU' && (e.code === 'Space' || e.code === 'Enter')) { startGame(); return; }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && !e.repeat) doJump();
    if ((e.code === 'KeyJ' || e.code === 'KeyZ') && !e.repeat) doAttack();
    if ((e.code === 'KeyK' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) doDash();
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  });

  c.addEventListener('touchstart', (e) => {
    if (e.target.closest('.st-overlay')) return;
    doJump();
  }, { passive: true });

  // ─── PHYSICS & UPDATE ───
  function update(dt) {
    if (gameState !== 'PLAYING') return;

    if (warpFlash > 0) warpFlash = Math.max(0, warpFlash - 0.05 * dt);

    // Dash decay
    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      // Spawn afterimages
      afterImages.push({ x: player.x, y: player.y, facing: player.facing, life: 12 });
    } else {
      // Normal run
      const maxSpeed = 4.2;
      const accel = 0.5 * dt;
      const friction = 0.3 * dt;

      if (keys.left) { player.vx = Math.max(-maxSpeed, player.vx - accel); player.facing = -1; }
      else if (keys.right) { player.vx = Math.min(maxSpeed, player.vx + accel); player.facing = 1; }
      else {
        if (player.vx > 0) player.vx = Math.max(0, player.vx - friction);
        else if (player.vx < 0) player.vx = Math.min(0, player.vx + friction);
      }
    }

    if (player.dashCooldown > 0) player.dashCooldown -= dt;
    if (player.atkTimer > 0) player.atkTimer -= dt;

    // Gravity
    player.vy += 0.55 * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Run animation timer
    if (Math.abs(player.vx) > 0.4 && player.isGrounded) player.runTimer += 0.25 * dt;

    // Bounds
    if (player.x < 20) player.x = 20;

    // Portal reach at x: 2420
    if (player.x >= 2420) {
      enterPortal();
      return;
    }

    // Ground collision
    player.isGrounded = false;
    if (player.y + player.h >= GY) {
      player.y = GY - player.h;
      player.vy = 0;
      player.isGrounded = true;
      player.jumpsLeft = 2;
    }

    // Platform collisions
    platforms.forEach(p => {
      if (player.x + player.w > p.x && player.x < p.x + p.w) {
        if (player.y + player.h >= p.y && player.y + player.h <= p.y + 14 && player.vy >= 0) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.isGrounded = true;
          player.jumpsLeft = 2;
        }
      }
    });

    // Scarf Physics
    const headX = player.x + (player.facing === 1 ? 6 : 16);
    const headY = player.y + 14;
    player.scarfPoints[0] = { x: headX, y: headY };
    for (let i = 1; i < player.scarfPoints.length; i++) {
      const prev = player.scarfPoints[i - 1];
      const cur = player.scarfPoints[i];
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const angle = Math.atan2(dy, dx);
      cur.x = prev.x + Math.cos(angle) * 7 - player.facing * 1.5;
      cur.y = prev.y + Math.sin(angle) * 7 + 0.8;
    }

    // Orb pickup
    orbs.forEach(orb => {
      if (!orb.collected) {
        orb.rot += 0.08 * dt;
        if (Math.abs(orb.x - (player.x + 10)) < 24 && Math.abs(orb.y - (player.y + 25)) < 30) {
          orb.collected = true;
          orbsCollected++;
          updateHud();
          playSfx('orb');
          floatingTexts.push({ x: orb.x, y: orb.y - 12, text: '+1 ORB', life: 25 });
        }
      }
    });

    // Enemy movement & hit
    enemies.forEach(e => {
      if (e.dead) return;
      if (e.hitTimer > 0) e.hitTimer -= dt;
      e.x += e.vx * dt;
      if (e.x < 100 || e.x > 2350) e.vx = -e.vx;

      // Enemy damages player if close and not dashing
      if (player.dashTimer <= 0 && Math.abs(e.x - player.x) < 28 && Math.abs(e.y - player.y) < 40) {
        player.hp -= 0.3 * dt;
        updateHud();
        if (player.hp <= 0) {
          openMenu();
        }
      }
    });

    afterImages.forEach(ai => ai.life -= dt);
    afterImages = afterImages.filter(ai => ai.life > 0);

    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);

    floatingTexts.forEach(ft => { ft.y -= 0.6 * dt; ft.life -= dt; });
    floatingTexts = floatingTexts.filter(ft => ft.life > 0);

    // Smooth Camera Follow
    const targetScroll = player.x - 240;
    if (targetScroll > 0) scrollX = Math.min(worldWidth - c.width, targetScroll);
  }

  // ─── RENDERING & GRAPHICS ───
  function drawStickman(sx, sy, facing, isGrounded, runTimer, isAttacking, isDashing, color = '#ffffff') {
    ctx.save();
    ctx.translate(sx + 11, sy + 27);
    if (facing === -1) ctx.scale(-1, 1);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Head
    ctx.beginPath();
    ctx.arc(0, -18, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Eyes
    ctx.fillStyle = '#00f3ff';
    ctx.beginPath();
    ctx.arc(3.5, -19, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10);
    ctx.stroke();

    // Running legs cycle
    const legSwing = isGrounded ? Math.sin(runTimer) * 12 : 6;
    ctx.beginPath();
    // Left leg
    ctx.moveTo(0, 10);
    ctx.lineTo(-legSwing * 0.8, 18);
    ctx.lineTo(-legSwing, 27);
    // Right leg
    ctx.moveTo(0, 10);
    ctx.lineTo(legSwing * 0.8, 18);
    ctx.lineTo(legSwing, 27);
    ctx.stroke();

    // Arms & Katana
    if (isAttacking) {
      // Slashing Pose
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(12, -2);
      ctx.lineTo(24, -14);
      ctx.stroke();
      // Glowing Neon Sword Arc
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.lineTo(38, -26);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      // Normal Arms
      const armSwing = Math.cos(runTimer) * 10;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(-armSwing * 0.7, 4);
      ctx.moveTo(0, -6);
      ctx.lineTo(armSwing * 0.7, 4);
      ctx.stroke();
    }
    ctx.restore();

    // Flowing Red/Cyan Scarf
    if (player.scarfPoints && player.scarfPoints.length > 2) {
      ctx.save();
      ctx.strokeStyle = worldConfigs[currentWorld].accent;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(player.scarfPoints[0].x - scrollX, player.scarfPoints[0].y);
      for (let i = 1; i < player.scarfPoints.length; i++) {
        ctx.lineTo(player.scarfPoints[i].x - scrollX, player.scarfPoints[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPortal(px, py, color) {
    ctx.save();
    ctx.translate(px, py);
    const t = Date.now() * 0.003;

    // Outer swirling energy rings
    for (let r = 0; r < 3; r++) {
      ctx.save();
      ctx.rotate(t * (r % 2 === 0 ? 1 : -1) + r);
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3 - r * 0.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22 + r * 8, 48 + r * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Core black hole
    ctx.fillStyle = '#050212';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    // Portal glyph text
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText('PORTAL', 0, 64);
    ctx.restore();
  }

  function drawMenuStickman() {
    const mc = document.getElementById('menuStickCanvas');
    if (!mc) return;
    const mctx = mc.getContext('2d');
    mctx.clearRect(0, 0, mc.width, mc.height);
    mctx.save();
    mctx.translate(23, 23);
    mctx.strokeStyle = '#fff';
    mctx.fillStyle = '#fff';
    mctx.lineWidth = 3;
    mctx.beginPath(); mctx.arc(0, -12, 6, 0, Math.PI*2); mctx.fill();
    mctx.beginPath(); mctx.moveTo(0, -6); mctx.lineTo(0, 8);
    mctx.moveTo(0, 8); mctx.lineTo(-7, 18); mctx.moveTo(0, 8); mctx.lineTo(7, 18);
    mctx.moveTo(0, -2); mctx.lineTo(-8, 6); mctx.moveTo(0, -2); mctx.lineTo(12, -4);
    mctx.stroke();
    // Cyan sword
    mctx.strokeStyle = '#00f3ff';
    mctx.lineWidth = 3;
    mctx.beginPath(); mctx.moveTo(10, -2); mctx.lineTo(20, -14); mctx.stroke();
    mctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    const cfg = worldConfigs[currentWorld];

    // 1. World Gradient Sky
    const bgGrad = ctx.createLinearGradient(0, 0, 0, c.height);
    bgGrad.addColorStop(0, cfg.bgTop);
    bgGrad.addColorStop(1, cfg.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Parallax Scenery per World
    if (currentWorld === 0) {
      // Cyber Neon Forest: Glowing Torii & Skyscrapers
      ctx.fillStyle = '#080c1d';
      for (let i = 0; i < 9; i++) {
        const bx = i * 140 - (scrollX * 0.2) % 140;
        ctx.fillRect(bx, 100, 70, 240);
        // Neon windows
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0,243,255,0.4)' : 'rgba(255,0,127,0.4)';
        for (let wy = 120; wy < 300; wy += 26) {
          ctx.fillRect(bx + 12, wy, 10, 8);
          ctx.fillRect(bx + 40, wy, 10, 8);
        }
        ctx.fillStyle = '#080c1d';
      }
    } else if (currentWorld === 1) {
      // Sunset Dunes & Giant Sun
      ctx.fillStyle = '#ff793f';
      ctx.beginPath();
      ctx.arc(360 - scrollX * 0.1, 140, 50, 0, Math.PI * 2);
      ctx.fill();
      // Ancient pillars
      ctx.fillStyle = '#1e111a';
      for (let i = 0; i < 7; i++) {
        const px = i * 180 - (scrollX * 0.3) % 180;
        ctx.fillRect(px, 160, 24, 180);
        ctx.fillRect(px - 6, 150, 36, 12);
      }
    } else {
      // Void Abyss: Floating Celestial Crystals
      ctx.fillStyle = 'rgba(157,78,221,0.2)';
      for (let i = 0; i < 6; i++) {
        const cx = i * 190 - (scrollX * 0.25) % 190;
        ctx.beginPath();
        ctx.moveTo(cx, 80); ctx.lineTo(cx + 25, 140); ctx.lineTo(cx, 200); ctx.lineTo(cx - 25, 140);
        ctx.fill();
      }
    }

    // 3. Ground & Line
    ctx.fillStyle = cfg.groundBase;
    ctx.fillRect(0, GY, c.width, c.height - GY);

    // Neon Floor Grid
    ctx.strokeStyle = cfg.groundLine;
    ctx.shadowColor = cfg.groundLine;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, GY);
    ctx.lineTo(c.width, GY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 4. Platforms
    platforms.forEach(p => {
      const sx = p.x - scrollX;
      if (sx > -p.w && sx < c.width) {
        ctx.fillStyle = cfg.groundBase;
        ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.strokeStyle = cfg.accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, p.y, p.w, p.h);
      }
    });

    // 5. Soul Orbs
    orbs.forEach(orb => {
      if (!orb.collected) {
        const sx = orb.x - scrollX;
        if (sx > -20 && sx < c.width) {
          ctx.save();
          ctx.translate(sx, orb.y);
          ctx.fillStyle = '#ffd700';
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, Math.sin(orb.rot) * 4, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    });

    // 6. Portal at x: 2420
    const portalSx = 2420 - scrollX;
    if (portalSx > -100 && portalSx < c.width + 100) {
      drawPortal(portalSx, GY - 70, cfg.portalColor);
    }

    // 7. Enemies (Shadow Beasts)
    enemies.forEach(e => {
      if (e.dead) return;
      const sx = e.x - scrollX;
      if (sx > -40 && sx < c.width) {
        ctx.save();
        ctx.translate(sx + 13, e.y + 26);
        ctx.strokeStyle = e.hitTimer > 0 ? '#ffffff' : '#ff4757';
        ctx.fillStyle = e.hitTimer > 0 ? '#ffffff' : '#ff4757';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, -16, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 10);
        ctx.moveTo(0, 10); ctx.lineTo(-8, 24); ctx.moveTo(0, 10); ctx.lineTo(8, 24);
        ctx.moveTo(0, -4); ctx.lineTo(-10, 8); ctx.moveTo(0, -4); ctx.lineTo(10, 8);
        ctx.stroke();
        // Red glowing eyes
        ctx.fillStyle = '#ffd700';
        ctx.beginPath(); ctx.arc(2, -17, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    });

    // 8. Ghost Dash Afterimages
    afterImages.forEach(ai => {
      ctx.save();
      ctx.globalAlpha = ai.life / 12 * 0.4;
      drawStickman(ai.x - scrollX, ai.y, ai.facing, true, 0, false, true, cfg.accent);
      ctx.restore();
    });

    // 9. Stickman Player
    drawStickman(player.x - scrollX, player.y, player.facing, player.isGrounded, player.runTimer, player.atkTimer > 0, player.dashTimer > 0);

    // 10. Particles
    particles.forEach(p => {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - scrollX, p.y, 3, 3);
      ctx.restore();
    });

    // 11. Floating Texts
    floatingTexts.forEach(ft => {
      ctx.save();
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#00f3ff';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x - scrollX, ft.y);
      ctx.restore();
    });

    // 12. Dimensional Warp Flash
    if (warpFlash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + (warpFlash * 0.7) + ')';
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }

  function loop(time) {
    if (!lastTime) lastTime = time;
    const dt = Math.min((time - lastTime) / 16.67, 2.0);
    lastTime = time;
    update(dt); draw();
    requestAnimationFrame(loop);
  }

  buildWorld(0);
  resetPlayer();
  drawMenuStickman();
  openMenu();
  requestAnimationFrame(loop);
})();
</script>`;

async function handler(m, { sock, conn }) {
  const client = sock || conn || global.sock || global.conn;

  if (!m?.chat || !client?.relayMessage) {
    if (m?.reply) await m.reply('Game belum bisa dikirim sekarang, coba lagi ya.').catch(() => { });
    return;
  }

  const reactionKey = m?.raw?.key || m?.key;
  if (reactionKey && client.sendMessage) {
    await client.sendMessage(m.chat, { react: { text: '🌀', key: reactionKey } }).catch(() => { });
  }

  try {
    const responseId = `stickman-portal-${Date.now()}`;
    await client.relayMessage(
      m.chat,
      {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2,
          botMetadata: {
            messageDisclaimerText: "",
            botResponseId: responseId
          }
        },
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              submessages: [
                {
                  messageType: 2,
                  messageText: 'Stickman Multiverse Portal'
                }
              ],
              unifiedResponse: {
                data: Buffer.from(
                  JSON.stringify({
                    "__typename": "GenAIUnifiedResponse",
response_id: responseId,
                    sections: [
                      {
                        "__typename": "GenAIUnifiedResponseSection",
view_model: {
                          primitive: {
                            __typename: 'GenAIaeacdsnwHtmlPrimitive',
                            payload: HTML,
                            trusted_sources: ['stickman multiverse']
                          },
                          __typename: 'GenAISingleLayoutViewModel'
                        }
                      }
                    ]
                  })
                ).toString('base64')
              },
              contextInfo: {
                forwardingScore: 1,
                isForwarded: true,
                forwardedAiBotMessageInfo: {
                  botJid: '0@bot'
                },
                forwardOrigin: 4
              }
            }
          }
        }
      },
      {}
    );
  } catch (err) {
    if (te) te(m.prefix, m.command, m.pushName);
    console.error('[STICKMAN ERROR]', err);
    if (m?.reply) await m.reply('❌ Gagal mengirim game Stickman.');
  }
}

export { config, handler };
export default {
  config,
  handler,
  command: ['stickman', 'stick', 'stickgame', 'stickmanmultiverse', 'stickportal'],
  alias: ['stick', 'stickgame', 'stickmanmultiverse', 'stickportal'],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
