/**
 * plugins/game/tekateki2.js — MZKYZAK BOT
 * =========================================================
 * GAME CARI KATA & TEKA-TEKI ULTRA PRO (AIRich HTML5)
 * ---------------------------------------------------------
 * - Menu Utama (Home Screen) Interaktif:
 *   [▶ MAIN SEKARANG], [🗺️ PILIH LEVEL (1-30)], [⚙️ PENGATURAN], [📖 PANDUAN LENGKAP]
 * - 30 Level Berjenjang untuk Cari Kata & Teka-Teki Asli (`src/data/tekateki.json`)
 * - Sistem Cari Kata Berdekatan (Adjacent Only: 8 Arah)
 * - Animasi Error Getar Merah Keren + Glow Hijau Sukses
 * - Pengaturan SFX Audio (On/Off), Haptic, & Reset Data
 * - Panduan Lengkap Tata Cara Bermain & Sistem Skor
 * =========================================================
 */

'use strict';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Muat data resmi dari tekateki.json (30+ soal)
let tekatekiData = [];
try {
  const jsonPath = path.resolve(__dirname, '../../src/data/tekateki.json');
  if (fs.existsSync(jsonPath)) {
    const raw = fs.readFileSync(jsonPath, 'utf8');
    tekatekiData = JSON.parse(raw);
  }
} catch (e) {
  tekatekiData = [];
}

if (!tekatekiData || tekatekiData.length < 30) {
  const fallbacks = [
    { soal: "Hewan apa yang perut, kepala, mata, bahkan kakinya di kepala?", jawaban: "Kutu" },
    { soal: "Bis apa yang bisa dimakan?", jawaban: "Biskuit" },
    { soal: "Bisa di pegang gak bisa diliat?", jawaban: "Kuping" },
    { soal: "Binatang apa yang gak pernah rugi?", jawaban: "Laba-laba" },
    { soal: "Gajah apa yang belalainya pendek?", jawaban: "Gajah pesek" },
    { soal: "Nyarinya susah, setelah dapet dibuang, apaan?", jawaban: "Upil" },
    { soal: "Ban apa yang enak dimakan?", jawaban: "Bandeng" },
    { soal: "Buah apa yang selalu membuat kita waspada?", jawaban: "Buahaya" },
    { soal: "Dari atas sampai bawah rasanya sama?", jawaban: "Toge" },
    { soal: "Sebutkan 4 nama buah dalam satu detik?", jawaban: "Rujak" }
  ];
  while (tekatekiData.length < 30) {
    tekatekiData.push(fallbacks[tekatekiData.length % fallbacks.length]);
  }
}

const pluginConfig = {
  name: 'tekateki2',
  alias: ['carikata', 'kataacak2', 'wordsearch', 'tebakata2'],
  category: 'game',
  description: 'Main game Cari Kata Bersebelahan & Teka-Teki Pro 30 Level dengan Menu Utama, Setting & Panduan',
  usage: '.carikata atau .tekateki2',
  example: '.carikata',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function generateGameHTML(playerName, questions) {
  // Ambil 30 soal untuk 30 level
  const safeData = JSON.stringify(questions.slice(0, 30)).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>MZKYZAK CARI KATA & TEKA-TEKI ULTRA PRO</title>
<style>
:root{
  --bg-dark:#060711;
  --panel-bg:linear-gradient(160deg,#161933 0%,#0d0f20 100%);
  --border-line:rgba(255,255,255,0.08);
  --accent-cyan:#00f2fe;
  --accent-blue:#4facfe;
  --accent-pink:#ff007f;
  --accent-green:#00f59b;
  --accent-gold:#ffb703;
  --accent-red:#ff3366;
  --text-main:#ffffff;
  --text-sub:#8e9aaf;
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
html,body{
  min-height:100%;
  background:radial-gradient(ellipse at top,#191e3b 0%,#060711 100%);
  color:var(--text-main);
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
  overflow-x:hidden;
  overflow-y:auto;
  touch-action:manipulation;
}
body{
  padding:12px 10px 40px;
  display:flex;
  flex-direction:column;
  align-items:center;
}
.app{
  width:100%;
  max-width:440px;
  display:flex;
  flex-direction:column;
  gap:12px;
  margin:0 auto;
}

/* TOP NAVBAR */
.header{
  background:var(--panel-bg);
  border:1px solid var(--border-line);
  padding:12px 16px;
  border-radius:20px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  box-shadow:0 10px 30px rgba(0,0,0,0.6);
}
.brand{display:flex;align-items:center;gap:12px}
.brand-icon{
  width:44px;height:44px;border-radius:14px;
  background:linear-gradient(135deg,var(--accent-blue),var(--accent-cyan));
  display:grid;place-items:center;font-size:22px;
  box-shadow:0 0 18px rgba(0,242,254,0.45);
}
.title{font-size:16px;font-weight:900;letter-spacing:0.5px}
.subtitle{font-size:10px;color:var(--text-sub);margin-top:2px}
.header-actions{display:flex;gap:8px}
.icon-btn{
  width:36px;height:36px;border-radius:10px;
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.12);
  color:#fff;display:grid;place-items:center;
  font-size:16px;cursor:pointer;transition:transform 0.15s;
}
.icon-btn:active{transform:scale(0.9)}

/* MAIN CARD CONTAINER */
.card{
  background:var(--panel-bg);
  border:1px solid var(--border-line);
  border-radius:22px;
  padding:16px;
  box-shadow:0 10px 30px rgba(0,0,0,0.6);
  position:relative;
  min-height:480px;
}

/* ========================================= */
/* SCREEN 1: HOME MENU SCREEN                */
/* ========================================= */
#screen-menu{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:16px;
  padding:20px 10px;
  text-align:center;
}
.hero-badge{
  width:72px;height:72px;border-radius:22px;
  background:linear-gradient(135deg,var(--accent-blue),var(--accent-cyan));
  display:grid;place-items:center;font-size:36px;
  box-shadow:0 0 25px rgba(0,242,254,0.6);
  margin-bottom:6px;
}
.hero-title{font-size:22px;font-weight:900;letter-spacing:1px}
.hero-desc{font-size:12px;color:var(--text-sub);max-width:280px;line-height:1.5}

.menu-buttons{
  width:100%;
  display:flex;
  flex-direction:column;
  gap:10px;
  margin-top:10px;
}
.btn-menu{
  width:100%;
  padding:14px;
  border-radius:16px;
  border:none;
  font-size:14px;
  font-weight:900;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  transition:all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:0 6px 16px rgba(0,0,0,0.4);
}
.btn-menu:active{transform:scale(0.97)}
.btn-menu-primary{
  background:linear-gradient(135deg,var(--accent-blue),var(--accent-cyan));
  color:#000;
  box-shadow:0 0 20px rgba(0,242,254,0.4);
}
.btn-menu-secondary{
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.12);
  color:#fff;
}

/* ========================================= */
/* SCREEN 2: LEVEL SELECTOR (1 - 30)         */
/* ========================================= */
#screen-levels{display:none;flex-direction:column;gap:12px}
.screen-title{
  font-size:15px;font-weight:900;display:flex;
  justify-content:space-between;align-items:center;
}
.level-list-scroll{
  display:flex;
  flex-direction:column;
  gap:10px;
  max-height:420px;
  overflow-y:auto;
  -webkit-overflow-scrolling:touch;
  padding:4px 6px 12px 2px;
  touch-action:pan-y;
}
/* CUSTOM SCROLLBAR KEREN */
.level-list-scroll::-webkit-scrollbar,
.guide-content::-webkit-scrollbar{
  width:6px;
}
.level-list-scroll::-webkit-scrollbar-track,
.guide-content::-webkit-scrollbar-track{
  background:rgba(0,0,0,0.3);
  border-radius:10px;
}
.level-list-scroll::-webkit-scrollbar-thumb,
.guide-content::-webkit-scrollbar-thumb{
  background:linear-gradient(180deg,var(--accent-blue),var(--accent-cyan));
  border-radius:10px;
}

.level-card{
  background:rgba(255,255,255,0.04);
  border:1px solid rgba(255,255,255,0.08);
  border-radius:16px;
  padding:12px 14px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  cursor:pointer;
  transition:all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:0 4px 10px rgba(0,0,0,0.3);
}
.level-card:active{transform:scale(0.98)}
.level-card.active{
  background:linear-gradient(135deg,rgba(0,242,254,0.15),rgba(79,172,254,0.1));
  border-color:var(--accent-cyan);
  box-shadow:0 0 16px rgba(0,242,254,0.35);
}
.level-card-left{display:flex;align-items:center;gap:12px}
.level-num-badge{
  width:38px;height:38px;border-radius:12px;
  background:linear-gradient(135deg,#232948,#14172a);
  border:1px solid rgba(255,255,255,0.12);
  display:grid;place-items:center;font-size:14px;font-weight:900;
  color:#fff;
}
.level-card.active .level-num-badge{
  background:linear-gradient(135deg,var(--accent-blue),var(--accent-cyan));
  color:#000;
  border-color:transparent;
  box-shadow:0 0 12px rgba(0,242,254,0.6);
}
.level-card-info h4{font-size:13px;font-weight:900;color:#fff}
.level-card-info p{font-size:10px;color:var(--text-sub);margin-top:2px}
.level-play-icon{
  width:32px;height:32px;border-radius:10px;
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.1);
  display:grid;place-items:center;font-size:12px;color:var(--accent-cyan);
}
.level-card.active .level-play-icon{
  background:var(--accent-cyan);color:#000;font-weight:900;
}

/* ========================================= */
/* SCREEN 3: GAMEPLAY SCREEN                 */
/* ========================================= */
#screen-game{display:none;flex-direction:column;gap:12px}

.mode-switch{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8px;
  background:rgba(0,0,0,0.4);
  padding:5px;
  border-radius:14px;
  border:1px solid var(--border-line);
}
.mode-btn{
  padding:10px;
  border-radius:10px;
  border:none;
  background:transparent;
  color:var(--text-sub);
  font-size:11px;
  font-weight:800;
  cursor:pointer;
  transition:all 0.2s;
}
.mode-btn.active{
  background:linear-gradient(135deg,#242b4d,#171c35);
  color:var(--text-main);
  border:1px solid rgba(255,255,255,0.15);
  box-shadow:0 4px 10px rgba(0,0,0,0.4);
}

.top-bar{
  display:flex;
  justify-content:space-between;
  align-items:center;
  font-size:12px;
}
.timer{color:var(--accent-gold);font-weight:800}
.score{color:var(--accent-green);font-weight:800}

/* CARI KATA */
#view-wordsearch{display:flex;flex-direction:column;gap:10px}
.word-preview-box{
  background:rgba(0,0,0,0.4);
  border:1px solid rgba(255,255,255,0.1);
  border-radius:14px;
  padding:10px 14px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  min-height:46px;
}
.preview-text{
  font-size:17px;font-weight:900;letter-spacing:2px;
  color:var(--accent-cyan);
}
.preview-actions{display:flex;gap:6px}
.btn-mini{
  padding:6px 10px;border-radius:8px;border:none;
  font-size:10px;font-weight:800;cursor:pointer;
}
.btn-mini-clear{background:rgba(255,51,102,0.2);color:var(--accent-red);border:1px solid rgba(255,51,102,0.4)}
.btn-mini-check{background:linear-gradient(135deg,var(--accent-blue),var(--accent-cyan));color:#000}

.ws-grid{
  display:grid;
  grid-template-columns:repeat(8,1fr);
  grid-template-rows:repeat(8,1fr);
  width:100%;aspect-ratio:1;gap:5px;
  background:#070810;padding:8px;
  border-radius:16px;border:1px solid var(--border-line);
}
.ws-cell{
  display:grid;place-items:center;
  background:linear-gradient(145deg,#1f253e,#131626);
  border-radius:10px;font-weight:900;
  font-size:clamp(14px,3.8vw,18px);color:#e2e8f0;
  cursor:pointer;transition:all 0.15s;
  box-shadow:0 3px 6px rgba(0,0,0,0.4);
}
.ws-cell.selected{
  background:linear-gradient(135deg,var(--accent-blue),var(--accent-cyan)) !important;
  color:#000 !important;
  box-shadow:0 0 14px rgba(0,242,254,0.9);
  transform:scale(0.94);
}
.ws-cell.selectable{
  border:1px dashed rgba(0,242,254,0.6);
  box-shadow:0 0 8px rgba(0,242,254,0.3);
}
.ws-cell.found{
  background:linear-gradient(135deg,#059669,#10b981) !important;
  color:#fff !important;
}

@keyframes errorShake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-6px) rotate(-2deg); }
  40%, 80% { transform: translateX(6px) rotate(2deg); }
}
.ws-cell.error-shake{
  background:linear-gradient(135deg,#e11d48,#ff3366) !important;
  color:#fff !important;
  box-shadow:0 0 16px rgba(255,51,102,0.9) !important;
  animation:errorShake 0.45s ease-in-out;
}

.ws-target-list{
  display:flex;flex-wrap:wrap;gap:6px;justify-content:center;
}
.ws-tag{
  padding:5px 10px;border-radius:16px;
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.1);
  font-size:10px;font-weight:800;color:var(--text-sub);
}
.ws-tag.found{
  background:rgba(16,185,129,0.2);
  border-color:rgba(16,185,129,0.6);
  color:var(--accent-green);
  text-decoration:line-through;
}

/* TEKA-TEKI */
#view-scramble{display:none;flex-direction:column;gap:12px}
.clue-box{
  background:rgba(255,255,255,0.04);
  border:1px dashed rgba(255,255,255,0.18);
  border-radius:14px;padding:12px;text-align:center;
}
.clue-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
.clue-label{font-size:9px;color:var(--accent-gold);font-weight:800;letter-spacing:1px}
.sc-lvl-badge{
  font-size:9px;background:rgba(255,183,3,0.15);
  border:1px solid rgba(255,183,3,0.4);
  padding:2px 6px;border-radius:6px;color:var(--accent-gold);font-weight:800;
}
.clue-text{font-size:13px;font-weight:700;line-height:1.4;color:#f1f5f9}

.answer-slots{
  display:flex;justify-content:center;gap:6px;min-height:48px;flex-wrap:wrap;
}
.slot{
  width:42px;height:46px;
  border-bottom:3px solid var(--accent-cyan);
  background:rgba(0,0,0,0.3);border-radius:8px 8px 4px 4px;
  display:grid;place-items:center;font-size:20px;font-weight:900;
  color:var(--accent-cyan);cursor:pointer;
}
.slot.slot-error{
  border-bottom-color:var(--accent-red) !important;
  color:var(--accent-red) !important;
  animation:errorShake 0.45s ease-in-out;
}

.letter-pool{
  display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:8px;
}
.pool-tile{
  width:44px;height:46px;
  background:linear-gradient(145deg,#2e3556,#1d2238);
  border:1px solid rgba(255,255,255,0.15);
  border-radius:10px;display:grid;place-items:center;
  font-size:19px;font-weight:900;color:#fff;
  box-shadow:0 4px 8px rgba(0,0,0,0.5);cursor:pointer;
}
.pool-tile.used{opacity:0.2;pointer-events:none;transform:scale(0.85)}

/* ========================================= */
/* SCREEN 4: PANDUAN LENGKAP                 */
/* ========================================= */
#screen-guide{display:none;flex-direction:column;gap:12px}
.guide-content{
  display:flex;flex-direction:column;gap:10px;
  max-height:380px;overflow-y:auto;padding-right:4px;
}
.guide-box{
  background:rgba(255,255,255,0.04);
  border:1px solid rgba(255,255,255,0.08);
  border-radius:14px;padding:12px;
}
.guide-box h4{font-size:12px;color:var(--accent-cyan);margin-bottom:4px;display:flex;align-items:center;gap:6px}
.guide-box p{font-size:11px;color:var(--text-sub);line-height:1.45}

/* ========================================= */
/* SCREEN 5: PENGATURAN (SETTINGS)           */
/* ========================================= */
#screen-settings{display:none;flex-direction:column;gap:14px}
.setting-row{
  display:flex;justify-content:space-between;align-items:center;
  background:rgba(255,255,255,0.04);
  border:1px solid rgba(255,255,255,0.08);
  padding:12px 14px;border-radius:14px;
}
.setting-info h4{font-size:12px;color:#fff}
.setting-info p{font-size:10px;color:var(--text-sub);margin-top:2px}
.toggle{
  width:44px;height:24px;border-radius:99px;
  background:rgba(255,255,255,0.15);
  position:relative;cursor:pointer;transition:background 0.2s;
}
.toggle.active{background:var(--accent-cyan)}
.toggle-circle{
  width:18px;height:18px;border-radius:50%;
  background:#fff;position:absolute;top:3px;left:3px;
  transition:transform 0.2s;
}
.toggle.active .toggle-circle{transform:translateX(20px)}

/* GLOBAL BUTTONS */
.action-row{
  display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;
}
.btn{
  padding:12px;border-radius:12px;border:1px solid transparent;
  font-size:11px;font-weight:800;cursor:pointer;
  display:flex;align-items:center;justify-content:center;gap:6px;
}
.btn:active{transform:scale(0.96)}
.btn-primary{background:linear-gradient(135deg,var(--accent-blue),var(--accent-cyan));color:#000}
.btn-secondary{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);color:#fff}

.msg-banner{
  text-align:center;font-size:11px;font-weight:800;
  min-height:16px;color:var(--accent-cyan);
}
</style>
</head>
<body>
<div class="app">
  <!-- TOP BAR -->
  <div class="header">
    <div class="brand">
      <div class="brand-icon">🧩</div>
      <div>
        <div class="title">TEKA-TEKI & CARI KATA</div>
        <div class="subtitle">Halo, ` + (playerName || 'Player') + ` • 30 Level</div>
      </div>
    </div>
    <div class="header-actions">
      <div class="icon-btn" id="nav-btn-home" title="Menu Utama">🏠</div>
      <div class="icon-btn" id="nav-btn-guide" title="Panduan">📖</div>
      <div class="icon-btn" id="nav-btn-settings" title="Pengaturan">⚙️</div>
    </div>
  </div>

  <div class="card">
    <!-- SCREEN 1: HOME MENU -->
    <div id="screen-menu">
      <div class="hero-badge">🎮</div>
      <div class="hero-title">ASAH OTAK PRO</div>
      <div class="hero-desc">Pilih kata bersebelahan & pecahkan teka-teki asli nusantara dalam 30 level menantang!</div>
      
      <div class="menu-buttons">
        <button class="btn-menu btn-menu-primary" id="menu-btn-play">▶ MAIN SEKARANG</button>
        <button class="btn-menu btn-menu-secondary" id="menu-btn-levels">🗺️ PILIH LEVEL (1 - 30)</button>
        <button class="btn-menu btn-menu-secondary" id="menu-btn-guide">📖 PANDUAN BERMAIN</button>
        <button class="btn-menu btn-menu-secondary" id="menu-btn-settings">⚙️ PENGATURAN</button>
      </div>
    </div>

    <!-- SCREEN 2: LEVEL SELECTOR -->
    <div id="screen-levels">
      <div class="screen-title">
        <span>🗺️ PILIH LEVEL (SCROLL KE BAWAH)</span>
        <button class="btn-mini btn-mini-clear" id="levels-btn-back">Kembali</button>
      </div>
      <div class="level-list-scroll" id="level-list-container"></div>
    </div>

    <!-- SCREEN 3: GAMEPLAY -->
    <div id="screen-game">
      <div class="mode-switch">
        <button class="mode-btn active" id="btn-mode-ws">🔍 CARI KATA (DEKAT)</button>
        <button class="mode-btn" id="btn-mode-sc">🧩 TEKA-TEKI SOAL</button>
      </div>

      <div class="top-bar">
        <div class="timer">⏱️ <span id="time-val">00:00</span></div>
        <div class="msg-banner" id="msg-box">Level 1 dimulai!</div>
        <div class="score">⭐ <span id="score-val">0</span></div>
      </div>

      <!-- VIEW 1: CARI KATA -->
      <div id="view-wordsearch">
        <div class="word-preview-box">
          <div>
            <span style="font-size:9px;color:var(--text-sub);display:block;margin-bottom:2px">KATA BERSEBELAHAN:</span>
            <div class="preview-text" id="ws-preview">- - -</div>
          </div>
          <div class="preview-actions">
            <button class="btn-mini btn-mini-clear" id="ws-btn-clear">Batal</button>
            <button class="btn-mini btn-mini-check" id="ws-btn-check">Cek ✓</button>
          </div>
        </div>

        <div class="ws-grid" id="ws-grid"></div>
        <div class="ws-target-list" id="ws-targets"></div>

        <div class="action-row">
          <button class="btn btn-secondary" id="ws-btn-prev">⬅ Level Lalu</button>
          <button class="btn btn-primary" id="ws-btn-next">Level Berikut ➔</button>
        </div>
      </div>

      <!-- VIEW 2: TEKA-TEKI -->
      <div id="view-scramble">
        <div class="clue-box">
          <div class="clue-header">
            <div class="clue-label">SOAL TEKA-TEKI ASLI</div>
            <div class="sc-lvl-badge" id="sc-lvl-indicator">SOAL 1 / 30</div>
          </div>
          <div class="clue-text" id="sc-clue">Memuat teka-teki...</div>
        </div>
        <div class="answer-slots" id="sc-slots"></div>
        <div class="letter-pool" id="sc-pool"></div>
        <div class="action-row">
          <button class="btn btn-secondary" id="sc-btn-reset">↺ Hapus</button>
          <button class="btn btn-primary" id="sc-btn-hint">💡 Buka 1 Huruf</button>
        </div>
        <div class="action-row" style="margin-top:4px">
          <button class="btn btn-secondary" id="sc-btn-prev">⬅ Soal Lalu</button>
          <button class="btn btn-primary" id="sc-btn-next">Soal Berikut ➔</button>
        </div>
      </div>
    </div>

    <!-- SCREEN 4: PANDUAN LENGKAP -->
    <div id="screen-guide">
      <div class="screen-title">
        <span>📖 PANDUAN LENGKAP GAME</span>
        <button class="btn-mini btn-mini-clear" id="guide-btn-back">Kembali</button>
      </div>
      <div class="guide-content">
        <div class="guide-box">
          <h4>🔍 Cara Main: Cari Kata (Adjacent System)</h4>
          <p>Klik huruf pertama kata yang kamu temukan, lalu klik huruf berikutnya yang <b>bersebelahan langsung</b> (horizontal, vertikal, atau diagonal). Huruf yang sah akan menyala bergaris putus-putus. Jika kamu mengklik huruf yang melompat, sistem akan menolak dengan getaran merah.</p>
        </div>
        <div class="guide-box">
          <h4>🧩 Cara Main: Teka-Teki Asli</h4>
          <p>Baca petunjuk soal teka-teki tradisional, lalu ketuk kepingan huruf acak di bawah untuk menyusun jawaban ke dalam slot yang tersedia. Ada tombol <b>Buka 1 Huruf (Hint)</b> jika kamu kebingungan!</p>
        </div>
        <div class="guide-box">
          <h4>⭐ Sistem Skor & Level (1 - 30)</h4>
          <p>Tersedia 30 Level bertahap. Dapatkan +100 poin untuk setiap kata yang berhasil ditemukan di Cari Kata, dan +150 poin untuk setiap soal teka-teki yang terjawab tepat.</p>
        </div>
      </div>
    </div>

    <!-- SCREEN 5: PENGATURAN -->
    <div id="screen-settings">
      <div class="screen-title">
        <span>⚙️ PENGATURAN PERMAINAN</span>
        <button class="btn-mini btn-mini-clear" id="settings-btn-back">Kembali</button>
      </div>
      <div class="setting-row">
        <div class="setting-info">
          <h4>Efek Suara (Audio Synth)</h4>
          <p>Suara not nada synthesizer saat mengetuk huruf</p>
        </div>
        <div class="toggle active" id="toggle-sfx"><div class="toggle-circle"></div></div>
      </div>
      <div class="setting-row">
        <div class="setting-info">
          <h4>Getar / Animasi Error</h4>
          <p>Animasi shake merah jika memilih huruf yang salah</p>
        </div>
        <div class="toggle active" id="toggle-shake"><div class="toggle-circle"></div></div>
      </div>
      <div class="setting-row">
        <div class="setting-info">
          <h4>Reset Skor & Progres</h4>
          <p>Kembalikan skor ke 0 dan mulai dari Level 1</p>
        </div>
        <button class="btn-mini btn-mini-clear" id="btn-reset-data">Reset</button>
      </div>
    </div>
  </div>
</div>

<script>
(function(){
  const RAW_QUESTIONS = ` + safeData + `;

  // SETTINGS STATE
  let isSoundEnabled = true;
  let isShakeEnabled = true;

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  function playTone(freq, type='sine', duration=0.1) {
    if (!isSoundEnabled) return;
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch(e) {}
  }

  function playErrorSound() {
    if (!isSoundEnabled) return;
    playTone(180, 'sawtooth', 0.25);
    setTimeout(() => playTone(140, 'sawtooth', 0.3), 100);
  }

  function playSuccessSound() {
    if (!isSoundEnabled) return;
    playTone(523.25, 'triangle', 0.15);
    setTimeout(() => playTone(659.25, 'triangle', 0.15), 100);
    setTimeout(() => playTone(783.99, 'triangle', 0.25), 200);
  }

  // 30 LEVEL CARI KATA
  const WORD_SEARCH_LEVELS = [
    { words: ["GARUDA", "MERDEKA", "BATIK", "KERIS"], theme: "Budaya Nusantara" },
    { words: ["KOMPUTER", "KODING", "ROBOT", "SERVER"], theme: "Dunia Teknologi" },
    { words: ["HARIMAU", "KOMODO", "ORANGUTAN", "GAJAH"], theme: "Satwa Langka" },
    { words: ["RENDANG", "SATE", "BAKSO", "SOTO"], theme: "Kuliner Populer" },
    { words: ["BINTANG", "GALAKSI", "PLANET", "BULAN"], theme: "Antariksa" },
    { words: ["SEKOLAH", "GURU", "BUKU", "BELAJAR"], theme: "Pendidikan" },
    { words: ["DOKTER", "PERAWAT", "OBAT", "SEHAT"], theme: "Kesehatan" },
    { words: ["GUNUNG", "PANTAI", "LEMBAH", "HUTAN"], theme: "Alam Raya" },
    { words: ["SEPAK", "BOLA", "RENANG", "LARI"], theme: "Olahraga" },
    { words: ["MOBIL", "KERETA", "KAPAL", "PESAWAT"], theme: "Transportasi" },
    { words: ["PELANGI", "HUJAN", "PETIR", "AWAN"], theme: "Cuaca & Iklim" },
    { words: ["PADI", "JAGUNG", "KEDELAI", "GANDUM"], theme: "Pertanian" },
    { words: ["MELATI", "MAWAR", "ANGGREK", "TULIP"], theme: "Bunga Nusantara" },
    { words: ["EMAS", "PERAK", "TEMBAGA", "BESI"], theme: "Logam Mulia" },
    { words: ["PASAR", "TOKO", "DOMPET", "UANG"], theme: "Perdagangan" },
    { words: ["MUSIK", "LAGU", "IRAMA", "NADA"], theme: "Seni Musik" },
    { words: ["KAMERA", "FOTO", "LENSA", "VIDEO"], theme: "Fotografi" },
    { words: ["RUMAH", "TAMAN", "PINTU", "ATAP"], theme: "Arsitektur" },
    { words: ["SABUN", "SIKAT", "HANDUK", "AIR"], theme: "Kebersihan" },
    { words: ["KUCING", "KELINCI", "BURUNG", "IKAN"], theme: "Hewan Peliharaan" },
    { words: ["KERTAS", "PENSIL", "PENGHAPUS", "PENA"], theme: "Alat Tulis" },
    { words: ["PULAU", "SELAT", "DANAU", "SUNGAI"], theme: "Geografi" },
    { words: ["WORTEL", "BAYAM", "KANGKUNG", "TOMAT"], theme: "Sayuran Segar" },
    { words: ["APEL", "JERUK", "PISANG", "MANGGA"], theme: "Buah Segar" },
    { words: ["SEPATU", "SANDAL", "KAOS", "CELANA"], theme: "Pakaian" },
    { words: ["JAM", "MENIT", "DETIK", "HARI"], theme: "Satuan Waktu" },
    { words: ["MERAH", "KUNING", "HIJAU", "BIRU"], theme: "Warna Warni" },
    { words: ["SURYA", "BUMI", "MARS", "JUPITER"], theme: "Tata Surya" },
    { words: ["KAPAS", "SUTRA", "BENANG", "KAIN"], theme: "Tekstil" },
    { words: ["KEMERDEKAAN", "PAHLAWAN", "BANGSA", "NEGARA"], theme: "Nasionalisme" }
  ];

  let currentScreen = 'menu';
  let currentMode = 'ws';
  let currentLevel = 0;
  let score = 0;
  let timerSec = 0;
  let timerInterval = null;

  const scoreEl = document.getElementById('score-val');
  const timerEl = document.getElementById('time-val');
  const msgEl = document.getElementById('msg-box');

  // SCREENS
  const screenMenu = document.getElementById('screen-menu');
  const screenLevels = document.getElementById('screen-levels');
  const screenGame = document.getElementById('screen-game');
  const screenGuide = document.getElementById('screen-guide');
  const screenSettings = document.getElementById('screen-settings');

  function showScreen(name) {
    currentScreen = name;
    screenMenu.style.display = name === 'menu' ? 'flex' : 'none';
    screenLevels.style.display = name === 'levels' ? 'flex' : 'none';
    screenGame.style.display = name === 'game' ? 'flex' : 'none';
    screenGuide.style.display = name === 'guide' ? 'flex' : 'none';
    screenSettings.style.display = name === 'settings' ? 'flex' : 'none';
    playTone(400, 'sine', 0.05);
  }

  function setMsg(txt, color='var(--accent-cyan)') {
    msgEl.innerText = txt;
    msgEl.style.color = color;
  }

  function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timerSec++;
      const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
      const s = String(timerSec % 60).padStart(2, '0');
      timerEl.innerText = m + ':' + s;
    }, 1000);
  }

  // ==========================================
  // LEVEL SELECTOR 1 - 30 (DENGAN SCROLL & DESKRIPSI)
  // ==========================================
  const levelListContainer = document.getElementById('level-list-container');
  function renderLevelList() {
    levelListContainer.innerHTML = '';
    for (let i = 0; i < 30; i++) {
      const card = document.createElement('div');
      card.className = 'level-card' + (i === currentLevel ? ' active' : '');
      
      const themeTitle = WORD_SEARCH_LEVELS[i] ? WORD_SEARCH_LEVELS[i].theme : ('Level ' + (i + 1));
      const wordCount = WORD_SEARCH_LEVELS[i] ? (WORD_SEARCH_LEVELS[i].words.length + ' Kata & 1 Soal') : 'Tantangan Asli';
      
      card.innerHTML = 
        '<div class="level-card-left">' +
          '<div class="level-num-badge">' + (i + 1) + '</div>' +
          '<div class="level-card-info">' +
            '<h4>' + themeTitle + '</h4>' +
            '<p>' + wordCount + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="level-play-icon">▶</div>';

      card.addEventListener('click', () => {
        currentLevel = i;
        showScreen('game');
        initWordSearch(currentLevel);
        initScramble(currentLevel);
      });
      levelListContainer.appendChild(card);
    }
  }

  // ==========================================
  // MODE 1: CARI KATA BERDEKATAN (ADJACENT)
  // ==========================================
  const GRID_SIZE = 8;
  let wsGrid = [];
  let wsTargetWords = [];
  let wsFoundWords = [];
  let selectedCells = [];

  const wsGridEl = document.getElementById('ws-grid');
  const wsTargetsEl = document.getElementById('ws-targets');
  const wsPreviewEl = document.getElementById('ws-preview');

  function initWordSearch(lvlIndex = 0) {
    currentLevel = lvlIndex % WORD_SEARCH_LEVELS.length;
    const lvl = WORD_SEARCH_LEVELS[currentLevel];
    wsTargetWords = lvl.words;
    wsFoundWords = [];
    clearWsSelection();

    wsGrid = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(''));

    const dirs = [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0]];
    for (let word of wsTargetWords) {
      let placed = false;
      let tries = 0;
      while (!placed && tries < 100) {
        tries++;
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        const r = Math.floor(Math.random() * GRID_SIZE);
        const c = Math.floor(Math.random() * GRID_SIZE);
        const endR = r + dir[0] * (word.length - 1);
        const endC = c + dir[1] * (word.length - 1);

        if (endR >= 0 && endR < GRID_SIZE && endC >= 0 && endC < GRID_SIZE) {
          let canFit = true;
          for (let i = 0; i < word.length; i++) {
            const currR = r + dir[0] * i;
            const currC = c + dir[1] * i;
            if (wsGrid[currR][currC] !== '' && wsGrid[currR][currC] !== word[i]) {
              canFit = false;
              break;
            }
          }
          if (canFit) {
            for (let i = 0; i < word.length; i++) {
              wsGrid[r + dir[0] * i][c + dir[1] * i] = word[i];
            }
            placed = true;
          }
        }
      }
    }

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (!wsGrid[r][c]) {
          wsGrid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
        }
      }
    }

    renderWordSearchUI();
    setMsg('LVL ' + (currentLevel + 1) + ': ' + lvl.theme);
  }

  function renderWordSearchUI() {
    wsGridEl.innerHTML = '';
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = document.createElement('div');
        cell.className = 'ws-cell';
        cell.innerText = wsGrid[r][c];
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.addEventListener('click', () => handleCellClick(cell, r, c, wsGrid[r][c]));
        wsGridEl.appendChild(cell);
      }
    }

    wsTargetsEl.innerHTML = '';
    wsTargetWords.forEach(w => {
      const tag = document.createElement('div');
      tag.className = 'ws-tag' + (wsFoundWords.includes(w) ? ' found' : '');
      tag.id = 'tag-' + w;
      tag.innerText = w;
      wsTargetsEl.appendChild(tag);
    });
  }

  function isAdjacent(r1, c1, r2, c2) {
    return Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2)) === 1;
  }

  function handleCellClick(el, r, c, char) {
    const existingIndex = selectedCells.findIndex(item => item.r === r && item.c === c);

    if (existingIndex !== -1) {
      if (existingIndex === selectedCells.length - 1) {
        playTone(280, 'sine', 0.05);
        el.classList.remove('selected');
        selectedCells.pop();
        updateWsPreview();
        updateSelectableNeighbors();
        return;
      }
    }

    if (selectedCells.length === 0) {
      playTone(400, 'sine', 0.08);
      el.classList.add('selected');
      selectedCells.push({ el, r, c, char });
      updateWsPreview();
      updateSelectableNeighbors();
      return;
    }

    const last = selectedCells[selectedCells.length - 1];
    if (isAdjacent(last.r, last.c, r, c)) {
      playTone(400 + selectedCells.length * 40, 'sine', 0.08);
      el.classList.add('selected');
      selectedCells.push({ el, r, c, char });
      updateWsPreview();
      updateSelectableNeighbors();

      const currentWord = selectedCells.map(s => s.char).join('');
      const revWord = currentWord.split('').reverse().join('');
      if (wsTargetWords.includes(currentWord) || wsTargetWords.includes(revWord)) {
        checkWsSelection();
      }
    } else {
      if (isShakeEnabled) {
        playErrorSound();
        setMsg('Pilih huruf yang bersebelahan!', 'var(--accent-red)');
        el.classList.add('error-shake');
        setTimeout(() => el.classList.remove('error-shake'), 450);
      }
    }
  }

  function updateSelectableNeighbors() {
    document.querySelectorAll('.ws-cell.selectable').forEach(c => c.classList.remove('selectable'));
    if (selectedCells.length === 0) return;
    const last = selectedCells[selectedCells.length - 1];

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = last.r + dr;
        const nc = last.c + dc;
        if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
          const isAlreadySelected = selectedCells.some(s => s.r === nr && s.c === nc);
          if (!isAlreadySelected) {
            const neighbor = document.querySelector('.ws-cell[data-r="' + nr + '"][data-c="' + nc + '"]');
            if (neighbor && !neighbor.classList.contains('found')) neighbor.classList.add('selectable');
          }
        }
      }
    }
  }

  function updateWsPreview() {
    if (selectedCells.length === 0) {
      wsPreviewEl.innerText = '- - -';
      wsPreviewEl.style.color = 'var(--text-sub)';
    } else {
      const word = selectedCells.map(s => s.char).join('');
      wsPreviewEl.innerText = word;
      wsPreviewEl.style.color = 'var(--accent-cyan)';
    }
  }

  function clearWsSelection() {
    selectedCells.forEach(item => item.el.classList.remove('selected', 'error-shake'));
    selectedCells = [];
    updateWsPreview();
    updateSelectableNeighbors();
  }

  function checkWsSelection() {
    if (selectedCells.length === 0) return;

    const word = selectedCells.map(s => s.char).join('');
    const revWord = word.split('').reverse().join('');

    let match = null;
    if (wsTargetWords.includes(word) && !wsFoundWords.includes(word)) match = word;
    else if (wsTargetWords.includes(revWord) && !wsFoundWords.includes(revWord)) match = revWord;

    if (match) {
      wsFoundWords.push(match);
      playSuccessSound();

      selectedCells.forEach(item => {
        item.el.classList.remove('selected', 'error-shake', 'selectable');
        item.el.classList.add('found');
      });

      const tag = document.getElementById('tag-' + match);
      if (tag) tag.classList.add('found');

      score += 100;
      scoreEl.innerText = score;
      setMsg('Hebat! ' + match + ' (+100)', 'var(--accent-green)');

      selectedCells = [];
      updateWsPreview();
      updateSelectableNeighbors();

      if (wsFoundWords.length === wsTargetWords.length) {
        setMsg('🎉 LEVEL ' + (currentLevel + 1) + ' SELESAI!', 'var(--accent-gold)');
        playTone(950, 'triangle', 0.5);
      }
    } else {
      playErrorSound();
      setMsg('Bukan kata yang dicari!', 'var(--accent-red)');

      const badCells = [...selectedCells];
      if (isShakeEnabled) {
        badCells.forEach(item => item.el.classList.add('error-shake'));
      }

      setTimeout(() => {
        badCells.forEach(item => item.el.classList.remove('selected', 'error-shake'));
        selectedCells = [];
        updateWsPreview();
        updateSelectableNeighbors();
      }, 500);
    }
  }

  document.getElementById('ws-btn-clear').addEventListener('click', () => {
    playTone(260, 'sine', 0.05);
    clearWsSelection();
  });

  document.getElementById('ws-btn-check').addEventListener('click', () => {
    checkWsSelection();
  });

  document.getElementById('ws-btn-next').addEventListener('click', () => {
    initWordSearch(currentLevel + 1);
    playTone(550, 'sine', 0.15);
  });
  document.getElementById('ws-btn-prev').addEventListener('click', () => {
    initWordSearch(currentLevel - 1 < 0 ? WORD_SEARCH_LEVELS.length - 1 : currentLevel - 1);
    playTone(450, 'sine', 0.1);
  });

  // ==========================================
  // MODE 2: TEKA-TEKI 30 SOAL ASLI
  // ==========================================
  let scIndex = 0;
  let currentScramble = null;
  let userLetters = [];
  const scClueEl = document.getElementById('sc-clue');
  const scSlotsEl = document.getElementById('sc-slots');
  const scPoolEl = document.getElementById('sc-pool');
  const scLvlInd = document.getElementById('sc-lvl-indicator');

  function initScramble(idx = 0) {
    if (idx < 0) idx = RAW_QUESTIONS.length - 1;
    scIndex = idx % RAW_QUESTIONS.length;
    const item = RAW_QUESTIONS[scIndex];
    
    const cleanWord = (item.jawaban || '').toUpperCase().replace(/[^A-Z]/g, '');
    currentScramble = { word: cleanWord, clue: item.soal };

    scLvlInd.innerText = 'SOAL ' + (scIndex + 1) + ' / ' + RAW_QUESTIONS.length;
    scClueEl.innerText = currentScramble.clue;
    userLetters = Array(currentScramble.word.length).fill(null);

    let letters = currentScramble.word.split('');
    letters.sort(() => Math.random() - 0.5);

    renderScrambleSlots();
    renderScramblePool(letters);
    setMsg('Susun huruf jawaban teka-teki!');
  }

  function renderScrambleSlots() {
    scSlotsEl.innerHTML = '';
    for (let i = 0; i < currentScramble.word.length; i++) {
      const slot = document.createElement('div');
      slot.className = 'slot';
      slot.innerText = userLetters[i] ? userLetters[i].char : '';
      slot.addEventListener('click', () => {
        if (userLetters[i]) {
          playTone(300, 'sine', 0.08);
          userLetters[i].tileEl.classList.remove('used');
          userLetters[i] = null;
          renderScrambleSlots();
        }
      });
      scSlotsEl.appendChild(slot);
    }
  }

  function renderScramblePool(letters) {
    scPoolEl.innerHTML = '';
    letters.forEach((char) => {
      const tile = document.createElement('div');
      tile.className = 'pool-tile';
      tile.innerText = char;
      tile.addEventListener('click', () => {
        const firstEmpty = userLetters.indexOf(null);
        if (firstEmpty !== -1) {
          playTone(450, 'sine', 0.08);
          userLetters[firstEmpty] = { char, tileEl: tile };
          tile.classList.add('used');
          renderScrambleSlots();
          checkScrambleAnswer();
        }
      });
      scPoolEl.appendChild(tile);
    });
  }

  function checkScrambleAnswer() {
    if (userLetters.includes(null)) return;
    const answer = userLetters.map(u => u.char).join('');
    if (answer === currentScramble.word) {
      playSuccessSound();
      score += 150;
      scoreEl.innerText = score;
      setMsg('Benar! "' + currentScramble.word + '" (+150)', 'var(--accent-green)');
      setTimeout(() => {
        initScramble(scIndex + 1);
      }, 1500);
    } else {
      playErrorSound();
      setMsg('Jawaban belum tepat, coba lagi!', 'var(--accent-red)');
      
      const slots = document.querySelectorAll('.slot');
      if (isShakeEnabled) slots.forEach(s => s.classList.add('slot-error'));

      setTimeout(() => {
        slots.forEach(s => s.classList.remove('slot-error'));
      }, 500);
    }
  }

  document.getElementById('sc-btn-reset').addEventListener('click', () => {
    userLetters.forEach(u => { if (u) u.tileEl.classList.remove('used'); });
    userLetters = Array(currentScramble.word.length).fill(null);
    renderScrambleSlots();
    playTone(300, 'sine', 0.1);
  });

  document.getElementById('sc-btn-hint').addEventListener('click', () => {
    const firstWrong = userLetters.findIndex((u, i) => !u || u.char !== currentScramble.word[i]);
    if (firstWrong !== -1) {
      const neededChar = currentScramble.word[firstWrong];
      const availTile = Array.from(document.querySelectorAll('.pool-tile:not(.used)')).find(t => t.innerText === neededChar);
      if (availTile) {
        if (userLetters[firstWrong]) userLetters[firstWrong].tileEl.classList.remove('used');
        userLetters[firstWrong] = { char: neededChar, tileEl: availTile };
        availTile.classList.add('used');
        renderScrambleSlots();
        playTone(650, 'sine', 0.1);
        checkScrambleAnswer();
      }
    }
  });

  document.getElementById('sc-btn-next').addEventListener('click', () => {
    initScramble(scIndex + 1);
    playTone(500, 'sine', 0.1);
  });
  document.getElementById('sc-btn-prev').addEventListener('click', () => {
    initScramble(scIndex - 1);
    playTone(450, 'sine', 0.1);
  });

  // MODE SWITCHING IN GAME
  const btnModeWs = document.getElementById('btn-mode-ws');
  const btnModeSc = document.getElementById('btn-mode-sc');
  const viewWs = document.getElementById('view-wordsearch');
  const viewSc = document.getElementById('view-scramble');

  btnModeWs.addEventListener('click', () => {
    btnModeWs.classList.add('active');
    btnModeSc.classList.remove('active');
    viewWs.style.display = 'flex';
    viewSc.style.display = 'none';
    currentMode = 'ws';
    playTone(400, 'sine', 0.05);
  });

  btnModeSc.addEventListener('click', () => {
    btnModeSc.classList.add('active');
    btnModeWs.classList.remove('active');
    viewWs.style.display = 'none';
    viewSc.style.display = 'flex';
    currentMode = 'sc';
    playTone(400, 'sine', 0.05);
    if (!currentScramble) initScramble(currentLevel);
  });

  // NAVIGATION BUTTONS
  document.getElementById('nav-btn-home').addEventListener('click', () => showScreen('menu'));
  document.getElementById('nav-btn-guide').addEventListener('click', () => showScreen('guide'));
  document.getElementById('nav-btn-settings').addEventListener('click', () => showScreen('settings'));

  document.getElementById('menu-btn-play').addEventListener('click', () => {
    showScreen('game');
    initWordSearch(currentLevel);
    initScramble(currentLevel);
  });
  document.getElementById('menu-btn-levels').addEventListener('click', () => {
    renderLevelList();
    showScreen('levels');
  });
  document.getElementById('menu-btn-guide').addEventListener('click', () => showScreen('guide'));
  document.getElementById('menu-btn-settings').addEventListener('click', () => showScreen('settings'));

  document.getElementById('levels-btn-back').addEventListener('click', () => showScreen('menu'));
  document.getElementById('guide-btn-back').addEventListener('click', () => showScreen('menu'));
  document.getElementById('settings-btn-back').addEventListener('click', () => showScreen('menu'));

  // SETTINGS TOGGLES
  const toggleSfx = document.getElementById('toggle-sfx');
  toggleSfx.addEventListener('click', () => {
    isSoundEnabled = !isSoundEnabled;
    toggleSfx.classList.toggle('active', isSoundEnabled);
    if (isSoundEnabled) playTone(500, 'sine', 0.1);
  });

  const toggleShake = document.getElementById('toggle-shake');
  toggleShake.addEventListener('click', () => {
    isShakeEnabled = !isShakeEnabled;
    toggleShake.classList.toggle('active', isShakeEnabled);
    playTone(450, 'sine', 0.1);
  });

  document.getElementById('btn-reset-data').addEventListener('click', () => {
    score = 0;
    currentLevel = 0;
    scoreEl.innerText = '0';
    initWordSearch(0);
    initScramble(0);
    setMsg('Skor & level berhasil direset!', 'var(--accent-gold)');
    playTone(300, 'sine', 0.2);
  });

  // START IN MENU
  startTimer();
  showScreen('menu');
})();
</script>
</body>
</html>`;
}

const handler = async (m, { conn, sock }) => {
  const client = conn || sock;
  const chatJid = m?.chat || m?.key?.remoteJid;
  if (!chatJid || !client) return;

  const playerName = m?.pushName || "Player";
  const html = generateGameHTML(playerName, tekatekiData);

  const submessageText =
    `🧩 *MZKYZAK TEKA-TEKI & CARI KATA ULTRA PRO (30 LEVEL)*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `🏠 *Menu Awal:* Main Sekarang, Pilih Level, Panduan, & Pengaturan\n` +
    `🗺️ *Level:* 30 Level Lengkap (Cari Kata & Teka-Teki Asli)\n` +
    `🔍 *Sistem:* Huruf Berdampingan (Adjacent Only: 8 Arah)\n` +
    `⚙️ *Fitur:* Sound SFX Toggle, Haptic Error Shake, & Hint\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `⚡ Powered by MZKYZAK BOT`;

  if (m.react) await m.react("🧩").catch(() => {});

  try {
    const rich = new AIRich(client);

    rich.addSubmessage({
      messageType: 2,
      messageText: submessageText,
    });

    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: html,
          trusted_sources: [],
        },
      },
    });

    await rich.send(chatJid, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true,
    });

    if (m.react) await m.react("✅").catch(() => {});
  } catch (err) {
    console.warn("[CARIKATA AIRich Fallback]", err && err.message ? err.message : err);
    try {
      await m.reply(
        submessageText +
        `\n\n⚠️ *Gagal memuat game HTML interaktif.*\n> ` +
        (typeof te === 'function' ? te(m.prefix, m.command, m.pushName) : '')
      );
    } catch (e) {}
    if (m.react) await m.react("❌").catch(() => {});
  }
};

handler.help = ['carikata', 'tekateki2', 'kataacak2'];
handler.tags = ['game'];
handler.command = ['carikata', 'tekateki2', 'kataacak2', 'wordsearch'];

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ['carikata', 'tekateki2', 'kataacak2', 'wordsearch'],
  alias: ['carikata', 'tekateki2', 'kataacak2', 'wordsearch'],
  run: (ctx) => handler(ctx && (ctx.m || ctx.msg) ? (ctx.m || ctx.msg) : ctx, ctx || {}),
};
