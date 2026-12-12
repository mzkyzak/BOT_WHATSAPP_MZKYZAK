/**
 * uno.js — MZKYZAK UNO vs AI Rich Game
 *
 * Kirim game UNO interaktif HTML5 langsung ke WhatsApp
 * via AIRich (Meta AI interactive response).
 * Mode: Klasik · No Mercy · Flip
 * Lawan: 1–3 AI
 */

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

// ── UNO HTML5 INLINE GAME ─────────────────────────────────────────────────────
const UNO_INLINE_HTML = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>UNO · Rich Game</title>
<style>
:root{
  --red:#FF334B;
  --yellow:#FFD21E;
  --green:#10B981;
  --blue:#2563EB;
  --wild:#0F172A;
  --felt:#0B3527;
  --felt2:#061F16;
  --gold:#F59E0B;
  --card-w:clamp(82px, 12.5vw, 110px);
  --card-h:clamp(122px, 18.5vw, 165px);
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;outline:none}
html,body{margin:0;padding:0;width:100%;height:100%;min-height:100vh}
body{
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  background:radial-gradient(circle at 50% 25%, #144937 0%, #0c2b20 50%, #05140e 100%);
  color:#f1f5f9;
  overflow-x:hidden;
  user-select:none;
  -webkit-user-select:none;
  display:flex;
  justify-content:center;
  align-items:stretch;
}
#app{
  width:100%;
  max-width:980px;
  min-height:100vh;
  display:flex;
  flex-direction:column;
  position:relative;
  padding:10px 14px 16px;
  margin:0 auto;
}
header{
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:10px 18px;
  background:rgba(15, 23, 42, 0.48);
  backdrop-filter:blur(14px);
  -webkit-backdrop-filter:blur(14px);
  border:1px solid rgba(255, 255, 255, 0.12);
  border-radius:18px;
  box-shadow:0 8px 24px rgba(0, 0, 0, 0.35);
  margin-bottom:8px;
}
.logo-wrap{display:flex;align-items:center;gap:8px}
.logo{
  font-weight:900;
  font-style:italic;
  font-size:26px;
  letter-spacing:1px;
  background:linear-gradient(135deg, #FFF066 0%, #F5C518 50%, #E4342C 100%);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  filter:drop-shadow(0 2px 8px rgba(228, 52, 44, 0.4));
}
.logo-tag{
  font-size:10px;
  font-weight:800;
  letter-spacing:1.5px;
  background:rgba(255, 255, 255, 0.1);
  padding:3px 8px;
  border-radius:6px;
  color:#94a3b8;
  border:1px solid rgba(255, 255, 255, 0.08);
}
.hud{display:flex;gap:8px;align-items:center;font-size:12px}
.pill{
  background:rgba(0, 0, 0, 0.4);
  border:1px solid rgba(255, 255, 255, 0.14);
  padding:5px 12px;
  border-radius:999px;
  font-weight:700;
  display:flex;
  align-items:center;
  gap:6px;
  box-shadow:inset 0 1px 2px rgba(255,255,255,0.06);
}
.dot{
  width:14px;
  height:14px;
  border-radius:50%;
  display:inline-block;
  border:2px solid #fff;
  box-shadow:0 0 10px rgba(255, 255, 255, 0.5);
  transition:background 0.3s ease;
}
#arena{
  flex:1;
  min-height:0;
  display:grid;
  grid-template-columns:minmax(88px, 120px) minmax(0, 1fr) minmax(88px, 120px);
  grid-template-rows:auto minmax(0, 1fr) auto;
  grid-template-areas:". top ." "left table right" ". bottom .";
  gap:8px;
  padding:4px 6px;
  align-items:center;
}
.seat{display:flex;align-items:center;justify-content:center;min-width:0}
#seatTop{grid-area:top;padding:2px 0 6px}
#seatLeft{grid-area:left}
#seatRight{grid-area:right}
#seatBottom{grid-area:bottom;padding:4px 0 2px}

.pbox{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:4px;
  padding:8px 12px;
  border-radius:16px;
  background:rgba(15, 23, 42, 0.45);
  backdrop-filter:blur(10px);
  -webkit-backdrop-filter:blur(10px);
  border:1.5px solid rgba(255, 255, 255, 0.12);
  min-width:88px;
  max-width:170px;
  box-shadow:0 6px 18px rgba(0, 0, 0, 0.35);
  transition:all 0.25s ease;
  position:relative;
}
.pbox.turn{
  border-color:#F5C518;
  background:rgba(245, 197, 24, 0.15);
  box-shadow:0 0 22px rgba(245, 197, 24, 0.45), inset 0 0 12px rgba(245, 197, 24, 0.2);
  transform:scale(1.03);
}
.pbox.out{opacity:0.45;filter:grayscale(0.8)}
.pbox.finished{opacity:0.9;border-color:#10B981}
.pbox.side{padding:8px 6px;width:100%;max-width:110px}
.pname{
  font-size:12px;
  font-weight:800;
  letter-spacing:0.5px;
  color:#f8fafc;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  max-width:100%;
}
.pcount{
  font-size:11px;
  font-weight:600;
  color:#cbd5e1;
  background:rgba(0, 0, 0, 0.3);
  padding:2px 8px;
  border-radius:999px;
}
.fanWrap{
  position:relative;
  width:100%;
  height:clamp(48px, 7vh, 66px);
  display:flex;
  align-items:center;
  justify-content:center;
}
.fanWrap .pbacks{
  position:absolute;
  left:50%;
  top:50%;
  transform:translate(-50%, -50%) rotate(90deg);
}
.pbox.right .fanWrap .pbacks{transform:translate(-50%, -50%) rotate(-90deg)}
.pbox.top .pbacks{transform:rotate(180deg)}
.pbacks{display:flex;height:36px}
.pbacks .back{
  width:25px;
  height:36px;
  margin-left:-14px;
  border-radius:5px;
  background:var(--wild);
  border:1.5px solid #fff;
  box-shadow:0 3px 8px rgba(0, 0, 0, 0.4);
  position:relative;
  overflow:hidden;
}
.pbacks .back:first-child{margin-left:0}
.pbacks .back svg{display:block;width:100%;height:100%}
.badge{
  font-size:10px;
  font-weight:900;
  border-radius:999px;
  padding:2px 8px;
  background:#F5C518;
  color:#0f172a;
  letter-spacing:0.5px;
}
.badge.out{background:#ef4444;color:#fff}

#table{
  grid-area:table;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:clamp(24px, 5vw, 56px);
  position:relative;
  min-height:165px;
  background:radial-gradient(ellipse at 50% 50%, rgba(20, 75, 55, 0.6) 0%, rgba(8, 30, 22, 0.8) 100%);
  border:2px dashed rgba(255, 255, 255, 0.16);
  border-radius:40px;
  box-shadow:inset 0 0 50px rgba(0, 0, 0, 0.6), 0 10px 30px rgba(0, 0, 0, 0.45);
  padding:16px 24px;
  margin:6px 0;
}
.pileWrap{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:8px;
  position:relative;
  z-index:1;
}
.pileLabel{
  font-size:11px;
  letter-spacing:1.5px;
  color:#94a3b8;
  font-weight:800;
  text-transform:uppercase;
  text-shadow:0 2px 4px rgba(0, 0, 0, 0.6);
}
#deck{
  width:var(--card-w);
  height:var(--card-h);
  border-radius:14px;
  position:relative;
  cursor:pointer;
  box-shadow:0 12px 28px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.2);
  transition:transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
}
#deck:active{transform:scale(0.95)}
#deck svg, #discard svg{display:block;width:100%;height:100%;border-radius:14px}
#deckCount{
  font-size:11px;
  font-weight:700;
  color:#cbd5e1;
  background:rgba(0, 0, 0, 0.4);
  padding:2px 8px;
  border-radius:999px;
  border:1px solid rgba(255, 255, 255, 0.1);
}
#discard{
  width:var(--card-w);
  height:var(--card-h);
  position:relative;
  border-radius:14px;
  box-shadow:0 12px 28px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.2);
}
#stackBadge{
  position:absolute;
  top:-14px;
  right:-16px;
  background:linear-gradient(135deg, #ef4444, #b91c1c);
  color:#fff;
  font-weight:900;
  border-radius:999px;
  padding:4px 12px;
  font-size:14px;
  border:2.5px solid #fff;
  box-shadow:0 6px 16px rgba(239, 68, 68, 0.6);
  display:none;
  z-index:2;
  animation:pulseStack 1.2s infinite alternate;
}
@keyframes pulseStack{
  0%{transform:scale(1)}
  100%{transform:scale(1.1);box-shadow:0 0 20px #ef4444}
}
.card{
  width:var(--card-w);
  height:var(--card-h);
  border-radius:14px;
  position:relative;
  box-shadow:0 8px 22px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.18);
  flex:none;
  transition:transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1), box-shadow 0.22s ease;
  overflow:hidden;
  background:#0f172a;
}
.card svg{display:block;width:100%;height:100%}

#msg{
  text-align:center;
  font-size:13.5px;
  min-height:22px;
  padding:4px 14px;
  font-weight:700;
  color:#FDE047;
  text-shadow:0 2px 8px rgba(0, 0, 0, 0.7);
  letter-spacing:0.3px;
}
#handWrap{
  padding:4px 0 6px;
  width:100%;
}
#hand{
  display:flex;
  justify-content:center;
  align-items:flex-end;
  overflow-x:auto;
  padding:24px 24px 10px;
  scrollbar-width:none;
  min-height:165px;
}
#hand::-webkit-scrollbar{display:none}
#hand .card{
  margin-left:clamp(-38px, -5vw, -48px);
  cursor:pointer;
}
#hand .card:first-child{margin-left:0}
#hand .card:hover{
  transform:translateY(-16px) scale(1.04);
  box-shadow:0 14px 28px rgba(0, 0, 0, 0.7), 0 0 16px rgba(255, 255, 255, 0.4);
  z-index:10;
}
#hand .card.sel{
  transform:translateY(-26px) scale(1.08);
  box-shadow:0 18px 36px rgba(0, 0, 0, 0.8), 0 0 0 3.5px #F5C518, 0 0 25px rgba(245, 197, 24, 0.65);
  z-index:20;
}
#hand .card.dim{filter:grayscale(0.7) brightness(0.5);opacity:0.7}

.doneNote{
  margin:auto;
  text-align:center;
  background:rgba(15, 23, 42, 0.55);
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  border:1.5px solid rgba(255, 255, 255, 0.16);
  border-radius:18px;
  padding:16px 24px;
  font-weight:800;
  font-size:15px;
  box-shadow:0 10px 25px rgba(0, 0, 0, 0.4);
}
.doneNote small{
  display:block;
  font-weight:500;
  opacity:0.85;
  margin-top:6px;
  font-size:12px;
}

#controls{
  display:flex;
  gap:12px;
  justify-content:center;
  padding:6px 14px 10px;
  flex-wrap:nowrap;
  position:relative;
  z-index:60;
  width:100%;
}
#controls button{
  flex:1 1 0;
  max-width:150px;
  min-width:0;
  font:inherit;
  font-size:14px;
  font-weight:900;
  letter-spacing:0.5px;
  border:none;
  border-radius:14px;
  padding:14px 10px;
  min-height:48px;
  cursor:pointer;
  color:#fff;
  background:#1e293b;
  box-shadow:0 4px 14px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.2);
  white-space:nowrap;
  transition:all 0.18s ease;
}
#controls button:active{transform:translateY(2px);box-shadow:0 2px 6px rgba(0,0,0,0.4)}
#controls button:disabled{opacity:0.35;cursor:default;filter:grayscale(0.5)}
#btnUno{
  background:linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
  box-shadow:0 6px 20px rgba(239, 68, 68, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.3);
}
#btnPass{
  background:linear-gradient(135deg, #475569 0%, #334155 100%);
}
#btnRestart{
  background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border:1px solid rgba(255, 255, 255, 0.1);
}

#help{
  text-align:center;
  font-size:11.5px;
  opacity:0.8;
  padding:0 12px 6px;
  line-height:1.5;
  color:#94a3b8;
}

#modal, #setup, #overlay{
  position:absolute;
  inset:0;
  background:rgba(3, 7, 18, 0.82);
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  display:none;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  gap:16px;
  padding:16px;
}
#modal, #setup{z-index:80}
#overlay{z-index:50}
.box{
  background:linear-gradient(145deg, #0d2b20, #061913);
  border:1.5px solid rgba(255, 255, 255, 0.18);
  border-radius:24px;
  padding:24px 28px;
  text-align:center;
  max-width:440px;
  width:92%;
  box-shadow:0 20px 50px rgba(0, 0, 0, 0.7), 0 0 30px rgba(16, 185, 129, 0.15);
}
.box h3{
  margin:0 0 16px;
  font-size:19px;
  font-weight:800;
  color:#F5C518;
}
.swatches{
  display:flex;
  gap:16px;
  justify-content:center;
}
.swatch{
  width:56px;
  height:56px;
  border-radius:16px;
  border:3.5px solid #fff;
  cursor:pointer;
  box-shadow:0 8px 18px rgba(0, 0, 0, 0.5);
  transition:transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.swatch:hover{transform:scale(1.14)}
.opts{
  display:flex;
  gap:12px;
  justify-content:center;
  flex-wrap:wrap;
}
.opt{
  background:rgba(255, 255, 255, 0.06);
  border:1.5px solid rgba(255, 255, 255, 0.18);
  border-radius:16px;
  padding:14px 20px;
  cursor:pointer;
  font-weight:800;
  font-size:15px;
  flex:1 1 calc(50% - 12px);
  min-width:140px;
  transition:all 0.2s ease;
}
.opt:hover{
  background:rgba(16, 185, 129, 0.2);
  border-color:#10B981;
  transform:translateY(-2px);
  box-shadow:0 8px 20px rgba(16, 185, 129, 0.25);
}
.opt small{
  display:block;
  font-weight:500;
  opacity:0.8;
  font-size:11px;
  margin-top:5px;
  color:#94a3b8;
}
#overlay h2{
  font-size:32px;
  margin:0;
  background:linear-gradient(135deg, #FFE066, #F5C518, #E4342C);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  filter:drop-shadow(0 4px 12px rgba(0, 0, 0, 0.8));
  text-align:center;
}
#overlay p{
  margin:0;
  font-size:14px;
  opacity:0.9;
  color:#cbd5e1;
}
#standings{
  margin:8px 0;
  padding:0;
  list-style:none;
  background:rgba(15, 23, 42, 0.6);
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  border:1px solid rgba(255, 255, 255, 0.12);
  border-radius:16px;
  min-width:260px;
  box-shadow:0 10px 30px rgba(0, 0, 0, 0.4);
  overflow:hidden;
}
#standings li{
  padding:10px 18px;
  font-size:14px;
  font-weight:700;
  border-bottom:1px solid rgba(255, 255, 255, 0.08);
  display:flex;
  justify-content:space-between;
}
#standings li:first-child{color:#F5C518;font-weight:900}
#standings li:last-child{border-bottom:none;color:#f87171}

.fly{
  position:fixed;
  z-index:99;
  pointer-events:none;
  margin:0;
}
#toast{
  position:absolute;
  left:50%;
  top:42%;
  transform:translateX(-50%);
  background:rgba(15, 23, 42, 0.92);
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  border:1.5px solid rgba(255, 255, 255, 0.2);
  padding:12px 24px;
  border-radius:999px;
  font-weight:800;
  font-size:13.5px;
  opacity:0;
  transition:opacity 0.3s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  z-index:90;
  pointer-events:none;
  max-width:90%;
  text-align:center;
  box-shadow:0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(245, 197, 24, 0.3);
  color:#fff;
}
#toast.on{opacity:1;transform:translateX(-50%) translateY(-6px)}

@media (max-height: 720px) {
  :root {
    --card-w: clamp(70px, 11vw, 86px);
    --card-h: clamp(105px, 16.5vw, 128px);
  }
  .pbacks { height: 28px; }
  .pbacks .back { width: 19px; height: 28px; }
  .fanWrap { height: 42px; }
  #hand { min-height: 130px; padding-top: 18px; }
  #table { min-height: 130px; gap: 20px; padding: 10px 16px; }
  #arena { grid-template-columns: 78px minmax(0, 1fr) 78px; }
  .pbox.side { width: 78px; padding: 6px 4px; }
  #controls button { min-height: 42px; padding: 10px 6px; font-size: 13px; }
}
</style>
</head>
<body>
<div id="app">
  <header>
    <div class="logo-wrap">
      <div class="logo">UNO</div>
      <span class="logo-tag">PRO ARENA</span>
    </div>
    <div class="hud">
      <span class="pill" id="modePill"></span>
      <span class="pill">Warna <span class="dot" id="colorDot"></span></span>
    </div>
  </header>
  <div id="arena">
    <div id="seatTop" class="seat"></div>
    <div id="seatLeft" class="seat"></div>
    <div id="table">
      <div class="pileWrap"><div id="deck"></div><div class="pileLabel">AMBIL</div><span id="deckCount"></span></div>
      <div class="pileWrap"><div id="discard"><span id="stackBadge"></span></div><div class="pileLabel">KARTU ATAS</div></div>
    </div>
    <div id="seatRight" class="seat"></div>
    <div id="seatBottom" class="seat"></div>
  </div>
  <div id="msg"></div>
  <div id="handWrap"><div id="hand"></div></div>
  <div id="controls">
    <button id="btnUno" disabled>UNO!</button>
    <button id="btnPass" disabled>LEWATI</button>
    <button id="btnRestart" disabled>ULANGI</button>
  </div>
  <div id="help">Ketuk kartu → pilih · ketuk lagi → main · ketuk deck → ambil</div>
  <div id="setup">
    <div class="box">
      <h3 id="setupTitle">Pilih jumlah AI</h3>
      <div class="opts" id="setupOpts"></div>
    </div>
  </div>
  <div id="modal">
    <div class="box">
      <h3 id="modalTitle">Pilih warna</h3>
      <div class="swatches">
        <div class="swatch" data-c="R"></div>
        <div class="swatch" data-c="Y"></div>
        <div class="swatch" data-c="G"></div>
        <div class="swatch" data-c="B"></div>
      </div>
    </div>
  </div>
  <div id="overlay">
    <h2 id="overTitle"></h2>
    <p id="overSub"></p>
    <ol id="standings"></ol>
    <p>Tekan ULANGI untuk bermain lagi.</p>
  </div>
  <div id="toast"></div>
</div>
<script>
(function(){
"use strict";
var CLASSIC={R:'#E4342C',Y:'#F5C518',G:'#2E9E44',B:'#1F7ACD'};
var MERCY={R:'#D32F2F',Y:'#F2C200',G:'#2E8B3D',B:'#1E63B6'};
var DARK={R:'#FF2E9A',Y:'#FF9F1C',G:'#00C2A8',B:'#8A3FFC'};
var WILDORDER=['R','B','G','Y'];
var state=null,sel=[],pendingWild=null,busy=false,setupStep=0,setupAI=1,gameId=0,aiTimer=null;

function pal(){if(!state)return CLASSIC;if(state.mode==='flip'&&state.side==='dark')return DARK;if(state.mode==='mercy')return MERCY;return CLASSIC;}
function face(card){if(state.mode==='flip'){return state.side==='light'?card.light:card.dark;}return card;}
function isWild(r){return['W','W2','W4','W6','W10','WR4','WC','CR'].indexOf(r)>=0;}
function drawValue(r){return r==='D1'?1:r==='D2'?2:r==='D4'?4:r==='D5'?5:r==='W2'?2:r==='W4'?4:r==='W6'?6:r==='W10'?10:r==='WR4'?4:0;}
function isNum(r){return/^[0-9]$/.test(r);}

function buildDeck(mode){
  var d=[],id=0,c,i,r;
  function push(o){o.id=id++;d.push(o);}
  if(mode==='flip'){
    var L=[],D=[];
    function mk(arr,c,r){arr.push({c:c,r:r});}
    for(c of['R','Y','G','B']){
      for(i=1;i<=9;i++){mk(L,c,String(i));mk(L,c,String(i));mk(D,c,String(i));mk(D,c,String(i));}
      for(r of['D1','R','S','F']){mk(L,c,r);mk(L,c,r);}
      for(r of['D5','R','SE','F']){mk(D,c,r);mk(D,c,r);}
    }
    for(i=0;i<4;i++){mk(L,'W','W');mk(L,'W','W2');mk(D,'W','W');mk(D,'W','WC');}
    for(i=0;i<L.length;i++){push({light:L[i],dark:D[i]});}
    return d;
  }
  if(mode==='mercy'){
    for(c of['R','Y','G','B']){
      push({c:c,r:'0'});
      for(i=1;i<=9;i++){push({c:c,r:String(i)});push({c:c,r:String(i)});}
      for(r of['S','R','D2','D4','SE','DA']){for(i=0;i<3;i++)push({c:c,r:r});}
    }
    for(i=0;i<4;i++){push({c:'W',r:'W'});push({c:'W',r:'WR4'});push({c:'W',r:'W6'});push({c:'W',r:'W10'});push({c:'W',r:'CR'});}
    return d;
  }
  for(c of['R','Y','G','B']){
    push({c:c,r:'0'});
    for(i=1;i<=9;i++){push({c:c,r:String(i)});push({c:c,r:String(i)});}
    for(r of['S','R','D2']){push({c:c,r:r});push({c:c,r:r});}
  }
  for(i=0;i<4;i++){push({c:'W',r:'W'});push({c:'W',r:'W4'});}
  return d;
}

function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function top(){return state.discard[state.discard.length-1];}
function isActive(i){var p=state.players[i];return!p.out&&p.rank===null;}
function active(){return state.players.map(function(p,i){return i;}).filter(isActive);}
function nextIdx(from,steps){
  var n=state.players.length,idx=from;
  if(!active().length)return from;
  for(var s=0;s<steps;s++){for(var k=0;k<n;k++){idx=(idx+state.dir+n)%n;if(isActive(idx))break;}}
  return idx;
}
function clearTimer(){if(aiTimer){clearTimeout(aiTimer);aiTimer=null;}}

function newGame(mode,aiCount){
  gameId++;clearTimer();
  var players=[{name:'Kamu',hand:[],isAI:false,out:false,rank:null}];
  for(var i=0;i<aiCount;i++)players.push({name:'AI '+(i+1),hand:[],isAI:true,out:false,rank:null});
  state={mode:mode,players:players,deck:shuffle(buildDeck(mode)),discard:[],color:'R',side:'light',turn:0,dir:1,stack:0,stackLast:0,over:false,winner:null,loser:null,uno:{},drawn:false,drawnId:null,finishOrder:[],eliminated:[],retired:[],ranking:null};
  for(var k=0;k<7;k++)players.forEach(function(p){p.hand.push(state.deck.pop());});
  var first=state.deck.pop();
  while(!isNum(face(first).r)){state.deck.unshift(first);first=state.deck.pop();}
  state.discard.push(first);state.color=face(first).c;
  sel=[];busy=false;pendingWild=null;
  document.getElementById('setup').style.display='none';
  document.getElementById('modal').style.display='none';
  document.getElementById('overlay').style.display='none';
  render();setMsg('Giliranmu! Cocokkan warna atau angka kartu atas.');
}

function label(r){
  if(r==='S'||r==='SE')return'⊘';
  if(r==='R')return'⇄';
  if(r==='F')return'F';
  if(r==='DA')return'DA';
  if(r==='CR')return'CR';
  if(r==='WC')return'W';
  if(r==='WR4')return'+4';
  if(r==='W')return'W';
  if(r==='D1')return'+1';if(r==='D2')return'+2';if(r==='D4')return'+4';if(r==='D5')return'+5';
  if(r==='W2')return'+2';if(r==='W4')return'+4';if(r==='W6')return'+6';if(r==='W10')return'+10';
  return r;
}
function mini(x,y,rot,fill,stroke){return'<g transform="translate('+x+' '+y+') rotate('+rot+')"><rect x="-9" y="-13" width="18" height="26" rx="3" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/></g>';}
function sadMini(x,y,rot,fill){return'<g transform="translate('+x+' '+y+') rotate('+rot+')"><rect x="-10" y="-13" width="20" height="26" rx="4" fill="'+fill+'" stroke="#111" stroke-width="1.5"/><circle cx="-4" cy="-4" r="1.6" fill="#111"/><circle cx="4" cy="-4" r="1.6" fill="#111"/><path d="M-5 6 Q0 1 5 6" stroke="#111" stroke-width="1.6" fill="none"/></g>';}
function drawCluster(n,P,wild,solid){
  var pos=[[40,62,-14],[60,62,14],[40,84,-8],[60,84,8],[50,73,0],[34,73,-20],[66,73,20],[45,95,-12],[55,95,12],[50,52,0]];
  var s='';for(var i=0;i<n;i++){var p=pos[i%pos.length];var fill=wild?P[WILDORDER[i%4]]:(solid||'#fff');s+=mini(p[0],p[1],p[2],fill,'#fff');}
  return s;
}
function centerSVG(f,fill,stroke,P){
  var r=f.r;
  if(isNum(r)){
    var u=(r==='6'||r==='9')?'<line x1="38" y1="102" x2="62" y2="102" stroke="'+stroke+'" stroke-width="4"/>':'';
    return'<text x="50" y="94" text-anchor="middle" font-size="58" font-weight="900" fill="'+fill+'" stroke="'+stroke+'" stroke-width="3" paint-order="stroke" font-family="Arial Black,Arial,sans-serif">'+r+'</text>'+u;
  }
  if(r==='S'||r==='SE'){
    var all=r==='SE'?'<text x="50" y="112" text-anchor="middle" font-size="12" font-weight="900" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1">ALL</text>':'';
    return'<circle cx="50" cy="75" r="24" fill="none" stroke="'+fill+'" stroke-width="7"/><line x1="34" y1="91" x2="66" y2="59" stroke="'+fill+'" stroke-width="7"/>'+all;
  }
  if(r==='R')return'<text x="50" y="92" text-anchor="middle" font-size="52" font-weight="900" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2" paint-order="stroke">⇄</text>';
  if(r==='F')return'<path d="M32 62 h26 v-10 l16 16 -16 16 v-10 h-26 z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/><path d="M68 92 h-26 v10 l-16 -16 16 -16 v10 h26 z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2" opacity=".85"/>';
  if(r==='DA'){var s='';for(var i=0;i<5;i++){s+=mini(34+i*8,75,-30+i*15,'#fff',fill);}return s;}
  if(r==='D1')return mini(50,75,-10,P[f.c]||fill,'#fff');
  if(r==='D2'||r==='W2')return mini(42,75,-12,r==='W2'?P.R:P[f.c],'#fff')+mini(58,75,12,r==='W2'?P.B:P[f.c],'#fff');
  if(r==='D4')return drawCluster(4,P,false,P[f.c]);
  if(r==='W4')return drawCluster(4,P,true);
  if(r==='W6')return drawCluster(6,P,true);
  if(r==='W10')return drawCluster(10,P,true);
  if(r==='WR4')return drawCluster(4,P,true)+'<text x="50" y="88" text-anchor="middle" font-size="40" font-weight="900" fill="#fff" stroke="#111" stroke-width="2" paint-order="stroke">⇄</text>';
  if(r==='CR')return sadMini(38,64,-14,P.R)+sadMini(62,64,14,P.B)+sadMini(38,86,-8,P.G)+sadMini(62,86,8,P.Y);
  if(r==='WC')return'<text x="50" y="92" text-anchor="middle" font-size="40" font-weight="900" fill="#fff" stroke="#111" stroke-width="2" paint-order="stroke">W</text>';
  return'';
}
function wildOval(P){
  return'<g transform="rotate(-28 50 75)">'+
    '<path d="M50 75 L50 25 A32 50 0 0 1 82 75 Z" fill="'+P.R+'"/>'+
    '<path d="M50 75 L82 75 A32 50 0 0 1 50 125 Z" fill="'+P.B+'"/>'+
    '<path d="M50 75 L50 125 A32 50 0 0 1 18 75 Z" fill="'+P.G+'"/>'+
    '<path d="M50 75 L18 75 A32 50 0 0 1 50 25 Z" fill="'+P.Y+'"/>'+
    '<ellipse cx="50" cy="75" rx="32" ry="50" fill="none" stroke="#fff" stroke-width="2"/></g>';
}
function rPlain(r){return r==='W'||r==='WC';}
function cardSVG(card){
  var f=face(card),mode=state.mode,dark=mode==='flip'&&state.side==='dark',mercy=mode==='mercy';
  var P=pal(),wild=isWild(f.r),bg=wild?'#111':P[f.c];
  var border=(dark||mercy)?'#111':'#fff';
  var ovalFill=(dark||mercy)?'none':'#fff';
  var ovalStroke=(dark||mercy)?'#fff':'none';
  var fill=(dark||mercy)?(dark?'#111':'#fff'):P[f.c];
  var stroke=(dark||mercy)?(dark?'#fff':'#111'):'#111';
  var s='<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" aria-label="'+label(f.r)+'">';
  s+='<rect width="100" height="150" rx="10" fill="'+border+'"/>';
  s+='<rect x="4" y="4" width="92" height="142" rx="7" fill="'+bg+'"/>';
  if(mercy){s+='<path d="M10 30 L30 12 M70 140 L90 120 M12 110 L26 96 M76 40 L90 26" stroke="rgba(255,255,255,.18)" stroke-width="2"/>';}
  if(wild&&rPlain(f.r)){s+=wildOval(P);}
  else{s+='<ellipse cx="50" cy="75" rx="32" ry="50" transform="rotate(-28 50 75)" fill="'+ovalFill+'" stroke="'+ovalStroke+'" stroke-width="3"/>';}
  s+=centerSVG(f,fill,stroke,P);
  var corner='<text x="0" y="0" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" stroke="#111" stroke-width="1" paint-order="stroke">'+label(f.r)+'</text>';
  if(f.r==='6'||f.r==='9')corner+='<line x1="-6" y1="4" x2="6" y2="4" stroke="#fff" stroke-width="2"/>';
  s+='<g transform="translate(15 20)">'+corner+'</g><g transform="rotate(180 50 75)"><g transform="translate(15 20)">'+corner+'</g></g>';
  if(mode==='flip'){s+='<text x="84" y="14" text-anchor="end" font-size="8" font-weight="900" fill="'+(dark?'#fff':'#111')+'">FLIP</text>';}
  if(mercy){s+='<text x="84" y="14" text-anchor="end" font-size="7" font-weight="900" fill="#fff">NO MERCY</text>';}
  s+='</svg>';
  return s;
}
function backSVG(){
  var mode=state?state.mode:'classic';
  var s='<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="150" rx="10" fill="#fff"/><rect x="4" y="4" width="92" height="142" rx="7" fill="#111"/>';
  s+='<ellipse cx="50" cy="75" rx="30" ry="48" transform="rotate(-28 50 75)" fill="#E4342C"/>';
  s+='<text x="50" y="86" text-anchor="middle" font-size="30" font-weight="900" font-style="italic" fill="#F5C518" stroke="#111" stroke-width="2" paint-order="stroke" transform="rotate(-28 50 75)">UNO</text>';
  if(mode==='mercy')s+='<text x="50" y="118" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">NO MERCY</text>';
  if(mode==='flip')s+='<text x="50" y="118" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">FLIP</text>';
  s+='</svg>';return s;
}
function cardEl(card){var el=document.createElement('div');el.className='card';el.innerHTML=cardSVG(card);return el;}

function seatPos(i){var n=state.players.length;if(i===0)return'bottom';if(n===2)return'top';if(n===3)return i===1?'left':'right';return i===1?'left':i===2?'top':'right';}
function seatElId(i){var pos=seatPos(i);return'seat'+pos.charAt(0).toUpperCase()+pos.slice(1);}
function seatHTML(i){
  var p=state.players[i],pos=seatPos(i);
  var cls='pbox '+pos+(pos==='left'||pos==='right'?' side':'')+(state.turn===i&&isActive(i)?' turn':'')+(p.out?' out':'')+(p.rank!==null?' finished':'');
  var badge=p.rank!==null?'<span class="badge">SELESAI #'+p.rank+'</span>':p.out?'<span class="badge out">GUGUR</span>':'';
  var backs='';
  if(isActive(i)&&i>0){
    var n=Math.min(p.hand.length,pos==='top'?7:6);backs='<div class="pbacks">';
    for(var b=0;b<n;b++)backs+='<div class="back">'+backSVG()+'</div>';
    backs+='</div>';
    if(pos==='left'||pos==='right')backs='<div class="fanWrap">'+backs+'</div>';
  }
  return'<div class="'+cls+'"><div class="pname">'+p.name+'</div>'+backs+'<div class="pcount">'+p.hand.length+' kartu</div>'+badge+'</div>';
}
function render(){
  if(!state)return;
  document.getElementById('modePill').textContent=state.mode==='mercy'?'NO MERCY':state.mode==='flip'?'FLIP · '+(state.side==='light'?'TERANG':'GELAP'):'KLASIK';
  document.getElementById('colorDot').style.background=pal()[state.color]||'#fff';
  document.getElementById('deck').innerHTML=backSVG();
  document.getElementById('deckCount').textContent=state.deck.length;
  ['seatTop','seatLeft','seatRight','seatBottom'].forEach(function(id){document.getElementById(id).innerHTML='';});
  for(var i=0;i<state.players.length;i++)document.getElementById(seatElId(i)).innerHTML=seatHTML(i);
  var d=document.getElementById('discard');d.innerHTML='<span id="stackBadge"></span>';d.appendChild(cardEl(top()));
  var sb=document.getElementById('stackBadge');if(state.stack>0){sb.style.display='block';sb.textContent='+'+state.stack;}else sb.style.display='none';
  var h=document.getElementById('hand');h.innerHTML='';
  if(isActive(0)){
    state.players[0].hand.forEach(function(card,idx){
      var el=cardEl(card);
      if(sel.indexOf(idx)>=0)el.classList.add('sel');
      if(state.turn===0&&!canPlay(card,0))el.classList.add('dim');
      el.addEventListener('click',function(){if(state.turn!==0||busy||state.over)return;if(sel.indexOf(idx)>=0)playSelected();else toggleSel(idx);});
      h.appendChild(el);
    });
  }else{
    var note=document.createElement('div');note.className='doneNote';
    note.innerHTML=(state.players[0].rank!==null?'KAMU SELESAI · #'+state.players[0].rank:'KAMU GUGUR')+'<small>AI lanjut sampai pemain terakhir.</small>';
    h.appendChild(note);
  }
  updateButtons();
}
function toggleSel(idx){
  if(!state||state.turn!==0||busy||state.over||!isActive(0))return;
  var card=state.players[0].hand[idx];
  if(state.drawn&&card.id!==state.drawnId){toast('Setelah ambil, hanya kartu baru yang boleh dimainkan.');return;}
  var i=sel.indexOf(idx);
  if(i>=0)sel.splice(i,1);
  else{var r=face(card).r;if(sel.length&&face(state.players[0].hand[sel[0]]).r!==r)sel=[idx];else sel.push(idx);}
  render();
}
function selectionLegal(){
  if(!state||!sel.length||!isActive(0))return false;
  var cards=sel.map(function(i){return state.players[0].hand[i];});
  if(cards.some(function(c){return!c;}))return false;
  var r=face(cards[0]).r;
  if(!cards.every(function(c){return face(c).r===r;}))return false;
  if(state.drawn&&cards.some(function(c){return c.id!==state.drawnId;}))return false;
  return cards.some(function(c){return canPlay(c,0);});
}
function canPlay(card,pi){
  var f=face(card),t=face(top());
  if(state.stack>0)return state.mode==='mercy'&&drawValue(f.r)>0&&drawValue(f.r)>=state.stackLast;
  if(f.r==='W4'||(state.mode==='flip'&&f.r==='W2')){
    var hand=state.players[pi==null?state.turn:pi].hand;
    return!hand.some(function(c){var g=face(c);return g.c===state.color&&!isWild(g.r);});
  }
  return isWild(f.r)||f.c===state.color||f.r===t.r;
}
function updateButtons(){
  var my=!!state&&state.turn===0&&!busy&&!state.over&&isActive(0);
  document.getElementById('btnUno').disabled=!(my&&state.players[0].hand.length===2);
  document.getElementById('btnPass').disabled=!(my&&state.drawn&&state.stack===0);
  document.getElementById('btnRestart').disabled=!state||busy;
  var deck=document.getElementById('deck');deck.style.opacity=my?'1':'.55';deck.style.cursor=my?'pointer':'default';
}
function setMsg(t){document.getElementById('msg').textContent=t;}
function toast(t){var el=document.getElementById('toast');el.textContent=t;el.classList.add('on');setTimeout(function(){el.classList.remove('on');},1700);}

function flyOne(fromEl,toEl,card,delay,done){
  if(!fromEl||!toEl){done&&done();return;}
  var a=fromEl.getBoundingClientRect(),b=toEl.getBoundingClientRect();
  var clone=cardEl(card);clone.classList.add('fly');clone.style.left=a.left+'px';clone.style.top=a.top+'px';
  document.body.appendChild(clone);
  if(typeof clone.animate!=='function'){clone.remove();done&&done();return;}
  var an=clone.animate([{transform:'translate(0,0)'},{transform:'translate('+(b.left-a.left)+'px,'+(b.top-a.top)+'px) rotate(8deg)'}],{duration:340,delay:delay||0,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
  an.onfinish=function(){clone.remove();done&&done();};
}
function flyMany(items,done){
  if(!items.length){done&&done();return;}
  var left=items.length;
  items.forEach(function(it){flyOne(it.from,it.to,it.card,it.delay,function(){left--;if(left===0)done&&done();});});
}
function animateDraw(cards,pi,done){
  if(!cards.length){done&&done(cards);return;}
  var deck=document.getElementById('deck'),items=[];
  if(pi===0&&isActive(0)){
    var h=document.getElementById('hand');var start=Math.max(0,h.children.length-cards.length);
    cards.forEach(function(c,i){var to=h.children[start+i]||h;items.push({from:deck,to:to,card:c,delay:Math.min(i*60,300)});if(to&&to.style)to.style.visibility='hidden';});
  }else{
    var target=document.getElementById(seatElId(pi))||deck;
    cards.forEach(function(c,i){items.push({from:deck,to:target,card:c,delay:Math.min(i*60,300)});});
  }
  flyMany(items,function(){if(pi===0){var h=document.getElementById('hand');for(var i=0;i<h.children.length;i++){if(h.children[i].style)h.children[i].style.visibility='';}}done&&done(cards);});
}
function animatePlay(cards,done){
  if(!cards.length){done&&done();return;}
  var h=document.getElementById('hand'),d=document.getElementById('discard'),items=[];
  sel.forEach(function(idx,i){var from=h.children[idx]||h;items.push({from:from,to:d,card:cards[i],delay:i*70});if(from&&from.style)from.style.visibility='hidden';});
  flyMany(items,done);
}
function reshuffle(){
  var pool=state.discard.slice(0,-1).concat(state.retired||[]);
  if(!pool.length)return;
  var t=state.discard.pop();state.deck=shuffle(pool);state.discard=[t];state.retired=[];
}
function eliminate(pi){
  var p=state.players[pi];if(p.out)return;
  p.out=true;state.eliminated.push(pi);state.retired=state.retired.concat(p.hand);p.hand=[];
  toast(p.name+' kena MERCY! Gugur.');
  if(active().length<=1)finishRound();
}
function drawCards(pi,n){
  var taken=[];for(var i=0;i<n;i++){if(!state.deck.length)reshuffle();if(!state.deck.length)break;var c=state.deck.pop();state.players[pi].hand.push(c);taken.push(c);if(state.mode==='mercy'&&state.players[pi].hand.length>=25){eliminate(pi);break;}}
  return taken;
}
function drawUntil(pi){
  var taken=[];for(var g=0;g<200;g++){var t=drawCards(pi,1);if(!t.length)break;taken.push(t[0]);if(state.over||state.players[pi].out)break;if(canPlay(t[0],pi))break;}
  return taken;
}
function markFinish(pi){
  var p=state.players[pi];if(p.rank!==null)return;
  p.rank=state.finishOrder.length+1;state.finishOrder.push(pi);
  toast(p.name+' selesai · peringkat #'+p.rank);
  if(active().length<=1)finishRound();
}
function finishRound(){
  if(state.over)return;
  clearTimer();state.over=true;busy=false;
  document.getElementById('toast').classList.remove('on');
  var order=state.finishOrder.slice();
  active().forEach(function(i){order.push(i);});
  state.eliminated.slice().reverse().forEach(function(i){order.push(i);});
  state.players.forEach(function(p,i){if(order.indexOf(i)<0)order.push(i);});
  state.ranking=order;
  order.forEach(function(i,k){state.players[i].rank=k+1;});
  state.winner=order[0];state.loser=order[order.length-1];
  render();
  var win=state.players[state.winner];
  document.getElementById('overTitle').textContent=state.winner===0?'🎉 KAMU MENANG!':win.name+' MENANG';
  document.getElementById('overSub').textContent='Kamu peringkat #'+state.players[0].rank+' · Terakhir: '+state.players[state.loser].name;
  var ol=document.getElementById('standings');ol.innerHTML='';
  order.forEach(function(i,k){var li=document.createElement('li');li.textContent=(k+1)+'. '+state.players[i].name+(k===order.length-1?' · terakhir':'');ol.appendChild(li);});
  document.getElementById('overlay').style.display='flex';
}
function advance(pi){state.turn=nextIdx(pi,1);state.drawn=false;state.drawnId=null;sel=[];render();schedule();}
function drawHuman(){
  if(!state||state.turn!==0||busy||state.over||!isActive(0))return;
  busy=true;updateButtons();
  var wasStack=state.stack,taken;
  if(wasStack>0){state.stack=0;state.stackLast=0;taken=drawCards(0,wasStack);}
  else if(state.mode==='mercy'){taken=drawUntil(0);}
  else{taken=drawCards(0,1);}
  state.drawn=true;state.drawnId=taken.length?taken[taken.length-1].id:null;
  render();
  animateDraw(taken,0,function(){
    busy=false;
    if(state.over){render();return;}
    if(state.players[0].out){advance(0);return;}
    if(wasStack>0){toast('Kamu ambil +'+wasStack);advance(0);return;}
    var last=taken[taken.length-1];
    if(last&&canPlay(last,0)){setMsg('Kartu baru bisa dimainkan. Ketuk kartu itu, atau LEWATI.');render();}
    else advance(0);
  });
}
function bestColor(pi){var count={R:0,Y:0,G:0,B:0};state.players[pi].hand.forEach(function(c){var f=face(c);if(count[f.c]!==undefined)count[f.c]++;});var b='R',m=-1;for(var k in count)if(count[k]>m){m=count[k];b=k;}return b;}
function bestSwapTarget(pi){
  var a=active().filter(function(i){return i!==pi;});
  if(!a.length)return null;
  a.sort(function(x,y){return state.players[x].hand.length-state.players[y].hand.length;});
  return a[0];
}
function applyMercyNumbers(pi,f){
  if(state.mode!=='mercy'||!isActive(pi)||state.players[pi].hand.length===0)return;
  if(f.r==='7'){
    var t=bestSwapTarget(pi);
    if(t!==null){var tmp=state.players[pi].hand;state.players[pi].hand=state.players[t].hand;state.players[t].hand=tmp;toast('7: '+state.players[pi].name+' tukar tangan dengan '+state.players[t].name);}
  }else if(f.r==='0'){
    var a=active();if(a.length>1){var hands=a.map(function(i){return state.players[i].hand;});for(var k=0;k<a.length;k++){var to=(k+state.dir+a.length)%a.length;state.players[a[to]].hand=hands[k];}toast('0: semua tangan bergeser!');}
  }
}
function roulette(target){
  var color=bestColor(target),guard=0;
  toast(state.players[target].name+' roulette: cari '+color);
  while(guard++<200){var t=drawCards(target,1);if(!t.length||state.over||state.players[target].out)break;var f=face(t[0]);if(f.c===color&&!isWild(f.r))break;}
  state.color=color;
}
function commitPlay(pi,cards,chosenColor){
  if(!state||state.over)return;
  var p=state.players[pi];
  var faces=cards.map(function(c){return face(c);});
  var drawTotal=0,flips=0,skips=0,reverses=0,hasSE=false,hasDA=false,hasWC=false,hasCR=false,hasWR4=false;
  faces.forEach(function(f){drawTotal+=drawValue(f.r);if(f.r==='F')flips++;if(f.r==='S')skips++;if(f.r==='R')reverses++;if(f.r==='SE')hasSE=true;if(f.r==='DA')hasDA=true;if(f.r==='WC')hasWC=true;if(f.r==='CR')hasCR=true;if(f.r==='WR4')hasWR4=true;});
  var daCards=cards.filter(function(c){return face(c).r==='DA';});
  cards.forEach(function(c){var ix=p.hand.indexOf(c);if(ix>=0)p.hand.splice(ix,1);if(face(c).r!=='DA')state.discard.push(c);});
  var lastF=faces[faces.length-1];
  if(flips%2){
    state.side=state.side==='light'?'dark':'light';
    state.discard.reverse();
    state.color=face(top()).c;
    toast('FLIP! Sisi '+(state.side==='light'?'terang':'gelap'));
  }else if(isWild(lastF.r)&&!hasCR){state.color=chosenColor||bestColor(pi);}
  else if(lastF.c!=='W'){state.color=lastF.c;}
  if(hasDA){
    var col=state.color,kept=[];
    p.hand.forEach(function(c){if(face(c).c===col)state.discard.push(c);else kept.push(c);});
    p.hand=kept;daCards.forEach(function(c){state.discard.push(c);});
  }
  applyMercyNumbers(pi,lastF);
  if(p.hand.length===1){if(pi===0&&!state.uno[0]){toast('Lupa UNO! +2');drawCards(0,2);}else if(p.isAI){state.uno[pi]=true;toast(p.name+': UNO!');}}
  state.uno[pi]=false;state.drawn=false;state.drawnId=null;
  if(state.over)return;
  if(p.hand.length===0)markFinish(pi);
  if(state.over)return;
  if(hasWR4||reverses%2){state.dir*=-1;}
  if(hasCR){
    var targetR=nextIdx(pi,1);roulette(targetR);
    if(!state.over)state.turn=nextIdx(targetR,1);
  }else if(hasWC){
    var targetC=nextIdx(pi,1),colC=state.color,guard=0;
    while(guard++<200){var t=drawCards(targetC,1);if(!t.length||state.over||state.players[targetC].out)break;if(face(t[0]).c===colC)break;}
    if(!state.over)state.turn=nextIdx(targetC,1);
  }else if(drawTotal>0){
    if(state.mode==='mercy'){
      state.stack+=drawTotal;state.stackLast=drawValue(lastF.r);state.turn=nextIdx(pi,1);
    }else{
      var targetD=nextIdx(pi,1);drawCards(targetD,drawTotal);toast(state.players[targetD].name+' ambil +'+drawTotal);
      if(!state.over)state.turn=nextIdx(targetD,1);
    }
  }else if(hasSE){state.turn=isActive(pi)?pi:nextIdx(pi,1);}
  else if(hasWR4||reverses%2){state.turn=nextIdx(pi,active().length===2&&isActive(pi)?2:1);}
  else if(skips>0){state.turn=nextIdx(pi,1+skips);}
  else state.turn=nextIdx(pi,1);
  sel=[];
  if(active().length<=1){finishRound();return;}
  render();schedule();
}
function schedule(){
  if(!state||state.over)return;
  if(!isActive(0))setMsg('Kamu sudah selesai. AI lanjut...');
  if(state.players[state.turn].isAI&&isActive(state.turn)){
    var id=gameId;clearTimer();aiTimer=setTimeout(function(){aiStep(id);},750);
  }else if(state.turn===0&&isActive(0)){
    setMsg(state.stack>0?('Stack +'+state.stack+'! Tumpuk ≥'+state.stackLast+' atau ambil deck.'):'Giliranmu.');
  }
}
function chooseMove(pi){
  var p=state.players[pi];
  var playable=p.hand.map(function(c,i){return{c:c,i:i};}).filter(function(x){return canPlay(x.c,pi);});
  if(!playable.length)return null;
  var pick;
  if(state.stack>0){playable.sort(function(a,b){return drawValue(face(b.c).r)-drawValue(face(a.c).r);});pick=playable[0];}
  else{
    var act=playable.filter(function(x){return['S','R','SE','D2','D4','W4','W6','W10','WR4','CR','F'].indexOf(face(x.c).r)>=0;});
    pick=act.length?act[0]:playable[0];
  }
  var r=face(pick.c).r;
  var group=playable.filter(function(x){return face(x.c).r===r;}).map(function(x){return x.c;});
  var color=isWild(r)?bestColor(pi):null;
  return{cards:group,color:color};
}
function aiDraw(pi,n,cb){var taken=drawCards(pi,n);render();animateDraw(taken,pi,function(){cb&&cb(taken);});}
function aiStep(id){
  if(id!==gameId||!state||state.over||!state.players[state.turn].isAI||!isActive(state.turn))return;
  var pi=state.turn,mv=chooseMove(pi);
  if(!mv){
    if(state.stack>0){var n=state.stack;state.stack=0;state.stackLast=0;aiDraw(pi,n,function(){if(state.over)return;if(state.players[pi].out){advance(pi);return;}toast(state.players[pi].name+' ambil +'+n);advance(pi);});return;}
    var taken=state.mode==='mercy'?drawUntil(pi):drawCards(pi,1);
    render();
    animateDraw(taken,pi,function(){
      if(state.over)return;
      if(state.players[pi].out){advance(pi);return;}
      var last=taken[taken.length-1];
      if(last&&canPlay(last,pi))commitPlay(pi,[last],isWild(face(last).r)?bestColor(pi):null);
      else advance(pi);
    });
    return;
  }
  commitPlay(pi,mv.cards,mv.color);
}
function playSelected(){
  if(!selectionLegal()||busy)return;
  var cards=sel.map(function(i){return state.players[0].hand[i];});
  var lastF=face(cards[cards.length-1]);
  busy=true;updateButtons();
  animatePlay(cards,function(){
    busy=false;
    if(isWild(lastF.r)&&lastF.r!=='CR'){pendingWild={cards:cards};showModal();updateButtons();return;}
    commitPlay(0,cards,null);
  });
}
function showModal(){
  var P=pal();
  document.querySelectorAll('.swatch').forEach(function(s){s.style.background=P[s.getAttribute('data-c')];});
  document.getElementById('modal').style.display='flex';
}
function openSetup(){setupStep=0;renderSetup();document.getElementById('setup').style.display='flex';document.getElementById('overlay').style.display='none';}
function renderSetup(){
  var t=document.getElementById('setupTitle'),o=document.getElementById('setupOpts');o.innerHTML='';
  if(setupStep===0){
    t.textContent='Pilih jumlah AI';
    [1,2,3].forEach(function(n){
      var d=document.createElement('div');d.className='opt';
      d.innerHTML=n+' AI<small>total '+(n+1)+' pemain</small>';
      d.onclick=function(){setupAI=n;setupStep=1;renderSetup();};
      o.appendChild(d);
    });
  }else{
    t.textContent='Pilih mode UNO';
    [
      ['classic','Klasik','Warna asli · 108 kartu'],
      ['mercy','No Mercy','168 kartu · stacking · mercy'],
      ['flip','Flip','112 kartu · dua sisi']
    ].forEach(function(m){
      var d=document.createElement('div');d.className='opt';
      d.innerHTML=m[1]+'<small>'+m[2]+'</small>';
      d.onclick=function(){document.getElementById('setup').style.display='none';newGame(m[0],setupAI);};
      o.appendChild(d);
    });
  }
}
function restart(){if(!state){openSetup();return;}var mode=state.mode,n=state.players.length-1;document.getElementById('overlay').style.display='none';newGame(mode,n);}

// ── Event Listeners ──────────────────────────────────────────────────────────
document.querySelectorAll('.swatch').forEach(function(s){
  s.addEventListener('click',function(){
    document.getElementById('modal').style.display='none';
    var c=s.getAttribute('data-c');
    var cards=pendingWild&&pendingWild.cards;
    pendingWild=null;
    if(cards)commitPlay(0,cards,c);
  });
});
document.getElementById('btnUno').addEventListener('click',function(){
  if(state&&state.turn===0&&!busy&&!state.over&&isActive(0)&&state.players[0].hand.length===2){
    state.uno[0]=true;toast('UNO! 🃏');
  }
});
document.getElementById('btnPass').addEventListener('click',function(){
  if(state&&state.turn===0&&!busy&&!state.over&&isActive(0)&&state.drawn&&state.stack===0)advance(0);
});
document.getElementById('deck').addEventListener('click',drawHuman);
document.getElementById('btnRestart').addEventListener('click',function(){if(!busy)restart();});

// ── Boot ─────────────────────────────────────────────────────────────────────
openSetup();
})();
</script>
</body>
</html>`;

// ── Config ────────────────────────────────────────────────────────────────────
export const config = {
  name: "uno",
  alias: ["unogame", "game-uno", "kartu-uno"],
  category: "game",
  description: "🃏 UNO vs AI — Klasik · No Mercy · Flip! Mainkan langsung di WhatsApp.",
  usage: ".uno",
  example: ".uno",
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

// ── Handler ───────────────────────────────────────────────────────────────────
export async function handler(m, { sock }) {
  try {
    // ⚡ Kirim AIRich Meta AI interactive HTML
    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText: `🃏 MZKYZAK UNO — vs AI Rich Game\n🎮 Mode: Klasik · No Mercy · Flip\n👤 Player: ${m.pushName || "Player"}`,
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: UNO_INLINE_HTML,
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
      console.warn("[UNO AIRich Fallback]", errRich?.message);
    }

    // Fallback jika AIRich tidak tersedia
    if (!sentRich) {
      await m.reply(
        `🃏 *MZKYZAK UNO vs AI*\n` +
        `━━━━━━━━━━━━━━━━━━━━━\n` +
        `🎮 Mode: Klasik · No Mercy · Flip\n` +
        `👤 Player: *${m.pushName || "Player"}*\n\n` +
        `⚠️ Rich game tidak tersedia di perangkat ini.\n` +
        `Coba buka WhatsApp versi terbaru.`
      );
    }
  } catch (error) {
    console.error("[UNO ERROR]", error);
    await m.react("☢️");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}
