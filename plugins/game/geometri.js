import { randomUUID } from "node:crypto"
import te from "../../src/lib/mzkyzak-error.js"

const pluginConfig = {
  name: "geometri",
  alias: ["geometrydash", "gdmini", "geometrygame", "gd", "geometridash"],
  category: "game",
  description: "Main game Geometry Dash Pro interaktif via WhatsApp AIRich",
  usage: ".geometri",
  example: ".geometri",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
}

const htmlPayload = `<style>
* { -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; box-sizing: border-box; }
body { margin: 0; background: #030014; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #fff; touch-action: manipulation; }
.gd-wrap { width: 100%; max-width: 800px; margin: auto; padding: 6px; }
.gd-card { background: rgba(8, 11, 24, 0.96); border: 1.5px solid rgba(0, 243, 255, 0.35); border-radius: 18px; overflow: hidden; box-shadow: 0 10px 40px rgba(0, 243, 255, 0.2), 0 0 25px rgba(220, 38, 38, 0.25); position: relative; }
.gd-header { padding: 9px 14px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); display: flex; justify-content: space-between; align-items: center; background: linear-gradient(90deg, rgba(0,243,255,0.08), rgba(220,38,38,0.08)); }
.gd-brand { display: flex; align-items: center; gap: 8px; }
.gd-icon { width: 26px; height: 26px; background: #00f3ff; border: 2px solid #fff; border-radius: 6px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px #00f3ff; }
.gd-icon-face { width: 13px; height: 13px; background: #030014; border-radius: 2px; position: relative; }
.gd-icon-face::before { content: ''; position: absolute; top: 2.5px; left: 2px; width: 3px; height: 3px; background: #00f3ff; }
.gd-icon-face::after { content: ''; position: absolute; top: 2.5px; right: 2px; width: 3px; height: 3px; background: #00f3ff; }
.gd-title-box { display: flex; flex-direction: column; }
.gd-sub { font-size: 8px; letter-spacing: 2px; color: #00f3ff; font-weight: 800; text-transform: uppercase; }
.gd-title { font-size: 15px; font-weight: 900; color: #fff; text-shadow: 0 0 12px rgba(0, 243, 255, 0.7); letter-spacing: 0.5px; }
.gd-controls { display: flex; align-items: center; gap: 5px; }
.gd-btn { background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.2); color: #fff; border-radius: 7px; padding: 4px 9px; font-size: 10px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; transition: all 0.2s; }
.gd-btn:active { transform: scale(0.92); background: rgba(0, 243, 255, 0.25); }
.gd-body { padding: 8px 10px 10px; position: relative; }
.gd-progress-wrap { width: 100%; height: 7px; background: rgba(255, 255, 255, 0.1); border-radius: 999px; margin-bottom: 8px; overflow: hidden; position: relative; border: 1px solid rgba(255, 255, 255, 0.15); }
.gd-progress-bar { width: 0%; height: 100%; background: linear-gradient(90deg, #00f3ff, #ff0055, #ffb703); border-radius: 999px; box-shadow: 0 0 10px #00f3ff; transition: width 0.08s linear; }
.gd-canvas-wrap { position: relative; width: 100%; border-radius: 12px; overflow: hidden; border: 1.5px solid rgba(0, 243, 255, 0.35); box-shadow: inset 0 0 30px rgba(0,0,0,0.9); }
canvas#game { width: 100%; height: auto; display: block; background: #04060d; cursor: pointer; }
.gd-info-bar { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 10.5px; font-weight: 700; color: #94a3b8; }
.gd-badge-attempt { background: rgba(220, 38, 38, 0.2); border: 1px solid rgba(220, 38, 38, 0.5); color: #ff8080; padding: 2px 8px; border-radius: 999px; font-size: 9.5px; }
.gd-badge-coin { background: rgba(255, 183, 3, 0.2); border: 1px solid rgba(255, 183, 3, 0.5); color: #ffd700; padding: 2px 8px; border-radius: 999px; font-size: 9.5px; font-weight: 800; }

/* OVERLAYS (MENU & PANDUAN) */
.gd-overlay { position: absolute; inset: 0; background: rgba(3, 0, 20, 0.95); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); z-index: 999; display: none; align-items: center; justify-content: center; padding: 10px; box-sizing: border-box; }
.gd-overlay.active { display: flex; }

/* TAMPILAN MENU AWAL */
.gd-menu-card { background: linear-gradient(180deg, rgba(15, 23, 42, 0.98), rgba(6, 10, 24, 0.98)); border: 1.5px solid #00f3ff; border-radius: 16px; padding: 14px 18px; max-width: 440px; width: 96%; text-align: center; box-shadow: 0 0 35px rgba(0, 243, 255, 0.35); display: flex; flex-direction: column; align-items: center; gap: 7px; }
.gd-menu-badge { font-size: 8px; letter-spacing: 2px; color: #ffb703; font-weight: 800; }
.gd-menu-title { font-size: 21px; font-weight: 900; color: #fff; letter-spacing: 1px; text-shadow: 0 0 16px #00f3ff; margin-top: -3px; }
.gd-menu-sub { font-size: 8px; letter-spacing: 2.5px; color: #00f3ff; font-weight: 800; margin-top: -6px; }
.gd-menu-cube { width: 38px; height: 38px; background: #00f3ff; border: 2.5px solid #fff; border-radius: 8px; box-shadow: 0 0 16px #00f3ff; position: relative; animation: cubeBob 1.6s ease-in-out infinite; display: flex; align-items: center; justify-content: center; margin: 3px auto; }
@keyframes cubeBob { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-6px) rotate(180deg); } }
.gd-cube-face { width: 18px; height: 18px; background: #030014; border-radius: 3px; position: relative; }
.gd-cube-face::before { content: ''; position: absolute; top: 3.5px; left: 2.5px; width: 4px; height: 4px; background: #00f3ff; }
.gd-cube-face::after { content: ''; position: absolute; top: 3.5px; right: 2.5px; width: 4px; height: 4px; background: #00f3ff; }
.gd-menu-stats { display: flex; gap: 8px; justify-content: center; width: 100%; margin: 2px 0 5px; }
.gd-mstat { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 7px; padding: 4px 10px; min-width: 65px; }
.gd-mstat-lbl { display: block; font-size: 7.5px; color: #94a3b8; font-weight: 800; letter-spacing: 0.5px; }
.gd-mstat-val { display: block; font-size: 12px; font-weight: 900; color: #00f3ff; margin-top: 1px; }
.gd-menu-btns { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 250px; }
.gd-btn-main { background: linear-gradient(135deg, #00f3ff, #0077ff); color: #030014; font-weight: 900; font-size: 13px; letter-spacing: 1px; border: none; padding: 10px 18px; border-radius: 999px; cursor: pointer; box-shadow: 0 4px 16px rgba(0, 243, 255, 0.5); transition: transform 0.15s; }
.gd-btn-main:active { transform: scale(0.95); }
.gd-menu-row { display: flex; gap: 6px; width: 100%; }
.gd-btn-sub { flex: 1; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.2); color: #fff; font-weight: 800; font-size: 10.5px; padding: 6px 8px; border-radius: 999px; cursor: pointer; transition: all 0.15s; }
.gd-btn-sub:active { background: rgba(0, 243, 255, 0.2); }

/* PANDUAN LEBAR & TIDAK TERPOTONG */
.gd-modal-box { background: rgba(11, 15, 32, 0.98); border: 1.5px solid #00f3ff; border-radius: 16px; padding: 10px 12px; max-width: 580px; width: 97%; box-shadow: 0 0 35px rgba(0, 243, 255, 0.35); display: flex; flex-direction: column; }
.gd-modal-title { font-size: 13.5px; font-weight: 900; color: #00f3ff; margin-bottom: 7px; text-transform: uppercase; letter-spacing: 1px; text-align: center; }
.gd-guide-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 9px; }
.gd-guide-card { background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 7px; padding: 5px 7px; display: flex; align-items: flex-start; gap: 5px; }
.gd-gc-icon { font-size: 13px; line-height: 1.2; flex-shrink: 0; }
.gd-gc-text b { color: #00f3ff; font-size: 9.5px; display: block; margin-bottom: 1px; }
.gd-gc-text p { margin: 0; font-size: 8.5px; color: #cbd5e1; line-height: 1.3; }
.gd-btn-play { background: linear-gradient(135deg, #00f3ff, #0088ff); color: #030014; font-weight: 900; font-size: 11.5px; text-transform: uppercase; letter-spacing: 1px; border: none; padding: 7px 20px; border-radius: 999px; cursor: pointer; box-shadow: 0 4px 15px rgba(0, 243, 255, 0.45); align-self: center; transition: transform 0.15s; }
.gd-btn-play:active { transform: scale(0.95); }
</style>

<div class="gd-wrap">
  <div class="gd-card">
    <div class="gd-header">
      <div class="gd-brand">
        <div class="gd-icon"><div class="gd-icon-face"></div></div>
        <div class="gd-title-box">
          <span class="gd-sub">MZKYZAK ARCADE</span>
          <span class="gd-title">GEOMETRY DASH PRO</span>
        </div>
      </div>
      <div class="gd-controls">
        <button id="btnHeaderMenu" class="gd-btn" title="Kembali ke Menu">🏠 Menu</button>
        <button id="btnGuide" class="gd-btn" title="Panduan Main">❓ Panduan</button>
        <button id="btnSound" class="gd-btn" title="Suara">🔊 Musik</button>
      </div>
    </div>

    <div class="gd-body">
      <div class="gd-progress-wrap">
        <div id="progressBar" class="gd-progress-bar"></div>
      </div>

      <div class="gd-canvas-wrap">
        <canvas id="game" width="760" height="420"></canvas>
      </div>

      <div class="gd-info-bar">
        <span class="gd-badge-attempt" id="attemptBadge">ATTEMPT 1</span>
        <span class="gd-badge-coin" id="coinBadge">🪙 0</span>
        <span id="levelBadge" style="color:#00f3ff;">LEVEL 1 &bull; STEREO MADNESS</span>
        <span id="bestText" style="color:#ffb703;">BEST: 0%</span>
      </div>
    </div>

    <!-- TAMPILAN MENU AWAL -->
    <div class="gd-overlay active" id="menuOverlay">
      <div class="gd-menu-card">
        <div class="gd-menu-badge">MZKYZAK ARCADE</div>
        <div class="gd-menu-title">GEOMETRY DASH</div>
        <div class="gd-menu-sub">ULTIMATE PRO EDITION</div>
        
        <div class="gd-menu-cube">
          <div class="gd-cube-face"></div>
        </div>

        <div class="gd-menu-stats">
          <div class="gd-mstat"><span class="gd-mstat-lbl">REKOR</span><span id="menuBest" class="gd-mstat-val">0%</span></div>
          <div class="gd-mstat"><span class="gd-mstat-lbl">KOIN</span><span id="menuCoins" class="gd-mstat-val">🪙 0</span></div>
          <div class="gd-mstat"><span class="gd-mstat-lbl">ATTEMPT</span><span id="menuAttempt" class="gd-mstat-val">1</span></div>
        </div>

        <div class="gd-menu-btns">
          <button class="gd-btn-main" id="btnStartGame">▶ MULAI MAIN</button>
          <div class="gd-menu-row">
            <button class="gd-btn-sub" id="btnMenuGuide">📖 Panduan</button>
            <button class="gd-btn-sub" id="btnMenuSound">🔊 Musik: ON</button>
          </div>
        </div>
      </div>
    </div>

    <!-- PANDUAN LEBAR & TIDAK TERPOTONG -->
    <div class="gd-overlay" id="guideModal">
      <div class="gd-modal-box">
        <div class="gd-modal-title">🎮 PANDUAN CARA BERMAIN</div>
        <div class="gd-guide-grid">
          <div class="gd-guide-card">
            <span class="gd-gc-icon">🔘</span>
            <div class="gd-gc-text">
              <b>LOMPAT BIASA (1x KLIK)</b>
              <p>Tap layar HP, klik mouse, atau Spasi untuk lompat normal.</p>
            </div>
          </div>
          <div class="gd-guide-card">
            <span class="gd-gc-icon">🚀</span>
            <div class="gd-gc-text">
              <b>LOMPAT TINGGI (2x KLIK)</b>
              <p>Tap 2x saat di udara untuk Double Jump super tinggi!</p>
            </div>
          </div>
          <div class="gd-guide-card">
            <span class="gd-gc-icon">🪙</span>
            <div class="gd-gc-text">
              <b>KOIN EMAS</b>
              <p>Ambil koin emas di udara untuk rekor skor bonus!</p>
            </div>
          </div>
          <div class="gd-guide-card">
            <span class="gd-gc-icon">🟡</span>
            <div class="gd-gc-text">
              <b>JUMP ORB</b>
              <p>Tap saat di lingkaran kuning untuk loncat di udara.</p>
            </div>
          </div>
          <div class="gd-guide-card">
            <span class="gd-gc-icon">⚡</span>
            <div class="gd-gc-text">
              <b>JUMP PAD</b>
              <p>Otomatis melontarkan kubus tinggi saat diinjak di lantai.</p>
            </div>
          </div>
          <div class="gd-guide-card">
            <span class="gd-gc-icon">⚠️</span>
            <div class="gd-gc-text">
              <b>DURI & BLOK</b>
              <p>Hindari duri & tembok blok. Mendarat di atas platform.</p>
            </div>
          </div>
        </div>
        <button class="gd-btn-play" id="btnCloseGuide">✕ TUTUP & MAIN ▶</button>
      </div>
    </div>
  </div>
</div>

<script>
(function() {
  const c = document.getElementById('game');
  const ctx = c.getContext('2d');
  const progressBar = document.getElementById('progressBar');
  const attemptBadge = document.getElementById('attemptBadge');
  const levelBadge = document.getElementById('levelBadge');
  const bestText = document.getElementById('bestText');
  const coinBadge = document.getElementById('coinBadge');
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
  const menuAttempt = document.getElementById('menuAttempt');

  const GY = 340;       // Ground Y
  const P_SIZE = 32;    // Cube Size

  // ─── AUDIO EDM SYNTHESIZER ───
  let audioCtx = null;
  let isMuted = false;
  let musicTimer = null;
  let currentBeat = 0;

  function initAudio() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  const notes = [130.81, 146.83, 164.81, 174.61, 196.00, 220.00, 246.94, 261.63];
  const bassPattern = [0, 0, 4, 4, 5, 5, 3, 3, 0, 0, 4, 4, 5, 5, 7, 7];

  function playBeatStep() {
    if (isMuted || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const step = currentBeat % 16;

      // 1. Kick Drum
      if (step % 4 === 0) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.14);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
      }

      // 2. Hi-Hat
      if (step % 2 === 1) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'highpass' in audioCtx ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(8000, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      }

      // 3. Synth Bass Arp
      const noteIdx = bassPattern[step % bassPattern.length];
      const freq = notes[noteIdx % notes.length] * (step % 2 === 0 ? 1 : 1.5);
      const bOsc = audioCtx.createOscillator();
      const bGain = audioCtx.createGain();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(freq, now);
      bGain.gain.setValueAtTime(0.09, now);
      bGain.gain.exponentialRampToValueAtTime(0.005, now + 0.11);
      bOsc.connect(bGain);
      bGain.connect(audioCtx.destination);
      bOsc.start(now);
      bOsc.stop(now + 0.11);

      currentBeat++;
    } catch(e) {}
  }

  function startMusicLoop() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = setInterval(playBeatStep, 125);
  }

  function playSfx(type) {
    if (isMuted || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      if (type === 'jump') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (type === 'double_jump') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.14);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === 'coin') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(988, now);
        osc.frequency.setValueAtTime(1318, now + 0.07);
        gain.gain.setValueAtTime(0.26, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === 'orb') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(580, now);
        osc.frequency.exponentialRampToValueAtTime(1100, now + 0.16);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'pad') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(850, now + 0.18);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === 'crash') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.28);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } catch(e) {}
  }

  // ─── GAME STATE & VARIABLES ───
  let gameState = 'MENU'; // 'MENU' | 'PLAYING'
  let player, obstacles, particles, debris, trail, bgGridOffset = 0;
  let attempts = 1;
  let maxPercent = 0;
  let currentPercent = 0;
  let coinsCount = 0;
  let totalCoins = 0;
  let gameSpeed = 6.0;
  let spawnCooldown = 28;
  let lastTime = 0;
  let screenShake = 0;
  let screenFlash = 0;
  let isDead = false;
  let deadTimer = 0;

  const themes = [
    { name: 'STEREO MADNESS', primary: '#00f3ff', secondary: '#9d4edd', bg: '#060919' },
    { name: 'BACK ON TRACK', primary: '#ff0055', secondary: '#ffb703', bg: '#160511' },
    { name: 'POLARGEIST', primary: '#00ff88', secondary: '#00b4d8', bg: '#041512' }
  ];
  let curThemeIdx = 0;

  function resetPlayer() {
    player = {
      x: 110,
      y: GY - P_SIZE,
      w: P_SIZE,
      h: P_SIZE,
      vy: 0,
      rotation: 0,
      isGrounded: true,
      jumpCount: 0,
      maxJumps: 2
    };
    obstacles = [];
    particles = [];
    debris = [];
    trail = [];
    gameSpeed = 6.0;
    spawnCooldown = 25;
    currentPercent = 0;
    coinsCount = 0;
    coinBadge.textContent = '🪙 0';
    isDead = false;
    deadTimer = 0;
  }

  function startGame() {
    initAudio();
    if (!isMuted) startMusicLoop();
    gameState = 'PLAYING';
    menuOverlay.classList.remove('active');
    guideModal.classList.remove('active');
    resetPlayer();
  }

  function openMenu() {
    gameState = 'MENU';
    menuOverlay.classList.add('active');
    guideModal.classList.remove('active');
    menuBest.textContent = Math.floor(maxPercent) + '%';
    menuCoins.textContent = '🪙 ' + totalCoins;
    menuAttempt.textContent = attempts;
  }

  btnStartGame.addEventListener('click', (e) => {
    e.stopPropagation();
    startGame();
  });

  btnMenuGuide.addEventListener('click', (e) => {
    e.stopPropagation();
    guideModal.classList.add('active');
  });

  btnMenuSound.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudio();
    isMuted = !isMuted;
    btnSound.textContent = isMuted ? '🔇 Bisu' : '🔊 Musik';
    btnMenuSound.textContent = isMuted ? '🔇 Musik: OFF' : '🔊 Musik: ON';
  });

  btnSound.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudio();
    isMuted = !isMuted;
    btnSound.textContent = isMuted ? '🔇 Bisu' : '🔊 Musik';
    btnMenuSound.textContent = isMuted ? '🔇 Musik: OFF' : '🔊 Musik: ON';
  });

  btnHeaderMenu.addEventListener('click', (e) => {
    e.stopPropagation();
    openMenu();
  });

  btnGuide.addEventListener('click', (e) => {
    e.stopPropagation();
    guideModal.classList.add('active');
  });

  btnCloseGuide.addEventListener('click', (e) => {
    e.stopPropagation();
    guideModal.classList.remove('active');
    if (gameState === 'MENU') {
      startGame();
    }
  });

  function addDebrisExplosion(x, y) {
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 / 14) * i + Math.random() * 0.4;
      const spd = Math.random() * 6 + 3;
      debris.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 3,
        size: Math.random() * 7 + 4,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.4,
        color: i % 2 === 0 ? themes[curThemeIdx].primary : '#ffffff',
        life: 1.0
      });
    }
  }

  function addJumpDust(x, y) {
    for (let i = 0; i < 6; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y,
        vx: (Math.random() - 0.5) * 3 - 1.5,
        vy: -Math.random() * 2 - 0.5,
        size: Math.random() * 3 + 2,
        life: 0.8,
        color: '#ffffff'
      });
    }
  }

  function addDoubleJumpBurst(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 / 12) * i;
      const spd = Math.random() * 3.5 + 2;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd + 1,
        size: Math.random() * 4 + 3,
        life: 0.85,
        color: i % 2 === 0 ? '#00f3ff' : '#ffffff'
      });
    }
  }

  function addCoinBurst(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 / 12) * i + Math.random() * 0.3;
      const spd = Math.random() * 4 + 2;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 1.5,
        size: Math.random() * 4 + 2,
        life: 0.9,
        color: i % 2 === 0 ? '#ffd700' : '#ffffff'
      });
    }
  }

  function triggerPlayerJump() {
    initAudio();
    if (!musicTimer && !isMuted) startMusicLoop();

    if (isDead || gameState !== 'PLAYING') return;

    // 1. Cek interaksi dengan YELLOW ORB di udara
    let hitOrb = false;
    obstacles.forEach(obs => {
      if (obs.type === 'orb' && !obs.used) {
        const dx = (player.x + player.w/2) - (obs.x + obs.w/2);
        const dy = (player.y + player.h/2) - (obs.y + obs.h/2);
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 46) {
          obs.used = true;
          player.vy = -13.0;
          player.isGrounded = false;
          player.jumpCount = 1;
          hitOrb = true;
          screenFlash = 0.5;
          playSfx('orb');
          for (let p = 0; p < 12; p++) {
            particles.push({
              x: obs.x + obs.w/2,
              y: obs.y + obs.h/2,
              vx: (Math.random() - 0.5) * 6,
              vy: (Math.random() - 0.5) * 6,
              size: Math.random() * 4 + 2,
              life: 1.0,
              color: '#ffdd00'
            });
          }
        }
      }
    });

    if (hitOrb) return;

    // 2. Normal Ground / Platform Jump (Lompatan Pertama)
    if (player.isGrounded) {
      player.vy = -12.0;
      player.isGrounded = false;
      player.jumpCount = 1;
      addJumpDust(player.x + P_SIZE/2, player.y + P_SIZE);
      playSfx('jump');
    }
    // 3. Double Jump di Udara (Klik 2x Lompat Tinggi!)
    else if (player.jumpCount < player.maxJumps) {
      player.vy = -13.8;
      player.jumpCount = 2;
      addDoubleJumpBurst(player.x + P_SIZE/2, player.y + P_SIZE/2);
      playSfx('double_jump');
    }
  }

  function spawnObstacles() {
    const startX = c.width + 30;
    const r = Math.random();

    if (r < 0.20) {
      // Single Spike + Floating Coin
      obstacles.push({ type: 'spike', x: startX, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'coin', x: startX + 14, y: GY - 75, w: 22, h: 22, rot: 0, collected: false });
    } else if (r < 0.38) {
      // Double Spikes + High Double Jump Coin
      obstacles.push({ type: 'spike', x: startX, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'spike', x: startX + 28, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'coin', x: startX + 28, y: GY - 105, w: 22, h: 22, rot: 0, collected: false });
    } else if (r < 0.56) {
      // Platform with Spike on top & Yellow Orb + Coin
      const blkH = 38;
      obstacles.push({ type: 'block', x: startX, y: GY - blkH, w: 65, h: blkH });
      obstacles.push({ type: 'spike', x: startX + 20, y: GY - blkH - 26, w: 26, h: 26 });
      obstacles.push({ type: 'coin', x: startX + 55, y: GY - blkH - 45, w: 22, h: 22, rot: 0, collected: false });
      obstacles.push({ type: 'orb', x: startX + 120, y: GY - 120, w: 34, h: 34, used: false });
      obstacles.push({ type: 'spike', x: startX + 195, y: GY - 28, w: 28, h: 28 });
    } else if (r < 0.74) {
      // Jump Pad launch over double spikes + Coin at peak of jump
      obstacles.push({ type: 'pad', x: startX, y: GY - 9, w: 36, h: 9, used: false });
      obstacles.push({ type: 'coin', x: startX + 75, y: GY - 130, w: 22, h: 22, rot: 0, collected: false });
      obstacles.push({ type: 'spike', x: startX + 60, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'spike', x: startX + 88, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'block', x: startX + 150, y: GY - 45, w: 55, h: 45 });
    } else if (r < 0.88) {
      // Step blocks stair with Coin reward on high step
      obstacles.push({ type: 'block', x: startX, y: GY - 34, w: 50, h: 34 });
      obstacles.push({ type: 'block', x: startX + 70, y: GY - 70, w: 50, h: 70 });
      obstacles.push({ type: 'coin', x: startX + 90, y: GY - 105, w: 22, h: 22, rot: 0, collected: false });
      obstacles.push({ type: 'spike', x: startX + 135, y: GY - 28, w: 28, h: 28 });
    } else {
      // Triple Spikes + Coin above 2nd spike
      obstacles.push({ type: 'spike', x: startX, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'spike', x: startX + 28, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'spike', x: startX + 56, y: GY - 28, w: 28, h: 28 });
      obstacles.push({ type: 'coin', x: startX + 42, y: GY - 95, w: 22, h: 22, rot: 0, collected: false });
    }
  }

  function checkCollision(p, obs) {
    if (obs.type === 'spike') {
      const marginX = obs.w * 0.22;
      const marginY = obs.h * 0.18;
      const ox = obs.x + marginX;
      const oy = obs.y + marginY;
      const ow = obs.w - marginX * 2;
      const oh = obs.h - marginY;
      return (p.x + 4 < ox + ow && p.x + p.w - 4 > ox && p.y + 4 < oy + oh && p.y + p.h - 4 > oy);
    } else if (obs.type === 'block') {
      if (p.x + p.w - 4 > obs.x && p.x + 4 < obs.x + 8 && p.y + p.h > obs.y + 8) {
        return true;
      }
    }
    return false;
  }

  function update(dt) {
    if (gameState !== 'PLAYING') {
      bgGridOffset = (bgGridOffset + 1.2 * dt) % 40;
      return;
    }

    if (isDead) {
      deadTimer += dt;
      debris.forEach(d => {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 0.35 * dt;
        d.rot += d.vrot * dt;
        d.life -= 0.025 * dt;
      });
      debris = debris.filter(d => d.life > 0);

      if (deadTimer > 45) {
        attempts++;
        attemptBadge.textContent = 'ATTEMPT ' + attempts;
        menuAttempt.textContent = attempts;
        resetPlayer();
      }
      return;
    }

    // 1. Player Physics & Gravity
    player.vy += 0.82 * dt;
    player.y += player.vy * dt;

    if (!player.isGrounded) {
      player.rotation += 0.17 * dt;
      trail.push({ x: player.x, y: player.y, rot: player.rotation });
      if (trail.length > 7) trail.shift();
    } else {
      trail.length = 0;
      const targetSnap = Math.round(player.rotation / (Math.PI / 2)) * (Math.PI / 2);
      player.rotation += (targetSnap - player.rotation) * 0.45 * dt;
    }

    // 2. Floor Collision
    if (player.y >= GY - P_SIZE) {
      if (!player.isGrounded) {
        addJumpDust(player.x + P_SIZE/2, GY);
      }
      player.y = GY - P_SIZE;
      player.vy = 0;
      player.isGrounded = true;
      player.jumpCount = 0;
    }

    // 3. Block Top Landing & Pad Trigger & Coin Collect
    obstacles.forEach(obs => {
      if (obs.type === 'block') {
        const pBottom = player.y + player.h;
        const pPrevBottom = pBottom - player.vy * dt;
        if (player.x + player.w - 6 > obs.x && player.x + 6 < obs.x + obs.w) {
          if (pPrevBottom <= obs.y + 10 && pBottom >= obs.y && player.vy >= 0) {
            player.y = obs.y - player.h;
            player.vy = 0;
            player.isGrounded = true;
            player.jumpCount = 0;
          }
        }
      } else if (obs.type === 'pad' && !obs.used) {
        if (player.x + player.w > obs.x && player.x < obs.x + obs.w && player.y + player.h >= obs.y) {
          obs.used = true;
          player.vy = -15.0;
          player.isGrounded = false;
          player.jumpCount = 1;
          screenFlash = 0.4;
          playSfx('pad');
          addJumpDust(obs.x + obs.w/2, obs.y);
        }
      } else if (obs.type === 'coin' && !obs.collected) {
        obs.rot = (obs.rot || 0) + 0.1 * dt;
        const cx = obs.x + obs.w/2;
        const cy = obs.y + obs.h/2;
        const px = player.x + player.w/2;
        const py = player.y + player.h/2;
        const dist = Math.sqrt((cx - px)**2 + (cy - py)**2);
        if (dist < (P_SIZE/2 + obs.w/2 + 4)) {
          obs.collected = true;
          coinsCount++;
          totalCoins++;
          coinBadge.textContent = '🪙 ' + coinsCount;
          menuCoins.textContent = '🪙 ' + totalCoins;
          playSfx('coin');
          addCoinBurst(cx, cy);
        }
      }
    });

    // 4. Moving Obstacles
    obstacles.forEach(obs => obs.x -= gameSpeed * dt);
    obstacles = obstacles.filter(obs => obs.x > -100);

    spawnCooldown -= dt;
    if (spawnCooldown <= 0) {
      spawnObstacles();
      const minSpacing = Math.max(38, 70 - (gameSpeed * 2.2));
      spawnCooldown = minSpacing + Math.random() * 25;
    }

    // 5. Particles Update
    particles.forEach(pt => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= 0.04 * dt;
    });
    particles = particles.filter(pt => pt.life > 0);

    // 6. Score & Percent Progress
    currentPercent = Math.min(100, currentPercent + 0.045 * dt * (gameSpeed / 5.8));
    progressBar.style.width = currentPercent.toFixed(1) + '%';

    if (currentPercent > maxPercent) {
      maxPercent = currentPercent;
      bestText.textContent = 'BEST: ' + Math.floor(maxPercent) + '%';
      menuBest.textContent = Math.floor(maxPercent) + '%';
    }

    // Theme Level Shift
    if (currentPercent >= 66 && curThemeIdx !== 2) {
      curThemeIdx = 2;
      levelBadge.textContent = 'LEVEL 3 • ' + themes[curThemeIdx].name;
      screenFlash = 0.8;
    } else if (currentPercent >= 33 && currentPercent < 66 && curThemeIdx !== 1) {
      curThemeIdx = 1;
      levelBadge.textContent = 'LEVEL 2 • ' + themes[curThemeIdx].name;
      screenFlash = 0.8;
    }

    // Check Collisions
    for (const obs of obstacles) {
      if (checkCollision(player, obs)) {
        isDead = true;
        screenShake = 14;
        screenFlash = 0.9;
        playSfx('crash');
        addDebrisExplosion(player.x + P_SIZE/2, player.y + P_SIZE/2);
        break;
      }
    }

    bgGridOffset = (bgGridOffset + gameSpeed * dt * 0.5) % 40;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - 0.7 * dt);
    if (screenFlash > 0) screenFlash = Math.max(0, screenFlash - 0.06 * dt);
  }

  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.save();
    if (screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
    }

    const theme = themes[curThemeIdx];

    // 1. Background with Diamond Grid
    const bgGrad = ctx.createLinearGradient(0, 0, 0, c.height);
    bgGrad.addColorStop(0, theme.bg);
    bgGrad.addColorStop(1, '#020308');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = theme.primary;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -bgGridOffset; x < c.width + 40; x += 40) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GY);
    }
    for (let y = 0; y < GY; y += 40) {
      ctx.moveTo(0, y);
      ctx.lineTo(c.width, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // 2. Ground Background with Checkerboard
    const groundGrad = ctx.createLinearGradient(0, GY, 0, c.height);
    groundGrad.addColorStop(0, '#0f1423');
    groundGrad.addColorStop(1, '#04060c');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, GY, c.width, c.height - GY);

    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GY);
    ctx.lineTo(c.width, GY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = theme.primary;
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 1.5;
    const floorOffset = (bgGridOffset * 2) % 30;
    ctx.beginPath();
    for (let fx = -floorOffset; fx < c.width + 30; fx += 30) {
      ctx.moveTo(fx, GY);
      ctx.lineTo(fx - 24, c.height);
    }
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // 3. Player Trail
    trail.forEach((t, i) => {
      ctx.save();
      ctx.translate(t.x + P_SIZE/2, t.y + P_SIZE/2);
      ctx.rotate(t.rot);
      ctx.globalAlpha = (i / trail.length) * 0.3;
      ctx.fillStyle = theme.primary;
      ctx.fillRect(-P_SIZE/2, -P_SIZE/2, P_SIZE, P_SIZE);
      ctx.restore();
    });

    // 4. Player Cube
    if (!isDead) {
      ctx.save();
      ctx.translate(player.x + P_SIZE/2, player.y + P_SIZE/2);
      ctx.rotate(player.rotation);

      ctx.shadowColor = theme.primary;
      ctx.shadowBlur = 12;
      ctx.fillStyle = theme.primary;
      ctx.fillRect(-P_SIZE/2, -P_SIZE/2, P_SIZE, P_SIZE);
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#060a14';
      ctx.fillRect(-P_SIZE/2 + 3.5, -P_SIZE/2 + 3.5, P_SIZE - 7, P_SIZE - 7);

      ctx.fillStyle = theme.secondary;
      ctx.fillRect(-P_SIZE/2 + 6.5, -P_SIZE/2 + 6.5, P_SIZE - 13, P_SIZE - 13);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-P_SIZE/2 + 8, -P_SIZE/2 + 9, 4, 4);
      ctx.fillRect(P_SIZE/2 - 12, -P_SIZE/2 + 9, 4, 4);
      ctx.fillRect(-P_SIZE/2 + 10, P_SIZE/2 - 11, P_SIZE - 20, 3);

      ctx.restore();
    }

    // 5. Obstacles & Coins
    obstacles.forEach(obs => {
      ctx.save();
      if (obs.type === 'spike') {
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#0a0d18';
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.w/2, obs.y);
        ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
        ctx.lineTo(obs.x, obs.y + obs.h);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ff0055';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#ff0055';
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.w/2, obs.y + 7);
        ctx.lineTo(obs.x + obs.w - 5, obs.y + obs.h - 3);
        ctx.lineTo(obs.x + 5, obs.y + obs.h - 3);
        ctx.closePath();
        ctx.fill();
      } else if (obs.type === 'block') {
        ctx.fillStyle = '#0c1020';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        ctx.shadowColor = theme.secondary;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = theme.secondary;
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x + 1, obs.y + 1, obs.w - 2, obs.h - 2);

        ctx.fillStyle = theme.secondary;
        ctx.globalAlpha = 0.25;
        ctx.fillRect(obs.x + 5, obs.y + 5, obs.w - 10, obs.h - 10);
      } else if (obs.type === 'pad') {
        ctx.fillStyle = '#ffcc00';
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, [4, 4, 0, 0]);
        ctx.fill();
      } else if (obs.type === 'orb') {
        ctx.shadowColor = '#ffdd00';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ffdd00';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(obs.x + obs.w/2, obs.y + obs.h/2, obs.w/2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 221, 0, 0.4)';
        ctx.beginPath();
        ctx.arc(obs.x + obs.w/2, obs.y + obs.h/2, obs.w/3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === 'coin' && !obs.collected) {
        ctx.translate(obs.x + obs.w/2, obs.y + obs.h/2);
        const scaleX = Math.abs(Math.cos(obs.rot || 0));
        ctx.scale(Math.max(0.18, scaleX), 1);

        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, 0, obs.w/2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff9e00';
        ctx.beginPath();
        ctx.arc(0, 0, obs.w/2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, obs.w/6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 6. Particles & Dust
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.restore();
    });

    // 7. Death Shattered Debris
    debris.forEach(d => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.shadowColor = d.color;
      ctx.shadowBlur = 8;
      ctx.fillStyle = d.color;
      ctx.fillRect(-d.size/2, -d.size/2, d.size, d.size);
      ctx.restore();
    });

    // 8. Screen Flash Effect
    if (screenFlash > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (screenFlash * 0.4) + ')';
      ctx.fillRect(0, 0, c.width, c.height);
    }

    ctx.restore();

    // 9. In-game HUD: Coin Counter (Top-Left) & Percent (Top-Right)
    if (gameState === 'PLAYING') {
      ctx.save();
      ctx.font = '900 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 6;
      ctx.fillText('🪙 ' + coinsCount, 16, 26);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'right';
      ctx.fillText(Math.floor(currentPercent) + '%', c.width - 16, 26);
      ctx.restore();
    }
  }

  function loop(time) {
    if (!lastTime) lastTime = time;
    const dt = Math.min((time - lastTime) / 16.67, 2.0);
    lastTime = time;

    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Handle Inputs
  function onInput(e) {
    if (gameState !== 'PLAYING') return;
    if (e.target && (e.target.closest('#btnSound') || e.target.closest('#btnGuide') || e.target.closest('#btnHeaderMenu') || e.target.closest('.gd-overlay'))) return;
    if (e.cancelable && e.type.startsWith('touch')) e.preventDefault();
    triggerPlayerJump();
  }

  c.addEventListener('touchstart', onInput, { passive: false });
  c.addEventListener('mousedown', onInput);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (gameState === 'MENU') {
        startGame();
      } else {
        triggerPlayerJump();
      }
    }
  });

  // Start with MENU
  resetPlayer();
  openMenu();
  requestAnimationFrame(loop);
})();
</script>`;

const handler = async (m, { conn, sock }) => {
  const client = conn || sock || global.conn || global.sock;

  if (!m?.chat || !client?.relayMessage) {
    if (m?.reply) await m.reply('Game belum bisa dikirim sekarang, coba lagi ya.').catch(() => { });
    return;
  }

  const reactionKey = m?.raw?.key || m?.key;
  if (reactionKey && client.sendMessage) {
    await client.sendMessage(m.chat, { react: { text: '🎮', key: reactionKey } }).catch(() => { });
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
            botResponseId: randomUUID()
          }
        },
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              submessages: [
                {
                  messageType: 2,
                  messageText: "Geometry Dash Pro Game"
                }
              ],
              unifiedResponse: {
                data: Buffer.from(JSON.stringify({
                  "__typename": "GenAIUnifiedResponse",
                  "response_id": randomUUID(),
                  "sections": [
                    {
                      "__typename": "GenAIUnifiedResponseSection",
                      "view_model": {
                        "primitive": {
                          "__typename": "GenAIaeacdsnwHtmlPrimitive",
                          "payload": htmlPayload,
                          "trusted_sources": []
                        },
                        "__typename": "GenAISingleLayoutViewModel"
                      }
                    }
                  ]
                })).toString('base64')
              },
              contextInfo: {
                forwardingScore: 1,
                isForwarded: true,
                forwardedAiBotMessageInfo: {
                  botJid: "0@bot"
                },
                forwardOrigin: 4
              }
            }
          }
        }
      },
      {},
    );
  } catch (err) {
    const msg = err?.message || String(err);
    console.error('[GEOMETRI]', msg);
    if (m?.reply) await m.reply(`Gagal mengirim game: ${msg}`).catch(() => { });
  }
};

handler.help = ['geometri', 'geometrydash', 'gdmini', 'geometrygame', 'gd'];
handler.tags = ['game'];
handler.category = 'game';
handler.description = 'Main game Geometry Dash Pro interaktif via WhatsApp AIRich';
handler.command = ['geometri', 'geometrydash', 'gdmini', 'gd', 'geometrygame', 'geometridash'];

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ['geometri', 'geometrydash', 'gdmini', 'gd', 'geometrygame', 'geometridash'],
  alias: ['geometrydash', 'gdmini', 'gd', 'geometrygame', 'geometridash'],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
