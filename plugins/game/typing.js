/**
 * plugins/game/typing.js — MZKYZAK BOT
 * =========================================================
 * TYPING MASTER PRO (WIDE AMOLED & LONG TEXT EDITION)
 * ---------------------------------------------------------
 * - Layout Luas & Lebar (Responsive up to 820px)
 * - Teks Panjang & Huruf Besar Jelas (clamp 20px - 27px)
 * - Auto-Scroll Menjaga Caret Selalu di Tengah Layar
 * - Level 1 - 10 : Paragraf Bahasa Indonesia Lengkap & Inspiratif
 * - Level 11 - 20: Full English Paragraphs & Famous Quotes
 * - Level 21 - 30: Real-World Coding Snippets (JS, Python, React, Async)
 * - Web Audio Mechanical Keyboard Switch Feedback
 * - Real-time Live WPM, Accuracy %, Mistakes, Timer, Records
 * =========================================================
 */

'use strict';

const safeJson = (obj) => JSON.stringify(obj)
  .replace(/</g, "\\u003c")
  .replace(/>/g, "\\u003e")
  .replace(/&/g, "\\u0026")
  .replace(/\u2028|\u2029/g, "");

function buildTypingHtml({ playerName = "Pemain" } = {}) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Typing Master Pro</title>
<style>
:root{
  --bg:#080b12;--card:#101624;--card2:#182236;--border:#24324a;
  --ink:#f8fafc;--soft:#94a3b8;--muted:#57667e;
  --acc:#38bdf8;--acc-glow:rgba(56,189,248,0.28);
  --green:#22c55e;--green-glow:rgba(34,197,94,0.28);
  --red:#f43f5e;--red-bg:rgba(244,63,94,0.24);
  --yellow:#fbbf24;--purple:#a855f7;
  --font-sans:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
  --font-mono:ui-monospace,'SF Mono','Fira Code','Cascadia Code',Consolas,monospace;
}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{background:transparent;color:var(--ink);font-family:var(--font-sans);min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased}
.stage{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:16px 12px}

/* TAMPILAN LEBAR & LUAS */
.app{width:100%;max-width:820px;border-radius:22px;overflow:hidden;position:relative;background:linear-gradient(180deg,#151f34 0%,#0e1628 35%,var(--bg) 100%);border:1px solid var(--border);box-shadow:0 24px 60px rgba(0,0,0,0.7);padding:18px 20px 22px}

/* Top Bar */
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.07)}
.brand{display:flex;align-items:center;gap:12px}
.logo-box{width:42px;height:42px;border-radius:13px;background:linear-gradient(135deg,var(--acc),#0284c7);display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 4px 16px var(--acc-glow)}
.title-wrap h1{font-size:16px;font-weight:800;letter-spacing:0.3px;color:#fff}
.title-wrap p{font-size:12px;color:var(--soft);display:flex;align-items:center;gap:6px;margin-top:2px}
.player-pill{background:rgba(56,189,248,0.14);color:var(--acc);padding:2px 9px;border-radius:7px;font-weight:700;font-size:11px}
.top-actions{display:flex;align-items:center;gap:8px}
.icon-btn{background:var(--card2);border:1px solid var(--border);color:var(--soft);width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;cursor:pointer;transition:all .15s ease}
.icon-btn:active{transform:scale(0.92);background:var(--border)}
.icon-btn.active{color:var(--green);border-color:var(--green);background:rgba(34,197,94,0.14)}

/* Category Bar */
.cat-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.cat-btn{padding:9px 6px;font-size:12px;font-weight:800;border-radius:12px;border:1px solid var(--border);background:var(--card);color:var(--soft);cursor:pointer;text-align:center;transition:all .2s ease}
.cat-btn.active{background:linear-gradient(135deg,rgba(56,189,248,0.22),rgba(14,165,233,0.12));border-color:var(--acc);color:#fff;box-shadow:0 2px 10px var(--acc-glow)}

/* Level Header */
.lvl-banner{display:flex;align-items:center;justify-content:space-between;background:var(--card);border:1px solid var(--border);border-radius:14px;padding:10px 14px;margin-bottom:12px}
.lvl-info{display:flex;align-items:center;gap:10px}
.lvl-badge{background:linear-gradient(135deg,#38bdf8,#6366f1);color:#fff;font-weight:800;font-size:12px;padding:4px 11px;border-radius:20px;letter-spacing:0.5px}
.lvl-desc{font-size:13px;color:var(--soft);font-weight:700}
.lvl-pick-btn{background:var(--card2);border:1px solid var(--border);color:var(--acc);font-size:12px;font-weight:800;padding:5px 12px;border-radius:9px;cursor:pointer;display:flex;align-items:center;gap:5px}

/* Stats Bar */
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}
.stat-card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:10px 6px;text-align:center}
.stat-label{font-size:10px;color:var(--muted);text-transform:uppercase;font-weight:800;letter-spacing:0.5px}
.stat-val{font-size:22px;font-weight:900;color:var(--ink);margin-top:3px;font-family:var(--font-mono)}
.stat-val.acc{color:var(--green)}
.stat-val.wpm{color:var(--acc)}
.stat-val.time{color:var(--yellow)}

/* TEKS PANJANG & HURUF BESAR JELAS */
.text-stage{position:relative;background:var(--card);border:2px solid var(--border);border-radius:16px;padding:22px 18px;margin-bottom:12px;min-height:190px;max-height:340px;overflow-y:auto;cursor:text;transition:border-color .2s ease;scrollbar-width:thin}
.text-stage::-webkit-scrollbar{width:6px}
.text-stage::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px}
.text-stage.focused{border-color:var(--acc);box-shadow:0 0 0 3px var(--acc-glow)}
.text-flow{font-family:var(--font-mono);font-size:clamp(19px,3.2vw,26px);line-height:1.9;letter-spacing:0.4px;word-break:break-word;user-select:none}
.text-flow span{position:relative;border-radius:4px;transition:color .08s ease}
.text-flow span.ok{color:var(--green);font-weight:700}
.text-flow span.err{color:var(--red);background:var(--red-bg);text-decoration:underline 2.5px var(--red)}
.text-flow span.pending{color:var(--muted)}
.text-flow span.caret{position:relative;color:#fff}
.text-flow span.caret::before{content:'';position:absolute;left:-2px;top:6%;bottom:6%;width:3px;background:var(--acc);border-radius:3px;box-shadow:0 0 8px var(--acc);animation:caretBlink 0.9s infinite}
@keyframes caretBlink{0%,100%{opacity:1}50%{opacity:0}}

/* Hidden Input */
.real-input{position:absolute;opacity:0;pointer-events:none;width:10px;height:10px;top:0;left:0}

/* Helper Text */
.type-helper{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:12px;padding:0 6px}
.type-helper span b{color:var(--soft)}

/* Action Buttons */
.controls{display:grid;grid-template-columns:1fr 2fr;gap:10px}
.btn{border:0;border-radius:13px;padding:13px 18px;font-size:14px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all .15s ease}
.btn:active{transform:scale(0.97)}
.btn-alt{background:var(--card2);color:var(--soft);border:1px solid var(--border)}
.btn-alt:hover{color:var(--ink);background:var(--border)}
.btn-primary{background:linear-gradient(135deg,var(--acc),#0284c7);color:#041525;font-weight:900;box-shadow:0 4px 16px var(--acc-glow)}
.btn-primary:hover{opacity:.95}

/* Level Selector Drawer / Modal */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;z-index:99;padding:16px}
.modal-overlay.open{display:flex}
.modal{background:var(--card);border:1px solid var(--border);border-radius:22px;width:100%;max-width:440px;padding:20px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 26px 70px rgba(0,0,0,0.85)}
.modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--border)}
.modal-head h2{font-size:16px;font-weight:800}
.close-btn{background:none;border:none;color:var(--soft);font-size:20px;cursor:pointer;padding:4px}
.lvl-grid-scroll{overflow-y:auto;padding-right:4px;display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.lvl-grid-scroll::-webkit-scrollbar{width:4px}
.lvl-grid-scroll::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px}
.lvl-item{background:var(--card2);border:1px solid var(--border);border-radius:13px;padding:11px 4px;text-align:center;cursor:pointer;transition:all .15s ease}
.lvl-item:active{transform:scale(0.92)}
.lvl-item.current{border-color:var(--acc);background:rgba(56,189,248,0.18)}
.lvl-item.passed{border-color:rgba(34,197,94,0.45)}
.lvl-num{font-size:15px;font-weight:800;color:var(--ink);font-family:var(--font-mono)}
.lvl-stars{font-size:10px;color:var(--yellow);margin-top:2px;min-height:14px}

/* Result Modal */
.res-card{text-align:center;padding:12px 6px}
.res-trophy{font-size:46px;margin-bottom:10px;animation:bounce 0.8s ease}
@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.res-title{font-size:20px;font-weight:800;color:#fff}
.res-sub{font-size:13px;color:var(--soft);margin-top:4px}
.res-stars{font-size:26px;color:var(--yellow);margin:12px 0 18px;letter-spacing:5px}
.res-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;background:var(--card2);border:1px solid var(--border);border-radius:16px;padding:14px;margin-bottom:18px}
.metric-box p{font-size:11px;color:var(--muted);text-transform:uppercase;font-weight:800}
.metric-box h3{font-size:22px;font-weight:900;font-family:var(--font-mono);margin-top:3px}
.res-btns{display:flex;flex-direction:column;gap:10px}
</style>
</head>
<body>
<div class="stage">
  <div class="app">
    <!-- Top Bar -->
    <div class="top">
      <div class="brand">
        <div class="logo-box">⌨️</div>
        <div class="title-wrap">
          <h1>Typing Master Pro</h1>
          <p><span class="player-pill" id="pName">Player</span> <span id="catBadge">🇮🇩 Indo</span></p>
        </div>
      </div>
      <div class="top-actions">
        <button class="icon-btn active" id="soundBtn" title="Suara Ketikan">🔊</button>
        <button class="icon-btn" id="openLvlBtn" title="Pilih Level">☰</button>
      </div>
    </div>

    <!-- Category Tabs -->
    <div class="cat-tabs">
      <button class="cat-btn active" data-cat="0">🇮🇩 Level 1-10 (Indo)</button>
      <button class="cat-btn" data-cat="1">🇬🇧 Level 11-20 (English)</button>
      <button class="cat-btn" data-cat="2">💻 Level 21-30 (Coding)</button>
    </div>

    <!-- Level Banner -->
    <div class="lvl-banner">
      <div class="lvl-info">
        <span class="lvl-badge" id="lvlBadge">LVL 1</span>
        <span class="lvl-desc" id="lvlTitle">Bahasa Indonesia Dasar</span>
      </div>
      <button class="lvl-pick-btn" id="quickPickBtn">Level <span id="curNum">1</span>/30 ▾</button>
    </div>

    <!-- Stats Bar -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">WPM</div>
        <div class="stat-val wpm" id="statWpm">0</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Akurasi</div>
        <div class="stat-val acc" id="statAcc">100%</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Waktu</div>
        <div class="stat-val time" id="statTime">00:00</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Salah</div>
        <div class="stat-val" id="statMistakes" style="color:var(--red)">0</div>
      </div>
    </div>

    <!-- Typing Area (Luas & Huruf Besar) -->
    <div class="text-stage" id="stageBox">
      <div class="text-flow" id="textFlow"></div>
      <input type="text" class="real-input" id="realInput" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
    </div>

    <!-- Helper Text -->
    <div class="type-helper">
      <span>Tap kotak teks untuk <b>mulai mengetik</b></span>
      <span id="charProgress">0/0 Karakter</span>
    </div>

    <!-- Controls -->
    <div class="controls">
      <button class="btn btn-alt" id="resetBtn">⟳ Ulangi</button>
      <button class="btn btn-primary" id="focusBtn">Mulai Ketik ✍️</button>
    </div>
  </div>
</div>

<!-- Modal Level Selector -->
<div class="modal-overlay" id="lvlModal">
  <div class="modal">
    <div class="modal-head">
      <h2>Pilih Level (1 - 30)</h2>
      <button class="close-btn" id="closeLvlBtn">✕</button>
    </div>
    <div class="lvl-grid-scroll" id="lvlGrid"></div>
  </div>
</div>

<!-- Modal Hasil Game -->
<div class="modal-overlay" id="resModal">
  <div class="modal">
    <div class="res-card">
      <div class="res-trophy" id="resTrophy">🏆</div>
      <h2 class="res-title" id="resTitle">Level Selesai!</h2>
      <p class="res-sub" id="resSub">Kerja bagus, pertahankan ritmemu!</p>
      <div class="res-stars" id="resStars">⭐⭐⭐</div>

      <div class="res-metrics">
        <div class="metric-box">
          <p>WPM</p>
          <h3 style="color:var(--acc)" id="resWpm">0</h3>
        </div>
        <div class="metric-box">
          <p>Akurasi</p>
          <h3 style="color:var(--green)" id="resAcc">100%</h3>
        </div>
        <div class="metric-box">
          <p>Waktu</p>
          <h3 style="color:var(--yellow)" id="resTime">0s</h3>
        </div>
      </div>

      <div class="res-btns">
        <button class="btn btn-primary" id="nextLvlBtn" style="width:100%">Level Selanjutnya ➔</button>
        <button class="btn btn-alt" id="retryLvlBtn" style="width:100%">⟳ Coba Lagi</button>
      </div>
    </div>
  </div>
</div>

<script>
(function(){
  var CFG = ${safeJson({ playerName })};
  var $ = function(id){ return document.getElementById(id); };

  // ================= 30 LEVELS DATA (PARAGRAF PANJANG & BERBOBOT) =================
  var LEVELS = [
    // --- 1 to 10: Bahasa Indonesia ---
    { id: 1, cat: 0, title: "Pagi Hari & Keluarga", text: "Pagi hari yang cerah selalu membawa energi positif untuk memulai aktivitas dengan penuh semangat. Menikmati secangkir teh hangat bersama keluarga adalah kebahagiaan sederhana yang sangat berharga." },
    { id: 2, cat: 0, title: "Pemandangan Alam Asri", text: "Hamparan sawah hijau membentang luas di bawah sinar matahari terbit yang hangat. Gemericik air sungai yang mengalir jernih menciptakan suasana damai dan menyejukkan hati siapa saja yang memandangnya." },
    { id: 3, cat: 0, title: "Belajar & Wawasan", text: "Belajar hal baru setiap hari adalah kunci utama untuk terus berkembang di era modern. Jangan pernah merasa cepat puas dengan apa yang sudah kamu raih karena ilmu pengetahuan tidak pernah ada batasnya." },
    { id: 4, cat: 0, title: "Disiplin & Ketangguhan", text: "Kedisiplinan dan kerja keras adalah pondasi terkuat dalam meraih impian besar. Rintangan dan kegagalan bukanlah akhir dari segalanya melainkan pelajaran berharga untuk melangkah lebih tangguh lagi." },
    { id: 5, cat: 0, title: "Ritme Mengetik Alami", text: "Kecepatan dan ketepatan jari saat mengetik sangat dipengaruhi oleh posisi duduk serta ketenangan pikiran. Latihan yang teratur setiap hari akan melatih memori otot hingga jari bergerak secara alami." },
    { id: 6, cat: 0, title: "Suasana Hujan Malam", text: "Hujan lebat yang mengguyur jalanan kota sejak sore hari menyisakan udara malam yang sejuk dan aroma tanah basah yang khas. Lampu-lampu jalanan berpendar indah memantulkan cahaya di atas aspal yang basah." },
    { id: 7, cat: 0, title: "Jendela Buku Dunia", text: "Membaca buku membuka jendela pengetahuan dunia dan melatih daya berpikir kritis manusia. Dengan membaca kita dapat menjelajahi berbagai belahan bumi serta memahami sudut pandang orang lain secara bijak." },
    { id: 8, cat: 0, title: "Transformasi Digital", text: "Perkembangan teknologi kecerdasan buatan dan otomatisasi telah mengubah cara kita bekerja dan berkomunikasi. Kita dituntut untuk selalu adaptif terhadap inovasi baru agar tidak tertinggal oleh zaman." },
    { id: 9, cat: 0, title: "Persahabatan Sejati", text: "Persahabatan sejati tidak diukur dari seberapa sering kita bertemu melainkan bagaimana kita saling mendukung dalam masa sulit. Kejujuran dan ketulusan hati adalah perekat utama dalam hubungan antarmanusia." },
    { id: 10, cat: 0, title: "Falsafah Persatuan", text: "Pancasila sebagai dasar falsafah bangsa Indonesia mengajarkan nilai kemanusiaan persatuan dan keadilan sosial bagi seluruh rakyat. Menjaga kerukunan di tengah keberagaman budaya adalah kewajiban kita bersama." },

    // --- 11 to 20: English Practice ---
    { id: 11, cat: 1, title: "The Classic Pangram", text: "The quick brown fox jumps gracefully over the lazy sleeping dog near the old oak tree. Pack my red box with five dozen liquor jugs before the morning train departs from the central station." },
    { id: 12, cat: 1, title: "Continuous Progress", text: "Consistent daily practice is the secret ingredient behind mastering any difficult skill. When you commit yourself to improve just one percent each day the compound results will astonish everyone." },
    { id: 13, cat: 1, title: "Courage to Continue", text: "Success is not final and failure is not fatal because only the courage to continue counts in the long run. Believe in your unique abilities and never allow temporary setbacks to define your destiny." },
    { id: 14, cat: 1, title: "Rising from Stumbles", text: "The greatest glory in living lies not in never falling but in rising every single time we stumble. Keep pushing forward with determination and let your passion guide you through the darkest storms." },
    { id: 15, cat: 1, title: "Creativity & Curiosity", text: "Creativity is intelligence having pure fun while solving complex problems with elegance. Great ideas rarely arrive by accident they are the fruit of curiosity continuous learning and brave exploration." },
    { id: 16, cat: 1, title: "Self Mastery Focus", text: "Focus on your personal progress rather than seeking instant validation from others around you. True satisfaction comes from knowing you gave your absolute best effort to the work that matters to you." },
    { id: 17, cat: 1, title: "Future of Computing", text: "Artificial intelligence and cloud computing are rapidly transforming modern industries across the globe. Developing strong technical literacy and problem-solving skills has never been more crucial than today." },
    { id: 18, cat: 1, title: "The First Bold Step", text: "A journey of a thousand miles always begins with a single bold and decisive step in the right direction. Do not fear the vast distance ahead instead embrace the adventure of each day as it unfolds." },
    { id: 19, cat: 1, title: "Engineering Simplicity", text: "Simplicity is the ultimate hallmark of sophisticated software architecture and thoughtful visual design. Removing unnecessary clutter allows the core message and essential functionality to shine brightly." },
    { id: 20, cat: 1, title: "The Power of Spark", text: "Knowledge provides clear vision but unwavering enthusiasm generates the kinetic energy needed to build greatness. Stay humble remain deeply curious and approach every new challenge with an open mind." },

    // --- 21 to 30: Coding Syntax Ringan ---
    { id: 21, cat: 2, title: "Express Server Setup", text: "const port = process.env.PORT || 3000; const host = '127.0.0.1'; console.log('Server listening on ' + host + ':' + port);" },
    { id: 22, cat: 2, title: "Conditional Score Logic", text: "let score = 0; const isBonus = true; if (isBonus && score >= 50) { score += 100; showNotification('Bonus Unlocked!'); }" },
    { id: 23, cat: 2, title: "Array Mapping Function", text: "const users = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }]; const names = users.map((u) => u.name.toUpperCase());" },
    { id: 24, cat: 2, title: "Regex Email Validation", text: "function validateEmail(email) { const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; return regex.test(String(email).toLowerCase()); }" },
    { id: 25, cat: 2, title: "Iteration Card Render", text: "for (let index = 0; index < items.length; index++) { const item = items[index]; if (item.active) renderCard(item); }" },
    { id: 26, cat: 2, title: "Python Discount Calc", text: "def calculate_discount(price, rate=0.15): discounted = price * (1.0 - rate); return round(discounted, 2)" },
    { id: 27, cat: 2, title: "React State Hook Setup", text: "import React, { useState, useEffect } from 'react'; export default function Counter() { const [val, setVal] = useState(0); }" },
    { id: 28, cat: 2, title: "Tailwind JSX Header", text: "<div className='container mx-auto p-4'><header className='flex justify-between items-center'><h1 className='text-2xl font-bold'>Dashboard</h1></header></div>" },
    { id: 29, cat: 2, title: "Async HTTP Fetch Call", text: "const response = await fetch('/api/v1/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });" },
    { id: 30, cat: 2, title: "Database Class Model", text: "class DatabaseClient { constructor(config) { this.config = config; this.connected = false; } async connect() { this.connected = true; } }" }
  ];

  // ================= STATE =================
  var curLvlIndex = 0;
  var typed = '';
  var timerIv = null;
  var elapsedSec = 0;
  var started = false;
  var completed = false;
  var mistakes = 0;
  var soundEnabled = true;
  var records = {};

  try {
    records = JSON.parse(localStorage.getItem('mzk_typing_master') || '{}');
  } catch(e){ records = {}; }

  // Set Player Name
  $('pName').textContent = CFG.playerName || 'Pemain';

  // ================= WEB AUDIO SOUND =================
  var audioCtx = null;
  function playClick(isError) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (isError) {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else {
        osc.type = 'triangle';
        var baseFreq = 420 + Math.random() * 80;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.start(now);
        osc.stop(now + 0.035);
      }
    } catch(e){}
  }

  // ================= LEVEL MANAGEMENT =================
  function loadLevel(idx) {
    clearInterval(timerIv);
    curLvlIndex = Math.max(0, Math.min(idx, LEVELS.length - 1));
    var lvl = LEVELS[curLvlIndex];

    typed = '';
    started = false;
    completed = false;
    elapsedSec = 0;
    mistakes = 0;

    $('lvlBadge').textContent = 'LVL ' + lvl.id;
    $('curNum').textContent = lvl.id;
    $('lvlTitle').textContent = lvl.title;

    var catNames = ['🇮🇩 Indo', '🇬🇧 English', '💻 Coding'];
    $('catBadge').textContent = catNames[lvl.cat];

    // Update cat buttons
    var catBtns = document.querySelectorAll('.cat-btn');
    catBtns.forEach(function(btn){
      btn.classList.toggle('active', parseInt(btn.dataset.cat) === lvl.cat);
    });

    $('statWpm').textContent = '0';
    $('statAcc').textContent = '100%';
    $('statTime').textContent = '00:00';
    $('statMistakes').textContent = '0';

    $('realInput').value = '';
    renderText();
    renderLevelGrid();
    $('stageBox').scrollTop = 0;
  }

  function renderText() {
    var target = LEVELS[curLvlIndex].text;
    var html = '';
    for (var i = 0; i < target.length; i++) {
      var char = target[i];
      var displayChar = (char === ' ') ? '&nbsp;' : char;
      var cls = 'pending';

      if (i < typed.length) {
        cls = (typed[i] === char) ? 'ok' : 'err';
      } else if (i === typed.length) {
        cls = 'caret';
      }
      html += '<span class="' + cls + '">' + displayChar + '</span>';
    }
    $('textFlow').innerHTML = html;
    $('charProgress').textContent = typed.length + '/' + target.length + ' Karakter';

    // Auto-scroll keeping caret visible in center
    var caretEl = $('textFlow').querySelector('.caret');
    if (caretEl) {
      caretEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function calcStats() {
    var target = LEVELS[curLvlIndex].text;
    var correctChars = 0;
    for (var i = 0; i < typed.length; i++) {
      if (typed[i] === target[i]) correctChars++;
    }

    var timeMin = Math.max(elapsedSec, 1) / 60;
    var wpm = Math.round((correctChars / 5) / timeMin);
    var acc = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;

    return { wpm: wpm, acc: acc, correct: correctChars };
  }

  function updateStatsDisplay() {
    var s = calcStats();
    $('statWpm').textContent = s.wpm;
    $('statAcc').textContent = s.acc + '%';
    $('statMistakes').textContent = mistakes;

    var mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    var ss = String(elapsedSec % 60).padStart(2, '0');
    $('statTime').textContent = mm + ':' + ss;
  }

  function finishLevel() {
    clearInterval(timerIv);
    completed = true;
    var s = calcStats();
    var lvl = LEVELS[curLvlIndex];

    var stars = 1;
    if (s.wpm >= 50 && s.acc >= 95) stars = 3;
    else if (s.wpm >= 30 && s.acc >= 90) stars = 2;

    var starStr = '⭐'.repeat(stars);

    // Save record
    var curRec = records['lvl_' + lvl.id] || { wpm: 0, acc: 0, stars: 0 };
    if (s.wpm > curRec.wpm || stars > curRec.stars) {
      records['lvl_' + lvl.id] = { wpm: Math.max(s.wpm, curRec.wpm), acc: Math.max(s.acc, curRec.acc), stars: Math.max(stars, curRec.stars) };
      try { localStorage.setItem('mzk_typing_master', JSON.stringify(records)); } catch(e){}
    }

    $('resTitle').textContent = 'Level ' + lvl.id + ' Selesai!';
    $('resStars').textContent = starStr;
    $('resWpm').textContent = s.wpm;
    $('resAcc').textContent = s.acc + '%';
    $('resTime').textContent = elapsedSec + 's';

    if (stars === 3) {
      $('resTrophy').textContent = '👑';
      $('resSub').textContent = 'Luar biasa! Akurasi dan kecepatan dewa!';
    } else if (stars === 2) {
      $('resTrophy').textContent = '🔥';
      $('resSub').textContent = 'Mantap! Sedikit lagi menuju 3 bintang!';
    } else {
      $('resTrophy').textContent = '👍';
      $('resSub').textContent = 'Bagus! Tingkatkan kecepatan dan akurasi!';
    }

    $('nextLvlBtn').style.display = (curLvlIndex < LEVELS.length - 1) ? 'flex' : 'none';
    $('resModal').classList.add('open');
  }

  // ================= INPUT HANDLER =================
  $('realInput').addEventListener('input', function(e) {
    if (completed) return;
    var target = LEVELS[curLvlIndex].text;
    var prevLen = typed.length;
    typed = this.value;

    if (!started && typed.length > 0) {
      started = true;
      timerIv = setInterval(function(){
        elapsedSec++;
        updateStatsDisplay();
      }, 1000);
    }

    // Check mistake on new char
    if (typed.length > prevLen) {
      var lastIdx = typed.length - 1;
      var isErr = (lastIdx >= target.length || typed[lastIdx] !== target[lastIdx]);
      if (isErr) mistakes++;
      playClick(isErr);
    } else {
      playClick(false); // backspace
    }

    renderText();
    updateStatsDisplay();

    if (typed.length >= target.length) {
      finishLevel();
    }
  });

  // Focus Handling
  function focusInput() {
    $('realInput').focus();
    $('stageBox').classList.add('focused');
  }

  $('stageBox').addEventListener('click', focusInput);
  $('focusBtn').addEventListener('click', focusInput);
  $('realInput').addEventListener('blur', function(){
    $('stageBox').classList.remove('focused');
  });

  // Reset
  $('resetBtn').addEventListener('click', function(){
    loadLevel(curLvlIndex);
    focusInput();
  });

  // Retry from Modal
  $('retryLvlBtn').addEventListener('click', function(){
    $('resModal').classList.remove('open');
    loadLevel(curLvlIndex);
    focusInput();
  });

  // Next Level from Modal
  $('nextLvlBtn').addEventListener('click', function(){
    $('resModal').classList.remove('open');
    if (curLvlIndex < LEVELS.length - 1) {
      loadLevel(curLvlIndex + 1);
      focusInput();
    }
  });

  // Sound Toggle
  $('soundBtn').addEventListener('click', function(){
    soundEnabled = !soundEnabled;
    this.classList.toggle('active', soundEnabled);
    this.textContent = soundEnabled ? '🔊' : '🔇';
  });

  // Category Selector Buttons
  document.querySelectorAll('.cat-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var cat = parseInt(this.dataset.cat);
      var startIdx = cat === 0 ? 0 : (cat === 1 ? 10 : 20);
      loadLevel(startIdx);
      focusInput();
    });
  });

  // Modal Level Grid
  function renderLevelGrid() {
    var grid = $('lvlGrid');
    grid.innerHTML = '';
    for (var i = 0; i < LEVELS.length; i++) {
      var lvl = LEVELS[i];
      var rec = records['lvl_' + lvl.id];
      var item = document.createElement('div');
      item.className = 'lvl-item' + (i === curLvlIndex ? ' current' : '') + (rec ? ' passed' : '');
      var stars = rec && rec.stars ? '⭐'.repeat(rec.stars) : '';
      item.innerHTML = '<div class="lvl-num">' + lvl.id + '</div><div class="lvl-stars">' + stars + '</div>';
      item.onclick = (function(idx){
        return function(){
          $('lvlModal').classList.remove('open');
          loadLevel(idx);
          focusInput();
        };
      })(i);
      grid.appendChild(item);
    }
  }

  $('openLvlBtn').addEventListener('click', function(){
    renderLevelGrid();
    $('lvlModal').classList.add('open');
  });
  $('quickPickBtn').addEventListener('click', function(){
    renderLevelGrid();
    $('lvlModal').classList.add('open');
  });
  $('closeLvlBtn').addEventListener('click', function(){
    $('lvlModal').classList.remove('open');
  });

  // Start at Level 1
  loadLevel(0);
})();
</script>
</body>
</html>`;
}

const DEFAULT_BOT_JID = "867051314767696@bot";
const KAPABILITAS = [34, 58, 29, 1, 67, 60, 55, 8];
const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("");
const randomResponseId = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`;

function buildRichHtmlPayload(html, title = "Card", opts = {}) {
  const q = opts.quoted;
  const qCtx = q && q.key && q.message ? { stanzaId: q.key.id, participant: q.key.participant || q.sender, remoteJid: q.chat || q.key.remoteJid, quotedMessage: q.message } : {};
  return {
    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: { capabilityMetadata: { capabilities: KAPABILITAS } } },
    botForwardedMessage: { message: { richResponseMessage: {
      messageType: 1,
      submessages: [{ messageType: 2, messageText: title }],
      unifiedResponse: { data: Buffer.from(JSON.stringify({
        response_id: randomResponseId(),
        sections: [{ view_model: { primitive: { __typename: "GenAIaeacdsnwHtmlPrimitive", payload: html, trusted_sources: [] }, __typename: "GenAISingleLayoutViewModel" } }],
      })).toString("base64") },
      contextInfo: { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: DEFAULT_BOT_JID }, forwardOrigin: 4, ...qCtx },
    } } },
  };
}

async function sendHtmlCard(sock, m, html, title, emoji = "⌨️") {
  const chatJid = m.chat || m.key?.remoteJid;
  try {
    if (m.react) await m.react(emoji).catch(() => {});
    await sock.relayMessage(chatJid, buildRichHtmlPayload(html, title, { quoted: m }), {});
    return true;
  } catch (err) {
    try {
      const { AIRich } = await import("mzkyzak");
      const rich = new AIRich(sock);
      rich.addSubmessage({ messageType: 2, messageText: title });
      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: { __typename: "GenAIaeacdsnwHtmlPrimitive", payload: html, trusted_sources: [] }
        }
      });
      await rich.send(chatJid, { forwarded: true, includesUnifiedResponse: true, includesSubmessages: true });
      return true;
    } catch (e) {
      console.error(`[HTMLCARD:${title}] gagal kirim:`, err.message);
      await m.reply("❌ Kartu gagal dikirim. Fitur ini butuh WhatsApp versi terbaru.");
      return false;
    }
  }
}

const pluginConfig = {
  name: 'typing',
  alias: ['typingtest', 'typinglive', 'tesketik', 'ngetik', 'typegame'],
  category: 'game',
  description: 'Typing Master Pro: Layar Luas, Huruf Besar & Paragraf Panjang 30 Level',
  usage: '.typing atau .tesketik',
  example: '.typing',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock, conn, usedPrefix, command }) {
  const client = sock || conn;
  const senderJid = m.sender || m.key?.participant || m.chat;
  const playerName = m.pushName || senderJid.split('@')[0] || 'Player';
  const html = buildTypingHtml({ playerName });
  await sendHtmlCard(client, m, html, 'Typing Master Pro', '⌨️');
}

export { pluginConfig as config, handler };
export default handler;
