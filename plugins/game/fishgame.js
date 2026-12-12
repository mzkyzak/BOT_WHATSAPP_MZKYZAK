'use strict'

import { AIRich } from 'mzkyzak'
import te from '../../src/lib/mzkyzak-error.js'

const pluginConfig = {
  name: "fishgame",
  alias: ["fishinggame", "fishingmini", "mancinggame", "pancinggame", "mancing"],
  category: "game",
  description: "Game mancing realistis — ikan hidup berenang & makan umpan, pertarungan senar, 7 spesies akurat",
  usage: ".fishgame",
  example: ".fishgame",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
}

const htmlPayload = `<style>
*{-webkit-tap-highlight-color:transparent;user-select:none;box-sizing:border-box;margin:0;padding:0}
body{background:#040d14;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#e8f0f4;touch-action:manipulation}
.w{width:100%;max-width:780px;margin:auto;padding:5px}
.card{background:linear-gradient(180deg,#0b1a22,#050e15);border:1.5px solid #1d3845;border-radius:16px;overflow:hidden;position:relative}
.hdr{padding:7px 11px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #182e3a;background:linear-gradient(90deg,rgba(25,60,75,.4),rgba(12,35,48,.5))}
.hdr-b{display:flex;align-items:center;gap:7px}
.hdr-i{width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#1a7a82,#0c3e47);display:flex;align-items:center;justify-content:center;font-size:15px;border:1px solid #36a2ad}
.hdr-t{font-size:13px;font-weight:900}.hdr-s{font-size:7.5px;color:#4ecdc4;font-weight:700;letter-spacing:1.2px;text-transform:uppercase}
.coins{display:flex;align-items:center;gap:4px;background:rgba(8,22,30,.85);padding:4px 9px;border-radius:999px;border:1px solid #2a5060;font-size:10px;font-weight:800;color:#ffd166}
.cbox{position:relative;width:100%;aspect-ratio:16/9;min-height:220px;overflow:hidden;background:#061620;border-bottom:1px solid #182e3a}
canvas{width:100%;height:100%;display:block;cursor:pointer}
.hud{position:absolute;top:6px;left:7px;right:7px;display:flex;justify-content:space-between;pointer-events:none;z-index:10}
.pill{background:rgba(4,15,22,.82);border:1px solid #24404e;padding:3px 8px;border-radius:999px;font-size:8px;font-weight:800;color:#b8d4dd;backdrop-filter:blur(3px)}
.pill b{color:#4ecdc4}
.bann{position:absolute;top:42%;left:50%;transform:translate(-50%,-50%);z-index:20;padding:7px 16px;border-radius:11px;font-weight:900;font-size:13px;text-align:center;pointer-events:none;opacity:0;transition:opacity .15s;white-space:nowrap}
.bann.on{opacity:1;background:linear-gradient(135deg,#e63946,#b5179e);border:2px solid #ff758f;color:#fff;box-shadow:0 0 22px rgba(230,57,70,.7);animation:pls .4s infinite alternate}
@keyframes pls{from{transform:translate(-50%,-50%) scale(1)}to{transform:translate(-50%,-50%) scale(1.06)}}
.body{padding:8px 9px 9px;display:flex;flex-direction:column;gap:7px}
.sts{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.st{background:rgba(11,28,36,.9);border:1px solid #1b3743;border-radius:9px;padding:5px 3px;text-align:center}
.stv{font-size:11px;font-weight:900}.stl{font-size:7px;color:#6b8d9a;font-weight:700;text-transform:uppercase;margin-top:1px;letter-spacing:.3px}
.fp{display:none;background:rgba(9,23,30,.95);border:1.5px solid #265565;border-radius:11px;padding:7px 9px;flex-direction:column;gap:5px}
.fp.on{display:flex}
.bh{display:flex;justify-content:space-between;font-size:7.5px;font-weight:800;color:#8eb5c2}
.meter{height:8px;border-radius:999px;background:#050f16;border:1px solid #1c3d4c;overflow:hidden;position:relative}
.mfill{height:100%;border-radius:999px;transition:width .06s linear}
.msafe{position:absolute;left:30%;width:40%;top:0;bottom:0;background:rgba(78,205,196,.18);border-left:1px dashed #4ecdc4;border-right:1px dashed #4ecdc4}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.btn{border:none;border-radius:9px;padding:9px 7px;font-size:11px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;transition:all .12s;outline:none}
.btn:active{transform:scale(.96)}
.bc{grid-column:span 2;background:linear-gradient(135deg,#1a9aaa,#05668d);color:#fff;border:1px solid #48cae4;box-shadow:0 3px 12px rgba(27,154,170,.3);font-size:12px}
.bh2{grid-column:span 2;background:linear-gradient(135deg,#e63946,#b5179e);color:#fff;border:1.5px solid #ff758f;box-shadow:0 3px 16px rgba(230,57,70,.5);font-size:12px;animation:gl .5s infinite alternate}
@keyframes gl{from{filter:brightness(1)}to{filter:brightness(1.2)}}
.br{background:linear-gradient(135deg,#f77f00,#d62828);color:#fff;border:1px solid #fcbf49;font-size:11px}
.bx{background:rgba(16,40,52,.85);color:#b0d0db;border:1px solid #295565;font-size:11px}
.subs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:1px}
.bm{background:rgba(10,25,33,.8);border:1px solid #1a3c48;color:#98bac8;border-radius:7px;padding:5px 3px;font-size:8px;font-weight:800;cursor:pointer;text-align:center}
.bm:active{background:rgba(28,60,72,.9)}
.ov{position:absolute;inset:0;background:rgba(3,11,16,.94);backdrop-filter:blur(5px);z-index:100;display:none;align-items:center;justify-content:center;padding:10px}
.ov.on{display:flex}
.md{background:#0b1c25;border:1.5px solid #285565;border-radius:14px;width:100%;max-width:350px;padding:12px;text-align:center;box-shadow:0 8px 25px rgba(0,0,0,.8)}
.mdt{font-size:15px;font-weight:900;margin-bottom:5px}
.fshw{width:140px;height:80px;margin:6px auto}
.rp{display:inline-block;padding:2px 9px;border-radius:999px;font-size:8px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;margin-bottom:5px}
.rc{background:rgba(100,116,139,.3);color:#94a3b8;border:1px solid #475569}
.rr{background:rgba(14,165,233,.25);color:#38bdf8;border:1px solid #0284c7}
.re{background:rgba(168,85,247,.25);color:#c084fc;border:1px solid #9333ea}
.rl{background:rgba(234,179,8,.25);color:#facc15;border:1px solid #ca8a04}
.rwg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:8px 0}
.rwi{background:rgba(5,15,21,.7);border:1px solid #183540;border-radius:7px;padding:4px 2px;font-size:7.5px;color:#7ea5b2;font-weight:700}
.rwi b{display:block;font-size:11px;color:#fff;margin-top:1px}
.gl{text-align:left;font-size:8px;line-height:1.4;color:#a5c2ce;display:flex;flex-direction:column;gap:5px;max-height:200px;overflow-y:auto;padding:3px}
.gr{background:rgba(5,16,22,.6);border:1px solid #173540;border-radius:7px;padding:5px 7px}
.gr b{color:#4ecdc4;display:block;margin-bottom:1px}
.tst{position:absolute;bottom:7px;left:50%;transform:translateX(-50%);background:rgba(4,14,20,.92);border:1px solid #2a5d70;border-radius:999px;padding:4px 11px;font-size:8px;font-weight:800;color:#dff0f8;z-index:50;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}
.tst.on{opacity:1}
</style>
<div class="w"><div class="card">
<div class="hdr"><div class="hdr-b"><div class="hdr-i">🎣</div><div><div class="hdr-s">Angler Pro — Realistis</div><div class="hdr-t">Danau Nusantara</div></div></div><div class="coins">🪙 <span id="xC">100</span></div></div>
<div class="cbox"><canvas id="cv"></canvas>
<div class="hud"><div class="pill">SPOT: <b id="xS">Danau Sunyi</b></div><div class="pill">JORAN: <b id="xR">Bambu</b></div><div class="pill">UMPAN: <b id="xB">12</b></div></div>
<div class="bann" id="bann">⚠️ STRIKE! SENTAK KAIL!</div>
<div class="tst" id="tst"></div></div>
<div class="body">
<div class="sts"><div class="st"><div class="stv" id="xSc">0</div><div class="stl">Skor</div></div><div class="st"><div class="stv" id="xCa">0</div><div class="stl">Ikan</div></div><div class="st"><div class="stv" id="xSt">0</div><div class="stl">Streak</div></div><div class="st"><div class="stv" id="xRk">Pemula</div><div class="stl">Gelar</div></div></div>
<div class="fp" id="fp"><div><div class="bh"><span>TENAGA IKAN (<span id="xFN">-</span>)</span><span id="xFS">100%</span></div><div class="meter"><div class="mfill" id="xFF" style="background:linear-gradient(90deg,#e63946,#ff758f);width:100%"></div></div></div><div><div class="bh"><span>TEGANGAN SENAR</span><span id="xTV">42%</span></div><div class="meter"><div class="msafe"></div><div class="mfill" id="xTF" style="background:linear-gradient(90deg,#4ecdc4,#ffd166 65%,#ef476f);width:42%"></div></div></div></div>
<div class="acts"><button class="btn bc" id="bCast">🎣 LEMPAR KAIL</button><button class="btn bh2" id="bHook" style="display:none">💥 SENTAK SEKARANG!</button><button class="btn br" id="bReel" style="display:none">⚙️ TARIK SENAR</button><button class="btn bx" id="bRelax" style="display:none">✋ KENDURKAN</button></div>
<div class="subs"><button class="bm" id="bBait">🪱 Beli Umpan (25🪙)</button><button class="bm" id="bUpg">🛠️ Upgrade (<span id="xUC">75</span>🪙)</button><button class="bm" id="bGuide">📖 Panduan</button></div>
</div>
<div class="ov" id="oC"><div class="md"><span class="rp" id="cR">COMMON</span><div class="mdt" id="cT">Ikan</div><canvas id="fc" width="140" height="80"></canvas><div class="rwg"><div class="rwi">BERAT<b id="cW">0 kg</b></div><div class="rwi">REWARD<b id="cV">+0 🪙</b></div><div class="rwi">SKOR<b id="cS">+0</b></div></div><button class="btn bc" id="bCol" style="width:100%">SIMPAN & LANJUT</button></div></div>
<div class="ov" id="oG"><div class="md" style="max-width:400px"><div class="mdt">📖 PANDUAN MANCING REALISTIS</div><div class="gl">
<div class="gr"><b>1. LEMPAR KAIL & UMPAN TENGGELAM</b>Kail dilempar ke danau & umpan cacing tenggelam perlahan. Ikan di sekitar akan mulai melirik umpan.</div>
<div class="gr"><b>2. IKAN MENDEKATI UMPAN (AI REALISTIS)</b>Ikan yg tertarik akan berenang mendekat, mengendus dan berputar di sekitar umpan sebelum menyambar. Jenis ikan berbeda punya sifat berbeda — Nila mudah tertarik, Arowana sangat hati-hati.</div>
<div class="gr"><b>3. STRIKE! SENTAK KAIL</b>Saat banner STRIKE muncul merah, segera tekan SENTAK KAIL! Terlambat = ikan kabur. Terlalu cepat = gagal kait.</div>
<div class="gr"><b>4. PERTARUNGAN & TEGANGAN SENAR</b>Tekan TARIK untuk kuras stamina ikan. Jaga tegangan senar di zona hijau (30-70%). Jika >85% senar putus! Tekan KENDURKAN saat tegangan tinggi.</div>
<div class="gr"><b>5. UPGRADE JORAN & KOLEKSI</b>Kumpulkan koin → upgrade joran Bambu→Karbon→Titanium. Joran tinggi = tarik kuat + senar toleran + ikan langka muncul.</div>
</div><button class="btn bc" id="bCG" style="margin-top:8px;width:100%">MENGERTI</button></div></div>
</div></div>
<script>
(()=>{
const cv=document.getElementById('cv'),c=cv.getContext('2d'),fc=document.getElementById('fc').getContext('2d');
let W=720,H=400,dpr=1;
function resize(){const r=cv.parentElement.getBoundingClientRect();W=Math.round(r.width)||720;H=Math.round(r.height)||400;dpr=Math.min(1.5,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)}
resize();window.addEventListener('resize',resize);
const WL=H*.56;
let actx=null;function au(){if(!actx){const A=window.AudioContext||window.webkitAudioContext;if(A)actx=new A()}if(actx&&actx.state==='suspended')actx.resume();return actx}
function sfx(tp){try{const a=au();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();
if(tp==='cast'){o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(110,t+.18);g.gain.setValueAtTime(.1,t);g.gain.linearRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.19)}
else if(tp==='strike'){o.type='sawtooth';o.frequency.setValueAtTime(600,t);o.frequency.setValueAtTime(900,t+.07);g.gain.setValueAtTime(.18,t);g.gain.linearRampToValueAtTime(.01,t+.2);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.21)}
else if(tp==='reel'){o.type='square';o.frequency.setValueAtTime(300+Math.random()*80,t);g.gain.setValueAtTime(.05,t);g.gain.linearRampToValueAtTime(.001,t+.035);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.04)}
else if(tp==='win'){[523,659,784,1047].forEach((f,i)=>{const o2=a.createOscillator(),g2=a.createGain();o2.frequency.setValueAtTime(f,t+i*.09);g2.gain.setValueAtTime(.12,t+i*.09);g2.gain.exponentialRampToValueAtTime(.001,t+i*.09+.3);o2.connect(g2);g2.connect(a.destination);o2.start(t+i*.09);o2.stop(t+i*.09+.31)})}
else if(tp==='snap'){o.type='sawtooth';o.frequency.setValueAtTime(130,t);o.frequency.linearRampToValueAtTime(35,t+.28);g.gain.setValueAtTime(.2,t);g.gain.linearRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.29)}
else if(tp==='splash'){o.type='triangle';o.frequency.setValueAtTime(160,t);o.frequency.linearRampToValueAtTime(50,t+.12);g.gain.setValueAtTime(.15,t);g.gain.linearRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.13)}
}catch(e){}}

// SPECIES — accurate anatomy data
const SP=[
{id:'nila',name:'Nila Danau',rarity:'COMMON',rc:'rc',minW:.3,maxW:1.2,val:15,scr:80,spd:.7,caution:50,vision:100,
 body:'#5a8a6e',belly:'#b8d4a8',fin:'#3d6b52',stripe:null,spot:null,bw:20,bh:11,tailW:8,tailH:9,dorsalH:7,hasBarb:false,hasWhisker:false,scaleRows:3},
{id:'mujair',name:'Mujair Hitam',rarity:'COMMON',rc:'rc',minW:.4,maxW:1.4,val:18,scr:95,spd:.65,caution:45,vision:95,
 body:'#3d4f44',belly:'#7a9480',fin:'#2a3830',stripe:null,spot:null,bw:21,bh:12,tailW:8,tailH:10,dorsalH:8,hasBarb:false,hasWhisker:false,scaleRows:3},
{id:'gurame',name:'Gurame Soang',rarity:'RARE',rc:'rr',minW:1.0,maxW:3.2,val:40,scr:200,spd:.55,caution:70,vision:110,
 body:'#d4a06a',belly:'#f0d4a8',fin:'#b07840',stripe:null,spot:null,bw:24,bh:16,tailW:9,tailH:11,dorsalH:10,hasBarb:false,hasWhisker:false,scaleRows:4},
{id:'bawal',name:'Bawal Perak',rarity:'RARE',rc:'rr',minW:.6,maxW:2.0,val:35,scr:175,spd:.8,caution:55,vision:105,
 body:'#9eaeb8',belly:'#d0dce4',fin:'#708090',stripe:null,spot:null,bw:18,bh:16,tailW:7,tailH:12,dorsalH:9,hasBarb:false,hasWhisker:false,scaleRows:3},
{id:'lele',name:'Lele Raksasa',rarity:'EPIC',rc:'re',minW:2.0,maxW:7.0,val:75,scr:420,spd:.6,caution:35,vision:130,
 body:'#3e3228',belly:'#7a6e60',fin:'#2a221c',stripe:null,spot:null,bw:30,bh:10,tailW:10,tailH:8,dorsalH:5,hasBarb:false,hasWhisker:true,scaleRows:0},
{id:'koi',name:'Koi Emas Showa',rarity:'EPIC',rc:'re',minW:1.5,maxW:5.0,val:95,scr:550,spd:.5,caution:80,vision:120,
 body:'#ff8c00',belly:'#fff4e0',fin:'#ffd700',stripe:'#fff',spot:'#e63946',bw:24,bh:13,tailW:10,tailH:11,dorsalH:8,hasBarb:false,hasWhisker:false,scaleRows:4},
{id:'arowana',name:'Arowana Super Red',rarity:'LEGENDARY',rc:'rl',minW:3.5,maxW:10,val:220,scr:1200,spd:.45,caution:120,vision:150,
 body:'#c41e3a',belly:'#e8a87c',fin:'#ffd700',stripe:null,spot:null,bw:32,bh:10,tailW:11,tailH:9,dorsalH:6,hasBarb:false,hasWhisker:true,scaleRows:5}
];
const RODS=[{name:'Bambu',pw:1,tol:1,cost:75},{name:'Karbon',pw:1.4,tol:1.25,cost:200},{name:'Titanium',pw:2,tol:1.6,cost:0}];

// STATE
const G={coins:100,bait:12,rod:0,catches:0,streak:0,score:0,
phase:'idle',castProg:0,hookX:0,hookY:0,baitY:0,baitSinkTarget:0,
fishStam:100,tension:42,strikeTimer:0,waitTimer:0,activeFish:null,
particles:[],fishes:[],bubbles:[]};
try{const s=JSON.parse(localStorage.getItem('mzk_fish3')||'{}');['coins','bait','rod','catches','streak','score'].forEach(k=>{if(s[k]!==undefined)G[k]=s[k]})}catch(e){}
function save(){try{localStorage.setItem('mzk_fish3',JSON.stringify({coins:G.coins,bait:G.bait,rod:G.rod,catches:G.catches,streak:G.streak,score:G.score}))}catch(e){}}

let tick=0,toastTmr=0;
function toast(m){const e=document.getElementById('tst');e.textContent=m;e.classList.add('on');clearTimeout(toastTmr);toastTmr=setTimeout(()=>e.classList.remove('on'),1500)}

// FISH AI CLASS
class Fish{
constructor(sp,x,y){
this.sp=sp;this.x=x;this.y=y;
this.vx=(Math.random()-.5)*sp.spd;this.vy=(Math.random()-.5)*sp.spd*.4;
this.state='WANDER';// WANDER,INSPECT,APPROACH,NIBBLE,HOOKED,FLEE
this.tailPhase=Math.random()*6.28;this.mouthOpen=0;
this.cautionTimer=sp.caution*(0.7+Math.random()*.6);
this.nibbleTimer=0;this.nibbleCount=0;this.fleeTimer=0;
this.facing=this.vx>=0?1:-1;this.sz=.7+Math.random()*.5;
this.wanderAngle=Math.random()*6.28;this.wanderTimer=60+Math.random()*120;
}
dist(bx,by){return Math.hypot(bx-this.x,by-this.y)}
update(baitX,baitY,baitActive){
const dt=1;this.tailPhase+=(.08+Math.hypot(this.vx,this.vy)*.15)*dt;
const spd=this.sp.spd*this.sz;
switch(this.state){
case'WANDER':
this.wanderTimer-=dt;
if(this.wanderTimer<=0){this.wanderAngle+=((Math.random()-.5)*1.8);this.wanderTimer=40+Math.random()*100}
this.vx+=(Math.cos(this.wanderAngle)*spd-this.vx)*.03;
this.vy+=(Math.sin(this.wanderAngle)*spd*.4-this.vy)*.03;
// Boundary — stay in water
if(this.x<30)this.vx+=.05;if(this.x>W-30)this.vx-=.05;
if(this.y<WL+15)this.vy+=.04;if(this.y>H-15)this.vy-=.04;
// Spot bait?
if(baitActive&&this.dist(baitX,baitY)<this.sp.vision*this.sz){
this.state='INSPECT';this.cautionTimer=this.sp.caution*(.6+Math.random()*.8);
}
break;
case'INSPECT':
if(!baitActive){this.state='WANDER';break}
// Circle around bait at medium distance
const ia=Math.atan2(baitY-this.y,baitX-this.x);
const circR=40+this.sp.caution*.15;
const circSpd=spd*.7;
const tangent=ia+Math.PI/2*(this.facing);
this.vx+=(Math.cos(tangent)*circSpd-this.vx)*.04;
this.vy+=(Math.sin(tangent)*circSpd-this.vy)*.04;
// Drift closer
this.vx+=(Math.cos(ia)*spd*.15)*.03;
this.vy+=(Math.sin(ia)*spd*.15)*.03;
this.cautionTimer-=dt;
if(this.cautionTimer<=0){this.state='APPROACH'}
if(this.dist(baitX,baitY)>this.sp.vision*1.6){this.state='WANDER'}
break;
case'APPROACH':
if(!baitActive){this.state='WANDER';break}
const aa=Math.atan2(baitY-this.y,baitX-this.x);
const tVx=Math.cos(aa)*spd*1.2;
const tVy=Math.sin(aa)*spd*1.2;
this.vx+=(tVx-this.vx)*.06;
this.vy+=(tVy-this.vy)*.06;
if(this.dist(baitX,baitY)<12){
this.state='NIBBLE';this.nibbleTimer=18+Math.random()*20;this.nibbleCount=0;
}
if(this.dist(baitX,baitY)>this.sp.vision*2){this.state='WANDER'}
break;
case'NIBBLE':
if(!baitActive){this.state='WANDER';break}
// Stay near bait, mouth open/close
this.vx*=.85;this.vy*=.85;
const na=Math.atan2(baitY-this.y,baitX-this.x);
this.vx+=Math.cos(na)*.15;this.vy+=Math.sin(na)*.15;
this.mouthOpen=Math.sin(tick*.3)>.2?1:0;
this.nibbleTimer-=dt;
if(this.nibbleTimer<=0){
this.nibbleCount++;
if(this.nibbleCount>=2){// BITE!
this.state='HOOKED';return'BITE';
}
this.nibbleTimer=12+Math.random()*15;
}
break;
case'HOOKED':
this.vx*=.8;this.vy*=.8;
const ha=Math.atan2(baitY-this.y,baitX-this.x);
this.x+=(baitX-this.x)*.15;this.y+=(baitY-this.y)*.15;
this.mouthOpen=1;
break;
case'FLEE':
this.fleeTimer-=dt;
const fa=Math.atan2(this.y-baitY,this.x-baitX);
this.vx=Math.cos(fa)*spd*3;this.vy=Math.sin(fa)*spd*2;
if(this.fleeTimer<=0||this.x<-50||this.x>W+50)return'GONE';
break;
}
this.x+=this.vx;this.y+=this.vy;
if(Math.abs(this.vx)>.05)this.facing=this.vx>0?1:-1;
return null;
}
draw(ctx){
ctx.save();ctx.translate(this.x,this.y);
const s=this.sz,f=this.facing,sp=this.sp;
ctx.scale(f*s,s);
const tp=this.tailPhase,tw=Math.sin(tp)*sp.tailH*.45;
// Tail fin
ctx.fillStyle=sp.fin;
ctx.beginPath();ctx.moveTo(-sp.bw*.9,0);
ctx.lineTo(-sp.bw*1.4,-sp.tailH*.5+tw);
ctx.quadraticCurveTo(-sp.bw*1.2,tw*.3,-sp.bw*1.4,sp.tailH*.5+tw);
ctx.closePath();ctx.fill();
// Body
ctx.fillStyle=sp.body;
ctx.beginPath();ctx.ellipse(0,0,sp.bw,sp.bh,0,0,Math.PI*2);ctx.fill();
// Belly
ctx.fillStyle=sp.belly;
ctx.beginPath();ctx.ellipse(0,sp.bh*.25,sp.bw*.85,sp.bh*.5,0,0,Math.PI);ctx.fill();
// Dorsal fin
ctx.fillStyle=sp.fin;
ctx.beginPath();ctx.moveTo(-sp.bw*.35,-sp.bh);
ctx.quadraticCurveTo(0,-sp.bh-sp.dorsalH+Math.sin(tp*.7)*1.5,sp.bw*.4,-sp.bh*.6);
ctx.lineTo(-sp.bw*.35,-sp.bh);ctx.fill();
// Pectoral fin (small)
ctx.fillStyle=sp.fin;ctx.globalAlpha=.7;
ctx.beginPath();ctx.ellipse(sp.bw*.2,sp.bh*.5,sp.bw*.2,sp.bh*.25,.3+Math.sin(tp)*.15,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=1;
// Scale pattern
if(sp.scaleRows>0){
ctx.strokeStyle='rgba(255,255,255,.08)';ctx.lineWidth=.5;
for(let r=0;r<sp.scaleRows;r++){
const ry=-sp.bh*.5+r*(sp.bh/sp.scaleRows)*1.2;
for(let cx=-sp.bw*.6;cx<sp.bw*.5;cx+=5){
ctx.beginPath();ctx.arc(cx+(r%2)*2.5,ry,2.5,-.5,Math.PI+.5);ctx.stroke();
}}}
// Koi spots
if(sp.spot){ctx.fillStyle=sp.spot;
[[-.2,-.15,5],[.15,.1,4],[-.05,.2,3]].forEach(([px,py,r])=>{ctx.beginPath();ctx.arc(sp.bw*px,sp.bh*py,r,0,Math.PI*2);ctx.fill()})}
// White stripe for koi
if(sp.stripe){ctx.fillStyle=sp.stripe;ctx.globalAlpha=.35;
ctx.beginPath();ctx.ellipse(sp.bw*.1,-sp.bh*.1,sp.bw*.3,sp.bh*.25,-.2,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
// Whiskers (Lele & Arowana)
if(sp.hasWhisker){
ctx.strokeStyle=sp.body;ctx.lineWidth=1.5;ctx.lineCap='round';
ctx.beginPath();ctx.moveTo(sp.bw*.85,-sp.bh*.15);ctx.quadraticCurveTo(sp.bw*1.3,-sp.bh*.5+Math.sin(tp)*.8,sp.bw*1.5,-sp.bh*.2);ctx.stroke();
ctx.beginPath();ctx.moveTo(sp.bw*.85,sp.bh*.2);ctx.quadraticCurveTo(sp.bw*1.3,sp.bh*.55+Math.sin(tp+1)*.6,sp.bw*1.45,sp.bh*.4);ctx.stroke();
}
// Eye
ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sp.bw*.6,-sp.bh*.2,3,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#0a1520';ctx.beginPath();ctx.arc(sp.bw*.65,-sp.bh*.2,1.6,0,Math.PI*2);ctx.fill();
// Mouth
if(this.mouthOpen){
ctx.fillStyle='rgba(180,60,60,.6)';ctx.beginPath();ctx.arc(sp.bw*.9,0,2.5,0,Math.PI*2);ctx.fill();
}
// Lateral line
ctx.strokeStyle='rgba(255,255,255,.06)';ctx.lineWidth=.8;
ctx.beginPath();ctx.moveTo(-sp.bw*.6,0);ctx.lineTo(sp.bw*.6,0);ctx.stroke();
ctx.restore();
}
}

// SPAWN AMBIENT FISH
function spawnFish(){
const sp=SP[Math.floor(Math.random()*Math.min(4+G.rod*1.5,SP.length))];
const side=Math.random()>.5?1:-1;
const x=side>0?-40:W+40;
const y=WL+30+Math.random()*(H-WL-60);
G.fishes.push(new Fish(sp,x,y));
}
for(let i=0;i<5;i++){
const sp=SP[i%SP.length];
G.fishes.push(new Fish(sp,80+Math.random()*(W-160),WL+25+Math.random()*(H-WL-50)));
}

// PARTICLES
function addSplash(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=1.5+Math.random()*3;G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.5,life:20+Math.random()*12,ml:32,r:1.2+Math.random()*1.8})}}

// DRAW FISH TO SHOWCASE CANVAS
function drawShowcase(sp){
fc.clearRect(0,0,140,80);
const f=new Fish(sp,70,42);f.sz=1.3;f.facing=1;f.tailPhase=1;
f.draw(fc);
}

// DRAW BAIT (WORM)
function drawBait(x,y){
c.save();c.translate(x,y);
const wt=tick*.12;
// Hook
c.strokeStyle='#8a9aa5';c.lineWidth=1.8;c.lineCap='round';
c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(4,0,0,5);c.quadraticCurveTo(-2,7,-1,4);c.stroke();
// Worm body — wiggling
c.strokeStyle='#c47a5a';c.lineWidth=2.5;c.lineCap='round';
c.beginPath();c.moveTo(0,2);
for(let i=1;i<=5;i++){
const wx=Math.sin(wt+i*.8)*3.5,wy=2+i*2.2;
c.lineTo(wx,wy);
}
c.stroke();
// Worm highlight
c.strokeStyle='#e8a882';c.lineWidth=1;
c.beginPath();c.moveTo(.5,3);
for(let i=1;i<=4;i++){c.lineTo(Math.sin(wt+i*.8)*2.5,3+i*2.2)}
c.stroke();
c.restore();
}

// MAIN RENDER
function render(){
tick++;c.clearRect(0,0,W,H);
// SKY
const sg=c.createLinearGradient(0,0,0,WL);
sg.addColorStop(0,'#0a2030');sg.addColorStop(.6,'#163848');sg.addColorStop(1,'#1e5060');
c.fillStyle=sg;c.fillRect(0,0,W,WL);
// Sun glow
c.fillStyle='rgba(255,220,150,.2)';c.beginPath();c.arc(W*.78,H*.18,38,0,Math.PI*2);c.fill();
c.fillStyle='#fff6e0';c.beginPath();c.arc(W*.78,H*.18,16,0,Math.PI*2);c.fill();
// Mountains
c.fillStyle='#0f2830';c.beginPath();c.moveTo(0,WL);
[.1,.15,.22,.32,.4,.5,.58,.68,.78,.88,1].forEach((p,i)=>{
c.lineTo(W*p,WL-25-Math.sin(i*1.1+.5)*18-Math.cos(i*.7)*10)});
c.lineTo(W,WL);c.fill();
// Trees on mountains
c.fillStyle='#0d2228';
for(let i=0;i<14;i++){const tx=40+i*52,th=12+Math.sin(i*2.3)*6;
c.beginPath();c.moveTo(tx,WL-8-th*.3);c.lineTo(tx-5,WL-5);c.lineTo(tx+5,WL-5);c.fill()}
// WATER
const wg=c.createLinearGradient(0,WL,0,H);
wg.addColorStop(0,'#124a58');wg.addColorStop(.3,'#0c3442');wg.addColorStop(1,'#051520');
c.fillStyle=wg;c.fillRect(0,WL,W,H-WL);
// Light rays in water
c.globalAlpha=.04;
for(let i=0;i<5;i++){
const rx=120+i*130+Math.sin(tick*.008+i)*15;
c.fillStyle='#60d0e0';
c.beginPath();c.moveTo(rx,WL);c.lineTo(rx-30,H);c.lineTo(rx+30,H);c.fill()}
c.globalAlpha=1;
// Seaweed
for(let i=0;i<8;i++){
const sx=50+i*85+Math.sin(i*3.1)*20,sw=Math.sin(tick*.025+i*.9)*10;
c.strokeStyle='rgba(30,100,70,.5)';c.lineWidth=3.5;c.lineCap='round';
c.beginPath();c.moveTo(sx,H);c.quadraticCurveTo(sx+sw,H-35,sx+sw*1.4,H-55-Math.sin(i)*10);c.stroke();
c.strokeStyle='rgba(40,120,80,.35)';c.lineWidth=2.5;
c.beginPath();c.moveTo(sx+8,H);c.quadraticCurveTo(sx+8+sw*.7,H-28,sx+8+sw,H-42-Math.sin(i+1)*8);c.stroke();
}
// Water surface waves
c.strokeStyle='rgba(78,205,196,.35)';c.lineWidth=1.8;
c.beginPath();c.moveTo(0,WL);
for(let x=0;x<=W;x+=12){c.lineTo(x,WL+Math.sin(x*.025+tick*.04)*2.5)}
c.stroke();
// BOAT & FISHERMAN
const boatBob=Math.sin(tick*.035)*2.5;
const bx=125,by=WL-8+boatBob,bt=Math.sin(tick*.028)*.025;
c.save();c.translate(bx,by);c.rotate(bt);
// Canoe
c.fillStyle='#5a3a1e';c.beginPath();
c.moveTo(-70,-4);c.quadraticCurveTo(-20,22,72,-6);c.quadraticCurveTo(80,-3,72,3);c.quadraticCurveTo(-20,28,-78,1);c.closePath();c.fill();
c.strokeStyle='#3a2410';c.lineWidth=1.5;c.stroke();
// Planks
c.strokeStyle='rgba(90,58,30,.3)';c.lineWidth=.7;
[-30,-5,20,45].forEach(px=>{c.beginPath();c.moveTo(px,-2);c.lineTo(px,8);c.stroke()});
// Fisherman torso
c.fillStyle='#1e4455';c.beginPath();c.ellipse(8,-14,9,14,.08,0,Math.PI*2);c.fill();
// Head
c.fillStyle='#d4956a';c.beginPath();c.arc(10,-34,7,0,Math.PI*2);c.fill();
// Hat
c.fillStyle='#c06030';c.beginPath();c.ellipse(10,-39,14,3.5,0,0,Math.PI*2);c.fill();
c.fillStyle='#c06030';c.beginPath();c.arc(10,-39,7,Math.PI,0);c.fill();
// Arm
c.strokeStyle='#d4956a';c.lineWidth=2.5;c.lineCap='round';
c.beginPath();c.moveTo(14,-18);c.lineTo(22,-24);c.stroke();
// Rod
const rodBend=G.phase==='fight'?(G.tension/100)*20:3;
const rodCol=['#c89640','#3a86ff','#00f5d4'][G.rod];
c.strokeStyle=rodCol;c.lineWidth=2.5;c.lineCap='round';
c.beginPath();c.moveTo(22,-24);c.quadraticCurveTo(55,-52+rodBend*.4,90,-68+rodBend);c.stroke();
// Rod tip world coords
const tipX=bx+90*Math.cos(bt)-(-68+rodBend)*Math.sin(bt);
const tipY=by+90*Math.sin(bt)+(-68+rodBend)*Math.cos(bt);
c.restore();

// FISHING LINE & HOOK/BAIT
if(G.phase!=='idle'){
const hx=G.hookX,hy=G.hookY;
c.strokeStyle='rgba(230,242,250,.65)';c.lineWidth=1;
c.beginPath();c.moveTo(tipX,tipY);
const sag=G.phase==='fight'?1:10;
c.quadraticCurveTo((tipX+hx)/2,(tipY+hy)/2+sag,hx,hy);c.stroke();
// Bobber
const bobY=WL+Math.sin(tick*.05)*2+(G.phase==='bite'?Math.sin(tick*.3)*4:0);
c.save();c.translate(hx,Math.min(bobY,hy-10));
c.fillStyle='#e63946';c.beginPath();c.arc(0,-2,4.5,Math.PI,0);c.fill();
c.fillStyle='#fff';c.beginPath();c.arc(0,-2,4.5,0,Math.PI);c.fill();
c.fillStyle='#ffd166';c.fillRect(-1,-7,2,5);
c.restore();
// Ripples around bobber
if(G.phase==='waiting'||G.phase==='bite'){
c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=.8;
const rr=(tick*.4)%14;
c.beginPath();c.ellipse(hx,bobY+1,rr,rr*.35,0,0,Math.PI*2);c.stroke();
}
// Bait underwater
if(G.phase!=='fight'){
drawBait(hx,G.baitY);
}
// Line to bait
c.strokeStyle='rgba(200,220,230,.35)';c.lineWidth=.6;
c.beginPath();c.moveTo(hx,Math.min(bobY,hy));c.lineTo(hx,G.baitY);c.stroke();
}

// FISH AI UPDATE & DRAW
const baitActive=G.phase==='waiting'||G.phase==='bite';
const baitX=G.hookX,baitY=G.baitY;
for(let i=G.fishes.length-1;i>=0;i--){
const f=G.fishes[i];
const result=f.update(baitX,baitY,baitActive);
if(result==='BITE'&&G.phase==='waiting'){
G.phase='bite';G.activeFish=f.sp;G.strikeTimer=100;
sfx('strike');addSplash(f.x,WL,10);
document.getElementById('bann').classList.add('on');
updateUI();
}
if(result==='GONE'){G.fishes.splice(i,1);continue}
f.draw(c);
}
// Keep fish population
if(G.fishes.length<6&&tick%90===0)spawnFish();

// PARTICLES
for(let i=G.particles.length-1;i>=0;i--){
const p=G.particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.1;p.life--;
c.fillStyle='rgba(170,230,250,'+(p.life/p.ml)+')';
c.beginPath();c.arc(p.x,p.y,p.r,0,Math.PI*2);c.fill();
if(p.life<=0)G.particles.splice(i,1);
}

// GAME LOGIC
if(G.phase==='casting'){
G.castProg+=.03;
const tx=380+Math.sin(tick*.1)*15,ty=WL+5;
G.hookX=tipX+(tx-tipX)*G.castProg;
G.hookY=(tipY+(ty-tipY)*G.castProg)-Math.sin(G.castProg*Math.PI)*60;
G.baitY=G.hookY;
if(G.castProg>=1){
G.phase='waiting';G.hookX=tx;G.hookY=ty;
G.baitSinkTarget=WL+50+Math.random()*60;G.baitY=WL+8;
G.waitTimer=600;sfx('splash');addSplash(tx,WL,12);
// Wake up nearby fish
G.fishes.forEach(f=>{if(f.dist(tx,G.baitSinkTarget)<f.sp.vision*1.2)f.state='INSPECT'});
updateUI();
}}
if(G.phase==='waiting'){
// Bait sinks slowly
G.baitY+=(G.baitSinkTarget-G.baitY)*.02;
G.waitTimer--;
if(G.waitTimer<=0){
// No fish interested, reel back
G.phase='idle';toast('Tidak ada ikan tertarik. Coba lagi.');updateUI();
}}
if(G.phase==='bite'){
G.strikeTimer--;
G.baitY+=Math.sin(tick*.3)*1.2;// bobbing from fish nibble
if(G.strikeTimer<=0){
// Fish escapes
const hookedFish=G.fishes.find(f=>f.state==='HOOKED'||f.state==='NIBBLE');
if(hookedFish){hookedFish.state='FLEE';hookedFish.fleeTimer=60}
G.phase='idle';G.streak=0;save();
document.getElementById('bann').classList.remove('on');
toast('⚠️ Terlambat! Ikan melepaskan umpan.');updateUI();
}}
if(G.phase==='fight'){
// Natural tension drift
G.tension+=(Math.sin(tick*.06)*.5);
G.baitY=WL+35+Math.sin(tick*.12)*8;
G.hookX=380+Math.sin(tick*.1)*15;
if(G.tension>=96){escapeFish('💥 SENAR PUTUS! Tegangan terlalu tinggi.')}
else if(G.tension<=10){escapeFish('⚠️ Ikan lepas! Senar terlalu kendur.')}
updateUI();
}

requestAnimationFrame(render);
}

function hookFish(){
if(G.phase!=='bite')return;
// Find the nibbling fish
const f=G.fishes.find(f=>f.state==='HOOKED'||f.state==='NIBBLE');
if(f){f.state='HOOKED'}
G.phase='fight';G.fishStam=100;G.tension=40;
document.getElementById('bann').classList.remove('on');
sfx('splash');addSplash(G.hookX,WL,18);
toast('🔥 TERHUBUNG! TARIK IKAN!');updateUI();
}
function reelLine(){
if(G.phase!=='fight')return;
const rod=RODS[G.rod];
G.fishStam-=(3.8*rod.pw);G.tension+=(7/rod.tol);
sfx('reel');addSplash(G.hookX+(Math.random()-.5)*8,WL+5,3);
if(G.fishStam<=0)finishCatch();
updateUI();
}
function relaxLine(){
if(G.phase!=='fight')return;
G.tension=Math.max(15,G.tension-12);G.fishStam=Math.min(100,G.fishStam+1);
updateUI();
}
function finishCatch(){
G.phase='catch';sfx('win');addSplash(G.hookX,WL,25);
const f=G.activeFish;
const w=+(f.minW+Math.random()*(f.maxW-f.minW)).toFixed(2);
const wb=w/f.minW;
const cv=Math.round(f.val*wb*(1+G.rod*.2));
const sc=Math.round(f.scr*wb);
G.catches++;G.streak++;G.coins+=cv;G.score+=sc;save();
// Remove hooked fish
const hi=G.fishes.findIndex(fi=>fi.state==='HOOKED');
if(hi>=0)G.fishes.splice(hi,1);
document.getElementById('cT').textContent=f.name;
document.getElementById('cW').textContent=w+' kg';
document.getElementById('cV').textContent='+'+cv+' 🪙';
document.getElementById('cS').textContent='+'+sc;
const rp=document.getElementById('cR');
rp.textContent=f.rarity;rp.className='rp '+f.rc;
drawShowcase(f);
document.getElementById('oC').classList.add('on');
updateUI();
}
function escapeFish(msg){
sfx('snap');addSplash(G.hookX,WL,12);
const hi=G.fishes.findIndex(f=>f.state==='HOOKED');
if(hi>=0){G.fishes[hi].state='FLEE';G.fishes[hi].fleeTimer=60}
G.phase='idle';G.streak=0;save();
document.getElementById('bann').classList.remove('on');
toast(msg);updateUI();
}
function startCast(){
if(G.phase!=='idle')return;
if(G.bait<=0){toast('⚠️ Umpan habis! Beli dulu.');return}
G.bait--;G.phase='casting';G.castProg=0;G.activeFish=null;sfx('cast');save();updateUI();
}
function updateUI(){
document.getElementById('xC').textContent=G.coins;
document.getElementById('xB').textContent=G.bait;
document.getElementById('xSc').textContent=G.score;
document.getElementById('xCa').textContent=G.catches;
document.getElementById('xSt').textContent=G.streak;
document.getElementById('xR').textContent=RODS[G.rod].name;
document.getElementById('xRk').textContent=G.catches>=30?'Master 👑':G.catches>=15?'Senior 🎖️':G.catches>=5?'Terlatih 🎣':'Pemula 🌱';
document.getElementById('xUC').textContent=RODS[G.rod].cost||'MAX';
const bc=document.getElementById('bCast'),bh=document.getElementById('bHook'),br=document.getElementById('bReel'),bx=document.getElementById('bRelax'),fp=document.getElementById('fp');
if(G.phase==='idle'){bc.style.display='block';bc.textContent='🎣 LEMPAR KAIL';bc.disabled=false;bh.style.display='none';br.style.display='none';bx.style.display='none';fp.classList.remove('on')}
else if(G.phase==='casting'||G.phase==='waiting'){bc.style.display='block';bc.textContent='⏳ MENUNGGU IKAN...';bc.disabled=true;bh.style.display='none';br.style.display='none';bx.style.display='none';fp.classList.remove('on')}
else if(G.phase==='bite'){bc.style.display='none';bh.style.display='block';br.style.display='none';bx.style.display='none';fp.classList.remove('on')}
else if(G.phase==='fight'){bc.style.display='none';bh.style.display='none';br.style.display='block';bx.style.display='block';fp.classList.add('on');
document.getElementById('xFN').textContent=G.activeFish?.name||'';
document.getElementById('xFS').textContent=Math.round(G.fishStam)+'%';
document.getElementById('xFF').style.width=Math.max(0,G.fishStam)+'%';
document.getElementById('xTV').textContent=Math.round(G.tension)+'%';
document.getElementById('xTF').style.width=Math.min(100,Math.max(0,G.tension))+'%';
}}
// EVENTS
document.getElementById('bCast').onclick=()=>{if(G.phase==='idle')startCast()};
document.getElementById('bHook').onclick=hookFish;
document.getElementById('bReel').onclick=reelLine;
document.getElementById('bRelax').onclick=relaxLine;
document.getElementById('bBait').onclick=()=>{if(G.coins<25){toast('Koin tidak cukup!');return}G.coins-=25;G.bait+=5;save();toast('✅ +5 Umpan!');updateUI()};
document.getElementById('bUpg').onclick=()=>{if(G.rod>=2){toast('Joran sudah MAX!');return}const c=RODS[G.rod].cost;if(G.coins<c){toast('Koin tidak cukup!');return}G.coins-=c;G.rod++;save();toast('🎉 Joran → '+RODS[G.rod].name);updateUI()};
document.getElementById('bCol').onclick=()=>{document.getElementById('oC').classList.remove('on');G.phase='idle';updateUI()};
document.getElementById('bGuide').onclick=()=>document.getElementById('oG').classList.add('on');
document.getElementById('bCG').onclick=()=>document.getElementById('oG').classList.remove('on');
document.getElementById('cv').onclick=()=>{if(G.phase==='idle')startCast();else if(G.phase==='bite')hookFish();else if(G.phase==='fight')reelLine()};
window.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(G.phase==='idle')startCast();else if(G.phase==='bite')hookFish();else if(G.phase==='fight')reelLine()}else if(e.key.toLowerCase()==='r'&&G.phase==='fight')relaxLine()});
updateUI();render();
})();
</script>`

const handler = async (m, extra = {}) => {
  const sock = extra.conn || extra.sock || (m && m.sock) || global.conn || global.sock
  if (!m?.chat || !sock) return
  try {
    const reactionKey = m?.raw?.key || m?.key
    if (reactionKey) await sock.sendMessage(m.chat, { react: { text: '🎣', key: reactionKey } }).catch(() => {})

    let richSent = false
    if (false && AIRich) {
      try {
        const ai = new AIRich(sock)
          .setBotJid("0@bot")
          .setForwardingScore(1)
          .setIsForwarded(true)
          .setMessageText("Angler Pro • Danau Nusantara — Realistic Fishing 🎣")
          .setHtmlPayload(htmlPayload)
        await ai.send(m.chat, sock)
        richSent = true
      } catch (e) { richSent = false }
    }
    if (!richSent) {
      await sock.relayMessage(m.chat,
        { messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: {} },
          botForwardedMessage: { message: { richResponseMessage: {
            messageType: 1,
            submessages: [{ messageType: 2, messageText: 'Angler Pro • Danau Nusantara — Realistic Fishing 🎣' }],
            unifiedResponse: { data: Buffer.from(JSON.stringify({
              "__typename": "GenAIUnifiedResponse",
response_id: 'mzkyzak-angler-v3',
              sections: [{ "__typename": "GenAIUnifiedResponseSection",
view_model: { primitive: { __typename: 'GenAIaeacdsnwHtmlPrimitive', payload: htmlPayload, trusted_sources: [] }, __typename: 'GenAISingleLayoutViewModel' } }],
            })).toString('base64') },
            contextInfo: { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: '0@bot' }, forwardOrigin: 4 },
          }}}}, {}
      ).catch(() => {})
    }
  } catch (err) { if (te) te(err, { m, sock }, "[FISHGAME]") }
}

handler.help = ['fishgame', 'fishinggame', 'fishingmini', 'mancinggame', 'pancinggame', 'mancing']
handler.tags = ['game']
handler.command = /^(fishgame|fishinggame|fishingmini|mancinggame|pancinggame|mancing)$/i
handler.category = 'game'
handler.groupOnly = false
handler.limit = false
handler.description = 'Game mancing realistis — ikan hidup berenang & makan umpan, pertarungan senar, 7 spesies akurat'

export { pluginConfig as config, handler }
export default {
  config: pluginConfig,
  handler,
  command: ["fishgame", "fishinggame", "fishingmini", "mancinggame", "pancinggame", "mancing"],
  alias: ["fishinggame", "fishingmini", "mancinggame", "pancinggame", "mancing"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
}
