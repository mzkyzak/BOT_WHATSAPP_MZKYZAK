/**
 * tetris.js — MZKYZAK Tetris Touch Mini-App
 *
 * Menggunakan AIRich (mzkyzak-baileys built-in) untuk kirim HTML game
 * interaktif langsung ke WhatsApp (Meta AI interactive response style)
 * dan menyertakan link resmi WebApp.
 */

import { AIRich } from "mzkyzak";
import { tetrisManager } from "../../src/games/tetris/TetrisManager.js";
import te from "../../src/lib/mzkyzak-error.js";
import configEnv from "../../config.js";

function getBaseUrl() {
  return process.env.GAME_BASE_URL || configEnv.GAME_BASE_URL || "http://localhost:3000";
}

// ── TETRIS HTML5 TOUCH APP (meta-ai inline interactive HTML) ─────────────────
const TETRIS_INLINE_HTML = `<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
body{background:radial-gradient(ellipse at top,#0d1326,#05070e);min-height:100vh;padding:10px;font-family:'Segoe UI',Arial,sans-serif;color:#e2e8f0;overflow-x:hidden}
#app{width:100%;max-width:400px;margin:0 auto}
.title{text-align:center;font:900 22px 'Arial Black',Impact,sans-serif;color:#00f0ff;text-shadow:0 0 14px #00f0ffaa;letter-spacing:2px;margin-bottom:8px}
.hud{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}
.hud-card{background:rgba(18,25,45,.95);border:2px solid rgba(0,240,255,.3);border-radius:10px;padding:6px;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.5)}
.hud-label{font-size:10px;color:#8a9bb8;letter-spacing:1px;font-weight:bold}
.hud-val{font:900 18px monospace;color:#00f0ff;text-shadow:0 0 8px #00f0ffaa}
.main-layout{display:flex;gap:8px;margin-bottom:8px}
#canvas-wrap{position:relative;flex:1;border:3px solid rgba(0,240,255,.4);border-radius:12px;overflow:hidden;box-shadow:0 0 20px rgba(0,240,255,.15);background:#071a14}
canvas{display:block;width:100%;touch-action:none}
.sidebar{width:90px;display:flex;flex-direction:column;gap:8px}
.side-box{background:rgba(18,25,45,.95);border:2px solid rgba(0,240,255,.3);border-radius:10px;padding:6px;text-align:center}
.side-box canvas{width:70px;height:70px;margin:0 auto}
.controls{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:8px}
.btn{height:52px;background:linear-gradient(180deg,#1c2642,#0f1628);border:2px solid rgba(0,240,255,.4);border-radius:12px;color:#00f0ff;font-size:22px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 8px #0008,inset 0 1px rgba(255,255,255,.2);touch-action:manipulation}
.btn:active{background:#00f0ff;color:#05070e;transform:scale(.94)}
.btn.drop{font-size:26px;color:#ff3b30;border-color:rgba(255,59,48,.5)}
.action-row{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.act-btn{height:42px;border-radius:10px;border:2px solid;font:bold 13px sans-serif;cursor:pointer;touch-action:manipulation;color:#fff}
.btn-pause{background:linear-gradient(180deg,#8a6d08,#453502);border-color:#ffd000;color:#ffd000}
.btn-reset{background:linear-gradient(180deg,#0e6b37,#053018);border-color:#00f080;color:#00f080}
.msg{height:36px;display:flex;align-items:center;justify-content:center;background:rgba(18,25,45,.8);border:1px solid rgba(0,240,255,.2);border-radius:8px;font:bold 13px monospace;color:#00f0ff;margin-bottom:8px;text-align:center}
.overlay{position:absolute;inset:0;background:rgba(5,7,14,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;z-index:10;border-radius:10px}
.overlay.hidden{display:none}
.overlay h2{font-size:24px;color:#ff3b30;text-shadow:0 0 14px #ff3b30}
.overlay p{color:#cbd5e1;font-size:13px;text-align:center}
.overlay button{padding:10px 24px;background:#00f0ff;color:#05070e;border:none;border-radius:10px;font:900 15px sans-serif;cursor:pointer}
</style>
<div id="app">
  <div class="title">🧱 MZKYZAK TETRIS</div>
  <div class="hud">
    <div class="hud-card"><div class="hud-label">SCORE</div><div class="hud-val" id="score">0</div></div>
    <div class="hud-card"><div class="hud-label">LEVEL</div><div class="hud-val" id="level">1</div></div>
    <div class="hud-card"><div class="hud-label">LINES</div><div class="hud-val" id="lines">0</div></div>
  </div>
  <div class="main-layout">
    <div id="canvas-wrap">
      <canvas id="c"></canvas>
      <div class="overlay" id="overlay">
        <h2 id="ov-title">TETRIS TOUCH</h2>
        <p id="ov-msg">Sentuh MULAI untuk main!</p>
        <button id="ov-btn">▶ MULAI</button>
      </div>
    </div>
    <div class="sidebar">
      <div class="side-box">
        <div class="hud-label">NEXT</div>
        <canvas id="nc"></canvas>
      </div>
    </div>
  </div>
  <div class="msg" id="msg">Selamat Datang!</div>
  <div class="controls">
    <button class="btn" id="bl">◀</button>
    <button class="btn" id="brot">↻</button>
    <button class="btn" id="br">▶</button>
    <button class="btn" id="bd">▼</button>
    <button class="btn drop" id="bdrop">⏬</button>
  </div>
  <div class="action-row">
    <button class="act-btn btn-pause" id="bpause">⏸ JEDA</button>
    <button class="act-btn btn-reset" id="breset">🔄 RESET</button>
  </div>
</div>
<script>
(function(){
var COLS=10,ROWS=20;
var PIECES={
  I:{shape:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],color:'#00f0f0',dark:'#008b8b',light:'#bbfafa'},
  O:{shape:[[1,1],[1,1]],color:'#f0f000',dark:'#999900',light:'#fffa80'},
  T:{shape:[[0,1,0],[1,1,1],[0,0,0]],color:'#a000f0',dark:'#5c008b',light:'#e280ff'},
  S:{shape:[[0,1,1],[1,1,0],[0,0,0]],color:'#00f000',dark:'#008b00',light:'#80ff80'},
  Z:{shape:[[1,1,0],[0,1,1],[0,0,0]],color:'#f00000',dark:'#8b0000',light:'#ff8080'},
  J:{shape:[[1,0,0],[1,1,1],[0,0,0]],color:'#0040f0',dark:'#00208b',light:'#80a5ff'},
  L:{shape:[[0,0,1],[1,1,1],[0,0,0]],color:'#f0a000',dark:'#8b5c00',light:'#ffd080'}
};
var KEYS=Object.keys(PIECES);
var SPEEDS=[800,700,600,500,400,300,230,170,120,80];

var canvas=document.getElementById('c'),ctx=canvas.getContext('2d');
var nc=document.getElementById('nc'),nctx=nc.getContext('2d');
var CELL=22;
canvas.width=COLS*CELL;canvas.height=ROWS*CELL;
nc.width=70;nc.height=70;

var board,piece,next,x,y,score=0,level=1,lines=0,status='idle',dropTimer=null,ghostY=0;

function newBoard(){var b=[];for(var r=0;r<ROWS;r++){var row=[];for(var c=0;c<COLS;c++)row.push(null);b.push(row)}return b}
function randPiece(){var k=KEYS[Math.floor(Math.random()*KEYS.length)],p=PIECES[k];return{type:k,shape:p.shape.map(function(r){return r.slice()}),color:p.color,dark:p.dark,light:p.light}}

function spawn(){piece=next||randPiece();next=randPiece();x=Math.floor((COLS-piece.shape[0].length)/2);y=0;calcGhost();drawNext();if(collide(x,y,piece.shape)){status='gameover';clearInterval(dropTimer);showOverlay('💀 GAME OVER','Score: '+score.toLocaleString(),'🔄 Main Lagi')}}

function collide(px,py,shape){for(var r=0;r<shape.length;r++)for(var c=0;c<shape[r].length;c++)if(shape[r][c]){if(px+c<0||px+c>=COLS||py+r>=ROWS)return true;if(py+r>=0&&board[py+r][px+c])return true}return false}

function rotate(shape){var n=shape.length,rot=[];for(var r=0;r<n;r++){var row=[];for(var c=0;c<n;c++)row.push(shape[n-1-c][r]);rot.push(row)}return rot}

function calcGhost(){ghostY=y;while(!collide(x,ghostY+1,piece.shape))ghostY++}

function lock(){for(var r=0;r<piece.shape.length;r++)for(var c=0;c<piece.shape[r].length;c++)if(piece.shape[r][c]&&y+r>=0)board[y+r][x+c]={color:piece.color,dark:piece.dark,light:piece.light};clearLines();spawn()}

function clearLines(){var cleared=0;for(var r=ROWS-1;r>=0;r--){var full=true;for(var c=0;c<COLS;c++)if(!board[r][c]){full=false;break}if(full){board.splice(r,1);var nr=[];for(var k=0;k<COLS;k++)nr.push(null);board.unshift(nr);cleared++;r++}}if(cleared){lines+=cleared;var pts=[0,100,300,500,800];score+=pts[Math.min(cleared,4)]*level;level=Math.floor(lines/10)+1;clearInterval(dropTimer);dropTimer=setInterval(drop,SPEEDS[Math.min(level-1,9)]);document.getElementById('score').textContent=score.toLocaleString();document.getElementById('level').textContent=level;document.getElementById('lines').textContent=lines}}

function drop(){if(status!=='playing')return;if(!collide(x,y+1,piece.shape)){y++;calcGhost()}else lock();draw()}

function moveLeft(){if(status!=='playing')return;if(!collide(x-1,y,piece.shape)){x--;calcGhost();draw()}}
function moveRight(){if(status!=='playing')return;if(!collide(x+1,y,piece.shape)){x++;calcGhost();draw()}}
function rotatePiece(){if(status!=='playing')return;var rot=rotate(piece.shape);var kicks=[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0]];for(var i=0;i<kicks.length;i++){var dx=kicks[i][0],dy=kicks[i][1];if(!collide(x+dx,y+dy,rot)){piece.shape=rot;x+=dx;y+=dy;calcGhost();draw();return}}}
function softDrop(){if(status!=='playing')return;if(!collide(x,y+1,piece.shape)){y++;score+=1;calcGhost();draw()}}
function hardDrop(){if(status!=='playing')return;var d=0;while(!collide(x,y+1,piece.shape)){y++;d++}score+=d*2;lock();draw()}

function drawBlock(targetCtx,bx,by,cell,color,dark,light,ghost){var pad=1,cx=bx+pad,cy=by+pad,cs=cell-pad*2,r=Math.max(2,Math.floor(cell*.14));targetCtx.save();if(ghost){targetCtx.strokeStyle=color;targetCtx.lineWidth=1.5;targetCtx.setLineDash([3,3]);targetCtx.globalAlpha=.3;targetCtx.beginPath();targetCtx.strokeRect(cx,cy,cs,cs);targetCtx.restore();return}var g=targetCtx.createLinearGradient(cx,cy,cx,cy+cs);g.addColorStop(0,light||color);g.addColorStop(.5,color);g.addColorStop(1,dark||color);targetCtx.beginPath();targetCtx.rect(cx,cy,cs,cs);targetCtx.fillStyle=g;targetCtx.fill();targetCtx.strokeStyle='rgba(255,255,255,.4)';targetCtx.lineWidth=1;targetCtx.stroke();targetCtx.fillStyle='rgba(255,255,255,.25)';targetCtx.fillRect(cx+2,cy+2,cs-4,Math.floor(cs*.3));targetCtx.restore()}

function drawNext(){nctx.fillStyle='#0d1326';nctx.fillRect(0,0,70,70);if(!next)return;var sz=14,offX=Math.floor((70-next.shape[0].length*sz)/2),offY=Math.floor((70-next.shape.length*sz)/2);for(var r=0;r<next.shape.length;r++)for(var c=0;c<next.shape[r].length;c++)if(next.shape[r][c])drawBlock(nctx,offX+c*sz,offY+r*sz,sz,next.color,next.dark,next.light,false)}

function draw(){ctx.fillStyle='#071a14';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++)ctx.strokeRect(c*CELL,r*CELL,CELL,CELL);for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){var cell=board[r][c];if(cell)drawBlock(ctx,c*CELL,r*CELL,CELL,cell.color,cell.dark,cell.light,false)}if(piece&&status==='playing'){for(var r=0;r<piece.shape.length;r++)for(var c=0;c<piece.shape[r].length;c++){if(piece.shape[r][c]){if(ghostY+r>=0&&ghostY!==y)drawBlock(ctx,(x+c)*CELL,(ghostY+r)*CELL,CELL,piece.color,piece.dark,piece.light,true);if(y+r>=0)drawBlock(ctx,(x+c)*CELL,(y+r)*CELL,CELL,piece.color,piece.dark,piece.light,false)}}}}

function showOverlay(t,m,b){document.getElementById('ov-title').textContent=t;document.getElementById('ov-msg').textContent=m;document.getElementById('ov-btn').textContent=b||'▶ MULAI';document.getElementById('overlay').classList.remove('hidden')}
function hideOverlay(){document.getElementById('overlay').classList.add('hidden')}

function startGame(){board=newBoard();score=0;level=1;lines=0;status='playing';document.getElementById('score').textContent='0';document.getElementById('level').textContent='1';document.getElementById('lines').textContent='0';document.getElementById('msg').textContent='▶ Bermain!';hideOverlay();clearInterval(dropTimer);next=randPiece();spawn();dropTimer=setInterval(drop,SPEEDS[0]);draw()}

document.getElementById('ov-btn').onclick=startGame;
document.getElementById('bl').onpointerdown=function(e){e.preventDefault();moveLeft()};
document.getElementById('br').onpointerdown=function(e){e.preventDefault();moveRight()};
document.getElementById('brot').onpointerdown=function(e){e.preventDefault();rotatePiece()};
document.getElementById('bd').onpointerdown=function(e){e.preventDefault();softDrop()};
document.getElementById('bdrop').onpointerdown=function(e){e.preventDefault();hardDrop()};
document.getElementById('bpause').onclick=function(){if(status==='playing'){status='paused';clearInterval(dropTimer);document.getElementById('msg').textContent='⏸ Jeda'}else if(status==='paused'){status='playing';dropTimer=setInterval(drop,SPEEDS[Math.min(level-1,9)]);document.getElementById('msg').textContent='▶ Lanjut!'}};
document.getElementById('breset').onclick=startGame;

var sx,sy;
canvas.ontouchstart=function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY};
canvas.ontouchend=function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>Math.abs(dy)){if(dx<-30)moveLeft();else if(dx>30)moveRight()}else{if(dy<-30)rotatePiece();else if(dy>30)softDrop()}};

showOverlay('🧱 MZKYZAK TETRIS','Sentuh MULAI untuk main!','▶ MULAI');
draw();
})();
</script>`;

export const config = {
  name: "tetris",
  alias: ["game-tetris", "tetrisgame", "blockgame"],
  category: "game",
  description: "🧱 Tetris Touch Mini-App — Mainkan langsung di WhatsApp!",
  usage: ".tetris",
  example: ".tetris",
  cooldown: 0,
  energi: 0,
  isEnabled: true,
};

// ── Main Handler ──────────────────────────────────────────────────────────────
export async function handler(m, { sock }) {
  const chatId = m.chat;
  const baseUrl = getBaseUrl();

  try {
    let game = tetrisManager.getGame(chatId);
    if (!game) {
      game = tetrisManager.createGame(chatId, { name: m.pushName, id: m.sender });
    }

    const webAppUrl = `${baseUrl}/games/tetris/${game.sessionId}`;

    // ⚡ Kirim AIRich Meta AI interactive HTML (tanpa loop gambar spam)
    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      rich.addSubmessage({
        messageType: 2,
        messageText: `🧱 MZKYZAK TETRIS — Touch Game\n🎮 WebApp Link: ${webAppUrl}`,
      });

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: TETRIS_INLINE_HTML,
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
      console.warn("[TETRIS AIRich Fallback]", errRich?.message);
    }

    // Jika AIRich tidak terkirim, kirim link WebApp secara elegan (tanpa spam loop)
    if (!sentRich) {
      await m.reply(
        `🧱 *MZKYZAK TETRIS TOUCH MINI-APP*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `👤 Player: *${m.pushName || "Player"}*\n` +
        `⚡ Game ID: \`${game.sessionId}\`\n\n` +
        `🌐 *KLIK UNTUK MAIN (TOUCH ENGINE):*\n` +
        `🔗 ${webAppUrl}`
      );
    }
  } catch (error) {
    console.error("[TETRIS ERROR]", error);
    await m.react("☢");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}
