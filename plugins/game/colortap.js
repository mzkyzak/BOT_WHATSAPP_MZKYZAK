/**
 * colortap.js — MZKYZAK COLOR TAP 30-LEVEL PRO EDITION
 *
 * Game arkade Color Tap vertikal dengan menu 30 level, warna target berbeda tiap tier,
 * tata grid makin besar di level tinggi (12 -> 18 -> 24 -> 30 ikon), bilah waktu merah,
 * koin, kombo, pause, highscore & Web Audio SFX.
 * Menggunakan AIRich untuk bermain langsung di WhatsApp.
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const GAME_COLORTAP_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🟢 Color Tap 30 Level — MZKYZAK</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{min-height:100%;background:#111;color:#fff;font-family:'Arial Rounded MT Bold','Trebuchet MS',Inter,system-ui,sans-serif}
body{display:flex;justify-content:center;padding:8px}
.app{width:min(100%,410px);min-height:540px;display:flex;flex-direction:column;background:#1d1d1d;position:relative;border-radius:18px;border:2px solid #2b2b2b;overflow:hidden;box-shadow:0 18px 45px rgba(0,0,0,.75)}

.comic{
  color:#fff;font-weight:900;
  text-shadow:-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000,2px 2px 0 #000,0 3px 0 #000;
}

/* MENU SCREEN */
.menu-screen{flex:1;display:flex;flex-direction:column;padding:12px;gap:10px;background:linear-gradient(180deg,#262626 0%,#161616 100%)}
.menu-screen.hide{display:none}
.menu-hdr{display:flex;align-items:center;justify-content:space-between}
.menu-title{font-size:22px;color:#22ff22}
.menu-sub{font-size:11px;color:#a3a3a3;margin-top:2px}
.menu-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mstat{background:#121212;border:2px solid #000;border-radius:12px;padding:8px;text-align:center}
.mstat span{display:block;font-size:9.5px;color:#a3a3a3;font-weight:800}
.mstat b{display:block;font-size:16px;color:#fde047;margin-top:2px}

.lv-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.lv-btn{
  background:#2a2a2a;border:2px solid #000;border-radius:10px;padding:8px 2px;
  text-align:center;font-size:12px;font-weight:900;color:#fff;cursor:pointer;
  box-shadow:0 3px 0 #000;transition:transform .08s
}
.lv-btn:active{transform:translateY(2px)}
.lv-btn.sel{background:#22ff22;color:#052e05;box-shadow:0 0 0 2px #fff,0 3px 0 #000}
.lv-btn.locked{opacity:.35;cursor:not-allowed}

.lv-card{
  background:#121212;border:2px solid #000;border-radius:14px;padding:10px 12px;
  display:flex;align-items:center;justify-content:space-between;gap:8px
}
.lv-swatch{width:34px;height:34px;border-radius:10px;border:2.5px solid #000;flex:none}
.lv-info-name{font-size:13.5px;font-weight:900}
.lv-info-meta{font-size:10.5px;color:#a3a3a3;margin-top:2px}
.play-btn{
  width:100%;border:3px solid #000;border-radius:14px;padding:13px;font-size:15px;font-weight:900;
  cursor:pointer;background:#22ff22;color:#052e05;box-shadow:0 4px 0 #000
}
.play-btn:active{transform:translateY(2px)}

/* GAME SCREEN */
.game-screen{flex:1;display:flex;flex-direction:column}
.game-screen.hide{display:none}
.top-bar{
  background:#232323;padding:9px 14px 7px;display:flex;align-items:flex-start;justify-content:space-between;
  border-bottom:2px solid #141414;flex:none
}
.score-txt{font-size:22px;line-height:1.05}
.coin-row{display:flex;align-items:center;gap:6px;margin-top:3px}
.coin-ic{
  width:15px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef08a,#eab308 65%,#a16207);
  border:2px solid #000;display:inline-block;flex:none
}
.coin-txt{font-size:14px;color:#fde047;font-weight:900;text-shadow:-1.5px -1.5px 0 #000,1.5px -1.5px 0 #000,-1.5px 1.5px 0 #000,1.5px 1.5px 0 #000}
.top-right{display:flex;gap:7px;align-items:center}
.pause-btn{
  width:42px;height:40px;border-radius:18px 18px 14px 14px;background:#fff;border:3px solid #000;
  display:flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;box-shadow:0 3px 0 #000
}
.pause-btn:active{transform:translateY(2px)}
.pause-btn i{display:block;width:4.5px;height:16px;background:#000;border-radius:3px}
.sfx-btn{
  width:34px;height:34px;border-radius:11px;background:#333;border:2px solid #000;
  color:#fff;font-size:14px;cursor:pointer;display:grid;place-items:center
}

.arena{flex:1;background:#555;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;min-height:150px}
.time-track{position:absolute;left:0;top:0;bottom:0;width:32px;background:#3a3a3a;border-right:2px solid #2b2b2b}
.time-fill{position:absolute;left:0;bottom:0;width:100%;height:100%;background:#ff0000;transition:height .08s linear}
.time-lbl{position:absolute;left:10px;top:10px;font-size:20px;z-index:2;pointer-events:none}
.arena-center{text-align:center;padding:12px 20px 12px 44px;pointer-events:none}
.wave-badge{
  display:inline-block;background:rgba(0,0,0,.45);border:2px solid #000;border-radius:999px;
  padding:4px 12px;font-size:11.5px;font-weight:900;margin-bottom:6px
}
.hint-msg{font-size:19px;min-height:26px}
.combo-msg{font-size:13.5px;color:#fde047;font-weight:900;margin-top:3px;min-height:18px}
.arena.hurt{animation:hurtFlash .22s}
@keyframes hurtFlash{0%,100%{background:#555}50%{background:#7f1d1d}}

.pad-zone{background:#1c1c1c;padding:14px 10px 18px;flex:none;border-top:2px solid #111}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px 5px;align-items:center;justify-items:center}
.cell{width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .08s,opacity .1s}
.cell:active{transform:scale(.88)}
.cell.tapped-ok{opacity:.55;transform:scale(.94)}
.cell.pop{animation:popIn .15s cubic-bezier(.34,1.56,.64,1)}
@keyframes popIn{from{transform:scale(.5);opacity:.4}to{transform:scale(1);opacity:1}}
.cell svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2.5px 0 rgba(0,0,0,.45));pointer-events:none}

/* OVERLAY */
.overlay{
  position:absolute;inset:0;background:rgba(15,15,15,.94);z-index:50;
  display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:22px;text-align:center
}
.overlay.show{display:flex}
.overlay h2{font-size:24px}
.overlay p{font-size:13px;color:#cbd5e1;line-height:1.5;max-width:290px}
.ov-btn{
  border:3px solid #000;border-radius:14px;padding:12px 22px;font-size:15px;font-weight:900;
  cursor:pointer;background:#22ff22;color:#052e05;box-shadow:0 4px 0 #000;min-width:210px
}
.ov-btn:active{transform:translateY(2px)}
.ov-btn.sec{background:#fff;color:#111}
.ov-btn.warn{background:#fde047;color:#332700}
</style>
</head>
<body>
<div class="app">

<!-- MENU 30 LEVEL -->
<div class="menu-screen" id="menuScreen">
  <div class="menu-hdr">
    <div>
      <div class="menu-title comic">COLOR TAP</div>
      <div class="menu-sub">30 Level · Grid Makin Besar · Warna Berbeda</div>
    </div>
    <button type="button" class="sfx-btn" id="sfxMenu">🔊</button>
  </div>
  <div class="menu-stats">
    <div class="mstat"><span>🏆 LEVEL TERBUKA</span><b id="mBestLv">1/30</b></div>
    <div class="mstat"><span>🪙 TOTAL KOIN</span><b id="mCoins">0</b></div>
  </div>
  <div class="lv-grid" id="lvGrid"></div>
  <div class="lv-card">
    <div style="display:flex;align-items:center;gap:10px">
      <div class="lv-swatch" id="lvSwatch"></div>
      <div>
        <div class="lv-info-name" id="lvName">Level 1 · Hijau Neon</div>
        <div class="lv-info-meta" id="lvMeta">Grid 6×2 (12 ikon) · 3 Wave</div>
      </div>
    </div>
  </div>
  <button type="button" class="play-btn" id="menuPlayBtn">▶ MAIN LEVEL 1</button>
</div>

<!-- GAME SCREEN -->
<div class="game-screen hide" id="gameScreen">
  <div class="top-bar">
    <div>
      <div class="score-txt comic" id="scoreTxt">Score: 0</div>
      <div class="coin-row">
        <span class="coin-ic"></span>
        <span class="coin-txt" id="coinTxt">0</span>
      </div>
    </div>
    <div class="top-right">
      <button type="button" class="sfx-btn" id="sfxBtn">🔊</button>
      <button type="button" class="pause-btn" id="pauseBtn" aria-label="Pause"><i></i><i></i></button>
    </div>
  </div>

  <div class="arena" id="arena">
    <div class="time-track"><div class="time-fill" id="timeFill"></div></div>
    <div class="time-lbl comic">Time</div>
    <div class="arena-center">
      <div class="wave-badge" id="waveBadge">LV 1 · WAVE 1/3</div>
      <div class="hint-msg comic" id="hintMsg">Ketuk yang HIJAU!</div>
      <div class="combo-msg" id="comboMsg"></div>
    </div>
  </div>

  <div class="pad-zone">
    <div class="grid" id="grid"></div>
  </div>
</div>

<!-- OVERLAY -->
<div class="overlay" id="overlay">
  <h2 class="comic" id="ovTitle">LEVEL CLEAR!</h2>
  <p id="ovDesc"></p>
  <button type="button" class="ov-btn" id="ovBtn">▶ LANJUTKAN</button>
  <button type="button" class="ov-btn warn" id="ovRetry" style="display:none">↻ ULANGI LEVEL</button>
  <button type="button" class="ov-btn sec" id="ovSec">↩ MENU LEVEL</button>
</div>

</div>

<script>
const TIERS = [
  { name: 'Hijau Neon', color: '#22ff22', text: '#052e05' },
  { name: 'Biru Cyan', color: '#00e5ff', text: '#042530' },
  { name: 'Kuning Emas', color: '#fde047', text: '#332700' },
  { name: 'Pink Neon', color: '#ff2e93', text: '#fff' },
  { name: 'Oranye Api', color: '#ff7b00', text: '#2b1200' },
  { name: 'Ungu Electric', color: '#a855f7', text: '#fff' }
];

const LEVELS = Array.from({length: 30}, (_, i) => {
  const tier = TIERS[Math.floor(i / 5)];
  const rows = i < 5 ? 2 : i < 12 ? 3 : i < 20 ? 4 : 5;
  const count = 6 * rows;
  const waves = i < 10 ? 3 : i < 20 ? 4 : 5;
  const drain = 7.5 + i * 0.5;
  return { lv: i + 1, tier, rows, count, waves, drain };
});

let memMaxLv = 0, memCoins = 0;
try {
  memMaxLv = Math.min(29, Math.max(0, +localStorage.getItem('mz_ct30_maxlv') || 0));
  memCoins = Math.max(0, +localStorage.getItem('mz_ct30_coins') || 0);
} catch {}

let selectedLv = memMaxLv, score = 0, coins = memCoins, wave = 1, combo = 0, timeLeft = 100;
let board = [], running = false, paused = false, waveLock = false, sfxOn = true, raf = null, lastTs = 0, aCtx = null, ovMode = 'next';

function playTone(freq, dur=0.07, type='sine'){
  if(!sfxOn) return;
  try{
    if(!aCtx) aCtx = new (window.AudioContext||window.webkitAudioContext)();
    if(aCtx.state==='suspended') aCtx.resume().catch(()=>{});
    const o = aCtx.createOscillator(), g = aCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.16, aCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, aCtx.currentTime + dur);
    o.connect(g); g.connect(aCtx.destination);
    o.start(); o.stop(aCtx.currentTime + dur);
  }catch(e){}
}

function toggleSfx(){
  sfxOn = !sfxOn;
  document.getElementById('sfxBtn').textContent = sfxOn ? '🔊' : '🔇';
  document.getElementById('sfxMenu').textContent = sfxOn ? '🔊' : '🔇';
}

function buildMenu(){
  document.getElementById('mBestLv').textContent = (memMaxLv + 1) + '/30';
  document.getElementById('mCoins').textContent = coins;
  const grid = document.getElementById('lvGrid');
  grid.innerHTML = '';
  for(let i=0;i<30;i++){
    const b = document.createElement('button');
    b.type = 'button';
    const locked = i > memMaxLv;
    b.className = 'lv-btn' + (i===selectedLv?' sel':'') + (locked?' locked':'');
    b.textContent = locked ? '🔒' : (i+1);
    b.disabled = locked;
    if(!locked) b.addEventListener('click', ()=>{ selectedLv = i; buildMenu(); });
    grid.appendChild(b);
  }
  const cfg = LEVELS[selectedLv];
  document.getElementById('lvSwatch').style.background = cfg.tier.color;
  document.getElementById('lvName').textContent = 'Level ' + cfg.lv + ' · ' + cfg.tier.name;
  document.getElementById('lvMeta').textContent = 'Grid 6×' + cfg.rows + ' (' + cfg.count + ' ikon) · ' + cfg.waves + ' Wave';
  const pb = document.getElementById('menuPlayBtn');
  pb.textContent = '▶ MAIN LEVEL ' + cfg.lv;
  pb.style.background = cfg.tier.color;
  pb.style.color = cfg.tier.text;
}

function makeIconSvg(isTarget, color, sleepy){
  const fill = isTarget ? color : '#ffffff';
  const eyes = sleepy
    ? '<circle cx="24" cy="28" r="5" fill="#fff" stroke="#000" stroke-width="2"/><line x1="19" y1="28" x2="29" y2="28" stroke="#000" stroke-width="2"/><circle cx="36" cy="28" r="5" fill="#fff" stroke="#000" stroke-width="2"/><line x1="31" y1="28" x2="41" y2="28" stroke="#000" stroke-width="2"/>'
    : '<circle cx="24" cy="27" r="5.2" fill="#fff" stroke="#000" stroke-width="2"/><circle cx="25.5" cy="27" r="2" fill="#000"/><circle cx="36" cy="27" r="5.2" fill="#fff" stroke="#000" stroke-width="2"/><circle cx="37.5" cy="27" r="2" fill="#000"/>';
  return '<svg viewBox="0 0 60 56">' +
    '<path d="M12 24 C10 10, 50 10, 48 24 C53 32, 50 48, 30 48 C10 48, 7 32, 12 24 Z" fill="'+fill+'" stroke="#000" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M13 21 C14 8, 46 8, 47 21 C41 16, 19 16, 13 21 Z" fill="#111" stroke="#000" stroke-width="2.5"/>' +
    eyes +
    '<path d="M26 38 Q30 42 35 37" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>' +
    '</svg>';
}

function spawnWave(){
  const cfg = LEVELS[selectedLv];
  const minT = Math.max(3, Math.floor(cfg.count * 0.25));
  const maxT = Math.max(minT + 1, Math.floor(cfg.count * 0.55));
  const targetCount = minT + Math.floor(Math.random() * (maxT - minT + 1));
  const idxs = Array.from({length: cfg.count}, (_, i) => i).sort(() => Math.random() - 0.5);
  const tSet = new Set(idxs.slice(0, targetCount));
  board = Array.from({length: cfg.count}, (_, i) => ({
    target: tSet.has(i),
    tapped: false,
    sleepy: Math.random() < 0.16
  }));
  renderGridFull();
}

function renderGridFull(){
  const cfg = LEVELS[selectedLv];
  const el = document.getElementById('grid');
  el.innerHTML = '';
  board.forEach((cell, i) => {
    const div = document.createElement('div');
    div.className = 'cell pop';
    div.dataset.idx = i;
    div.innerHTML = makeIconSvg(cell.target, cfg.tier.color, cell.sleepy);
    el.appendChild(div);
  });
}

function tapCell(i, cellEl){
  if(!running || paused || waveLock) return;
  const cfg = LEVELS[selectedLv];
  const cell = board[i];
  if(!cell || cell.tapped) return;

  if(cell.target){
    cell.target = false;
    cell.tapped = true;
    if(cellEl){
      cellEl.classList.add('tapped-ok');
      cellEl.innerHTML = makeIconSvg(false, cfg.tier.color, cell.sleepy);
    }

    combo++;
    const pts = 1 + Math.floor(combo / 6);
    score += pts;
    coins++;
    try { localStorage.setItem('mz_ct30_coins', coins); } catch {}
    document.getElementById('scoreTxt').textContent = 'Score: ' + score;
    document.getElementById('coinTxt').textContent = coins;
    document.getElementById('hintMsg').textContent = '+' + pts;
    document.getElementById('comboMsg').textContent = combo >= 3 ? '🔥 COMBO ×' + combo : '';
    playTone(480 + Math.min(combo, 12) * 35, 0.06);

    if(board.every(c => !c.target)){
      if(wave >= cfg.waves){
        levelWin();
      } else {
        waveLock = true;
        wave++;
        timeLeft = Math.min(100, timeLeft + 18);
        playTone(760, 0.1);
        document.getElementById('waveBadge').textContent = 'LV ' + cfg.lv + ' · WAVE ' + wave + '/' + cfg.waves;
        document.getElementById('hintMsg').textContent = '✨ WAVE CLEAR!';
        setTimeout(() => {
          waveLock = false;
          if(running && !paused) spawnWave();
        }, 160);
      }
    }
  } else {
    combo = 0;
    timeLeft = Math.max(0, timeLeft - 14);
    playTone(130, 0.15, 'sawtooth');
    document.getElementById('hintMsg').textContent = '❌ Salah! Ketuk ' + cfg.tier.name.toUpperCase();
    document.getElementById('comboMsg').textContent = '';
    const ar = document.getElementById('arena');
    ar.classList.remove('hurt'); void ar.offsetWidth; ar.classList.add('hurt');
    if(timeLeft <= 0) gameOver();
  }
}

function loop(ts){
  if(!running) return;
  if(!paused){
    const dt = Math.max(0, Math.min(0.1, (ts - lastTs) / 1000));
    timeLeft -= LEVELS[selectedLv].drain * dt;
    if(timeLeft <= 0){
      timeLeft = 0;
      document.getElementById('timeFill').style.height = '0%';
      gameOver();
      return;
    }
    document.getElementById('timeFill').style.height = timeLeft + '%';
  }
  lastTs = ts;
  raf = requestAnimationFrame(loop);
}

function startLevel(lvIdx){
  if(typeof lvIdx !== 'number' || isNaN(lvIdx)) lvIdx = 0;
  if(lvIdx < 0) lvIdx = 0;
  if(lvIdx > memMaxLv) lvIdx = memMaxLv;
  selectedLv = lvIdx;
  const cfg = LEVELS[selectedLv];
  score = 0; wave = 1; combo = 0; timeLeft = 100; paused = false; running = true; waveLock = false;

  document.getElementById('menuScreen').classList.add('hide');
  document.getElementById('gameScreen').classList.remove('hide');
  document.getElementById('overlay').classList.remove('show');
  document.getElementById('scoreTxt').textContent = 'Score: 0';
  document.getElementById('coinTxt').textContent = coins;
  document.getElementById('waveBadge').style.color = cfg.tier.color;
  document.getElementById('waveBadge').textContent = 'LV ' + cfg.lv + ' · WAVE 1/' + cfg.waves;
  document.getElementById('hintMsg').textContent = 'Ketuk ' + cfg.tier.name.toUpperCase() + '!';
  document.getElementById('comboMsg').textContent = '';
  document.getElementById('timeFill').style.height = '100%';

  spawnWave();
  lastTs = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}

function togglePause(){
  if(!running) return;
  paused = !paused;
  const ov = document.getElementById('overlay');
  if(paused){
    ovMode = 'pause';
    document.getElementById('ovTitle').textContent = 'DIJEDA';
    document.getElementById('ovDesc').textContent = 'Level ' + (selectedLv+1) + ' · Wave ' + wave + ' · Skor ' + score;
    document.getElementById('ovBtn').textContent = '▶ LANJUTKAN';
    document.getElementById('ovRetry').style.display = '';
    ov.classList.add('show');
  } else {
    ov.classList.remove('show');
    lastTs = performance.now();
  }
}

function levelWin(){
  running = false;
  waveLock = false;
  cancelAnimationFrame(raf);
  playTone(820, 0.22);
  if(selectedLv < 29 && selectedLv + 1 > memMaxLv){
    memMaxLv = selectedLv + 1;
    try { localStorage.setItem('mz_ct30_maxlv', memMaxLv); } catch {}
  }
  ovMode = selectedLv < 29 ? 'next' : 'retry';
  document.getElementById('ovTitle').textContent = 'LEVEL ' + (selectedLv+1) + ' CLEAR!';
  document.getElementById('ovDesc').innerHTML = 'Warna: <b>' + LEVELS[selectedLv].tier.name + '</b><br>Skor: <b>' + score + '</b> · Total Koin: <b>' + coins + '</b>';
  document.getElementById('ovBtn').textContent = selectedLv < 29 ? '▶ LANJUTKAN LEVEL ' + (selectedLv+2) : '🏆 MAIN LAGI';
  document.getElementById('ovRetry').style.display = 'none';
  document.getElementById('overlay').classList.add('show');
}

function gameOver(){
  running = false;
  waveLock = false;
  cancelAnimationFrame(raf);
  playTone(110, 0.3, 'sawtooth');
  ovMode = 'retry';
  document.getElementById('ovTitle').textContent = 'WAKTU HABIS!';
  document.getElementById('ovDesc').innerHTML = 'Level ' + (selectedLv+1) + ' gagal di Wave ' + wave + '<br>Skor: <b>' + score + '</b>';
  document.getElementById('ovBtn').textContent = '↻ COBA LAGI';
  document.getElementById('ovRetry').style.display = 'none';
  document.getElementById('overlay').classList.add('show');
}

function ovPrimary(){
  if(ovMode === 'pause') togglePause();
  else if(ovMode === 'next') startLevel(selectedLv + 1);
  else startLevel(selectedLv);
}

function ovSecondary(){
  running = false; paused = false; waveLock = false; cancelAnimationFrame(raf);
  document.getElementById('overlay').classList.remove('show');
  document.getElementById('gameScreen').classList.add('hide');
  document.getElementById('menuScreen').classList.remove('hide');
  buildMenu();
}

document.getElementById('sfxMenu').addEventListener('click', toggleSfx);
document.getElementById('sfxBtn').addEventListener('click', toggleSfx);
document.getElementById('menuPlayBtn').addEventListener('click', () => startLevel(selectedLv));
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('ovBtn').addEventListener('click', ovPrimary);
document.getElementById('ovRetry').addEventListener('click', () => startLevel(selectedLv));
document.getElementById('ovSec').addEventListener('click', ovSecondary);
document.getElementById('grid').addEventListener('click', (e) => {
  const cellEl = e.target.closest ? e.target.closest('.cell') : null;
  if(!cellEl) return;
  const idx = parseInt(cellEl.dataset.idx, 10);
  if(!isNaN(idx)) tapCell(idx, cellEl);
});

buildMenu();
</script>
</body>
</html>`;

export const config = {
  name: "colortap",
  alias: ["tapcolor", "tapwarna", "colortaprich"],
  category: "game",
  description: "🟢 Color Tap 30 Level: menu pilih level 1-30, warna target berbeda & grid makin besar!",
  usage: ".colortap",
  example: ".colortap",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "🟢", key: m.key } });

    const rich = new AIRich(sock);
    rich.addSubmessage({ type: "text", text: "🟢 *COLOR TAP 30 LEVEL — MZKYZAK*" });
    rich.addSubmessage({
      type: "text",
      text:
        `🎮 *CARA MAIN*\n` +
        `• Pilih Level 1–30 di menu awal\n` +
        `• Ketuk semua ikon sesuai **warna target** tiap level!\n` +
        `• Level tinggi = grid lebih besar (12 → 18 → 24 → 30 ikon) & warna baru!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ Powered by MZKYZAK`,
    });

    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: GAME_COLORTAP_HTML,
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
    te(error, { m, sock }, "[COLORTAP]");
  }
}
