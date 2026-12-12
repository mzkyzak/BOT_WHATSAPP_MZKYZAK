import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "flappybird",
  alias: ["flappy", "bird", "fly", "pipes"],
  category: "game",
  description: "🐦 Flappy Bird - panorama alam lengkap (gunung, pohon, batu, daun) + suasana baru tiap 10 poin (AIRich)",
  usage: ".flappybird",
  example: ".flappybird",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function escapeHTML(value) {
  return String(value === undefined || value === null ? "" : value).replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]
  );
}

function generateFlappyBirdHTML(playerName) {
  const safeName = escapeHTML(playerName || "Player");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>FLAPPY BIRD - MZKYZAK</title>
<style>
:root{
--gold:#ffd35c; --gold2:#ff9f1c; --mint:#3ddc97; --red:#ff5d5d; --sky:#38bdf8;
--txt:#f2f6ff; --dim:#93a2b8;
--glass:rgba(255,255,255,.06); --line:#33465a;
--pad:10px; --btn-h:48px; --fs:8.5px; --stat:14px; --head:36px;
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
html,body{
min-height:100%;
overscroll-behavior:none;
background:radial-gradient(760px 430px at 50% -8%,#1c2f47 0%,#0a1220 58%,#05080e 100%);
color:var(--txt);
font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;
}
body{
display:flex;
justify-content:center;
align-items:center;
padding:6px;
overflow-x:hidden;
overflow-y:auto;
touch-action:manipulation;
}
#app{
width:min(100%,390px);
margin:auto;
display:flex;
flex-direction:column;
background:linear-gradient(180deg,#20303f,#0d141d);
border:1px solid #33465a;
border-radius:20px;
padding:10px;
box-shadow:0 30px 80px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.1);
}
.head{
flex:none; display:flex; align-items:center; gap:9px;
background:#0b1119; border:1px solid #2b3d50; border-radius:13px;
padding:8px 9px; margin-bottom:8px;
}
.logo{
width:var(--head); height:var(--head); border-radius:11px; flex:none;
display:grid; place-items:center; font-size:18px;
background:linear-gradient(150deg,#3b5265,#17222c);
border:1px solid #d8a63c; color:#ffd166;
box-shadow:0 4px 0 #0a0f15, inset 0 1px 0 rgba(255,255,255,.15), 0 0 14px rgba(255,176,32,.2);
}
.head .tt{min-width:0;flex:1 1 auto}
.head h1{
font-size:15px; font-weight:900; letter-spacing:.5px; line-height:1.2;
white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
background:linear-gradient(180deg,#fff4d2,#ffc247 58%,#c98a12);
-webkit-background-clip:text; background-clip:text; color:transparent; -webkit-text-fill-color:transparent;
}
.head p{font-size:8.5px;color:var(--dim);letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.chips{margin-left:auto;display:flex;flex-direction:row;gap:4px;align-items:center;flex:none}
.chip{font-size:var(--fs);font-weight:800;letter-spacing:.4px;padding:3px 7px;border-radius:8px;
border:1px solid #2b4054;background:#101a24;color:var(--dim);white-space:nowrap}
.chip.on{color:var(--mint);border-color:rgba(61,220,151,.5);background:rgba(61,220,151,.12)}
.chip.btn-chip{cursor:pointer;background:linear-gradient(180deg,#26374a,#131b24);color:#ffd35c;border-color:#d8a63c}
.chip.btn-chip:active{transform:scale(.95)}
.stats{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px}
.stat{background:#0a1119;border:1px solid #2b3d50;border-radius:10px;padding:5px 3px;text-align:center}
.stat label{display:block;font-size:6.8px;letter-spacing:.12em;color:var(--dim);font-weight:800}
.stat b{display:block;margin-top:1px;font-size:var(--stat);font-weight:900;color:var(--gold);font-variant-numeric:tabular-nums}
#stage{
position:relative; width:100%; height:clamp(380px,calc(100dvh - 130px),680px); min-height:380px; max-height:720px; aspect-ratio:320/600;
margin:0 auto; border-radius:14px; overflow:hidden;
border:1px solid #3c5570;
box-shadow:inset 0 10px 26px rgba(0,0,0,.75), 0 0 0 1px rgba(255,211,92,.12), 0 10px 30px rgba(0,0,0,.5);
background:#08101a; touch-action:none;
}
#cv{display:block;width:100%;height:100%;touch-action:none;user-select:none}
.ov{
position:absolute; inset:0; z-index:6;
display:flex; flex-direction:column; align-items:center; justify-content:center;
gap:7px; text-align:center; padding:12px 10px; overflow-y:auto;
background:rgba(4,7,10,.82); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);
}
.ov.hide{display:none}
.ov h2{font-size:18px;font-weight:900;color:var(--gold);text-shadow:0 2px 10px rgba(0,0,0,.8)}
.ov p{font-size:10.5px;color:#d6e5f7;line-height:1.4;max-width:270px}
.ov .big{font-size:28px;font-weight:900;color:#fff;font-variant-numeric:tabular-nums}
.ov .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;font-size:11px;color:var(--dim)}
.medal{font-size:11.5px;font-weight:900;padding:4px 11px;border-radius:999px;border:1px solid #3a5064;background:rgba(255,255,255,.08)}
.acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:3px}
.btn{
font-family:inherit; font-size:11.5px; font-weight:800; letter-spacing:.4px; color:#fff;
padding:0 12px; height:38px; border-radius:11px; cursor:pointer;
display:inline-flex; align-items:center; justify-content:center; gap:6px;
background:linear-gradient(180deg,#26374a,#131b24);
border:1px solid #3a5064;
box-shadow:0 3px 0 #0a0f15, inset 0 1px 0 rgba(255,255,255,.14);
transition:transform .08s ease, filter .16s ease;
-webkit-user-select:none; user-select:none; touch-action:manipulation;
}
.btn:active{transform:translateY(2px) scale(.97);filter:brightness(1.12)}
.btn.go{background:linear-gradient(180deg,#3fbf6a,#1c6b38);border-color:#63d68c;color:#06210f;box-shadow:0 3px 0 #0d2a17, inset 0 1px 0 rgba(255,255,255,.24)}
.btn.fly{background:linear-gradient(180deg,#3ddc97,#1fa86f);border-color:#7ff0c1;color:#05291c;box-shadow:0 3px 0 #0a3320, inset 0 1px 0 rgba(255,255,255,.25)}
.btn.gh{background:linear-gradient(180deg,#26374a,#131b24);border-color:#3a5064}
.dock{flex:none;display:flex;gap:7px;margin-top:9px}
.dock .btn{flex:1 1 0;height:var(--btn-h);padding:0 4px;font-size:12px}
.hint{margin-top:7px;font-size:8.5px;color:var(--dim);text-align:center;flex:none}
.opt-panel{
display:flex; flex-direction:column; gap:7px; width:100%; max-width:280px;
background:linear-gradient(180deg,#1c2735,#0c1219); border:1px solid #3a5064; border-radius:14px; padding:10px 12px;
box-shadow:0 10px 24px rgba(0,0,0,.6);
}
.opt-grp{display:flex; flex-direction:column; gap:3px; text-align:left}
.opt-grp label{font-size:7.2px; font-weight:900; letter-spacing:1px; color:var(--gold)}
.opt-btns{display:flex; gap:4px; flex-wrap:wrap}
.s-btn{
flex:1 1 0; min-width:54px; height:29px; border-radius:8px; font-family:inherit;
font-size:9.5px; font-weight:800; cursor:pointer; color:var(--dim);
background:#101a24; border:1px solid #2b4054;
transition:all .14s ease; display:inline-flex; align-items:center; justify-content:center;
}
.s-btn.on{
color:#fff; background:linear-gradient(135deg,#3ddc97,#1fa86f);
border-color:#7ff0c1; box-shadow:0 2px 8px rgba(61,220,151,.35);
}
.s-btn:active{transform:scale(.96)}
html.c1, #app.c1{--pad:8px;--btn-h:42px;--fs:7.5px;--stat:12.5px;--head:32px}
html.c1 .hint, #app.c1 .hint{display:none}
html.c2, #app.c2{--pad:6px;--btn-h:36px;--fs:7px;--stat:11.5px;--head:28px}
html.c2 .chips .chip.snd, #app.c2 .chips .chip.snd{display:none}
html.c2 .ov{gap:4px;padding:6px}
html.c2 .ov h2{font-size:15px}
html.c2 .ov p{font-size:9.5px}
html.c2 .ov .big{font-size:22px}
@media (max-width:340px){
body{padding:4px}
#app{border-radius:14px;padding:8px}
.dock .btn{font-size:10px;padding:0 2px}
}
</style>
</head>
<body>
<div id="app">
<div class="head">
<div class="logo">🐦</div>
<div class="tt">
<h1>FLAPPY BIRD</h1>
<p>${safeName} • by:mzkyzak</p>
</div>
<div class="chips">
<button class="chip btn-chip" id="b-head-opt" type="button">⚙️ SETTING</button>
<div class="chip" id="js-chip">JS: ?</div>
<div class="chip snd" id="snd-chip">SND: ON</div>
</div>
</div>
<div class="stats">
<div class="stat"><label>SKOR</label><b id="s-score">0</b></div>
<div class="stat"><label>TERBAIK</label><b id="s-best">0</b></div>
<div class="stat"><label>TIANG</label><b id="s-pipes">0</b></div>
<div class="stat"><label>LEVEL</label><b id="s-lv">1</b></div>
</div>
<div id="stage">
<canvas id="cv"></canvas>
<div class="ov" id="ov-start">
<h2>🐦 FLAPPY BIRD</h2>
<p>Terbang melewati <b>tiang pipa</b>. Layar demo di belakang ini bergerak sendiri — perhatikan celahnya.</p>
<div class="acts">
<button class="btn go" id="b-start" type="button">▶ MULAI MAIN</button>
<button class="btn gh" id="b-start-opt" type="button">⚙️ SETTING</button>
</div>
</div>
<div class="ov hide" id="ov-pause">
<h2>⏸ JEDA</h2>
<p>Game dihentikan sementara.</p>
<div class="acts">
<button class="btn go" id="b-resume" type="button">▶ LANJUT</button>
<button class="btn gh" id="b-pause-opt" type="button">⚙️ SETTING</button>
</div>
</div>
<div class="ov hide" id="ov-over">
<h2>💥 HABIS!</h2>
<div class="big"><span id="o-score">0</span></div>
<div class="row"><span>Terbaik <b id="o-best">0</b></span><span>Tiang lewat <b id="o-pipes">0</b></span></div>
<div class="medal" id="o-medal">Tanpa medali</div>
<div class="acts"><button class="btn fly" id="b-again" type="button">↻ MAIN LAGI</button><button class="btn gh" id="b-menu" type="button">⏹ MENU</button></div>
</div>
<div class="ov hide" id="ov-settings">
<h2>⚙️ PENGATURAN</h2>
<div class="opt-panel">
<div class="opt-grp">
<label>LOMPATAN (FLAP)</label>
<div class="opt-btns">
<button class="s-btn on" id="s-flp-low" type="button">🌱 Pelan</button>
<button class="s-btn" id="s-flp-med" type="button">⚡ Sedang</button>
<button class="s-btn" id="s-flp-hi" type="button">🔥 Tinggi</button>
</div>
</div>
<div class="opt-grp">
<label>KECEPATAN</label>
<div class="opt-btns">
<button class="s-btn on" id="s-spd-low" type="button">🐢 Santai</button>
<button class="s-btn" id="s-spd-norm" type="button">🏃 Normal</button>
<button class="s-btn" id="s-spd-fast" type="button">🚀 Cepat</button>
</div>
</div>
<div class="opt-grp">
<label>WARNA BURUNG</label>
<div class="opt-btns">
<button class="s-btn on" id="s-col-gold" type="button">🟡 Gold</button>
<button class="s-btn" id="s-col-blue" type="button">🔵 Cyber</button>
<button class="s-btn" id="s-col-red" type="button">🔴 Phoenix</button>
<button class="s-btn" id="s-col-green" type="button">🟢 Emerald</button>
</div>
</div>
</div>
<div class="acts">
<button class="btn go" id="b-settings-close" type="button">✓ SIMPAN & TUTUP</button>
</div>
</div>
</div>
<div class="dock">
<button class="btn fly" id="b-jump" type="button">🚀 TERBANG</button>
<button class="btn" id="b-pause" type="button">⏸ JEDA</button>
<button class="btn gh" id="b-dock-opt" type="button">⚙️</button>
<button class="btn gh" id="b-snd" type="button">🔊</button>
</div>
<div class="hint">Ketuk layar / tombol TERBANG / SPASI • P jeda • R ulang • M menu</div>
</div>
<script>
(function(){
'use strict';
var chip = document.getElementById('js-chip');
if (chip) { chip.textContent = 'JS: AKTIF'; chip.className = 'chip on'; }
var mem = {};
function sGet(k) {
try { var v = localStorage.getItem(k); if (v !== null) return v; } catch (e) {}
return (k in mem) ? mem[k] : null;
}
function sSet(k, v) {
mem[k] = String(v);
try { localStorage.setItem(k, String(v)); } catch (e) {}
}
var VW = 320;
var BIRD_R = 12;
var birdX = 82;
var PIPE_W = 52;
var CAP_H = 18;
var CAP_OV = 5;
var SPACING = 205;
var GRAV = 800;
var FLAP = -245;
var VMAX = 430;
var SP_BASE = 124;
var SP_MAX = 200;
var flapMode = sGet('fb_flap') || 'low';
var spdMode = sGet('fb_spd') || 'slow';
var birdCol = sGet('fb_col') || 'gold';
function applyPhysics() {
if (flapMode === 'hi') {
FLAP = -320; GRAV = 1050; VMAX = 560;
} else if (flapMode === 'med') {
FLAP = -280; GRAV = 920; VMAX = 490;
} else {
FLAP = -245; GRAV = 800; VMAX = 430;
}
}
applyPhysics();
var cv = document.getElementById('cv');
var ctx = cv && cv.getContext ? cv.getContext('2d') : null;
var stage = document.getElementById('stage');
var VH = 460;
var scale = 1;
var ready = false;
function fitCanvas() {
if (!cv || !ctx) return false;
var r = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : null;
var w = (r && r.width) || (stage && stage.clientWidth) || (cv && cv.clientWidth) || 320;
var h = (r && r.height) || (stage && stage.clientHeight) || (cv && cv.clientHeight) || 400;
if (w < 60) w = 320;
if (h < 60) h = 400;
var dpr = Math.min(window.devicePixelRatio || 1, 2);
var bw = Math.max(1, Math.round(w * dpr));
var bh = Math.max(1, Math.round(h * dpr));
cv.width = bw;
cv.height = bh;

VW = 320;
scale = cv.width / VW;
if (!scale || isNaN(scale) || scale <= 0) scale = 1;
VH = cv.height / scale;
if (!VH || isNaN(VH) || VH < 300) VH = 400;
birdX = 82;
ctx.setTransform(scale, 0, 0, scale, 0, 0);
ctx.imageSmoothingEnabled = true;
if (!ready) {
ready = true;
seedScenery();
clampEntities();
}
return true;
}
function clampEntities() {
var gh = groundH();
var top = BIRD_R + 2;
var floor = VH - gh - BIRD_R;
if (floor > top) {
if (bird.y < top) bird.y = top;
if (bird.y > floor) bird.y = floor;
} else {
bird.y = VH * 0.42;
}
var play = VH - gh;
var i;
for (i = 0; i < pipes.length; i++) {
var p = pipes[i];
var g = play - 60;
if (g < 80) g = 80;
if (p.g > g) p.g = g;
var lo = 28 + p.g / 2, hi = play - 28 - p.g / 2;
if (hi < lo) hi = lo;
if (p.c < lo) p.c = lo;
if (p.c > hi) p.c = hi;
}
}
function groundH() {
var g = Math.round(VH * 0.15);
if (g < 74) g = 74;
if (g > 140) g = 140;
return g;
}
var state = 'idle';
var score = 0;
var passed = 0;
var best = parseInt(sGet('fb_best') || '0', 10) || 0;
var bird = { y: 0, vy: 0, rot: 0, flap: 0, blink: 0 };
var pipes = [];
var parts = [];
var pops = [];
var clouds = [];
var hills = [];
var bgBirds = [];
var grass = [];
var lastCenter = null;
var shake = 0;
var deadAt = 0;
var landed = false;
var t = 0;
var scrollX = 0;
function speedNow() {
var base = (spdMode === 'fast') ? 165 : (spdMode === 'norm' ? 142 : 124);
var max = (spdMode === 'fast') ? 250 : (spdMode === 'norm' ? 225 : 195);
return Math.min(max, base + score * 3.6);
}
function gapNow() {
var base = 136;
var g = base - Math.min(24, score * 1.3);
return g < 112 ? 112 : g;
}
function levelNow() {
return 1 + Math.floor(score / 5);
}
var THEMES = [
{ n:'☀️ SIANG', star:0, sky:['#7fd2ff','#bfeaff','#eaf7d8'], orb:'#fff4c2', orbA:0.85, hills:'#3f6d4e', cloud:'#ffffff', cloudA:1, pipe:['#1f6b34','#57c56b','#8ef0a0','#17512a'], edge:'rgba(6,26,14,.75)', gnd:['#5fa845','#43802f','#deb86b','#cd9e4a','#8f6424'], gt:'#78cf44', gl:'#559c28', ge:'#9ef462', dirt:'rgba(110,75,20,0.22)', tuftA:'#88e448', tuftB:'#3f7d31', bg:'#12263f' },
{ n:'🌤️ BERAWAN', star:0, sky:['#9fd6f2','#d8ecf7','#f2ead2'], orb:'#fff0b8', orbA:0.7, hills:'#4e7a5c', cloud:'#ffffff', cloudA:1, pipe:['#2a7048','#63bd7c','#9beeae','#1e5234'], edge:'rgba(8,30,18,.75)', gnd:['#6bab50','#4c8636','#e2c079','#d2a556','#94682a'], gt:'#85dc50', gl:'#5fa838', ge:'#b0ff78', dirt:'rgba(110,75,20,0.2)', tuftA:'#95ee55', tuftB:'#4c8636', bg:'#274b6b' },
{ n:'🌇 SENJA', star:0.25, sky:['#ff8c69','#ffc18d','#a06bb5'], orb:'#ffdf9e', orbA:0.8, hills:'#4a3b6b', cloud:'#ffe2d0', cloudA:0.85, pipe:['#7a3b2e','#d97b5f','#f2a98c','#5a2a1f'], edge:'rgba(60,20,10,.78)', gnd:['#c96b3f','#8f4a2a','#e8b87d','#c98d52','#7a4a20'], gt:'#ff9d5c', gl:'#c96b3f', ge:'#ffb57e', dirt:'rgba(80,40,10,0.25)', tuftA:'#ffb57e', tuftB:'#8f4a2a', bg:'#3b2148' },
{ n:'🌙 MALAM', star:1, sky:['#122a5e','#2b4b86','#6d7fb0'], orb:'#e8f4ff', orbA:0.65, hills:'#1c3350', cloud:'#9fb4d8', cloudA:0.55, pipe:['#143c52','#2f7f9e','#6fd0e8','#0d2a3a'], edge:'rgba(4,18,30,.8)', gnd:['#1d3b2e','#14281f','#3d3a2e','#2b2820','#191712'], gt:'#2f6b4a', gl:'#1d3b2e', ge:'#4a9b6b', dirt:'rgba(10,20,15,0.3)', tuftA:'#2f6b4a', tuftB:'#14281f', bg:'#cfe7ff' },
{ n:'💠 NEON CYBER', star:1, sky:['#0b0f2a','#1b1145','#3c1b6b'], orb:'#ff4fd8', orbA:0.75, hills:'#241b4d', cloud:'#7c5cff', cloudA:0.4, pipe:['#134e7a','#22d3ee','#a5f3fc','#0e7490'], edge:'rgba(2,20,40,.85)', gnd:['#1a1038','#120a28','#392a5c','#2a1d45','#150d24'], gt:'#22d3ee', gl:'#0e7490', ge:'#7df9ff', dirt:'rgba(120,60,200,0.25)', tuftA:'#22d3ee', tuftB:'#a78bfa', bg:'#8b5cf6' },
{ n:'🌌 AURORA', star:0.6, sky:['#062033','#0b3b52','#085e4f'], orb:'#c7ffe8', orbA:0.5, hills:'#0a4d4a', cloud:'#a7f3d0', cloudA:0.55, pipe:['#065f46','#10b981','#6ee7b7','#034032'], edge:'rgba(2,40,30,.8)', gnd:['#0f3d33','#0a2b24','#2f5d4a','#234636','#152e22'], gt:'#34d399', gl:'#0f3d33', ge:'#6ee7b7', dirt:'rgba(20,80,60,0.25)', tuftA:'#34d399', tuftB:'#065f46', bg:'#a7f3d0' },
{ n:'🌋 LAVA', star:0, sky:['#3a0d0d','#7a2418','#c2532e'], orb:'#ffcf7a', orbA:0.7, hills:'#2b1010', cloud:'#d98a6b', cloudA:0.6, pipe:['#3b1f1f','#8a3b2a','#c96a45','#26100c'], edge:'rgba(20,5,5,.85)', gnd:['#4a1f12','#2e1109','#6b3a20','#4a2412','#241006'], gt:'#ff7b3d', gl:'#8a3b2a', ge:'#ffb066', dirt:'rgba(255,90,30,0.18)', tuftA:'#ff7b3d', tuftB:'#8a3b2a', bg:'#1a0808' },
{ n:'🌊 SAMUDRA', star:0, sky:['#0b6fa8','#39aedd','#bfeef7'], orb:'#fff9d6', orbA:0.8, hills:'#084a6b', cloud:'#eaf9ff', cloudA:0.9, pipe:['#065a82','#0e9bd6','#7dd8f5','#043b56'], edge:'rgba(3,30,50,.8)', gnd:['#c9b27c','#a88a52','#e0c890','#c9a86a','#8f6f3d'], gt:'#2fd6b5', gl:'#1aa28a', ge:'#7ff0d8', dirt:'rgba(120,90,40,0.2)', tuftA:'#2fd6b5', tuftB:'#1aa28a', bg:'#043b56' },
{ n:'🚀 LUAR ANGKASA', star:1, sky:['#05030f','#120a2e','#2a1454'], orb:'#c9b8ff', orbA:0.6, hills:'#160f33', cloud:'#4b3f82', cloudA:0.35, pipe:['#4b2e8c','#8b5cf6','#c4b5fd','#311d63'], edge:'rgba(10,5,30,.85)', gnd:['#1b1140','#120a2c','#3a2a6b','#2a1d50','#170e30'], gt:'#8b5cf6', gl:'#4b2e8c', ge:'#c4b5fd', dirt:'rgba(140,100,255,0.2)', tuftA:'#8b5cf6', tuftB:'#4b2e8c', bg:'#c4b5fd' },
{ n:'🍬 PERMEN', star:0, sky:['#ffd6e8','#ffe9f3','#c9f0ff'], orb:'#fff0a8', orbA:0.75, hills:'#f0a6ca', cloud:'#ffffff', cloudA:0.95, pipe:['#e754a0','#ff8ac4','#ffd1e6','#b73a7c'], edge:'rgba(140,30,90,.7)', gnd:['#f7b267','#f4845f','#ffe0ac','#ffc477','#d98c3f'], gt:'#ff8ac4', gl:'#e754a0', ge:'#ffd1e6', dirt:'rgba(200,80,140,0.18)', tuftA:'#ff8ac4', tuftB:'#7dd3fc', bg:'#a45a7d' }
];
var SCENE = [
{ mtn:'#7fa8c9', leaf:'#3f9a3c', leaf2:'#66c455', trunk:'#6b4a2b', rock:'#9aa5b1', pb:'#c9d1da', flake:'#5fb84a', rise:0 },
{ mtn:'#8aa2b4', leaf:'#4a9a5c', leaf2:'#74c286', trunk:'#61452f', rock:'#95a0ab', pb:'#bcc4cd', flake:'#7bc46f', rise:0 },
{ mtn:'#6b5280', leaf:'#5d4a78', leaf2:'#7c6597', trunk:'#3e2b3e', rock:'#7d6a8f', pb:'#9c87ab', flake:'#e8a06a', rise:0 },
{ mtn:'#24406b', leaf:'#1d4a3a', leaf2:'#2c6b50', trunk:'#25202e', rock:'#39506b', pb:'#4f6a8a', flake:'#9fc6ff', rise:0 },
{ mtn:'#2c1e63', leaf:'#0e7490', leaf2:'#22d3ee', trunk:'#1e1b4b', rock:'#312e81', pb:'#4c3aa8', flake:'#7df9ff', rise:1 },
{ mtn:'#0e3b46', leaf:'#0f766e', leaf2:'#34d399', trunk:'#123f38', rock:'#2f5d66', pb:'#4b7a85', flake:'#6ee7b7', rise:1 },
{ mtn:'#4a1f18', leaf:'#5a2e1e', leaf2:'#7a3b22', trunk:'#2e1410', rock:'#4a4448', pb:'#6b5f58', flake:'#ff9d3d', rise:1 },
{ mtn:'#1b7a9c', leaf:'#1aa28a', leaf2:'#2fd6b5', trunk:'#8a6a3a', rock:'#7f97a8', pb:'#b9d4e0', flake:'#d8f6ff', rise:1 },
{ mtn:'#241650', leaf:'#4b2e8c', leaf2:'#8b5cf6', trunk:'#2a1a54', rock:'#3a2a6b', pb:'#5b46a0', flake:'#c4b5fd', rise:1 },
{ mtn:'#f3b8d4', leaf:'#e754a0', leaf2:'#ff8ac4', trunk:'#8c4a63', rock:'#c98bb5', pb:'#ffc9e2', flake:'#fff0a8', rise:0 }
];
function themeIdx() {
var i = Math.floor(score / 10) % THEMES.length;
return i < 0 ? 0 : i;
}
function themeNow() {
return THEMES[themeIdx()];
}
var lastTheme = -1;
var stars = [];
var mountains = [];
var trees = [];
var rocks = [];
var bushes = [];
var fall = [];
var dirtX = 0;
function makeFall(spread) {
var gh = groundH();
return { x: Math.random() * (VW + 40), y: spread ? Math.random() * (VH - gh) : -12, vy: 9 + Math.random() * 15, d: 5 + Math.random() * 13, sz: 2.4 + Math.random() * 3, ph: Math.random() * 6.283, rot: 0.5 + Math.random() * 1.8, k: Math.random() };
}
function rainbowBurst(x, y, n, pow) {
var i;
for (i = 0; i < n; i++) {
var a = Math.random() * 6.283;
var sp = (0.35 + Math.random() * 0.9) * (pow || 190);
parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.5 + Math.random() * 0.4, max: 0.9, r: 1.6 + Math.random() * 2.4, c: 'hsl(' + Math.round((i * 36 + t * 60) % 360) + ',95%,60%)' });
}
}
function sfxTheme() {
tone(520, 0.1, 'triangle', 0.09, 180);
setTimeout(function () { tone(700, 0.1, 'triangle', 0.09, 180); }, 90);
setTimeout(function () { tone(930, 0.14, 'triangle', 0.1, 140); }, 180);
}
function seedScenery() {
var i, n;
var sky = VH * 0.5;
clouds.length = 0;
n = Math.max(5, Math.round(VW / 58));
for (i = 0; i < n; i++) {
clouds.push({ x: Math.random() * VW, y: 16 + Math.random() * sky, r: 13 + Math.random() * 15, s: 4 + Math.random() * 12, a: 0.5 + Math.random() * 0.4 });
}
hills.length = 0;
n = Math.max(6, Math.round(VW / 58));
for (i = 0; i < n; i++) {
hills.push({ x: i * 62 + Math.random() * 20, w: 70 + Math.random() * 60, h: 34 + Math.random() * 40 });
}
bgBirds.length = 0;
n = Math.max(3, Math.round(VW / 110));
for (i = 0; i < n; i++) {
bgBirds.push({ x: Math.random() * VW, y: 26 + Math.random() * sky, s: 16 + Math.random() * 20, ph: Math.random() * 6.28, sz: 4 + Math.random() * 3 });
}
grass.length = 0;
n = Math.max(18, Math.round(VW / 14));
for (i = 0; i < n; i++) {
grass.push({ x: (i * 14 + Math.random() * 8) % VW, k: Math.random(), f: Math.random() < 0.22 ? 1 : 0, h: 5 + Math.random() * 6 });
}
stars.length = 0;
n = Math.max(16, Math.round(VW / 9));
for (i = 0; i < n; i++) {
stars.push({ x: Math.random() * VW, y: 8 + Math.random() * VH * 0.55, r: 0.6 + Math.random() * 1.3, ph: Math.random() * 6.283 });
}
mountains.length = 0;
n = Math.max(4, Math.round(VW / 95));
for (i = 0; i < n; i++) mountains.push({ x: i * 98 + Math.random() * 40, w: 110 + Math.random() * 90, h: 62 + Math.random() * 70 });
trees.length = 0;
n = Math.max(7, Math.round(VW / 42));
for (i = 0; i < n; i++) trees.push({ x: Math.random() * (VW + 60), s: 0.72 + Math.random() * 0.75, k: Math.random(), ph: Math.random() * 6.283 });
rocks.length = 0;
n = Math.max(5, Math.round(VW / 68));
for (i = 0; i < n; i++) rocks.push({ x: Math.random() * (VW + 40), r: 6 + Math.random() * 9 });
bushes.length = 0;
n = Math.max(6, Math.round(VW / 58));
for (i = 0; i < n; i++) bushes.push({ x: Math.random() * (VW + 40), s: 0.7 + Math.random() * 0.7, ph: Math.random() * 6.283 });
fall.length = 0;
n = Math.max(13, Math.round(VW / 22));
for (i = 0; i < n; i++) fall.push(makeFall(true));
}
function resetWorld() {
bird.y = VH * 0.42;
bird.vy = 0;
bird.rot = 0;
bird.flap = 0;
pipes.length = 0;
parts.length = 0;
pops.length = 0;
lastCenter = null;
landed = false;
shake = 0;
scrollX = 0;
dirtX = 0;
score = score || 0;
lastTheme = themeIdx();
var i;
for (i = 0; i < 2; i++) pipes.push(makePipe(VW + 20 + i * SPACING));
}
function maybeSpawn() {
var last = pipes.length ? pipes[pipes.length - 1] : null;
if (!last || last.x <= VW - SPACING) pipes.push(makePipe(VW + 12));
var guard = 0;
while (pipes.length && pipes[0].x + PIPE_W < -40 && guard < 8) { pipes.shift(); guard += 1; }
}
function makePipe(x) {
var gh = groundH();
var play = VH - gh;
var g = gapNow();
if (g > play - 60) g = play - 60;
if (g < 80) g = 80;
var minY = 28 + g / 2;
var maxY = play - 28 - g / 2;
if (maxY < minY) maxY = minY;
var c = minY + Math.random() * (maxY - minY);
if (lastCenter !== null) {
var maxDelta = g * 0.75;
if (c - lastCenter > maxDelta) c = lastCenter + maxDelta;
if (lastCenter - c > maxDelta) c = lastCenter - maxDelta;
}
if (c < minY) c = minY;
if (c > maxY) c = maxY;
lastCenter = c;
return { x: x, c: c, g: g, passed: false };
}
var AC = null;
var sndOn = sGet('fb_snd') !== '0';
function ensureAC() {
try {
if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
if (AC.state === 'suspended') AC.resume();
} catch (e) {}
}
function tone(f, d, type, v, slide) {
if (!sndOn || !AC) return;
try {
var o = AC.createOscillator(), gn = AC.createGain();
o.type = type || 'square';
o.frequency.setValueAtTime(f, AC.currentTime);
if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(60, f + slide), AC.currentTime + d);
gn.gain.setValueAtTime(v || 0.08, AC.currentTime);
gn.gain.exponentialRampToValueAtTime(0.0008, AC.currentTime + d);
o.connect(gn); gn.connect(AC.destination);
o.start(); o.stop(AC.currentTime + d);
} catch (e) {}
}
function sfxFlap() { tone(430, 0.09, 'square', 0.07, 240); }
function sfxScore() { tone(700, 0.09, 'triangle', 0.1, 220); setTimeout(function () { tone(1000, 0.11, 'triangle', 0.09, 160); }, 80); }
function sfxHit() { tone(190, 0.32, 'sawtooth', 0.14, -120); }
function sfxClick() { tone(560, 0.05, 'square', 0.05); }
function refreshSndChip() {
var c = document.getElementById('snd-chip');
var b = document.getElementById('b-snd');
if (c) c.textContent = 'SND: ' + (sndOn ? 'ON' : 'OFF');
if (b) b.textContent = sndOn ? '🔊' : '🔇';
}
function burst(x, y, n, col, pow) {
var i;
for (i = 0; i < n; i++) {
var a = Math.random() * 6.283;
var sp = (0.35 + Math.random() * 0.9) * (pow || 190);
parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.5 + Math.random() * 0.4, max: 0.9, r: 1.6 + Math.random() * 2.4, c: col });
}
}
function pop(txt, x, y, col) {
pops.push({ t: txt, x: x, y: y, life: 0.85, c: col || '#ffd35c' });
}
function flap() {
bird.vy = FLAP;
bird.rot = -0.36;
bird.flap = 8;
burst(birdX - 10, bird.y + 6, 3, '#cfe7ff', 90);
sfxFlap();
}
function startGame() {
state = 'play';
score = 0; passed = 0;
resetWorld();
hide('ov-start'); hide('ov-over'); hide('ov-pause');
syncStats();
ensureAC(); sfxClick();
pop('GO!', birdX + 44, bird.y - 30, '#3ddc97');
}
function pauseGame() {
if (state !== 'play') return;
state = 'pause';
show('ov-pause');
sfxClick();
}
function resumeGame() {
if (state !== 'pause') return;
state = 'play';
hide('ov-pause');
sfxClick();
}
function toMenu() {
if (state !== 'dead' && state !== 'pause') return;
state = 'idle';
score = 0; passed = 0;
resetWorld();
hide('ov-over'); hide('ov-pause'); show('ov-start');
syncStats();
}
function die(reason) {
if (state === 'dead') return;
state = 'dead';
deadAt = t;
landed = false;
shake = 0.5;
sfxHit();
burst(birdX, bird.y, 16, '#ffd35c', 250);
if (score > best) {
best = score;
sSet('fb_best', best);
pop('REKOR BARU!', VW / 2, VH * 0.32, '#3ddc97');
}
syncStats();
var delay = 620;
setTimeout(function () {
var el = document.getElementById('ov-over');
if (!el || state !== 'dead') return;
setTxt('o-score', score);
setTxt('o-best', best);
setTxt('o-pipes', passed);
var m = document.getElementById('o-medal');
if (m) {
var medal = 'Tanpa medali';
if (score >= 40) medal = '💠 Platinum';
else if (score >= 25) medal = '🥇 Emas';
else if (score >= 12) medal = '🥈 Perak';
else if (score >= 5) medal = '🥉 Perunggu';
m.textContent = medal;
}
show('ov-over');
}, delay);
}
function setTxt(id, v) {
var el = document.getElementById(id);
if (el) el.textContent = String(v);
}
function show(id) {
var el = document.getElementById(id);
if (el) el.classList.remove('hide');
}
function hide(id) {
var el = document.getElementById(id);
if (el) el.classList.add('hide');
}
function syncStats() {
setTxt('s-score', score);
setTxt('s-best', best);
setTxt('s-pipes', passed);
setTxt('s-lv', levelNow());
}
function primaryAction() {
ensureAC();
if (state === 'play') flap();
else if (state === 'idle') startGame();
else if (state === 'pause') resumeGame();
else if (state === 'dead' && t - deadAt > 0.55) startGame();
}
function onTap(node, fn) {
if (!node) return;
var armed = false, timer = null;
node.addEventListener('pointerdown', function (e) {
if (e && e.button) return;
if (e && e.preventDefault) e.preventDefault();
armed = true;
if (timer) clearTimeout(timer);
timer = setTimeout(function () { armed = false; timer = null; }, 450);
fn(e);
}, { passive: false });
node.addEventListener('click', function (e) {
if (armed) { armed = false; return; }
fn(e);
});
}
function stageTap(e) {
if (e && e.button) return;
var target = e && e.target;
if (target && target.classList && (target.classList.contains('btn') || target.classList.contains('s-btn') || target.classList.contains('btn-chip'))) return; var ovS = document.getElementById('ov-settings'); if (ovS && !ovS.classList.contains('hide')) return;
primaryAction();
}
if (stage) {
stage.addEventListener('pointerdown', function (e) {
if (e && e.preventDefault) e.preventDefault();
stageTap(e);
}, { passive: false });
stage.addEventListener('click', stageTap);
}
document.addEventListener('keydown', function (e) {
var k = e && e.key ? e.key.toLowerCase() : '';
if (k === ' ' || k === 'spacebar' || k === 'arrowup' || k === 'w') {
if (e.preventDefault) e.preventDefault();
primaryAction();
} else if (k === 'p') {
if (state === 'play') pauseGame(); else if (state === 'pause') resumeGame();
} else if (k === 'r') {
if (state !== 'idle') startGame();
} else if (k === 'm') {
if (state === 'dead' || state === 'pause') toMenu();
}
});
onTap(document.getElementById('b-start'), startGame);
onTap(document.getElementById('b-again'), startGame);
onTap(document.getElementById('b-menu'), toMenu);
onTap(document.getElementById('b-resume'), resumeGame);
onTap(document.getElementById('b-jump'), primaryAction);
onTap(document.getElementById('b-pause'), function () {
if (state === 'play') pauseGame(); else if (state === 'pause') resumeGame(); else if (state === 'idle') startGame(); else if (state === 'dead') startGame();
});
var preOptState = 'idle';
function openSettings() {
if (state === 'play') { preOptState = 'play'; state = 'pause'; }
else if (state === 'idle') preOptState = 'idle';
else if (state === 'pause') preOptState = 'pause';
else if (state === 'dead') preOptState = 'dead';
show('ov-settings');
syncSettingsUI();
sfxClick();
}
function closeSettings() {
hide('ov-settings');
if (preOptState === 'play') state = 'play';
sfxClick();
}
function setFlap(mode) {
flapMode = mode;
sSet('fb_flap', mode);
applyPhysics();
syncSettingsUI();
sfxClick();
}
function setSpd(mode) {
spdMode = mode;
sSet('fb_spd', mode);
syncSettingsUI();
sfxClick();
}
function setCol(col) {
birdCol = col;
sSet('fb_col', col);
syncSettingsUI();
sfxClick();
}
function syncSettingsUI() {
var flpLow = document.getElementById('s-flp-low');
var flpMed = document.getElementById('s-flp-med');
var flpHi = document.getElementById('s-flp-hi');
if (flpLow) flpLow.className = 's-btn' + (flapMode === 'low' ? ' on' : '');
if (flpMed) flpMed.className = 's-btn' + (flapMode === 'med' ? ' on' : '');
if (flpHi) flpHi.className = 's-btn' + (flapMode === 'hi' ? ' on' : '');
var spdLow = document.getElementById('s-spd-low');
var spdNorm = document.getElementById('s-spd-norm');
var spdFast = document.getElementById('s-spd-fast');
if (spdLow) spdLow.className = 's-btn' + (spdMode === 'slow' ? ' on' : '');
if (spdNorm) spdNorm.className = 's-btn' + (spdMode === 'norm' ? ' on' : '');
if (spdFast) spdFast.className = 's-btn' + (spdMode === 'fast' ? ' on' : '');
var colGold = document.getElementById('s-col-gold');
var colBlue = document.getElementById('s-col-blue');
var colRed = document.getElementById('s-col-red');
var colGreen = document.getElementById('s-col-green');
if (colGold) colGold.className = 's-btn' + (birdCol === 'gold' ? ' on' : '');
if (colBlue) colBlue.className = 's-btn' + (birdCol === 'blue' ? ' on' : '');
if (colRed) colRed.className = 's-btn' + (birdCol === 'red' ? ' on' : '');
if (colGreen) colGreen.className = 's-btn' + (birdCol === 'green' ? ' on' : '');
}
onTap(document.getElementById('b-head-opt'), openSettings);
onTap(document.getElementById('b-dock-opt'), openSettings);
onTap(document.getElementById('b-start-opt'), openSettings);
onTap(document.getElementById('b-pause-opt'), openSettings);
onTap(document.getElementById('b-settings-close'), closeSettings);
onTap(document.getElementById('s-flp-low'), function () { setFlap('low'); });
onTap(document.getElementById('s-flp-med'), function () { setFlap('med'); });
onTap(document.getElementById('s-flp-hi'), function () { setFlap('hi'); });
onTap(document.getElementById('s-spd-low'), function () { setSpd('slow'); });
onTap(document.getElementById('s-spd-norm'), function () { setSpd('norm'); });
onTap(document.getElementById('s-spd-fast'), function () { setSpd('fast'); });
onTap(document.getElementById('s-col-gold'), function () { setCol('gold'); });
onTap(document.getElementById('s-col-blue'), function () { setCol('blue'); });
onTap(document.getElementById('s-col-red'), function () { setCol('red'); });
onTap(document.getElementById('s-col-green'), function () { setCol('green'); });
syncSettingsUI();
onTap(document.getElementById('b-snd'), function () {
sndOn = !sndOn;
sSet('fb_snd', sndOn ? '1' : '0');
refreshSndChip();
if (sndOn) { ensureAC(); sfxClick(); }
});
document.addEventListener('visibilitychange', function () {
if (document.hidden && state === 'play') pauseGame();
});
function update(dt) {
var gh = groundH();
t += dt;
if (shake > 0) shake = Math.max(0, shake - dt * 1.6);
var i, p;
for (i = 0; i < clouds.length; i++) {
clouds[i].x -= clouds[i].s * dt * (state === 'play' ? 1 : 0.5);
if (clouds[i].x < -46) { clouds[i].x = VW + 40; clouds[i].y = 18 + Math.random() * 120; clouds[i].r = 13 + Math.random() * 15; }
}
for (i = 0; i < bgBirds.length; i++) {
var b = bgBirds[i];
b.x -= b.s * dt;
b.ph += dt * 9;
if (b.x < -22) { b.x = VW + 20; b.y = 26 + Math.random() * 130; b.s = 16 + Math.random() * 20; }
}
var move = (state === 'play') ? speedNow() : (state === 'idle' ? 96 : 0);
if (move > 0) {
scrollX = (scrollX + move * dt) % 14;
dirtX = (dirtX + move * dt) % 52;
for (i = hills.length - 1; i >= 0; i--) {
hills[i].x -= move * dt * 0.16;
if (hills[i].x + hills[i].w < -10) hills[i].x = VW + 20 + Math.random() * 40;
}
for (i = mountains.length - 1; i >= 0; i--) {
mountains[i].x -= move * dt * 0.07;
if (mountains[i].x + mountains[i].w < -20) mountains[i].x = VW + 30 + Math.random() * 60;
}
for (i = trees.length - 1; i >= 0; i--) {
trees[i].x -= move * dt * 0.34;
if (trees[i].x < -55) { trees[i].x = VW + 20 + Math.random() * 60; trees[i].s = 0.72 + Math.random() * 0.75; trees[i].k = Math.random(); }
}
for (i = bushes.length - 1; i >= 0; i--) {
bushes[i].x -= move * dt * 0.95;
if (bushes[i].x < -40) { bushes[i].x = VW + 15 + Math.random() * 50; bushes[i].s = 0.7 + Math.random() * 0.7; }
}
for (i = rocks.length - 1; i >= 0; i--) {
rocks[i].x -= move * dt;
if (rocks[i].x < -30) { rocks[i].x = VW + 20 + Math.random() * 60; rocks[i].r = 6 + Math.random() * 9; }
}
}
var scF = SCENE[themeIdx()];
var ghF = groundH();
for (i = fall.length - 1; i >= 0; i--) {
var lf = fall[i];
lf.ph += dt * lf.rot;
lf.y += (scF.rise ? -lf.vy : lf.vy) * dt;
lf.x -= lf.d * dt + Math.sin(lf.ph) * (scF.rise ? 6 : 11) * dt;
if (scF.rise ? (lf.y < -14) : (lf.y > VH - ghF * 0.3)) {
lf.y = scF.rise ? VH - ghF - 6 : -12;
lf.x = Math.random() * (VW + 40);
}
if (lf.x < -16) { lf.x = VW + 12 + Math.random() * 30; lf.y = Math.random() * VH * 0.7; }
}
if (state === 'idle') {
bird.y = VH * 0.44 + Math.sin(t * 3.4) * 11;
bird.rot = Math.sin(t * 3.4) * 0.16;
bird.flap = (Math.floor(t * 6) % 2) ? 6 : 0;
for (i = pipes.length - 1; i >= 0; i--) {
p = pipes[i]; p.x -= move * dt;
if (p.x + PIPE_W < -20) pipes.splice(i, 1);
}
maybeSpawn();
return;
}
if (state === 'play') {
bird.vy = Math.min(VMAX, bird.vy + GRAV * dt);
bird.y += bird.vy * dt;
if (bird.y < BIRD_R + 2) { bird.y = BIRD_R + 2; if (bird.vy < 0) bird.vy = 0; }
bird.rot = Math.max(-0.5, Math.min(1.35, bird.vy / 620));
if (bird.flap > 0) bird.flap -= dt * 30;
bird.blink -= dt;
if (bird.blink < 0) bird.blink = 2.2 + Math.random() * 2.5;
for (i = pipes.length - 1; i >= 0; i--) {
p = pipes[i];
p.x -= speedNow() * dt;
if (!p.passed && p.x + PIPE_W < birdX - BIRD_R) {
p.passed = true;
score += 1; passed += 1;
syncStats();
sfxScore();
rainbowBurst(birdX + 18, bird.y, 9, 180);
pop('+1', birdX + 40, bird.y - 24, '#3ddc97');
if (score > 0 && score % 10 === 0) {
var nth = themeIdx();
if (nth !== lastTheme) {
lastTheme = nth;
pop('🌈 ' + THEMES[nth].n, VW / 2, VH * 0.3, '#ffd35c');
rainbowBurst(VW / 2, VH * 0.45, 26, 230);
sfxTheme();
}
}
}
if (p.x + PIPE_W < -30) pipes.splice(i, 1);
if (p.passed === false) {
var topH = p.c - p.g / 2;
var botY = p.c + p.g / 2;
if (hitPipe(birdX, bird.y, BIRD_R, p.x, 0, PIPE_W, topH) ||
hitPipe(birdX, bird.y, BIRD_R, p.x - CAP_OV, Math.max(0, topH - CAP_H), PIPE_W + CAP_OV * 2, CAP_H) ||
hitPipe(birdX, bird.y, BIRD_R, p.x, botY, PIPE_W, VH - gh - botY) ||
hitPipe(birdX, bird.y, BIRD_R, p.x - CAP_OV, botY, PIPE_W + CAP_OV * 2, CAP_H)) {
die('pipe'); return;
}
}
}
maybeSpawn();
}
if (state === 'dead') {
if (!landed) {
bird.vy = Math.min(VMAX, bird.vy + GRAV * dt * 0.9);
bird.y += bird.vy * dt;
bird.rot = Math.min(1.55, bird.rot + dt * 5.2);
var lim = VH - gh - BIRD_R;
if (bird.y >= lim) {
bird.y = lim; landed = true;
burst(birdX, bird.y + 8, 10, '#7bd88f', 190);
}
}
}
if (state === 'play') {
var floorY = VH - gh - BIRD_R;
if (bird.y >= floorY) { bird.y = floorY; die('ground'); return; }
}
for (i = parts.length - 1; i >= 0; i--) {
var q = parts[i];
q.vy += 620 * dt;
q.x += q.vx * dt; q.y += q.vy * dt;
q.life -= dt;
if (q.life <= 0) parts.splice(i, 1);
}
for (i = pops.length - 1; i >= 0; i--) {
pops[i].y -= 42 * dt;
pops[i].life -= dt;
if (pops[i].life <= 0) pops.splice(i, 1);
}
}
function hitRect(px, py, r, x, y, w, h) {
if (w <= 0 || h <= 0) return false;
var nx = px < x ? x : (px > x + w ? x + w : px);
var ny = py < y ? y : (py > y + h ? y + h : py);
var dx = px - nx, dy = py - ny;
return (dx * dx + dy * dy) < (r * r);
}
function hitPipe(bx, by, r, x, y, w, h) {
return hitRect(bx, by, r * 0.88, x, y, w, h);
}
function drawSky() {
var th = themeNow();
var g = ctx.createLinearGradient(0, 0, 0, VH);
g.addColorStop(0, th.sky[0]);
g.addColorStop(0.55, th.sky[1]);
g.addColorStop(1, th.sky[2]);
ctx.fillStyle = g;
ctx.fillRect(0, 0, VW, VH);
var i;
if (th.star > 0) {
ctx.save();
ctx.fillStyle = '#ffffff';
for (i = 0; i < stars.length; i++) {
var s = stars[i];
var tw = 0.55 + 0.45 * Math.sin(t * 2.2 + s.ph);
ctx.globalAlpha = th.star * tw;
ctx.beginPath();
ctx.arc(s.x, s.y, s.r, 0, 6.283);
ctx.fill();
}
ctx.restore();
}
ctx.save();
ctx.globalAlpha = th.orbA;
ctx.fillStyle = th.orb;
ctx.beginPath();
ctx.arc(VW - 62, 58, 24, 0, 6.283);
ctx.fill();
ctx.globalAlpha = th.orbA * 0.2;
ctx.beginPath();
ctx.arc(VW - 62, 58, 38, 0, 6.283);
ctx.fill();
ctx.restore();
}
function drawMountains() {
var gh = groundH();
var base = VH - gh;
var sc = SCENE[themeIdx()];
var i;
ctx.save();
ctx.globalAlpha = 0.42;
ctx.fillStyle = sc.mtn;
for (i = 0; i < mountains.length; i++) {
var m = mountains[i];
ctx.beginPath();
ctx.moveTo(m.x, base);
ctx.lineTo(m.x + m.w * 0.5, base - m.h);
ctx.lineTo(m.x + m.w, base);
ctx.closePath();
ctx.fill();
ctx.globalAlpha = 0.22;
ctx.fillStyle = sc.pb;
ctx.beginPath();
ctx.moveTo(m.x + m.w * 0.5, base - m.h);
ctx.lineTo(m.x + m.w * 0.61, base - m.h * 0.78);
ctx.lineTo(m.x + m.w * 0.39, base - m.h * 0.78);
ctx.closePath();
ctx.fill();
ctx.globalAlpha = 0.42;
ctx.fillStyle = sc.mtn;
}
ctx.restore();
}
function drawTrees() {
var gh = groundH();
var base = VH - gh + 6;
var sc = SCENE[themeIdx()];
var i, L;
ctx.save();
for (i = 0; i < trees.length; i++) {
var tr = trees[i];
var s = tr.s;
var sway = Math.sin(t * 1.3 + tr.ph) * 1.8 * s;
ctx.save();
ctx.translate(tr.x, base);
ctx.fillStyle = sc.trunk;
ctx.fillRect(-3 * s, -26 * s, 6 * s, 27 * s);
if (tr.k < 0.5) {
ctx.fillStyle = sc.leaf;
ctx.beginPath();
ctx.arc(sway * 0.4, -34 * s, 13 * s, 0, 6.283);
ctx.arc(sway * 0.4 - 10 * s, -27 * s, 9.5 * s, 0, 6.283);
ctx.arc(sway * 0.4 + 10 * s, -27 * s, 9.5 * s, 0, 6.283);
ctx.fill();
ctx.fillStyle = sc.leaf2;
ctx.beginPath();
ctx.arc(sway * 0.4 - 4 * s, -40 * s, 7 * s, 0, 6.283);
ctx.arc(sway * 0.4 + 6 * s, -33 * s, 5.5 * s, 0, 6.283);
ctx.fill();
} else if (tr.k < 0.82) {
var layers = [[15, 26], [12, 36], [9, 46]];
for (L = 0; L < 3; L++) {
var hw = layers[L][0] * s, top = -layers[L][1] * s, yb = -(layers[L][1] - 12) * s;
ctx.fillStyle = (L % 2 === 0) ? sc.leaf : sc.leaf2;
ctx.beginPath();
ctx.moveTo(sway * 0.5 - hw, yb);
ctx.lineTo(sway * 0.5, top - 8 * s);
ctx.lineTo(sway * 0.5 + hw, yb);
ctx.closePath();
ctx.fill();
}
} else {
ctx.fillStyle = sc.leaf;
for (L = 0; L < 5; L++) {
var ang = -0.35 - L * 0.55;
ctx.beginPath();
ctx.ellipse(-3 * s + Math.cos(ang) * 11 * s + sway * 0.6, -40 * s + Math.sin(ang) * 9 * s, 12 * s, 3.8 * s, ang, 0, 6.283);
ctx.fill();
}
ctx.fillStyle = sc.leaf2;
ctx.beginPath();
ctx.arc(-3 * s + sway * 0.6, -42 * s, 3.2 * s, 0, 6.283);
ctx.fill();
}
ctx.restore();
}
ctx.restore();
}
function drawBushes() {
var gh = groundH();
var base = VH - gh + 3;
var sc = SCENE[themeIdx()];
var i;
ctx.save();
ctx.globalAlpha = 0.95;
for (i = 0; i < bushes.length; i++) {
var bu = bushes[i];
var s = bu.s;
var sway = Math.sin(t * 1.6 + bu.ph) * 1.2;
ctx.fillStyle = sc.leaf;
ctx.beginPath();
ctx.arc(bu.x - 7 * s + sway * 0.3, base - 4 * s, 6.5 * s, 0, 6.283);
ctx.arc(bu.x + sway * 0.3, base - 8 * s, 8 * s, 0, 6.283);
ctx.arc(bu.x + 7 * s + sway * 0.3, base - 4 * s, 6.5 * s, 0, 6.283);
ctx.fill();
ctx.fillStyle = sc.leaf2;
ctx.beginPath();
ctx.arc(bu.x - 2 * s + sway * 0.3, base - 11 * s, 4 * s, 0, 6.283);
ctx.fill();
}
ctx.restore();
}
function drawRocks() {
var gh = groundH();
var base = VH - gh;
var sc = SCENE[themeIdx()];
var i;
ctx.save();
for (i = 0; i < rocks.length; i++) {
var r = rocks[i];
ctx.fillStyle = 'rgba(0,0,0,.18)';
ctx.beginPath();
ctx.ellipse(r.x, base + 4.5, r.r * 1.15, 1.6, 0, 0, 6.283);
ctx.fill();
ctx.fillStyle = sc.rock;
ctx.beginPath();
ctx.arc(r.x, base + 4, r.r, Math.PI, 0);
ctx.closePath();
ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,.28)';
ctx.beginPath();
ctx.arc(r.x - r.r * 0.25, base + 2, r.r * 0.45, Math.PI, 0);
ctx.closePath();
ctx.fill();
ctx.fillStyle = sc.pb;
ctx.beginPath();
ctx.arc(r.x + r.r * 1.5, base + 3, r.r * 0.3, Math.PI, 0);
ctx.closePath();
ctx.fill();
}
ctx.restore();
}
function drawFall() {
var sc = SCENE[themeIdx()];
var i;
ctx.save();
for (i = 0; i < fall.length; i++) {
var f = fall[i];
ctx.globalAlpha = 0.75;
if (sc.rise) {
ctx.strokeStyle = sc.flake;
ctx.lineWidth = 1.3;
ctx.beginPath();
ctx.arc(f.x, f.y, f.sz, 0, 6.283);
ctx.stroke();
if (f.k > 0.7) {
ctx.globalAlpha = 0.35;
ctx.fillStyle = sc.flake;
ctx.fill();
}
} else {
ctx.save();
ctx.translate(f.x, f.y);
ctx.rotate(Math.sin(f.ph) * 1.2);
ctx.fillStyle = sc.flake;
ctx.beginPath();
ctx.ellipse(0, 0, f.sz, f.sz * 0.55, 0, 0, 6.283);
ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,.4)';
ctx.lineWidth = 0.7;
ctx.beginPath();
ctx.moveTo(-f.sz, 0);
ctx.lineTo(f.sz, 0);
ctx.stroke();
ctx.restore();
}
}
ctx.restore();
}
function mix(a, b, k) {
var ca = hexRgb(a), cb = hexRgb(b);
var r = Math.round(ca[0] + (cb[0] - ca[0]) * k);
var g = Math.round(ca[1] + (cb[1] - ca[1]) * k);
var bl = Math.round(ca[2] + (cb[2] - ca[2]) * k);
return 'rgb(' + r + ',' + g + ',' + bl + ')';
}
function hexRgb(h) {
var s = h.charAt(0) === '#' ? h.substring(1) : h;
if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
var n = parseInt(s, 16);
if (isNaN(n)) return [0, 0, 0];
return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function drawHills() {
var gh = groundH();
var base = VH - gh;
ctx.save();
ctx.globalAlpha = 0.5;
ctx.fillStyle = themeNow().hills;
var i;
for (i = 0; i < hills.length; i++) {
var h = hills[i];
ctx.beginPath();
ctx.moveTo(h.x, base);
ctx.quadraticCurveTo(h.x + h.w / 2, base - h.h, h.x + h.w, base);
ctx.closePath();
ctx.fill();
}
ctx.restore();
}
function drawClouds() {
ctx.save();
var th = themeNow();
var i;
for (i = 0; i < clouds.length; i++) {
var c = clouds[i];
ctx.globalAlpha = c.a * 0.8 * th.cloudA;
ctx.fillStyle = th.cloud;
ctx.beginPath();
ctx.arc(c.x, c.y, c.r, 0, 6.283);
ctx.arc(c.x + c.r * 0.9, c.y + 3, c.r * 0.75, 0, 6.283);
ctx.arc(c.x - c.r * 0.9, c.y + 4, c.r * 0.62, 0, 6.283);
ctx.fill();
}
ctx.restore();
}
function drawBgBirds() {
ctx.save();
ctx.globalAlpha = 0.85;
var th = themeNow();
var i;
for (i = 0; i < bgBirds.length; i++) {
var b = bgBirds[i];
var w = Math.sin(b.ph) * b.sz;
ctx.strokeStyle = th.bg;
ctx.lineWidth = 2.2;
ctx.beginPath();
ctx.moveTo(b.x - b.sz, b.y);
ctx.quadraticCurveTo(b.x - b.sz * 0.5, b.y - w, b.x, b.y);
ctx.quadraticCurveTo(b.x + b.sz * 0.5, b.y - w, b.x + b.sz, b.y);
ctx.stroke();
}
ctx.restore();
}
function drawPipe(p) {
var gh = groundH();
var topH = p.c - p.g / 2;
var botY = p.c + p.g / 2;
var botH = VH - gh - botY;
if (botH < 0) botH = 0;
if (topH < 0) topH = 0;
var g = ctx.createLinearGradient(p.x, 0, p.x + PIPE_W, 0);
var th = themeNow();
g.addColorStop(0, th.pipe[0]);
g.addColorStop(0.28, th.pipe[1]);
g.addColorStop(0.55, th.pipe[2]);
g.addColorStop(1, th.pipe[3]);
ctx.fillStyle = g;
ctx.fillRect(p.x, 0, PIPE_W, topH);
ctx.fillRect(p.x, botY, PIPE_W, botH);
ctx.fillStyle = 'rgba(0,0,0,.18)';
ctx.fillRect(p.x + PIPE_W - 10, 0, 10, topH);
ctx.fillRect(p.x + PIPE_W - 10, botY, 10, botH);
ctx.fillStyle = 'rgba(255,255,255,.22)';
ctx.fillRect(p.x + 9, 0, 6, topH);
ctx.fillRect(p.x + 9, botY, 6, botH);
drawCap(p.x - CAP_OV, topH - CAP_H, g);
drawCap(p.x - CAP_OV, botY, g);
ctx.strokeStyle = th.edge;
ctx.lineWidth = 2;
ctx.strokeRect(p.x + 1, 0, PIPE_W - 2, topH);
ctx.strokeRect(p.x + 1, botY, PIPE_W - 2, botH);
}
function drawCap(x, y, bodyGrad) {
ctx.fillStyle = bodyGrad;
ctx.fillRect(x, y, PIPE_W + CAP_OV * 2, CAP_H);
ctx.fillStyle = 'rgba(255,255,255,.2)';
ctx.fillRect(x + 2, y + 3, PIPE_W + CAP_OV * 2 - 4, 4);
ctx.strokeStyle = themeNow().edge;
ctx.lineWidth = 2;
ctx.strokeRect(x + 1, y + 1, PIPE_W + CAP_OV * 2 - 2, CAP_H - 2);
}
function drawGround() {
var th = themeNow();
var sc = SCENE[themeIdx()];
var night = sc.rise ? 1 : 0;
var gh = groundH();
var base = VH - gh;
var x, i;

// --- strip rumput di tepi jalan ---
var grassH = 10;
ctx.fillStyle = th.gnd[1];
ctx.fillRect(0, base, VW, grassH);
ctx.fillStyle = th.gt;
ctx.fillRect(0, base, VW, grassH - 4);
ctx.fillStyle = th.ge;
ctx.fillRect(0, base, VW, 2);

// --- trotoar / curb beton ---
var curbY = base + grassH;
var curbH = 9;
ctx.fillStyle = night ? '#39414f' : '#c9cfda';
ctx.fillRect(0, curbY, VW, curbH);
ctx.fillStyle = night ? '#1f252e' : '#96a0ad';
ctx.fillRect(0, curbY + curbH - 2, VW, 2);
ctx.strokeStyle = night ? 'rgba(90,100,120,.5)' : 'rgba(120,128,140,.55)';
ctx.lineWidth = 1;
var cs = ((dirtX % 26) + 26) % 26;
for (x = -cs; x < VW + 26; x += 26) {
ctx.beginPath();
ctx.moveTo(x, curbY);
ctx.lineTo(x, curbY + curbH);
ctx.stroke();
}

// --- aspal jalan raya modern ---
var roadY = curbY + curbH;
var roadH = VH - roadY;
var rg = ctx.createLinearGradient(0, roadY, 0, VH);
rg.addColorStop(0, night ? '#20262e' : '#3d434c');
rg.addColorStop(0.5, night ? '#171b21' : '#2c3138');
rg.addColorStop(1, night ? '#0c0f13' : '#191d22');
ctx.fillStyle = rg;
ctx.fillRect(0, roadY, VW, roadH);

// tekstur kerikil aspal
ctx.fillStyle = 'rgba(255,255,255,.05)';
var sp = ((dirtX % 15) + 15) % 15;
for (x = -sp; x < VW + 15; x += 15) {
ctx.fillRect(x + 3, roadY + 6, 2, 2);
ctx.fillRect(x + 9, roadY + roadH * 0.4, 2, 2);
ctx.fillRect(x + 6, roadY + roadH * 0.72, 2, 2);
}
ctx.fillStyle = 'rgba(0,0,0,.28)';
for (x = -sp; x < VW + 15; x += 15) {
ctx.fillRect(x + 11, roadY + roadH * 0.6, 2, 2);
}

// garis tepi putih solid
ctx.fillStyle = night ? 'rgba(180,220,255,.5)' : 'rgba(240,244,250,.8)';
ctx.fillRect(0, roadY + 3, VW, 2);

// garis tengah putus-putus menyala (scroll)
var laneY = roadY + roadH * 0.54;
var dashW = 26, gapW = 20, step = dashW + gapW;
var off = ((dirtX % step) + step) % step;
ctx.save();
ctx.fillStyle = night ? '#3ddc97' : '#ffd35c';
ctx.shadowColor = ctx.fillStyle;
ctx.shadowBlur = night ? 9 : 4;
for (x = -off; x < VW + step; x += step) {
ctx.fillRect(x, laneY - 2.5, dashW, 5);
}
ctx.restore();

// garis bawah solid
ctx.fillStyle = night ? 'rgba(180,220,255,.38)' : 'rgba(240,244,250,.5)';
ctx.fillRect(0, VH - 5, VW, 3);

// --- rumput & bunga di tepi atas ---
ctx.save();
ctx.lineCap = 'round';
for (i = 0; i < grass.length; i++) {
var tuft = grass[i];
var gx = tuft.x - scrollX * 1.4;
gx = ((gx % VW) + VW) % VW;
var sway = Math.sin(t * 2.4 + tuft.x * 0.09) * 2.4;
ctx.strokeStyle = tuft.f ? th.tuftB : th.tuftA;
ctx.lineWidth = 1.8;
ctx.beginPath();
ctx.moveTo(gx, base + 2);
ctx.quadraticCurveTo(gx + sway * 0.5, base - tuft.h * 0.6, gx + sway, base - tuft.h);
ctx.stroke();
if (tuft.f) {
ctx.fillStyle = tuft.k > 0.55 ? th.orb : th.ge;
ctx.beginPath();
ctx.arc(gx + sway, base - tuft.h - 1, 2, 0, 6.283);
ctx.fill();
}
}
ctx.restore();
}
function drawBird() {
ctx.save();
ctx.translate(birdX, bird.y);
ctx.rotate(bird.rot);
ctx.fillStyle = 'rgba(0,0,0,.22)';
ctx.beginPath();
ctx.ellipse(2, BIRD_R + 3, BIRD_R * 0.9, 3.5, 0, 0, 6.283);
ctx.fill();
var birdThemes = {
gold: { body: ['#fff3b0', '#ffd35c', '#f59e0b'], stroke: '#b45309', wing: '#fb923c', shadow: 'rgba(255,211,92,.55)' },
blue: { body: ['#e0f2fe', '#38bdf8', '#0284c7'], stroke: '#0369a1', wing: '#0ea5e9', shadow: 'rgba(56,189,248,.55)' },
red: { body: ['#ffe4e6', '#fb7185', '#e11d48'], stroke: '#9f1239', wing: '#f43f5e', shadow: 'rgba(251,113,133,.55)' },
green: { body: ['#dcfce7', '#4ade80', '#16a34a'], stroke: '#15803d', wing: '#22c55e', shadow: 'rgba(74,222,128,.55)' }
};
var th = birdThemes[birdCol] || birdThemes.gold;
ctx.shadowColor = th.shadow;
ctx.shadowBlur = 10;
var g = ctx.createRadialGradient(-4, -5, 2, 0, 0, BIRD_R + 2);
g.addColorStop(0, th.body[0]);
g.addColorStop(0.6, th.body[1]);
g.addColorStop(1, th.body[2]);
ctx.fillStyle = g;
ctx.beginPath();
ctx.arc(0, 0, BIRD_R, 0, 6.283);
ctx.fill();
ctx.shadowBlur = 0;
ctx.strokeStyle = th.stroke;
ctx.lineWidth = 1.8;
ctx.stroke();
var wing = bird.flap > 0 ? -5 : 2.5;
ctx.fillStyle = th.wing;
ctx.beginPath();
ctx.ellipse(-3, wing, BIRD_R * 0.65, BIRD_R * 0.42, -0.22, 0, 6.283);
ctx.fill();
ctx.strokeStyle = 'rgba(0,0,0,.25)';
ctx.lineWidth = 1;
ctx.stroke();
var blink = bird.blink < 0.12;
ctx.fillStyle = '#fff';
ctx.beginPath();
ctx.arc(BIRD_R * 0.45, -BIRD_R * 0.38, BIRD_R * 0.38, 0, 6.283);
ctx.fill();
if (blink) {
ctx.strokeStyle = '#7c2d12';
ctx.lineWidth = 1.6;
ctx.beginPath();
ctx.moveTo(BIRD_R * 0.1, -BIRD_R * 0.38);
ctx.lineTo(BIRD_R * 0.8, -BIRD_R * 0.38);
ctx.stroke();
} else {
ctx.fillStyle = '#0b1b2b';
ctx.beginPath();
ctx.arc(BIRD_R * 0.55, -BIRD_R * 0.4, BIRD_R * 0.17, 0, 6.283);
ctx.fill();
ctx.fillStyle = '#fff';
ctx.beginPath();
ctx.arc(BIRD_R * 0.62, -BIRD_R * 0.46, BIRD_R * 0.06, 0, 6.283);
ctx.fill();
}
ctx.fillStyle = '#ff6b35';
ctx.beginPath();
ctx.moveTo(BIRD_R * 0.85, -1);
ctx.lineTo(BIRD_R + 9, 1);
ctx.lineTo(BIRD_R * 0.85, 4);
ctx.closePath();
ctx.fill();
ctx.strokeStyle = 'rgba(154,52,18,.8)';
ctx.lineWidth = 1.1;
ctx.stroke();
ctx.restore();
}
function drawEffects() {
var i;
for (i = 0; i < parts.length; i++) {
var q = parts[i];
ctx.save();
ctx.globalAlpha = Math.max(0, q.life / q.max);
ctx.fillStyle = q.c;
ctx.beginPath();
ctx.arc(q.x, q.y, q.r, 0, 6.283);
ctx.fill();
ctx.restore();
}
ctx.save();
ctx.textAlign = 'center';
ctx.font = '900 16px system-ui,Arial';
for (i = 0; i < pops.length; i++) {
var p = pops[i];
ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.85));
ctx.lineWidth = 3.5;
ctx.strokeStyle = 'rgba(3,9,18,.85)';
ctx.strokeText(p.t, p.x, p.y);
ctx.fillStyle = p.c;
ctx.fillText(p.t, p.x, p.y);
}
ctx.restore();
}
function drawScore() {
if (state !== 'play') return;
ctx.save();
ctx.textAlign = 'center';
ctx.font = '900 34px system-ui,Arial';
ctx.lineWidth = 5;
ctx.strokeStyle = 'rgba(6,18,32,.85)';
ctx.strokeText(String(score), VW / 2, 52);
ctx.fillStyle = '#fff';
ctx.fillText(String(score), VW / 2, 52);
ctx.restore();
}
function drawHint() {
if (state !== 'play' && state !== 'pause' && state !== 'dead') return;
ctx.save();
ctx.globalAlpha = 0.55;
ctx.fillStyle = '#0b1b2b';
ctx.fillRect(8, 8, 158, 20);
ctx.globalAlpha = 1;
ctx.font = '800 10px system-ui,Arial';
ctx.fillStyle = '#ffd35c';
ctx.textAlign = 'left';
ctx.fillText('LV ' + levelNow() + '  •  ' + themeNow().n + '  •  ' + Math.round(speedNow()) + 'px/s', 14, 22);
ctx.restore();
}
function render() {
if (!ctx) return;
ctx.setTransform(scale, 0, 0, scale, 0, 0);
var ox = 0, oy = 0;
if (shake > 0) {
ox = (Math.random() - 0.5) * shake * 14;
oy = (Math.random() - 0.5) * shake * 14;
}
ctx.save();
ctx.translate(ox, oy);
drawSky();
drawMountains();
drawHills();
drawTrees();
drawClouds();
drawBgBirds();
var i;
for (i = 0; i < pipes.length; i++) drawPipe(pipes[i]);
drawGround();
drawBushes();
drawRocks();
drawFall();
drawEffects();
drawBird();
ctx.restore();
drawScore();
drawHint();
}
var lastTs = 0;
function loop(ts) {
var now = (ts && typeof ts === 'number') ? ts / 1000 : (Date.now() / 1000);
var dt = lastTs ? now - lastTs : 0.016;
lastTs = now;
if (dt > 0.05) dt = 0.05;
if (dt < 0) dt = 0;
if (!ready) fitCanvas();
if (state !== 'pause') update(dt);
render();
requestAnimationFrame(loop);
}
function fitLayout() {
var app = document.getElementById('app');
if (!app) return;
var vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 0;
var root = document.documentElement;
var isC1 = vh < 640;
var isC2 = vh < 500;
if (root) {
root.classList.toggle('c1', isC1);
root.classList.toggle('c2', isC2);
}
app.classList.toggle('c1', isC1);
app.classList.toggle('c2', isC2);
fitCanvas();
}
refreshSndChip();
seedScenery();
resetWorld();
syncStats();
bird.y = VH * 0.44;
fitLayout();
render();
requestAnimationFrame(loop);
window.addEventListener('resize', function () { fitLayout(); });
window.addEventListener('orientationchange', function () { setTimeout(fitLayout, 250); });
window.addEventListener('load', function () { fitLayout(); });
setTimeout(fitLayout, 80);
setTimeout(fitLayout, 200);
setTimeout(fitLayout, 500);
setTimeout(fitLayout, 1200);
if (window.ResizeObserver && stage) {
try { new ResizeObserver(function () { fitCanvas(); }).observe(stage); } catch (e) {}
}
})();
</script>
</body>
</html>`;
}

async function handler(m, extra = {}) {
  const sock = extra.sock || extra.conn || extra.socket || (m && m.sock) || global.conn || global.sock;
  const chatJid = m.chat || (m.key && m.key.remoteJid);
  if (!chatJid) return;

  const playerName = (m && m.pushName) || "Player";
  const html = generateFlappyBirdHTML(playerName);

  const submessageText =
    `🐦 *FLAPPY BIRD — CYBER ARCADE*
` +
    `━━━━━━━━━━━━━━━━━━━━━━━

` +
    `👤 *Pemain:* ${playerName}
` +
    `🎮 *Engine:* kanvas virtual 400px • fisika berbasis detik (stabil di semua ukuran layar)
` +
    `🏁 *Tujuan:* lewati tiang pipa sebanyak mungkin

` +
    `🕹️ *Kontrol:*
` +
    `• Ketuk area game → terbang
` +
    `• Tombol 🚀 TERBANG / ⏸ JEDA / 🔊 suara
` +
    `• Keyboard: SPASI / ↑ terbang • P jeda • R ulang • M menu

` +
    `🏅 *Medali:* 🥉 5 • 🥈 12 • 🥇 25 • 💠 40
` +
    `📈 *Level:* tiap 5 tiang kecepatan naik, celah menyempit
` +
    `🌈 *Suasana:* ganti tiap 10 poin! 10 tema (Siang → Senja → Malam → Neon → Aurora → Lava → Samudra → Luar Angkasa → Permen)
` +
    `🌳 *Scenery:* gunung, pohon bergoyang, batu & semak, daun berguguran — semua ikut tema
` +
    `🛣️ *Ground:* jalan raya aspal modern + trotoar & marka jalur yang bergerak
` +
    `📱 *Field:* kanvas Portrait panjang (lapangan lebih luas)
` +
    `💾 *Rekor:* tersimpan otomatis di perangkatmu

` +
    `━━━━━━━━━━━━━━━━━━━━━━━
` +
    `⚡ Powered by MZKYZAK BOT`;

  if (m.react) await m.react("🐦").catch(() => { });

  try {
    const rich = new AIRich(sock);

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

    if (m.react) await m.react("✅").catch(() => { });
  } catch (err) {
    console.warn("[FLAPPYBIRD AIRich Fallback]", err && err.message ? err.message : err);
    try {
      await m.reply(
        submessageText +
        `\n\n⚠️ *Gagal memuat game HTML interaktif.*\n> ` +
        te(m.prefix, m.command, m.pushName)
      );
    } catch (e) { }
    if (m.react) await m.react("❌").catch(() => { });
  }
}

handler.help = ["flappybird"];
handler.tags = ["game"];
handler.command = ["flappybird", "flappy", "bird", "fly", "pipes"];
handler.limit = true;

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ["flappybird", "flappy", "bird", "fly", "pipes"],
  alias: ["flappy", "bird", "fly", "pipes"],
  run: (ctx) => handler(ctx && (ctx.m || ctx.msg) ? (ctx.m || ctx.msg) : ctx, ctx || {}),
};
