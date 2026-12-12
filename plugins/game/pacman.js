/**
 * pacman.js — MZKYZAK PAC-MAN ARCADE PRO
 *
 * Terinspirasi dari game open-source HTML5 Pac-Man (daleharvey/pacman, MIT)
 * Dibangun dengan HTML5 Canvas 60 FPS, Web Audio Chiptune Synthesizer, & Musik MP3.
 *
 * Fitur:
 * - 🟡 Pac-Man dengan animasi mulut chomp & input belok responsif (queued turns)
 * - 👻 4 Hantu (Blinky, Pinky, Inky, Clyde) dengan AI kejar, ambush, flank & scatter (anti-macet)
 * - 🗺️ Setiap Level memiliki Map Labirin & Tema Warna Berbeda (4 Map unik + siklik)
 * - 🍒 Bonus Buah (Cherry) di tengah labirin & Warp Tunnel kiri-kanan
 * - 🏆 Score, Best Score (localStorage), Level Progression, & Nyawa (Lives)
 * - 🎵 Musik latar MP3 ringan via link streaming + Web Audio Chiptune SFX
 * - 📱 Kontrol D-Pad (▲ ◀ ▶ ▼) & Swipe untuk HP + Keyboard (WASD / Panah) untuk PC
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const PACMAN_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>PAC-MAN — By: mzkyzak</title>
<style>
:root{
  --bg:#060a14;--panel:#0e172a;--line:#253a5e;--yellow:#facc15;--cyan:#38bdf8;--pink:#fb7185;--mint:#34d399;--text:#f8fafc;--muted:#94a3b8
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
html,body{min-height:100%;background:radial-gradient(ellipse at 50% 0%,#162447 0%,#060a14 70%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;user-select:none;-webkit-user-select:none}
body{display:flex;justify-content:center;padding:10px 8px 16px}
.app{width:min(100%,440px)}
.card{background:linear-gradient(180deg,#121d35 0%,#0a1120 100%);border:1px solid #263c61;border-radius:20px;padding:12px;box-shadow:0 20px 55px rgba(0,0,0,.7)}
header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:9px}
.logo{width:38px;height:38px;border-radius:11px;background:linear-gradient(145deg,#fde047,#eab308);display:grid;place-items:center;font-size:20px;box-shadow:0 4px 16px rgba(250,204,21,.35)}
.brand h1{font-size:19px;font-weight:900;letter-spacing:2px;color:var(--yellow);line-height:1.1}
.brand small{display:block;font-size:9px;letter-spacing:1.2px;color:var(--muted)}
.pill{border:1px solid #314970;background:#101c33;color:#bae6fd;border-radius:999px;padding:5px 10px;font-size:9.5px;font-weight:800;letter-spacing:.6px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:9px}
.stat{background:#091122;border:1px solid #223556;border-radius:11px;padding:6px 4px;text-align:center}
.stat span{display:block;font-size:8.5px;font-weight:800;letter-spacing:1px;color:var(--muted)}
.stat b{display:block;font-size:16px;font-weight:900;margin-top:2px;font-variant-numeric:tabular-nums}
.stat:nth-child(1) b{color:var(--cyan)}
.stat:nth-child(2) b{color:var(--yellow)}
.stat:nth-child(3) b{color:var(--mint)}
.stat:nth-child(4) b{color:var(--pink)}
.toolbar{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.tbtn{border:1px solid #2b4066;background:#12203a;color:#e2e8f0;border-radius:9px;padding:6px 4px;font-size:10.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px}
.tbtn:active{transform:scale(.96)}
.tbtn.on{border-color:#38bdf8;background:rgba(56,189,248,.16);color:#7dd3fc}
.game-wrap{position:relative;border-radius:14px;overflow:hidden;border:3px solid #070d1b;background:#030712;box-shadow:inset 0 0 0 1px #2e4a78,0 10px 25px rgba(0,0,0,.6);touch-action:none}
canvas{display:block;width:100%;height:auto;aspect-ratio:19/21;max-height:min(55vh,460px);object-fit:contain}
.map-tag{position:absolute;top:6px;left:50%;transform:translateX(-50%);background:rgba(3,7,18,.82);border:1px solid rgba(56,189,248,.35);color:#bae6fd;font-size:9px;font-weight:800;padding:2px 9px;border-radius:999px;pointer-events:none;letter-spacing:.8px;z-index:5}
.overlay{position:absolute;inset:0;background:rgba(4,8,18,.86);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;z-index:10}
.overlay.hidden{display:none}
.modal{max-width:290px}
.modal h2{font-size:24px;font-weight:900;letter-spacing:1.5px;color:var(--yellow);margin-bottom:6px}
.modal p{font-size:12px;color:#cbd5e1;line-height:1.5;margin-bottom:14px}
.primary{border:0;border-radius:11px;padding:11px 22px;background:linear-gradient(135deg,#fde047,#eab308);color:#0f172a;font-weight:900;font-size:13px;letter-spacing:.8px;cursor:pointer;box-shadow:0 6px 20px rgba(250,204,21,.35)}
.primary:active{transform:scale(.96)}
.dpad{display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(2,46px);gap:6px;justify-content:center;margin:12px auto 4px}
.dpad button{border:1px solid #334b73;border-radius:12px;background:linear-gradient(180deg,#203254,#121f38);color:#f8fafc;font-size:17px;font-weight:900;box-shadow:0 4px 0 #081020;cursor:pointer}
.dpad button:active{transform:translateY(3px);box-shadow:0 1px 0 #081020;background:#2b436e}
.up{grid-column:2;grid-row:1}.left{grid-column:1;grid-row:2}.down{grid-column:2;grid-row:2}.right{grid-column:3;grid-row:2}
.help{margin-top:8px;text-align:center;font-size:10px;color:#7e93b3;line-height:1.45}
.help strong{color:#cbd5e1}
</style>
</head>
<body>
<main class="app">
<div class="card">
  <header>
    <div class="brand">
      <div class="logo">👻</div>
      <div><h1>PAC-MAN</h1><small>BY: MZKYZAK · MULTI-MAP</small></div>
    </div>
    <div class="pill">HTML5 • AUDIO</div>
  </header>
  <div class="stats">
    <div class="stat"><span>🏆 SCORE</span><b id="score">0</b></div>
    <div class="stat"><span>🥇 BEST</span><b id="best">0</b></div>
    <div class="stat"><span>⭐ LEVEL</span><b id="level">1</b></div>
    <div class="stat"><span>❤️ LIVES</span><b id="lives">3</b></div>
  </div>
  <div class="toolbar">
    <button class="tbtn" id="pauseBtn">⏸ JEDA</button>
    <button class="tbtn" id="musicBtn">🎵 MUSIK</button>
    <button class="tbtn on" id="sfxBtn">🔊 SFX</button>
  </div>
  <div class="game-wrap" id="gameWrap">
    <div class="map-tag" id="mapTag">LV 1 · CLASSIC NEON</div>
    <canvas id="game" width="380" height="420"></canvas>
    <div class="overlay" id="overlay">
      <div class="modal">
        <h2 id="ovTitle">READY!</h2>
        <p id="ovText">Makan semua titik di labirin, hindari 4 hantu cerdas, dan taklukkan peta baru di setiap level!</p>
        <button class="primary" id="startBtn">MULAI MAIN</button>
      </div>
    </div>
  </div>
  <div class="dpad" aria-label="Kontrol Arah">
    <button class="up" data-dir="0,-1">▲</button>
    <button class="left" data-dir="-1,0">◀</button>
    <button class="down" data-dir="0,1">▼</button>
    <button class="right" data-dir="1,0">▶</button>
  </div>
  <p class="help"><strong>PC:</strong> Panah / WASD / Space · <strong>HP:</strong> D-Pad atau Swipe layar</p>
</div>
</main>
<audio id="bgm" loop preload="none" crossorigin="anonymous" src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"></audio>
<script>
(()=>{
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const T=20,COLS=19,ROWS=21;
const $=id=>document.getElementById(id),bgm=$('bgm');

// 4 Map Unik (19x21): 1=wall, 0=empty, 2=dot, 3=power pellet, 4=ghost door
const MAPS=[
  {
    name:'CLASSIC NEON',fill:'#1d4ed8',stroke:'#38bdf8',
    grid:[
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
      [1,3,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,3,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,2,1],
      [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
      [1,1,1,1,2,1,1,1,0,1,0,1,1,1,2,1,1,1,1],
      [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
      [1,1,1,1,2,1,0,1,1,4,1,1,0,1,2,1,1,1,1],
      [0,0,0,0,2,0,0,1,0,0,0,1,0,0,2,0,0,0,0],
      [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
      [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
      [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
      [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
      [1,3,2,1,2,2,2,2,2,0,2,2,2,2,2,1,2,3,1],
      [1,1,2,1,2,1,2,1,1,1,1,1,2,1,2,1,2,1,1],
      [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
      [1,2,1,1,1,1,1,1,2,1,2,1,1,1,1,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  },
  {
    name:'EMERALD CROSS',fill:'#047857',stroke:'#34d399',
    grid:[
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,1],
      [1,2,1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,2,1],
      [1,2,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1,2,1],
      [1,2,1,2,1,1,2,1,2,1,2,1,2,1,1,2,1,2,1],
      [1,2,2,2,2,2,2,1,2,2,2,1,2,2,2,2,2,2,1],
      [1,1,1,2,1,1,0,1,0,1,0,1,0,1,1,2,1,1,1],
      [0,0,0,2,1,0,0,0,0,0,0,0,0,0,1,2,0,0,0],
      [1,1,1,2,1,0,1,1,4,4,4,1,1,0,1,2,1,1,1],
      [0,0,0,2,0,0,1,0,0,0,0,0,1,0,0,2,0,0,0],
      [1,1,1,2,1,0,1,1,1,1,1,1,1,0,1,2,1,1,1],
      [0,0,0,2,1,0,0,0,0,0,0,0,0,0,1,2,0,0,0],
      [1,1,1,2,1,1,0,1,1,1,1,1,0,1,1,2,1,1,1],
      [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,0,2,2,2,2,2,2,2,2,1],
      [1,2,1,2,1,1,2,1,1,1,1,1,2,1,1,2,1,2,1],
      [1,2,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1,2,1],
      [1,2,1,1,1,2,1,1,2,1,2,1,1,2,1,1,1,2,1],
      [1,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  },
  {
    name:'CYBER FORTRESS',fill:'#6d28d9',stroke:'#c084fc',
    grid:[
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,2,2,1,2,2,2,2,2,2,2,2,2,1,2,2,2,1],
      [1,2,1,3,1,2,1,1,2,1,2,1,1,2,1,3,1,2,1],
      [1,2,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1,2,1],
      [1,2,1,1,1,2,1,1,2,1,2,1,1,2,1,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,2,1,1,1,0,1,1,1,0,1,1,1,2,1,1,1],
      [0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0],
      [1,1,1,2,1,0,1,1,1,4,1,1,1,0,1,2,1,1,1],
      [0,0,0,2,0,0,1,0,0,0,0,0,1,0,0,2,0,0,0],
      [1,1,1,2,1,0,1,1,1,1,1,1,1,0,1,2,1,1,1],
      [0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0],
      [1,1,1,2,1,0,1,1,1,1,1,1,1,0,1,2,1,1,1],
      [1,2,2,2,1,2,2,2,2,1,2,2,2,2,1,2,2,2,1],
      [1,2,1,1,1,2,1,1,2,1,2,1,1,2,1,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,0,2,2,2,2,2,2,2,2,1],
      [1,1,1,2,1,2,1,1,1,1,1,1,1,2,1,2,1,1,1],
      [1,3,2,2,1,2,2,2,2,1,2,2,2,2,1,2,2,3,1],
      [1,2,1,1,1,1,1,1,2,1,2,1,1,1,1,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  },
  {
    name:'CRIMSON MAZE',fill:'#be123c',stroke:'#fb7185',
    grid:[
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,3,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,3,1],
      [1,2,1,1,1,2,1,2,1,1,1,2,1,2,1,1,1,2,1],
      [1,2,2,2,1,2,2,2,2,1,2,2,2,2,1,2,2,2,1],
      [1,1,1,2,1,1,1,1,2,1,2,1,1,1,1,2,1,1,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,2,1,0,1,1,0,1,1,0,1,2,1,1,2,1],
      [0,0,0,1,2,0,0,0,0,0,0,0,0,0,2,1,0,0,0],
      [1,1,1,1,2,1,0,1,1,4,1,1,0,1,2,1,1,1,1],
      [0,0,0,0,2,0,0,1,0,0,0,1,0,0,2,0,0,0,0],
      [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
      [0,0,0,1,2,0,0,0,0,0,0,0,0,0,2,1,0,0,0],
      [1,2,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
      [1,2,1,1,1,1,2,1,2,1,2,1,2,1,1,1,1,2,1],
      [1,2,2,2,2,2,2,1,2,0,2,1,2,2,2,2,2,2,1],
      [1,1,2,1,1,1,2,1,1,1,1,1,2,1,1,1,2,1,1],
      [1,3,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,3,1],
      [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  }
];

let map=[],curTheme=MAPS[0],score=0,best=0,level=1,lives=3,dotsLeft=0,frightTimer=0,ghostCombo=0;
let running=false,paused=false,sfxOn=true,musicOn=false,waka=false,raf=0,last=0,fruit=null,fruitTimer=0;
try{best=parseInt(localStorage.getItem('mzky_pacman_best')||'0',10)||0}catch(e){}

const pac={x:9,y:15,dx:0,dy:0,nx:0,ny:0,mouth:0,speed:6.2};
let ghosts=[];

function initGhosts(){
  ghosts=[
    {name:'Blinky',x:9,y:7,dx:1,dy:0,c:'#ef4444',homeX:9,homeY:9,delay:0,lcx:-1,lcy:-1},
    {name:'Pinky',x:9,y:9,dx:0,dy:-1,c:'#f472b6',homeX:9,homeY:9,delay:0.8,lcx:-1,lcy:-1},
    {name:'Inky',x:8,y:9,dx:1,dy:0,c:'#22d3ee',homeX:8,homeY:9,delay:1.8,lcx:-1,lcy:-1},
    {name:'Clyde',x:10,y:9,dx:-1,dy:0,c:'#fb923c',homeX:10,homeY:9,delay:2.8,lcx:-1,lcy:-1}
  ];
}

function ac(){
  const a=ac.ctx||(ac.ctx=new(window.AudioContext||window.webkitAudioContext)());
  if(a.state==='suspended')a.resume();
  return a;
}
function tone(f,dur,type='square',vol=.03,delay=0){
  if(!sfxOn)return;
  try{
    const a=ac(),t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur);
  }catch(e){}
}
function playIntro(){[523,659,784,659,523,659,784,1046].forEach((n,i)=>tone(n,.08,'triangle',.04,i*.085))}
function playWaka(){waka=!waka;tone(waka?440:330,.045,'triangle',.025)}
function playDeath(){[493,440,392,349,330,261].forEach((n,i)=>tone(n,.09,'sawtooth',.035,i*.08))}
function playWin(){[523,659,784,1046,1318].forEach((n,i)=>tone(n,.11,'triangle',.05,i*.09))}

function loadLevelMap(){
  curTheme=MAPS[(level-1)%MAPS.length];
  map=curTheme.grid.map(r=>[...r]);
  dotsLeft=0;
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(map[y][x]===2||map[y][x]===3)dotsLeft++;
  $('mapTag').textContent='LV '+level+' · '+curTheme.name;
}

function resetPositions(){
  pac.x=9;pac.y=15;pac.dx=0;pac.dy=0;pac.nx=0;pac.ny=0;
  frightTimer=0;ghostCombo=0;
  initGhosts();
}

function isWall(gx,gy,isGhost=false){
  if(gy<0||gy>=ROWS)return true;
  if(gx<0||gx>=COLS)return false;
  const v=map[gy][gx];
  if(v===1)return true;
  if(v===4&&!isGhost)return true;
  return false;
}

function canTurn(ent,dx,dy){
  const cx=Math.round(ent.x),cy=Math.round(ent.y);
  if(Math.abs(ent.x-cx)>0.24||Math.abs(ent.y-cy)>0.24)return false;
  return !isWall(cx+dx,cy+dy,false);
}

function updatePac(dt){
  if(pac.nx!==0||pac.ny!==0){
    if(canTurn(pac,pac.nx,pac.ny)){
      pac.x=Math.round(pac.x);pac.y=Math.round(pac.y);
      pac.dx=pac.nx;pac.dy=pac.ny;pac.nx=0;pac.ny=0;
    }
  }
  const sp=pac.speed*dt;
  const nx=pac.x+pac.dx*sp,ny=pac.y+pac.dy*sp;
  const aheadX=Math.round(nx+(pac.dx>0?.42:pac.dx<0?-.42:0));
  const aheadY=Math.round(ny+(pac.dy>0?.42:pac.dy<0?-.42:0));

  if(!isWall(aheadX,aheadY,false)){
    pac.x=nx;pac.y=ny;
    if(pac.x<-0.6)pac.x=COLS-0.5;
    if(pac.x>COLS-0.4)pac.x=-0.5;
    if(pac.dx||pac.dy)pac.mouth+=dt*14;
  }else{
    pac.x=Math.round(pac.x);pac.y=Math.round(pac.y);
  }

  const gx=Math.round(pac.x),gy=Math.round(pac.y);
  if(gx>=0&&gx<COLS&&gy>=0&&gy<ROWS){
    if(map[gy][gx]===2){
      map[gy][gx]=0;score+=10;dotsLeft--;playWaka();updateUI();
      if(dotsLeft===105||dotsLeft===45){fruit={x:9,y:11};fruitTimer=10}
    }else if(map[gy][gx]===3){
      map[gy][gx]=0;score+=50;dotsLeft--;frightTimer=Math.max(3.5,7.5-(level-1)*.5);ghostCombo=0;
      tone(660,.16,'square',.04);updateUI();
    }
  }
  if(fruit&&Math.hypot(pac.x-fruit.x,pac.y-fruit.y)<0.6){
    score+=200;fruit=null;tone(980,.15,'triangle',.05);updateUI();
  }
  if(dotsLeft<=0){
    level++;score+=500;playWin();loadLevelMap();resetPositions();fruit=null;updateUI();
  }
}

function getGhostTarget(g){
  if(g.y>=8&&g.y<=10&&g.x>=7&&g.x<=11)return {x:9,y:7}; // Exit ghost house first
  if(g.name==='Blinky')return {x:pac.x,y:pac.y};
  if(g.name==='Pinky')return {x:pac.x+pac.dx*4,y:pac.y+pac.dy*4};
  if(g.name==='Inky')return {x:pac.x+pac.dx*2,y:pac.y+pac.dy*2};
  const d=Math.hypot(g.x-pac.x,g.y-pac.y);
  return d>6?{x:pac.x,y:pac.y}:{x:1,y:19}; // Clyde scatter
}

function updateGhosts(dt){
  const baseSp=(4.1+Math.min(2.6,(level-1)*.38))*(frightTimer>0?.65:1);
  for(const g of ghosts){
    if(g.delay>0){g.delay-=dt;continue}

    const cx=Math.round(g.x),cy=Math.round(g.y);
    const nearCenter=Math.abs(g.x-cx)<0.16&&Math.abs(g.y-cy)<0.16;
    const isNewTile=(cx!==g.lcx||cy!==g.lcy);
    const blocked=isWall(cx+g.dx,cy+g.dy,true)&&nearCenter;

    if(nearCenter&&(isNewTile||blocked)){
      g.lcx=cx;g.lcy=cy;
      g.x=cx;g.y=cy;
      let dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>!(dx===-g.dx&&dy===-g.dy)&&!isWall(cx+dx,cy+dy,true));
      if(!dirs.length){
        dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>!isWall(cx+dx,cy+dy,true));
      }
      if(dirs.length){
        let pick=dirs[0];
        if(frightTimer>0){
          pick=dirs[Math.floor(Math.random()*dirs.length)];
        }else{
          const tgt=getGhostTarget(g);
          dirs.sort((a,b)=>Math.hypot(cx+a[0]-tgt.x,cy+a[1]-tgt.y)-Math.hypot(cx+b[0]-tgt.x,cy+b[1]-tgt.y));
          pick=(Math.random()<0.85||dirs.length===1)?dirs[0]:dirs[Math.floor(Math.random()*dirs.length)];
        }
        g.dx=pick[0];g.dy=pick[1];
      }
    }

    const nx=g.x+g.dx*baseSp*dt,ny=g.y+g.dy*baseSp*dt;
    const aheadX=Math.round(nx+(g.dx>0?.45:g.dx<0?-.45:0));
    const aheadY=Math.round(ny+(g.dy>0?.45:g.dy<0?-.45:0));
    if(!isWall(aheadX,aheadY,true)){
      g.x=nx;g.y=ny;
    }else{
      g.x=cx;g.y=cy;g.lcx=-99; // Force re-pick
    }

    if(g.x<-0.6)g.x=COLS-0.5;
    if(g.x>COLS-0.4)g.x=-0.5;

    if(Math.hypot(g.x-pac.x,g.y-pac.y)<0.64){
      if(frightTimer>0){
        ghostCombo++;score+=200*Math.pow(2,ghostCombo-1);
        tone(780+ghostCombo*120,.14,'triangle',.05);
        g.x=g.homeX;g.y=g.homeY;g.dx=0;g.dy=-1;g.lcx=-1;g.lcy=-1;g.delay=1.5;updateUI();
      }else{
        lives--;playDeath();updateUI();
        if(lives<=0){endGame();return}
        resetPositions();return;
      }
    }
  }
}

function draw(){
  ctx.fillStyle='#030712';ctx.fillRect(0,0,COLS*T,ROWS*T);
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
    const v=map[y][x],px=x*T,py=y*T;
    if(v===1){
      ctx.fillStyle=curTheme.fill;ctx.fillRect(px+2,py+2,T-4,T-4);
      ctx.strokeStyle=curTheme.stroke;ctx.lineWidth=1.2;ctx.strokeRect(px+2.5,py+2.5,T-5,T-5);
    }else if(v===4){
      ctx.fillStyle='#f472b6';ctx.fillRect(px,py+T/2-2,T,4);
    }else if(v===2){
      ctx.fillStyle='#fde68a';ctx.beginPath();ctx.arc(px+T/2,py+T/2,2.4,0,7);ctx.fill();
    }else if(v===3){
      const pulse=4.5+Math.sin(performance.now()/140)*1.4;
      ctx.fillStyle='#fef08a';ctx.beginPath();ctx.arc(px+T/2,py+T/2,pulse,0,7);ctx.fill();
    }
  }
  if(fruit){
    ctx.font='15px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('🍒',fruit.x*T+T/2,fruit.y*T+T/2+1);
  }
  const px=pac.x*T+T/2,py=pac.y*T+T/2;
  const ang=pac.dx===1?0:pac.dx===-1?Math.PI:pac.dy===1?Math.PI/2:pac.dy===-1?-Math.PI/2:0;
  const mouth=0.12+Math.abs(Math.sin(pac.mouth))*0.35;
  ctx.save();ctx.translate(px,py);ctx.rotate(ang);
  ctx.fillStyle='#facc15';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,8.5,mouth,Math.PI*2-mouth);ctx.closePath();ctx.fill();
  ctx.restore();

  for(const g of ghosts){
    const gx=g.x*T+T/2,gy=g.y*T+T/2;
    const scared=frightTimer>0;
    const flash=scared&&frightTimer<2&&Math.floor(frightTimer*8)%2===0;
    ctx.fillStyle=scared?(flash?'#f8fafc':'#2563eb'):g.c;
    ctx.beginPath();ctx.arc(gx,gy-1,8,Math.PI,0);ctx.lineTo(gx+8,gy+8);
    ctx.lineTo(gx+4,gy+5);ctx.lineTo(gx,gy+8);ctx.lineTo(gx-4,gy+5);ctx.lineTo(gx-8,gy+8);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(gx-3,gy-2,2.4,0,7);ctx.arc(gx+3,gy-2,2.4,0,7);ctx.fill();
    ctx.fillStyle=scared?'#ef4444':'#0f172a';ctx.beginPath();ctx.arc(gx-3+g.dx,gy-2+g.dy,1.2,0,7);ctx.arc(gx+3+g.dx,gy-2+g.dy,1.2,0,7);ctx.fill();
  }
}

function updateUI(){
  $('score').textContent=score;
  if(score>best){best=score;try{localStorage.setItem('mzky_pacman_best',String(best))}catch(e){}}
  $('best').textContent=best;
  $('level').textContent=level;
  $('lives').textContent=lives;
}

function loop(t){
  if(!running)return;
  const dt=Math.min(.04,(t-last)/1000||0);last=t;
  if(!paused){
    if(frightTimer>0)frightTimer=Math.max(0,frightTimer-dt);
    if(fruitTimer>0){fruitTimer-=dt;if(fruitTimer<=0)fruit=null}
    updatePac(dt);updateGhosts(dt);
  }
  draw();raf=requestAnimationFrame(loop);
}

function start(){
  score=0;level=1;lives=3;fruit=null;paused=false;
  $('pauseBtn').textContent='⏸ JEDA';
  loadLevelMap();resetPositions();updateUI();
  $('overlay').classList.add('hidden');
  running=true;last=performance.now();
  playIntro();
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}

function endGame(){
  running=false;
  $('ovTitle').textContent='GAME OVER';
  $('ovText').textContent='Skor akhir: '+score+' · Best: '+best+' (Level '+level+')';
  $('startBtn').textContent='MAIN LAGI';
  $('overlay').classList.remove('hidden');
}

function setDir(dx,dy){pac.nx=dx;pac.ny=dy}

$('startBtn').addEventListener('click',start);
$('pauseBtn').addEventListener('click',()=>{
  if(!running)return;
  paused=!paused;
  $('pauseBtn').textContent=paused?'▶ LANJUT':'⏸ JEDA';
});
$('musicBtn').addEventListener('click',()=>{
  musicOn=!musicOn;
  $('musicBtn').classList.toggle('on',musicOn);
  $('musicBtn').textContent=musicOn?'🎵 ON':'🎵 MUSIK';
  if(musicOn){bgm.volume=0.3;bgm.play().catch(()=>{})}else bgm.pause();
});
$('sfxBtn').addEventListener('click',()=>{
  sfxOn=!sfxOn;
  $('sfxBtn').classList.toggle('on',sfxOn);
  $('sfxBtn').textContent=sfxOn?'🔊 SFX':'🔇 SFX';
  if(sfxOn)tone(600,.07,'triangle',.04);
});

document.querySelectorAll('[data-dir]').forEach(b=>{
  const [dx,dy]=b.dataset.dir.split(',').map(Number);
  b.addEventListener('pointerdown',e=>{e.preventDefault();setDir(dx,dy)});
});

const keys={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]};
window.addEventListener('keydown',e=>{
  if(keys[e.key]){e.preventDefault();setDir(...keys[e.key])}
  else if(e.key===' '){e.preventDefault();if(!running)start();else{$('pauseBtn').click()}}
});

let sx=0,sy=0;
$('gameWrap').addEventListener('touchstart',e=>{if(e.touches[0]){sx=e.touches[0].clientX;sy=e.touches[0].clientY}},{passive:true});
$('gameWrap').addEventListener('touchend',e=>{
  if(!running||!e.changedTouches[0])return;
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)<18&&Math.abs(dy)<18)return;
  if(Math.abs(dx)>Math.abs(dy))setDir(dx>0?1:-1,0);else setDir(0,dy>0?1:-1);
},{passive:true});

loadLevelMap();resetPositions();updateUI();draw();
})();
</script>
</body>
</html>`;

export const config = {
  name: "pacman",
  alias: ["pac", "gamepacman", "pacmangame"],
  category: "game",
  description: "👻 Pac-Man Arcade Pro — Multi-Map per Level, AI 4 Hantu Cerdas, Musik MP3 & Chiptune SFX",
  usage: ".pacman",
  example: ".pacman",
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "👻", key: m.key } });

    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText:
          `👻 PAC-MAN ARCADE PRO (By: mzkyzak)\n` +
          `👤 Player: ${m.pushName || "Player"}\n` +
          `🗺️ Setiap level punya peta labirin berbeda & AI 4 hantu!`,
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: PACMAN_HTML,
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
      console.warn("[PACMAN AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      await m.reply(
        `👻 *PAC-MAN ARCADE PRO — By: mzkyzak*\n` +
          `━━━━━━━━━━━━━━━━━━━━━\n` +
          `👤 Player: *${m.pushName || "Player"}*\n\n` +
          `⚠️ Rich game tidak tersedia di perangkat ini.\n` +
          `Gunakan WhatsApp versi terbaru untuk memainkan Pac-Man langsung di chat!`
      );
    }
  } catch (error) {
    console.error("[PACMAN ERROR]", error);
    await m.react("☢️");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}

export default {
  config,
  handler,
};
