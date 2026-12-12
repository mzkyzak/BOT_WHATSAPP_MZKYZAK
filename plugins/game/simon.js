/**
 * simon.js — MZKYZAK SIMON SAYS PRO EDITION
 *
 * Game Ingat Pola 30 level dengan tata grid progresif (2x2 -> 3x2 -> 3x3 -> 4x3 -> 4x4 -> 5x4),
 * 30 tema, background, desain pad, dan benda/emoji berbeda di setiap level.
 * Menggunakan AIRich untuk bermain langsung di WhatsApp.
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const GAME_SIMON_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🔮 Simon Says — MZKYZAK</title>
<style>
:root{
  --bg:#090f1d;--panel:#111a2e;--line:#243554;--text:#f8fafc;--muted:#94a3b8;
  --acc:#38bdf8;--acc2:#2563eb;--mint:#34d399;--gold:#fbbf24;--red:#f43f5e
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
html,body{min-height:100%;background:radial-gradient(ellipse at 50% -10%,#1a2c54 0%,#090f1d 60%,#050811 100%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;user-select:none;-webkit-user-select:none;transition:background .4s ease}
body{display:flex;justify-content:center;padding:10px 8px 16px}
.app{width:min(100%,420px)}
.card{background:linear-gradient(180deg,#15213b 0%,#0c1324 100%);border:1px solid var(--line);border-radius:20px;padding:12px;box-shadow:0 20px 55px rgba(0,0,0,.65);position:relative;overflow:hidden;transition:background .4s ease,border-color .4s ease}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:8px}
.logo{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--acc),var(--acc2));display:grid;place-items:center;font-size:19px;box-shadow:0 4px 14px rgba(56,189,248,.35)}
.brand h1{font-size:15px;font-weight:900;letter-spacing:.8px;line-height:1.1}
.brand small{display:block;font-size:9px;color:var(--muted);letter-spacing:1.2px;margin-top:2px}
.hdr-btns{display:flex;gap:5px}
.ibtn{background:#0b1326;border:1px solid var(--line);color:var(--text);border-radius:10px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:4px}
.ibtn:active{transform:scale(.95)}

/* MENU */
.menu-screen{display:flex;flex-direction:column;gap:10px}
.menu-screen.hide{display:none}
.hero{background:linear-gradient(135deg,#132242,#0d172e);border:1px solid #2b416c;border-radius:14px;padding:12px;text-align:center}
.hero-ic{font-size:34px;margin-bottom:4px}
.hero h2{font-size:16px;font-weight:900;color:#fff;margin-bottom:3px}
.hero p{font-size:11px;color:var(--muted);line-height:1.4}
.best-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.bstat{background:#091122;border:1px solid #1e3154;border-radius:10px;padding:7px;text-align:center}
.bstat span{display:block;font-size:9px;color:var(--muted);letter-spacing:1px}
.bstat b{display:block;font-size:16px;font-weight:900;color:var(--gold);margin-top:2px}

.lv-title{font-size:10px;font-weight:800;color:var(--muted);letter-spacing:1.2px;text-transform:uppercase;margin-top:2px}
.lv-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
.lv-num{background:#0c1529;border:1px solid var(--line);border-radius:9px;padding:7px 2px;text-align:center;font-size:11.5px;font-weight:800;color:var(--text);cursor:pointer;transition:transform .1s,border-color .15s}
.lv-num:active{transform:scale(.94)}
.lv-num.sel{border-color:var(--acc);background:#10254a;box-shadow:0 0 0 1px var(--acc) inset;color:#fff}
.lv-num.locked{opacity:.35;cursor:not-allowed}
.lv-info{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0c1529;border:1px solid var(--line);border-radius:12px;padding:9px 11px}
.lv-left{display:flex;align-items:center;gap:9px;min-width:0}
.lv-ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:18px;flex:none}
.lv-name{font-size:12.5px;font-weight:800;color:#fff}
.lv-meta{font-size:10px;color:var(--muted);margin-top:1px}
.lv-badge{font-size:9.5px;font-weight:800;padding:3px 8px;border-radius:999px;flex:none}
.play-btn{width:100%;border:0;border-radius:12px;padding:12px;font-size:13.5px;font-weight:900;letter-spacing:.5px;cursor:pointer;background:linear-gradient(135deg,var(--mint),#10b981);color:#041c12;box-shadow:0 8px 22px rgba(52,211,153,.3)}
.play-btn:active{transform:scale(.98)}

/* GAME */
.game-screen{display:flex;flex-direction:column;gap:8px}
.game-screen.hide{display:none}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.stat{background:rgba(9,17,34,.78);border:1px solid rgba(255,255,255,.12);border-radius:11px;padding:6px 4px;text-align:center}
.stat span{display:block;font-size:8.5px;color:var(--muted);letter-spacing:1px}
.stat b{display:block;font-size:15px;font-weight:900;margin-top:1px;font-variant-numeric:tabular-nums}
.stat.s1 b{color:var(--mint)}
.stat.s2 b{color:var(--gold)}
.stat.s3 b{color:var(--acc)}

.status-bar{background:rgba(9,17,34,.82);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:8px 11px;text-align:center;font-size:12px;font-weight:800;min-height:36px;display:flex;align-items:center;justify-content:center;gap:6px}
.status-bar .dot{width:8px;height:8px;border-radius:50%;display:inline-block;animation:pulse 1s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}

/* PADS */
.pads-wrap{position:relative;margin:4px auto;width:100%;max-width:340px}
.pads-grid{display:grid;gap:7px;width:100%}
.pad{
  aspect-ratio:1;border-radius:15px;display:flex;align-items:center;justify-content:center;
  font-size:26px;cursor:pointer;opacity:.45;
  transition:opacity .12s,transform .12s,box-shadow .12s,border-color .12s;
  border:2px solid rgba(255,255,255,.12);position:relative;overflow:hidden;
  box-shadow:inset 0 -4px 0 rgba(0,0,0,.28);
}
.pads-grid.cols-4 .pad,.pads-grid.cols-5 .pad{font-size:20px;border-radius:12px}
.pad::after{content:'';position:absolute;inset:0;border-radius:inherit;opacity:0;transition:opacity .12s;background:radial-gradient(circle at center,rgba(255,255,255,.45),transparent 72%)}
.pad.lit{opacity:1!important;transform:scale(1.05);border-color:#fff;box-shadow:0 0 24px var(--glow),inset 0 0 12px rgba(255,255,255,.35)}
.pad.lit::after{opacity:1}
.pad.wrong{opacity:1!important;border-color:var(--red);animation:shake .38s}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.pad:active{transform:scale(.95)}
.pad.disabled{pointer-events:none}

/* Pad shape/style variants per level */
.style-circle .pad{border-radius:50%}
.style-glass .pad{backdrop-filter:blur(6px);border-width:2.5px}
.style-tile .pad{border-radius:8px;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.style-pill .pad{border-radius:22px 8px 22px 8px}

/* BOTTOM BTNS */
.row{display:flex;gap:8px;margin-top:4px}
.btn{flex:1;background:rgba(11,19,38,.85);border:1px solid rgba(255,255,255,.14);color:var(--text);border-radius:11px;padding:10px 6px;font-size:12px;font-weight:800;cursor:pointer;text-align:center;transition:.15s}
.btn:active{transform:scale(.96)}
.btn.primary{background:linear-gradient(135deg,var(--acc),var(--acc2));border-color:transparent;color:#fff;box-shadow:0 4px 14px rgba(56,189,248,.25)}

/* OVERLAY */
.overlay{display:none;position:absolute;inset:0;background:rgba(9,15,29,.92);backdrop-filter:blur(8px);z-index:50;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:20px;padding:20px}
.overlay.show{display:flex}
.overlay .emo{font-size:48px}
.overlay h2{font-size:18px;font-weight:900}
.overlay p{font-size:12px;color:var(--muted);text-align:center;line-height:1.45}
.overlay .btn{max-width:210px;width:100%}

.footer{text-align:center;margin-top:6px;font-size:9px;color:rgba(255,255,255,.35);letter-spacing:.5px}
</style>
</head>
<body>
<div class="app"><div class="card" id="mainCard">

<!-- MENU SCREEN -->
<div class="menu-screen" id="menuScreen">
  <div class="hdr">
    <div class="brand">
      <div class="logo">🔮</div>
      <div><h1>SIMON SAYS</h1><small>MZKYZAK 30 WORLDS</small></div>
    </div>
    <div class="hdr-btns">
      <button class="ibtn" id="sfxBtn" onclick="toggleSfx()">🔊</button>
    </div>
  </div>
  <div class="hero">
    <div class="hero-ic">🧠</div>
    <h2>Ingat Pola Warna & Benda</h2>
    <p>30 Level Unik · Tata Grid Makin Besar<br>Beda Background, Desain & Benda di Tiap Level!</p>
    <div class="best-row">
      <div class="bstat"><span>🏆 LEVEL TERBUKA</span><b id="bestLv">1/30</b></div>
      <div class="bstat"><span>⭐ TOTAL BINTANG</span><b id="totalStars">0</b></div>
    </div>
  </div>
  <div class="lv-title" id="worldTitle">PILIH LEVEL (1 - 30)</div>
  <div class="lv-grid" id="lvGrid"></div>
  <div class="lv-info" id="lvInfo">
    <div class="lv-left">
      <div class="lv-ic" id="lvIc">💎</div>
      <div>
        <div class="lv-name" id="lvName">Level 1 — Kristal Laut</div>
        <div class="lv-meta" id="lvMeta">Grid 2×2 (4) · 3 ronde</div>
      </div>
    </div>
    <div class="lv-badge" id="lvBadge">MUDAH</div>
  </div>
  <button class="play-btn" onclick="startGame()">▶ MULAI MAIN</button>
</div>

<!-- GAME SCREEN -->
<div class="game-screen hide" id="gameScreen">
  <div class="hdr">
    <div class="brand">
      <div class="logo" id="gLogo">💎</div>
      <div><h1 id="gTitle">Level 1</h1><small id="gWorld">KRISTAL LAUT</small></div>
    </div>
    <div class="hdr-btns">
      <button class="ibtn" onclick="toggleSfx()" id="sfxBtn2">🔊</button>
      <button class="ibtn" onclick="backToMenu()">✕</button>
    </div>
  </div>
  <div class="stats">
    <div class="stat s1"><span>RONDE</span><b id="roundTxt">1/3</b></div>
    <div class="stat s2"><span>URUTAN</span><b id="seqLen">0/3</b></div>
    <div class="stat s3"><span>SKOR</span><b id="score">0</b></div>
  </div>
  <div class="status-bar" id="statusBar"><span class="dot" style="background:var(--mint)"></span> Perhatikan polanya...</div>
  <div class="pads-wrap">
    <div class="pads-grid" id="padsGrid"></div>
  </div>
  <div class="row">
    <button class="btn" onclick="backToMenu()">↩ Menu</button>
    <button class="btn primary" id="replayBtn" onclick="replaySeq()" style="display:none">👁 Ulang Pola</button>
  </div>
</div>

<!-- OVERLAY -->
<div class="overlay" id="overlay">
  <div class="emo" id="oEmo">🎉</div>
  <h2 id="oTitle">Level Clear!</h2>
  <p id="oText">Skor: 100</p>
  <button class="btn primary" id="oBtn" onclick="overlayAction()">▶ Lanjut</button>
</div>

<div class="footer">⚡ MZKYZAK • Simon Says 30 Themes</div>
</div></div>

<script>
/* ======= 30 UNIQUE LEVEL THEMES, BACKGROUNDS, GRIDS & OBJECTS ======= */
const THEMES = [
  {name:"Kristal Laut",icon:"💎",cols:2,rows:2,style:"",bg:"#061325",card:"linear-gradient(160deg,#0f294a,#071428)",border:"#2563eb",items:["💎","🔮","🌀","❄️"],colors:["#2563eb","#7c3aed","#0ea5e9","#06b6d4"]},
  {name:"Kebun Buah",icon:"🍓",cols:2,rows:2,style:"style-circle",bg:"#1f0b18",card:"linear-gradient(160deg,#3b1029,#1b0813)",border:"#ec4899",items:["🍓","🍋","🍇","🍉"],colors:["#e11d48","#eab308","#9333ea","#16a34a"]},
  {name:"Rimba Hijau",icon:"🦊",cols:2,rows:2,style:"style-tile",bg:"#051b11",card:"linear-gradient(160deg,#0c3823,#061c11)",border:"#10b981",items:["🦊","🐼","🐸","🦁"],colors:["#ea580c","#475569","#16a34a","#d97706"]},
  {name:"Kafe Manis",icon:"🍩",cols:3,rows:2,style:"style-circle",bg:"#211106",card:"linear-gradient(160deg,#42220c,#201005)",border:"#f59e0b",items:["🍩","🧁","🍪","🍦","🥐","🍫"],colors:["#ec4899","#8b5cf6","#d97706","#06b6d4","#f59e0b","#78350f"]},
  {name:"Taman Sakura",icon:"🌸",cols:3,rows:2,style:"style-pill",bg:"#1c0a24",card:"linear-gradient(160deg,#38144a,#1a0824)",border:"#f472b6",items:["🌸","🌺","🌻","🌷","🍀","🦋"],colors:["#f472b6","#e11d48","#eab308","#a855f7","#10b981","#38bdf8"]},
  {name:"Panggung Musik",icon:"🎸",cols:3,rows:2,style:"style-glass",bg:"#0a0c26",card:"linear-gradient(160deg,#181d52,#0a0c26)",border:"#6366f1",items:["🎸","🎹","🥁","🎺","🎻","🎧"],colors:["#ef4444","#3b82f6","#f59e0b","#10b981","#a855f7","#06b6d4"]},
  {name:"Arena Balap",icon:"🏎️",cols:3,rows:2,style:"style-tile",bg:"#1a0709",card:"linear-gradient(160deg,#3d1015,#180608)",border:"#ef4444",items:["🏎️","🚀","🚁","🛸","🏍️","⛵"],colors:["#dc2626","#2563eb","#eab308","#8b5cf6","#f97316","#0891b2"]},
  {name:"Tata Surya",icon:"🪐",cols:3,rows:3,style:"style-circle",bg:"#060417",card:"linear-gradient(160deg,#150f3d,#07041c)",border:"#8b5cf6",items:["🪐","🌙","☀️","⭐","☄️","🌍","🛸","🌌","🔭"],colors:["#7c3aed","#f59e0b","#ef4444","#eab308","#06b6d4","#2563eb","#10b981","#ec4899","#6366f1"]},
  {name:"Olahraga Pro",icon:"⚽",cols:3,rows:3,style:"style-tile",bg:"#041913",card:"linear-gradient(160deg,#0a3629,#051b14)",border:"#22c55e",items:["⚽","🏀","🏈","⚾","🎾","🏐","🎱","🏓","🥊"],colors:["#16a34a","#ea580c","#92400e","#dc2626","#84cc16","#2563eb","#475569","#06b6d4","#e11d48"]},
  {name:"Dunia Sihir",icon:"🧙",cols:3,rows:3,style:"style-pill",bg:"#160624",card:"linear-gradient(160deg,#300c4d,#140521)",border:"#c084fc",items:["🔮","🪄","🧪","📜","🕯️","🦉","🗝️","💎","👑"],colors:["#9333ea","#ec4899","#10b981","#d97706","#f59e0b","#6366f1","#0ea5e9","#06b6d4","#eab308"]},
  {name:"Samudra Dalam",icon:"🐙",cols:3,rows:3,style:"style-glass",bg:"#021624",card:"linear-gradient(160deg,#083352,#031726)",border:"#06b6d4",items:["🐙","🐬","🦈","🐳","🦀","🐡","🐚","⚓","🧜"],colors:["#ec4899","#0ea5e9","#2563eb","#0284c7","#ef4444","#f59e0b","#a855f7","#475569","#10b981"]},
  {name:"Dapur Chef",icon:"🍕",cols:3,rows:3,style:"style-circle",bg:"#210d05",card:"linear-gradient(160deg,#471d0b,#210c04)",border:"#f97316",items:["🍕","🍔","🌮","🍣","🍜","🍱","🍟","🧀","🌶️"],colors:["#ef4444","#f59e0b","#eab308","#ec4899","#f97316","#10b981","#d97706","#fbbf24","#dc2626"]},
  {name:"Lab Cyber",icon:"🤖",cols:4,rows:3,style:"style-tile",bg:"#03131a",card:"linear-gradient(160deg,#092b3a,#04141c)",border:"#22d3ee",items:["🤖","💻","⚡","🔋","🛰️","📡","🔬","🧬","🕹️","💾","🔌","🛡️"],colors:["#06b6d4","#2563eb","#eab308","#22c55e","#8b5cf6","#0ea5e9","#ec4899","#14b8a6","#ef4444","#6366f1","#f97316","#64748b"]},
  {name:"Safari Liar",icon:"🦁",cols:4,rows:3,style:"style-pill",bg:"#1b1404",card:"linear-gradient(160deg,#382a08,#1a1303)",border:"#eab308",items:["🦁","🐯","🐘","🦒","🦓","🦏","🐊","🦜","🐒","🐆","🦬","🦩"],colors:["#d97706","#ea580c","#64748b","#eab308","#475569","#78716c","#16a34a","#ef4444","#92400e","#f59e0b","#57534e","#ec4899"]},
  {name:"Pesta Neon",icon:"🪩",cols:4,rows:3,style:"style-circle",bg:"#190421",card:"linear-gradient(160deg,#360947,#16041e)",border:"#e879f9",items:["🪩","🎆","🎈","🎉","🎭","🕶️","🎤","🍸","⚡","🔥","💫","🌈"],colors:["#d946ef","#ec4899","#ef4444","#f59e0b","#8b5cf6","#06b6d4","#2563eb","#10b981","#eab308","#f97316","#38bdf8","#22c55e"]},
  {name:"Gunung Salju",icon:"🏔️",cols:4,rows:3,style:"style-glass",bg:"#081526",card:"linear-gradient(160deg,#122d4f,#081526)",border:"#7dd3fc",items:["🏔️","❄️","⛄","🎿","🏂","🛷","🐧","🐺","🌲","🔥","☕","🧣"],colors:["#0ea5e9","#38bdf8","#6366f1","#2563eb","#06b6d4","#8b5cf6","#475569","#64748b","#10b981","#ef4444","#d97706","#e11d48"]},
  {name:"Harta Karun",icon:"👑",cols:4,rows:3,style:"style-tile",bg:"#1a1103",card:"linear-gradient(160deg,#3d2807,#1a1103)",border:"#fbbf24",items:["👑","💎","🪙","🗝️","🗺️","🧭","⚔️","🛡️","🏆","💍","🔮","📜"],colors:["#eab308","#06b6d4","#f59e0b","#d97706","#92400e","#0ea5e9","#ef4444","#64748b","#fbbf24","#ec4899","#8b5cf6","#10b981"]},
  {name:"Luar Angkasa",icon:"🚀",cols:4,rows:3,style:"style-circle",bg:"#050517",card:"linear-gradient(160deg,#11113b,#050517)",border:"#818cf8",items:["🚀","🛸","👽","👾","🛰️","🪐","☄️","🌟","🌕","🔭","⚡","💥"],colors:["#ef4444","#10b981","#22c55e","#a855f7","#06b6d4","#f59e0b","#38bdf8","#eab308","#6366f1","#ec4899","#f97316","#e11d48"]},
  {name:"Kastil Naga",icon:"🐉",cols:4,rows:4,style:"style-tile",bg:"#1d0609",card:"linear-gradient(160deg,#3d0c13,#1a0508)",border:"#f43f5e",items:["🐉","🔥","⚔️","🛡️","🏰","👑","🧙","🧪","🦇","💀","🌋","⚡","💎","🗝️","📜","🏹"],colors:["#dc2626","#f97316","#64748b","#475569","#78350f","#eab308","#8b5cf6","#10b981","#334155","#52525b","#ef4444","#fbbf24","#06b6d4","#d97706","#92400e","#16a34a"]},
  {name:"Kota Tokyo",icon:"🗼",cols:4,rows:4,style:"style-glass",bg:"#14061f",card:"linear-gradient(160deg,#2c0d45,#12051c)",border:"#f472b6",items:["🗼","🍣","🍜","🍙","🍡","🌸","🎌","🚄","🎮","👾","🏮","🦊","⚡","🌃","🎧","🧋"],colors:["#e11d48","#f97316","#eab308","#475569","#ec4899","#f472b6","#dc2626","#2563eb","#8b5cf6","#22c55e","#ef4444","#ea580c","#06b6d4","#6366f1","#0ea5e9","#a855f7"]},
  {name:"Pulau Bajak Laut",icon:"🏴‍☠️",cols:4,rows:4,style:"style-pill",bg:"#04171c",card:"linear-gradient(160deg,#09303b,#04151a)",border:"#14b8a6",items:["🏴‍☠️","⚓","⛵","🦜","🪙","💎","🗺️","🧭","💣","🗡️","🍾","🦈","🌴","🦀","👑","🔭"],colors:["#334155","#475569","#0ea5e9","#ef4444","#eab308","#06b6d4","#d97706","#2563eb","#1e293b","#64748b","#16a34a","#0284c7","#22c55e","#f97316","#fbbf24","#8b5cf6"]},
  {name:"Labirin Neon",icon:"⚡",cols:4,rows:4,style:"style-circle",bg:"#04081f",card:"linear-gradient(160deg,#0a164a,#04081f)",border:"#38bdf8",items:["⚡","🔮","💠","🔷","🔶","🔺","🟣","🟢","🔵","🟡","🟠","🔴","⭐","✨","💫","💥"],colors:["#eab308","#8b5cf6","#06b6d4","#2563eb","#f97316","#ef4444","#9333ea","#16a34a","#3b82f6","#facc15","#ea580c","#dc2626","#fbbf24","#38bdf8","#ec4899","#f43f5e"]},
  {name:"Kerajaan Es",icon:"🧊",cols:4,rows:4,style:"style-glass",bg:"#041426",card:"linear-gradient(160deg,#0c2e54,#05172b)",border:"#60a5fa",items:["🧊","❄️","💎","🫧","🌊","🐧","🦭","🐻‍❄️","🐋","⛄","🎿","🌬️","🏔️","🔮","✨","🌙"],colors:["#38bdf8","#0ea5e9","#2563eb","#06b6d4","#0284c7","#475569","#64748b","#94a3b8","#1d4ed8","#6366f1","#8b5cf6","#7dd3fc","#3b82f6","#a855f7","#eab308","#f59e0b"]},
  {name:"Volkano Api",icon:"🌋",cols:4,rows:4,style:"style-tile",bg:"#210703",card:"linear-gradient(160deg,#4a1007,#210703)",border:"#ef4444",items:["🌋","🔥","💥","☄️","☀️","⚡","🧨","🌶️","🦊","🦁","🐉","🎃","🔶","🧡","❤️","🚨"],colors:["#dc2626","#ef4444","#f97316","#eab308","#f59e0b","#fbbf24","#e11d48","#b91c1c","#ea580c","#d97706","#991b1b","#facc15","#fb923c","#fdba74","#f43f5e","#be123c"]},
  {name:"Galaksi Master",icon:"🌌",cols:5,rows:4,style:"style-circle",bg:"#08031a",card:"linear-gradient(160deg,#180947,#08031a)",border:"#a855f7",items:["🌌","🪐","🚀","🛸","👽","👾","🌟","✨","☄️","🌙","☀️","🌍","🔭","🛰️","⚡","🔮","💎","🌈","💫","🌀"],colors:["#7c3aed","#8b5cf6","#ef4444","#10b981","#22c55e","#a855f7","#eab308","#38bdf8","#06b6d4","#f59e0b","#f97316","#2563eb","#6366f1","#ec4899","#facc15","#9333ea","#0ea5e9","#e11d48","#d946ef","#14b8a6"]},
  {name:"Arcade Retro",icon:"🕹️",cols:5,rows:4,style:"style-tile",bg:"#0e051c",card:"linear-gradient(160deg,#230d45,#0e051c)",border:"#ec4899",items:["🕹️","👾","🎮","🎲","🃏","🎯","🎳","🏆","🥇","⚡","🔥","💎","💣","🛡️","⚔️","🔑","🍒","🍋","🔔","7️⃣"],colors:["#ec4899","#22c55e","#3b82f6","#ef4444","#475569","#e11d48","#f97316","#eab308","#f59e0b","#06b6d4","#dc2626","#0ea5e9","#64748b","#8b5cf6","#16a34a","#d97706","#f43f5e","#facc15","#fbbf24","#a855f7"]},
  {name:"Hutan Mistis",icon:"🍄",cols:5,rows:4,style:"style-pill",bg:"#041910",card:"linear-gradient(160deg,#0b3b26,#041910)",border:"#34d399",items:["🍄","🌿","🍀","🌸","🦋","🦉","🦊","🦌","🐺","🧚","🪄","🔮","💎","🌙","⭐","🔥","💧","🍃","🌲","🌺"],colors:["#ef4444","#16a34a","#22c55e","#f472b6","#38bdf8","#92400e","#ea580c","#d97706","#64748b","#ec4899","#a855f7","#8b5cf6","#06b6d4","#eab308","#f59e0b","#dc2626","#0ea5e9","#10b981","#059669","#e11d48"]},
  {name:"Markas Agen",icon:"🕵️",cols:5,rows:4,style:"style-glass",bg:"#090d16",card:"linear-gradient(160deg,#162036,#090d16)",border:"#38bdf8",items:["🕵️","🕶️","💼","🔑","🔐","📡","🛰️","💻","📱","📷","🔦","🧭","🗺️","🚁","🏎️","⚡","💎","📁","🎯","🚨"],colors:["#475569","#1e293b","#92400e","#eab308","#f59e0b","#06b6d4","#3b82f6","#2563eb","#0ea5e9","#64748b","#facc15","#10b981","#d97706","#16a34a","#dc2626","#a855f7","#38bdf8","#ec4899","#e11d48","#ef4444"]},
  {name:"Olimpus Dewa",icon:"🏛️",cols:5,rows:4,style:"style-circle",bg:"#171004",card:"linear-gradient(160deg,#38270a,#171004)",border:"#fbbf24",items:["🏛️","⚡","🔥","🌊","☀️","🌙","🏹","⚔️","🛡️","🦅","🦉","🦁","🐎","👑","🏆","💎","🍇","🫒","🔱","🌟"],colors:["#64748b","#eab308","#ef4444","#0ea5e9","#f59e0b","#6366f1","#16a34a","#dc2626","#475569","#92400e","#d97706","#ea580c","#a16207","#fbbf24","#facc15","#06b6d4","#9333ea","#84cc16","#2563eb","#ec4899"]},
  {name:"Dimensi Akhir",icon:"👑",cols:5,rows:4,style:"style-glass",bg:"#120317",card:"linear-gradient(160deg,#2e083b,#120317)",border:"#f43f5e",items:["👑","💎","⚡","🔥","🌌","🐉","🦄","🦅","🔮","🪄","🏆","⭐","💫","🌈","❄️","🌊","🌸","🎯","🚀","💠"],colors:["#fbbf24","#06b6d4","#eab308","#ef4444","#8b5cf6","#dc2626","#ec4899","#f97316","#9333ea","#a855f7","#f59e0b","#facc15","#38bdf8","#22c55e","#0ea5e9","#2563eb","#f472b6","#e11d48","#10b981","#6366f1"]}
];

const LEVELS = THEMES.map((t, lv) => {
  const padCount = t.cols * t.rows;
  const startLen = lv < 5 ? 3 : lv < 15 ? 4 : 5;
  const rounds = lv < 10 ? 3 : lv < 20 ? 4 : 5;
  const flashMs = Math.max(210, 460 - lv * 8);
  const pauseMs = Math.max(120, 280 - lv * 5);
  const diff = lv < 5 ? "MUDAH" : lv < 10 ? "NORMAL" : lv < 15 ? "SULIT" : lv < 20 ? "EXPERT" : lv < 25 ? "MASTER" : "LEGENDA";
  const diffColor = lv < 5 ? "#34d399" : lv < 10 ? "#38bdf8" : lv < 15 ? "#fbbf24" : lv < 20 ? "#f97316" : lv < 25 ? "#f43f5e" : "#e879f9";
  return { ...t, padCount, startLen, rounds, flashMs, pauseMs, replay: lv < 25, diff, diffColor };
});

/* ======= MEMORY + LOCALSTORAGE STATE ======= */
let memMaxLv = 0;
let memBest = {};
let memStars = {};

function lsGet(k, d){try{const v=localStorage.getItem('mzkyzak_simon2_'+k);return v!==null?JSON.parse(v):d}catch(e){return d}}
function lsSet(k, v){try{localStorage.setItem('mzkyzak_simon2_'+k,JSON.stringify(v))}catch(e){}}

memMaxLv = lsGet('maxLv', 0);
for(let i=0;i<30;i++){
  const b = lsGet('best_'+i, 0); if(b) memBest[i] = b;
  const s = lsGet('stars_'+i, 0); if(s) memStars[i] = s;
}

function getLvBest(lv){return memBest[lv] || 0}
function setLvBest(lv, s){if(s > getLvBest(lv)){memBest[lv]=s; lsSet('best_'+lv, s);}}
function getLvStars(lv){return memStars[lv] || 0}
function setLvStars(lv, s){if(s > getLvStars(lv)){memStars[lv]=s; lsSet('stars_'+lv, s);}}
function getMaxLv(){return memMaxLv}
function setMaxLv(lv){if(lv > memMaxLv){memMaxLv=lv; lsSet('maxLv', lv);}}

/* ======= GAME STATE ======= */
let selectedLv = 0;
let sfxOn = true;
let seq = [];
let playerIdx = 0;
let currentRound = 1;
let isShowingSeq = false;
let isPlayerTurn = false;
let currentScore = 0;
let replayCount = 0;
let gameToken = 0;
let aCtx = null;

/* ======= AUDIO ======= */
function getAudioCtx(){
  if(!aCtx) aCtx = new (window.AudioContext||window.webkitAudioContext)();
  if(aCtx.state === 'suspended') aCtx.resume().catch(()=>{});
  return aCtx;
}
function playTone(idx, dur=180){
  if(!sfxOn) return;
  try{
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const scale = [261.6,293.7,329.6,349.2,392.0,440.0,493.9,523.3,587.3,659.3,698.5,784.0];
    osc.type = 'sine';
    osc.frequency.value = scale[idx % scale.length];
    gain.gain.setValueAtTime(0.24, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur/1000);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + dur/1000);
  }catch(e){}
}
function playWrong(){
  if(!sfxOn) return;
  try{
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.value = 110;
    gain.gain.setValueAtTime(0.26, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.45);
  }catch(e){}
}
function playWin(){
  if(!sfxOn) return;
  [0,2,4,7].forEach((n,i)=>setTimeout(()=>playTone(n, 150), i*100));
}
function toggleSfx(){
  sfxOn = !sfxOn;
  document.getElementById('sfxBtn').textContent = sfxOn?'🔊':'🔇';
  document.getElementById('sfxBtn2').textContent = sfxOn?'🔊':'🔇';
}

/* ======= MENU ======= */
function buildMenu(){
  const maxLv = getMaxLv();
  const grid = document.getElementById('lvGrid');
  grid.innerHTML = '';
  let totalStars = 0;
  for(let i=0;i<30;i++){
    const st = getLvStars(i);
    totalStars += st;
    const el = document.createElement('div');
    const locked = i > maxLv;
    el.className = 'lv-num' + (i===selectedLv?' sel':'') + (locked?' locked':'');
    if(locked){
      el.textContent = '🔒';
    } else {
      el.textContent = st>=3 ? '⭐' : st>0 ? '✓'+(i+1) : (i+1);
      el.onclick = ()=>{selectedLv=i; buildMenu();};
    }
    grid.appendChild(el);
  }
  document.getElementById('totalStars').textContent = totalStars;
  document.getElementById('bestLv').textContent = (maxLv+1) + '/30';

  const lv = LEVELS[selectedLv];
  document.getElementById('lvIc').textContent = lv.icon;
  document.getElementById('lvIc').style.background = lv.card;
  document.getElementById('lvName').textContent = 'Level '+(selectedLv+1)+' — '+lv.name;
  document.getElementById('lvMeta').textContent = 'Grid '+lv.cols+'×'+lv.rows+' ('+lv.padCount+' benda) · '+lv.rounds+' ronde';
  document.getElementById('lvBadge').textContent = lv.diff;
  document.getElementById('lvBadge').style.background = lv.diffColor+'22';
  document.getElementById('lvBadge').style.color = lv.diffColor;
  document.getElementById('lvInfo').style.borderColor = lv.diffColor+'55';
}

/* ======= GAME ======= */
function applyLevelTheme(lv){
  document.body.style.background = 'radial-gradient(ellipse at 50% -10%,'+lv.border+'44 0%,'+lv.bg+' 65%,#04060d 100%)';
  const card = document.getElementById('mainCard');
  card.style.background = lv.card;
  card.style.borderColor = lv.border+'88';
}

function resetTheme(){
  document.body.style.background = '';
  const card = document.getElementById('mainCard');
  card.style.background = '';
  card.style.borderColor = '';
}

function buildPads(){
  const lv = LEVELS[selectedLv];
  const grid = document.getElementById('padsGrid');
  grid.innerHTML = '';
  grid.className = 'pads-grid cols-'+lv.cols + (lv.style ? ' '+lv.style : '');
  grid.style.gridTemplateColumns = 'repeat('+lv.cols+', 1fr)';
  for(let i=0;i<lv.padCount;i++){
    const pad = document.createElement('div');
    pad.className = 'pad disabled';
    pad.style.background = lv.colors[i % lv.colors.length];
    pad.style.setProperty('--glow', lv.colors[i % lv.colors.length]);
    pad.textContent = lv.items[i % lv.items.length];
    pad.onclick = ()=>padTap(i);
    grid.appendChild(pad);
  }
}

function setPadsDisabled(disabled){
  document.querySelectorAll('.pad').forEach(p=>{
    if(disabled) p.classList.add('disabled');
    else p.classList.remove('disabled');
  });
}

function wait(ms){return new Promise(r=>setTimeout(r, ms));}

async function flashPad(idx, dur, token){
  if(token !== gameToken) return;
  const pads = document.querySelectorAll('.pad');
  const pad = pads[idx];
  if(!pad) return;
  const lv = LEVELS[selectedLv];
  playTone(idx, dur);
  pad.classList.add('lit');
  await wait(dur);
  if(token !== gameToken) return;
  pad.classList.remove('lit');
  await wait(lv.pauseMs);
}

function setStatus(html){
  document.getElementById('statusBar').innerHTML = html;
}

async function showSequence(){
  const token = gameToken;
  isShowingSeq = true;
  isPlayerTurn = false;
  setPadsDisabled(true);
  document.getElementById('replayBtn').style.display = 'none';
  setStatus('<span class="dot" style="background:var(--gold)"></span> Perhatikan polanya...');
  await wait(500);
  if(token !== gameToken) return;
  const lv = LEVELS[selectedLv];
  for(let i=0;i<seq.length;i++){
    if(token !== gameToken) return;
    await flashPad(seq[i], lv.flashMs, token);
  }
  if(token !== gameToken) return;
  isShowingSeq = false;
  isPlayerTurn = true;
  playerIdx = 0;
  setPadsDisabled(false);
  setStatus('<span class="dot" style="background:var(--mint)"></span> Giliranmu! Tekan urutan yang benar');
  if(lv.replay && replayCount < 1){
    document.getElementById('replayBtn').style.display = '';
  }
}

function addRandomStep(){
  const lv = LEVELS[selectedLv];
  seq.push(Math.floor(Math.random() * lv.padCount));
}

function padTap(idx){
  if(!isPlayerTurn || isShowingSeq) return;
  const token = gameToken;
  const pads = document.querySelectorAll('.pad');
  const lv = LEVELS[selectedLv];

  playTone(idx, 140);
  pads[idx].classList.add('lit');
  setTimeout(()=>{if(pads[idx]) pads[idx].classList.remove('lit');}, 180);

  if(seq[playerIdx] !== idx){
    pads[idx].classList.add('wrong');
    setTimeout(()=>{if(pads[idx]) pads[idx].classList.remove('wrong');}, 450);
    playWrong();
    isPlayerTurn = false;
    setPadsDisabled(true);
    setStatus('❌ Salah! Urutan ke-'+(playerIdx+1));
    setTimeout(()=>{if(token === gameToken) showResult(false, 0);}, 700);
    return;
  }

  playerIdx++;
  currentScore += 10 + selectedLv * 2;
  document.getElementById('score').textContent = currentScore;
  document.getElementById('seqLen').textContent = playerIdx+'/'+seq.length;

  if(playerIdx >= seq.length){
    isPlayerTurn = false;
    setPadsDisabled(true);
    if(currentRound >= lv.rounds){
      playWin();
      setStatus('🎉 Level '+(selectedLv+1)+' Selesai!');
      const stars = replayCount === 0 ? 3 : 2;
      setTimeout(()=>{if(token === gameToken) showResult(true, stars);}, 550);
    } else {
      currentRound++;
      setStatus('✨ Benar! Ronde '+currentRound+'/'+lv.rounds+'...');
      setTimeout(()=>{
        if(token !== gameToken) return;
        addRandomStep();
        document.getElementById('roundTxt').textContent = currentRound+'/'+lv.rounds;
        document.getElementById('seqLen').textContent = '0/'+seq.length;
        showSequence();
      }, 650);
    }
  }
}

function showResult(won, stars){
  const overlay = document.getElementById('overlay');
  if(won){
    document.getElementById('oEmo').textContent = stars>=3?'🌟':'⭐';
    document.getElementById('oTitle').textContent = 'Level '+(selectedLv+1)+' Clear!';
    document.getElementById('oText').innerHTML =
      '⭐'.repeat(stars) + '☆'.repeat(3-stars) + '<br>' +
      'Tema: '+LEVELS[selectedLv].name+'<br>' +
      'Skor: '+currentScore;
    document.getElementById('oBtn').textContent = selectedLv<29 ? '▶ Lanjut Level '+(selectedLv+2) : '🏆 Semua Tamat!';
    setLvBest(selectedLv, currentScore);
    setLvStars(selectedLv, stars);
    if(selectedLv < 29) setMaxLv(selectedLv+1);
    overlay.dataset.action = selectedLv<29 ? 'next' : 'menu';
  } else {
    document.getElementById('oEmo').textContent = '💀';
    document.getElementById('oTitle').textContent = 'Game Over';
    document.getElementById('oText').innerHTML =
      'Salah di Ronde '+currentRound+' (urutan ke-'+(playerIdx+1)+')<br>'+
      'Skor: '+currentScore;
    document.getElementById('oBtn').textContent = '↻ Coba Lagi';
    if(currentScore > 0) setLvBest(selectedLv, currentScore);
    overlay.dataset.action = 'retry';
  }
  overlay.classList.add('show');
}

function overlayAction(){
  const action = document.getElementById('overlay').dataset.action;
  document.getElementById('overlay').classList.remove('show');
  if(action === 'next'){
    selectedLv++;
    startGame();
  } else if(action === 'retry'){
    startGame();
  } else {
    backToMenu();
  }
}

function startGame(){
  if(selectedLv > getMaxLv()) selectedLv = getMaxLv();
  gameToken++;
  const lv = LEVELS[selectedLv];
  document.getElementById('menuScreen').classList.add('hide');
  document.getElementById('gameScreen').classList.remove('hide');
  document.getElementById('overlay').classList.remove('show');
  document.getElementById('gLogo').textContent = lv.icon;
  document.getElementById('gTitle').textContent = 'Level '+(selectedLv+1);
  document.getElementById('gWorld').textContent = lv.name.toUpperCase();
  document.getElementById('score').textContent = '0';
  document.getElementById('replayBtn').style.display = 'none';

  applyLevelTheme(lv);

  currentScore = 0;
  replayCount = 0;
  currentRound = 1;
  seq = [];
  playerIdx = 0;

  buildPads();
  for(let i=0;i<lv.startLen;i++) addRandomStep();

  document.getElementById('roundTxt').textContent = '1/'+lv.rounds;
  document.getElementById('seqLen').textContent = '0/'+seq.length;
  showSequence();
}

function replaySeq(){
  if(isShowingSeq || !isPlayerTurn) return;
  replayCount++;
  showSequence();
}

function backToMenu(){
  gameToken++;
  isShowingSeq = false;
  isPlayerTurn = false;
  seq = [];
  document.getElementById('gameScreen').classList.add('hide');
  document.getElementById('menuScreen').classList.remove('hide');
  document.getElementById('overlay').classList.remove('show');
  resetTheme();
  buildMenu();
}

/* ======= INIT ======= */
buildMenu();
</script>
</body>
</html>`;

export const config = {
  name: "simon",
  alias: ["simonsays", "ingatpola", "simonpro"],
  category: "game",
  description: "🔮 Simon Says: Ikuti pola warna 30 level unik, beda grid, background & benda di tiap level!",
  usage: ".simon",
  example: ".simon",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "🔮", key: m.key } });

    const rich = new AIRich(sock);
    rich.addSubmessage({ type: "text", text: "🔮 *SIMON SAYS — MZKYZAK*" });
    rich.addSubmessage({
      type: "text",
      text:
        `🧠 *INGAT POLA WARNA & BENDA*\n\n` +
        `🎮 *CARA MAIN*\n` +
        `• Perhatikan urutan benda yang menyala\n` +
        `• Tekan kembali sesuai urutan\n` +
        `• Selesaikan semua ronde di tiap level!\n\n` +
        `✨ *30 LEVEL UNIK*\n` +
        `• Tata grid bertahap: 2×2 → 3×2 → 3×3 → 4×3 → 4×4 → 5×4\n` +
        `• Beda tema, background, bentuk pad & benda di setiap level!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ Powered by MZKYZAK`,
    });

    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: GAME_SIMON_HTML,
          trusted_sources: [],
        },
      },
    });

    await rich.send(m.chat, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true,
    });
  } catch (error) {
    te(error, { m, sock }, "[SIMON]");
  }
}
