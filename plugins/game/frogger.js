/**
 * frogger.js — MZKYZAK FROGGER ARCADE
 *
 * Game klasik Frogger — Arcade River Run HTML5 Canvas & Web Audio
 * Menggunakan AIRich (Meta AI interactive response) untuk bermain langsung di WhatsApp.
 *
 * Fitur:
 * - 🐸 Karakter katak yang bisa bergerak ke 4 arah (halus & responsif)
 * - 🗺️ Setiap Level memiliki Map & Tema Berbeda (4 Map unik: Sungai Senja, Jalan Tol, Rawa Ganda, Kota Neon)
 * - 🚗 Mobil & truk bergerak dengan kecepatan berbeda
 * - 🪵 Batang kayu & kura-kura di sungai (katak ikut terbawa arus)
 * - 🏡 Lima tempat tujuan (Home) yang harus dicapai untuk naik level
 * - 🏆 Score, Level, Nyawa (Lives), dan sistem naik level otomatis
 * - 📱 Kontrol tombol D-Pad untuk HP + swipe layar sentuh
 * - ⌨️ Keyboard WASD & tombol panah untuk PC (Space untuk mulai/ulang)
 * - 🔊 Efek suara Web Audio API yang bisa dimatikan (ON/OFF)
 * - ⚡ 100% Offline HTML5 Canvas — tanpa server/koneksi eksternal
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const FROGGER_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>FROGGER — By: mzkyzak</title>
<style>
:root{--bg:#080d1b;--panel:#101a30;--line:#263b5c;--mint:#4cf2a1;--gold:#ffd45a;--pink:#ff6f91;--text:#eaf3ff;--muted:#8da4c5}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;min-height:100%;background:radial-gradient(ellipse at 50% -20%,#1b3560 0,#0a1328 48%,#060a14 100%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;user-select:none;-webkit-user-select:none}
body{display:flex;justify-content:center;padding:10px 8px 16px}
.app{width:min(100%,460px)}
header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 2px 10px}
.brand{display:flex;align-items:center;gap:10px}
.logo{width:40px;height:40px;border-radius:12px;background:linear-gradient(145deg,#53f2a5,#16a66c);display:grid;place-items:center;box-shadow:0 6px 20px #23d98b45;font-size:22px}
.brand h1{font-size:21px;letter-spacing:2.5px;margin:0;font-weight:900;color:var(--mint)}
.brand small{display:block;color:var(--muted);font-size:9px;letter-spacing:1.4px;margin-top:1px}
.pill{border:1px solid #30486d;background:#101d35;color:#a9c1e4;border-radius:999px;padding:6px 11px;font-size:10px;font-weight:700;letter-spacing:.8px}
.panel{background:linear-gradient(180deg,#14213b,#0c162b);border:1px solid #2a4166;border-radius:20px;padding:12px;box-shadow:0 20px 60px #0008}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px}
.stat{background:#0a1428;border:1px solid #253a5d;border-radius:12px;padding:7px 4px;text-align:center}
.stat span{display:block;color:#8ea7ca;font-size:8.5px;letter-spacing:1px;font-weight:700}
.stat b{display:block;font-size:17px;margin-top:2px;color:#fff;font-variant-numeric:tabular-nums}
.stat:nth-child(1) b{color:#38bdf8}
.stat:nth-child(2) b{color:var(--gold)}
.stat:nth-child(3) b{color:var(--pink)}
.stat:nth-child(4) b{color:var(--mint)}
.game-wrap{position:relative;border-radius:15px;overflow:hidden;border:3px solid #071020;background:#071426;box-shadow:inset 0 0 0 1px #47628b,0 10px 26px #0008;touch-action:none}
canvas{display:block;width:100%;height:auto;max-width:390px;max-height:420px;margin:0 auto;aspect-ratio:14/15;object-fit:contain}
.map-tag{position:absolute;top:6px;right:8px;background:rgba(7,16,32,.82);border:1px solid rgba(76,242,161,.35);color:#a7f3d0;font-size:9px;font-weight:800;padding:2px 8px;border-radius:999px;pointer-events:none;letter-spacing:.7px;z-index:4}
.overlay{position:absolute;inset:0;background:#071020db;display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);z-index:10}
.overlay.hidden{display:none}
.modal{max-width:310px}
.modal h2{font-size:26px;letter-spacing:2px;margin:0 0 8px;color:var(--mint)}
.modal p{color:#b7c8e1;line-height:1.5;font-size:12.5px;margin:0 0 14px}
.primary{border:0;border-radius:12px;padding:12px 22px;background:linear-gradient(135deg,#55f5a8,#13b778);color:#042014;font-weight:900;font-size:13px;letter-spacing:1px;cursor:pointer;box-shadow:0 7px 22px #19d78a40}
.primary:active{transform:scale(.97)}
.below{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;color:var(--muted);font-size:10.5px}
.sound{border:1px solid #2c4264;background:#0c1930;color:#c9d9ef;padding:6px 10px;border-radius:9px;cursor:pointer;font-size:10.5px;font-weight:700}
.controls{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,50px);gap:8px;width:min(100%,240px);margin:12px auto 2px;touch-action:none}
.controls button{border:1px solid #385277;border-radius:14px;background:linear-gradient(180deg,#263c60,#152746);color:#f2f7ff;font-size:20px;font-weight:900;box-shadow:0 4px 0 #091326;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none}
.controls button:active{transform:translateY(3px);box-shadow:0 1px 0 #091326;background:#31517e}
.up{grid-column:2;grid-row:1}.left{grid-column:1;grid-row:2}.down{grid-column:2;grid-row:2}.right{grid-column:3;grid-row:2}
.help{margin:10px 2px 0;color:#8299ba;font-size:10px;line-height:1.5;text-align:center}
.help strong{color:#c4d7f3}
</style>
</head>
<body>
<main class="app">
<header>
  <div class="brand">
    <div class="logo">🐸</div>
    <div><h1>FROGGER</h1><small>BY: MZKYZAK · MULTI-MAP</small></div>
  </div>
  <div class="pill">HTML5 • OFFLINE</div>
</header>
<section class="panel">
  <div class="stats">
    <div class="stat"><span>🏆 SCORE</span><b id="score">0</b></div>
    <div class="stat"><span>⭐ LEVEL</span><b id="level">1</b></div>
    <div class="stat"><span>❤️ LIVES</span><b id="lives">3</b></div>
    <div class="stat"><span>🏡 HOME</span><b id="homes">0/5</b></div>
  </div>
  <div class="game-wrap" id="gameWrap">
    <div class="map-tag" id="mapTag">LV 1 · SUNGAI SENJA</div>
    <canvas id="game" width="490" height="525" aria-label="Permainan Frogger"></canvas>
    <div class="overlay" id="overlay">
      <div class="modal">
        <h2 id="overlayTitle">READY, FROG?</h2>
        <p id="overlayText">Seberangi jalan & sungai dengan peta berbeda di setiap level untuk mencapai 5 rumah tujuan!</p>
        <button class="primary" id="startBtn">MULAI MAIN</button>
      </div>
    </div>
  </div>
  <div class="below">
    <span>▲ maju · ▼ mundur · ◀ ▶ kiri/kanan</span>
    <button class="sound" id="soundBtn">♫ SUARA: ON</button>
  </div>
  <div class="controls" aria-label="Kontrol sentuh">
    <button class="up" data-dir="up">▲</button>
    <button class="left" data-dir="left">◀</button>
    <button class="down" data-dir="down">▼</button>
    <button class="right" data-dir="right">▶</button>
  </div>
</section>
<p class="help"><strong>PC:</strong> Panah / WASD · <strong>HP:</strong> D-Pad atau geser layar. Isi 5 rumah untuk lanjut ke peta level berikutnya.</p>
</main>
<script>
(()=>{
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=490,H=525,cols=14,rows=15,cell=35;
const $=id=>document.getElementById(id);

// 4 Map Berbeda per Level (rows 2..12)
// Tipe baris: 'river', 'road', 'safe'
const LEVEL_MAPS=[
  {
    name:'SUNGAI SENJA',
    riverBg:['#082449','#0d3566'],roadBg:'#1e293b',safeBg:'#df8b28',
    rowTypes:{2:'river',3:'river',4:'river',5:'river',6:'river',7:'safe',8:'road',9:'road',10:'road',11:'road',12:'road'},
    lanes:[
      {y:2,type:'log',speed:42,items:[{x:0,w:3.2},{x:5.2,w:3.2},{x:10.4,w:3.2}]},
      {y:3,type:'turtle',speed:-52,items:[{x:1,w:2.2},{x:5.5,w:2.2},{x:10,w:2.2}]},
      {y:4,type:'log',speed:58,items:[{x:.5,w:2.8},{x:5,w:2.8},{x:9.5,w:2.8}]},
      {y:5,type:'log',speed:-40,items:[{x:0,w:3.5},{x:5.5,w:3.5},{x:10.5,w:3.5}]},
      {y:6,type:'turtle',speed:46,items:[{x:1,w:2.2},{x:5.5,w:2.2},{x:10,w:2.2}]},
      {y:8,type:'truck',speed:-66,items:[{x:1,w:2.4,c:'#eef4ff'},{x:7,w:2.4,c:'#eef4ff'}]},
      {y:9,type:'car',speed:104,items:[{x:0,w:1.6,c:'#ff6f91'},{x:5,w:1.6,c:'#57b7ff'},{x:10,w:1.6,c:'#ffc44d'}]},
      {y:10,type:'car',speed:-86,items:[{x:1,w:1.6,c:'#ffc44d'},{x:6.5,w:1.6,c:'#62e5c2'},{x:11,w:1.6,c:'#ff718d'}]},
      {y:11,type:'truck',speed:58,items:[{x:0,w:2.4,c:'#eef4ff'},{x:5.5,w:2.4,c:'#eef4ff'},{x:11,w:2.4,c:'#eef4ff'}]},
      {y:12,type:'car',speed:-96,items:[{x:.5,w:1.6,c:'#ffad42'},{x:5.5,w:1.6,c:'#57b7ff'},{x:10,w:1.6,c:'#ff6f91'}]}
    ]
  },
  {
    name:'JALAN TOL DERAS',
    riverBg:['#062c43','#0b4668'],roadBg:'#171f2e',safeBg:'#ca8a04',
    rowTypes:{2:'river',3:'river',4:'river',5:'river',6:'safe',7:'road',8:'road',9:'road',10:'road',11:'road',12:'road'},
    lanes:[
      {y:2,type:'turtle',speed:-60,items:[{x:0,w:2.1},{x:4.5,w:2.1},{x:9,w:2.1}]},
      {y:3,type:'log',speed:64,items:[{x:1,w:2.6},{x:5.5,w:2.6},{x:10,w:2.6}]},
      {y:4,type:'log',speed:-50,items:[{x:0,w:3.1},{x:5,w:3.1},{x:10,w:3.1}]},
      {y:5,type:'turtle',speed:54,items:[{x:1.5,w:2.2},{x:6,w:2.2},{x:10.5,w:2.2}]},
      {y:7,type:'car',speed:118,items:[{x:0,w:1.6,c:'#38bdf8'},{x:4.5,w:1.6,c:'#fb7185'},{x:9.5,w:1.6,c:'#facc15'}]},
      {y:8,type:'truck',speed:-78,items:[{x:1,w:2.5,c:'#e2e8f0'},{x:7.5,w:2.5,c:'#e2e8f0'}]},
      {y:9,type:'car',speed:126,items:[{x:2,w:1.5,c:'#34d399'},{x:7,w:1.5,c:'#f472b6'},{x:11,w:1.5,c:'#fb923c'}]},
      {y:10,type:'car',speed:-102,items:[{x:0,w:1.6,c:'#facc15'},{x:5,w:1.6,c:'#60a5fa'},{x:10,w:1.6,c:'#f87171'}]},
      {y:11,type:'truck',speed:72,items:[{x:0,w:2.4,c:'#cbd5e1'},{x:6,w:2.4,c:'#cbd5e1'},{x:11.5,w:2.4,c:'#cbd5e1'}]},
      {y:12,type:'car',speed:-110,items:[{x:1,w:1.6,c:'#c084fc'},{x:6,w:1.6,c:'#38bdf8'},{x:11,w:1.6,c:'#fbbf24'}]}
    ]
  },
  {
    name:'RAWA GANDA',
    riverBg:['#063638','#0b5254'],roadBg:'#242938',safeBg:'#15803d',
    rowTypes:{2:'river',3:'river',4:'river',5:'safe',6:'river',7:'river',8:'safe',9:'road',10:'road',11:'road',12:'road'},
    lanes:[
      {y:2,type:'log',speed:54,items:[{x:0,w:2.8},{x:4.8,w:2.8},{x:9.6,w:2.8}]},
      {y:3,type:'turtle',speed:-62,items:[{x:1,w:2.1},{x:5.5,w:2.1},{x:10,w:2.1}]},
      {y:4,type:'log',speed:48,items:[{x:.5,w:3.2},{x:6,w:3.2},{x:11,w:3.2}]},
      {y:6,type:'turtle',speed:-56,items:[{x:0,w:2.2},{x:4.8,w:2.2},{x:9.6,w:2.2}]},
      {y:7,type:'log',speed:62,items:[{x:1,w:2.7},{x:5.5,w:2.7},{x:10,w:2.7}]},
      {y:9,type:'truck',speed:-82,items:[{x:0,w:2.4,c:'#f8fafc'},{x:6.5,w:2.4,c:'#f8fafc'}]},
      {y:10,type:'car',speed:115,items:[{x:1,w:1.6,c:'#fbbf24'},{x:5.5,w:1.6,c:'#38bdf8'},{x:10,w:1.6,c:'#fb7185'}]},
      {y:11,type:'car',speed:-108,items:[{x:0,w:1.6,c:'#4ade80'},{x:4.8,w:1.6,c:'#c084fc'},{x:9.5,w:1.6,c:'#f472b6'}]},
      {y:12,type:'truck',speed:76,items:[{x:2,w:2.4,c:'#e2e8f0'},{x:8.5,w:2.4,c:'#e2e8f0'}]}
    ]
  },
  {
    name:'KOTA NEON MALAM',
    riverBg:['#14184a','#1e266e'],roadBg:'#0f172a',safeBg:'#7c3aed',
    rowTypes:{2:'river',3:'river',4:'river',5:'river',6:'river',7:'safe',8:'road',9:'road',10:'road',11:'road',12:'road'},
    lanes:[
      {y:2,type:'turtle',speed:-68,items:[{x:0,w:2.1},{x:4.6,w:2.1},{x:9.2,w:2.1}]},
      {y:3,type:'log',speed:72,items:[{x:.5,w:2.5},{x:5,w:2.5},{x:9.8,w:2.5}]},
      {y:4,type:'turtle',speed:-60,items:[{x:1,w:2.1},{x:5.5,w:2.1},{x:10,w:2.1}]},
      {y:5,type:'log',speed:56,items:[{x:0,w:3.0},{x:5.2,w:3.0},{x:10.4,w:3.0}]},
      {y:6,type:'log',speed:-66,items:[{x:1,w:2.6},{x:5.8,w:2.6},{x:10.5,w:2.6}]},
      {y:8,type:'car',speed:134,items:[{x:0,w:1.6,c:'#22d3ee'},{x:4.8,w:1.6,c:'#f472b6'},{x:9.5,w:1.6,c:'#facc15'}]},
      {y:9,type:'truck',speed:-88,items:[{x:1,w:2.4,c:'#e0e7ff'},{x:7.5,w:2.4,c:'#e0e7ff'}]},
      {y:10,type:'car',speed:122,items:[{x:0,w:1.6,c:'#a78bfa'},{x:5,w:1.6,c:'#34d399'},{x:10,w:1.6,c:'#fb7185'}]},
      {y:11,type:'car',speed:-118,items:[{x:1.5,w:1.6,c:'#fb923c'},{x:6.5,w:1.6,c:'#38bdf8'},{x:11,w:1.6,c:'#f472b6'}]},
      {y:12,type:'truck',speed:82,items:[{x:0,w:2.4,c:'#cbd5e1'},{x:6.5,w:2.4,c:'#cbd5e1'}]}
    ]
  }
];

let score=0,level=1,lives=3,bestRow=13,homes=Array(5).fill(false);
let running=false,muted=false,last=0,moveCooldown=0,raf=0;
let curMap=LEVEL_MAPS[0],lanes=[];
const frog={x:7,y:13,drawX:7,drawY:13,dir:0};

function loadMapForLevel(){
  curMap=LEVEL_MAPS[(level-1)%LEVEL_MAPS.length];
  lanes=curMap.lanes.map(l=>({...l,items:l.items.map(it=>({...it}))}));
  $('mapTag').textContent='LV '+level+' · '+curMap.name;
}

function roundRect(x,y,w,h,r,fill,stroke){
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke()}
}

function draw(){
  ctx.clearRect(0,0,W,H);
  // Goal bank (rows 0-1)
  ctx.fillStyle='#16653d';ctx.fillRect(0,0,W,cell*2);
  ctx.fillStyle='#1f8552';ctx.fillRect(0,cell*1.65,W,cell*.35);
  for(let i=0;i<5;i++){
    const hx=cell*(i*2.6+0.8);
    roundRect(hx,10,cell*1.45,cell*1.35,14,homes[i]?'#174b43':'#071b2b',homes[i]?'#5dffc0':'#35664f');
    if(homes[i]){
      ctx.font='24px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('🐸',hx+cell*.72,34);
    }else{
      ctx.fillStyle='#2a5a44';ctx.beginPath();ctx.arc(hx+cell*.72,34,9,0,Math.PI*2);ctx.fill();
    }
  }

  // Dynamic rows 2..12 per map
  for(let r=2;r<=12;r++){
    const rt=curMap.rowTypes[r],y=r*cell;
    if(rt==='river'){
      const rg=ctx.createLinearGradient(0,y,0,y+cell);
      rg.addColorStop(0,curMap.riverBg[0]);rg.addColorStop(1,curMap.riverBg[1]);
      ctx.fillStyle=rg;ctx.fillRect(0,y,W,cell);
      ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1.2;
      for(let x=(r%2)*18;x<W;x+=62){
        ctx.beginPath();ctx.moveTo(x,y+17);ctx.quadraticCurveTo(x+12,y+11,x+24,y+17);ctx.stroke();
      }
    }else if(rt==='safe'){
      ctx.fillStyle=curMap.safeBg;ctx.fillRect(0,y,W,cell);
      ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(0,y,W,3);ctx.fillRect(0,y+cell-3,W,3);
    }else{
      ctx.fillStyle=curMap.roadBg;ctx.fillRect(0,y,W,cell);
      if(curMap.rowTypes[r+1]==='road'){
        ctx.strokeStyle='#475569';ctx.lineWidth=1.5;ctx.setLineDash([12,12]);
        ctx.beginPath();ctx.moveTo(0,y+cell);ctx.lineTo(W,y+cell);ctx.stroke();ctx.setLineDash([]);
      }
    }
  }

  // Start safe grass (rows 13-14)
  ctx.fillStyle='#145b3c';ctx.fillRect(0,cell*13,W,cell*2);
  ctx.fillStyle='#22c55e';ctx.fillRect(0,cell*13,W,3);

  // Lane objects
  for(const lane of lanes){
    for(const it of lane.items){
      const x=it.x*cell,w=it.w*cell,y=lane.y*cell;
      if(lane.type==='car'){
        roundRect(x+2,y+6,w-4,cell-12,7,it.c);
        roundRect(x+w*.2,y+9,w*.26,cell-18,3,'#b8e8ff');
        roundRect(x+w*.56,y+9,w*.22,cell-18,3,'#b8e8ff');
        ctx.fillStyle='#0f172a';
        ctx.beginPath();ctx.arc(x+w*.24,y+cell-5,4,0,7);ctx.arc(x+w*.76,y+cell-5,4,0,7);ctx.fill();
      }else if(lane.type==='truck'){
        roundRect(x+2,y+4,w-4,cell-8,6,it.c);
        const cabX=lane.speed>0?x+w-18:x+4;
        roundRect(cabX,y+6,14,cell-12,4,'#3b82f6');
        ctx.fillStyle='#0f172a';
        ctx.beginPath();ctx.arc(x+14,y+cell-4,4.5,0,7);ctx.arc(x+w-14,y+cell-4,4.5,0,7);ctx.fill();
      }else if(lane.type==='log'){
        roundRect(x,y+6,w,cell-12,10,'#9a4e1c','#d98a41');
        ctx.strokeStyle='#6b3310';ctx.lineWidth=1.5;
        for(let k=1;k<Math.floor(it.w);k++){
          ctx.beginPath();ctx.moveTo(x+k*cell,y+9);ctx.lineTo(x+k*cell,y+cell-9);ctx.stroke();
        }
      }else{
        for(let k=0;k<3;k++){
          const tx=x+k*cell*.7+13;
          ctx.fillStyle='#22c55e';ctx.beginPath();ctx.arc(tx,y+17.5,11,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#15803d';ctx.beginPath();ctx.arc(tx,y+17.5,7,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#86efac';ctx.beginPath();ctx.arc(tx+(lane.speed>0?9:-9),y+17.5,3.5,0,Math.PI*2);ctx.fill();
        }
      }
    }
  }

  // Frog
  const fx=frog.drawX*cell+cell/2,fy=frog.drawY*cell+cell/2;
  ctx.save();
  ctx.translate(fx,fy);
  ctx.rotate(frog.dir);
  ctx.shadowColor='#46ff9e';ctx.shadowBlur=14;
  ctx.fillStyle='#42ef92';
  ctx.beginPath();ctx.ellipse(0,1,11,13,0,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle='#22c55e';
  ctx.beginPath();ctx.ellipse(-11,6,4,6,-.4,0,7);ctx.ellipse(11,6,4,6,.4,0,7);ctx.fill();
  ctx.fillStyle='#e2ffe9';ctx.beginPath();ctx.arc(-5,-8,4.5,0,7);ctx.arc(5,-8,4.5,0,7);ctx.fill();
  ctx.fillStyle='#061e1c';ctx.beginPath();ctx.arc(-5,-9,2,0,7);ctx.arc(5,-9,2,0,7);ctx.fill();
  ctx.restore();

  ctx.strokeStyle='#27466a';ctx.lineWidth=2;ctx.strokeRect(1,1,W-2,H-2);
}

function update(dt){
  const cycleBonus=Math.floor((level-1)/LEVEL_MAPS.length)*0.18;
  const speedMul=1+cycleBonus;
  for(const lane of lanes){
    for(const it of lane.items){
      it.x+=lane.speed*speedMul*dt/cell;
      const span=it.w+1;
      if(lane.speed>0&&it.x*cell>W+cell)it.x=-span;
      if(lane.speed<0&&(it.x+it.w)*cell<-cell)it.x=cols+1;
    }
  }
  const rt=curMap.rowTypes[frog.y];
  if(rt==='river'){
    const lane=lanes.find(l=>l.y===frog.y),cx=frog.x+.5;
    let ride=null;
    if(lane)for(const it of lane.items)if(cx>=it.x-.15&&cx<=it.x+it.w+.15){ride=it;break}
    if(!ride){die();return}
    frog.x+=lane.speed*speedMul*dt/cell;
    if(frog.x<-.3||frog.x>cols-0.7){die();return}
  }else if(rt==='road'){
    const lane=lanes.find(l=>l.y===frog.y);
    if(lane)for(const it of lane.items){
      if(frog.x+.75>it.x+.08&&frog.x+.25<it.x+it.w-.08){die();return}
    }
  }
  frog.drawX+=(frog.x-frog.drawX)*Math.min(1,dt*20);
  frog.drawY+=(frog.y-frog.drawY)*Math.min(1,dt*20);
}

function resetFrog(){frog.x=7;frog.y=13;frog.drawX=7;frog.drawY=13;frog.dir=0;bestRow=13;moveCooldown=0}

function die(){
  if(!running)return;
  lives--;updateUI();sound(130,.2);
  if(lives<=0)endGame();else resetFrog();
}

function move(dx,dy){
  if(!running||moveCooldown>0)return;
  const nx=Math.max(0,Math.min(cols-1,frog.x+dx));
  const ny=Math.max(0,Math.min(rows-1,frog.y+dy));
  if(ny===frog.y&&nx===frog.x)return;
  if(dy<0)frog.dir=0;else if(dy>0)frog.dir=Math.PI;else if(dx<0)frog.dir=-Math.PI/2;else if(dx>0)frog.dir=Math.PI/2;
  frog.x=nx;frog.y=ny;moveCooldown=.1;sound(360,.045);
  if(ny<bestRow&&ny>=2){score+=10;bestRow=ny;updateUI()}
  if(ny<=1){
    const slot=Math.max(0,Math.min(4,Math.round((nx-1.5)/2.6)));
    if(homes[slot]){die();return}
    homes[slot]=true;score+=100+level*20;updateUI();sound(740,.14);
    if(homes.every(Boolean)){
      score+=500;level++;homes=Array(5).fill(false);
      loadMapForLevel();sound(920,.22);updateUI();
    }
    resetFrog();
  }
}

function updateUI(){
  $('score').textContent=score;
  $('level').textContent=level;
  $('lives').textContent=lives;
  $('homes').textContent=homes.filter(Boolean).length+'/5';
}

function sound(freq,dur){
  if(muted)return;
  try{
    const ac=sound.ac||(sound.ac=new(window.AudioContext||window.webkitAudioContext)());
    if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain();
    o.frequency.value=freq;o.type='sine';
    g.gain.setValueAtTime(.04,ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);
    o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+dur);
  }catch(e){}
}

function loop(t){
  if(!running)return;
  const dt=Math.min(.04,(t-last)/1000||0);
  last=t;moveCooldown=Math.max(0,moveCooldown-dt);
  update(dt);draw();raf=requestAnimationFrame(loop);
}

function start(){
  score=0;level=1;lives=3;homes=Array(5).fill(false);
  loadMapForLevel();resetFrog();updateUI();
  $('overlay').classList.add('hidden');
  running=true;last=performance.now();
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}

function endGame(){
  running=false;
  $('overlayTitle').textContent='GAME OVER';
  $('overlayText').textContent='Skor akhir: '+score+' (Level '+level+' · '+curMap.name+'). Ayo coba lagi!';
  $('startBtn').textContent='MAIN LAGI';
  $('overlay').classList.remove('hidden');
}

$('startBtn').addEventListener('click',start);
$('soundBtn').addEventListener('click',()=>{
  muted=!muted;
  $('soundBtn').textContent='♫ SUARA: '+(muted?'OFF':'ON');
  if(!muted)sound(600,.08);
});

const dirs={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]};
window.addEventListener('keydown',e=>{
  if(dirs[e.key]){e.preventDefault();move(...dirs[e.key])}
  if(e.key===' '&&!running){e.preventDefault();start()}
});

document.querySelectorAll('[data-dir]').forEach(b=>{
  const xy={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[b.dataset.dir];
  b.addEventListener('pointerdown',e=>{e.preventDefault();move(...xy)});
});

let sx=0,sy=0;
$('gameWrap').addEventListener('touchstart',e=>{
  if(e.touches[0]){sx=e.touches[0].clientX;sy=e.touches[0].clientY}
},{passive:true});
$('gameWrap').addEventListener('touchend',e=>{
  if(!running||!e.changedTouches[0])return;
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)<18&&Math.abs(dy)<18)return;
  if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1,0);
  else move(0,dy>0?1:-1);
},{passive:true});

loadMapForLevel();draw();updateUI();
})();
</script>
</body>
</html>`;

export const config = {
  name: "frogger",
  alias: ["frog", "kodok", "gamefrogger", "arcadefrog"],
  category: "game",
  description: "🐸 Frogger — Multi-Map Arcade River Run HTML5 Offline Game by MZKYZAK",
  usage: ".frogger",
  example: ".frogger",
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "🐸", key: m.key } });

    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText:
          `🐸 FROGGER — Arcade River Run (By: mzkyzak)\n` +
          `👤 Player: ${m.pushName || "Player"}\n` +
          `🗺️ Setiap level punya peta sungai & jalan yang berbeda!`,
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: FROGGER_HTML,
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
      console.warn("[FROGGER AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      await m.reply(
        `🐸 *FROGGER — ARCADE RIVER RUN (By: mzkyzak)*\n` +
          `━━━━━━━━━━━━━━━━━━━━━\n` +
          `👤 Player: *${m.pushName || "Player"}*\n\n` +
          `⚠️ Rich game tidak tersedia di perangkat ini.\n` +
          `Gunakan WhatsApp versi terbaru untuk memainkan Frogger langsung di chat!`
      );
    }
  } catch (error) {
    console.error("[FROGGER ERROR]", error);
    await m.react("☢️");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}

export default {
  config,
  handler,
};
