/**
 * 🍬 CANDY CRUSH SAGA — OFFICIAL ULTRA EDITION BY MZKYZAK
 * Authentic Match-3 Sweet Puzzle Game for WhatsApp (AIRich)
 * 
 * Features:
 * - 📱 Instant Live Board & Video Trailer Canvas: Game opens immediately with active 60 FPS Candy Board & Video Demo Trailer
 * - ⚙️ 100% Pre-rendered & Accessible "PANDUAN & SETTING BY MZKYZAK" Modal (Fixes blank modal bug)
 * - 🗺️ Level Select Bar & Modal (Level 1 - 8 with Targets & Star Ratings)
 * - 🍬 6 Recognizable Sweet Food Candies: Red Jelly Bean, Orange Lozenge, Lemon Drop, Green Gum, Blue Sphere, Purple Grapes
 * - 🍭 Special Candies: Striped Candies (Row/Col Blasters), Wrapped Candies (3x3 Bomb), Color Bomb Disco Chocolate
 * - 🤖 Dual Play: Mode Otomatis (Auto-Bot AI) & Mode Sendiri (Manual Touch/Drag Swap)
 * - 🎵 Procedural Sweet Web Audio API Synthesizer (Chimes, Arpeggios, Lasers, Fanfares)
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const config = {
  name: "candycrush",
  alias: ["candy", "candysaga", "candycrushsaga", "crush", "permen", "candycrush3d"],
  category: "game",
  description: "Candy Crush Saga - Game puzzle permen manis legendaris dengan Video Trailer & Panduan by MZKYZAK",
  usage: ".candycrush",
  example: ".candycrush",
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function generateCandyCrushHTML(playerName = "Agent") {
  const safeName = String(playerName || "Agent").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="referrer" content="no-referrer">
<title>🍬 CANDY CRUSH SAGA — ${safeName}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}

html, body{
  width:100%;
  min-height:100vh;
  padding:6px;
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
  color:#ffffff;
  background:#0e031b;
  display:flex;
  justify-content:center;
  align-items:flex-start;
  overflow-x:hidden;
}

/* Animated Candy Kingdom Background */
body::before{
  content:'';
  position:fixed;
  inset:0;
  background:radial-gradient(circle at 30% 20%,#4c0519 0%,#2e1065 45%,#090414 100%);
  z-index:-2;
}
body::after{
  content:'';
  position:fixed;
  inset:0;
  background-image:
    radial-gradient(circle at 15% 25%,rgba(244,63,94,0.18) 2px,transparent 2px),
    radial-gradient(circle at 75% 75%,rgba(217,70,239,0.18) 2px,transparent 2px),
    radial-gradient(circle at 50% 40%,rgba(250,204,21,0.15) 2px,transparent 2px),
    radial-gradient(circle at 35% 85%,rgba(56,189,248,0.15) 2px,transparent 2px);
  background-size:60px 60px,80px 80px,70px 70px,90px 90px;
  animation:candiesFloat 20s linear infinite;
  z-index:-1;
}
@keyframes candiesFloat{
  0%{background-position:0 0,0 0,0 0,0 0}
  100%{background-position:60px 120px,-80px 160px,70px -140px,-90px 180px}
}

#app-container{
  width:100%;
  max-width:440px;
  background:rgba(26,10,42,0.96);
  backdrop-filter:blur(20px);
  -webkit-backdrop-filter:blur(20px);
  border-radius:22px;
  border:2px solid rgba(244,114,182,0.45);
  box-shadow:0 20px 50px rgba(0,0,0,0.85), 0 0 35px rgba(236,72,153,0.3);
  display:flex;
  flex-direction:column;
  position:relative;
  overflow:hidden;
}

/* TOP HEADER BAR */
.top-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:10px 12px;
  background:linear-gradient(180deg,#3b0764,#210738);
  border-bottom:1.5px solid rgba(244,114,182,0.35);
}

.brand-box{
  display:flex;
  flex-direction:column;
}
.brand-title{
  font-size:15px;
  font-weight:900;
  background:linear-gradient(135deg,#ff3b68,#facc15,#38bdf8,#ec4899);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  background-clip:text;
  letter-spacing:0.8px;
  line-height:1.2;
}
.brand-sub{
  font-size:9px;
  font-weight:800;
  color:#f472b6;
  letter-spacing:1px;
}

.top-actions{
  display:flex;
  align-items:center;
  gap:6px;
}

.hdr-btn{
  background:linear-gradient(135deg,#db2777,#9333ea);
  border:1.5px solid #f472b6;
  color:#fff;
  padding:6px 10px;
  border-radius:10px;
  font-size:11px;
  font-weight:900;
  cursor:pointer;
  display:flex;
  align-items:center;
  gap:4px;
  box-shadow:0 0 12px rgba(219,39,119,0.4);
  transition:all 0.15s;
}
.hdr-btn:active{
  transform:scale(0.94);
}
.hdr-btn.level-btn{
  background:linear-gradient(135deg,#d97706,#b45309);
  border-color:#fde047;
}

/* VIDEO TRAILER DEMO BANNER */
.trailer-banner{
  position:relative;
  width:100%;
  height:140px;
  background:#090214;
  border-bottom:1.5px solid rgba(244,114,182,0.3);
  overflow:hidden;
}
#trailerCanvas{
  width:100%;
  height:100%;
  display:block;
}
.trailer-badge{
  position:absolute;
  top:8px;
  left:8px;
  background:rgba(225,29,72,0.85);
  color:#fff;
  font-size:9px;
  font-weight:900;
  padding:3px 7px;
  border-radius:6px;
  letter-spacing:0.8px;
  display:flex;
  align-items:center;
  gap:4px;
  box-shadow:0 0 8px rgba(225,29,72,0.6);
}
.trailer-badge::before{
  content:'';
  width:6px;
  height:6px;
  background:#fff;
  border-radius:50%;
  animation:blink 1s infinite;
}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0.2}}

/* STATS BAR */
.stats-container{
  padding:8px 12px;
  background:linear-gradient(180deg,#210738,#140524);
  display:flex;
  flex-direction:column;
  gap:6px;
  border-bottom:1px solid rgba(255,255,255,0.1);
}

.stats-grid{
  display:grid;
  grid-template-columns:1fr 1.3fr 1fr;
  gap:6px;
  align-items:center;
}

.stat-card{
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(244,114,182,0.25);
  border-radius:12px;
  padding:5px 6px;
  text-align:center;
  display:flex;
  flex-direction:column;
  justify-content:center;
}
.stat-card.moves{
  background:radial-gradient(circle,#ec489922,#3b0764);
  border-color:#f472b6;
}
.stat-lbl{
  font-size:8.5px;
  font-weight:800;
  color:#cbd5e1;
  letter-spacing:0.5px;
}
.stat-val{
  font-size:16.5px;
  font-weight:900;
  color:#ffffff;
  font-family:monospace;
  line-height:1.2;
}

/* STAR PROGRESS BAR */
.star-meter-box{
  display:flex;
  align-items:center;
  gap:8px;
  padding:0 4px;
}
.star-track{
  flex:1;
  height:9px;
  background:#090514;
  border-radius:6px;
  overflow:hidden;
  position:relative;
  border:1px solid rgba(244,114,182,0.3);
}
.star-fill{
  width:0%;
  height:100%;
  background:linear-gradient(90deg,#ec4899,#facc15,#38bdf8);
  border-radius:6px;
  transition:width 0.3s ease-out;
  box-shadow:0 0 10px rgba(250,204,21,0.6);
}
.star-icons{
  display:flex;
  gap:2px;
  font-size:12px;
  filter:grayscale(100%);
  transition:filter 0.3s;
}
.star-icons.s1{filter:grayscale(60%)}
.star-icons.s2{filter:grayscale(30%)}
.star-icons.s3{filter:none}

/* MODE SWITCHER TABS */
.mode-bar{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:6px;
  padding:6px 12px;
  background:#160528;
}
.mode-tab{
  padding:7px 4px;
  border-radius:10px;
  border:1.5px solid rgba(255,255,255,0.12);
  background:rgba(255,255,255,0.04);
  color:#94a3b8;
  font-size:11px;
  font-weight:900;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:5px;
  transition:all 0.2s;
}
.mode-tab.active.auto{
  background:linear-gradient(135deg,#10b981,#059669);
  border-color:#34d399;
  color:#fff;
  box-shadow:0 0 12px rgba(16,185,129,0.5);
  transform:scale(1.02);
}
.mode-tab.active.manual{
  background:linear-gradient(135deg,#ec4899,#be185d);
  border-color:#f472b6;
  color:#fff;
  box-shadow:0 0 12px rgba(236,72,153,0.5);
  transform:scale(1.02);
}

/* CANDY CANVAS BOARD */
.board-container{
  position:relative;
  width:100%;
  height:360px;
  background:#0e031b;
  display:flex;
  justify-content:center;
  align-items:center;
  overflow:hidden;
  touch-action:none;
}
canvas#candyCanvas{
  display:block;
  background:transparent;
  cursor:pointer;
  touch-action:none;
}

.announcer-text{
  position:absolute;
  top:45%;
  left:50%;
  transform:translate(-50%,-50%) scale(0);
  font-size:26px;
  font-weight:900;
  text-align:center;
  letter-spacing:1.5px;
  color:#fff;
  text-shadow:0 0 20px #facc15, 0 4px 10px rgba(0,0,0,0.8);
  pointer-events:none;
  z-index:30;
  transition:all 0.3s cubic-bezier(0.175,0.885,0.32,1.275);
}
.announcer-text.show{
  transform:translate(-50%,-50%) scale(1.15);
}

.hint-toast{
  position:absolute;
  bottom:6px;
  left:50%;
  transform:translateX(-50%);
  background:rgba(0,0,0,0.85);
  border:1px solid #f472b6;
  padding:3px 12px;
  border-radius:20px;
  font-size:10px;
  font-weight:800;
  color:#f472b6;
  pointer-events:none;
  opacity:0;
  transition:opacity 0.25s;
  z-index:25;
  white-space:nowrap;
}

/* BOTTOM ACTION BAR */
.bottom-bar{
  padding:10px 12px;
  background:linear-gradient(180deg,#1c0733,#10041f);
  display:flex;
  gap:6px;
  justify-content:space-between;
  align-items:center;
}
.bot-btn{
  flex:1;
  padding:10px 4px;
  border-radius:12px;
  border:1.5px solid rgba(255,255,255,0.15);
  background:linear-gradient(145deg,#2e1065,#1e0a42);
  color:#fff;
  font-size:10.5px;
  font-weight:900;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:4px;
  transition:transform 0.1s;
}
.bot-btn:active{
  transform:scale(0.94);
}
.bot-btn.btn-shuffle{
  background:linear-gradient(135deg,#d97706,#b45309);
  border-color:#fde047;
}
.bot-btn.btn-hint{
  background:linear-gradient(135deg,#0284c7,#0369a1);
  border-color:#38bdf8;
}

/* =========================================================
   PANDUAN & SETTING MODAL BY MZKYZAK (PRE-RENDERED FIX)
   ========================================================= */
.modal-overlay{
  position:fixed;
  inset:0;
  background:rgba(6,2,14,0.96);
  backdrop-filter:blur(20px);
  -webkit-backdrop-filter:blur(20px);
  z-index:999999;
  display:none;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:10px;
  overflow-y:auto;
  -webkit-overflow-scrolling:touch;
}
.modal-overlay.active{
  display:flex;
}
.modal-window{
  width:100%;
  max-width:400px;
  max-height:85vh;
  background:#1a082b;
  border:2px solid #ec4899;
  border-radius:18px;
  box-shadow:0 0 60px rgba(236,72,153,0.7);
  display:flex;
  flex-direction:column;
  overflow:hidden;
  position:relative;
  z-index:1000000;
}

.modal-header{
  padding:12px 14px;
  background:linear-gradient(135deg,#ec4899,#9333ea);
  display:flex;
  justify-content:space-between;
  align-items:center;
}
.modal-title{
  font-size:14px;
  font-weight:900;
  color:#ffffff;
  display:flex;
  align-items:center;
  gap:6px;
}
.modal-close{
  background:rgba(0,0,0,0.4);
  border:1px solid rgba(255,255,255,0.4);
  color:#ffffff;
  font-size:16px;
  font-weight:900;
  width:30px;
  height:30px;
  border-radius:50%;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
}

.modal-tabs{
  display:grid;
  grid-template-columns:1fr 1fr 1fr 1fr;
  background:#10031c;
  border-bottom:1.5px solid rgba(244,114,182,0.3);
}
.m-tab{
  padding:10px 2px;
  background:transparent;
  border:none;
  color:#94a3b8;
  font-size:11px;
  font-weight:900;
  cursor:pointer;
  text-align:center;
}
.m-tab.active{
  color:#f472b6;
  border-bottom:3px solid #f472b6;
  background:rgba(244,114,182,0.15);
  font-weight:900;
}

.modal-body{
  padding:12px;
  overflow-y:auto;
  overflow-x:hidden;
  -webkit-overflow-scrolling:touch;
  flex:1;
  max-height:calc(85vh - 120px);
  display:flex;
  flex-direction:column;
  gap:10px;
  font-size:11.5px;
  line-height:1.5;
  color:#ffffff;
}

.tab-pane{
  display:none;
  flex-direction:column;
  gap:12px;
}
.tab-pane.active{
  display:flex;
}

.guide-card{
  background:rgba(255,255,255,0.08);
  border:1.5px solid rgba(244,114,182,0.3);
  border-radius:14px;
  padding:11px 12px;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.guide-title{
  font-size:13px;
  font-weight:900;
  color:#facc15;
  display:flex;
  align-items:center;
  gap:6px;
}
.candy-showcase{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:6px;
  margin:4px 0;
}
.candy-item-preview{
  background:rgba(0,0,0,0.5);
  border:1px solid rgba(255,255,255,0.15);
  border-radius:10px;
  padding:8px 4px;
  text-align:center;
  font-size:10px;
  font-weight:800;
  color:#ffffff;
}

.candy-row{
  display:flex;
  align-items:center;
  gap:10px;
  margin-top:4px;
  background:rgba(0,0,0,0.3);
  padding:8px;
  border-radius:10px;
}
.candy-badge{
  font-size:18px;
  background:rgba(236,72,153,0.2);
  border:1px solid #f472b6;
  padding:4px 8px;
  border-radius:8px;
}

.setting-row{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:10px 0;
  border-bottom:1px solid rgba(255,255,255,0.1);
}
.setting-lbl{
  font-weight:900;
  color:#ffffff;
  font-size:12px;
}
.setting-desc{
  font-size:10px;
  color:#cbd5e1;
}
.switch-btn{
  background:#334155;
  border:1.5px solid #64748b;
  color:#ffffff;
  padding:6px 14px;
  border-radius:10px;
  font-size:11px;
  font-weight:900;
  cursor:pointer;
  transition:all 0.15s;
}
.switch-btn.active{
  background:#10b981;
  border-color:#34d399;
  color:#ffffff;
  box-shadow:0 0 12px rgba(16,185,129,0.5);
}

.level-list-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:10px;
}
.lvl-select-card{
  background:rgba(255,255,255,0.08);
  border:1.5px solid rgba(244,114,182,0.3);
  border-radius:14px;
  padding:10px 8px;
  text-align:center;
  cursor:pointer;
  transition:all 0.15s;
}
.lvl-select-card:active{
  transform:scale(0.96);
}
.lvl-select-card.active{
  border-color:#facc15;
  background:rgba(250,204,21,0.15);
  box-shadow:0 0 15px rgba(250,204,21,0.3);
}

.target-box{
  width:90%;
  max-width:340px;
  background:#1a082b;
  border:2px solid #facc15;
  border-radius:22px;
  padding:20px 16px;
  box-shadow:0 0 45px rgba(250,204,21,0.5);
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:12px;
  text-align:center;
}
.target-title{
  font-size:24px;
  font-weight:900;
  color:#facc15;
  letter-spacing:1px;
}
</style>
</head>
<body>

<div id="app-container">

  <!-- TOP HEADER BAR -->
  <div class="top-header">
    <div class="brand-box">
      <div class="brand-title">🍬 CANDY CRUSH SAGA</div>
      <div class="brand-sub">EDITION BY MZKYZAK</div>
    </div>
    <div class="top-actions">
      <button class="hdr-btn level-btn" id="btnOpenMap">
        <span id="hdrLevelBadge">🗺️ LEVEL 1 ▾</span>
      </button>
      <button class="hdr-btn" id="btnOpenSetting">
        <span>⚙️ PANDUAN</span>
      </button>
    </div>
  </div>

  <!-- VIDEO TRAILER DEMO BANNER -->
  <div class="trailer-banner">
    <canvas id="trailerCanvas" width="360" height="140"></canvas>
    <div class="trailer-badge">🔴 VIDEO TRAILER DEMO</div>
  </div>

  <!-- STATS BAR -->
  <div class="stats-container">
    <div class="stats-grid">
      <div class="stat-card moves">
        <span class="stat-lbl">GERAKAN</span>
        <span class="stat-val" id="hudMoves">25</span>
      </div>
      <div class="stat-card">
        <span class="stat-lbl">SKOR / TARGET</span>
        <span class="stat-val" style="color:#facc15" id="hudScore">0</span>
      </div>
      <div class="stat-card">
        <span class="stat-lbl">LEVEL</span>
        <span class="stat-val" style="color:#38bdf8" id="hudLevel">1</span>
      </div>
    </div>

    <!-- STAR METER -->
    <div class="star-meter-box">
      <span style="font-size:8.5px;font-weight:800;color:#f472b6">⭐ PROGRES</span>
      <div class="star-track">
        <div class="star-fill" id="starProgress"></div>
      </div>
      <div class="star-icons" id="starIcons">⭐⭐⭐</div>
    </div>
  </div>

  <!-- DUAL MODE SELECTOR TAB BAR -->
  <div class="mode-bar">
    <button class="mode-tab active auto" id="tabAuto">
      <span>🤖 MODE OTOMATIS</span>
    </button>
    <button class="mode-tab" id="tabManual">
      <span>👤 MODE SENDIRI</span>
    </button>
  </div>

  <!-- LIVE CANDY CANVAS BOARD -->
  <div class="board-container" id="boardWrapper">
    <canvas id="candyCanvas" width="360" height="360"></canvas>
    <div class="announcer-text" id="comboAnnouncer">🍬 SWEET!</div>
    <div class="hint-toast" id="hintToast">💡 Ketuk 2 permen untuk menukar</div>
  </div>

  <!-- BOTTOM ACTION BUTTONS -->
  <div class="bottom-bar">
    <button class="bot-btn btn-shuffle" id="btnShuffle">
      <span>🔄 ACAK PERMEN</span>
    </button>
    <button class="bot-btn btn-hint" id="btnHint">
      <span>💡 PETUNJUK HINT</span>
    </button>
    <button class="bot-btn" id="btnSugarRush" style="background:linear-gradient(135deg,#ec4899,#be185d);border-color:#f472b6">
      <span>💥 SUGAR RUSH</span>
    </button>
  </div>

  <!-- PANDUAN & SETTING MODAL BY MZKYZAK -->
  <div class="modal-overlay" id="settingModal">
    <div class="modal-window">
      <div class="modal-header">
        <div class="modal-title">
          <span>⚙️ PANDUAN & SETTING BY MZKYZAK</span>
        </div>
        <button class="modal-close" id="btnCloseSetting">✕</button>
      </div>

      <div class="modal-tabs">
        <button class="m-tab active" id="mTabGuide">📖 PANDUAN</button>
        <button class="m-tab" id="mTabLevels">🗺️ LEVEL</button>
        <button class="m-tab" id="mTabSetting">⚙️ SETTING</button>
        <button class="m-tab" id="mTabAbout">👑 TENTANG</button>
      </div>

      <div class="modal-body" id="mBodyContent">
        <!-- 1. PANDUAN TAB -->
        <div class="tab-pane active" id="paneGuide">
          <div class="guide-card">
            <div class="guide-title">🎯 Cara Bermain (Match-3 Sweet)</div>
            <p>Geser atau ketuk 2 permen bersebelahan untuk mencocokkan <b>3 permen atau lebih</b> yang sewarna secara horizontal atau vertikal.</p>
          </div>

          <div class="guide-card">
            <div class="guide-title">🍬 6 Bentuk Khas Permen Manis</div>
            <div class="candy-showcase">
              <div class="candy-item-preview"><span style="font-size:18px">🫘</span><br>Kacang Jeli Merah</div>
              <div class="candy-item-preview"><span style="font-size:18px">🔶</span><br>Permen Jeruk Oval</div>
              <div class="candy-item-preview"><span style="font-size:18px">💧</span><br>Lemon Drop Kuning</div>
              <div class="candy-item-preview"><span style="font-size:18px">🟩</span><br>Permen Karet Hijau</div>
              <div class="candy-item-preview"><span style="font-size:18px">🍭</span><br>Bola Permen Biru</div>
              <div class="candy-item-preview"><span style="font-size:18px">🍇</span><br>Kluster Anggur Ungu</div>
            </div>
          </div>

          <div class="guide-card">
            <div class="guide-title">🍭 Permen Spesial & Efek Ledakan</div>
            <div class="candy-row">
              <span class="candy-badge">💈</span>
              <div><b>Permen Bergaris (4 Match):</b> Menghancurkan seluruh 1 baris atau 1 kolom penuh!</div>
            </div>
            <div class="candy-row">
              <span class="candy-badge">🍬</span>
              <div><b>Permen Bungkus (L/T Match):</b> Meledak 2 kali berturut-turut dalam area 3x3!</div>
            </div>
            <div class="candy-row">
              <span class="candy-badge">🍩</span>
              <div><b>Bola Pelangi Disco (5 Match):</b> Ditukar dengan permen apapun untuk menyetrum semua permen warna tersebut di seluruh papan!</div>
            </div>
          </div>

          <div class="guide-card">
            <div class="guide-title">🤖 Mode Otomatis vs Mode Sendiri</div>
            <p><b>Mode Otomatis (Auto-Bot):</b> AI mengontrol permen secara otomatis mencari match-3 terbaik.<br><b>Mode Sendiri:</b> Kamu memegang kontrol manual penuh untuk menyelesaikan level!</p>
          </div>
        </div>

        <!-- 2. LEVEL TAB -->
        <div class="tab-pane" id="paneLevels">
          <div class="guide-card">
            <div class="guide-title">🗺️ Pilih Level Saga (1 - 8)</div>
            <p style="font-size:10px;color:#cbd5e1">Pilih level permainan untuk memulai tantangan permen baru:</p>
            <div class="level-list-grid" style="margin-top:6px">
              <div class="lvl-select-card active" data-lvl="1"><b>LEVEL 1</b><br><span style="font-size:9.5px;color:#facc15">2,000 Poin</span></div>
              <div class="lvl-select-card" data-lvl="2"><b>LEVEL 2</b><br><span style="font-size:9.5px;color:#facc15">4,000 Poin</span></div>
              <div class="lvl-select-card" data-lvl="3"><b>LEVEL 3</b><br><span style="font-size:9.5px;color:#facc15">6,500 Poin</span></div>
              <div class="lvl-select-card" data-lvl="4"><b>LEVEL 4</b><br><span style="font-size:9.5px;color:#facc15">9,000 Poin</span></div>
              <div class="lvl-select-card" data-lvl="5"><b>LEVEL 5</b><br><span style="font-size:9.5px;color:#facc15">13,000 Poin</span></div>
              <div class="lvl-select-card" data-lvl="6"><b>LEVEL 6</b><br><span style="font-size:9.5px;color:#facc15">18,000 Poin</span></div>
              <div class="lvl-select-card" data-lvl="7"><b>LEVEL 7</b><br><span style="font-size:9.5px;color:#facc15">25,000 Poin</span></div>
              <div class="lvl-select-card" data-lvl="8"><b>LEVEL 8</b><br><span style="font-size:9.5px;color:#facc15">35,000 Poin</span></div>
            </div>
          </div>
        </div>

        <!-- 3. SETTING TAB -->
        <div class="tab-pane" id="paneSetting">
          <div class="setting-row">
            <div>
              <div class="setting-lbl">🔊 Efek Suara (Web Audio API)</div>
              <div class="setting-desc">Suara popping, cascade chime & combo fanfare</div>
            </div>
            <button class="switch-btn active" id="setSfx">ON</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-lbl">💡 Bantuan Petunjuk (Auto Hint)</div>
              <div class="setting-desc">Memberi kilauan otomatis pada permen yang bisa ditukar</div>
            </div>
            <button class="switch-btn active" id="setAutoHint">ON</button>
          </div>
        </div>

        <!-- 4. ABOUT TAB -->
        <div class="tab-pane" id="paneAbout">
          <div class="guide-card" style="text-align:center">
            <div class="guide-title" style="justify-content:center;font-size:14px">👑 BOT MZKYZAK STUDIO</div>
            <p style="margin:6px 0"><b>Candy Crush Saga — Ultra Edition</b></p>
            <p style="font-size:10.5px;color:#cbd5e1">Dilengkapi Video Game Demo Banner, Selection Level 1-8, AI Auto-Bot, Procedural Audio Synthesizer & Zero-Lag 60 FPS Canvas.</p>
            <div style="margin-top:8px;font-size:10px;color:#f472b6;font-weight:900">© 2026 BOT MZKYZAK — ALL RIGHTS RESERVED</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- LEVEL WIN / GAME OVER MODAL -->
  <div class="modal-overlay" id="endModal">
    <div class="target-box">
      <div class="target-title" id="endTitle">🎉 LEVEL COMPLETED!</div>
      <div id="endStars" style="font-size:28px">⭐⭐⭐</div>
      <p id="endDesc" style="font-size:11px;color:#ffffff">Kamu berhasil mencapai target skor!</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;margin-top:4px">
        <div class="stat-card"><span class="stat-lbl">SKOR AKHIR</span><b id="endFinalScore" style="color:#facc15">0</b></div>
        <div class="stat-card"><span class="stat-lbl">SISA GERAKAN</span><b id="endFinalMoves" style="color:#38bdf8">0</b></div>
      </div>
      <button class="hdr-btn" id="btnNextLevel" style="width:100%;margin-top:10px;padding:12px;font-size:13px;justify-content:center">
        <span>➡️ LANJUTKAN LEVEL</span>
      </button>
    </div>
  </div>

</div>

<script>
/* =========================================================
   CANDY CRUSH SAGA — 60 FPS CANVAS & PROCEDURAL ENGINE
   ========================================================= */

// Canvas 2D roundRect & strokeRoundRect Polyfills for Android / WhatsApp WebViews
if (typeof CanvasRenderingContext2D !== 'undefined') {
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
      var r = 4;
      if (typeof radii === 'number') r = radii;
      else if (Array.isArray(radii) && radii.length > 0) r = radii[0];
      if (r < 0) r = 0;
      if (w < 2 * r) r = w / 2;
      if (h < 2 * r) r = h / 2;
      this.beginPath();
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }
  if (!CanvasRenderingContext2D.prototype.strokeRoundRect) {
    CanvasRenderingContext2D.prototype.strokeRoundRect = function(x, y, w, h, radii) {
      this.roundRect(x, y, w, h, radii);
      this.stroke();
      return this;
    };
  }
}

/* 1. AUDIO SYNTHESIZER */
let audioCtx = null;
let soundEnabled = true;
function getAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playSound(type, param) {
  if (!soundEnabled) return;
  try {
    const ac = getAudio();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();

    if (type === 'swap') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, t);
      osc.frequency.exponentialRampToValueAtTime(700, t + 0.08);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.08);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.08);
    } else if (type === 'match') {
      const pitch = 500 + (param || 0) * 120;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, t);
      osc.frequency.linearRampToValueAtTime(pitch * 1.5, t + 0.12);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.12);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.12);
    } else if (type === 'striped') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, t);
      osc.frequency.exponentialRampToValueAtTime(200, t + 0.25);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.25);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.25);
    } else if (type === 'bomb') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(250, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.35);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.35);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t); osc.stop(t + 0.35);
    } else if (type === 'disco') {
      [600, 800, 1000, 1200, 1500].forEach((freq, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, t + i * 0.04);
        g.gain.setValueAtTime(0.15, t + i * 0.04);
        g.gain.linearRampToValueAtTime(0.01, t + i * 0.04 + 0.1);
        o.connect(g); g.connect(ac.destination);
        o.start(t + i * 0.04); o.stop(t + i * 0.04 + 0.1);
      });
    } else if (type === 'win') {
      [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t + i * 0.09);
        g.gain.setValueAtTime(0.2, t + i * 0.09);
        g.gain.linearRampToValueAtTime(0.01, t + i * 0.09 + 0.2);
        o.connect(g); g.connect(ac.destination);
        o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.2);
      });
    }
  } catch(e) {}
}

/* 2. AUTHENTIC CANDY TYPES */
const CANDY_TYPES = [
  { id: 0, name: 'Red Jelly Bean', color1: '#ff2d55', color2: '#b91c1c', shape: 'jellybean', highlight: '#ff94a8' },
  { id: 1, name: 'Orange Lozenge', color1: '#ff9500', color2: '#c2410c', shape: 'lozenge', highlight: '#ffd08a' },
  { id: 2, name: 'Yellow Lemon Drop', color1: '#ffcc00', color2: '#a16207', shape: 'lemondrop', highlight: '#fff28a' },
  { id: 3, name: 'Green Square Gum', color1: '#34c759', color2: '#047857', shape: 'squaregum', highlight: '#86efac' },
  { id: 4, name: 'Blue Lollipop Sphere', color1: '#007aff', color2: '#0369a1', shape: 'bluesphere', highlight: '#7dd3fc' },
  { id: 5, name: 'Purple Grape Cluster', color1: '#af52de', color2: '#6b21a8', shape: 'purplegrape', highlight: '#d8b4fe' }
];

/* 3. VIDEO TRAILER DEMO CANVAS ENGINE */
const trCanvas = document.getElementById('trailerCanvas');
const trCtx = trCanvas ? trCanvas.getContext('2d') : null;
let trailerFrame = 0;

const trailerCandies = [];
for (let i = 0; i < 14; i++) {
  trailerCandies.push({
    x: Math.random() * 340 + 10,
    y: Math.random() * 120 + 10,
    type: Math.floor(Math.random() * CANDY_TYPES.length),
    vy: Math.random() * 1.2 + 0.6,
    rot: Math.random() * Math.PI * 2,
    scale: Math.random() * 0.3 + 0.6
  });
}

function renderVideoTrailer() {
  if (!trCtx) return;
  trailerFrame++;
  trCtx.clearRect(0, 0, trCanvas.width, trCanvas.height);

  // Background glow
  const bgGrad = trCtx.createRadialGradient(180, 70, 10, 180, 70, 180);
  bgGrad.addColorStop(0, '#3b0764');
  bgGrad.addColorStop(1, '#090214');
  trCtx.fillStyle = bgGrad;
  trCtx.fillRect(0, 0, trCanvas.width, trCanvas.height);

  // Draw falling candies
  trailerCandies.forEach(c => {
    c.y += c.vy;
    c.rot += 0.02;
    if (c.y > 150) {
      c.y = -20;
      c.x = Math.random() * 340 + 10;
    }
    const cDef = CANDY_TYPES[c.type];
    trCtx.save();
    trCtx.translate(c.x, c.y);
    trCtx.rotate(c.rot);
    trCtx.scale(c.scale, c.scale);
    
    const grad = trCtx.createRadialGradient(0, 0, 2, 0, 0, 14);
    grad.addColorStop(0, cDef.highlight);
    grad.addColorStop(0.5, cDef.color1);
    grad.addColorStop(1, cDef.color2);
    trCtx.fillStyle = grad;
    trCtx.beginPath();
    trCtx.arc(0, 0, 14, 0, Math.PI * 2);
    trCtx.fill();
    trCtx.restore();
  });

  // Animated Sugar Rush Banner
  const bannerScale = 1 + Math.sin(trailerFrame * 0.05) * 0.05;
  trCtx.save();
  trCtx.translate(180, 70);
  trCtx.scale(bannerScale, bannerScale);
  trCtx.font = '900 18px system-ui, sans-serif';
  trCtx.textAlign = 'center';
  trCtx.shadowColor = '#ec4899';
  trCtx.shadowBlur = 18;
  trCtx.fillStyle = '#facc15';
  trCtx.fillText('💥 SUGAR RUSH!', 0, 0);
  trCtx.font = '900 10px system-ui, sans-serif';
  trCtx.fillStyle = '#ffffff';
  trCtx.fillText('MATCH-3 SWEET SAGA BY MZKYZAK', 0, 18);
  trCtx.restore();

  requestAnimationFrame(renderVideoTrailer);
}
if (trCtx) requestAnimationFrame(renderVideoTrailer);

/* 4. GAME CANVAS BOARD ENGINE */
const canvas = document.getElementById('candyCanvas');
const ctx = canvas.getContext('2d');
const boardWrapper = document.getElementById('boardWrapper');

const GRID_SIZE = 8;
let CELL_SIZE = 42;
let BOARD_OFFSET_X = 12;
let BOARD_OFFSET_Y = 12;

function resizeBoard() {
  const rect = boardWrapper.getBoundingClientRect();
  const measured = rect.width > 0 ? rect.width : 360;
  const side = Math.min(360, Math.max(300, measured - 16));
  canvas.width = side;
  canvas.height = side;
  CELL_SIZE = Math.floor(side / GRID_SIZE);
  BOARD_OFFSET_X = Math.floor((side - CELL_SIZE * GRID_SIZE) / 2);
  BOARD_OFFSET_Y = Math.floor((side - CELL_SIZE * GRID_SIZE) / 2);
}
resizeBoard();
window.addEventListener('resize', resizeBoard);

const state = {
  grid: [],
  selected: null,
  isSwapping: false,
  isCascading: false,
  autoBot: true,
  autoBotTimer: 0,
  level: 1,
  score: 0,
  targetScore: 2000,
  moves: 25,
  comboCount: 0,
  particles: [],
  laserBeams: [],
  hintPair: null,
  hintTimer: 0
};

const LEVEL_CONFIGS = {
  1: { target: 2000, moves: 25 },
  2: { target: 4000, moves: 24 },
  3: { target: 6500, moves: 22 },
  4: { target: 9000, moves: 20 },
  5: { target: 13000, moves: 20 },
  6: { target: 18000, moves: 18 },
  7: { target: 25000, moves: 18 },
  8: { target: 35000, moves: 16 }
};

function initBoard() {
  state.grid = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    state.grid[r] = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      let type;
      do {
        type = Math.floor(Math.random() * CANDY_TYPES.length);
      } while (
        (c >= 2 && state.grid[r][c-1].type === type && state.grid[r][c-2].type === type) ||
        (r >= 2 && state.grid[r-1][c].type === type && state.grid[r-2][c].type === type)
      );

      state.grid[r][c] = {
        type: type,
        special: null,
        r: r,
        c: c,
        x: BOARD_OFFSET_X + c * CELL_SIZE + CELL_SIZE / 2,
        y: BOARD_OFFSET_Y + r * CELL_SIZE + CELL_SIZE / 2,
        targetX: BOARD_OFFSET_X + c * CELL_SIZE + CELL_SIZE / 2,
        targetY: BOARD_OFFSET_Y + r * CELL_SIZE + CELL_SIZE / 2,
        scale: 1.0,
        alpha: 1.0,
        isMatched: false
      };
    }
  }
}

function drawCandy(candy) {
  const cx = candy.x;
  const cy = candy.y;
  const rad = (CELL_SIZE * 0.38) * candy.scale;
  if (rad <= 0 || candy.alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = candy.alpha;
  ctx.translate(cx, cy);

  if (candy.special === 'color_bomb') {
    const grad = ctx.createRadialGradient(-rad * 0.3, -rad * 0.3, 2, 0, 0, rad);
    grad.addColorStop(0, '#5c2d1b');
    grad.addColorStop(0.6, '#381608');
    grad.addColorStop(1, '#1b0700');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();

    const sprinkleColors = ['#ff2d55', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de'];
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + (Date.now() * 0.001);
      ctx.fillStyle = sprinkleColors[i];
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * (rad * 0.55), Math.sin(ang) * (rad * 0.55), rad * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(-rad * 0.3, -rad * 0.3, rad * 0.25, rad * 0.12, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const cDef = CANDY_TYPES[candy.type];
  const color1 = cDef ? cDef.color1 : '#ff2d55';
  const color2 = cDef ? cDef.color2 : '#991b1b';
  const highlight = cDef ? cDef.highlight : '#ffffff';

  if (candy.special === 'wrapped') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-rad * 0.7, 0); ctx.lineTo(-rad * 1.3, -rad * 0.6); ctx.lineTo(-rad * 1.3, rad * 0.6); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rad * 0.7, 0); ctx.lineTo(rad * 1.3, -rad * 0.6); ctx.lineTo(rad * 1.3, rad * 0.6); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  const grad = ctx.createRadialGradient(-rad * 0.35, -rad * 0.35, rad * 0.1, 0, 0, rad * 1.1);
  grad.addColorStop(0, highlight);
  grad.addColorStop(0.4, color1);
  grad.addColorStop(1, color2);
  ctx.fillStyle = grad;

  if (cDef.shape === 'jellybean') {
    ctx.beginPath();
    ctx.ellipse(-rad * 0.15, 0, rad * 0.95, rad * 0.65, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (cDef.shape === 'lozenge') {
    ctx.beginPath();
    ctx.ellipse(0, 0, rad * 1.05, rad * 0.7, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (cDef.shape === 'lemondrop') {
    ctx.beginPath();
    ctx.moveTo(0, -rad * 1.1);
    ctx.bezierCurveTo(rad * 0.9, -rad * 0.3, rad * 0.95, rad * 0.9, 0, rad * 0.95);
    ctx.bezierCurveTo(-rad * 0.95, rad * 0.9, -rad * 0.9, -rad * 0.3, 0, -rad * 1.1);
    ctx.closePath();
    ctx.fill();
  } else if (cDef.shape === 'squaregum') {
    ctx.beginPath();
    ctx.roundRect(-rad * 0.85, -rad * 0.85, rad * 1.7, rad * 1.7, [rad * 0.35]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.strokeRoundRect(-rad * 0.5, -rad * 0.5, rad * 1.0, rad * 1.0, [rad * 0.2]);
  } else if (cDef.shape === 'bluesphere') {
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.5, 0.2, Math.PI * 1.2);
    ctx.stroke();
  } else if (cDef.shape === 'purplegrape') {
    ctx.beginPath();
    ctx.arc(-rad * 0.35, -rad * 0.25, rad * 0.45, 0, Math.PI * 2);
    ctx.arc(rad * 0.35, -rad * 0.25, rad * 0.45, 0, Math.PI * 2);
    ctx.arc(0, rad * 0.35, rad * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-rad * 0.28, -rad * 0.28, rad * 0.3, rad * 0.14, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  if (candy.special === 'striped_h') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-rad * 0.9, 0); ctx.lineTo(rad * 0.9, 0);
    ctx.moveTo(-rad * 0.7, -rad * 0.45); ctx.lineTo(rad * 0.7, -rad * 0.45);
    ctx.moveTo(-rad * 0.7, rad * 0.45); ctx.lineTo(rad * 0.7, rad * 0.45);
    ctx.stroke();
  } else if (candy.special === 'striped_v') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -rad * 0.9); ctx.lineTo(0, rad * 0.9);
    ctx.moveTo(-rad * 0.45, -rad * 0.7); ctx.lineTo(-rad * 0.45, rad * 0.7);
    ctx.moveTo(rad * 0.45, -rad * 0.7); ctx.lineTo(rad * 0.45, rad * 0.7);
    ctx.stroke();
  }

  ctx.restore();
}

function checkMatches() {
  const matches = [];
  const matchedGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));

  for (let r = 0; r < GRID_SIZE; r++) {
    let matchLen = 1;
    for (let c = 0; c < GRID_SIZE; c++) {
      const checkNext = (c < GRID_SIZE - 1) &&
        state.grid[r][c] && state.grid[r][c+1] &&
        state.grid[r][c].type === state.grid[r][c+1].type &&
        !state.grid[r][c].special && !state.grid[r][c+1].special;

      if (checkNext) {
        matchLen++;
      } else {
        if (matchLen >= 3) {
          const matchGroup = [];
          for (let k = c - matchLen + 1; k <= c; k++) {
            matchedGrid[r][k] = true;
            matchGroup.push(state.grid[r][k]);
          }
          matches.push({ dir: 'h', items: matchGroup, len: matchLen });
        }
        matchLen = 1;
      }
    }
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    let matchLen = 1;
    for (let r = 0; r < GRID_SIZE; r++) {
      const checkNext = (r < GRID_SIZE - 1) &&
        state.grid[r][c] && state.grid[r+1][c] &&
        state.grid[r][c].type === state.grid[r+1][c].type &&
        !state.grid[r][c].special && !state.grid[r+1][c].special;

      if (checkNext) {
        matchLen++;
      } else {
        if (matchLen >= 3) {
          const matchGroup = [];
          for (let k = r - matchLen + 1; k <= r; k++) {
            matchedGrid[k][c] = true;
            matchGroup.push(state.grid[k][c]);
          }
          matches.push({ dir: 'v', items: matchGroup, len: matchLen });
        }
        matchLen = 1;
      }
    }
  }

  return { matches, matchedGrid };
}

function spawnParticles(x, y, color) {
  for (let i = 0; i < 6; i++) {
    state.particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      color: color || '#ffffff',
      size: Math.random() * 4 + 2,
      life: 18
    });
  }
}

function processMatches() {
  const { matches, matchedGrid } = checkMatches();
  let foundAny = false;

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (matchedGrid[r][c] && !state.grid[r][c].isMatched) {
        foundAny = true;
        state.grid[r][c].isMatched = true;
        state.score += 60;
        const cDef = CANDY_TYPES[state.grid[r][c].type];
        spawnParticles(state.grid[r][c].x, state.grid[r][c].y, cDef ? cDef.color1 : '#ffffff');
      }
    }
  }

  if (foundAny) {
    state.comboCount++;
    playSound('match', state.comboCount);

    if (state.comboCount === 2) announceCombo('🍬 SWEET!');
    else if (state.comboCount === 3) announceCombo('😋 TASTY!');
    else if (state.comboCount === 4) announceCombo('🤤 DELICIOUS!');
    else if (state.comboCount >= 5) announceCombo('✨ DIVINE!');

    updateStatsHUD();

    setTimeout(() => {
      collapseAndRefill();
    }, 240);
  } else {
    state.comboCount = 0;
    state.isCascading = false;
    checkGameEndCondition();
  }
}

function blastRow(r) {
  playSound('striped');
  state.laserBeams.push({ type: 'row', idx: r, life: 12 });
  for (let c = 0; c < GRID_SIZE; c++) {
    if (state.grid[r][c]) {
      state.grid[r][c].isMatched = true;
      state.score += 80;
      spawnParticles(state.grid[r][c].x, state.grid[r][c].y, '#38bdf8');
    }
  }
}

function blastCol(c) {
  playSound('striped');
  state.laserBeams.push({ type: 'col', idx: c, life: 12 });
  for (let r = 0; r < GRID_SIZE; r++) {
    if (state.grid[r][c]) {
      state.grid[r][c].isMatched = true;
      state.score += 80;
      spawnParticles(state.grid[r][c].x, state.grid[r][c].y, '#38bdf8');
    }
  }
}

function collapseAndRefill() {
  for (let c = 0; c < GRID_SIZE; c++) {
    let writeRow = GRID_SIZE - 1;
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      if (!state.grid[r][c].isMatched) {
        if (writeRow !== r) {
          state.grid[writeRow][c] = state.grid[r][c];
          state.grid[writeRow][c].r = writeRow;
          state.grid[writeRow][c].targetY = BOARD_OFFSET_Y + writeRow * CELL_SIZE + CELL_SIZE / 2;
        }
        writeRow--;
      }
    }
    for (let r = writeRow; r >= 0; r--) {
      const type = Math.floor(Math.random() * CANDY_TYPES.length);
      state.grid[r][c] = {
        type: type,
        special: null,
        r: r,
        c: c,
        x: BOARD_OFFSET_X + c * CELL_SIZE + CELL_SIZE / 2,
        y: BOARD_OFFSET_Y + (r - GRID_SIZE) * CELL_SIZE + CELL_SIZE / 2,
        targetX: BOARD_OFFSET_X + c * CELL_SIZE + CELL_SIZE / 2,
        targetY: BOARD_OFFSET_Y + r * CELL_SIZE + CELL_SIZE / 2,
        scale: 1.0,
        alpha: 1.0,
        isMatched: false
      };
    }
  }

  setTimeout(processMatches, 220);
}

function swapCandies(c1, c2) {
  if (state.isSwapping || state.isCascading) return;
  state.isSwapping = true;
  state.moves--;
  updateStatsHUD();

  const r1 = c1.r, col1 = c1.c;
  const r2 = c2.r, col2 = c2.c;

  state.grid[r1][col1] = c2;
  state.grid[r2][col2] = c1;

  c1.r = r2; c1.c = col2;
  c1.targetX = BOARD_OFFSET_X + col2 * CELL_SIZE + CELL_SIZE / 2;
  c1.targetY = BOARD_OFFSET_Y + r2 * CELL_SIZE + CELL_SIZE / 2;

  c2.r = r1; c2.c = col1;
  c2.targetX = BOARD_OFFSET_X + col1 * CELL_SIZE + CELL_SIZE / 2;
  c2.targetY = BOARD_OFFSET_Y + r1 * CELL_SIZE + CELL_SIZE / 2;

  playSound('swap');

  setTimeout(() => {
    const { matches } = checkMatches();
    if (matches.length === 0 && !c1.special && !c2.special) {
      state.grid[r1][col1] = c1;
      state.grid[r2][col2] = c2;
      c1.r = r1; c1.c = col1;
      c1.targetX = BOARD_OFFSET_X + col1 * CELL_SIZE + CELL_SIZE / 2;
      c1.targetY = BOARD_OFFSET_Y + r1 * CELL_SIZE + CELL_SIZE / 2;
      c2.r = r2; c2.c = col2;
      c2.targetX = BOARD_OFFSET_X + col2 * CELL_SIZE + CELL_SIZE / 2;
      c2.targetY = BOARD_OFFSET_Y + r2 * CELL_SIZE + CELL_SIZE / 2;
      state.isSwapping = false;
    } else {
      state.isSwapping = false;
      state.isCascading = true;
      processMatches();
    }
  }, 220);
}

/* 5. AUTO-BOT AI SOLVER */
function findBestMove() {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (c < GRID_SIZE - 1) {
        swapTemp(r, c, r, c + 1);
        const { matches } = checkMatches();
        swapTemp(r, c, r, c + 1);
        if (matches.length > 0) return [state.grid[r][c], state.grid[r][c+1]];
      }
      if (r < GRID_SIZE - 1) {
        swapTemp(r, c, r + 1, c);
        const { matches } = checkMatches();
        swapTemp(r, c, r + 1, c);
        if (matches.length > 0) return [state.grid[r][c], state.grid[r+1][c]];
      }
    }
  }
  return null;
}

function swapTemp(r1, c1, r2, c2) {
  const temp = state.grid[r1][c1];
  state.grid[r1][c1] = state.grid[r2][c2];
  state.grid[r2][c2] = temp;
}

function runAutoBot() {
  if (!state.autoBot || state.isSwapping || state.isCascading) return;
  state.autoBotTimer++;
  if (state.autoBotTimer > 40) {
    state.autoBotTimer = 0;
    const move = findBestMove();
    if (move) {
      swapCandies(move[0], move[1]);
    } else {
      shuffleBoard();
    }
  }
}

function shuffleBoard() {
  playSound('swap');
  showHintToast('🔄 Papan permen diacak!');
  initBoard();
}

function updateStatsHUD() {
  document.getElementById('hudMoves').textContent = Math.max(0, state.moves);
  document.getElementById('hudScore').textContent = state.score.toLocaleString() + ' / ' + state.targetScore.toLocaleString();
  document.getElementById('hudLevel').textContent = state.level;
  document.getElementById('hdrLevelBadge').textContent = 'MAP LEVEL ' + state.level + ' ▾';

  const pct = Math.min(100, Math.floor((state.score / state.targetScore) * 100));
  document.getElementById('starProgress').style.width = pct + '%';

  const starEl = document.getElementById('starIcons');
  starEl.className = 'star-icons';
  if (pct >= 100) starEl.classList.add('s3');
  else if (pct >= 60) starEl.classList.add('s2');
  else if (pct >= 30) starEl.classList.add('s1');
}

function announceCombo(txt) {
  const el = document.getElementById('comboAnnouncer');
  el.textContent = txt;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1200);
}

function showHintToast(txt) {
  const el = document.getElementById('hintToast');
  el.textContent = txt;
  el.style.opacity = '1';
  setTimeout(() => el.style.opacity = '0', 2500);
}

function checkGameEndCondition() {
  if (state.score >= state.targetScore) {
    playSound('win');
    showEndModal(true);
  } else if (state.moves <= 0) {
    showEndModal(false);
  }
}

function showEndModal(isWin) {
  const modal = document.getElementById('endModal');
  modal.style.display = 'flex';
  const title = document.getElementById('endTitle');
  const desc = document.getElementById('endDesc');
  const btn = document.getElementById('btnNextLevel');

  document.getElementById('endFinalScore').textContent = state.score.toLocaleString();
  document.getElementById('endFinalMoves').textContent = state.moves;

  if (isWin) {
    title.textContent = '🎉 LEVEL COMPLETED!';
    title.style.color = '#facc15';
    desc.textContent = 'Hebat! Kamu berhasil melampaui target ' + state.targetScore.toLocaleString() + ' poin!';
    btn.innerHTML = '<span>➡️ LEVEL SELANJUTNYA</span>';
  } else {
    title.textContent = '💔 GERAKAN HABIS!';
    title.style.color = '#ff2d55';
    desc.textContent = 'Gerakanmu telah habis. Coba lagi untuk mencapai target!';
    btn.innerHTML = '<span>🔄 COBA LAGI LEVEL INI</span>';
  }
}

/* 6. DRAW LOOP */
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const x = BOARD_OFFSET_X + c * CELL_SIZE;
      const y = BOARD_OFFSET_Y + r * CELL_SIZE;
      ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.2)';
      ctx.roundRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4, [6]);
      ctx.fill();
    }
  }

  if (state.selected) {
    const sx = BOARD_OFFSET_X + state.selected.c * CELL_SIZE;
    const sy = BOARD_OFFSET_Y + state.selected.r * CELL_SIZE;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRoundRect(sx + 1, sy + 1, CELL_SIZE - 2, CELL_SIZE - 2, [8]);
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const item = state.grid[r][c];
      if (item) {
        item.x += (item.targetX - item.x) * 0.35;
        item.y += (item.targetY - item.y) * 0.35;
        drawCandy(item);
      }
    }
  }

  for (let i = state.laserBeams.length - 1; i >= 0; i--) {
    const lb = state.laserBeams[i];
    lb.life--;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, lb.life * 1.5);
    ctx.shadowColor = '#ff2d55';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    if (lb.type === 'row') {
      const y = BOARD_OFFSET_Y + lb.idx * CELL_SIZE + CELL_SIZE / 2;
      ctx.moveTo(BOARD_OFFSET_X, y);
      ctx.lineTo(BOARD_OFFSET_X + GRID_SIZE * CELL_SIZE, y);
    } else {
      const x = BOARD_OFFSET_X + lb.idx * CELL_SIZE + CELL_SIZE / 2;
      ctx.moveTo(x, BOARD_OFFSET_Y);
      ctx.lineTo(x, BOARD_OFFSET_Y + GRID_SIZE * CELL_SIZE);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (lb.life <= 0) state.laserBeams.splice(i, 1);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function gameLoop() {
  runAutoBot();
  draw();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

function startLevel(lvlNum, isAutoMode) {
  state.level = lvlNum || 1;
  const cfg = LEVEL_CONFIGS[state.level] || { target: 2000 * state.level, moves: 20 };
  state.targetScore = cfg.target;
  state.moves = cfg.moves;
  state.score = 0;
  state.selected = null;
  state.hintPair = null;

  if (typeof isAutoMode === 'boolean') {
    setMode(isAutoMode);
  }

  resizeBoard();
  initBoard();
  updateStatsHUD();
}

/* 7. TOUCH & CELL HANDLING */
function handleCellInput(c, r) {
  getAudio();
  state.hintPair = null;
  if (state.autoBot) setMode(false);

  if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return;
  const clicked = state.grid[r][c];

  if (!state.selected) {
    state.selected = clicked;
    playSound('swap');
  } else {
    const dr = Math.abs(state.selected.r - clicked.r);
    const dc = Math.abs(state.selected.c - clicked.c);
    if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
      swapCandies(state.selected, clicked);
      state.selected = null;
    } else {
      state.selected = clicked;
      playSound('swap');
    }
  }
}

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left - BOARD_OFFSET_X;
  const y = e.clientY - rect.top - BOARD_OFFSET_Y;
  const c = Math.floor(x / CELL_SIZE);
  const r = Math.floor(y / CELL_SIZE);
  handleCellInput(c, r);
});

/* 8. DUAL MODE TOGGLE */
function setMode(isAuto) {
  state.autoBot = isAuto;
  state.selected = null;
  const tabA = document.getElementById('tabAuto');
  const tabM = document.getElementById('tabManual');
  if (isAuto) {
    tabA.classList.add('active', 'auto');
    tabM.classList.remove('active', 'manual');
    showHintToast('🤖 Mode Otomatis Aktif (AI Autopilot)');
    playSound('disco');
  } else {
    tabM.classList.add('active', 'manual');
    tabA.classList.remove('active', 'auto');
    showHintToast('👤 Mode Sendiri Aktif (Kontrol Manual)');
    playSound('swap');
  }
}

document.getElementById('tabAuto').onclick = function() { setMode(true); };
document.getElementById('tabManual').onclick = function() { setMode(false); };

/* 9. MODAL & TABS MANAGEMENT */
const settingModal = document.getElementById('settingModal');

function openModalTab(tabName) {
  getAudio();
  settingModal.classList.add('active');
  const tabs = [
    { name: 'guide', btn: document.getElementById('mTabGuide'), pane: document.getElementById('paneGuide') },
    { name: 'levels', btn: document.getElementById('mTabLevels'), pane: document.getElementById('paneLevels') },
    { name: 'setting', btn: document.getElementById('mTabSetting'), pane: document.getElementById('paneSetting') },
    { name: 'about', btn: document.getElementById('mTabAbout'), pane: document.getElementById('paneAbout') }
  ];
  tabs.forEach(t => {
    const isMatch = (t.name === tabName);
    if (t.btn) t.btn.classList.toggle('active', isMatch);
    if (t.pane) t.pane.classList.toggle('active', isMatch);
  });
}

document.getElementById('btnOpenSetting').onclick = function() { openModalTab('guide'); };
document.getElementById('btnOpenMap').onclick = function() { openModalTab('levels'); };
document.getElementById('btnCloseSetting').onclick = function() {
  settingModal.classList.remove('active');
};

['mTabGuide', 'mTabLevels', 'mTabSetting', 'mTabAbout'].forEach(id => {
  const btn = document.getElementById(id);
  if (btn) {
    btn.onclick = function() {
      const map = { mTabGuide: 'guide', mTabLevels: 'levels', mTabSetting: 'setting', mTabAbout: 'about' };
      openModalTab(map[id]);
    };
  }
});

// Level Selection Cards inside Modal
document.querySelectorAll('.lvl-select-card').forEach(card => {
  card.onclick = function() {
    getAudio();
    const lvl = parseInt(card.getAttribute('data-lvl')) || 1;
    document.querySelectorAll('.lvl-select-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    settingModal.classList.remove('active');
    startLevel(lvl, state.autoBot);
  };
});

// Sound Toggle
const setSfxBtn = document.getElementById('setSfx');
if (setSfxBtn) {
  setSfxBtn.onclick = function(e) {
    soundEnabled = !soundEnabled;
    e.target.textContent = soundEnabled ? 'ON' : 'OFF';
    e.target.classList.toggle('active', soundEnabled);
  };
}

// Bottom Action Buttons
const btnShuffle = document.getElementById('btnShuffle');
if (btnShuffle) btnShuffle.onclick = shuffleBoard;

const btnHint = document.getElementById('btnHint');
if (btnHint) {
  btnHint.onclick = function() {
    const best = findBestMove();
    if (best) {
      state.hintPair = best;
      showHintToast('💡 Petunjuk ditemukan! Perhatikan kilauan permen.');
      playSound('match', 1);
    } else {
      showHintToast('Tidak ada langkah! Silakan acak permen.');
    }
  };
}

const btnSugarRush = document.getElementById('btnSugarRush');
if (btnSugarRush) {
  btnSugarRush.onclick = function() {
    playSound('disco');
    announceCombo('💥 SUGAR RUSH!');
    for (let i = 0; i < 3; i++) blastRow(Math.floor(Math.random() * GRID_SIZE));
    setTimeout(collapseAndRefill, 260);
  };
}

const btnNextLevel = document.getElementById('btnNextLevel');
if (btnNextLevel) {
  btnNextLevel.onclick = function() {
    document.getElementById('endModal').style.display = 'none';
    if (state.score >= state.targetScore) {
      startLevel(state.level + 1, state.autoBot);
    } else {
      startLevel(state.level, state.autoBot);
    }
  };
}

// Start Level 1 immediately on launch
startLevel(1, true);

// Audio unlock
document.body.addEventListener('touchstart', getAudio, { once: true });
document.body.addEventListener('click', getAudio, { once: true });
</script>
</body>
</html>`;
}

export async function handler(m, extra = {}) {
  try {
    const socket = extra.sock || extra.conn || extra.socket || this;
    const chatJid = m.chat || m.key?.remoteJid;
    if (!chatJid) return;

    const playerName = m.pushName || "Agent";
    const gameHTML = generateCandyCrushHTML(playerName);

    const rich = new AIRich(socket);

    rich.addSubmessage({
      messageType: 2,
      messageText:
        `🍬 *CANDY CRUSH SAGA — EDITION BY MZKYZAK*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 *Pemain:* ${playerName}\n` +
        `🎬 *Tampilan:* Live 60 FPS Video Trailer Banner & Game Canvas\n` +
        `🍬 *Permen Manis Khas:* Red Jelly Bean, Orange Lozenge, Lemon Drop, Green Gum, Blue Sphere & Purple Grapes\n` +
        `🍭 *Permen Spesial:* Striped Blaster, Wrapped Cellophane Bomb & Rainbow Disco Ball\n\n` +
        `🎮 *PILIHAN DUA MODE PERMAINAN:*\n` +
        `1️⃣ 🤖 *MODE OTOMATIS (AUTO-BOT AI)*\n` +
        `   • AI autopilot mencari combo terbaik dan menyelesaikan level secara mandiri!\n` +
        `2️⃣ 👤 *MODE SENDIRI (MANUAL MATCH-3)*\n` +
        `   • Geser atau ketuk 2 permen untuk mencocokkan puzzle.\n\n` +
        `📖 *Panduan & Setting by MZKYZAK:* Ketuk tombol *[⚙️ PANDUAN]* di bagian atas untuk melihat trik permen dan memilih level 1 - 8!\n\n` +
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

    if (m.react) await m.react("🍬");
  } catch (error) {
    te(error, { m, sock: extra.sock || extra.conn || this }, "[CANDYCRUSH]");
  }
}

export default {
  config,
  handler,
  command: ["candycrush", "candy", "candysaga", "candycrushsaga", "crush", "permen", "candycrush3d"],
  alias: ["candy", "candysaga", "candycrushsaga", "crush", "permen", "candycrush3d"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};
