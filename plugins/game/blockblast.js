/**
 * BLOCK BLAST 🧩 - Authentic Mobile & Desktop Arcade Puzzle Game for WhatsApp
 * Enhanced with Professional Audio Synthesizer, Ultra-Smooth Live Drag & Drop,
 * Real-Time Snap Ghost Preview, and TTT Glassmorphism Layout
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const config = {
  name: "blockblast",
  alias: ["blast", "block", "blockgame", "puzzle"],
  category: "game",
  description: "Main Block Blast 8x8 Puzzle 3D dengan suara profesional & live drag",
  usage: ".blockblast",
  example: ".blockblast",
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function generateBlockBlastHTML(playerName) {
  const safeName = String(playerName || "Player").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🧩 BLOCK BLAST 3D - MZKYZAK</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}

/* Animated Background (TTT Style) */
body{
  min-height:100vh;
  padding:8px;
  font-family:'Segoe UI',Roboto,-apple-system,BlinkMacSystemFont,sans-serif;
  color:#fff;
  overflow-x:hidden;
  overflow-y:auto;
  position:relative;
  background:#090b1c;
  display:flex;
  flex-direction:column;
  align-items:center;
  touch-action:none;
}

/* Animated Gradient Flow */
body::before{
  content:'';
  position:fixed;
  inset:0;
  background:linear-gradient(45deg,#0b0f29,#1e1b4b,#311042,#0f172a);
  background-size:400% 400%;
  animation:gradientFlow 15s ease infinite;
  z-index:-2;
}

@keyframes gradientFlow{
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

/* Floating Particles */
body::after{
  content:'';
  position:fixed;
  inset:0;
  background-image:
    radial-gradient(circle at 20% 80%,rgba(56,189,248,.15) 1px,transparent 1px),
    radial-gradient(circle at 80% 20%,rgba(168,85,247,.15) 1px,transparent 1px),
    radial-gradient(circle at 40% 40%,rgba(255,255,255,.08) 1px,transparent 1px),
    radial-gradient(circle at 60% 60%,rgba(74,222,128,.08) 1px,transparent 1px);
  background-size:50px 50px,80px 80px,100px 100px,120px 120px;
  background-position:0 0,40px 60px,130px 270px,70px 100px;
  animation:particlesFloat 20s linear infinite;
  z-index:-1;
  opacity:0.75;
}

@keyframes particlesFloat{
  0%{transform:translate(0,0)}
  100%{transform:translate(50px,50px)}
}

.container{width:100%;max-width:420px;padding:0;position:relative;z-index:1}

/* Header */
.header{
  text-align:center;
  margin-bottom:10px;
  background:rgba(15,15,35,.85);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:12px;
  box-shadow:0 8px 32px rgba(0,0,0,.4);
}
.title{
  font:900 24px 'Arial Black',Impact,sans-serif;
  background:linear-gradient(135deg,#38bdf8,#818cf8,#c084fc);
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
  color:rgba(255,255,255,.85);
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
  background:rgba(15,15,35,.85);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:12px;
  padding:10px 8px;
  text-align:center;
  box-shadow:0 4px 16px rgba(0,0,0,.2);
  transition:all .3s;
}
.info-card:hover{
  transform:translateY(-2px);
  box-shadow:0 8px 24px rgba(0,0,0,.3);
}
.info-label{font-size:9px;color:rgba(255,255,255,.7);margin-bottom:4px;text-transform:uppercase;letter-spacing:1px}
.info-value{font:bold 15px monospace;color:#fff}
.info-value.player-name{
  color:#4ade80;
  text-shadow:0 0 10px rgba(74,222,128,.5);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  max-width:110px;
  margin:0 auto;
}
.info-value.score-val{
  color:#38bdf8;
  text-shadow:0 0 10px rgba(56,189,248,.5);
}
.info-value.best-val{
  color:#fbbf24;
  text-shadow:0 0 10px rgba(251,191,36,.5);
}

/* Combo Banner */
.combo-banner{
  margin-bottom:10px;
  text-align:center;
  min-height:28px;
}
.combo-badge{
  display:inline-block;
  background:linear-gradient(135deg,#b91c1c,#ef4444);
  color:#fff;
  font-size:12px;
  font-weight:900;
  padding:6px 16px;
  border-radius:14px;
  box-shadow:0 0 20px rgba(239,68,68,0.7);
  display:none;
  animation:comboPulse 0.8s infinite;
  letter-spacing:1px;
}
@keyframes comboPulse{
  0%,100%{transform:scale(1)}
  50%{transform:scale(1.1)}
}

/* 8x8 BOARD */
.board-container{
  background:rgba(15,15,35,.85);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:12px;
  margin-bottom:10px;
  box-shadow:0 12px 40px rgba(0,0,0,.4);
  display:flex;
  justify-content:center;
  align-items:center;
  position:relative;
  touch-action:none;
}

#board{
  width:100%;
  max-width:340px;
  aspect-ratio:1;
  background:rgba(8,10,24,0.95);
  border-radius:14px;
  padding:6px;
  display:grid;
  grid-template-columns:repeat(8,1fr);
  gap:4.5px;
  border:1.5px solid rgba(255,255,255,0.15);
  box-shadow:inset 0 4px 16px rgba(0,0,0,0.85);
  position:relative;
  touch-action:none;
}

.cell{
  aspect-ratio:1;
  min-height:28px;
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.06);
  border-radius:6px;
  transition:background 0.15s, transform 0.15s;
  position:relative;
  display:flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  box-sizing:border-box;
}

/* 3D Glossy Beveled Blocks */
.cell.filled{
  border:none;
  box-shadow:inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.5), 0 2px 6px rgba(0,0,0,0.6);
  animation:popIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
@keyframes popIn{
  0%{transform:scale(0.7);opacity:0.5;}
  100%{transform:scale(1);opacity:1;}
}

.cell.c-red{ background:linear-gradient(135deg,#f87171,#ef4444,#dc2626); }
.cell.c-orange{ background:linear-gradient(135deg,#fb923c,#f97316,#ea580c); }
.cell.c-yellow{ background:linear-gradient(135deg,#fde047,#eab308,#ca8a04); }
.cell.c-green{ background:linear-gradient(135deg,#4ade80,#22c55e,#16a34a); }
.cell.c-cyan{ background:linear-gradient(135deg,#38bdf8,#06b6d4,#0891b2); }
.cell.c-blue{ background:linear-gradient(135deg,#60a5fa,#3b82f6,#2563eb); }
.cell.c-purple{ background:linear-gradient(135deg,#c084fc,#a855f7,#9333ea); }
.cell.c-pink{ background:linear-gradient(135deg,#f472b6,#ec4899,#db2777); }

/* Ghost Preview & Clear FX */
.cell.ghost{
  background:rgba(56,189,248,0.35) !important;
  border:2px dashed #38bdf8 !important;
  box-shadow:0 0 12px rgba(56,189,248,0.5) !important;
  transform:scale(0.95);
}
.cell.clearing{
  animation:blastClear 0.35s ease-out forwards;
}
@keyframes blastClear{
  0%{transform:scale(1);filter:brightness(2.5);opacity:1;}
  50%{transform:scale(1.35);filter:brightness(3.5);opacity:0.8;}
  100%{transform:scale(0);opacity:0;}
}

/* 3-PIECE DOCK */
.dock-container{
  background:rgba(15,15,35,.85);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:10px 12px;
  margin-bottom:10px;
  box-shadow:0 12px 40px rgba(0,0,0,.4);
  touch-action:none;
}
.dock-hint{
  text-align:center;
  font-size:9px;
  color:rgba(255,255,255,.75);
  font-weight:800;
  letter-spacing:1px;
  text-transform:uppercase;
  margin-bottom:8px;
}
#piece-dock{
  display:flex;
  justify-content:space-around;
  align-items:center;
  min-height:86px;
  gap:10px;
  touch-action:none;
}

.piece-slot{
  flex:1;
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:80px;
  background:rgba(255,255,255,0.06);
  border-radius:14px;
  border:1.5px solid rgba(255,255,255,0.12);
  cursor:grab;
  transition:all 0.15s;
  touch-action:none;
}
.piece-slot:active{
  cursor:grabbing;
}
.piece-slot.selected{
  border-color:#38bdf8;
  background:rgba(56,189,248,0.25);
  box-shadow:0 0 20px rgba(56,189,248,0.6);
  transform:scale(1.06);
}
.piece-slot.dragging{
  opacity:0.2;
}
.piece-slot.disabled{
  opacity:0.15;
  pointer-events:none;
}

.piece-grid{
  display:grid;
  gap:3.5px;
  pointer-events:none;
}
.p-cell{
  width:18px;
  height:18px;
  border-radius:4px;
  box-shadow:inset 1px 1px 0 rgba(255,255,255,0.5), inset -1px -1px 0 rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.4);
}
.p-cell.empty{
  opacity:0;
}

/* Control Buttons */
.buttons{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px}
.btn{
  padding:12px 8px;
  background:linear-gradient(135deg,#38bdf8,#0284c7);
  border:2px solid #38bdf8;
  border-radius:12px;
  color:#fff;
  font:bold 11px sans-serif;
  cursor:pointer;
  transition:all .2s;
  box-shadow:0 6px 16px rgba(56,189,248,.4);
  text-transform:uppercase;
  letter-spacing:0.8px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:4px;
}
.btn:hover{
  transform:translateY(-2px);
}
.btn:active{
  transform:translateY(0) scale(.96);
}
.btn.secondary{
  background:linear-gradient(135deg,#64748b,#475569);
  border-color:#64748b;
  box-shadow:0 6px 16px rgba(100,116,139,.4);
}
.btn.success{
  background:linear-gradient(135deg,#4ade80,#22c55e);
  border-color:#4ade80;
  box-shadow:0 6px 16px rgba(74,222,128,.4);
}

/* Floating Ghost & Particle Effects */
#drag-ghost{
  position:fixed;
  pointer-events:none;
  z-index:9999;
  display:none;
  transform:translate(-50%,-50%);
  filter:drop-shadow(0 14px 28px rgba(0,0,0,0.9));
  touch-action:none;
}
.fx-particle{
  position:fixed;
  pointer-events:none;
  border-radius:50%;
  z-index:9998;
  animation:particlePop 0.6s ease-out forwards;
}
@keyframes particlePop{
  0%{transform:translate(0,0) scale(1);opacity:1;}
  100%{transform:translate(var(--vx),var(--vy)) scale(0);opacity:0;}
}

/* Floating Score Banner */
.float-score{
  position:fixed;
  pointer-events:none;
  font:900 18px monospace;
  color:#fbbf24;
  text-shadow:0 0 10px rgba(0,0,0,0.9);
  z-index:10000;
  animation:floatScore 0.8s ease-out forwards;
}
@keyframes floatScore{
  0%{transform:translate(-50%,0) scale(0.6);opacity:0;}
  20%{transform:translate(-50%,-10px) scale(1.2);opacity:1;}
  100%{transform:translate(-50%,-40px) scale(0.9);opacity:0;}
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
  background:rgba(15,15,35,.95);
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
  background:linear-gradient(135deg,#4ade80,#22c55e);
  border:none;
  border-radius:12px;
  color:#fff;
  font:bold 15px sans-serif;
  cursor:pointer;
  box-shadow:0 6px 20px rgba(74,222,128,.4);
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
    <div class="title">🧩 BLOCK BLAST 3D</div>
    <div class="subtitle">Main Puzzle Balok & Combo Blast</div>
    <div class="brand">⚡ POWERED BY MZKYZAK</div>
  </div>

  <!-- Info Bar -->
  <div class="info-bar">
    <div class="info-card">
      <div class="info-label">Player</div>
      <div class="info-value player-name">${safeName}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Score</div>
      <div class="info-value score-val" id="txt-score">0</div>
    </div>
    <div class="info-card">
      <div class="info-label">Best</div>
      <div class="info-value best-val" id="txt-best">0</div>
    </div>
  </div>

  <!-- Combo Badge Banner -->
  <div class="combo-banner">
    <div class="combo-badge" id="badge-combo">🔥 COMBO x2</div>
  </div>

  <!-- 8x8 Board Container -->
  <div class="board-container">
    <div id="board"></div>
  </div>

  <!-- 3-Piece Dock Container -->
  <div class="dock-container">
    <div class="dock-hint">DRAG BALOK KE PAPAN ATAU TAP BALOK LALU TAP KOTAK</div>
    <div id="piece-dock"></div>
  </div>

  <!-- Control Buttons -->
  <div class="buttons">
    <button class="btn success" id="btn-restart">🔄 RESTART</button>
    <button class="btn secondary" id="btn-sound">🔊 SUARA</button>
    <button class="btn" id="btn-rules">💡 ATURAN</button>
  </div>

  <!-- Game Over Overlay -->
  <div class="overlay" id="overlay-gov">
    <div class="overlay-content">
      <div class="overlay-icon">💥</div>
      <div class="overlay-title">GAME OVER!</div>
      <div class="overlay-msg">Tidak ada ruang tersisa untuk balok!</div>
      <div class="stats-box">
        <div class="st-row"><span>🎯 Total Skor</span> <b id="gov-score">0</b></div>
        <div class="st-row"><span>🏆 Rekor Terbaik</span> <b id="gov-best">0</b></div>
        <div class="st-row"><span>🔥 Max Combo</span> <b id="gov-combo">0</b></div>
      </div>
      <button class="overlay-btn" id="btn-gov-restart">▶ MAIN LAGI</button>
    </div>
  </div>

  <!-- Rules Overlay -->
  <div class="overlay" id="overlay-rules">
    <div class="overlay-content">
      <div class="overlay-icon">💡</div>
      <div class="overlay-title" style="color:#38bdf8;">ATURAN MAIN</div>
      <div class="rules-box">
        <p>1. 🧩 <b>Geser (Drag) Balok:</b> Sentuh balok di bawah, geser ke posisi di papan 8x8.</p>
        <p>2. 👆 <b>Atau Ketuk (Tap):</b> Ketuk balok di bawah, lalu ketuk kotak di papan untuk meletakkannya.</p>
        <p>3. 💥 <b>Ledakan Garis:</b> Isi 1 baris atau kolom penuh untuk ledakan blast!</p>
        <p>4. 🔥 <b>Combo Streak:</b> Ledakkan beruntun untuk melipatgandakan skor (x2, x3, x4)!</p>
        <p>5. 🚫 Game selesai jika tidak ada ruang tersisa untuk balok baru.</p>
      </div>
      <button class="overlay-btn" id="btn-close-rules">SIAP, MAIN!</button>
    </div>
  </div>
</div>

<!-- Floating Drag Ghost -->
<div id="drag-ghost"></div>

<script>
/* =========================================================
   BLOCK BLAST 3D ENGINE & PROFESSIONAL AUDIO SYNTH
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

/* PROFESSIONAL WEB AUDIO API SOUND SYNTHESIZER */
let audioCtx = null;
let soundOn = true;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Auto-unlock audio on any first user touch/click
['click', 'touchstart', 'touchend', 'mousedown', 'pointerdown'].forEach(ev => {
  window.addEventListener(ev, initAudio, { passive: true });
});

function playSound(type, comboLevel) {
  if (!soundOn) return;
  initAudio();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;

    if (type === 'pickup') {
      // Crisp snappy pop when grabbing piece
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.04);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);

    } else if (type === 'place') {
      // Solid resonant wooden/crystal block snap thud
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);

      // Low bass punch
      const sub = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      sub.connect(subGain);
      subGain.connect(audioCtx.destination);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.linearRampToValueAtTime(45, now + 0.07);
      subGain.gain.setValueAtTime(0.25, now);
      subGain.gain.linearRampToValueAtTime(0.01, now + 0.07);
      sub.start(now);
      sub.stop(now + 0.07);

    } else if (type === 'clear') {
      // Dual-harmonic crystal line blast chord (C5 + G5 arpeggio)
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        const start = now + i * 0.05;
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, start + 0.16);
        gain.gain.setValueAtTime(0.22, start);
        gain.gain.linearRampToValueAtTime(0.01, start + 0.16);
        osc.start(start);
        osc.stop(start + 0.16);
      });

    } else if (type === 'combo') {
      // Escalating victory fanfare based on combo level
      const notes = [
        [523.25, 659.25, 783.99],               // Combo 2 (C Major)
        [587.33, 739.99, 880.00, 1046.50],      // Combo 3 (D Major Sparkle)
        [659.25, 830.61, 987.77, 1174.66, 1318.51] // Combo 4+ (Mega Fanfare)
      ];
      const scale = notes[Math.min(notes.length - 1, Math.max(0, (comboLevel || 2) - 2))];

      scale.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        const start = now + idx * 0.06;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.24, start);
        gain.gain.linearRampToValueAtTime(0.01, start + 0.22);
        osc.start(start);
        osc.stop(start + 0.22);
      });

    } else if (type === 'invalid') {
      // Soft error bump
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.06);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);

    } else if (type === 'gameover') {
      // Dramatic descending arcade chime
      [392.00, 349.23, 311.13, 261.63].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sawtooth';
        const start = now + idx * 0.12;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.25, start);
        gain.gain.linearRampToValueAtTime(0.01, start + 0.25);
        osc.start(start);
        osc.stop(start + 0.25);
      });
    }
  } catch(e) {}
}

function toggleSound() {
  soundOn = !soundOn;
  const btn = document.getElementById('btn-sound');
  if (btn) btn.innerHTML = soundOn ? '🔊 SUARA' : '🔇 MUTE';
}

/* GAME PIECES DEFINITIONS */
const SHAPES = [
  // 1x1 Dot
  { matrix: [[1]], color: 'c-yellow' },
  // 1x2 & 2x1 Bars
  { matrix: [[1, 1]], color: 'c-cyan' },
  { matrix: [[1], [1]], color: 'c-cyan' },
  // 1x3 & 3x1 Bars
  { matrix: [[1, 1, 1]], color: 'c-blue' },
  { matrix: [[1], [1], [1]], color: 'c-blue' },
  // 1x4 & 4x1 Bars
  { matrix: [[1, 1, 1, 1]], color: 'c-purple' },
  { matrix: [[1], [1], [1], [1]], color: 'c-purple' },
  // 2x2 Square
  { matrix: [[1, 1], [1, 1]], color: 'c-red' },
  // 3x3 Square
  { matrix: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], color: 'c-orange' },
  // L Shapes
  { matrix: [[1, 0], [1, 0], [1, 1]], color: 'c-green' },
  { matrix: [[0, 1], [0, 1], [1, 1]], color: 'c-green' },
  { matrix: [[1, 1, 1], [1, 0, 0]], color: 'c-green' },
  { matrix: [[1, 1, 1], [0, 0, 1]], color: 'c-green' },
  // T Shapes
  { matrix: [[1, 1, 1], [0, 1, 0]], color: 'c-pink' },
  { matrix: [[0, 1, 0], [1, 1, 1]], color: 'c-pink' }
];

/* GAME STATE */
let grid = Array(8).fill(null).map(() => Array(8).fill(null));
let score = 0;
let bestScore = parseInt(safeGet('blockblast_best', '0'), 10);
let comboCount = 0;
let maxComboCount = 0;
let dockPieces = [null, null, null];
let selectedDockIndex = null;
let activeDragIndex = null;

// DOM references
const boardEl = document.getElementById('board');
const dockEl = document.getElementById('piece-dock');
const txtScore = document.getElementById('txt-score');
const txtBest = document.getElementById('txt-best');
const badgeCombo = document.getElementById('badge-combo');
const overlayGov = document.getElementById('overlay-gov');
const overlayRules = document.getElementById('overlay-rules');
const dragGhost = document.getElementById('drag-ghost');

/* INITIALIZE BOARD UI */
function initBoardUI() {
  boardEl.innerHTML = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;
      cell.addEventListener('click', () => onCellTap(r, c));
      boardEl.appendChild(cell);
    }
  }
}

function updateBoardUI() {
  const cells = boardEl.children;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const idx = r * 8 + c;
      const cell = cells[idx];
      const val = grid[r][c];
      cell.className = 'cell' + (val ? ' filled ' + val : '');
    }
  }
}

/* PIECE DOCK MANAGEMENT */
function spawnDockPieces() {
  for (let i = 0; i < 3; i++) {
    const randomShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    dockPieces[i] = JSON.parse(JSON.stringify(randomShape));
  }
  renderDock();
}

function renderDock() {
  dockEl.innerHTML = '';
  dockPieces.forEach((piece, index) => {
    const slot = document.createElement('div');
    slot.className = 'piece-slot' + (selectedDockIndex === index ? ' selected' : '');
    if (!piece) {
      slot.classList.add('disabled');
      dockEl.appendChild(slot);
      return;
    }

    const gridDiv = document.createElement('div');
    gridDiv.className = 'piece-grid';
    const rows = piece.matrix.length;
    const cols = piece.matrix[0].length;
    gridDiv.style.gridTemplateRows = "repeat(" + rows + ", 1fr)";
    gridDiv.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const pCell = document.createElement('div');
        if (piece.matrix[r][c]) {
          pCell.className = 'p-cell ' + piece.color;
        } else {
          pCell.className = 'p-cell empty';
        }
        gridDiv.appendChild(pCell);
      }
    }

    slot.appendChild(gridDiv);

    // Event Listeners for Touch and Mouse Drag
    slot.addEventListener('touchstart', (e) => startDrag(e, index), { passive: false });
    slot.addEventListener('mousedown', (e) => startDrag(e, index));
    slot.addEventListener('click', (e) => {
      e.stopPropagation();
      selectDockPiece(index);
    });

    dockEl.appendChild(slot);
  });
}

function selectDockPiece(index) {
  if (!dockPieces[index]) return;
  initAudio();
  if (selectedDockIndex === index) {
    selectedDockIndex = null;
  } else {
    selectedDockIndex = index;
    playSound('pickup');
  }
  renderDock();
}

/* LIVE DRAG AND DROP ENGINE */
function startDrag(e, index) {
  if (!dockPieces[index]) return;
  if (e.cancelable) e.preventDefault();
  initAudio();
  playSound('pickup');

  activeDragIndex = index;
  selectedDockIndex = index;
  renderDock();

  const piece = dockPieces[index];
  createGhost(piece);

  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  moveGhost(clientX, clientY);
  updateGhostPlacement(clientX, clientY);

  const onMove = (mv) => {
    if (mv.cancelable) mv.preventDefault();
    const cx = mv.touches ? mv.touches[0].clientX : mv.clientX;
    const cy = mv.touches ? mv.touches[0].clientY : mv.clientY;
    moveGhost(cx, cy);
    updateGhostPlacement(cx, cy);
  };

  const onEnd = (ev) => {
    window.removeEventListener('touchmove', onMove);
    window.removeEventListener('touchend', onEnd);
    window.removeEventListener('touchcancel', onEnd);
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onEnd);

    const endX = ev.changedTouches ? ev.changedTouches[0].clientX : ev.clientX;
    const endY = ev.changedTouches ? ev.changedTouches[0].clientY : ev.clientY;

    const targetPos = getBoardCellFromPos(endX, endY);
    clearGhostPlacement();
    hideGhost();

    if (targetPos) {
      placePiece(targetPos.r, targetPos.c, activeDragIndex);
    } else {
      playSound('invalid');
    }
    activeDragIndex = null;
  };

  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onEnd);
  window.addEventListener('touchcancel', onEnd);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
}

function createGhost(piece) {
  dragGhost.innerHTML = '';
  const gridDiv = document.createElement('div');
  gridDiv.className = 'piece-grid';
  const rows = piece.matrix.length;
  const cols = piece.matrix[0].length;
  gridDiv.style.gridTemplateRows = "repeat(" + rows + ", 1fr)";
  gridDiv.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const pCell = document.createElement('div');
      if (piece.matrix[r][c]) {
        pCell.className = 'p-cell ' + piece.color;
        pCell.style.width = '28px';
        pCell.style.height = '28px';
      } else {
        pCell.className = 'p-cell empty';
        pCell.style.width = '28px';
        pCell.style.height = '28px';
      }
      gridDiv.appendChild(pCell);
    }
  }

  dragGhost.appendChild(gridDiv);
  dragGhost.style.display = 'block';
}

function moveGhost(x, y) {
  // Center ghost slightly above user finger for visibility
  dragGhost.style.left = x + 'px';
  dragGhost.style.top = (y - 55) + 'px';
}

function hideGhost() {
  dragGhost.style.display = 'none';
}

function getBoardCellFromPos(x, y) {
  if (activeDragIndex === null || !dockPieces[activeDragIndex]) return null;
  const piece = dockPieces[activeDragIndex];
  const rows = piece.matrix.length;
  const cols = piece.matrix[0].length;

  const touchY = y - 55;
  const rect = boardEl.getBoundingClientRect();
  if (x < rect.left - 20 || x > rect.right + 20 || touchY < rect.top - 20 || touchY > rect.bottom + 20) {
    return null;
  }

  const cellWidth = rect.width / 8;
  const cellHeight = rect.height / 8;

  // Center piece alignment on cursor
  const startC = Math.round((x - rect.left) / cellWidth - cols / 2);
  const startR = Math.round((touchY - rect.top) / cellHeight - rows / 2);

  if (canPlacePiece(startR, startC, piece.matrix)) {
    return { r: startR, c: startC };
  }
  return null;
}

function updateGhostPlacement(x, y) {
  clearGhostPlacement();
  if (activeDragIndex === null || !dockPieces[activeDragIndex]) return;
  const pos = getBoardCellFromPos(x, y);
  if (!pos) return;

  const piece = dockPieces[activeDragIndex];
  const cells = boardEl.children;
  const rows = piece.matrix.length;
  const cols = piece.matrix[0].length;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (piece.matrix[r][c]) {
        const br = pos.r + r;
        const bc = pos.c + c;
        if (br >= 0 && br < 8 && bc >= 0 && bc < 8) {
          const idx = br * 8 + bc;
          cells[idx].classList.add('ghost');
        }
      }
    }
  }
}

function clearGhostPlacement() {
  const cells = boardEl.children;
  for (let i = 0; i < cells.length; i++) {
    cells[i].classList.remove('ghost');
  }
}

/* TAP TO PLACE LOGIC */
function onCellTap(r, c) {
  if (selectedDockIndex !== null && dockPieces[selectedDockIndex]) {
    const piece = dockPieces[selectedDockIndex];
    const rows = piece.matrix.length;
    const cols = piece.matrix[0].length;

    // Try centered tap first, fallback to top-left
    let startR = Math.round(r - rows / 2);
    let startC = Math.round(c - cols / 2);

    if (!canPlacePiece(startR, startC, piece.matrix)) {
      startR = r;
      startC = c;
    }

    if (canPlacePiece(startR, startC, piece.matrix)) {
      placePiece(startR, startC, selectedDockIndex);
    } else {
      playSound('invalid');
    }
  }
}

function canPlacePiece(startR, startC, matrix) {
  if (startR < 0 || startC < 0) return false;
  const rows = matrix.length;
  const cols = matrix[0].length;
  if (startR + rows > 8 || startC + cols > 8) return false;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (matrix[r][c] && grid[startR + r][startC + c] !== null) {
        return false;
      }
    }
  }
  return true;
}

function placePiece(startR, startC, dockIdx) {
  const piece = dockPieces[dockIdx];
  if (!piece) return;

  if (!canPlacePiece(startR, startC, piece.matrix)) {
    playSound('invalid');
    return;
  }

  const rows = piece.matrix.length;
  const cols = piece.matrix[0].length;
  let placedCount = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (piece.matrix[r][c]) {
        grid[startR + r][startC + c] = piece.color;
        placedCount++;
      }
    }
  }

  score += placedCount * 10;
  updateBoardUI();
  playSound('place');

  dockPieces[dockIdx] = null;
  selectedDockIndex = null;
  renderDock();

  // Check line clears
  checkLineClears();

  // Check if dock empty -> spawn new
  if (dockPieces.every(p => p === null)) {
    spawnDockPieces();
  }

  // Check Game Over
  checkGameOver();

  updateScoresUI();
}

/* LINE CLEAR & COMBO SYSTEM */
function checkLineClears() {
  let fullRows = [];
  let fullCols = [];

  for (let r = 0; r < 8; r++) {
    if (grid[r].every(val => val !== null)) {
      fullRows.push(r);
    }
  }

  for (let c = 0; c < 8; c++) {
    let colFull = true;
    for (let r = 0; r < 8; r++) {
      if (grid[r][c] === null) {
        colFull = false;
        break;
      }
    }
    if (colFull) fullCols.push(c);
  }

  const totalLines = fullRows.length + fullCols.length;

  if (totalLines > 0) {
    comboCount++;
    if (comboCount > maxComboCount) maxComboCount = comboCount;

    const linePoints = totalLines * 100 * comboCount;
    score += linePoints;

    // Trigger clear animation & particles
    const cells = boardEl.children;
    fullRows.forEach(r => {
      for (let c = 0; c < 8; c++) {
        const cell = cells[r * 8 + c];
        cell.classList.add('clearing');
        spawnParticles(cell);
      }
    });

    fullCols.forEach(c => {
      for (let r = 0; r < 8; r++) {
        const cell = cells[r * 8 + c];
        cell.classList.add('clearing');
        spawnParticles(cell);
      }
    });

    if (comboCount > 1) {
      playSound('combo', comboCount);
      badgeCombo.textContent = "🔥 COMBO x" + comboCount + " (+" + linePoints + ")";
      badgeCombo.style.display = 'inline-block';
    } else {
      playSound('clear');
    }

    setTimeout(() => {
      fullRows.forEach(r => {
        for (let c = 0; c < 8; c++) grid[r][c] = null;
      });
      fullCols.forEach(c => {
        for (let r = 0; r < 8; r++) grid[r][c] = null;
      });
      updateBoardUI();
    }, 300);
  } else {
    comboCount = 0;
    badgeCombo.style.display = 'none';
  }
}

function spawnParticles(el) {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 4; i++) {
    const pt = document.createElement('div');
    pt.className = 'fx-particle';
    pt.style.left = cx + 'px';
    pt.style.top = cy + 'px';
    pt.style.width = (4 + Math.random() * 6) + 'px';
    pt.style.height = pt.style.width;
    pt.style.background = ['#38bdf8', '#fbbf24', '#f87171', '#4ade80'][Math.floor(Math.random() * 4)];
    pt.style.setProperty('--vx', (Math.random() - 0.5) * 60 + 'px');
    pt.style.setProperty('--vy', (Math.random() - 0.5) * 60 + 'px');
    document.body.appendChild(pt);
    setTimeout(() => pt.remove(), 600);
  }
}

/* GAME OVER CHECK */
function checkGameOver() {
  const activePieces = dockPieces.filter(p => p !== null);
  if (activePieces.length === 0) return;

  for (let piece of activePieces) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (canPlacePiece(r, c, piece.matrix)) {
          return;
        }
      }
    }
  }

  playSound('gameover');
  document.getElementById('gov-score').textContent = score;
  document.getElementById('gov-best').textContent = bestScore;
  document.getElementById('gov-combo').textContent = maxComboCount + 'x';
  overlayGov.classList.add('show');
}

function updateScoresUI() {
  txtScore.textContent = score;
  if (score > bestScore) {
    bestScore = score;
    safeSet('blockblast_best', bestScore);
  }
  txtBest.textContent = bestScore;
}

function restartGame() {
  grid = Array(8).fill(null).map(() => Array(8).fill(null));
  score = 0;
  comboCount = 0;
  maxComboCount = 0;
  selectedDockIndex = null;
  activeDragIndex = null;
  badgeCombo.style.display = 'none';
  overlayGov.classList.remove('show');
  overlayRules.classList.remove('show');
  initBoardUI();
  updateBoardUI();
  spawnDockPieces();
  updateScoresUI();
  playSound('pickup');
}

function openRules() {
  overlayRules.classList.add('show');
}

function closeRules() {
  overlayRules.classList.remove('show');
}

// BIND CONTROL BUTTON EVENT LISTENERS
document.getElementById('btn-restart').addEventListener('click', restartGame);
document.getElementById('btn-sound').addEventListener('click', toggleSound);
document.getElementById('btn-rules').addEventListener('click', openRules);
document.getElementById('btn-close-rules').addEventListener('click', closeRules);
document.getElementById('btn-gov-restart').addEventListener('click', restartGame);

// Global Window Attachments
window.restartGame = restartGame;
window.toggleSound = toggleSound;
window.openRules = openRules;
window.closeRules = closeRules;

// Initialize on Load
initBoardUI();
spawnDockPieces();
updateScoresUI();
</script>
</body>
</html>`;
}

async function handler(m, extra) {
  try {
    const sock = extra.sock || extra.conn;
    const chatJid = m.key?.remoteJid || m.chat;
    const playerName = m.pushName || "Player";

    if (m.react) await m.react("🧩");

    const gameHTML = generateBlockBlastHTML(playerName);

    const rich = new AIRich(sock);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `🧩 *BLOCK BLAST — 8x8 PUZZLE ACTION*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 Player: *${playerName}*\n` +
        `🎮 Mode: *Block Blast 3D Real (Live Drag & Audio)*\n\n` +
        `💡 *Cara Main:*\n` +
        `• Geser (Drag) balok ke papan 8x8 secara live!\n` +
        `• Atau ketuk balok lalu ketuk kotak di papan\n` +
        `• Isi baris/kolom penuh untuk ledakan Combo!\n` +
        `• Dapatkan skor tertinggi & pecahkan rekor!\n\n` +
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
    te(error, { m, sock: extra.sock || extra.conn }, "[BLOCK BLAST]");
  }
}

export default {
  config,
  handler,
  command: ["blockblast", "blast", "block", "blockgame", "puzzle"],
  alias: ["blast", "block", "blockgame", "puzzle"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
