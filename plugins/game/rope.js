/*
╔══════════════════════════════════════════════╗
║       👑  𝑹𝑰𝑴𝑼𝑹𝑼 𝑴𝑫 〽️                        ║
╚══════════════════════════════════════════════╝

🪽 𝑵𝒐𝒕𝒆 :
Rimuru MD adalah SC hasil rename dari SC mzkyzak MD.

╭─────────────「 🜲 𝑰𝑵𝑭𝑶 𝑶𝑼𝑹𝑰𝑵 」─────────────╮
│ 👤 Developer : 𝑯𝒚𝒖𝒖 / 𝒁𝒂𝒏𝒏
│ 🎵 TikTok    : https://tiktok.com/@mzkyzakmd
│ 📢 WhatsApp  : https://whatsapp.com/channel/0029VbB37bgBfxoAmAlsgE0t
╰─────────────────────────────────────────────╯

╭────────────「 ✦ 𝑰𝑵𝑭𝑶 𝑹𝑰𝑴𝑼𝑹𝑼 ✦ 」────────────╮
│ 👤 Developer Pihak Ketiga : 𝑨𝒏𝒊𝒕𝒂 𝑷𝒖𝒕𝒓𝒊 𝑨𝒛𝒛𝒂𝒉𝒓𝒂
│ 🎵 TikTok                 : https://tiktok.com/@anita.putri.azzah1
│ 📸 Instagram              : anit_aputriazzahrah
│ 📢 Saluran                : https://whatsapp.com/channel/0029Vb8dmsUElagkVPIw9X2P
│ ▶️ YouTube                : https://youtube.com/@rimurumd
╰─────────────────────────────────────────────╯

        ⚠️ 𝑫𝑶 𝑵𝑶𝑻 𝑹𝑬𝑴𝑶𝑽𝑬 𝑪𝑹𝑬𝑫𝑰𝑻 ⚠️
              ❖ 𝐉𝐚𝐧𝐠𝐚𝐧 𝐡𝐚𝐩𝐮𝐬 𝐜𝐫𝐞𝐝𝐢𝐭 ❖

                 「 👑 𝑹𝑰𝑴𝑼𝑹𝑼 𝑴𝑫 👑 」
*/

'use strict'

const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0a1210">
<title>Rope - Cut the Rope</title>
<style>
:root{--bg:#0a1210;--panel:#132218;--panel2:#0e1a14;--text:#e8f5e9;--dim:#7da886;--green:#4caf50;--green2:#2e7d32;--gold:#ffd54f;--red:#ef5350;--wood:#c8935a}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{min-height:100%;background:radial-gradient(800px 450px at 50% -10%,#1a3328 0%,var(--bg) 68%);color:var(--text);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}
body{display:flex;justify-content:center;align-items:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));overflow-x:hidden;touch-action:manipulation}
.app{width:min(100%,480px);margin:auto}
.console{width:100%;background:linear-gradient(180deg,#1a2e22,#0e1a14);border:1px solid #2a4a35;border-radius:22px;padding:10px;box-shadow:0 25px 70px #000a,inset 0 1px 0 #ffffff10}
.head{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0c1810;border:1px solid #1e3828;border-radius:14px;padding:8px 10px;margin-bottom:8px}
.brand{display:flex;align-items:center;gap:8px;min-width:0}
.logo{width:36px;height:36px;flex:none;display:grid;place-items:center;border-radius:10px;background:radial-gradient(120% 120% at 30% 20%,#8ae88e,#2e7d32);color:#0a1a0e;font-size:20px;font-weight:950;box-shadow:0 3px 0 #1b5e20}
.brandText{min-width:0}
.title{font-size:15px;font-weight:900;letter-spacing:.3px;white-space:nowrap}
.sub{margin-top:2px;color:var(--dim);font-size:7.5px;letter-spacing:.4px;white-space:nowrap}
.chips{display:grid;grid-template-columns:repeat(2,minmax(50px,1fr));gap:5px;flex:none}
.chip{min-width:50px;padding:4px 6px;text-align:center;background:#0c1810;border:1px solid #1e3828;border-radius:8px}
.chip b{display:block;color:var(--dim);font-size:6px;letter-spacing:.15em}
.chip span{display:block;margin-top:1px;color:var(--gold);font-size:12px;font-weight:900;line-height:1}
.arena{position:relative;width:100%;padding:6px;border:1px solid #1e3828;border-radius:16px;background:#080f0c;box-shadow:inset 0 10px 25px #000c;overflow:hidden}
.cw{position:relative;width:100%;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#0c1810}
.cw canvas{display:block;width:100%;height:100%;touch-action:none}
.hint{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;gap:6px;pointer-events:none;z-index:2}
.badge{padding:4px 8px;border-radius:999px;background:#0c1810cc;border:1px solid #ffffff10;color:#c8e6c9;font-size:7px;font-weight:800;letter-spacing:.05em;backdrop-filter:blur(3px)}
.badge.gold{color:var(--gold)}
.ctrl{display:flex;gap:6px;justify-content:center;align-items:center;margin-top:8px;flex-wrap:wrap}
.btn{border:0;border-radius:12px;padding:10px 18px;background:linear-gradient(135deg,#4caf50,#2e7d32);color:#fff;font-weight:900;font-size:12px;cursor:pointer;box-shadow:0 4px 12px #2e7d3266;letter-spacing:.3px;touch-action:manipulation}
.btn:active{transform:scale(.94)}
.btn.sec{background:#ffffff10;border:1px solid #ffffff1a;box-shadow:none}
.btn.sm{padding:8px 14px;font-size:11px;border-radius:10px}
.ov{position:absolute;inset:0;background:#000c;display:none;align-items:center;justify-content:center;z-index:10;border-radius:10px}
.ov.show{display:flex}
.card{width:90%;max-width:340px;padding:20px 16px;text-align:center;border-radius:18px;background:linear-gradient(160deg,#1a3328,#0c1f14);border:2px solid #4caf50;box-shadow:0 0 30px #4caf5044}
.card-title{font-size:28px;font-weight:900;background:linear-gradient(135deg,#a5d6a7,#4caf50);-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:1px}
.card-sub{font-size:10px;color:var(--dim);margin:4px 0 10px;letter-spacing:.5px}
.card-score{font-size:15px;margin:6px 0;color:var(--gold);font-weight:900}
.card-msg{font-size:10px;color:#81c784;margin:4px 0 10px}
.btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}
.lc{border-radius:12px;padding:8px 4px 6px;background:#ffffff08;border:2px solid #ffffff12;font-weight:900;font-size:16px;cursor:pointer;transition:.15s}
.lc small{display:block;font-size:7px;color:#81c784;font-weight:600;margin-top:1px}
.lc .st{display:block;font-size:10px;color:var(--gold);letter-spacing:2px;margin-top:1px}
.lc.lock{opacity:.28;pointer-events:none}
.lc.act{border-color:#66bb6a;box-shadow:0 0 10px #4caf5044}
.lc:active:not(.lock){transform:scale(.93)}
</style>
</head>
<body>
<div class="app"><div class="console">
<div class="head">
  <div class="brand">
    <div class="logo">R</div>
    <div class="brandText"><div class="title">ROPE</div><div class="sub">CUT THE ROPE STYLE &bull; MZKYZAK</div></div>
  </div>
  <div class="chips">
    <div class="chip"><b>LEVEL</b><span id="chipLv">1</span></div>
    <div class="chip"><b>STARS</b><span id="chipSt">0/3</span></div>
  </div>
</div>
<div class="arena">
  <div class="cw">
    <canvas id="c"></canvas>
    <div class="hint">
      <div class="badge" id="lvBadge">LV 1</div>
      <div class="badge gold" id="stBadge">&star;&star;&star;</div>
    </div>
    <!-- MENU -->
    <div id="menu" class="ov show">
      <div class="card">
        <div class="card-title">ROPE</div>
        <div class="card-sub">Cut the Rope &bull; Potong Tali</div>
        <div class="grid" id="grid"></div>
        <div class="card-msg">Seret untuk memotong tali. Jatuhkan permen ke Om Nom!</div>
        <div class="btns"><button class="btn" id="playBtn">&#9654; MAIN</button></div>
      </div>
    </div>
    <!-- RESULT -->
    <div id="result" class="ov">
      <div class="card">
        <div class="card-title" id="rTitle">LULUS</div>
        <div class="card-score" id="rScore"></div>
        <div class="card-msg" id="rMsg"></div>
        <div class="btns">
          <button class="btn" id="rNext">NEXT &#9654;</button>
          <button class="btn sec" id="rRetry">&#8635; ULANG</button>
          <button class="btn sec" id="rMenu">MENU</button>
        </div>
      </div>
    </div>
  </div>
</div>
<div class="ctrl">
  <button class="btn sm sec" id="sndBtn">&#128266;</button>
  <button class="btn sm sec" id="rstBtn">&#8635; Reset</button>
  <button class="btn sm sec" id="homeBtn">&#127968; Menu</button>
</div>
</div></div>
<script>
(function(){
var c=document.getElementById('c'),x=c.getContext('2d'),W=0,H=0,DPR=Math.min(window.devicePixelRatio||1,2);
var GRAV=0.48,DAMP=0.988,ITER=16,SEG=12,CR=16,MR=36;
var pts=[],sticks=[],candy=null,stars=[],mouth={x:0,y:0};
var lv=0,run=false,inMenu=true,starOn=0,won=false;
var cuts=[],trail=[],dust=[],tsec=0,blink=0,pendN=null;

var LEVELS=[
{n:'Pertama',c:[.5,.32],a:[[.5,.06]],m:[.5,.85],s:[[.5,.5],[.5,.62],[.5,.74]]},
{n:'Ayun',c:[.28,.38],a:[[.28,.06],[.72,.16]],m:[.72,.82],s:[[.42,.48],[.56,.58],[.66,.68]]},
{n:'Tiga Tali',c:[.5,.28],a:[[.22,.06],[.78,.06],[.5,.03]],m:[.5,.85],s:[[.36,.46],[.5,.58],[.64,.46]]},
{n:'Diagonal',c:[.7,.26],a:[[.5,.05]],m:[.3,.85],s:[[.58,.38],[.46,.54],[.36,.7]]},
{n:'Lepas',c:[.62,.48],a:[[.3,.06],[.62,.24]],m:[.42,.85],s:[[.56,.56],[.5,.66],[.46,.76]]},
{n:'Panjang',c:[.3,.55],a:[[.65,.06]],m:[.65,.85],s:[[.48,.62],[.56,.7],[.62,.76]]},
{n:'Silang',c:[.5,.32],a:[[.18,.05],[.82,.05]],m:[.5,.85],s:[[.38,.52],[.5,.64],[.62,.52]]},
{n:'Jauh',c:[.25,.28],a:[[.25,.05],[.55,.16],[.15,.42]],m:[.8,.82],s:[[.48,.44],[.64,.56],[.74,.68]]},
{n:'Zigzag',c:[.7,.22],a:[[.7,.05],[.3,.13]],m:[.3,.85],s:[[.55,.32],[.4,.5],[.32,.68]]},
{n:'4 Tali',c:[.5,.36],a:[[.2,.05],[.8,.05],[.5,.03],[.5,.52]],m:[.5,.85],s:[[.34,.5],[.5,.6],[.66,.5]]},
{n:'Presisi',c:[.75,.32],a:[[.5,.05],[.85,.18]],m:[.2,.85],s:[[.62,.42],[.45,.58],[.3,.7]]},
{n:'Boss',c:[.5,.22],a:[[.22,.03],[.78,.03],[.5,.02],[.35,.4],[.65,.4]],m:[.5,.85],s:[[.3,.48],[.5,.6],[.7,.48]]}
];

function loadM(){try{return parseInt(localStorage.getItem('ropemx')||'0')}catch(e){return 0}}
function saveM(n){try{localStorage.setItem('ropemx',''+n)}catch(e){}}
function loadS(i){try{return parseInt(localStorage.getItem('ropes'+i)||'0')}catch(e){return 0}}
function saveS(i,n){try{var o=loadS(i);if(n>o)localStorage.setItem('ropes'+i,''+n)}catch(e){}}
var maxLv=loadM();

function mk(px,py,f){return{x:px,y:py,px:px,py:py,f:!!f}}
function P(a){return a[0]*W}
function Q(a){return a[1]*H}
function chain(ax,ay,bx,by,n){var a=[];for(var i=0;i<=n;i++)a.push(mk(ax+(bx-ax)*i/n,ay+(by-ay)*i/n,i===0));return a}
function link(a){for(var i=0;i<a.length-1;i++)sticks.push({a:a[i],b:a[i+1],len:Math.hypot(a[i].x-a[i+1].x,a[i].y-a[i+1].y),cut:false})}

function build(idx){
lv=idx;var g=LEVELS[idx];pts=[];sticks=[];cuts=[];trail=[];starOn=0;run=true;inMenu=false;won=false;
candy=mk(P(g.c),Q(g.c));candy.r=CR;pts.push(candy);
for(var i=0;i<g.a.length;i++){var a=g.a[i],p=chain(P(a),Q(a),candy.x,candy.y,SEG);
for(var j=0;j<p.length;j++)pts.push(p[j]);link(p);sticks.push({a:p[p.length-1],b:candy,len:5,cut:false})}
stars=[];for(var k=0;k<g.s.length;k++)stars.push({x:P(g.s[k]),y:Q(g.s[k]),r:14,got:false,ph:Math.random()*6});
mouth.x=P(g.m);mouth.y=Q(g.m);
document.getElementById('chipLv').textContent=idx+1;
document.getElementById('lvBadge').textContent='LV '+(idx+1)+' \u00b7 '+g.n;
updSB();hide('menu');hide('result')}

function updSB(){
var s='';for(var i=0;i<3;i++)s+=i<starOn?'\u2605':'\u2606';
document.getElementById('stBadge').textContent=s;
document.getElementById('chipSt').textContent=starOn+'/3'}

function hide(id){document.getElementById(id).classList.remove('show')}
function show(id){document.getElementById(id).classList.add('show')}

function toMenu(){run=false;inMenu=true;won=false;renderGrid();show('menu');hide('result')}

function renderGrid(){
var gr=document.getElementById('grid');gr.innerHTML='';
for(var i=0;i<LEVELS.length;i++){var b=document.createElement('div');var sc=loadS(i);
var st='';for(var j=0;j<3;j++)st+=j<sc?'\u2605':'\u2606';
b.className='lc'+(i>maxLv?' lock':'')+(sc>=3?' act':'');
b.innerHTML=(i+1)+'<small>'+LEVELS[i].n+'</small><span class="st">'+st+'</span>';
b.dataset.i=i;gr.appendChild(b)}
gr.onclick=function(e){var t=e.target.closest('.lc');if(t&&!t.classList.contains('lock')){initA();build(+t.dataset.i)}}}

function step(){
if(!run)return;
var i,k;
for(i=0;i<pts.length;i++){var p=pts[i];if(p.f)continue;
var vx=(p.x-p.px)*DAMP,vy=(p.y-p.py)*DAMP;
p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+GRAV}
for(k=0;k<ITER;k++){for(i=0;i<sticks.length;i++){var s=sticks[i];if(s.cut)continue;
var a=s.a,b=s.b,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
if(d===0)continue;var diff=(s.len-d)/d*0.5,ox=dx*diff,oy=dy*diff;
if(!a.f&&!b.f){a.x-=ox;a.y-=oy;b.x+=ox;b.y+=oy}
else if(a.f){b.x+=ox*2;b.y+=oy*2}
else{a.x-=ox*2;a.y-=oy*2}}}
for(i=0;i<stars.length;i++){var st=stars[i];
if(!st.got&&Math.hypot(candy.x-st.x,candy.y-st.y)<candy.r+st.r){
st.got=true;starOn++;sfx('star');updSB();
for(var j=0;j<8;j++)cuts.push({x:st.x,y:st.y,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,t:28,c:'#ffd54f'})}}
var md=Math.hypot(candy.x-mouth.x,candy.y-mouth.y);
if(md<MR+candy.r*0.4){run=false;won=true;sfx('win');
for(var j=0;j<14;j++)cuts.push({x:mouth.x,y:mouth.y,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7,t:32,c:j%2?'#4caf50':'#ffd54f'});
setTimeout(winScr,500)}
if(candy.y>H+50||candy.x<-60||candy.x>W+60){run=false;sfx('fail');
setTimeout(function(){showR('GAGAL','Permen jatuh!','Coba lagi ya!',false)},350)}
blink=(blink+1)%200}

function cutL(ax,ay,bx,by){for(var i=0;i<sticks.length;i++){var s=sticks[i];if(s.cut)continue;
if(segI(ax,ay,bx,by,s.a.x,s.a.y,s.b.x,s.b.y)){s.cut=true;sfx('cut');
for(var j=0;j<6;j++)cuts.push({x:(s.a.x+s.b.x)/2,y:(s.a.y+s.b.y)/2,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,t:22,c:'#c8935a'})}}}

function segI(x1,y1,x2,y2,x3,y3,x4,y4){var d=(x2-x1)*(y4-y3)-(y2-y1)*(x4-x3);
if(Math.abs(d)<1e-8)return false;var t=((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/d;
var u=((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/d;return t>=0&&t<=1&&u>=0&&u<=1}

function winScr(){var sc=0;for(var i=0;i<stars.length;i++)if(stars[i].got)sc++;
saveS(lv,sc);if(lv+1>maxLv){maxLv=Math.min(lv+1,LEVELS.length-1);saveM(maxLv)}
var s='\u2605'.repeat(sc)+'\u2606'.repeat(3-sc);
showR('LEVEL '+(lv+1)+' \u2714',s+' ('+sc+'/3)',sc>=3?'Sempurna!':sc>=2?'Bagus!':'Coba kumpulkan bintang!',lv+1<LEVELS.length)}

function showR(t,sc,p,hasN){document.getElementById('rTitle').textContent=t;
document.getElementById('rScore').textContent=sc;document.getElementById('rMsg').textContent=p;
document.getElementById('rNext').style.display=hasN?'inline-block':'none';
pendN=hasN?lv+1:null;show('result')}

var AC=null,muted=false;
function initA(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC&&AC.state==='suspended')AC.resume()}catch(e){}}
function beep(f,tp,dur,vol,sl){if(muted||!AC)return;try{var o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;
o.type=tp||'sine';o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(sl,n+dur);
g.gain.setValueAtTime(vol||.15,n);g.gain.exponentialRampToValueAtTime(.001,n+dur);
o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+dur+.02)}catch(e){}}
function sfx(n){if(n==='cut'){beep(620,'square',.08,.12,220);beep(440,'triangle',.05,.08,180)}
else if(n==='star'){beep(880,'triangle',.12,.17,1320);setTimeout(function(){beep(1320,'triangle',.1,.13)},70)}
else if(n==='win'){[523,659,784,1046,1318].forEach(function(f,i){setTimeout(function(){beep(f,'sine',.2,.17)},i*90)})}
else if(n==='fail'){beep(320,'sawtooth',.4,.15,80)}}

function bg(){
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a3320');g.addColorStop(.4,'#14281c');g.addColorStop(1,'#0a1a12');
x.fillStyle=g;x.fillRect(0,0,W,H);
var rg=x.createRadialGradient(W*.5,H*.2,10,W*.5,H*.25,Math.max(W,H)*.6);
rg.addColorStop(0,'rgba(100,200,80,.12)');rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);
for(var i=0;i<dust.length;i++){var d=dust[i];d.y-=d.s;d.x+=Math.sin(tsec+i)*.3;
if(d.y<-4){d.y=H+4;d.x=Math.random()*W}x.fillStyle='rgba(180,255,180,'+d.o+')';x.beginPath();x.arc(d.x,d.y,d.r,0,7);x.fill()}
x.fillStyle='#234a1e';var th=H*.1;x.fillRect(0,0,W,th);
x.fillStyle='#2d5e24';for(var j=0;j<=W;j+=20){x.beginPath();x.arc(j,th,10,Math.PI,0);x.fill()}
x.fillStyle='#1a3a15';x.fillRect(0,H-20,W,20);
x.fillStyle='#2d5e24';for(var j=0;j<=W;j+=16){x.beginPath();x.arc(j,H-20,7,Math.PI,0);x.fill()}}

function dStar(){for(var i=0;i<stars.length;i++){var s=stars[i];x.save();x.translate(s.x,s.y);
x.globalAlpha=s.got?.15:1;var pu=s.got?.7:1+Math.sin(tsec*3+s.ph)*.08;x.scale(pu,pu);
if(!s.got){x.shadowColor='#ffe066';x.shadowBlur=14}
var g=x.createLinearGradient(-14,-14,14,14);g.addColorStop(0,'#fff8c0');g.addColorStop(1,'#ffb400');
x.fillStyle=g;sPath(0,0,5,15,6);x.fill();x.shadowBlur=0;x.strokeStyle='#c89600';x.lineWidth=1.5;x.stroke();x.restore()}}
function sPath(cx,cy,n,or,ir){var rot=-Math.PI/2,st=Math.PI/n;x.beginPath();x.moveTo(cx+Math.cos(rot)*or,cy+Math.sin(rot)*or);
for(var i=0;i<n;i++){x.lineTo(cx+Math.cos(rot)*or,cy+Math.sin(rot)*or);rot+=st;x.lineTo(cx+Math.cos(rot)*ir,cy+Math.sin(rot)*ir);rot+=st}x.closePath()}

function dOm(){
var cd=candy?Math.hypot(candy.x-mouth.x,candy.y-mouth.y):999;
var op=Math.max(0,1-cd/130),bob=Math.sin(tsec*2.2)*3;
x.save();x.translate(mouth.x,mouth.y+bob);
var bg=x.createRadialGradient(-5,-6,5,0,2,34);bg.addColorStop(0,'#8ae88e');bg.addColorStop(1,'#2fa03e');
x.fillStyle=bg;x.beginPath();x.arc(0,2,33,0,7);x.fill();x.strokeStyle='#1a7a28';x.lineWidth=2;x.stroke();
x.fillStyle='rgba(255,255,255,.1)';x.beginPath();x.ellipse(-3,-6,18,13,-.2,0,7);x.fill();
x.fillStyle='#2fa03e';for(var s=-1;s<=1;s+=2){x.beginPath();x.arc(s*11,-27,8,0,7);x.fill()}
x.fillStyle='#1a7a28';for(var s=-1;s<=1;s+=2){x.beginPath();x.arc(s*11,-27,4,0,7);x.fill()}
var mo=4+op*11;x.fillStyle='#0c2210';x.beginPath();x.ellipse(0,11,14+op*3,mo,0,0,7);x.fill();
if(op>.15){x.fillStyle='#ff8ca0';x.beginPath();x.ellipse(0,13+op*3,9,4+op*3,0,0,Math.PI);x.fill()}
if(op>.3){x.fillStyle='#fff';for(var t=-1;t<=1;t+=2){x.beginPath();x.moveTo(t*5,6);x.lineTo(t*8,6);x.lineTo(t*6.5,9);x.closePath();x.fill()}}
for(var s=-1;s<=1;s+=2){x.fillStyle='#fff';x.beginPath();x.arc(s*12,-5,10,0,7);x.fill();x.strokeStyle='#1a7a28';x.lineWidth=1.2;x.stroke()}
var cl=blink>190&&blink<198;var ex=candy?(candy.x-mouth.x)*.022:0,ey=candy?(candy.y-mouth.y)*.022:0;
for(var s=-1;s<=1;s+=2){if(cl){x.strokeStyle='#123';x.lineWidth=2.5;x.beginPath();x.moveTo(s*12-5,-5);x.lineTo(s*12+5,-5);x.stroke()}
else{x.fillStyle='#1a2a10';x.beginPath();x.arc(s*12+ex*.4,-5+ey*.4,4.5,0,7);x.fill();
x.fillStyle='#fff';x.beginPath();x.arc(s*12+ex*.3+1.5,-7+ey*.3,1.8,0,7);x.fill()}}
x.restore();
x.save();x.globalAlpha=.3;x.strokeStyle='#ffe066';x.lineWidth=2;x.setLineDash([4,6]);
x.beginPath();x.arc(mouth.x,mouth.y+bob,MR,0,7);x.stroke();x.setLineDash([]);x.restore()}

function dRope(){x.lineCap='round';
for(var i=0;i<sticks.length;i++){var s=sticks[i];if(s.cut)continue;
x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=7;x.beginPath();x.moveTo(s.a.x+2,s.a.y+2);x.lineTo(s.b.x+2,s.b.y+2);x.stroke();
x.strokeStyle='#8b5a2b';x.lineWidth=5;x.beginPath();x.moveTo(s.a.x,s.a.y);x.lineTo(s.b.x,s.b.y);x.stroke();
x.strokeStyle='#c8935a';x.lineWidth=2.2;x.beginPath();x.moveTo(s.a.x,s.a.y);x.lineTo(s.b.x,s.b.y);x.stroke();
x.strokeStyle='rgba(220,190,140,.35)';x.lineWidth=1;x.beginPath();x.moveTo(s.a.x-1,s.a.y-1);x.lineTo(s.b.x-1,s.b.y-1);x.stroke()}
for(var j=0;j<pts.length;j++){var p=pts[j];if(!p.f)continue;
x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(p.x+2,p.y+2,9,0,7);x.fill();
x.fillStyle='#3a2a18';x.beginPath();x.arc(p.x,p.y,9,0,7);x.fill();
var pg=x.createRadialGradient(p.x-2,p.y-2,1,p.x,p.y,7);pg.addColorStop(0,'#d4a06a');pg.addColorStop(1,'#8a5a2a');
x.fillStyle=pg;x.beginPath();x.arc(p.x,p.y,6,0,7);x.fill();
x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.arc(p.x-2,p.y-2,2.5,0,7);x.fill()}}

function dCandy(){if(!candy)return;x.save();x.translate(candy.x,candy.y);
var vx=candy.x-candy.px;x.rotate(vx*.03+Math.sin(tsec*3)*.04);
x.fillStyle='rgba(0,0,0,.15)';x.beginPath();x.arc(2,3,CR,0,7);x.fill();
var cg=x.createRadialGradient(-3,-3,3,0,0,CR);cg.addColorStop(0,'#ff9a9a');cg.addColorStop(.6,'#e53935');cg.addColorStop(1,'#b71c1c');
x.fillStyle=cg;rr(-CR,-CR,CR*2,CR*2,6);x.fill();
x.save();x.clip();x.globalAlpha=.12;x.fillStyle='#fff';for(var s=-CR;s<CR;s+=7)x.fillRect(s,-CR,3,CR*2);x.restore();
x.fillStyle='#e53935';x.beginPath();x.moveTo(-CR,-2);x.lineTo(-CR-10,-8);x.lineTo(-CR-8,0);x.lineTo(-CR-10,8);x.lineTo(-CR,2);x.closePath();x.fill();
x.beginPath();x.moveTo(CR,-2);x.lineTo(CR+10,-8);x.lineTo(CR+8,0);x.lineTo(CR+10,8);x.lineTo(CR,2);x.closePath();x.fill();
x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.ellipse(-4,-5,5,3,-.5,0,7);x.fill();
x.fillStyle='#fff';x.beginPath();x.arc(-4,-1,3,0,7);x.arc(4,-1,3,0,7);x.fill();
x.fillStyle='#222';x.beginPath();x.arc(-3.5,0,1.5,0,7);x.arc(4.5,0,1.5,0,7);x.fill();
x.strokeStyle='#7a1010';x.lineWidth=1.2;x.beginPath();x.arc(0,3,4,.15,Math.PI-.15);x.stroke();x.restore()}

function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}

function dTrail(){if(trail.length<2)return;
x.strokeStyle='rgba(100,200,255,.25)';x.lineWidth=7;x.lineCap='round';x.beginPath();
x.moveTo(trail[0].x,trail[0].y);for(var i=1;i<trail.length;i++)x.lineTo(trail[i].x,trail[i].y);x.stroke();
x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.beginPath();
x.moveTo(trail[0].x,trail[0].y);for(var i=1;i<trail.length;i++)x.lineTo(trail[i].x,trail[i].y);x.stroke()}

function dPart(){for(var i=cuts.length-1;i>=0;i--){var s=cuts[i];s.x+=s.vx;s.y+=s.vy;s.vy+=.12;s.t--;
x.fillStyle=s.c||'#c8935a';x.globalAlpha=Math.max(0,s.t/28);x.beginPath();x.arc(s.x,s.y,2,0,7);x.fill();x.globalAlpha=1}
cuts=cuts.filter(function(s){return s.t>0})}

function idle(){mouth.x=W*.5;mouth.y=H*.66;
if(!candy){candy=mk(W*.5,H*.3);candy.r=CR}
candy.x=W*.5+Math.sin(tsec*1.1)*(W*.2);candy.y=H*.3+Math.cos(tsec*.8)*(H*.05);
candy.px=candy.x;candy.py=candy.y;dOm();dCandy()}

function draw(){tsec+=1/60;x.clearRect(0,0,W,H);bg();
if(inMenu){idle()}else{dStar();dOm();dRope();dCandy();dPart()}
dTrail();for(var i=trail.length-1;i>=0;i--){trail[i].t--;if(trail[i].t<=0)trail.splice(i,1)}}

function loop(){step();draw();requestAnimationFrame(loop)}

var down=false,lp={x:0,y:0};
function pos(e){var r=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:t.clientX-r.left,y:t.clientY-r.top}}
function pd(e){initA();if(!run)return;if(e.preventDefault)e.preventDefault();down=true;lp=pos(e);trail.push({x:lp.x,y:lp.y,t:10})}
function pm(e){if(!down||!run)return;if(e.preventDefault)e.preventDefault();var p=pos(e);cutL(lp.x,lp.y,p.x,p.y);trail.push({x:p.x,y:p.y,t:10});if(trail.length>12)trail.shift();lp=p}
function pu(){down=false}
c.addEventListener('pointerdown',pd);c.addEventListener('pointermove',pm);window.addEventListener('pointerup',pu);

document.getElementById('playBtn').onclick=function(){initA();build(Math.min(maxLv,LEVELS.length-1))};
document.getElementById('rstBtn').onclick=function(){if(inMenu)return;initA();build(lv)};
document.getElementById('homeBtn').onclick=function(){initA();toMenu()};
document.getElementById('rNext').onclick=function(){if(pendN!==null){initA();build(pendN)}};
document.getElementById('rRetry').onclick=function(){initA();build(lv)};
document.getElementById('rMenu').onclick=function(){toMenu()};
document.getElementById('sndBtn').onclick=function(){initA();muted=!muted;this.innerHTML=muted?'&#128263;':'&#128266;';if(!muted)sfx('star')};

function mkDust(){dust=[];for(var i=0;i<24;i++)dust.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.5,s:Math.random()*.25+.08,o:Math.random()*.3+.08})}
function resize(){W=c.clientWidth;H=c.clientHeight;c.width=Math.floor(W*DPR);c.height=Math.floor(H*DPR);x.setTransform(DPR,0,0,DPR,0,0);mkDust();if(run&&!inMenu)build(lv)}
window.addEventListener('resize',resize);
resize();candy=mk(-100,-100);candy.r=CR;renderGrid();requestAnimationFrame(loop);
})();
</script>
</body>
</html>`

const pluginConfig = {
  name: 'rope',
  alias: ['cuttherope', 'ropes', 'potongtali'],
  category: 'game',
  description: 'Game Potong Tali gaya Cut the Rope: 12 level, bintang persistent, verlet rope physics, Om Nom',
  usage: '.rope',
  example: '.rope',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  isEnabled: true
}

const handler = async (m, { sock }) => {
  if (!m?.chat || !sock) return

  const reactionKey = m?.raw?.key || m?.key
  if (reactionKey) await sock.sendMessage(m.chat, { react: { text: '🍬', key: reactionKey } }).catch(() => { })

  await sock.relayMessage(
    m.chat,
    {
      messageContextInfo: {
        deviceListMetadata: {},
        deviceListMetadataVersion: 2,
        botMetadata: {},
      },
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: [
              {
                messageType: 2,
                messageText: 'Rope - Cut the Rope \uD83C\uDF6C\u2728',
              },
            ],
            unifiedResponse: {
              data: Buffer.from(
                JSON.stringify({
                  "__typename": "GenAIUnifiedResponse",
response_id: 'mzkyzak-rope-2026',
                  sections: [
                    {
                      "__typename": "GenAIUnifiedResponseSection",
view_model: {
                        primitive: {
                          __typename: 'GenAIaeacdsnwHtmlPrimitive',
                          payload: html,
                          trusted_sources: [],
                        },
                        __typename: 'GenAISingleLayoutViewModel',
                      },
                    },
                  ],
                })
              ).toString('base64'),
            },
            contextInfo: {
              forwardingScore: 1,
              isForwarded: true,
              forwardedAiBotMessageInfo: {
                botJid: '0@bot',
              },
              forwardOrigin: 4,
            },
          },
        },
      },
    },
    {}
  )
}


export { pluginConfig as config, handler };
