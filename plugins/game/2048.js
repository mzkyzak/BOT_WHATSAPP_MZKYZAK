/**
 * 2048.js — MZKYZAK 2048 PRO EDITION
 *
 * Terinspirasi dari game open-source legendaris 2048 (Gabriele Cirulli, MIT License)
 * Dibangun dengan HTML5, CSS3 Animations, Touch Swipe, Keyboard, dan Audio MP3 + Web Audio SFX.
 * Menggunakan AIRich untuk bermain langsung di WhatsApp.
 *
 * Fitur:
 * - 🎮 Animasi geser, gabung (pop), & muncul ubin baru yang halus (60 FPS)
 * - 📱 Responsif: Swipe di papan, tombol D-Pad (▲ ◀ ▶ ▼), & Keyboard (WASD / Panah)
 * - 🏆 Score & Best Score otomatis tersimpan di localStorage
 * - ↩️ Undo 1 langkah terakhir (mengembalikan posisi papan & skor)
 * - 🏁 Deteksi Menang (2048 — bisa lanjut main ke 4096+) & Game Over
 * - 🎵 Musik latar MP3 ringan via link streaming + tombol ON/OFF + Web Audio SFX
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const GAME_2048_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>2048 — MZKYZAK Edition</title>
<style>
:root{
  --bg:#0b1120;--panel:#131c31;--board:#1e293b;--cell:#2b3952;
  --text:#f8fafc;--muted:#94a3b8;--cyan:#38bdf8;--blue:#2563eb;--mint:#34d399;--gold:#fbbf24
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
html,body{min-height:100%;background:radial-gradient(ellipse at 50% 0%,#172544 0%,#0b1120 65%,#060a14 100%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;user-select:none;-webkit-user-select:none}
body{display:flex;justify-content:center;padding:12px 10px 18px}
.app{width:min(100%,410px)}
.card{background:linear-gradient(180deg,#162038 0%,#0e1628 100%);border:1px solid #283858;border-radius:22px;padding:14px;box-shadow:0 20px 55px rgba(0,0,0,.65)}
header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.title{font-size:28px;font-weight:900;letter-spacing:1px;color:#fff;line-height:1}
.badge{border:1px solid #354a70;background:#1a2742;color:#cbd5e1;border-radius:999px;padding:5px 12px;font-size:11px;font-weight:700;letter-spacing:.5px}
.scores{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.sbox{background:rgba(30,41,59,.7);border:1px solid #2c3e5e;border-radius:12px;padding:8px 10px;text-align:center}
.sbox span{display:block;font-size:9.5px;font-weight:800;letter-spacing:1.2px;color:var(--muted)}
.sbox b{display:block;font-size:20px;font-weight:900;color:#fff;margin-top:2px;font-variant-numeric:tabular-nums}
.toolbar{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}
.tbtn{border:1px solid #2e4266;background:#16223a;color:#e2e8f0;border-radius:10px;padding:7px 4px;font-size:10.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;transition:transform .1s,background .15s}
.tbtn:active{transform:scale(.95)}
.tbtn:disabled{opacity:.38;cursor:not-allowed}
.tbtn.on{border-color:#38bdf8;background:rgba(56,189,248,.16);color:#7dd3fc}
.board-wrap{position:relative;background:var(--board);border:1px solid #334563;border-radius:16px;padding:9px;touch-action:none;box-shadow:inset 0 2px 8px rgba(0,0,0,.4)}
.grid-bg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.cell-bg{aspect-ratio:1/1;background:var(--cell);border-radius:10px}
.tile-layer{position:absolute;inset:9px;pointer-events:none}
.tile{position:absolute;width:calc((100% - 24px)/4);height:calc((100% - 24px)/4);border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;transition:transform .13s cubic-bezier(.22,1,.36,1);will-change:transform}
.tile-inner{width:100%;height:100%;border-radius:10px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.35)}
.tile.is-new .tile-inner{animation:popIn .18s ease-out}
.tile.is-merged .tile-inner{animation:mergePop .2s ease-out}
@keyframes popIn{0%{transform:scale(.3);opacity:.3}100%{transform:scale(1);opacity:1}}
@keyframes mergePop{0%{transform:scale(1)}50%{transform:scale(1.16)}100%{transform:scale(1)}}

/* Tile colors */
.v2{background:linear-gradient(135deg,#38bdf8,#0284c7);color:#fff;font-size:28px}
.v4{background:linear-gradient(135deg,#60a5fa,#2563eb);color:#fff;font-size:28px}
.v8{background:linear-gradient(135deg,#818cf8,#4f46e5);color:#fff;font-size:28px}
.v16{background:linear-gradient(135deg,#a78bfa,#7c3aed);color:#fff;font-size:26px}
.v32{background:linear-gradient(135deg,#f472b6,#db2777);color:#fff;font-size:26px}
.v64{background:linear-gradient(135deg,#fb7185,#e11d48);color:#fff;font-size:26px}
.v128{background:linear-gradient(135deg,#fbbf24,#d97706);color:#0f172a;font-size:22px;box-shadow:0 0 16px rgba(251,191,36,.4)}
.v256{background:linear-gradient(135deg,#facc15,#ca8a04);color:#0f172a;font-size:22px;box-shadow:0 0 18px rgba(250,204,21,.45)}
.v512{background:linear-gradient(135deg,#34d399,#059669);color:#022c22;font-size:22px;box-shadow:0 0 18px rgba(52,211,153,.45)}
.v1024{background:linear-gradient(135deg,#2dd4bf,#0d9488);color:#042f2e;font-size:18px;box-shadow:0 0 20px rgba(45,212,191,.5)}
.v2048{background:linear-gradient(135deg,#fde047,#f59e0b);color:#1e1b4b;font-size:18px;box-shadow:0 0 24px rgba(253,224,71,.7)}
.vsuper{background:linear-gradient(135deg,#f43f5e,#9333ea);color:#fff;font-size:16px;box-shadow:0 0 24px rgba(147,51,234,.6)}

.overlay{position:absolute;inset:0;border-radius:16px;background:rgba(11,17,32,.86);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;z-index:10}
.overlay.hidden{display:none}
.overlay h2{font-size:26px;font-weight:900;margin-bottom:6px;color:var(--gold)}
.overlay p{font-size:12.5px;color:#cbd5e1;margin-bottom:14px;line-height:1.45}
.ov-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.btn-prim{border:0;border-radius:11px;padding:10px 18px;background:linear-gradient(135deg,#38bdf8,#2563eb);color:#fff;font-weight:800;font-size:12.5px;cursor:pointer}
.btn-sec{border:1px solid #3b5278;border-radius:11px;padding:10px 16px;background:#16223a;color:#e2e8f0;font-weight:800;font-size:12.5px;cursor:pointer}

.dpad{display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(3,48px);gap:6px;justify-content:center;margin:14px auto 6px}
.dpad button{border:1px solid #304569;border-radius:13px;background:linear-gradient(180deg,#1e2c48,#131d33);color:#f8fafc;font-size:16px;cursor:pointer;box-shadow:0 4px 0 #090f1d;display:flex;align-items:center;justify-content:center}
.dpad button:active{transform:translateY(3px);box-shadow:0 1px 0 #090f1d;background:#283b60}
.d-up{grid-column:2;grid-row:1}.d-left{grid-column:1;grid-row:2}.d-right{grid-column:3;grid-row:2}.d-down{grid-column:2;grid-row:3}
.foot{text-align:center;font-size:10px;letter-spacing:1.2px;color:#64748b;margin-top:8px;font-weight:700}
</style>
</head>
<body>
<main class="app">
<div class="card">
  <header>
    <div class="title">2048</div>
    <div class="badge">MZKYZAK</div>
  </header>
  <div class="scores">
    <div class="sbox"><span>SCORE</span><b id="score">0</b></div>
    <div class="sbox"><span>BEST</span><b id="best">0</b></div>
  </div>
  <div class="toolbar">
    <button class="tbtn" id="undoBtn" disabled>↩ UNDO</button>
    <button class="tbtn" id="newBtn">🔄 BARU</button>
    <button class="tbtn" id="musicBtn">🎵 MUSIK</button>
    <button class="tbtn on" id="sfxBtn">🔊 SFX</button>
  </div>
  <div class="board-wrap" id="boardWrap">
    <div class="grid-bg" id="gridBg"></div>
    <div class="tile-layer" id="tileLayer"></div>
    <div class="overlay hidden" id="overlay">
      <h2 id="ovTitle">GAME OVER</h2>
      <p id="ovText">Tidak ada langkah tersisa.</p>
      <div class="ov-btns">
        <button class="btn-prim" id="ovPrimary">MAIN LAGI</button>
        <button class="btn-sec hidden" id="ovContinue">LANJUT 4096+</button>
      </div>
    </div>
  </div>
  <div class="dpad" aria-label="Kontrol Arah">
    <button class="d-up" data-dir="0">▲</button>
    <button class="d-left" data-dir="3">◀</button>
    <button class="d-right" data-dir="1">▶</button>
    <button class="d-down" data-dir="2">▼</button>
  </div>
  <div class="foot">POWERED BY MZKYZAK BOT · SWIPE / WASD</div>
</div>
</main>
<audio id="bgm" loop preload="none" crossorigin="anonymous" src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"></audio>
<script>
(()=>{
const $=id=>document.getElementById(id);
const gridBg=$('gridBg'),tileLayer=$('tileLayer'),bgm=$('bgm');
for(let i=0;i<16;i++){const c=document.createElement('div');c.className='cell-bg';gridBg.appendChild(c)}

let grid=[],score=0,best=0,prevState=null,wonShown=false,keepPlaying=false,over=false;
let sfxOn=true,musicOn=false,uid=1;

try{best=parseInt(localStorage.getItem('mzky_2048_best')||'0',10)||0}catch(e){}

function cloneGrid(g){return g.map(r=>r.map(c=>c?{...c}:null))}

function playTone(freq,dur,type='sine',vol=.04){
  if(!sfxOn)return;
  try{
    const ac=playTone.ac||(playTone.ac=new(window.AudioContext||window.webkitAudioContext)());
    if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,ac.currentTime);
    g.gain.setValueAtTime(vol,ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);
    o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+dur);
  }catch(e){}
}

function toggleMusic(){
  musicOn=!musicOn;
  $('musicBtn').classList.toggle('on',musicOn);
  $('musicBtn').textContent=musicOn?'🎵 ON':'🎵 MUSIK';
  if(musicOn){
    bgm.volume=0.32;
    bgm.play().catch(()=>{});
  }else{
    bgm.pause();
  }
}

function updateScores(){
  $('score').textContent=score;
  if(score>best){
    best=score;
    try{localStorage.setItem('mzky_2048_best',String(best))}catch(e){}
  }
  $('best').textContent=best;
  $('undoBtn').disabled=!prevState;
}

function addRandomTile(isNew=true){
  const empty=[];
  for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(!grid[r][c])empty.push([r,c]);
  if(!empty.length)return false;
  const [r,c]=empty[Math.floor(Math.random()*empty.length)];
  grid[r][c]={id:uid++,v:Math.random()<.9?2:4,isNew,isMerged:false};
  return true;
}

function init(){
  grid=Array.from({length:4},()=>Array(4).fill(null));
  score=0;prevState=null;wonShown=false;keepPlaying=false;over=false;
  $('overlay').classList.add('hidden');
  addRandomTile(true);addRandomTile(true);
  updateScores();render();
}

function tileClass(v){
  return v<=2048?'v'+v:'vsuper';
}

function render(){
  const tiles=[];
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){
    const t=grid[r][c];
    if(t)tiles.push({r,c,...t});
  }
  const existing=new Map();
  tileLayer.querySelectorAll('.tile').forEach(el=>existing.set(Number(el.dataset.id),el));
  const activeIds=new Set(tiles.map(t=>t.id));
  existing.forEach((el,id)=>{if(!activeIds.has(id))el.remove()});

  for(const t of tiles){
    let el=existing.get(t.id);
    if(!el){
      el=document.createElement('div');
      el.className='tile'+(t.isNew?' is-new':'');
      el.dataset.id=t.id;
      el.innerHTML='<div class="tile-inner"></div>';
      tileLayer.appendChild(el);
    }else{
      el.classList.remove('is-new','is-merged');
      if(t.isMerged){void el.offsetWidth;el.classList.add('is-merged')}
    }
    const inner=el.firstElementChild;
    inner.className='tile-inner '+tileClass(t.v);
    inner.textContent=t.v;
    el.style.transform='translate('+ (t.c*100) +'%,'+ (t.r*100) +'%) translate('+ (t.c*8) +'px,'+ (t.r*8) +'px)';
  }
}

function slideLine(line){
  const nums=line.filter(Boolean);
  const res=[];
  let gained=0,mergedAny=false;
  for(let i=0;i<nums.length;i++){
    if(i+1<nums.length&&nums[i].v===nums[i+1].v){
      const nv=nums[i].v*2;
      res.push({id:nums[i].id,v:nv,isNew:false,isMerged:true});
      gained+=nv;mergedAny=true;i++;
    }else{
      res.push({id:nums[i].id,v:nums[i].v,isNew:false,isMerged:false});
    }
  }
  while(res.length<4)res.push(null);
  return {res,gained,mergedAny};
}

function canMove(){
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){
    const t=grid[r][c];
    if(!t)return true;
    if(r<3&&grid[r+1][c]&&grid[r+1][c].v===t.v)return true;
    if(c<3&&grid[r][c+1]&&grid[r][c+1].v===t.v)return true;
  }
  return false;
}

function has2048(){
  for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(grid[r][c]&&grid[r][c].v>=2048)return true;
  return false;
}

// dir: 0=up, 1=right, 2=down, 3=left
function move(dir){
  if(over)return;
  if(wonShown&&!keepPlaying&&!$('overlay').classList.contains('hidden'))return;

  const snapGrid=cloneGrid(grid),snapScore=score;
  let moved=false,totalGain=0,mergedAny=false;

  const next=Array.from({length:4},()=>Array(4).fill(null));
  for(let i=0;i<4;i++){
    const line=[];
    for(let j=0;j<4;j++){
      const r=dir===0?j:dir===2?3-j:i;
      const c=dir===3?j:dir===1?3-j:i;
      line.push(grid[r][c]);
    }
    const {res,gained,mergedAny:m}=slideLine(line);
    totalGain+=gained;if(m)mergedAny=true;
    for(let j=0;j<4;j++){
      const r=dir===0?j:dir===2?3-j:i;
      const c=dir===3?j:dir===1?3-j:i;
      next[r][c]=res[j];
      const old=grid[r][c];
      if((old?.v||0)!==(res[j]?.v||0)||(old?.id||0)!==(res[j]?.id||0))moved=true;
    }
  }

  if(!moved)return;
  prevState={grid:snapGrid,score:snapScore};
  grid=next;
  score+=totalGain;
  addRandomTile(true);
  updateScores();
  render();

  if(mergedAny)playTone(540+Math.min(400,totalGain*2),.09,'triangle',.05);
  else playTone(260,.04,'sine',.025);

  if(!wonShown&&has2048()){
    wonShown=true;
    playTone(880,.25,'triangle',.07);
    $('ovTitle').textContent='🎉 KAMU MENANG!';
    $('ovTitle').style.color='#fbbf24';
    $('ovText').textContent='Berhasil mencapai ubin 2048! Skor: '+score;
    $('ovContinue').classList.remove('hidden');
    $('overlay').classList.remove('hidden');
    return;
  }

  if(!canMove()){
    over=true;
    playTone(150,.28,'sawtooth',.04);
    $('ovTitle').textContent='GAME OVER';
    $('ovTitle').style.color='#fb7185';
    $('ovText').textContent='Skor akhir: '+score+' · Best: '+best;
    $('ovContinue').classList.add('hidden');
    $('overlay').classList.remove('hidden');
  }
}

function undo(){
  if(!prevState)return;
  grid=cloneGrid(prevState.grid);
  score=prevState.score;
  prevState=null;
  over=false;
  $('overlay').classList.add('hidden');
  updateScores();render();
  playTone(340,.06,'sine',.03);
}

$('undoBtn').addEventListener('click',undo);
$('newBtn').addEventListener('click',init);
$('musicBtn').addEventListener('click',toggleMusic);
$('sfxBtn').addEventListener('click',()=>{
  sfxOn=!sfxOn;
  $('sfxBtn').classList.toggle('on',sfxOn);
  $('sfxBtn').textContent=sfxOn?'🔊 SFX':'🔇 SFX';
  if(sfxOn)playTone(520,.07);
});
$('ovPrimary').addEventListener('click',init);
$('ovContinue').addEventListener('click',()=>{
  keepPlaying=true;
  $('overlay').classList.add('hidden');
});

document.querySelectorAll('[data-dir]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{e.preventDefault();move(Number(b.dataset.dir))});
});

const keyMap={ArrowUp:0,w:0,W:0,ArrowRight:1,d:1,D:1,ArrowDown:2,s:2,S:2,ArrowLeft:3,a:3,A:3};
window.addEventListener('keydown',e=>{
  if(keyMap[e.key]!==undefined){e.preventDefault();move(keyMap[e.key])}
  else if(e.key==='z'||e.key==='Z'||e.key==='u'||e.key==='U'){e.preventDefault();undo()}
  else if(e.key==='r'||e.key==='R'){e.preventDefault();init()}
});

let sx=0,sy=0;
$('boardWrap').addEventListener('touchstart',e=>{
  if(e.touches[0]){sx=e.touches[0].clientX;sy=e.touches[0].clientY}
},{passive:true});
$('boardWrap').addEventListener('touchend',e=>{
  if(!e.changedTouches[0])return;
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)<20&&Math.abs(dy)<20)return;
  if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:3);
  else move(dy>0?2:0);
},{passive:true});

init();
})();
</script>
</body>
</html>`;

export const config = {
  name: "2048",
  alias: ["game2048", "2048game", "puzzle2048"],
  category: "game",
  description: "🎮 2048 Pro Edition — Puzzle HTML5 Open Source dengan Animasi, Undo, Best Score & Musik MP3",
  usage: ".2048",
  example: ".2048",
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "🔢", key: m.key } });

    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText:
          `🔢 2048 PRO EDITION (MZKYZAK)\n` +
          `👤 Player: ${m.pushName || "Player"}\n` +
          `🎯 Gabungkan angka hingga mencapai 2048!`,
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: GAME_2048_HTML,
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
      console.warn("[2048 AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      await m.reply(
        `🔢 *2048 PRO EDITION — MZKYZAK*\n` +
          `━━━━━━━━━━━━━━━━━━━━━\n` +
          `👤 Player: *${m.pushName || "Player"}*\n\n` +
          `⚠️ Rich game tidak tersedia di perangkat ini.\n` +
          `Gunakan WhatsApp versi terbaru untuk memainkan 2048 langsung di chat!`
      );
    }
  } catch (error) {
    console.error("[2048 ERROR]", error);
    await m.react("☢️");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}

export default {
  config,
  handler,
};
