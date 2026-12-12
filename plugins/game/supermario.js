import { AIRich } from "mzkyzak";
import te from '../../src/lib/mzkyzak-error.js';

const pluginConfig = {
  name: 'supermario',
  alias: ['mario', 'supermariobros', 'mariogame', 'smb'],
  category: 'game',
  description: 'Super Mario Bros NES World 1-1 autentik - grafis pemandangan & ground original!',
  usage: '.supermario',
  example: '.supermario',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true
};

const html = `<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;margin:0;padding:0}
body{background:#030014;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#fff;touch-action:manipulation}
.sm-wrap{width:100%;max-width:800px;margin:auto;padding:6px}
.sm-card{background:rgba(10,14,26,0.98);border:1.5px solid rgba(229,37,33,0.45);border-radius:18px;overflow:hidden;box-shadow:0 10px 40px rgba(229,37,33,0.25),0 0 25px rgba(243,156,18,0.2);position:relative}
.sm-header{padding:9px 14px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center;background:linear-gradient(90deg,rgba(229,37,33,0.12),rgba(243,156,18,0.12))}
.sm-brand{display:flex;align-items:center;gap:8px}
.sm-icon{width:26px;height:26px;background:#e52521;border:2px solid #fff;border-radius:6px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px #e52521;font-size:14px}
.sm-title-box{display:flex;flex-direction:column}
.sm-sub{font-size:8px;letter-spacing:2px;color:#f1c40f;font-weight:800;text-transform:uppercase}
.sm-title{font-size:15px;font-weight:900;color:#fff;text-shadow:0 0 12px rgba(229,37,33,0.8);letter-spacing:0.5px}
.sm-controls{display:flex;align-items:center;gap:5px}
.sm-btn{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:7px;padding:4px 9px;font-size:10px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all 0.2s}
.sm-btn:active{transform:scale(0.92);background:rgba(229,37,33,0.3)}
.sm-body{padding:8px 10px 10px;position:relative}
.sm-nes-hud{display:flex;justify-content:space-between;align-items:center;background:#000;padding:6px 14px;border-radius:8px 8px 0 0;border:1px solid rgba(255,255,255,0.15);border-bottom:none;font-family:'Courier New',monospace;font-weight:900;font-size:11px;letter-spacing:1px;color:#fff}
.sm-hud-col{display:flex;flex-direction:column;align-items:center}
.sm-hud-label{color:#f1c40f;font-size:8.5px;margin-bottom:1px}
.sm-hud-val{color:#fff;font-size:11px}
.sm-canvas-wrap{position:relative;width:100%;border-radius:0 0 10px 10px;overflow:hidden;border:1.5px solid #2a3b5c;border-top:none;box-shadow:inset 0 0 30px rgba(0,0,0,0.6)}
canvas#game{width:100%;height:auto;display:block;background:#5c94fc;cursor:pointer;image-rendering:pixelated;image-rendering:crisp-edges}
.sm-touch-controls{margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.sm-dpad{display:flex;gap:8px}
.sm-tbtn{background:linear-gradient(180deg,#2c3e50,#1a252f);border:1.5px solid #4a627a;color:#fff;font-weight:900;font-size:14px;border-radius:12px;width:56px;height:48px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,0.5);user-select:none}
.sm-tbtn:active{transform:scale(0.92);background:#34495e;border-color:#00f3ff}
.sm-abtn-wrap{display:flex;gap:10px}
.sm-btn-a{background:linear-gradient(180deg,#e74c3c,#c0392b);border:2px solid #ff7675;width:62px;height:50px;border-radius:50%;font-size:13px;font-weight:900;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 15px rgba(231,76,60,0.5);cursor:pointer}
.sm-btn-b{background:linear-gradient(180deg,#f39c12,#d35400);border:2px solid #f1c40f;width:52px;height:50px;border-radius:50%;font-size:13px;font-weight:900;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 15px rgba(243,156,18,0.5);cursor:pointer}
.sm-btn-a:active,.sm-btn-b:active{transform:scale(0.90)}
.sm-overlay{position:absolute;inset:0;background:rgba(3,0,20,0.95);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:999;display:none;align-items:center;justify-content:center;padding:10px;box-sizing:border-box}
.sm-overlay.active{display:flex}
.sm-menu-card{background:linear-gradient(180deg,rgba(20,25,45,0.98),rgba(8,12,25,0.98));border:1.5px solid #e52521;border-radius:16px;padding:14px 18px;max-width:440px;width:96%;text-align:center;box-shadow:0 0 35px rgba(229,37,33,0.4);display:flex;flex-direction:column;align-items:center;gap:7px}
.sm-menu-badge{font-size:8px;letter-spacing:2px;color:#f1c40f;font-weight:800}
.sm-menu-title{font-size:23px;font-weight:900;color:#e52521;letter-spacing:1px;text-shadow:2px 2px 0 #fff,4px 4px 0 #000;margin-top:-3px;font-family:'Courier New',monospace}
.sm-menu-sub{font-size:8.5px;letter-spacing:3px;color:#00f3ff;font-weight:800;margin-top:-6px}
.sm-menu-sprite{width:36px;height:42px;position:relative;margin:3px auto;animation:marioJump 1.4s ease-in-out infinite}
@keyframes marioJump{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.sm-menu-stats{display:flex;gap:8px;justify-content:center;width:100%;margin:2px 0 5px}
.sm-mstat{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:7px;padding:4px 10px;min-width:65px}
.sm-mstat-lbl{display:block;font-size:7.5px;color:#94a3b8;font-weight:800;letter-spacing:0.5px}
.sm-mstat-val{display:block;font-size:12px;font-weight:900;color:#f1c40f;margin-top:1px}
.sm-menu-btns{display:flex;flex-direction:column;gap:6px;width:100%;max-width:250px}
.sm-btn-main{background:linear-gradient(135deg,#e52521,#b71540);color:#fff;font-weight:900;font-size:13px;letter-spacing:1px;border:none;padding:10px 18px;border-radius:999px;cursor:pointer;box-shadow:0 4px 16px rgba(229,37,33,0.6);transition:transform 0.15s}
.sm-btn-main:active{transform:scale(0.95)}
.sm-menu-row{display:flex;gap:6px;width:100%}
.sm-btn-sub{flex:1;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;font-weight:800;font-size:10.5px;padding:6px 8px;border-radius:999px;cursor:pointer;transition:all 0.15s}
.sm-btn-sub:active{background:rgba(229,37,33,0.25)}
.sm-modal-box{background:rgba(11,15,32,0.98);border:1.5px solid #f1c40f;border-radius:16px;padding:10px 12px;max-width:580px;width:97%;box-shadow:0 0 35px rgba(241,196,15,0.35);display:flex;flex-direction:column}
.sm-modal-title{font-size:13.5px;font-weight:900;color:#f1c40f;margin-bottom:7px;text-transform:uppercase;letter-spacing:1px;text-align:center}
.sm-guide-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:9px}
.sm-guide-card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:5px 7px;display:flex;align-items:flex-start;gap:5px}
.sm-gc-icon{font-size:13px;line-height:1.2;flex-shrink:0}
.sm-gc-text b{color:#f1c40f;font-size:9.5px;display:block;margin-bottom:1px}
.sm-gc-text p{margin:0;font-size:8.5px;color:#cbd5e1;line-height:1.3}
.sm-btn-play{background:linear-gradient(135deg,#e52521,#f39c12);color:#fff;font-weight:900;font-size:11.5px;text-transform:uppercase;letter-spacing:1px;border:none;padding:7px 20px;border-radius:999px;cursor:pointer;box-shadow:0 4px 15px rgba(229,37,33,0.5);align-self:center;transition:transform 0.15s}
.sm-btn-play:active{transform:scale(0.95)}
</style>

<div class="sm-wrap">
  <div class="sm-card">
    <div class="sm-header">
      <div class="sm-brand">
        <div class="sm-icon">🍄</div>
        <div class="sm-title-box">
          <span class="sm-sub">MZKYZAK NES ARCADE</span>
          <span class="sm-title">SUPER MARIO BROS</span>
        </div>
      </div>
      <div class="sm-controls">
        <button id="btnHeaderMenu" class="sm-btn" title="Kembali ke Menu">🏠 Menu</button>
        <button id="btnGuide" class="sm-btn" title="Panduan Main">❓ Panduan</button>
        <button id="btnSound" class="sm-btn" title="Suara">🔊 Musik</button>
      </div>
    </div>

    <div class="sm-body">
      <div class="sm-nes-hud">
        <div class="sm-hud-col"><span class="sm-hud-label">MARIO</span><span class="sm-hud-val" id="hudScore">000000</span></div>
        <div class="sm-hud-col"><span class="sm-hud-label">COINS</span><span class="sm-hud-val" id="hudCoins">🪙x00</span></div>
        <div class="sm-hud-col"><span class="sm-hud-label">WORLD</span><span class="sm-hud-val">1-1</span></div>
        <div class="sm-hud-col"><span class="sm-hud-label">LIVES</span><span class="sm-hud-val" id="hudLives">🍄x3</span></div>
        <div class="sm-hud-col"><span class="sm-hud-label">TIME</span><span class="sm-hud-val" id="hudTime">400</span></div>
      </div>

      <div class="sm-canvas-wrap">
        <canvas id="game" width="720" height="400"></canvas>
      </div>

      <div class="sm-touch-controls">
        <div class="sm-dpad">
          <button class="sm-tbtn" id="btnLeft">◀</button>
          <button class="sm-tbtn" id="btnRight">▶</button>
        </div>
        <div class="sm-abtn-wrap">
          <button class="sm-btn-b" id="btnRun">B<span style="font-size:7px">LARI</span></button>
          <button class="sm-btn-a" id="btnJump">A<span style="font-size:7px">LOMPAT</span></button>
        </div>
      </div>
    </div>

    <div class="sm-overlay active" id="menuOverlay">
      <div class="sm-menu-card">
        <div class="sm-menu-badge">NINTENDO ENTERTAINMENT SYSTEM</div>
        <div class="sm-menu-title">SUPER MARIO BROS.</div>
        <div class="sm-menu-sub">WORLD 1-1 ORIGINAL EDITION</div>
        
        <div class="sm-menu-sprite">
          <canvas id="marioMenuCanvas" width="36" height="42"></canvas>
        </div>

        <div class="sm-menu-stats">
          <div class="sm-mstat"><span class="sm-mstat-lbl">REKOR</span><span id="menuBest" class="sm-mstat-val">000000</span></div>
          <div class="sm-mstat"><span class="sm-mstat-lbl">KOIN</span><span id="menuCoins" class="sm-mstat-val">🪙 0</span></div>
          <div class="sm-mstat"><span class="sm-mstat-lbl">WORLD</span><span class="sm-mstat-val">1-1</span></div>
        </div>

        <div class="sm-menu-btns">
          <button class="sm-btn-main" id="btnStartGame">▶ MULAI MAIN</button>
          <div class="sm-menu-row">
            <button class="sm-btn-sub" id="btnMenuGuide">📖 Panduan</button>
            <button class="sm-btn-sub" id="btnMenuSound">🔊 Musik: ON</button>
          </div>
        </div>
      </div>
    </div>

    <div class="sm-overlay" id="guideModal">
      <div class="sm-modal-box">
        <div class="sm-modal-title">🍄 PANDUAN CARA BERMAIN</div>
        <div class="sm-guide-grid">
          <div class="sm-guide-card">
            <span class="sm-gc-icon">🕹️</span>
            <div class="sm-gc-text"><b>KONTROL GERAK</b><p>Tombol ◀ ▶ di layar atau tombol A / D / Panah Keyboard.</p></div>
          </div>
          <div class="sm-guide-card">
            <span class="sm-gc-icon">🚀</span>
            <div class="sm-gc-text"><b>LOMPAT (TOMBOL A)</b><p>Tap tombol A / Spasi. Tahan lebih lama untuk lompat tinggi!</p></div>
          </div>
          <div class="sm-guide-card">
            <span class="sm-gc-icon">⚡</span>
            <div class="sm-gc-text"><b>LARI CEPAT (TOMBOL B)</b><p>Tahan tombol B / Shift untuk sprint kencang.</p></div>
          </div>
          <div class="sm-guide-card">
            <span class="sm-gc-icon">❓</span>
            <div class="sm-gc-text"><b>BLOK MISTERI [?]</b><p>Sundul balok kuning dari bawah untuk koin & skor!</p></div>
          </div>
          <div class="sm-guide-card">
            <span class="sm-gc-icon">🍄</span>
            <div class="sm-gc-text"><b>INJAK GOOMBA</b><p>Injak kepala Goomba dari atas untuk melumpuhkannya!</p></div>
          </div>
          <div class="sm-guide-card">
            <span class="sm-gc-icon">🚩</span>
            <div class="sm-gc-text"><b>TIANG BENDERA (FINISH)</b><p>Lompati jurang & capai tiang bendera di ujung 1-1!</p></div>
          </div>
        </div>
        <button class="sm-btn-play" id="btnCloseGuide">✕ TUTUP & MAIN ▶</button>
      </div>
    </div>
  </div>
</div>

<script>
(function() {
  const c = document.getElementById('game');
  const ctx = c.getContext('2d');
  const hudScore = document.getElementById('hudScore');
  const hudCoins = document.getElementById('hudCoins');
  const hudLives = document.getElementById('hudLives');
  const hudTime = document.getElementById('hudTime');
  const btnSound = document.getElementById('btnSound');
  const btnGuide = document.getElementById('btnGuide');
  const btnHeaderMenu = document.getElementById('btnHeaderMenu');
  const guideModal = document.getElementById('guideModal');
  const btnCloseGuide = document.getElementById('btnCloseGuide');

  const menuOverlay = document.getElementById('menuOverlay');
  const btnStartGame = document.getElementById('btnStartGame');
  const btnMenuGuide = document.getElementById('btnMenuGuide');
  const btnMenuSound = document.getElementById('btnMenuSound');
  const menuBest = document.getElementById('menuBest');
  const menuCoins = document.getElementById('menuCoins');

  const btnLeft = document.getElementById('btnLeft');
  const btnRight = document.getElementById('btnRight');
  const btnJump = document.getElementById('btnJump');
  const btnRun = document.getElementById('btnRun');

  const GY = 336;
  const TILE = 32;

  let audioCtx = null, isMuted = false, bgmTimer = null, bgmStep = 0;

  function initAudio() {
    if (!audioCtx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) audioCtx = new C();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  const marioBgm = [
    659,110, 0,50, 659,110, 0,110, 659,110, 0,110, 523,110, 0,50, 659,120, 0,110, 784,240, 0,200, 392,240, 0,240,
    523,160, 0,120, 392,160, 0,120, 330,160, 0,120, 440,140, 0,60, 494,140, 0,60, 466,120, 0,50, 440,150, 0,100,
    392,130, 659,130, 784,130, 880,160, 0,80, 698,130, 784,130, 0,70, 659,150, 0,70, 523,130, 587,130, 494,160, 0,220
  ];

  function playBgmStep() {
    if (isMuted || !audioCtx || gameState !== 'PLAYING') return;
    try {
      const idx = (bgmStep * 2) % marioBgm.length;
      const freq = marioBgm[idx], dur = marioBgm[idx + 1];
      if (freq > 0) {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        g.gain.setValueAtTime(0.065, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur / 1000));
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime); osc.stop(audioCtx.currentTime + (dur / 1000));
      }
      bgmStep++;
      bgmTimer = setTimeout(playBgmStep, dur + 25);
    } catch(e) {}
  }

  function startBgm() { if (bgmTimer) clearTimeout(bgmTimer); bgmStep = 0; playBgmStep(); }
  function stopBgm() { if (bgmTimer) clearTimeout(bgmTimer); }

  function playSfx(type) {
    if (isMuted || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      if (type === 'jump') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'square'; osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(460, now + 0.14);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.14);
      } else if (type === 'coin') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(988, now);
        osc.frequency.setValueAtTime(1318, now + 0.07);
        g.gain.setValueAtTime(0.24, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.28);
      } else if (type === 'stomp') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
        g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.12);
      } else if (type === 'bump') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'square'; osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.08);
      } else if (type === 'flag') {
        [261.6, 329.6, 392, 523.2, 659.2, 783.9].forEach((f, i) => {
          const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
          osc.type = 'square'; osc.frequency.setValueAtTime(f, now + i * 0.09);
          g.gain.setValueAtTime(0.18, now + i * 0.09); g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.09 + 0.12);
          osc.connect(g); g.connect(audioCtx.destination); osc.start(now + i * 0.09); osc.stop(now + i * 0.09 + 0.12);
        });
      } else if (type === 'die') {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(450, now);
        osc.frequency.setValueAtTime(180, now + 0.38);
        g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.5);
      }
    } catch(e) {}
  }

  let gameState = 'MENU';
  let player, enemies, blocks, pipes, coins, particles, floatingTexts;
  let score = 0, bestScore = 0, coinsCount = 0, totalCoins = 0, lives = 3, timeLeft = 400;
  let scrollX = 0, worldWidth = 2750;
  let lastTime = 0, timeTicker = 0;
  let keys = { left: false, right: false, jump: false, run: false };

  function buildLevel() {
    blocks = []; pipes = []; enemies = []; coins = []; particles = []; floatingTexts = [];
    const bData = [
      [256, GY-96, 'q'], [320, GY-96, 'brick'], [352, GY-96, 'q'], [384, GY-96, 'brick'],
      [416, GY-96, 'q'], [448, GY-96, 'brick'], [384, GY-176, 'q'], [1040, GY-96, 'brick'],
      [1072, GY-96, 'q'], [1104, GY-96, 'brick']
    ];
    bData.forEach(([x, y, type]) => blocks.push({ x, y, w: 32, h: 32, type, hit: false, bumpY: 0 }));

    [[540, 48], [700, 72], [840, 96], [1300, 48]].forEach(([x, h]) => pipes.push({ x, y: GY - h, w: 46, h }));

    for (let cx = 1140; cx < 1260; cx += 34) coins.push({ x: cx, y: GY - 130, w: 18, h: 24, rot: 0, collected: false });

    function addStair(startX, steps, dir = 1) {
      for (let s = 0; s < steps; s++) {
        const count = dir === 1 ? s + 1 : steps - s;
        for (let sy = 0; sy < count; sy++) {
          blocks.push({ x: startX + s * 32, y: GY - (sy + 1) * 32, w: 32, h: 32, type: 'stair', hit: false, bumpY: 0 });
        }
      }
    }
    addStair(1520, 4, 1); addStair(1680, 4, -1); addStair(2050, 8, 1);

    [400, 640, 780, 1180, 1220, 1850].forEach(x => enemies.push({ x, y: GY - 28, w: 28, h: 28, vx: -1.1, stomped: false, removeTimer: 0 }));
  }

  function resetPlayer(hardReset = false) {
    if (hardReset) { score = 0; coinsCount = 0; lives = 3; }
    timeLeft = 400; timeTicker = 0;
    player = { x: 60, y: GY - 34, w: 24, h: 34, vx: 0, vy: 0, isGrounded: true, facing: 1, walkFrame: 0, walkTimer: 0, isDying: false, dieTimer: 0, hasWon: false };
    scrollX = 0; updateHud();
  }

  function updateHud() {
    hudScore.textContent = String(score).padStart(6, '0');
    hudCoins.textContent = '🪙x' + String(coinsCount).padStart(2, '0');
    hudLives.textContent = '🍄x' + lives;
    hudTime.textContent = Math.max(0, Math.floor(timeLeft));
  }

  function startGame() {
    initAudio(); buildLevel(); resetPlayer(true);
    gameState = 'PLAYING';
    menuOverlay.classList.remove('active'); guideModal.classList.remove('active');
    startBgm();
  }

  function openMenu() {
    gameState = 'MENU'; stopBgm();
    menuOverlay.classList.add('active'); guideModal.classList.remove('active');
    menuBest.textContent = String(bestScore).padStart(6, '0');
    menuCoins.textContent = '🪙 ' + totalCoins;
  }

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
    btn.addEventListener('touchend', (e) => { e.preventDefault(); onUp(); }, { passive: false });
    btn.addEventListener('mousedown', (e) => { e.preventDefault(); initAudio(); onDown(); });
    btn.addEventListener('mouseup', (e) => { e.preventDefault(); onUp(); });
    btn.addEventListener('mouseleave', (e) => { onUp(); });
  }

  bindTouch(btnLeft, () => { keys.left = true; }, () => { keys.left = false; });
  bindTouch(btnRight, () => { keys.right = true; }, () => { keys.right = false; });
  bindTouch(btnJump, () => {
    keys.jump = true;
    if (player && player.isGrounded && !player.isDying) {
      player.vy = -11.5; player.isGrounded = false; playSfx('jump');
    }
  }, () => { keys.jump = false; });
  bindTouch(btnRun, () => { keys.run = true; }, () => { keys.run = false; });

  window.addEventListener('keydown', (e) => {
    initAudio();
    if (gameState === 'MENU' && (e.code === 'Space' || e.code === 'Enter')) { startGame(); return; }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX' || e.code === 'KeyJ') keys.run = true;
    if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyZ') && !e.repeat) {
      keys.jump = true;
      if (player && player.isGrounded && !player.isDying) {
        player.vy = -11.5; player.isGrounded = false; playSfx('jump');
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX' || e.code === 'KeyJ') keys.run = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyZ') keys.jump = false;
  });

  c.addEventListener('touchstart', () => {
    if (player && player.isGrounded && !player.isDying) {
      player.vy = -11.5; player.isGrounded = false; playSfx('jump');
    }
  }, { passive: true });

  function triggerMarioDeath() {
    if (player.isDying) return;
    player.isDying = true; player.dieTimer = 0; player.vy = -10.5;
    stopBgm(); playSfx('die');
  }

  function checkPit(x) {
    return (x >= 920 && x <= 1000) || (x >= 1400 && x <= 1480);
  }

  function update(dt) {
    if (gameState !== 'PLAYING') return;

    timeTicker += dt;
    if (timeTicker >= 60) {
      timeTicker = 0; timeLeft = Math.max(0, timeLeft - 1); updateHud();
      if (timeLeft <= 0) triggerMarioDeath();
    }

    if (player.isDying) {
      player.dieTimer += dt; player.y += player.vy * dt; player.vy += 0.45 * dt;
      if (player.dieTimer > 90) {
        lives--; updateHud();
        if (lives <= 0) { gameState = 'GAMEOVER'; stopBgm(); }
        else { resetPlayer(false); startBgm(); }
      }
      return;
    }

    if (player.hasWon) {
      player.x += 1.5 * dt; if (player.y < GY - player.h) player.y += 2 * dt;
      return;
    }

    const maxSpeed = keys.run ? 4.8 : 3.2;
    const accel = 0.4 * dt, friction = 0.25 * dt;

    if (keys.left) { player.vx = Math.max(-maxSpeed, player.vx - accel); player.facing = -1; }
    else if (keys.right) { player.vx = Math.min(maxSpeed, player.vx + accel); player.facing = 1; }
    else {
      if (player.vx > 0) player.vx = Math.max(0, player.vx - friction);
      else if (player.vx < 0) player.vx = Math.min(0, player.vx + friction);
    }

    if (Math.abs(player.vx) > 0.3 && player.isGrounded) {
      player.walkTimer += dt * Math.abs(player.vx);
      if (player.walkTimer > 8) { player.walkFrame = (player.walkFrame + 1) % 3; player.walkTimer = 0; }
    } else { player.walkFrame = 0; }

    player.vy += 0.55 * dt; player.x += player.vx * dt; player.y += player.vy * dt;
    if (player.x < scrollX) player.x = scrollX;

    if (player.x >= 2420 && !player.hasWon) {
      player.hasWon = true; stopBgm(); playSfx('flag');
      score += 5000 + Math.floor(timeLeft) * 50;
      if (score > bestScore) bestScore = score;
      updateHud();
      floatingTexts.push({ x: 2420, y: GY - 160, text: 'STAGE CLEAR!', life: 120 });
    }

    player.isGrounded = false;
    const inPit = checkPit(player.x + player.w / 2);

    if (!inPit && player.y + player.h >= GY && player.vy >= 0) {
      player.y = GY - player.h; player.vy = 0; player.isGrounded = true;
    }

    if (player.y > GY + 80) { triggerMarioDeath(); return; }

    pipes.forEach(pipe => {
      if (player.x + player.w > pipe.x && player.x < pipe.x + pipe.w) {
        if (player.y + player.h >= pipe.y && player.y + player.h <= pipe.y + 14 && player.vy >= 0) {
          player.y = pipe.y - player.h; player.vy = 0; player.isGrounded = true;
        } else if (player.y + player.h > pipe.y + 10) {
          if (player.vx > 0) player.x = pipe.x - player.w; else if (player.vx < 0) player.x = pipe.x + pipe.w;
          player.vx = 0;
        }
      }
    });

    blocks.forEach(b => {
      if (b.bumpY < 0) b.bumpY = Math.min(0, b.bumpY + 1.2 * dt);
      if (player.x + player.w > b.x && player.x < b.x + b.w) {
        if (player.y + player.h >= b.y && player.y + player.h <= b.y + 12 && player.vy >= 0) {
          player.y = b.y - player.h; player.vy = 0; player.isGrounded = true;
        } else if (player.y <= b.y + b.h && player.y >= b.y + b.h - 12 && player.vy < 0) {
          player.y = b.y + b.h; player.vy = 1.5; b.bumpY = -7;
          if (b.type === 'q' && !b.hit) {
            b.hit = true; coinsCount++; totalCoins++; score += 200;
            if (score > bestScore) bestScore = score;
            updateHud(); playSfx('coin');
            particles.push({ x: b.x + 8, y: b.y - 20, vy: -6, life: 30, type: 'popCoin' });
            floatingTexts.push({ x: b.x + 8, y: b.y - 25, text: '+200', life: 40 });
          } else { playSfx('bump'); }
        } else if (player.y + player.h > b.y + 4 && player.y < b.y + b.h - 4) {
          if (player.vx > 0) player.x = b.x - player.w; else if (player.vx < 0) player.x = b.x + b.w;
          player.vx = 0;
        }
      }
    });

    coins.forEach(coin => {
      if (!coin.collected) {
        coin.rot += 0.1 * dt;
        if (player.x + player.w > coin.x && player.x < coin.x + coin.w && player.y + player.h > coin.y && player.y < coin.y + coin.h) {
          coin.collected = true; coinsCount++; totalCoins++; score += 100;
          if (score > bestScore) bestScore = score;
          updateHud(); playSfx('coin');
          floatingTexts.push({ x: coin.x, y: coin.y - 10, text: '+100', life: 30 });
        }
      }
    });

    enemies.forEach(e => {
      if (e.stomped) { e.removeTimer += dt; return; }
      e.x += e.vx * dt;
      pipes.forEach(pipe => { if (e.x + e.w > pipe.x && e.x < pipe.x + pipe.w) e.vx = -e.vx; });
      if (player.x + player.w > e.x && player.x < e.x + e.w && player.y + player.h > e.y && player.y < e.y + e.h) {
        if (player.vy > 0 && player.y + player.h <= e.y + 14) {
          e.stomped = true; player.vy = -8.5; score += 100;
          if (score > bestScore) bestScore = score;
          updateHud(); playSfx('stomp');
          floatingTexts.push({ x: e.x, y: e.y - 12, text: '+100', life: 35 });
        } else { triggerMarioDeath(); }
      }
    });
    enemies = enemies.filter(e => !e.stomped || e.removeTimer < 30);

    particles.forEach(p => { p.y += p.vy * dt; p.vy += 0.35 * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);

    floatingTexts.forEach(ft => { ft.y -= 0.6 * dt; ft.life -= dt; });
    floatingTexts = floatingTexts.filter(ft => ft.life > 0);

    const targetScroll = player.x - 220;
    if (targetScroll > scrollX) scrollX = Math.min(worldWidth - c.width, targetScroll);
  }

  function drawNESCloud(x, y, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(20, 18, 16, 0, Math.PI * 2); ctx.arc(42, 12, 20, 0, Math.PI * 2); ctx.arc(64, 18, 16, 0, Math.PI * 2);
    ctx.fill(); ctx.fillRect(10, 16, 64, 16);
    ctx.fillStyle = '#a4c2f4'; ctx.fillRect(10, 26, 64, 6);
    ctx.restore();
  }

  function drawNESHill(x, y, w, h) {
    ctx.save(); ctx.fillStyle = '#00a800';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - h, x + w, y); ctx.fill();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#006400';
    ctx.beginPath(); ctx.arc(x + w * 0.35, y - h * 0.45, 4, 0, Math.PI * 2);
    ctx.arc(x + w * 0.65, y - h * 0.5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawNESBush(x, y) {
    ctx.save(); ctx.fillStyle = '#00a800';
    ctx.beginPath(); ctx.arc(x + 14, y - 10, 12, 0, Math.PI * 2); ctx.arc(x + 30, y - 14, 16, 0, Math.PI * 2); ctx.arc(x + 46, y - 10, 12, 0, Math.PI * 2);
    ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  function drawGroundTile(x, y) {
    ctx.fillStyle = '#d84800'; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = '#fc9838'; ctx.fillRect(x, y, TILE, 3); ctx.fillRect(x, y + 16, TILE, 2);
    ctx.fillStyle = '#000'; ctx.fillRect(x, y + TILE - 2, TILE, 2);
    ctx.fillRect(x + 15, y, 2, 16); ctx.fillRect(x + 7, y + 16, 2, 16); ctx.fillRect(x + 23, y + 16, 2, 16);
  }

  function drawBrickBlock(x, y, bumpY = 0) {
    const by = y + bumpY;
    ctx.fillStyle = '#d84800'; ctx.fillRect(x, by, 32, 32);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1, by + 1, 30, 30);
    ctx.fillStyle = '#000'; ctx.fillRect(x, by + 15, 32, 2); ctx.fillRect(x + 15, by, 2, 15); ctx.fillRect(x + 8, by + 16, 2, 16);
    ctx.fillStyle = '#fc9838'; ctx.fillRect(x + 2, by + 2, 12, 2); ctx.fillRect(x + 18, by + 2, 12, 2);
  }

  function drawQuestionBlock(x, y, hit = false, bumpY = 0) {
    const by = y + bumpY;
    if (hit) {
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(x, by, 32, 32);
      ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, by + 1, 30, 30);
      ctx.fillStyle = '#000'; ctx.fillRect(x + 3, by + 3, 3, 3); ctx.fillRect(x + 26, by + 3, 3, 3);
      ctx.fillRect(x + 3, by + 26, 3, 3); ctx.fillRect(x + 26, by + 26, 3, 3);
      return;
    }
    ctx.fillStyle = '#fc9838'; ctx.fillRect(x, by, 32, 32);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, by + 1, 30, 30);
    ctx.fillStyle = '#802000';
    ctx.fillRect(x + 3, by + 3, 3, 3); ctx.fillRect(x + 26, by + 3, 3, 3);
    ctx.fillRect(x + 3, by + 26, 3, 3); ctx.fillRect(x + 26, by + 26, 3, 3);
    ctx.fillRect(x + 11, by + 8, 10, 4); ctx.fillRect(x + 17, by + 12, 4, 4);
    ctx.fillRect(x + 13, by + 16, 4, 4); ctx.fillRect(x + 13, by + 22, 4, 4);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 12, by + 9, 3, 2);
  }

  function drawGreenPipe(x, y, w, h) {
    const lipH = 22;
    ctx.fillStyle = '#00a800'; ctx.fillRect(x - 3, y, w + 6, lipH);
    ctx.fillStyle = '#50f850'; ctx.fillRect(x - 1, y, 6, lipH);
    ctx.fillStyle = '#005000'; ctx.fillRect(x + w - 4, y, 7, lipH);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(x - 3, y, w + 6, lipH);
    ctx.fillStyle = '#00a800'; ctx.fillRect(x, y + lipH, w, h - lipH);
    ctx.fillStyle = '#50f850'; ctx.fillRect(x + 2, y + lipH, 5, h - lipH);
    ctx.fillStyle = '#005000'; ctx.fillRect(x + w - 7, y + lipH, 7, h - lipH);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(x, y + lipH, w, h - lipH);
  }

  function drawGoomba(x, y, stomped = false) {
    ctx.save();
    if (stomped) {
      ctx.fillStyle = '#c84c0c'; ctx.fillRect(x + 2, y + 18, 24, 10);
      ctx.fillStyle = '#fcb000'; ctx.fillRect(x + 6, y + 16, 16, 4);
      ctx.fillStyle = '#000'; ctx.fillRect(x + 8, y + 19, 4, 3); ctx.fillRect(x + 16, y + 19, 4, 3);
      ctx.restore(); return;
    }
    ctx.fillStyle = '#c84c0c';
    ctx.beginPath(); ctx.moveTo(x + 4, y + 18); ctx.lineTo(x + 2, y + 10); ctx.lineTo(x + 14, y); ctx.lineTo(x + 26, y + 10); ctx.lineTo(x + 24, y + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fcb000'; ctx.fillRect(x + 7, y + 16, 14, 8);
    ctx.fillStyle = '#000'; ctx.fillRect(x + 2, y + 23, 10, 5); ctx.fillRect(x + 16, y + 23, 10, 5);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 7, y + 8, 4, 7); ctx.fillRect(x + 17, y + 8, 4, 7);
    ctx.fillStyle = '#000'; ctx.fillRect(x + 9, y + 9, 2, 5); ctx.fillRect(x + 17, y + 9, 2, 5);
    ctx.restore();
  }

  function drawMario(x, y, facing, isGrounded, walkFrame, isDying) {
    ctx.save(); ctx.translate(x + 12, y + 17);
    if (facing === -1) ctx.scale(-1, 1);
    if (isDying) {
      ctx.fillStyle = '#e52521'; ctx.fillRect(-10, -16, 20, 10);
      ctx.fillStyle = '#f5cba7'; ctx.fillRect(-8, -6, 16, 10);
      ctx.fillStyle = '#2038ec'; ctx.fillRect(-9, 4, 18, 12);
      ctx.restore(); return;
    }
    ctx.fillStyle = '#e52521'; ctx.fillRect(-8, -17, 16, 6); ctx.fillRect(-2, -14, 13, 3);
    ctx.fillStyle = '#6d3900'; ctx.fillRect(-9, -13, 5, 8); ctx.fillRect(-6, -15, 3, 3);
    ctx.fillStyle = '#fc9838'; ctx.fillRect(-4, -13, 13, 8);
    ctx.fillStyle = '#000'; ctx.fillRect(2, -12, 2, 3);
    ctx.fillStyle = '#6d3900'; ctx.fillRect(0, -7, 10, 3);
    ctx.fillStyle = '#e52521'; ctx.fillRect(-7, -4, 14, 10);
    ctx.fillStyle = '#2038ec'; ctx.fillRect(-5, 0, 10, 12); ctx.fillRect(-6, 0, 3, 7); ctx.fillRect(3, 0, 3, 7);
    ctx.fillStyle = '#f1c40f'; ctx.fillRect(-4, 3, 2, 2); ctx.fillRect(2, 3, 2, 2);
    ctx.fillStyle = '#6d3900';
    if (!isGrounded) {
      ctx.fillStyle = '#2038ec'; ctx.fillRect(-9, 8, 6, 5); ctx.fillRect(3, 8, 6, 5);
      ctx.fillStyle = '#6d3900'; ctx.fillRect(-12, 12, 8, 5); ctx.fillRect(5, 12, 8, 5);
      ctx.fillStyle = '#e52521'; ctx.fillRect(4, -14, 5, 6);
    } else if (walkFrame === 1) {
      ctx.fillRect(-8, 11, 7, 6); ctx.fillRect(2, 11, 8, 6);
    } else if (walkFrame === 2) {
      ctx.fillRect(-10, 11, 8, 6); ctx.fillRect(3, 9, 8, 6);
    } else {
      ctx.fillRect(-7, 12, 7, 5); ctx.fillRect(1, 12, 7, 5);
    }
    ctx.restore();
  }

  function renderMenuAvatar() {
    const mc = document.getElementById('marioMenuCanvas');
    if (!mc) return;
    const mctx = mc.getContext('2d');
    mctx.clearRect(0, 0, mc.width, mc.height);
    mctx.save(); mctx.translate(18, 20);
    mctx.fillStyle = '#e52521'; mctx.fillRect(-8, -14, 16, 5); mctx.fillRect(-2, -12, 12, 3);
    mctx.fillStyle = '#fc9838'; mctx.fillRect(-4, -10, 12, 7);
    mctx.fillStyle = '#000'; mctx.fillRect(2, -9, 2, 3);
    mctx.fillStyle = '#6d3900'; mctx.fillRect(0, -5, 9, 3);
    mctx.fillStyle = '#e52521'; mctx.fillRect(-7, -2, 14, 9);
    mctx.fillStyle = '#2038ec'; mctx.fillRect(-5, 1, 10, 11);
    mctx.fillStyle = '#f1c40f'; mctx.fillRect(-3, 4, 2, 2);
    mctx.fillStyle = '#6d3900'; mctx.fillRect(-8, 11, 7, 5); mctx.fillRect(2, 11, 7, 5);
    mctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#5c94fc'; ctx.fillRect(0, 0, c.width, c.height);

    drawNESCloud(60 - scrollX * 0.25, 50, 0.9);
    drawNESCloud(320 - scrollX * 0.25, 35, 1.2);
    drawNESCloud(680 - scrollX * 0.25, 60, 0.85);
    drawNESCloud(1050 - scrollX * 0.25, 40, 1.1);
    drawNESCloud(1500 - scrollX * 0.25, 55, 0.9);
    drawNESCloud(1950 - scrollX * 0.25, 35, 1.2);

    drawNESHill(40 - scrollX * 0.5, GY, 160, 70);
    drawNESHill(520 - scrollX * 0.5, GY, 140, 60);
    drawNESHill(1100 - scrollX * 0.5, GY, 180, 80);
    drawNESHill(1750 - scrollX * 0.5, GY, 150, 65);

    drawNESBush(140 - scrollX * 0.8, GY);
    drawNESBush(420 - scrollX * 0.8, GY);
    drawNESBush(780 - scrollX * 0.8, GY);
    drawNESBush(1350 - scrollX * 0.8, GY);

    for (let gx = 0; gx < worldWidth; gx += TILE) {
      if (checkPit(gx + 16)) continue;
      const screenGx = gx - scrollX;
      if (screenGx > -TILE && screenGx < c.width) {
        drawGroundTile(screenGx, GY); drawGroundTile(screenGx, GY + TILE);
      }
    }

    pipes.forEach(p => {
      const sx = p.x - scrollX;
      if (sx > -60 && sx < c.width) drawGreenPipe(sx, p.y, p.w, p.h);
    });

    blocks.forEach(b => {
      const sx = b.x - scrollX;
      if (sx > -40 && sx < c.width) {
        if (b.type === 'q') drawQuestionBlock(sx, b.y, b.hit, b.bumpY);
        else drawBrickBlock(sx, b.y, b.bumpY);
      }
    });

    coins.forEach(coin => {
      if (!coin.collected) {
        const sx = coin.x - scrollX;
        if (sx > -30 && sx < c.width) {
          ctx.save(); ctx.translate(sx + coin.w/2, coin.y + coin.h/2);
          const scX = Math.abs(Math.cos(coin.rot)); ctx.scale(Math.max(0.2, scX), 1);
          ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(0, 0, coin.w/2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-2, -coin.h/3, 4, coin.h/1.5);
          ctx.restore();
        }
      }
    });

    const poleX = 2420 - scrollX;
    if (poleX > -100 && poleX < c.width + 100) {
      ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(poleX + 3, GY - 230, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#27ae60'; ctx.fillRect(poleX + 1, GY - 222, 5, 222);
      ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.moveTo(poleX + 1, GY - 215); ctx.lineTo(poleX - 30, GY - 200); ctx.lineTo(poleX + 1, GY - 185); ctx.closePath(); ctx.fill();

      const castleX = 2520 - scrollX;
      ctx.fillStyle = '#d84800'; ctx.fillRect(castleX, GY - 120, 110, 120);
      for (let bx = castleX; bx < castleX + 110; bx += 22) ctx.fillRect(bx, GY - 138, 14, 18);
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(castleX + 55, GY - 40, 20, Math.PI, 0); ctx.fillRect(castleX + 35, GY - 40, 40, 40); ctx.fill();
    }

    enemies.forEach(e => {
      const sx = e.x - scrollX;
      if (sx > -40 && sx < c.width) drawGoomba(sx, e.y, e.stomped);
    });

    particles.forEach(p => {
      const sx = p.x - scrollX;
      ctx.save(); ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(sx + 8, p.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.arc(sx + 8, p.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    const playerSx = player.x - scrollX;
    drawMario(playerSx, player.y, player.facing, player.isGrounded, player.walkFrame, player.isDying);

    floatingTexts.forEach(ft => {
      const sx = ft.x - scrollX;
      ctx.save(); ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      ctx.strokeText(ft.text, sx, ft.y); ctx.fillText(ft.text, sx, ft.y);
      ctx.restore();
    });

    if (gameState === 'GAMEOVER') {
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 32px "Courier New", monospace';
      ctx.fillStyle = '#e74c3c'; ctx.fillText('GAME OVER', c.width / 2, c.height / 2 - 20);
      ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#fff';
      ctx.fillText('Skor Akhir: ' + score + '  |  Koin: ' + coinsCount, c.width / 2, c.height / 2 + 20);
      ctx.fillStyle = '#f1c40f'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText('Tekan Space atau Klik tombol di bawah untuk Coba Lagi', c.width / 2, c.height / 2 + 55);
      ctx.restore();
    }
  }

  function loop(time) {
    if (!lastTime) lastTime = time;
    const dt = Math.min((time - lastTime) / 16.67, 2.0);
    lastTime = time;
    update(dt); draw();
    requestAnimationFrame(loop);
  }

  buildLevel();
  resetPlayer(true);
  renderMenuAvatar();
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
    await client.sendMessage(m.chat, { react: { text: '🍄', key: reactionKey } }).catch(() => { });
  }

  try {
    await client.relayMessage(
      m.chat,
      {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2,
          botMetadata: {
            messageDisclaimerText: "",
            botResponseId: "mario-nes-8b01-49cf-932d-2026mzkyzak"
          }
        },
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              submessages: [
                {
                  messageType: 2,
                  messageText: 'Super Mario Bros NES'
                }
              ],
              unifiedResponse: {
                data: Buffer.from(
                  JSON.stringify({
                    "__typename": "GenAIUnifiedResponse",
response_id: 'mario-nes-8b01-49cf-932d-2026mzkyzak',
                    sections: [
                      {
                        "__typename": "GenAIUnifiedResponseSection",
view_model: {
                          primitive: {
                            __typename: 'GenAIaeacdsnwHtmlPrimitive',
                            payload: html,
                            trusted_sources: ['supermario nes']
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
    console.error('[SUPERMARIO ERROR]', err);
    if (m?.reply) await m.reply('❌ Gagal mengirim game Super Mario.');
  }
}

handler.help = ['supermario', 'mario'];
handler.tags = ['game'];
handler.category = 'game';
handler.description = 'Super Mario Bros NES World 1-1 autentik';
handler.command = ['supermario', 'mario', 'supermariobros', 'mariogame', 'smb'];

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ['supermario', 'mario', 'supermariobros', 'mariogame', 'smb'],
  alias: ['mario', 'supermariobros', 'mariogame', 'smb'],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
