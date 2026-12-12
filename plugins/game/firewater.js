/**
 * 🔥💧 FIREBOY & WATERGIRL — AUTHENTIC FOREST TEMPLE EDITION
 * 100% Faithful to Original Mechanics & Design System by MZKYZAK
 * 
 * Major Fixes & Enhancements:
 * 1. 🎬 Zero Black Preview Bug on Startup: Clean authentic title screen; game loop starts ONLY on play!
 * 2. 🏛️ Interactive Switches & Buttons: Standing on buttons opens gates so partners pass through; stone boulders can weigh down buttons!
 * 3. 🤖 Smart Cooperative Bot AI: Coordinates button holding, boulder pushing, gem collecting, and door entering without getting stuck!
 * 4. 🔊 Full Web Audio API Synthesizer: Sound effects for jumps, gems, levers, stone doors closing, and ambient BGM!
 * 5. 🎮 Seamless Controls: Dual Touch D-Pad with pointer capture + Full PC Keyboard (Arrows for Fireboy, WASD for Watergirl, Space for switch).
 * 6. 🗺️ 30 Clean Levels: Pure authentic Forest Temple puzzles with zero annoying projectile shooters!
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const config = {
  name: "firewater",
  alias: ["fireboy", "fbwg", "watergirl", "fireboywatergirl", "fireboyandwatergirl", "firewatergame"],
  command: ["firewater", "fireboy", "fbwg", "watergirl", "fireboywatergirl", "fireboyandwatergirl", "firewatergame"],
  category: "game",
  description: "Fireboy & Watergirl - 30 Level Kuil Hutan dengan suara, kontrol keyboard/touch & rumah tutupan by MZKYZAK",
  usage: ".firewater",
  example: ".firewater",
  cooldown: 2,
  energi: 0,
  isEnabled: true,
  isOwner: false,
};

function generateFirewaterHTML(playerName = "Agent") {
  const safeName = String(playerName || "Agent").replace(/["'<>&]/g, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<title>🔥💧 FIREBOY & WATERGIRL — ${safeName}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}

html,body{
  width:100%;min-height:100%;
  font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
  color:#f1f5f9;background:#05070e;
  display:flex;justify-content:center;align-items:flex-start;
  overflow-x:hidden;touch-action:manipulation;
  padding:env(safe-area-inset-top, 6px) env(safe-area-inset-right, 6px) env(safe-area-inset-bottom, 8px) env(safe-area-inset-left, 6px);
}

#app{
  width:100%;max-width:540px;min-height:580px;
  background:radial-gradient(ellipse at top,#12192c 0%,#080c16 60%,#04060b 100%);
  position:relative;overflow:visible;
  border-radius:18px;border:1.5px solid rgba(56,189,248,0.35);
  box-shadow:0 0 35px rgba(56,189,248,0.2), 0 20px 50px rgba(0,0,0,0.85);
  display:flex;flex-direction:column;
}

/* ===== 1. MENU SCREEN (CLEAN, NO BLACK PREVIEW BUG) ===== */
#menuScreen{
  width:100%;min-height:580px;
  background:radial-gradient(circle at 50% 20%,#18233c 0%,#09101f 70%,#03060d 100%);
  display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  padding:20px 16px;
}
.menu-brand{text-align:center;margin-top:6px}
.menu-title{
  font-size:30px;font-weight:900;letter-spacing:1px;
  background:linear-gradient(135deg,#ff4500 0%,#ff8c00 45%,#00d4ff 55%,#0088ff 100%);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 0 20px rgba(255,100,0,0.45));
}
.menu-sub{font-size:11px;font-weight:800;color:#94a3b8;letter-spacing:2px;text-transform:uppercase;margin-top:4px}
.menu-author{font-size:10px;color:#38bdf8;font-weight:700;letter-spacing:1.5px;margin-top:2px}

/* Temple Art Banner */
.temple-art-box{
  width:100%;max-width:380px;height:165px;
  border-radius:14px;border:1.5px solid rgba(56,189,248,0.4);
  background:linear-gradient(180deg,#0a1324 0%,#040812 100%);
  box-shadow:0 8px 25px rgba(0,0,0,0.7),inset 0 0 25px rgba(0,0,0,0.9);
  position:relative;margin:10px 0;display:flex;align-items:center;justify-content:center;
  overflow:hidden;
}
.temple-arch{
  position:absolute;inset:12px;border:2px solid rgba(245,158,11,0.5);
  border-radius:12px 12px 0 0;border-bottom:none;pointer-events:none;
}
.temple-hero-wrap{display:flex;align-items:center;justify-content:center;gap:45px;z-index:2}
.hero-emblem{
  display:flex;flex-direction:column;align-items:center;gap:6px;
  animation:floatHero 2.5s ease-in-out infinite alternate;
}
.hero-emblem.water{animation-delay:-1.2s}
@keyframes floatHero{
  0%{transform:translateY(0)}
  100%{transform:translateY(-8px)}
}
.hero-avatar{
  width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:32px;box-shadow:0 0 20px rgba(0,0,0,0.8);
}
.hero-avatar.fire{background:radial-gradient(circle,#fb923c,#9a3412);border:2px solid #ffaa44;box-shadow:0 0 25px rgba(255,69,0,0.6)}
.hero-avatar.water{background:radial-gradient(circle,#38bdf8,#0369a1);border:2px solid #7dd3fc;box-shadow:0 0 25px rgba(0,212,255,0.6)}
.hero-tag{font-size:11px;font-weight:900;letter-spacing:1px}

/* Mode Selection Cards */
.mode-picker-card{
  width:100%;max-width:380px;background:#0d1527;border:1.5px solid #23334d;
  border-radius:12px;padding:8px 10px;margin-bottom:8px;
}
.mode-picker-title{font-size:11px;font-weight:800;color:#94a3b8;margin-bottom:6px;text-transform:uppercase;letter-spacing:1px;text-align:center}
.mode-opts{display:flex;gap:6px}
.mode-opt{
  flex:1;padding:8px 4px;border-radius:8px;border:1px solid #334155;background:#131c30;
  color:#94a3b8;font-size:11px;font-weight:900;cursor:pointer;text-align:center;
  transition:all .15s ease;
}
.mode-opt.selected{
  background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;border-color:#38bdf8;
  box-shadow:0 0 12px rgba(56,189,248,0.4);
}

.menu-actions{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:4px}
.menu-btn{
  width:92%;max-width:340px;padding:12px 16px;border:none;border-radius:14px;
  font-size:13.5px;font-weight:900;cursor:pointer;
  letter-spacing:1px;text-transform:uppercase;
  transition:all .15s ease;display:flex;align-items:center;justify-content:center;gap:8px;
  box-shadow:0 4px 14px rgba(0,0,0,0.5);
}
.menu-btn:active{transform:scale(.96)}
.menu-btn.play{
  background:linear-gradient(135deg,#ff4500,#ff8c00);color:#fff;
  border:1.5px solid #ffaa44;box-shadow:0 4px 20px rgba(255,69,0,0.45);
}
.menu-btn.guide{
  background:linear-gradient(135deg,#0284c7,#02479e);color:#fff;
  border:1.5px solid #38bdf8;box-shadow:0 4px 20px rgba(56,189,248,0.35);
}
.menu-btn.levels{
  background:linear-gradient(135deg,#059669,#047857);color:#fff;
  border:1.5px solid #34d399;box-shadow:0 4px 20px rgba(16,185,129,0.35);
}

/* ===== 2. LEVEL SELECT SCREEN ===== */
#levelScreen{
  width:100%;min-height:580px;display:none;
  background:radial-gradient(circle at 50% 10%,#131c30 0%,#090e1a 100%);
  flex-direction:column;padding:14px;overflow-y:auto;max-height:85vh;
  -webkit-overflow-scrolling:touch;
}
.lvl-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.lvl-title{font-size:16px;font-weight:900;color:#38bdf8;display:flex;align-items:center;gap:6px}
.back-btn{
  background:#1e293b;border:1px solid #475569;color:#fff;
  border-radius:10px;padding:6px 12px;font-size:12px;font-weight:800;
  cursor:pointer;
}

.lvl-filter-bar{
  display:flex;gap:4px;margin-bottom:10px;background:#0b111e;
  padding:4px;border-radius:10px;border:1px solid #1e293b;
}
.lvl-filter-tab{
  flex:1;padding:6px 2px;font-size:10px;font-weight:800;border:none;border-radius:8px;
  background:#141d2f;color:#94a3b8;cursor:pointer;transition:all .15s ease;text-align:center;
}
.lvl-filter-tab.active{
  background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;box-shadow:0 0 8px rgba(56,189,248,0.4);
}

.level-grid{
  display:grid;grid-template-columns:repeat(5, 1fr);gap:6px;
  padding-bottom:50px;
}
.level-card{
  background:linear-gradient(180deg,#182337,#0f1624);
  border:1.5px solid #2d3f5e;border-radius:10px;padding:7px 2px;
  cursor:pointer;text-align:center;transition:all .15s ease;
  box-shadow:0 3px 8px rgba(0,0,0,0.4);display:flex;flex-direction:column;align-items:center;
}
.level-card:active{transform:scale(.92)}
.level-card.unlocked{border-color:#38bdf8;box-shadow:0 0 8px rgba(56,189,248,0.2)}
.level-card.selected{border-color:#f59e0b;box-shadow:0 0 14px rgba(245,158,11,0.5);background:#1e293b}
.level-card .lvl-num{font-size:16px;font-weight:900;color:#f59e0b}
.level-card .lvl-tag{font-size:8px;font-weight:800;color:#38bdf8;margin-top:1px;text-transform:uppercase}

/* ===== 3. GUIDE MODAL ===== */
#guideModal{
  position:fixed;inset:0;z-index:999999;display:none;
  background:rgba(2,6,15,0.96);backdrop-filter:blur(14px);
  flex-direction:column;padding:16px;overflow-y:auto;
}
.guide-card{
  background:#0b111e;border:1.5px solid #38bdf8;border-radius:16px;
  padding:16px;box-shadow:0 0 30px rgba(56,189,248,0.3);max-width:480px;margin:auto;
}
.guide-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #1e293b;padding-bottom:8px}
.guide-header h2{font-size:17px;font-weight:900;color:#38bdf8}
.guide-body{font-size:12px;color:#cbd5e1;line-height:1.6}
.guide-item{background:#121a2c;border:1px solid #22324e;border-radius:10px;padding:9px;margin-bottom:8px}
.guide-item b{color:#38bdf8}

/* ===== 4. IN-GAME HUD & MODE SWITCH BAR (HIDDEN IN MENU) ===== */
#inGameHeader{
  display:none;flex-direction:column;width:100%;
}
#modeSelector{
  display:flex;gap:4px;padding:6px 8px;background:#090e18;border-bottom:1.5px solid #1e293b;
  align-items:center;
}
.mode-tab{
  flex:1;padding:7px 4px;border:none;border-radius:8px;
  font-size:11px;font-weight:900;cursor:pointer;
  background:#141d2f;color:#94a3b8;transition:all .15s ease;
  text-align:center;white-space:nowrap;
}
.mode-tab.active{
  background:linear-gradient(135deg,#0284c7,#0369a1);
  color:#fff;box-shadow:0 0 10px rgba(56,189,248,0.4);
}
.sound-btn{
  background:#1e293b;border:1px solid #475569;color:#fff;
  border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer;
}

#gameHUD{
  padding:8px 12px;background:#0b1220;border-bottom:1.5px solid #1e293b;
}
.hud-top{display:flex;justify-content:space-between;align-items:center}
.hud-title{font-size:13px;font-weight:900;color:#f8fafc;display:flex;align-items:center;gap:6px}
.hud-gems{display:flex;gap:12px;font-size:12px;font-weight:800}
.gem-badge{
  display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:6px;
  background:#111927;border:1px solid #23334d;
}
.gem-badge.fire{color:#ff6b35;border-color:rgba(255,107,53,0.4)}
.gem-badge.water{color:#38bdf8;border-color:rgba(56,189,248,0.4)}

.hud-bot-status{
  font-size:10.5px;color:#38bdf8;margin-top:4px;text-align:center;font-weight:700;
}

/* ===== 5. GAME CANVAS VIEWPORT ===== */
#gameArea{
  position:relative;width:100%;background:#03060c;overflow:hidden;display:none;
}
#gameCanvas{
  width:100%;height:auto;display:block;aspect-ratio:700/480;background:#060a12;
}

#doorCloseNotice{
  position:absolute;top:14px;left:50%;transform:translateX(-50%);
  background:rgba(2,6,15,0.92);border:1.5px solid #38bdf8;
  padding:7px 16px;border-radius:20px;font-size:12.5px;font-weight:900;
  color:#38bdf8;display:none;z-index:40;box-shadow:0 0 20px rgba(56,189,248,0.6);
  white-space:nowrap;
}

/* ===== 6. CONTROLS ===== */
#controls{
  display:none;padding:8px 10px 10px;background:#070b14;
  border-top:1.5px solid #1e293b;flex-direction:column;gap:6px;
}
.ctrl-switch-bar{display:flex;justify-content:space-between;align-items:center;padding:0 4px}
.btn-switch-char{
  flex:1;margin:0 4px;padding:8px 12px;border-radius:10px;font-size:12px;font-weight:900;
  cursor:pointer;border:1.5px solid #38bdf8;background:#0f172a;color:#fff;
  box-shadow:0 3px 0 #070d14;transition:all .12s ease;
}
.btn-switch-char.active-fb{background:linear-gradient(135deg,#c2410c,#9a3412);border-color:#ff6b35}
.btn-switch-char.active-wg{background:linear-gradient(135deg,#0284c7,#0369a1);border-color:#38bdf8}

.ctrl-dpad-row{display:flex;justify-content:space-between;gap:8px;width:100%}
.dpad-group{
  flex:1;background:#0e1524;border:1.5px solid #23334d;border-radius:14px;
  padding:6px;display:flex;flex-direction:column;align-items:center;
}
.dpad-group.active-group{border-color:#38bdf8;box-shadow:0 0 10px rgba(56,189,248,0.3)}
.dpad-label{font-size:10px;font-weight:900;margin-bottom:4px;letter-spacing:.5px}
.dpad-btns{display:flex;gap:6px}
.c-btn{
  width:46px;height:46px;border-radius:12px;border:1.5px solid #334155;
  background:linear-gradient(180deg,#1e293b,#0f172a);color:#fff;
  font-size:18px;font-weight:900;display:flex;align-items:center;justify-content:center;
  cursor:pointer;touch-action:none;box-shadow:0 4px 0 #070d14;
  transition:all .1s ease;
}
.c-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #070d14}
.c-btn.fb{border-color:#ea580c;color:#fdba74}
.c-btn.wg{border-color:#0284c7;color:#93c5fd}

/* Overlays */
.game-overlay{
  position:absolute;inset:0;z-index:900;display:none;
  flex-direction:column;align-items:center;justify-content:center;
  background:rgba(2,6,15,0.92);backdrop-filter:blur(8px);
  padding:20px;text-align:center;
}
.ov-title{font-size:26px;font-weight:900;margin-bottom:8px}
.ov-btn{
  padding:12px 28px;border-radius:12px;border:none;font-size:13px;font-weight:900;
  cursor:pointer;margin-top:10px;box-shadow:0 4px 15px rgba(0,0,0,0.6);
}
</style>
</head>
<body>

<div id="app">

  <!-- ═══ 1. MENU SCREEN ═══ -->
  <div id="menuScreen">
    <div class="menu-brand">
      <div class="menu-title">🔥 FIREBOY & WATERGIRL 💧</div>
      <div class="menu-sub">THE FOREST TEMPLE — KUIL HUTAN KUNO</div>
      <div class="menu-author">BY MZKYZAK • 30 LEVEL LENGKAP & SISTEM PUZZLE ASLI</div>
    </div>

    <!-- Temple Art Hero Display -->
    <div class="temple-art-box">
      <div class="temple-arch"></div>
      <div class="temple-hero-wrap">
        <div class="hero-emblem fire">
          <div class="hero-avatar fire">🔥</div>
          <div class="hero-tag" style="color:#fdba74">FIREBOY</div>
        </div>
        <div style="font-size:24px;color:#94a3b8;font-weight:900">⚔️</div>
        <div class="hero-emblem water">
          <div class="hero-avatar water">💧</div>
          <div class="hero-tag" style="color:#93c5fd">WATERGIRL</div>
        </div>
      </div>
    </div>

    <!-- Mode Selector Before Launch -->
    <div class="mode-picker-card">
      <div class="mode-picker-title">PILIH MODE BERMAIN:</div>
      <div class="mode-opts">
        <button class="mode-opt selected" id="optAuto" onclick="selectInitialMode('auto')">🤖 SMART BOT</button>
        <button class="mode-opt" id="optSwitch" onclick="selectInitialMode('switch')">🎮 1-P SWITCH</button>
        <button class="mode-opt" id="optDual" onclick="selectInitialMode('dual')">👥 2-P DUAL</button>
      </div>
    </div>

    <!-- Menu Actions -->
    <div class="menu-actions">
      <button class="menu-btn play" onclick="startCurrentMode()">▶ MULAI PERMAINAN</button>
      <button class="menu-btn levels" onclick="showLevelSelect()">🗺️ PILIH LEVEL (1-30)</button>
      <button class="menu-btn guide" onclick="showGuide()">📖 CARA MAIN & PANDUAN</button>
    </div>
  </div>

  <!-- ═══ 2. LEVEL SELECT SCREEN (30 LEVELS) ═══ -->
  <div id="levelScreen">
    <div class="lvl-header">
      <div class="lvl-title">🗺️ MAP KUIL HUTAN (30 LEVEL)</div>
      <button class="back-btn" onclick="backToMenu()">← MENU</button>
    </div>

    <div class="lvl-filter-bar">
      <button class="lvl-filter-tab active" id="fltAll" onclick="filterLevels('all')">SEMUA (1-30)</button>
      <button class="lvl-filter-tab" id="flt1" onclick="filterLevels('1-10')">KUIL 1 - 10</button>
      <button class="lvl-filter-tab" id="flt2" onclick="filterLevels('11-20')">KUIL 11 - 20</button>
      <button class="lvl-filter-tab" id="flt3" onclick="filterLevels('21-30')">KUIL 21 - 30 🔥</button>
    </div>

    <div class="level-grid" id="levelGrid"></div>
  </div>

  <!-- ═══ 3. GUIDE MODAL ═══ -->
  <div id="guideModal">
    <div class="guide-card">
      <div class="guide-header">
        <h2>📖 PANDUAN ASLI FIREBOY & WATERGIRL</h2>
        <button class="back-btn" onclick="closeGuide()">✕ TUTUP</button>
      </div>
      <div class="guide-body">
        <div class="guide-item">
          <b>🏛️ RUMAH PINTU TUTUPAN:</b><br>
          • <b>Rumah Merah 🔥</b> untuk Fireboy.<br>
          • <b>Rumah Biru 💧</b> untuk Watergirl.<br>
          Saat kedua karakter telah berada di dalam rumahnya masing-masing, pintu gerbang batu kuil otomatis meluncur turun <b>MENUTUP RAPAT (TUTUPAN)</b> dengan fanfare kemenangan!
        </div>
        <div class="guide-item">
          <b>🔘 TOMBOL LANTAI & TUAS (LEVERS & BUTTONS):</b><br>
          • <b>Tombol Lantai (Pelat Tekan):</b> Injak tombol untuk membuka gerbang geser. Saat diinjak, gerbang terbuka agar teman bisa lewat. Letakkan <b>Kotak Batu Kuil</b> di atas tombol agar gerbang terbuka permanen!<br>
          • <b>Tuas Dinding:</b> Tabrak atau lewati tuas untuk menggerakkan lift vertikal naik atau turun.
        </div>
        <div class="guide-item">
          <b>⌨️ KONTROL KEYBOARD & TOUCH:</b><br>
          • <b>Fireboy:</b> Tombol Panah (◀ ▲ ▶) atau D-Pad Kiri.<br>
          • <b>Watergirl:</b> Tombol (W, A, D) atau D-Pad Kanan.<br>
          • <b>Spasi / E:</b> Berganti karakter aktif (Mode 1-Player).<br>
          • <b>R:</b> Mengulang level.
        </div>
      </div>
    </div>
  </div>

  <!-- ═══ 4. IN-GAME HEADER & HUD (ONLY VISIBLE IN-GAME) ═══ -->
  <div id="inGameHeader">
    <div id="modeSelector">
      <button class="mode-tab active" id="tabAuto" onclick="setMode('auto')">🤖 SMART BOT</button>
      <button class="mode-tab" id="tabSwitch" onclick="setMode('switch')">🎮 1-P SWITCH</button>
      <button class="mode-tab" id="tabDual" onclick="setMode('dual')">👥 2-P DUAL</button>
      <button class="sound-btn" id="btnSound" onclick="toggleSound()">🔊</button>
      <button class="mode-tab" style="max-width:65px" onclick="showLevelSelect()">🗺️ MAP</button>
    </div>

    <div id="gameHUD">
      <div class="hud-top">
        <div class="hud-title">
          <span id="hudLevelName">Level 1: Gerbang Kuil Pertama</span>
        </div>
        <div class="hud-gems">
          <div class="gem-badge fire">🔥 <span id="fbGems">0/4</span></div>
          <div class="gem-badge water">💧 <span id="wgGems">0/4</span></div>
        </div>
      </div>
      <div class="hud-bot-status" id="botStatus">🤖 Smart Bot Aktif — Otomatis injak tombol, buka gerbang, dan masuk rumah!</div>
    </div>
  </div>

  <!-- ═══ 5. GAME CANVAS VIEWPORT ═══ -->
  <div id="gameArea">
    <div id="doorCloseNotice">🏛️ KEDUA RUMAH DITUTUP RAPAT (TUTUPAN)...</div>
    <canvas id="gameCanvas" width="700" height="480"></canvas>

    <div class="game-overlay" id="winOverlay">
      <div class="ov-title" style="color:#34d399">🎉 KUIL BERHASIL DITUTUP!</div>
      <p style="font-size:13px;color:#cbd5e1" id="winStats">Waktu: 00:00 | Skor Bintang: ⭐⭐⭐</p>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="ov-btn" style="background:#0284c7;color:#fff" onclick="nextLevel()">⏭️ LEVEL BERIKUTNYA</button>
        <button class="ov-btn" style="background:#334155;color:#fff" onclick="showLevelSelect()">🗺️ PILIH LEVEL</button>
      </div>
    </div>

    <div class="game-overlay" id="respawnOverlay">
      <div class="ov-title" style="color:#f87171">💀 GAGAL MENEMBUS KUIL!</div>
      <p style="font-size:13px;color:#cbd5e1" id="respawnReason">Karakter terkena rintangan kuil!</p>
      <p style="font-size:11px;color:#94a3b8;margin-top:6px">Memulai ulang dari titik awal...</p>
    </div>
  </div>

  <!-- ═══ 6. CONTROLS ═══ -->
  <div id="controls">
    <div class="ctrl-switch-bar" id="switchBar">
      <button class="btn-switch-char active-fb" id="btnSwitchFB" onclick="switchActiveChar('fireboy')">🔥 KONTROL FIREBOY</button>
      <button class="btn-switch-char" id="btnSwitchWG" onclick="switchActiveChar('watergirl')">💧 KONTROL WATERGIRL</button>
    </div>

    <div class="ctrl-dpad-row">
      <div class="dpad-group" id="grpFB">
        <div class="dpad-label" style="color:#fdba74">🔥 FIREBOY (◀ ▲ ▶)</div>
        <div class="dpad-btns">
          <button class="c-btn fb" id="fbL">◀</button>
          <button class="c-btn fb" id="fbU">▲</button>
          <button class="c-btn fb" id="fbR">▶</button>
        </div>
      </div>

      <div class="dpad-group" id="grpWG">
        <div class="dpad-label" style="color:#93c5fd">💧 WATERGIRL (W A D)</div>
        <div class="dpad-btns">
          <button class="c-btn wg" id="wgL">◀</button>
          <button class="c-btn wg" id="wgU">▲</button>
          <button class="c-btn wg" id="wgR">▶</button>
        </div>
      </div>
    </div>
  </div>

</div>

<script>
// ============================================================
// ALL 30 AUTHENTIC FOREST TEMPLE LEVELS
// ============================================================
const LEVELS = [
  {
    "name": "Level 1: Gerbang Kuil Pertama",
    "theme": "forest",
    "bgGradient": [
      "#0b1622",
      "#060d16"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 180,
        "y": 350,
        "w": 140,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 140,
        "h": 18
      },
      {
        "x": 40,
        "y": 265,
        "w": 180,
        "h": 18
      },
      {
        "x": 280,
        "y": 200,
        "w": 160,
        "h": 18
      },
      {
        "x": 490,
        "y": 150,
        "w": 190,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m1",
        "x": 260,
        "y": 275,
        "w": 80,
        "h": 14,
        "startY": 275,
        "targetY": 200,
        "currentY": 275,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev1",
        "x": 440,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m1"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 220,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 325,
        "y": 422,
        "w": 65,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 230,
        "y": 320,
        "collected": false
      },
      {
        "id": "f2",
        "x": 100,
        "y": 235,
        "collected": false
      },
      {
        "id": "f3",
        "x": 330,
        "y": 170,
        "collected": false
      },
      {
        "id": "f4",
        "x": 520,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 430,
        "y": 320,
        "collected": false
      },
      {
        "id": "w2",
        "x": 150,
        "y": 235,
        "collected": false
      },
      {
        "id": "w3",
        "x": 390,
        "y": 170,
        "collected": false
      },
      {
        "id": "w4",
        "x": 640,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 510,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 605,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 2: Gerbang Segel Kembar",
    "theme": "crystal",
    "bgGradient": [
      "#0f172a",
      "#070b14"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 160,
        "y": 345,
        "w": 180,
        "h": 18
      },
      {
        "x": 400,
        "y": 345,
        "w": 260,
        "h": 18
      },
      {
        "x": 40,
        "y": 240,
        "w": 240,
        "h": 18
      },
      {
        "x": 340,
        "y": 165,
        "w": 340,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn1",
        "x": 240,
        "y": 337,
        "w": 32,
        "h": 8,
        "pressed": false,
        "targetGate": "gate1"
      },
      {
        "id": "btn2",
        "x": 520,
        "y": 337,
        "w": 32,
        "h": 8,
        "pressed": false,
        "targetGate": "gate2"
      }
    ],
    "slidingGates": [
      {
        "id": "gate1",
        "x": 380,
        "y": 265,
        "w": 16,
        "h": 80,
        "openY": 185,
        "closedY": 265,
        "open": false
      },
      {
        "id": "gate2",
        "x": 260,
        "y": 165,
        "w": 16,
        "h": 75,
        "openY": 90,
        "closedY": 165,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 220,
        "y": 422,
        "w": 85,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 430,
        "y": 422,
        "w": 85,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 200,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 120,
        "y": 210,
        "collected": false
      },
      {
        "id": "f3",
        "x": 420,
        "y": 130,
        "collected": false
      },
      {
        "id": "f4",
        "x": 530,
        "y": 130,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 470,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 180,
        "y": 210,
        "collected": false
      },
      {
        "id": "w3",
        "x": 460,
        "y": 130,
        "collected": false
      },
      {
        "id": "w4",
        "x": 620,
        "y": 130,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 520,
      "y": 87,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 605,
      "y": 87,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 3: Hembusan Angin Kuil",
    "theme": "sky",
    "bgGradient": [
      "#0b1a30",
      "#040a15"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 260,
        "y": 330,
        "w": 180,
        "h": 18
      },
      {
        "x": 50,
        "y": 235,
        "w": 170,
        "h": 18
      },
      {
        "x": 470,
        "y": 235,
        "w": 180,
        "h": 18
      },
      {
        "x": 240,
        "y": 140,
        "w": 220,
        "h": 22
      }
    ],
    "fans": [
      {
        "id": "fan1",
        "x": 330,
        "y": 420,
        "w": 45,
        "h": 15,
        "power": 8.5
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 150,
        "y": 422,
        "w": 70,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 480,
        "y": 422,
        "w": 70,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 318,
        "w": 80,
        "h": 12
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 390,
        "collected": false
      },
      {
        "id": "f2",
        "x": 90,
        "y": 200,
        "collected": false
      },
      {
        "id": "f3",
        "x": 300,
        "y": 105,
        "collected": false
      },
      {
        "id": "f4",
        "x": 380,
        "y": 105,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 490,
        "y": 390,
        "collected": false
      },
      {
        "id": "w2",
        "x": 580,
        "y": 200,
        "collected": false
      },
      {
        "id": "w3",
        "x": 330,
        "y": 105,
        "collected": false
      },
      {
        "id": "w4",
        "x": 410,
        "y": 105,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 255,
      "y": 62,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 390,
      "y": 62,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 4: Kotak Batu Penahan",
    "theme": "amber",
    "bgGradient": [
      "#1e140a",
      "#0b0704"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 140,
        "y": 350,
        "w": 320,
        "h": 18
      },
      {
        "x": 520,
        "y": 350,
        "w": 150,
        "h": 18
      },
      {
        "x": 40,
        "y": 250,
        "w": 220,
        "h": 18
      },
      {
        "x": 320,
        "y": 160,
        "w": 350,
        "h": 22
      }
    ],
    "boulder": {
      "x": 220,
      "y": 316,
      "w": 34,
      "h": 34,
      "vx": 0,
      "vy": 0
    },
    "buttons": [
      {
        "id": "btn1",
        "x": 380,
        "y": 342,
        "w": 38,
        "h": 8,
        "pressed": false,
        "targetGate": "gate1"
      }
    ],
    "slidingGates": [
      {
        "id": "gate1",
        "x": 495,
        "y": 270,
        "w": 18,
        "h": 80,
        "openY": 190,
        "closedY": 270,
        "open": false
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "lava": [
      {
        "x": 260,
        "y": 422,
        "w": 80,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 80,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 180,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 100,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 570,
        "y": 315,
        "collected": false
      },
      {
        "id": "f4",
        "x": 450,
        "y": 125,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 430,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 170,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 620,
        "y": 315,
        "collected": false
      },
      {
        "id": "w4",
        "x": 560,
        "y": 125,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 525,
      "y": 82,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 605,
      "y": 82,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 5: Jembatan Keseimbangan",
    "theme": "toxic",
    "bgGradient": [
      "#0a1910",
      "#030a05"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 40,
        "y": 330,
        "w": 140,
        "h": 18
      },
      {
        "x": 520,
        "y": 330,
        "w": 140,
        "h": 18
      },
      {
        "x": 160,
        "y": 220,
        "w": 380,
        "h": 18
      },
      {
        "x": 40,
        "y": 125,
        "w": 260,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m1",
        "x": 260,
        "y": 330,
        "w": 160,
        "h": 14,
        "startY": 330,
        "targetY": 220,
        "currentY": 330,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev1",
        "x": 100,
        "y": 316,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m1"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 80,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 440,
        "y": 422,
        "w": 80,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 290,
        "y": 422,
        "w": 120,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 70,
        "y": 295,
        "collected": false
      },
      {
        "id": "f2",
        "x": 240,
        "y": 185,
        "collected": false
      },
      {
        "id": "f3",
        "x": 430,
        "y": 185,
        "collected": false
      },
      {
        "id": "f4",
        "x": 120,
        "y": 90,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 570,
        "y": 295,
        "collected": false
      },
      {
        "id": "w2",
        "x": 300,
        "y": 185,
        "collected": false
      },
      {
        "id": "w3",
        "x": 490,
        "y": 185,
        "collected": false
      },
      {
        "id": "w4",
        "x": 200,
        "y": 90,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 75,
      "y": 47,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 165,
      "y": 47,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 6: Kuil Hutan Elemen 6",
    "theme": "magma",
    "bgGradient": [
      "#2b0d06",
      "#0f0302"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_6",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_6",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_6"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 7: Kuil Hutan Elemen 7",
    "theme": "ocean",
    "bgGradient": [
      "#051c2c",
      "#020c14"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_7",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_7"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_7",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 8: Kuil Hutan Elemen 8",
    "theme": "sanctuary",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_8",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_8"
      },
      {
        "id": "btnB_8",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_8"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_8",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 9: Kuil Hutan Elemen 9",
    "theme": "forest",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_9",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_9",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_9"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 10: Kuil Hutan Elemen 10",
    "theme": "crystal",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_10",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_10"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_10",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    },
    "boulder": {
      "x": 150,
      "y": 316,
      "w": 34,
      "h": 34,
      "vx": 0,
      "vy": 0
    }
  },
  {
    "name": "Level 11: Kuil Ruang Rahasia 11",
    "theme": "sky",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_11",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_11"
      },
      {
        "id": "btnB_11",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_11"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_11",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 12: Kuil Ruang Rahasia 12",
    "theme": "amber",
    "bgGradient": [
      "#1c1307",
      "#0a0702"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_12",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_12",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_12"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 13: Kuil Ruang Rahasia 13",
    "theme": "toxic",
    "bgGradient": [
      "#081e10",
      "#020b05"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_13",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_13"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_13",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 14: Kuil Ruang Rahasia 14",
    "theme": "magma",
    "bgGradient": [
      "#2b0d06",
      "#0f0302"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_14",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_14"
      },
      {
        "id": "btnB_14",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_14"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_14",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 15: Kuil Ruang Rahasia 15",
    "theme": "ocean",
    "bgGradient": [
      "#051c2c",
      "#020c14"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_15",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_15",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_15"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 16: Kuil Ruang Rahasia 16",
    "theme": "sanctuary",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_16",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_16"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_16",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    },
    "boulder": {
      "x": 150,
      "y": 316,
      "w": 34,
      "h": 34,
      "vx": 0,
      "vy": 0
    }
  },
  {
    "name": "Level 17: Kuil Ruang Rahasia 17",
    "theme": "forest",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_17",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_17"
      },
      {
        "id": "btnB_17",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_17"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_17",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 18: Kuil Ruang Rahasia 18",
    "theme": "crystal",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_18",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_18",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_18"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 19: Kuil Ruang Rahasia 19",
    "theme": "sky",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_19",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_19"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_19",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 20: Kuil Ruang Rahasia 20",
    "theme": "amber",
    "bgGradient": [
      "#1c1307",
      "#0a0702"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_20",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_20"
      },
      {
        "id": "btnB_20",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_20"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_20",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 21: Kuil Mahkota Kuno 21",
    "theme": "toxic",
    "bgGradient": [
      "#081e10",
      "#020b05"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_21",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_21",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_21"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 22: Kuil Mahkota Kuno 22",
    "theme": "magma",
    "bgGradient": [
      "#2b0d06",
      "#0f0302"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_22",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_22"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_22",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    },
    "boulder": {
      "x": 150,
      "y": 316,
      "w": 34,
      "h": 34,
      "vx": 0,
      "vy": 0
    }
  },
  {
    "name": "Level 23: Kuil Mahkota Kuno 23",
    "theme": "ocean",
    "bgGradient": [
      "#051c2c",
      "#020c14"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_23",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_23"
      },
      {
        "id": "btnB_23",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_23"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_23",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 24: Kuil Mahkota Kuno 24",
    "theme": "sanctuary",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_24",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_24",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_24"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 25: Kuil Mahkota Kuno 25",
    "theme": "forest",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_25",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_25"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_25",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 26: Kuil Mahkota Kuno 26",
    "theme": "crystal",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_26",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_26"
      },
      {
        "id": "btnB_26",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_26"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_26",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 27: Kuil Mahkota Kuno 27",
    "theme": "sky",
    "bgGradient": [
      "#0d1624",
      "#050912"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_27",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_27",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_27"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 28: Kuil Mahkota Kuno 28",
    "theme": "amber",
    "bgGradient": [
      "#1c1307",
      "#0a0702"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btn_28",
        "x": 230,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gate_28"
      }
    ],
    "slidingGates": [
      {
        "id": "gate_28",
        "x": 340,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 210,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 390,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    },
    "boulder": {
      "x": 150,
      "y": 316,
      "w": 34,
      "h": 34,
      "vx": 0,
      "vy": 0
    }
  },
  {
    "name": "Level 29: Kuil Mahkota Kuno 29",
    "theme": "toxic",
    "bgGradient": [
      "#081e10",
      "#020b05"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 200,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 380,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 220,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 80,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [],
    "levers": [],
    "buttons": [
      {
        "id": "btnA_29",
        "x": 200,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_29"
      },
      {
        "id": "btnB_29",
        "x": 440,
        "y": 342,
        "w": 34,
        "h": 8,
        "pressed": false,
        "targetGate": "gateA_29"
      }
    ],
    "slidingGates": [
      {
        "id": "gateA_29",
        "x": 320,
        "y": 250,
        "w": 16,
        "h": 80,
        "openY": 170,
        "closedY": 250,
        "open": false
      }
    ],
    "lava": [
      {
        "x": 240,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 360,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [
      {
        "x": 310,
        "y": 422,
        "w": 60,
        "h": 14
      }
    ],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  },
  {
    "name": "Level 30: Puncak Altar Kuil Terakhir",
    "theme": "magma",
    "bgGradient": [
      "#2b0d06",
      "#0f0302"
    ],
    "gemGoal": 4,
    "fbSpawn": {
      "x": 40,
      "y": 390
    },
    "wgSpawn": {
      "x": 90,
      "y": 390
    },
    "platforms": [
      {
        "x": 0,
        "y": 435,
        "w": 700,
        "h": 45
      },
      {
        "x": 120,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 400,
        "y": 350,
        "w": 200,
        "h": 18
      },
      {
        "x": 50,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 380,
        "y": 250,
        "w": 240,
        "h": 18
      },
      {
        "x": 160,
        "y": 150,
        "w": 380,
        "h": 22
      }
    ],
    "movingPlatforms": [
      {
        "id": "m_30",
        "x": 310,
        "y": 350,
        "w": 80,
        "h": 14,
        "startY": 350,
        "targetY": 250,
        "currentY": 350,
        "speed": 2,
        "active": false
      }
    ],
    "levers": [
      {
        "id": "lev_30",
        "x": 480,
        "y": 336,
        "w": 24,
        "h": 14,
        "active": false,
        "targetId": "m_30"
      }
    ],
    "buttons": [],
    "slidingGates": [],
    "lava": [
      {
        "x": 180,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "water": [
      {
        "x": 420,
        "y": 422,
        "w": 75,
        "h": 14
      }
    ],
    "goo": [],
    "fgems": [
      {
        "id": "f1",
        "x": 160,
        "y": 315,
        "collected": false
      },
      {
        "id": "f2",
        "x": 230,
        "y": 215,
        "collected": false
      },
      {
        "id": "f3",
        "x": 260,
        "y": 115,
        "collected": false
      },
      {
        "id": "f4",
        "x": 360,
        "y": 115,
        "collected": false
      }
    ],
    "wgems": [
      {
        "id": "w1",
        "x": 450,
        "y": 315,
        "collected": false
      },
      {
        "id": "w2",
        "x": 490,
        "y": 215,
        "collected": false
      },
      {
        "id": "w3",
        "x": 310,
        "y": 115,
        "collected": false
      },
      {
        "id": "w4",
        "x": 420,
        "y": 115,
        "collected": false
      }
    ],
    "fbHouse": {
      "x": 210,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": true
    },
    "wgHouse": {
      "x": 420,
      "y": 72,
      "w": 56,
      "h": 78,
      "isFireboy": false
    }
  }
];

// ============================================================
// AUDIO SYNTHESIZER ENGINE (WEB AUDIO API)
// ============================================================
let audioCtx = null;
let soundEnabled = true;

function initAudio(){
  if(!audioCtx){
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if(AudioContext) audioCtx = new AudioContext();
    } catch(e){}
  }
  if(audioCtx && audioCtx.state === 'suspended'){
    audioCtx.resume();
  }
}

function playSfx(type){
  if(!soundEnabled) return;
  initAudio();
  if(!audioCtx) return;

  const now = audioCtx.currentTime;
  try {
    if(type === 'jump'){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.16);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
      osc.start(now); osc.stop(now + 0.16);
    } else if(type === 'gem'){
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(0.18, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.04 + 0.14);
        osc.start(now + idx * 0.04); osc.stop(now + idx * 0.04 + 0.15);
      });
    } else if(type === 'lever'){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      osc.start(now); osc.stop(now + 0.12);
    } else if(type === 'button'){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.start(now); osc.stop(now + 0.08);
    } else if(type === 'doorClose'){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.linearRampToValueAtTime(45, now + 0.5);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now); osc.stop(now + 0.5);
    } else if(type === 'victory'){
      const fanfare = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      fanfare.forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.1);
        gain.gain.setValueAtTime(0.22, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.28);
        osc.start(now + i * 0.1); osc.stop(now + i * 0.1 + 0.3);
      });
    } else if(type === 'death'){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.35);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now); osc.stop(now + 0.35);
    }
  } catch(e){}
}

function toggleSound(){
  soundEnabled = !soundEnabled;
  document.getElementById('btnSound').textContent = soundEnabled ? '🔊' : '🔇';
}

// ============================================================
// ENGINE STATE & CORE VARIABLES
// ============================================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = 700;
const H = 480;

let currentLevelIdx = 0;
let gameState = 'menu'; // 'menu', 'levelSelect', 'playing', 'won', 'respawn'
let gameMode = 'auto'; // 'auto', 'switch', 'dual'
let activeChar = 'fireboy';
let levelStartTime = Date.now();
let globalTime = 0;
let loopStarted = false;

// Entities
let fireboy = {
  x: 40, y: 390, w: 26, h: 36, vx: 0, vy: 0,
  speed: 3.8, jumpPower: -9.5, onGround: false,
  facingR: true, animTick: 0, gems: 0, insideHouse: false
};

let watergirl = {
  x: 90, y: 390, w: 26, h: 36, vx: 0, vy: 0,
  speed: 3.8, jumpPower: -9.5, onGround: false,
  facingR: true, animTick: 0, gems: 0, insideHouse: false
};

const keys = {
  fbL: false, fbR: false, fbU: false,
  wgL: false, wgR: false, wgU: false
};

// Particles
let particles = [];
function addParticle(x, y, color, size = 3, vx = 0, vy = 0, life = 20){
  particles.push({ x, y, color, size, vx, vy, life, maxLife: life });
}

// Door Closing Animation
let doorCloseProgress = 0;
let isDoorClosing = false;
let doorCloseFinished = false;

// Smart Bot State
let fbLastX = 0;
let wgLastX = 0;
let fbStuckCounter = 0;
let wgStuckCounter = 0;
let buttonHolderId = null;

// ============================================================
// LEVEL LIFECYCLE & MENU SWITCHING
// ============================================================
function selectInitialMode(m){
  gameMode = m;
  document.getElementById('optAuto').classList.toggle('selected', m === 'auto');
  document.getElementById('optSwitch').classList.toggle('selected', m === 'switch');
  document.getElementById('optDual').classList.toggle('selected', m === 'dual');
}

function startCurrentMode(){
  initAudio();
  startGame(gameMode);
}

function startGame(mode){
  gameMode = mode;
  setMode(mode);

  document.getElementById('menuScreen').style.display = 'none';
  document.getElementById('levelScreen').style.display = 'none';
  document.getElementById('inGameHeader').style.display = 'flex';
  document.getElementById('gameArea').style.display = 'block';
  document.getElementById('controls').style.display = 'flex';

  loadLevel(currentLevelIdx);

  if(!loopStarted){
    loopStarted = true;
    requestAnimationFrame(gameLoop);
  }
}

function backToMenu(){
  gameState = 'menu';
  document.getElementById('levelScreen').style.display = 'none';
  document.getElementById('inGameHeader').style.display = 'none';
  document.getElementById('gameArea').style.display = 'none';
  document.getElementById('controls').style.display = 'none';
  document.getElementById('menuScreen').style.display = 'flex';
}

function showLevelSelect(){
  gameState = 'levelSelect';
  renderLevelGrid();
  document.getElementById('menuScreen').style.display = 'none';
  document.getElementById('inGameHeader').style.display = 'none';
  document.getElementById('gameArea').style.display = 'none';
  document.getElementById('controls').style.display = 'none';
  document.getElementById('levelScreen').style.display = 'flex';
}

function showGuide(){
  document.getElementById('guideModal').style.display = 'flex';
}

function closeGuide(){
  document.getElementById('guideModal').style.display = 'none';
}

function setMode(mode){
  gameMode = mode;
  document.getElementById('tabAuto').classList.toggle('active', mode === 'auto');
  document.getElementById('tabSwitch').classList.toggle('active', mode === 'switch');
  document.getElementById('tabDual').classList.toggle('active', mode === 'dual');

  const status = document.getElementById('botStatus');
  const swBar = document.getElementById('switchBar');
  const grpFB = document.getElementById('grpFB');
  const grpWG = document.getElementById('grpWG');

  if(mode === 'auto'){
    status.style.display = 'block';
    status.textContent = '🤖 Smart Bot Aktif — Otomatis injak tombol, bantu partner & masuk rumah!';
    swBar.style.display = 'none';
    grpFB.classList.remove('active-group');
    grpWG.classList.remove('active-group');
  } else if(mode === 'switch'){
    status.style.display = 'none';
    swBar.style.display = 'flex';
    switchActiveChar(activeChar);
  } else if(mode === 'dual'){
    status.style.display = 'none';
    swBar.style.display = 'none';
    grpFB.classList.add('active-group');
    grpWG.classList.add('active-group');
  }
}

function switchActiveChar(char){
  activeChar = char;
  const isFb = (char === 'fireboy');
  document.getElementById('btnSwitchFB').className = 'btn-switch-char' + (isFb ? ' active-fb' : '');
  document.getElementById('btnSwitchWG').className = 'btn-switch-char' + (!isFb ? ' active-wg' : '');
  document.getElementById('grpFB').className = 'dpad-group' + (isFb ? ' active-group' : '');
  document.getElementById('grpWG').className = 'dpad-group' + (!isFb ? ' active-group' : '');
}

// ============================================================
// LEVEL LOADING & INITIALIZATION
// ============================================================
function loadLevel(idx){
  if(idx < 0) idx = 0;
  if(idx >= LEVELS.length) idx = LEVELS.length - 1;
  currentLevelIdx = idx;

  const lv = LEVELS[idx];
  document.getElementById('hudLevelName').textContent = lv.name;

  // Reset Karakter
  fireboy.x = lv.fbSpawn.x;
  fireboy.y = lv.fbSpawn.y;
  fireboy.vx = 0; fireboy.vy = 0;
  fireboy.gems = 0; fireboy.insideHouse = false;
  fireboy.facingR = true;

  watergirl.x = lv.wgSpawn.x;
  watergirl.y = lv.wgSpawn.y;
  watergirl.vx = 0; watergirl.vy = 0;
  watergirl.gems = 0; watergirl.insideHouse = false;
  watergirl.facingR = true;

  // Reset Puzzle
  if(lv.buttons) lv.buttons.forEach(b => b.pressed = false);
  if(lv.levers) lv.levers.forEach(l => l.active = false);
  if(lv.slidingGates) lv.slidingGates.forEach(g => { g.open = false; g.y = g.closedY; });
  if(lv.movingPlatforms) lv.movingPlatforms.forEach(m => { m.active = false; m.currentY = m.startY; m.y = m.startY; });
  if(lv.boulder){
    lv.boulder.x = 220; lv.boulder.y = 316; lv.boulder.vx = 0; lv.boulder.vy = 0;
  }

  // Reset Gems
  lv.fgems.forEach(g => g.collected = false);
  lv.wgems.forEach(g => g.collected = false);

  doorCloseProgress = 0;
  isDoorClosing = false;
  doorCloseFinished = false;
  particles = [];
  buttonHolderId = null;
  fbStuckCounter = 0;
  wgStuckCounter = 0;

  document.getElementById('doorCloseNotice').style.display = 'none';
  document.getElementById('winOverlay').style.display = 'none';
  document.getElementById('respawnOverlay').style.display = 'none';

  updateGemsUI();
  levelStartTime = Date.now();
  gameState = 'playing';
}

function updateGemsUI(){
  const lv = LEVELS[currentLevelIdx];
  document.getElementById('fbGems').textContent = fireboy.gems + '/' + lv.gemGoal;
  document.getElementById('wgGems').textContent = watergirl.gems + '/' + lv.gemGoal;
}

function respawnPlayers(reason){
  if(gameState !== 'playing') return;
  gameState = 'respawn';
  playSfx('death');

  document.getElementById('respawnReason').textContent = reason || 'Karakter terkena rintangan kuil!';
  document.getElementById('respawnOverlay').style.display = 'flex';

  setTimeout(() => {
    loadLevel(currentLevelIdx);
  }, 1200);
}

function nextLevel(){
  if(currentLevelIdx < LEVELS.length - 1){
    loadLevel(currentLevelIdx + 1);
  } else {
    showLevelSelect();
  }
}

// ============================================================
// LEVEL SELECT GRID RENDERER
// ============================================================
function filterLevels(flt){
  ['fltAll','flt1','flt2','flt3'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.classList.remove('active');
  });

  let min = 0, max = 29;
  if(flt === '1-10'){ min = 0; max = 9; document.getElementById('flt1').classList.add('active'); }
  else if(flt === '11-20'){ min = 10; max = 19; document.getElementById('flt2').classList.add('active'); }
  else if(flt === '21-30'){ min = 20; max = 29; document.getElementById('flt3').classList.add('active'); }
  else { document.getElementById('fltAll').classList.add('active'); }

  renderLevelGrid(min, max);
}

function renderLevelGrid(min = 0, max = 29){
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';

  for(let i = min; i <= max; i++){
    const card = document.createElement('div');
    card.className = 'level-card unlocked' + (i === currentLevelIdx ? ' selected' : '');
    card.onclick = () => {
      document.getElementById('levelScreen').style.display = 'none';
      startGame(gameMode);
      loadLevel(i);
    };

    const num = document.createElement('div');
    num.className = 'lvl-num';
    num.textContent = (i + 1);

    const tag = document.createElement('div');
    tag.className = 'lvl-tag';
    tag.textContent = i === 29 ? 'ALTAR' : 'KUIL';

    card.appendChild(num);
    card.appendChild(tag);
    grid.appendChild(card);
  }
}

// ============================================================
// INPUT EVENT HANDLING (TOUCH POINTER CAPTURE & PC KEYBOARD)
// ============================================================
function bindTouchKey(elemId, keyName){
  const el = document.getElementById(elemId);
  if(!el) return;

  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    initAudio();
    try { el.setPointerCapture(e.pointerId); } catch(err){}
    keys[keyName] = true;
  });

  const release = (e) => {
    e.preventDefault();
    try { el.releasePointerCapture(e.pointerId); } catch(err){}
    keys[keyName] = false;
  };

  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
}

bindTouchKey('fbL', 'fbL');
bindTouchKey('fbR', 'fbR');
bindTouchKey('fbU', 'fbU');
bindTouchKey('wgL', 'wgL');
bindTouchKey('wgR', 'wgR');
bindTouchKey('wgU', 'wgU');

window.addEventListener('keydown', (e) => {
  initAudio();
  if(gameState !== 'playing') return;

  // Fireboy (Arrow Keys)
  if(e.code === 'ArrowLeft') keys.fbL = true;
  if(e.code === 'ArrowRight') keys.fbR = true;
  if(e.code === 'ArrowUp') keys.fbU = true;

  // Watergirl (WASD)
  if(e.code === 'KeyA') keys.wgL = true;
  if(e.code === 'KeyD') keys.wgR = true;
  if(e.code === 'KeyW') keys.wgU = true;

  // Switch Character in 1-P Mode
  if(e.code === 'Space' || e.code === 'KeyE'){
    if(gameMode === 'switch'){
      switchActiveChar(activeChar === 'fireboy' ? 'watergirl' : 'fireboy');
    }
  }

  // Restart
  if(e.code === 'KeyR'){
    loadLevel(currentLevelIdx);
  }
});

window.addEventListener('keyup', (e) => {
  if(e.code === 'ArrowLeft') keys.fbL = false;
  if(e.code === 'ArrowRight') keys.fbR = false;
  if(e.code === 'ArrowUp') keys.fbU = false;

  if(e.code === 'KeyA') keys.wgL = false;
  if(e.code === 'KeyD') keys.wgR = false;
  if(e.code === 'KeyW') keys.wgU = false;
});

window.addEventListener('blur', () => {
  Object.keys(keys).forEach(k => keys[k] = false);
});

// ============================================================
// COOPERATIVE SMART BOT AI (TEAM COORDINATION)
// ============================================================
function updateCooperativeBotAI(){
  if(gameState !== 'playing' || gameMode !== 'auto') return;
  const lv = LEVELS[currentLevelIdx];

  // 1. Reset bot keys
  keys.fbL = false; keys.fbR = false; keys.fbU = false;
  keys.wgL = false; keys.wgR = false; keys.wgU = false;

  // 2. Check if a puzzle needs holding a button or pulling a lever
  let targetButtonToHold = null;
  if(lv.buttons && lv.slidingGates){
    lv.buttons.forEach(btn => {
      const gate = lv.slidingGates.find(g => g.id === btn.targetGate);
      if(gate){
        // Check if boulder is already holding it
        const boulderOnIt = lv.boulder && Math.abs(lv.boulder.x + lv.boulder.w/2 - (btn.x + btn.w/2)) < 25;
        if(!boulderOnIt){
          targetButtonToHold = btn;
        }
      }
    });
  }

  // Run individual logic with team awareness
  runBotIndividual(fireboy, true, targetButtonToHold);
  runBotIndividual(watergirl, false, targetButtonToHold);
}

function runBotIndividual(pl, isFireboy, targetBtn){
  if(pl.insideHouse) return;

  const lv = LEVELS[currentLevelIdx];
  const lk = isFireboy ? 'fbL' : 'wgL';
  const rk = isFireboy ? 'fbR' : 'wgR';
  const uk = isFireboy ? 'fbU' : 'wgU';

  const partner = isFireboy ? watergirl : fireboy;
  const curX = pl.x + pl.w / 2;
  const curY = pl.y + pl.h;

  let target = null;

  // A. PUSH BOULDER ONTO BUTTON (Permanent Solution)
  if(lv.boulder && targetBtn){
    const boulderDistToBtn = Math.abs(lv.boulder.x - targetBtn.x);
    if(boulderDistToBtn > 25){
      // Push boulder toward button
      const pushFromLeft = (lv.boulder.x < targetBtn.x);
      target = {
        x: pushFromLeft ? (lv.boulder.x - 12) : (lv.boulder.x + lv.boulder.w + 12),
        y: lv.boulder.y + lv.boulder.h
      };
    }
  }

  // B. PULL LEVERS
  if(!target && lv.levers){
    const inactiveLever = lv.levers.find(l => !l.active);
    if(inactiveLever){
      target = { x: inactiveLever.x + inactiveLever.w / 2, y: inactiveLever.y + inactiveLever.h };
    }
  }

  // C. STAND ON BUTTON FOR PARTNER TO PASS
  if(!target && targetBtn){
    const gate = lv.slidingGates.find(g => g.id === targetBtn.targetGate);
    if(gate){
      const partnerHasPassed = partner.x > gate.x + 10;
      const iAmCloserToButton = Math.abs(curX - targetBtn.x) <= Math.abs(partner.x - targetBtn.x);

      if(!partnerHasPassed && iAmCloserToButton){
        // I will stand on the button and hold it!
        target = { x: targetBtn.x + targetBtn.w / 2, y: targetBtn.y + targetBtn.h };

        // If I am already standing on the button, remain stationary!
        if(Math.abs(curX - (targetBtn.x + targetBtn.w/2)) < 15 && Math.abs(curY - (targetBtn.y + targetBtn.h)) < 12){
          keys[lk] = false;
          keys[rk] = false;
          return;
        }
      }
    }
  }

  // D. COLLECT ELEMENT GEMS
  if(!target){
    const gemList = isFireboy ? lv.fgems : lv.wgems;
    const pendingGems = gemList.filter(g => !g.collected);
    if(pendingGems.length > 0){
      pendingGems.sort((a,b) => Math.hypot(curX - a.x, curY - a.y) - Math.hypot(curX - b.x, curY - b.y));
      target = pendingGems[0];
    }
  }

  // E. EXIT TEMPLE HOUSE
  if(!target){
    const house = isFireboy ? lv.fbHouse : lv.wgHouse;
    target = { x: house.x + house.w / 2, y: house.y + house.h - 10 };
  }

  if(!target) return;

  const dx = target.x - curX;
  const dy = target.y - curY;

  // Stuck Detection
  if(isFireboy){
    if(Math.abs(pl.x - fbLastX) < 1.0 && pl.onGround) fbStuckCounter++;
    else fbStuckCounter = Math.max(0, fbStuckCounter - 1);
    fbLastX = pl.x;
  } else {
    if(Math.abs(pl.x - wgLastX) < 1.0 && pl.onGround) wgStuckCounter++;
    else wgStuckCounter = Math.max(0, wgStuckCounter - 1);
    wgLastX = pl.x;
  }

  const isStuck = (isFireboy ? fbStuckCounter : wgStuckCounter) > 25;
  if(isStuck && pl.onGround){
    keys[uk] = true;
    if(dx >= 0){ keys[rk] = true; pl.vx = pl.speed * 1.3; }
    else { keys[lk] = true; pl.vx = -pl.speed * 1.3; }
    if(isFireboy) fbStuckCounter = 0; else wgStuckCounter = 0;
    return;
  }

  // Horizontal Navigation
  if(Math.abs(dx) > 6){
    if(dx > 0) keys[rk] = true;
    else keys[lk] = true;
  }

  // Jump over Hazards
  const hazards = isFireboy ? [...lv.water, ...(lv.goo || [])] : [...lv.lava, ...(lv.goo || [])];
  hazards.forEach(h => {
    const isApproaching = (keys[rk] && curX < h.x && curX > h.x - 70) ||
                          (keys[lk] && curX > h.x + h.w && curX < h.x + h.w + 70);
    if(isApproaching && pl.onGround){
      keys[uk] = true;
      if(keys[rk]) pl.vx = pl.speed * 1.25;
      if(keys[lk]) pl.vx = -pl.speed * 1.25;
    }
  });

  // Vertical Platform Jump
  if(dy < -20 && pl.onGround){
    const abovePlat = lv.platforms.find(p => p.y < curY - 15 && p.y > curY - 120 && curX >= p.x - 45 && curX <= p.x + p.w + 45);
    if(abovePlat){
      keys[uk] = true;
      const platMid = abovePlat.x + abovePlat.w / 2;
      if(curX < platMid - 10) keys[rk] = true;
      else if(curX > platMid + 10) keys[lk] = true;
    }
  }
}

// ============================================================
// PHYSICS & PUZZLE MECHANICS
// ============================================================
function updateEntity(pl, lk, rk, uk, isFireboy){
  if(pl.insideHouse) return;

  const active = (gameMode === 'auto') ||
                 (gameMode === 'dual') ||
                 (gameMode === 'switch' && ((isFireboy && activeChar === 'fireboy') || (!isFireboy && activeChar === 'watergirl')));

  const moveLeft = active && keys[lk];
  const moveRight = active && keys[rk];
  const jump = active && keys[uk];

  if(moveLeft){
    pl.vx = -pl.speed;
    pl.facingR = false;
    pl.animTick++;
  } else if(moveRight){
    pl.vx = pl.speed;
    pl.facingR = true;
    pl.animTick++;
  } else {
    pl.vx *= 0.55;
    if(Math.abs(pl.vx) < 0.2) pl.vx = 0;
  }

  if(jump && pl.onGround){
    pl.vy = pl.jumpPower;
    pl.onGround = false;
    playSfx('jump');
    addParticle(pl.x + pl.w / 2, pl.y + pl.h, isFireboy ? '#ff4500' : '#00d4ff', 4, 0, -1);
  }

  // Gravity
  pl.vy += 0.45;
  if(pl.vy > 10) pl.vy = 10;

  // Horizontal Movement & Collisions
  pl.x += pl.vx;
  handleHorizontalCollisions(pl);

  // Vertical Movement & Collisions
  pl.y += pl.vy;
  pl.onGround = false;
  handleVerticalCollisions(pl);

  // Bounds
  if(pl.x < 10) pl.x = 10;
  if(pl.x + pl.w > W - 10) pl.x = W - pl.w - 10;
  if(pl.y > H + 50){
    respawnPlayers('Jatuh ke jurang kuil!');
    return;
  }

  // Check Hazards
  const lv = LEVELS[currentLevelIdx];
  if(isFireboy){
    lv.water.forEach(w => {
      if(checkOverlap(pl, w)) respawnPlayers('Fireboy terkena genangan air kuil!');
    });
  } else {
    lv.lava.forEach(l => {
      if(checkOverlap(pl, l)) respawnPlayers('Watergirl terkena kolam lava pijar!');
    });
  }

  if(lv.goo){
    lv.goo.forEach(g => {
      if(checkOverlap(pl, g)) respawnPlayers('Karakter terkena racun hijau kuil!');
    });
  }

  // Collect Gems
  const gemList = isFireboy ? lv.fgems : lv.wgems;
  gemList.forEach(gem => {
    if(!gem.collected && Math.hypot((pl.x + pl.w/2) - gem.x, (pl.y + pl.h/2) - gem.y) < 22){
      gem.collected = true;
      pl.gems++;
      playSfx('gem');
      updateGemsUI();
      for(let i = 0; i < 6; i++){
        addParticle(gem.x, gem.y, isFireboy ? '#ff6b35' : '#38bdf8', 3, (Math.random()-0.5)*3, (Math.random()-0.5)*3);
      }
    }
  });

  // Check Exit House Entry
  const house = isFireboy ? lv.fbHouse : lv.wgHouse;
  if(!pl.insideHouse &&
     pl.x + pl.w > house.x + 8 &&
     pl.x < house.x + house.w - 8 &&
     pl.y + pl.h > house.y + 20 &&
     pl.y < house.y + house.h){
    pl.insideHouse = true;
    pl.vx = 0; pl.vy = 0;
    pl.x = house.x + (house.w - pl.w) / 2;
    pl.y = house.y + house.h - pl.h;
    playSfx('gem');
  }
}

function handleHorizontalCollisions(pl){
  const lv = LEVELS[currentLevelIdx];

  // Platforms
  lv.platforms.forEach(p => {
    if(checkOverlap(pl, p)){
      if(pl.vx > 0) pl.x = p.x - pl.w;
      else if(pl.vx < 0) pl.x = p.x + p.w;
      pl.vx = 0;
    }
  });

  // Closed Sliding Gates
  if(lv.slidingGates){
    lv.slidingGates.forEach(g => {
      if(!g.open && checkOverlap(pl, g)){
        if(pl.vx > 0) pl.x = g.x - pl.w;
        else if(pl.vx < 0) pl.x = g.x + g.w;
        pl.vx = 0;
      }
    });
  }

  // Pushable Stone Boulder (With Wall & Gate Blocking)
  if(lv.boulder){
    const b = lv.boulder;
    if(checkOverlap(pl, b)){
      let moveAmount = (pl.vx > 0) ? 2.2 : (pl.vx < 0) ? -2.2 : 0;
      if(moveAmount !== 0){
        const targetBX = b.x + moveAmount;
        let blocked = (targetBX < 10 || targetBX + b.w > W - 10);

        // Check platforms blocking boulder
        lv.platforms.forEach(p => {
          if(targetBX < p.x + p.w && targetBX + b.w > p.x &&
             b.y < p.y + p.h && b.y + b.h > p.y + 6){
            blocked = true;
          }
        });

        // Check closed gates blocking boulder
        if(lv.slidingGates){
          lv.slidingGates.forEach(g => {
            if(!g.open && targetBX < g.x + g.w && targetBX + b.w > g.x &&
               b.y < g.y + g.h && b.y + b.h > g.y + 6){
              blocked = true;
            }
          });
        }

        if(!blocked){
          b.x += moveAmount;
        }
      }

      // Keep player aligned with boulder edge
      if(pl.vx > 0) pl.x = b.x - pl.w;
      else if(pl.vx < 0) pl.x = b.x + b.w;
      pl.vx = 0;
    }
  }
}

function handleVerticalCollisions(pl){
  const lv = LEVELS[currentLevelIdx];
  const prevY = pl.y - pl.vy;

  // Static Platforms
  lv.platforms.forEach(p => {
    if(checkOverlap(pl, p)){
      if(pl.vy >= 0){
        // Landing on top — previous bottom was above platform top
        const prevBottom = prevY + pl.h;
        if(prevBottom <= p.y + 6){
          pl.y = p.y - pl.h;
          pl.vy = 0;
          pl.onGround = true;
        }
      }
      if(pl.vy <= 0){
        // Hitting ceiling — previous top was below platform bottom
        const prevTop = prevY;
        if(prevTop >= p.y + p.h - 6){
          pl.y = p.y + p.h;
          pl.vy = 0;
        }
      }
    }
  });

  // Closed Sliding Gates (vertical block)
  if(lv.slidingGates){
    lv.slidingGates.forEach(g => {
      if(!g.open && checkOverlap(pl, g)){
        if(pl.vy >= 0){
          const prevBottom = prevY + pl.h;
          if(prevBottom <= g.y + 6){
            pl.y = g.y - pl.h;
            pl.vy = 0;
            pl.onGround = true;
          }
        }
        if(pl.vy <= 0){
          const prevTop = prevY;
          if(prevTop >= g.y + g.h - 6){
            pl.y = g.y + g.h;
            pl.vy = 0;
          }
        }
      }
    });
  }

  // Moving Platforms (Elevator Landing)
  if(lv.movingPlatforms){
    lv.movingPlatforms.forEach(m => {
      if(pl.x + pl.w > m.x + 2 && pl.x < m.x + m.w - 2){
        if(pl.vy >= 0){
          const prevBottom = prevY + pl.h;
          if(prevBottom <= m.y + 8){
            pl.y = m.y - pl.h;
            pl.vy = 0;
            pl.onGround = true;
          }
        }
      }
    });
  }

  // Pushable Stone Boulder (Standing on top of boulder)
  if(lv.boulder){
    const b = lv.boulder;
    if(pl.x + pl.w > b.x + 2 && pl.x < b.x + b.w - 2){
      if(pl.vy >= 0){
        const prevBottom = prevY + pl.h;
        if(prevBottom <= b.y + 8){
          pl.y = b.y - pl.h;
          pl.vy = 0;
          pl.onGround = true;
        }
      }
    }
  }
}

function updateTemplePuzzles(){
  const lv = LEVELS[currentLevelIdx];

  // 1. Buttons & Pressure Plates
  if(lv.buttons){
    lv.buttons.forEach(btn => {
      let isPressed = false;

      // Karakter menginjak tombol
      [fireboy, watergirl].forEach(char => {
        if(char.x + char.w > btn.x + 2 && char.x < btn.x + btn.w - 2 &&
           char.y + char.h >= btn.y - 2 && char.y + char.h <= btn.y + btn.h + 8){
          isPressed = true;
        }
      });

      // Kotak batu menginjak tombol
      if(lv.boulder){
        const b = lv.boulder;
        if(b.x + b.w > btn.x + 2 && b.x < btn.x + btn.w - 2 &&
           b.y + b.h >= btn.y - 2 && b.y + b.h <= btn.y + btn.h + 8){
          isPressed = true;
        }
      }

      if(isPressed && !btn.pressed){
        playSfx('button');
      }
      btn.pressed = isPressed;

      // Link to Sliding Gate
      if(lv.slidingGates){
        const gate = lv.slidingGates.find(g => g.id === btn.targetGate);
        if(gate){
          gate.open = btn.pressed;
        }
      }
    });
  }

  // 2. Levers (Toggle on pass)
  if(lv.levers){
    lv.levers.forEach(lev => {
      [fireboy, watergirl].forEach(char => {
        if(Math.hypot((char.x + char.w/2) - (lev.x + lev.w/2), (char.y + char.h/2) - (lev.y + lev.h/2)) < 24){
          if(!lev.wasTriggered){
            lev.active = !lev.active;
            lev.wasTriggered = true;
            playSfx('lever');

            if(lv.movingPlatforms){
              const mp = lv.movingPlatforms.find(m => m.id === lev.targetId);
              if(mp) mp.active = lev.active;
            }
          }
        } else {
          lev.wasTriggered = false;
        }
      });
    });
  }

  // 3. Sliding Gates Smooth Motion
  if(lv.slidingGates){
    lv.slidingGates.forEach(g => {
      const targetY = g.open ? g.openY : g.closedY;
      g.y += (targetY - g.y) * 0.12;
    });
  }

  // 4. Moving Platforms (Elevators / Lifts Moving & Carrying Entities)
  if(lv.movingPlatforms){
    lv.movingPlatforms.forEach(m => {
      const targetY = m.active ? m.targetY : m.startY;
      const prevMY = m.y;
      m.y += (targetY - m.y) * 0.08;
      const deltaY = m.y - prevMY;

      // Clamp elevator itself against static platforms (don't clip through ceilings)
      if(deltaY < 0){
        lv.platforms.forEach(p => {
          // Moving platform going up — check if its top hits the bottom of a ceiling platform
          if(m.x + m.w > p.x && m.x < p.x + p.w &&
             m.y < p.y + p.h && prevMY >= p.y + p.h){
            m.y = p.y + p.h;
          }
        });
      }

      // Carry players standing on moving platform up and down
      [fireboy, watergirl].forEach(char => {
        if(!char.insideHouse &&
           char.x + char.w > m.x + 2 && char.x < m.x + m.w - 2 &&
           char.y + char.h >= prevMY - 6 && char.y + char.h <= prevMY + 14){
          char.y = m.y - char.h;
          char.vy = 0;
          char.onGround = true;

          // Prevent being pushed into ceiling platforms
          if(deltaY < 0){
            lv.platforms.forEach(p => {
              if(char.x + char.w > p.x && char.x < p.x + p.w &&
                 char.y < p.y + p.h && char.y + char.h > p.y){
                // Character head is clipping into a ceiling platform
                char.y = p.y + p.h;
                char.vy = 0;
              }
            });

            // Also check closed sliding gates as ceilings
            if(lv.slidingGates){
              lv.slidingGates.forEach(g => {
                if(!g.open && char.x + char.w > g.x && char.x < g.x + g.w &&
                   char.y < g.y + g.h && char.y + char.h > g.y){
                  char.y = g.y + g.h;
                  char.vy = 0;
                }
              });
            }
          }
        }
      });

      // Carry pushable stone boulder if on moving platform
      if(lv.boulder){
        const b = lv.boulder;
        if(b.x + b.w > m.x + 2 && b.x < m.x + m.w - 2 &&
           b.y + b.h >= prevMY - 6 && b.y + b.h <= prevMY + 14){
          b.y = m.y - b.h;
          b.vy = 0;

          // Prevent boulder from clipping into ceiling
          if(deltaY < 0){
            lv.platforms.forEach(p => {
              if(b.x + b.w > p.x && b.x < p.x + p.w &&
                 b.y < p.y + p.h && b.y + b.h > p.y){
                b.y = p.y + p.h;
                b.vy = 0;
              }
            });
          }
        }
      }
    });
  }

  // 5. Boulder Gravity & Floor Collision
  if(lv.boulder){
    const b = lv.boulder;
    b.vy = (b.vy || 0) + 0.45;
    if(b.vy > 10) b.vy = 10;
    b.y += b.vy;

    // Platform solid landing
    lv.platforms.forEach(p => {
      if(b.x + b.w > p.x + 2 && b.x < p.x + p.w - 2 &&
         b.y + b.h >= p.y && b.y + b.h - b.vy <= p.y + 14){
        b.y = p.y - b.h;
        b.vy = 0;
      }
    });

    // Moving platform solid landing
    if(lv.movingPlatforms){
      lv.movingPlatforms.forEach(m => {
        if(b.x + b.w > m.x + 2 && b.x < m.x + m.w - 2 &&
           b.y + b.h >= m.y && b.y + b.h - b.vy <= m.y + 14){
          b.y = m.y - b.h;
          b.vy = 0;
        }
      });
    }
  }
}

function checkOverlap(a, b){
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y;
}

// ============================================================
// EXIT HOUSE MECHANICS (RUMAH TUTUPAN)
// ============================================================
function checkTempleHouseClosing(){
  if(gameState !== 'playing' || doorCloseFinished) return;

  if(fireboy.insideHouse && watergirl.insideHouse){
    if(!isDoorClosing){
      isDoorClosing = true;
      playSfx('doorClose');
      document.getElementById('doorCloseNotice').style.display = 'block';
    }

    doorCloseProgress += 0.025;
    if(doorCloseProgress >= 1.0){
      doorCloseProgress = 1.0;
      doorCloseFinished = true;
      isDoorClosing = false;
      document.getElementById('doorCloseNotice').style.display = 'none';

      playSfx('victory');
      setTimeout(() => {
        completeLevel();
      }, 400);
    }
  }
}

function completeLevel(){
  gameState = 'won';
  const elapsed = ((Date.now() - levelStartTime) / 1000).toFixed(1);
  const totalGems = fireboy.gems + watergirl.gems;
  const lv = LEVELS[currentLevelIdx];

  document.getElementById('winStats').textContent = '⏱️ Waktu: ' + elapsed + 's | 💎 Permata: ' + totalGems + '/' + (lv.gemGoal * 2);
  document.getElementById('winOverlay').style.display = 'flex';
}

// ============================================================
// CANVAS GRAPHICS RENDERING
// ============================================================
function drawTempleHouse(house, isFireboy, isClosed, progress){
  ctx.save();
  const hx = house.x;
  const hy = house.y;
  const hw = house.w;
  const hh = house.h;

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(hx - 2, hy + hh - 4, hw + 4, 8);

  const wallGrad = ctx.createLinearGradient(hx, hy, hx + hw, hy + hh);
  wallGrad.addColorStop(0, '#334155');
  wallGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(hx, hy + 20, hw, hh - 20);

  const roofGrad = ctx.createLinearGradient(hx, hy, hx + hw, hy + 20);
  roofGrad.addColorStop(0, isFireboy ? '#ea580c' : '#0284c7');
  roofGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = roofGrad;
  ctx.beginPath();
  ctx.moveTo(hx - 4, hy + 20);
  ctx.lineTo(hx + hw / 2, hy);
  ctx.lineTo(hx + hw + 4, hy + 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = isFireboy ? '#fb923c' : '#38bdf8';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isFireboy ? '🔥' : '💧', hx + hw / 2, hy + 16);

  const doorX = hx + 8;
  const doorY = hy + 22;
  const doorW = hw - 16;
  const doorH = hh - 22;

  ctx.fillStyle = '#020617';
  ctx.fillRect(doorX, doorY, doorW, doorH);

  if(progress > 0){
    const slideH = doorH * progress;
    const gateGrad = ctx.createLinearGradient(doorX, doorY, doorX, doorY + slideH);
    gateGrad.addColorStop(0, isFireboy ? '#9a3412' : '#0369a1');
    gateGrad.addColorStop(1, '#111827');
    ctx.fillStyle = gateGrad;
    ctx.fillRect(doorX, doorY, doorW, slideH);

    ctx.strokeStyle = isFireboy ? '#ea580c' : '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(doorX, doorY, doorW, slideH);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(doorX + doorW / 2 - 3, doorY + slideH - 6, 6, 4);
  }

  ctx.fillStyle = '#475569';
  ctx.fillRect(hx, hy + 20, 8, hh - 20);
  ctx.fillRect(hx + hw - 8, hy + 20, 8, hh - 20);

  ctx.restore();
}

function drawAncientPlatforms(platforms){
  platforms.forEach(p => {
    ctx.fillStyle = '#0a101b';
    ctx.fillRect(p.x, p.y + p.h - 4, p.w, 8);

    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grad.addColorStop(0, '#2d3b55');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(1, '#111827');
    ctx.fillStyle = grad;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(p.x, p.y, p.w, 2.5);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for(let bx = p.x + 35; bx < p.x + p.w; bx += 35){
      ctx.fillRect(bx, p.y + 2, 1.5, p.h - 2);
    }
  });
}

function drawPuzzles(lv){
  // Buttons
  if(lv.buttons){
    lv.buttons.forEach(b => {
      ctx.fillStyle = b.pressed ? '#34d399' : '#a855f7';
      const offset = b.pressed ? 4 : 0;
      ctx.fillRect(b.x, b.y + offset, b.w, b.h - offset);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x, b.y + offset, b.w, b.h - offset);
    });
  }

  // Levers
  if(lv.levers){
    lv.levers.forEach(l => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(l.x + 4, l.y + 6, l.w - 8, l.h - 6);

      ctx.save();
      ctx.strokeStyle = l.active ? '#f59e0b' : '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(l.x + l.w / 2, l.y + l.h);
      ctx.lineTo(l.active ? l.x + l.w - 2 : l.x + 2, l.y + 2);
      ctx.stroke();

      ctx.fillStyle = l.active ? '#fbbf24' : '#ef4444';
      ctx.beginPath();
      ctx.arc(l.active ? l.x + l.w - 2 : l.x + 2, l.y + 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Sliding Gates
  if(lv.slidingGates){
    lv.slidingGates.forEach(g => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(g.x, g.y, g.w, g.h);

      for(let y = g.y + 10; y < g.y + g.h - 8; y += 14){
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(g.x + 4, y, g.w - 8, 2);
      }
    });
  }

  // Moving Platforms
  if(lv.movingPlatforms){
    lv.movingPlatforms.forEach(m => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(m.x, m.y, m.w, m.h);
    });
  }

  // Pushable Stone Boulder
  if(lv.boulder){
    const b = lv.boulder;
    ctx.save();
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);

    ctx.fillStyle = '#374151';
    ctx.fillRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8);
    ctx.restore();
  }
}

function drawHazards(lv){
  // Lava
  lv.lava.forEach(l => {
    const lGrad = ctx.createLinearGradient(l.x, l.y, l.x, l.y + l.h);
    lGrad.addColorStop(0, '#ff4500');
    lGrad.addColorStop(0.5, '#ea580c');
    lGrad.addColorStop(1, '#9a3412');
    ctx.fillStyle = lGrad;
    ctx.fillRect(l.x, l.y, l.w, l.h);

    ctx.fillStyle = '#fef08a';
    for(let lx = l.x + 6; lx < l.x + l.w - 6; lx += 18){
      const bub = Math.sin(globalTime * 5 + lx) * 2;
      ctx.fillRect(lx, l.y + bub, 3, 3);
    }
  });

  // Water
  lv.water.forEach(w => {
    const wGrad = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
    wGrad.addColorStop(0, '#38bdf8');
    wGrad.addColorStop(0.5, '#0284c7');
    wGrad.addColorStop(1, '#075985');
    ctx.fillStyle = wGrad;
    ctx.fillRect(w.x, w.y, w.w, w.h);

    ctx.fillStyle = '#e0f2fe';
    for(let wx = w.x + 6; wx < w.x + w.w - 6; wx += 18){
      const rip = Math.cos(globalTime * 4 + wx) * 1.5;
      ctx.fillRect(wx, w.y + rip, 3, 2);
    }
  });

  // Acid Goo
  if(lv.goo){
    lv.goo.forEach(g => {
      const gGrad = ctx.createLinearGradient(g.x, g.y, g.x, g.y + g.h);
      gGrad.addColorStop(0, '#22c55e');
      gGrad.addColorStop(0.5, '#16a34a');
      gGrad.addColorStop(1, '#14532d');
      ctx.fillStyle = gGrad;
      ctx.fillRect(g.x, g.y, g.w, g.h);

      ctx.fillStyle = '#bbf7d0';
      for(let gx = g.x + 8; gx < g.x + g.w - 8; gx += 20){
        const bub = Math.sin(globalTime * 4 + gx) * 2;
        ctx.fillRect(gx, g.y + bub, 3, 3);
      }
    });
  }
}

function drawGems(gems, isFireboy){
  gems.forEach((g, i) => {
    if(g.collected) return;
    const bob = Math.sin(globalTime * 3.5 + i * 1.5) * 4;
    const gx = g.x;
    const gy = g.y + bob;

    ctx.save();
    ctx.translate(gx, gy);
    ctx.shadowColor = isFireboy ? '#ff4500' : '#00d4ff';
    ctx.shadowBlur = 14;

    ctx.fillStyle = isFireboy ? '#ea580c' : '#0284c7';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(8, -1);
    ctx.lineTo(0, 9);
    ctx.lineTo(-8, -1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, -1);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  });
}

function drawCharacter(pl, isFireboy){
  ctx.save();
  const px = pl.x;
  const py = pl.y;

  ctx.shadowColor = isFireboy ? '#f97316' : '#38bdf8';
  ctx.shadowBlur = 14;

  const bGrad = ctx.createLinearGradient(px, py, px, py + pl.h);
  if(isFireboy){
    bGrad.addColorStop(0, '#fb923c');
    bGrad.addColorStop(0.5, '#ea580c');
    bGrad.addColorStop(1, '#9a3412');
  } else {
    bGrad.addColorStop(0, '#bae6fd');
    bGrad.addColorStop(0.5, '#0284c7');
    bGrad.addColorStop(1, '#075985');
  }
  ctx.fillStyle = bGrad;

  ctx.beginPath();
  ctx.roundRect(px, py + 8, pl.w, pl.h - 8, [12, 12, 6, 6]);
  ctx.fill();

  if(isFireboy){
    const f1 = Math.sin(globalTime * 12) * 3;
    const f2 = Math.cos(globalTime * 10) * 3;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(px + 4, py + 8);
    ctx.quadraticCurveTo(px + pl.w / 2 + f1, py - 6 + f2, px + pl.w - 4, py + 8);
    ctx.closePath();
    ctx.fill();
  } else {
    const wBob = Math.sin(globalTime * 8) * 2;
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(px + pl.w / 2, py + 4 + wBob, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;

  const eyeOffset = pl.facingR ? 2 : -2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 6 + eyeOffset, py + 14, 4, 6);
  ctx.fillRect(px + 16 + eyeOffset, py + 14, 4, 6);

  ctx.fillStyle = isFireboy ? '#431407' : '#082f49';
  ctx.fillRect(px + 7 + eyeOffset, py + 16, 2.5, 3);
  ctx.fillRect(px + 17 + eyeOffset, py + 16, 2.5, 3);

  const legSwing = Math.sin(pl.animTick * 0.3) * (Math.abs(pl.vx) > 0.5 ? 4 : 0);
  ctx.fillStyle = isFireboy ? '#ea580c' : '#0284c7';
  ctx.fillRect(px + 4, py + pl.h - 4 + legSwing, 6, 4);
  ctx.fillRect(px + pl.w - 10, py + pl.h - 4 - legSwing, 6, 4);

  ctx.restore();
}

function updateAndDrawParticles(){
  for(let i = particles.length - 1; i >= 0; i--){
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    const alpha = p.life / p.maxLife;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillRect(p.x, p.y, p.size, p.size);
    ctx.globalAlpha = 1;

    if(p.life <= 0) particles.splice(i, 1);
  }
}

// ============================================================
// MAIN GAME LOOP (60 FPS)
// ============================================================
function gameLoop(){
  requestAnimationFrame(gameLoop);
  globalTime += 0.025;

  if(gameState !== 'playing' && gameState !== 'respawn') return;

  const lv = LEVELS[currentLevelIdx];

  // 1. Cooperative Bot AI
  if(gameMode === 'auto'){
    updateCooperativeBotAI();
  }

  // 2. Physics & Player Movement
  updateEntity(fireboy, 'fbL', 'fbR', 'fbU', true);
  updateEntity(watergirl, 'wgL', 'wgR', 'wgU', false);
  updateTemplePuzzles();
  checkTempleHouseClosing();

  // 3. Render World
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, lv.bgGradient[0]);
  bgGrad.addColorStop(1, lv.bgGradient[1]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  drawAncientPlatforms(lv.platforms);
  drawHazards(lv);
  drawPuzzles(lv);
  drawGems(lv.fgems, true);
  drawGems(lv.wgems, false);

  drawCharacter(fireboy, true);
  drawCharacter(watergirl, false);

  drawTempleHouse(lv.fbHouse, true, fireboy.insideHouse, doorCloseProgress);
  drawTempleHouse(lv.wgHouse, false, watergirl.insideHouse, doorCloseProgress);

  updateAndDrawParticles();
}

</script>
</body>
</html>`;
}

// ============================================================
// HANDLER (AIRich Unified Response)
// ============================================================
async function handler(m, extra = {}) {
  try {
    const socket = extra.sock || extra.conn || extra.socket || this;
    const chatJid = m.chat || m.key?.remoteJid;
    if (!chatJid) return;

    const pushName = m.pushName || m.sender?.split("@")[0] || "Player";
    const gameHTML = generateFirewaterHTML(pushName);

    const submessageText =
      `🔥 *FIREBOY & WATERGIRL — THE FOREST TEMPLE*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `👤 *Petualang Kuil:* ${pushName}\n` +
      `🏛️ *Mekanik Asli:* Tuas Kuil, Tombol Penahan, Kotak Batu & Rumah Tutupan!\n` +
      `💎 *Tantangan:* Kumpulkan Permata Elemen & Kunci Rapat Pintu Portal\n\n` +
      `✨ *PEMBARUAN FITUR & PERBAIKAN TOTAL:*\n` +
      `• *Zero Bug Hitam Startup:* Tampilan cover menu baru yang bersih, tanpa trailer hitam macet.\n` +
      `• *Puzzle Kooperatif Saling Bantu:* Injak tombol lantai untuk membukakan gerbang partner; dorong kotak batu untuk menahan tombol!\n` +
      `• *Tanpa Peluru Mengganggu:* Semua rintangan adalah puzzle kuil murni (tuas, tombol, lava, air, dan racun hijau).\n` +
      `• *Smart Bot AI Cerdas:* Bot paham objek sekitar, bergantian menginjak tombol, dan melompat rintangan tanpa macet.\n` +
      `• *Efek Suara Lengkap (Web Audio):* Lonceng permata, grendel pintu, tuas, dan musik kuil.\n` +
      `• *Kontrol Nyaman:* Multi-touch anti macet + Keyboard PC (Panah untuk Fireboy, WASD untuk Watergirl).\n\n` +
      `🎮 *3 MODE PERMAINAN:*\n` +
      `1️⃣ 🤖 *SMART BOT AI (Auto-Play Cerdas Saling Bantu)*\n` +
      `2️⃣ 🎮 *1-PLAYER SWITCH (Tombol Ganti Karakter Praktis)*\n` +
      `3️⃣ 👥 *2-PLAYER DUAL (Bermain Berdua Bersamaan)*\n\n` +
      `👇 Ketuk untuk membuka dan mulai bermain!`;


    try {
      const rich = new AIRich(socket);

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

      if (m.react) await m.react("🔥");
    } catch (airichError) {
      console.warn("[AIRICH FIREWATER ERROR, FALLBACK TO TEXT]", airichError?.message);
      await m.reply(submessageText);
      if (m.react) await m.react("🔥");
    }
  } catch (error) {
    console.error("[FIREWATER ERROR]", error);
  }
}

handler.help = ["firewater", "fireboy", "fbwg", "watergirl"];
handler.tags = ["game"];
handler.command = /^(firewater|fireboy|fbwg|watergirl|fireboywatergirl|fireboyandwatergirl|firewatergame)$/i;
handler.category = "game";
handler.limit = false;
handler.description = "Fireboy & Watergirl - 30 Level Kuil Hutan dengan suara, kontrol keyboard/touch & rumah tutupan by MZKYZAK";

export { config, handler };
export default {
  config,
  handler,
  command: ["firewater", "fireboy", "fbwg", "watergirl", "fireboywatergirl", "fireboyandwatergirl", "firewatergame"],
  alias: ["fireboy", "fbwg", "watergirl", "fireboywatergirl", "fireboyandwatergirl", "firewatergame"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {}),
};
