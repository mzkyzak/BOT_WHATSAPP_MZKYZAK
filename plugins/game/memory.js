/**
 * memory.js — MZKYZAK MEMORY BENDA PRO EDITION
 *
 * Game cocokkan kartu benda bertema multi-map (5 Level: Gampang → Ekstrem)
 * dengan sistem timer ala Pou (minimal 90 detik, waktu habis = kalah),
 * menu awal interaktif, combo multiplier, intip 1x, dan Web Audio SFX.
 * Menggunakan AIRich untuk bermain langsung di WhatsApp.
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const GAME_MEMORY_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Memory Benda — MZKYZAK Edition</title>
<style>
:root{
  --bg:#090f1d;--panel:#111a2e;--line:#243554;--text:#f8fafc;--muted:#94a3b8;
  --acc:#38bdf8;--acc2:#2563eb;--mint:#34d399;--gold:#fbbf24;--red:#f43f5e
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
html,body{min-height:100%;background:radial-gradient(ellipse at 50% -10%,#1a2c54 0%,#090f1d 60%,#050811 100%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;user-select:none;-webkit-user-select:none}
body{display:flex;justify-content:center;padding:10px 8px 16px}
.app{width:min(100%,420px)}
.card{background:linear-gradient(180deg,#15213b 0%,#0c1324 100%);border:1px solid var(--line);border-radius:20px;padding:12px;box-shadow:0 20px 55px rgba(0,0,0,.65);position:relative;overflow:hidden}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:8px}
.logo{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--acc),var(--acc2));display:grid;place-items:center;font-size:19px;box-shadow:0 4px 14px rgba(56,189,248,.35)}
.brand h1{font-size:15px;font-weight:900;letter-spacing:.8px;line-height:1.1}
.brand small{display:block;font-size:9px;color:var(--muted);letter-spacing:1.2px;margin-top:2px}
.hdr-btns{display:flex;gap:5px}
.ibtn{background:#0b1326;border:1px solid var(--line);color:var(--text);border-radius:10px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:4px}
.ibtn:active{transform:scale(.95)}
.ibtn.off{opacity:.5}

/* MENU SCREEN */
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
.lv-info{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0c1529;border:1px solid var(--line);border-radius:12px;padding:9px 11px}
.lv-left{display:flex;align-items:center;gap:9px;min-width:0}
.lv-ic{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;font-size:17px;flex:none}
.lv-name{font-size:12.5px;font-weight:800;color:#fff}
.lv-meta{font-size:10px;color:var(--muted);margin-top:1px}
.lv-badge{font-size:9.5px;font-weight:800;padding:3px 8px;border-radius:999px;flex:none}
.play-btn{width:100%;border:0;border-radius:12px;padding:12px;font-size:13.5px;font-weight:900;letter-spacing:.5px;cursor:pointer;background:linear-gradient(135deg,var(--mint),#10b981);color:#041c12;box-shadow:0 8px 22px rgba(52,211,153,.3)}
.play-btn:active{transform:scale(.98)}

/* GAME SCREEN */
.game-screen{display:flex;flex-direction:column;gap:8px}
.game-screen.hide{display:none}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.stat{background:#091122;border:1px solid var(--line);border-radius:11px;padding:6px 4px;text-align:center}
.stat span{display:block;font-size:8.5px;color:var(--muted);letter-spacing:1px}
.stat b{display:block;font-size:15px;font-weight:900;margin-top:1px;font-variant-numeric:tabular-nums}
.stat.s1 b{color:var(--mint)}
.stat.s2 b{color:var(--gold)}
.stat.s3 b{color:var(--acc)}
.stat.s4 b{color:#f472b6}

.timer-wrap{background:#091122;border:1px solid var(--line);border-radius:10px;padding:6px 9px}
.timer-top{display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:800;margin-bottom:4px}
.timer-bar{height:7px;background:#1a2744;border-radius:999px;overflow:hidden}
.timer-fill{height:100%;width:100%;background:linear-gradient(90deg,var(--mint),var(--acc));border-radius:999px;transition:width .25s linear,background .3s}
.timer-fill.warn{background:linear-gradient(90deg,#f59e0b,#fbbf24)}
.timer-fill.danger{background:linear-gradient(90deg,#e11d48,#f43f5e);animation:pulse .6s infinite alternate}
@keyframes pulse{from{opacity:.7}to{opacity:1}}

.board-wrap{position:relative;border-radius:14px;padding:8px;border:1px solid var(--line);background:#0a1224;transition:background .3s,border-color .3s}
.grid{display:grid;gap:6px;width:100%}
.cd{aspect-ratio:1;perspective:500px;cursor:pointer}
.cd.disabled{pointer-events:none}
.in{position:relative;width:100%;height:100%;transition:transform .32s cubic-bezier(.2,.8,.2,1);transform-style:preserve-3d}
.cd.f .in{transform:rotateY(180deg)}
.fc,.bc{position:absolute;inset:0;border-radius:10px;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bc{background:linear-gradient(145deg,var(--card-back1,#1e2e52),var(--card-back2,#131e38));border:1px solid var(--card-border,#314775);color:rgba(255,255,255,.65);font-size:18px;font-weight:900;box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}
.fc{background:#192542;border:1.5px solid #385082;transform:rotateY(180deg);font-size:26px}
.grid.cols6 .fc{font-size:21px}
.grid.cols6 .bc{font-size:14px}
.cd.m .fc{background:linear-gradient(145deg,#0f3d28,#0b2b1d);border-color:var(--mint);box-shadow:0 0 12px rgba(52,211,153,.3)}
.cd.err .fc{background:linear-gradient(145deg,#4c1324,#2e0b16);border-color:var(--red);animation:shake .32s}
@keyframes shake{0%,100%{transform:rotateY(180deg) translateX(0)}25%{transform:rotateY(180deg) translateX(-4px)}75%{transform:rotateY(180deg) translateX(4px)}}

.act-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
.abtn{background:#0c1529;border:1px solid var(--line);color:var(--text);border-radius:10px;padding:8px 6px;font-size:11.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px}
.abtn:active{transform:scale(.96)}
.abtn:disabled{opacity:.4;cursor:not-allowed}
.abtn.peek{border-color:#0284c7;background:#0c223d;color:#7dd3fc}

/* OVERLAY MODAL */
.overlay{position:absolute;inset:0;background:rgba(6,10,20,.88);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:20;border-radius:20px}
.overlay.hide{display:none}
.modal{width:100%;max-width:300px;background:linear-gradient(180deg,#162340,#0d1629);border:1px solid #324a78;border-radius:16px;padding:16px;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,.7)}
.modal-ic{font-size:38px;margin-bottom:6px}
.modal h3{font-size:18px;font-weight:900;margin-bottom:5px}
.modal p{font-size:12px;color:var(--muted);line-height:1.45;margin-bottom:12px}
.m-stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}
.m-st{background:#091122;border:1px solid var(--line);border-radius:9px;padding:6px}
.m-st span{display:block;font-size:9px;color:var(--muted)}
.m-st b{display:block;font-size:15px;font-weight:900;color:var(--gold)}
.m-btns{display:flex;flex-direction:column;gap:6px}
.m-btn{width:100%;border:0;border-radius:10px;padding:10px;font-size:12.5px;font-weight:800;cursor:pointer}
.m-btn.prim{background:linear-gradient(135deg,var(--mint),#10b981);color:#041c12}
.m-btn.sec{background:#182644;border:1px solid var(--line);color:#e2e8f0}

.foot{text-align:center;font-size:9.5px;color:var(--muted);margin-top:8px;letter-spacing:1px}
</style>
</head>
<body>
<div class="app">
  <div class="card">
    <div class="hdr">
      <div class="brand">
        <div class="logo">🧠</div>
        <div>
          <h1>MEMORY BENDA</h1>
          <small id="subTitle">BY: MZKYZAK · 30 LEVEL MAP</small>
        </div>
      </div>
      <div class="hdr-btns">
        <button class="ibtn" id="sfxBtn" title="Suara">🔊</button>
        <button class="ibtn hide" id="menuTopBtn" title="Menu">🏠</button>
      </div>
    </div>

    <!-- MENU AWAL -->
    <div class="menu-screen" id="menuScreen">
      <div class="hero">
        <div class="hero-ic">🧩</div>
        <h2>Cocokkan Semua Benda!</h2>
        <p>Mainkan <b>Level 1–30</b> dari <b>Gampang</b> ke <b>Ekstrem</b>. Timer minimal 60 detik!</p>
        <div class="best-row">
          <div class="bstat"><span>BEST SCORE</span><b id="bestScoreEl">0</b></div>
          <div class="bstat"><span>PLAYER</span><b id="playerEl" style="color:#38bdf8;font-size:13px;padding-top:2px">-</b></div>
        </div>
      </div>

      <div class="lv-title">🗺️ Pilih Level (1–30)</div>
      <div class="lv-grid" id="lvList"></div>
      <div class="lv-info" id="lvInfo"></div>

      <button class="play-btn" id="startBtn">▶ MULAI BERMAIN</button>
    </div>

    <!-- GAME SCREEN -->
    <div class="game-screen hide" id="gameScreen">
      <div class="stats">
        <div class="stat s1"><span>SCORE</span><b id="scoreEl">0</b></div>
        <div class="stat s2"><span>LEVEL</span><b id="lvEl">1/30</b></div>
        <div class="stat s3"><span>PASANG</span><b id="pairEl">0/6</b></div>
        <div class="stat s4"><span>COMBO</span><b id="comboEl">x1</b></div>
      </div>

      <div class="timer-wrap">
        <div class="timer-top">
          <span id="mapTag">🏠 Kamar Santai</span>
          <span id="timeTxt" style="color:var(--mint)">⏱️ 60d</span>
        </div>
        <div class="timer-bar"><div class="timer-fill" id="timerFill"></div></div>
      </div>

      <div class="board-wrap" id="boardWrap">
        <div class="grid" id="grid"></div>
      </div>

      <div class="act-row">
        <button class="abtn peek" id="peekBtn">👁️ Intip (1)</button>
        <button class="abtn" id="pauseBtn">⏸️ Pause</button>
        <button class="abtn" id="restartBtn">🔄 Ulang</button>
      </div>
    </div>

    <!-- MODAL OVERLAY -->
    <div class="overlay hide" id="overlay">
      <div class="modal">
        <div class="modal-ic" id="mIc">🎉</div>
        <h3 id="mTitle">LEVEL SELESAI!</h3>
        <p id="mDesc">Semua benda berhasil dicocokkan.</p>
        <div class="m-stats">
          <div class="m-st"><span>SKOR</span><b id="mScore">0</b></div>
          <div class="m-st"><span>SISA WAKTU</span><b id="mTime">0d</b></div>
        </div>
        <div class="m-btns">
          <button class="m-btn prim" id="mPrimBtn">Lanjut Level</button>
          <button class="m-btn sec" id="mSecBtn">Kembali ke Menu</button>
        </div>
      </div>
    </div>

    <div class="foot">BY: MZKYZAK · MEMORY BENDA PRO</div>
  </div>
</div>

<script>
(function(){
  var PLAYER_NAME = __PLAYER__;

  var WORLDS = [
    {
      name: "Kamar Santai", icon: "🏠", diff: "Gampang",
      diffColor: "#22c55e", diffBg: "rgba(34,197,94,.16)",
      cols: 4, pairs: 6, baseTime: 60, previewBase: 1500, flipBase: 760,
      bg: "#0b1a2a", border: "#1e4b6e", c1: "#1c3b5e", c2: "#11253d", cBorder: "#2d608f",
      items: ["🛋️","🛏️","🪴","🕰️","📺","💡","🪞","🪑"]
    },
    {
      name: "Meja Sekolah", icon: "🎒", diff: "Sedang",
      diffColor: "#38bdf8", diffBg: "rgba(56,189,248,.16)",
      cols: 4, pairs: 8, baseTime: 65, previewBase: 1250, flipBase: 660,
      bg: "#131432", border: "#373a7a", c1: "#2b2f6b", c2: "#1b1e4a", cBorder: "#4f54a8",
      items: ["📚","✏️","🎒","📐","✂️","🖍️","🔬","🧮","📏","🖊️"]
    },
    {
      name: "Dapur Kuliner", icon: "🍔", diff: "Cepat",
      diffColor: "#f59e0b", diffBg: "rgba(245,158,11,.16)",
      cols: 4, pairs: 10, baseTime: 70, previewBase: 1050, flipBase: 560,
      bg: "#21150d", border: "#6e421b", c1: "#522f14", c2: "#331c0b", cBorder: "#8c5423",
      items: ["🍔","🍕","🍩","☕","🍳","🧁","🍜","🥤","🥐","🍣","🌮","🍰"]
    },
    {
      name: "Pulau Tropis", icon: "🏖️", diff: "Tantangan",
      diffColor: "#14b8a6", diffBg: "rgba(20,184,166,.16)",
      cols: 6, pairs: 12, baseTime: 80, previewBase: 900, flipBase: 500,
      bg: "#082220", border: "#135952", c1: "#0f423d", c2: "#092926", cBorder: "#1d7a70",
      items: ["🏖️","🥥","🕶️","🐚","🏄","⛵","🌺","🍍","🦜","🦀","🍹","🌴"]
    },
    {
      name: "Stasiun Antariksa", icon: "🚀", diff: "Susah",
      diffColor: "#a855f7", diffBg: "rgba(168,85,247,.16)",
      cols: 6, pairs: 12, baseTime: 75, previewBase: 760, flipBase: 430,
      bg: "#170e2b", border: "#542a8c", c1: "#3a1e69", c2: "#221042", cBorder: "#703cc2",
      items: ["🚀","🛸","🛰️","🪐","☄️","🔭","👩‍🚀","🌑","⭐","🌌","🧲","⚡"]
    },
    {
      name: "Brankas Berlian", icon: "💎", diff: "Ekstrem",
      diffColor: "#f43f5e", diffBg: "rgba(244,63,94,.16)",
      cols: 6, pairs: 15, baseTime: 90, previewBase: 640, flipBase: 380,
      bg: "#240c18", border: "#7a2045", c1: "#571632", c2: "#360c1e", cBorder: "#a12b5c",
      items: ["💎","👑","🏆","💰","🔑","💍","🪙","🎭","🔮","🛡️","⚔️","🏺","🧭","🎻","🕰️"]
    }
  ];

  var LEVELS = [];
  for(var wi = 0; wi < WORLDS.length; wi++){
    var w = WORLDS[wi];
    for(var si = 0; si < 5; si++){
      var lvId = wi * 5 + si + 1;
      LEVELS.push({
        id: lvId,
        name: w.name + " " + (si + 1),
        icon: w.icon,
        diff: w.diff,
        diffColor: w.diffColor,
        diffBg: w.diffBg,
        cols: w.cols,
        pairs: w.pairs,
        time: Math.max(60, w.baseTime - si * 1),
        previewMs: Math.max(400, w.previewBase - si * 70),
        flipBackMs: Math.max(300, w.flipBase - si * 25),
        bg: w.bg, border: w.border, c1: w.c1, c2: w.c2, cBorder: w.cBorder,
        items: w.items
      });
    }
  }

  var $ = function(id){ return document.getElementById(id); };
  var selectedIdx = 0;
  var curIdx = 0;
  var score = 0;
  var bestScore = 0;
  var combo = 1;
  var matched = 0;
  var timeLeft = 60;
  var maxTime = 60;
  var timerId = null;
  var paused = false;
  var lock = false;
  var firstCard = null;
  var peekLeft = 1;
  var sfxOn = true;
  var actx = null;

  try { bestScore = Number(localStorage.getItem("mz_mem_best") || 0); } catch(e){}
  $("bestScoreEl").textContent = bestScore;
  $("playerEl").textContent = PLAYER_NAME;

  function tone(freq, dur, type, vol, delay){
    if(!sfxOn) return;
    try{
      if(!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if(actx.state === "suspended") actx.resume();
      var t = actx.currentTime + (delay || 0);
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol || 0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + dur);
    }catch(e){}
  }

  function sfxFlip(){ tone(520, 0.06, "triangle", 0.06); }
  function sfxMatch(c){
    var base = 523 + Math.min(c, 6) * 55;
    tone(base, 0.09, "sine", 0.09, 0);
    tone(base * 1.25, 0.12, "sine", 0.09, 0.06);
  }
  function sfxWrong(){ tone(210, 0.14, "sawtooth", 0.06, 0); tone(165, 0.16, "sawtooth", 0.06, 0.08); }
  function sfxWin(){ [523,659,784,1046].forEach(function(f,i){ tone(f, 0.16, "triangle", 0.09, i*0.09); }); }
  function sfxLose(){ [392,349,311,261].forEach(function(f,i){ tone(f, 0.2, "sawtooth", 0.07, i*0.12); }); }
  function sfxTick(){ tone(880, 0.04, "square", 0.03); }

  function renderMenu(){
    var list = $("lvList");
    list.innerHTML = "";
    LEVELS.forEach(function(lv, idx){
      var el = document.createElement("button");
      el.className = "lv-num" + (idx === selectedIdx ? " sel" : "");
      el.textContent = lv.id;
      el.style.borderBottom = "2px solid " + lv.diffColor;
      el.onclick = function(){
        selectedIdx = idx;
        sfxFlip();
        renderMenu();
      };
      list.appendChild(el);
    });
    var sel = LEVELS[selectedIdx];
    $("lvInfo").innerHTML =
      '<div class="lv-left">' +
        '<div class="lv-ic" style="background:'+sel.diffBg+';border:1px solid '+sel.diffColor+'44">'+sel.icon+'</div>' +
        '<div><div class="lv-name">Level '+sel.id+' · '+sel.name+'</div>' +
        '<div class="lv-meta">'+(sel.cols)+'×'+((sel.pairs*2)/sel.cols)+' ('+sel.pairs+' pasang) · ⏱️ '+sel.time+' detik</div></div>' +
      '</div>' +
      '<span class="lv-badge" style="color:'+sel.diffColor+';background:'+sel.diffBg+'">'+sel.diff+'</span>';
  }

  function shuffle(arr){
    for(var i = arr.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function showMenu(){
    clearInterval(timerId); timerId = null;
    $("overlay").classList.add("hide");
    $("gameScreen").classList.add("hide");
    $("menuTopBtn").classList.add("hide");
    $("menuScreen").classList.remove("hide");
    $("bestScoreEl").textContent = bestScore;
    renderMenu();
  }

  function updateHud(){
    var lv = LEVELS[curIdx];
    $("scoreEl").textContent = score;
    $("lvEl").textContent = lv.id + "/" + LEVELS.length;
    $("pairEl").textContent = matched + "/" + lv.pairs;
    $("comboEl").textContent = "x" + combo;
    $("timeTxt").textContent = "⏱️ " + timeLeft + "d";

    var pct = Math.max(0, (timeLeft / maxTime) * 100);
    var fill = $("timerFill");
    fill.style.width = pct + "%";
    fill.classList.remove("warn", "danger");
    if(timeLeft <= 15){
      fill.classList.add("danger");
      $("timeTxt").style.color = "var(--red)";
    } else if(timeLeft <= 35){
      fill.classList.add("warn");
      $("timeTxt").style.color = "var(--gold)";
    } else {
      $("timeTxt").style.color = "var(--mint)";
    }
  }

  function startLevel(idx, keepScore){
    clearInterval(timerId); timerId = null;
    curIdx = idx;
    var lv = LEVELS[curIdx];
    if(!keepScore) score = 0;
    combo = 1;
    matched = 0;
    paused = false;
    lock = true;
    firstCard = null;
    peekLeft = 1;
    timeLeft = lv.time;
    maxTime = lv.time;

    $("menuScreen").classList.add("hide");
    $("overlay").classList.add("hide");
    $("gameScreen").classList.remove("hide");
    $("menuTopBtn").classList.remove("hide");

    $("mapTag").textContent = lv.icon + " " + lv.name + " (" + lv.diff + ")";
    $("peekBtn").disabled = false;
    $("peekBtn").textContent = "👁️ Intip (1)";
    $("pauseBtn").textContent = "⏸️ Pause";

    var bw = $("boardWrap");
    bw.style.background = lv.bg;
    bw.style.borderColor = lv.border;
    bw.style.setProperty("--card-back1", lv.c1);
    bw.style.setProperty("--card-back2", lv.c2);
    bw.style.setProperty("--card-border", lv.cBorder);

    var grid = $("grid");
    grid.className = "grid" + (lv.cols === 6 ? " cols6" : "");
    grid.style.gridTemplateColumns = "repeat(" + lv.cols + ", 1fr)";
    grid.innerHTML = "";

    var deck = shuffle(lv.items.slice(0, lv.pairs).concat(lv.items.slice(0, lv.pairs)));
    deck.forEach(function(item){
      var c = document.createElement("div");
      c.className = "cd f"; // preview terbuka di awal
      c.dataset.v = item;
      c.innerHTML = '<div class="in"><div class="bc">?</div><div class="fc">' + item + '</div></div>';
      c.onclick = function(){ onCardClick(c); };
      grid.appendChild(c);
    });

    updateHud();

    // Tutup kartu setelah previewMs, lalu mulai hitung mundur!
    setTimeout(function(){
      if($("gameScreen").classList.contains("hide")) return;
      var cards = grid.querySelectorAll(".cd");
      for(var i = 0; i < cards.length; i++) cards[i].classList.remove("f");
      lock = false;
      startTimer();
    }, lv.previewMs);
  }

  function startTimer(){
    clearInterval(timerId);
    timerId = setInterval(function(){
      if(paused) return;
      timeLeft--;
      if(timeLeft <= 10 && timeLeft > 0) sfxTick();
      updateHud();
      if(timeLeft <= 0){
        clearInterval(timerId); timerId = null;
        gameOver();
      }
    }, 1000);
  }

  function saveBest(){
    if(score > bestScore){
      bestScore = score;
      try { localStorage.setItem("mz_mem_best", String(bestScore)); } catch(e){}
    }
  }

  function onCardClick(c){
    if(lock || paused || c.classList.contains("f") || c.classList.contains("m")) return;
    sfxFlip();
    c.classList.add("f");

    if(!firstCard){
      firstCard = c;
      return;
    }

    var prev = firstCard;
    firstCard = null;
    var lv = LEVELS[curIdx];

    if(prev.dataset.v === c.dataset.v){
      prev.classList.add("m");
      c.classList.add("m");
      matched++;
      var pts = 100 * combo;
      score += pts;
      sfxMatch(combo);
      combo = Math.min(combo + 1, 8);
      saveBest();
      updateHud();

      if(matched >= lv.pairs){
        levelComplete();
      }
    } else {
      combo = 1;
      lock = true;
      prev.classList.add("err");
      c.classList.add("err");
      sfxWrong();
      updateHud();
      setTimeout(function(){
        prev.classList.remove("f", "err");
        c.classList.remove("f", "err");
        lock = false;
      }, lv.flipBackMs);
    }
  }

  function levelComplete(){
    clearInterval(timerId); timerId = null;
    lock = true;
    var bonus = timeLeft * 10;
    score += bonus;
    saveBest();
    updateHud();
    sfxWin();

    var isLast = curIdx >= LEVELS.length - 1;
    $("mIc").textContent = isLast ? "🏆" : "🎉";
    $("mTitle").textContent = isLast ? "SEMUA LEVEL TAMAT!" : "LEVEL " + LEVELS[curIdx].id + " SELESAI!";
    $("mTitle").style.color = "var(--mint)";
    $("mDesc").textContent = isLast
      ? "Luar biasa! Kamu menaklukkan seluruh map Memory Benda (+Bonus " + bonus + ")."
      : "Map " + LEVELS[curIdx].name + " selesai! Bonus waktu +" + bonus + " poin.";
    $("mScore").textContent = score;
    $("mTime").textContent = timeLeft + "d";

    var prim = $("mPrimBtn");
    prim.textContent = isLast ? "🔄 Main Dari Level 1" : "▶ Lanjut Level " + (curIdx + 2);
    prim.onclick = function(){
      if(isLast) startLevel(0, false);
      else startLevel(curIdx + 1, true);
    };
    $("mSecBtn").onclick = showMenu;
    $("overlay").classList.remove("hide");
  }

  function gameOver(){
    lock = true;
    saveBest();
    sfxLose();
    $("mIc").textContent = "⏰";
    $("mTitle").textContent = "WAKTU HABIS! KALAH";
    $("mTitle").style.color = "var(--red)";
    $("mDesc").textContent = "Waktu 0 detik di map " + LEVELS[curIdx].name + ". Ayo coba lebih cepat lagi!";
    $("mScore").textContent = score;
    $("mTime").textContent = "0d";

    var prim = $("mPrimBtn");
    prim.textContent = "🔄 Ulangi Level " + LEVELS[curIdx].id;
    prim.onclick = function(){ startLevel(curIdx, false); };
    $("mSecBtn").onclick = showMenu;
    $("overlay").classList.remove("hide");
  }

  $("startBtn").onclick = function(){ sfxFlip(); startLevel(selectedIdx, false); };
  $("menuTopBtn").onclick = function(){ sfxFlip(); showMenu(); };
  $("restartBtn").onclick = function(){ sfxFlip(); startLevel(curIdx, false); };

  $("pauseBtn").onclick = function(){
    if(!$("overlay").classList.contains("hide")) return;
    paused = !paused;
    $("pauseBtn").textContent = paused ? "▶ Lanjut" : "⏸️ Pause";
    var grid = $("grid");
    grid.style.opacity = paused ? "0.2" : "1";
    grid.style.pointerEvents = paused ? "none" : "auto";
    sfxFlip();
  };

  $("peekBtn").onclick = function(){
    if(peekLeft <= 0 || lock || paused) return;
    peekLeft--;
    $("peekBtn").disabled = true;
    $("peekBtn").textContent = "👁️ Intip (0)";
    lock = true;
    sfxFlip();
    var cards = $("grid").querySelectorAll(".cd:not(.m)");
    for(var i = 0; i < cards.length; i++) cards[i].classList.add("f");
    setTimeout(function(){
      for(var i = 0; i < cards.length; i++){
        if(cards[i] !== firstCard) cards[i].classList.remove("f");
      }
      lock = false;
    }, 1200);
  };

  $("sfxBtn").onclick = function(){
    sfxOn = !sfxOn;
    $("sfxBtn").textContent = sfxOn ? "🔊" : "🔇";
    $("sfxBtn").classList.toggle("off", !sfxOn);
    if(sfxOn) sfxFlip();
  };

  renderMenu();
})();
</script>
</body>
</html>`;

export const config = {
  name: "memory",
  alias: ["memorygame", "memorybenda", "memori", "cocokkartu"],
  category: "game",
  description: "🧠 Memory Benda — Game cocokkan kartu benda 30 Level Map (60+ detik, gampang ke ekstrem)",
  usage: ".memory",
  example: ".memory",
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "🧠", key: m.key } });

    const playerName = String(m.pushName || "Player").slice(0, 22);
    const html = GAME_MEMORY_HTML.replace(
      "__PLAYER__",
      () => JSON.stringify(playerName).replace(/</g, "\\u003c").replace(/>/g, "\\u003e")
    );

    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText:
          `🧠 MEMORY BENDA PRO (MZKYZAK)\n` +
          `👤 Player: ${playerName}\n` +
          `🗺️ 30 Level Map · ⏱️ Timer 60+ Detik`,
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

      await rich.send(m.chat, {
        forwarded: true,
        includesUnifiedResponse: true,
        includesSubmessages: true,
      });
      sentRich = true;
    } catch (errRich) {
      console.warn("[MEMORY AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      await m.reply(
        `🧠 *MEMORY BENDA PRO — MZKYZAK*\n` +
          `━━━━━━━━━━━━━━━━━━━━━\n` +
          `👤 Player: *${playerName}*\n\n` +
          `⚠️ Rich game tidak tersedia di perangkat ini.\n` +
          `Gunakan WhatsApp versi terbaru untuk memainkan Memory Benda langsung di chat!`
      );
    }
  } catch (error) {
    console.error("[MEMORY ERROR]", error);
    await m.react("☢️");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}

export default {
  config,
  handler,
};
