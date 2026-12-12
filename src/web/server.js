/**
 * src/web/server.js
 * Production Web Server — MZKYZAK BOT Mini-App Platform
 *
 * Routes:
 *  GET  /                    → Home
 *  GET  /games/tetris        → Tetris Touch WebApp
 *  GET  /games/chess         → Chess Touch WebApp
 *  GET  /games/music         → Music Player WebApp
 *
 *  POST /api/tetris/state    → Get game state
 *  POST /api/chess/state     → Get chess state
 *  POST /api/chess/move      → Make a chess move
 *  POST /api/chess/moves     → Get legal moves for square
 *  POST /api/chess/resign    → Resign
 *  POST /api/chess/draw      → Offer/accept draw
 *
 * Security:
 *  - Rate limiting per IP
 *  - Input validation
 *  - CORS headers
 *  - Session expiry
 */

import http from 'http';
import url from 'url';
import crypto from 'crypto';
import { WebSocketServer } from 'ws';
import { getTkaHtml } from './tka-app.js';
import { 
  getMetadata as getTkaMetadata, 
  createExamSession, 
  getSession as getTkaSession, 
  saveTemporaryAnswer, 
  submitExam as submitTkaExam, 
  sanitizeSessionForClient 
} from '../lib/tka/session-manager.js';
import { getUserStats as getTkaUserStats, getUserResultById as getTkaResultById } from '../lib/tka/history-manager.js';

// ── Game managers (lazy-loaded to avoid circular deps) ────────────────────────
let chessManager = null;
let tetrisManager = null;

async function getChessManager() {
  if (!chessManager) {
    const m = await import('../games/chess/ChessManager.js');
    chessManager = m.chessManager;
  }
  return chessManager;
}

async function getTetrisManager() {
  if (!tetrisManager) {
    const m = await import('../games/tetris/TetrisManager.js');
    tetrisManager = m.tetrisManager;
  }
  return tetrisManager;
}

// ── Rate limiter ──────────────────────────────────────────────────────────────
const rateLimits = new Map();
function rateLimit(ip, max = 30, windowMs = 60000) {
  const now = Date.now();
  const key = ip;
  if (!rateLimits.has(key)) rateLimits.set(key, { count: 0, reset: now + windowMs });
  const rl = rateLimits.get(key);
  if (now > rl.reset) { rl.count = 0; rl.reset = now + windowMs; }
  rl.count++;
  return rl.count <= max;
}

// ── CORS & JSON helpers ───────────────────────────────────────────────────────
function setCORS(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Token');
}

function sendJSON(res, data, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 10000) reject(new Error('Body too large')); });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

const PORT = parseInt(process.env.PORT) || 3000;
const BASE_URL = process.env.GAME_BASE_URL || `http://localhost:${PORT}`;

// ── Claim codes (for Tetris score redemption) ─────────────────────────────────
export const claimCodes = new Map();
export function generateClaimCode(score, lines, playerName = '') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  const reward = Math.max(50, Math.floor(score / 10));
  claimCodes.set(code, { code, score, lines, playerName, reward, claimed: false, createdAt: Date.now() });
  setTimeout(() => claimCodes.delete(code), 24 * 60 * 60 * 1000); // 24h TTL
  return { code, reward };
}

export function claimReward(code, userPhone = '') {
  const item = claimCodes.get(code.toUpperCase().trim());
  if (!item) return { success: false, message: 'Kode klaim tidak ditemukan atau kadaluarsa.' };
  if (item.claimed) return { success: false, message: 'Kode sudah pernah diklaim.' };
  item.claimed = true;
  item.claimedBy = userPhone;
  return { success: true, score: item.score, reward: item.reward, lines: item.lines };
}

// ══════════════════════════════════════════════════════════════════════════════
// HTML PAGES
// ══════════════════════════════════════════════════════════════════════════════

const TETRIS_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>MZKYZAK Tetris</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-tap-highlight-color:transparent}
body{background:radial-gradient(ellipse at top,#161b2e,#07080f);min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;font-family:'Segoe UI',Arial,sans-serif;color:#e2e8f0;overflow-x:hidden}
#app{width:100%;max-width:420px;padding:8px}
header{text-align:center;padding:10px 0 6px;font:900 20px 'Arial Black',sans-serif;color:#00f0ff;text-shadow:0 0 12px #00f0ff88;letter-spacing:2px}
.hud{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}
.hud-card{background:rgba(18,23,38,.9);border:1px solid rgba(0,240,255,.2);border-radius:10px;padding:6px;text-align:center}
.hud-label{font-size:10px;color:#8a9bb8;letter-spacing:1px;text-transform:uppercase}
.hud-val{font:bold 20px monospace;color:#e3dfbb;text-shadow:0 0 6px #62a77d}
#canvas-wrap{position:relative;border:2px solid rgba(0,240,255,.4);border-radius:12px;overflow:hidden;box-shadow:0 0 20px rgba(0,240,255,.15)}
canvas{display:block;width:100%;touch-action:none}
.controls{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:8px 0}
.btn{height:52px;background:rgba(18,23,38,.9);border:2px solid rgba(0,240,255,.3);border-radius:12px;color:#e2e8f0;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .1s;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.btn:active{background:rgba(0,240,255,.2);border-color:#00f0ff;transform:scale(.95)}
.btn.drop{font-size:24px}
.msg{height:36px;display:flex;align-items:center;justify-content:center;background:rgba(18,23,38,.8);border:1px solid rgba(0,240,255,.15);border-radius:8px;font:bold 13px monospace;color:#00f0ff;margin:4px 0}
.action-row{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0}
.action-btn{height:40px;border-radius:10px;border:2px solid;font:bold 13px sans-serif;cursor:pointer;touch-action:manipulation}
.btn-pause{background:rgba(255,208,0,.1);border-color:#ffd000;color:#ffd000}
.btn-reset{background:rgba(0,240,128,.1);border-color:#00f080;color:#00f080}
.overlay{position:absolute;inset:0;background:rgba(4,7,15,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:10;border-radius:12px}
.overlay.hidden{display:none}
.overlay h2{font-size:28px;color:#ff3b30;text-shadow:0 0 16px #ff3b30}
.overlay p{color:#8a9bb8;font-size:14px;text-align:center}
.overlay .play-btn{padding:12px 28px;background:#00f0ff;color:#07080f;border:none;border-radius:12px;font:bold 16px sans-serif;cursor:pointer}
</style>
</head>
<body>
<div id="app">
  <header>🧱 MZKYZAK TETRIS</header>
  <div class="hud">
    <div class="hud-card"><div class="hud-label">SCORE</div><div class="hud-val" id="score">0</div></div>
    <div class="hud-card"><div class="hud-label">LEVEL</div><div class="hud-val" id="level">1</div></div>
    <div class="hud-card"><div class="hud-label">LINES</div><div class="hud-val" id="lines">0</div></div>
  </div>
  <div id="canvas-wrap">
    <canvas id="c"></canvas>
    <div class="overlay" id="overlay">
      <h2 id="ov-title">TETRIS</h2>
      <p id="ov-msg">Sentuh MULAI untuk bermain!</p>
      <button class="play-btn" id="ov-btn">▶ MULAI</button>
    </div>
  </div>
  <div class="msg" id="msg">Siap bermain...</div>
  <div class="controls">
    <button class="btn" id="bl">◀</button>
    <button class="btn" id="brot">↻</button>
    <button class="btn" id="br">▶</button>
    <button class="btn" id="bd">▼</button>
    <button class="btn drop" id="bdrop">⏬</button>
  </div>
  <div class="action-row">
    <button class="action-btn btn-pause" id="bpause">⏸ JEDA</button>
    <button class="action-btn btn-reset" id="breset">🔄 ULANG</button>
  </div>
</div>
<script>
const COLS=10,ROWS=20;
const PIECES={
  I:{shape:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],color:'#00f0f0',dark:'#008b8b',light:'#bbfafa'},
  O:{shape:[[1,1],[1,1]],color:'#f0f000',dark:'#999900',light:'#fffa80'},
  T:{shape:[[0,1,0],[1,1,1],[0,0,0]],color:'#a000f0',dark:'#5c008b',light:'#e280ff'},
  S:{shape:[[0,1,1],[1,1,0],[0,0,0]],color:'#00f000',dark:'#008b00',light:'#80ff80'},
  Z:{shape:[[1,1,0],[0,1,1],[0,0,0]],color:'#f00000',dark:'#8b0000',light:'#ff8080'},
  J:{shape:[[1,0,0],[1,1,1],[0,0,0]],color:'#0040f0',dark:'#00208b',light:'#80a5ff'},
  L:{shape:[[0,0,1],[1,1,1],[0,0,0]],color:'#f0a000',dark:'#8b5c00',light:'#ffd080'},
};
const KEYS=Object.keys(PIECES);
const SPEEDS=[800,700,600,500,400,300,230,170,120,80];

const canvas=document.getElementById('c'),ctx=canvas.getContext('2d');
const CELL=Math.floor(Math.min(window.innerWidth-32,360)/COLS);
canvas.width=COLS*CELL;canvas.height=ROWS*CELL;

let board,piece,next,x,y,score,level,lines,status,dropTimer,ghostY;

function newBoard(){return Array.from({length:ROWS},()=>Array(COLS).fill(null))}
function randPiece(){const k=KEYS[Math.floor(Math.random()*KEYS.length)];const p=PIECES[k];return{type:k,shape:p.shape.map(r=>[...r]),color:p.color,dark:p.dark,light:p.light}}

function spawn(){piece=next||randPiece();next=randPiece();x=Math.floor((COLS-piece.shape[0].length)/2);y=0;calcGhost();if(collide(x,y,piece.shape)){status='gameover';clearInterval(dropTimer);showOverlay('💀 GAME OVER','Skor: '+score.toLocaleString(),'🔄 Main Lagi')}}

function collide(px,py,shape){for(let r=0;r<shape.length;r++)for(let c=0;c<shape[r].length;c++)if(shape[r][c]){if(px+c<0||px+c>=COLS||py+r>=ROWS)return true;if(py+r>=0&&board[py+r][px+c])return true}return false}

function rotate(shape){const n=shape.length,rot=Array.from({length:n},()=>Array(n).fill(0));for(let r=0;r<n;r++)for(let c=0;c<n;c++)rot[c][n-1-r]=shape[r][c];return rot}

function calcGhost(){ghostY=y;while(!collide(x,ghostY+1,piece.shape))ghostY++}

function lock(){for(let r=0;r<piece.shape.length;r++)for(let c=0;c<piece.shape[r].length;c++)if(piece.shape[r][c]&&y+r>=0)board[y+r][x+c]={color:piece.color,dark:piece.dark,light:piece.light};clearLines();spawn()}

function clearLines(){let cleared=0;for(let r=ROWS-1;r>=0;r--){if(board[r].every(c=>c)){board.splice(r,1);board.unshift(Array(COLS).fill(null));cleared++;r++}}if(cleared){lines+=cleared;const pts=[0,100,300,500,800];score+=pts[Math.min(cleared,4)]*level;level=Math.floor(lines/10)+1;clearInterval(dropTimer);dropTimer=setInterval(drop,SPEEDS[Math.min(level-1,9)]);document.getElementById('score').textContent=score.toLocaleString();document.getElementById('level').textContent=level;document.getElementById('lines').textContent=lines}}

function drop(){if(status!=='playing')return;if(!collide(x,y+1,piece.shape)){y++;calcGhost()}else lock();draw()}

function moveLeft(){if(status!=='playing')return;if(!collide(x-1,y,piece.shape)){x--;calcGhost();draw()}}
function moveRight(){if(status!=='playing')return;if(!collide(x+1,y,piece.shape)){x++;calcGhost();draw()}}
function rotatePiece(){if(status!=='playing')return;const rot=rotate(piece.shape);const kicks=[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0]];for(const[dx,dy]of kicks){if(!collide(x+dx,y+dy,rot)){piece.shape=rot;x+=dx;y+=dy;calcGhost();draw();return}}}
function softDrop(){if(status!=='playing')return;if(!collide(x,y+1,piece.shape)){y++;score+=1;calcGhost();draw()}}
function hardDrop(){if(status!=='playing')return;let d=0;while(!collide(x,y+1,piece.shape)){y++;d++}score+=d*2;lock();draw()}

function drawBlock(bx,by,cell,color,dark,light,ghost=false){const pad=2,cx=bx+pad,cy=by+pad,cs=cell-pad*2,r=Math.max(3,Math.floor(cell*.14));ctx.save();if(ghost){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.globalAlpha=.35;ctx.beginPath();ctx.roundRect(cx,cy,cs,cs,r);ctx.stroke();ctx.restore();return}const g=ctx.createLinearGradient(cx,cy,cx,cy+cs);g.addColorStop(0,light||color);g.addColorStop(.5,color);g.addColorStop(1,dark||color);ctx.beginPath();ctx.roundRect(cx,cy,cs,cs,r);ctx.fillStyle=g;ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=4;ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx+r,cy+1);ctx.lineTo(cx+cs-r,cy+1);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.roundRect(cx+3,cy+3,cs-6,Math.floor(cs*.35),2);ctx.fill();ctx.restore()}

function draw(){ctx.fillStyle='#071a14';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='rgba(255,255,255,.04)';ctx.lineWidth=1;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)ctx.strokeRect(c*CELL,r*CELL,CELL,CELL);for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const cell=board[r][c];if(cell)drawBlock(c*CELL,r*CELL,CELL,cell.color,cell.dark,cell.light)}if(piece&&status==='playing'){for(let r=0;r<piece.shape.length;r++)for(let c=0;c<piece.shape[r].length;c++){if(piece.shape[r][c]){if(ghostY+r>=0&&ghostY!==y)drawBlock((x+c)*CELL,(ghostY+r)*CELL,CELL,piece.color,piece.dark,piece.light,true);if(y+r>=0)drawBlock((x+c)*CELL,(y+r)*CELL,CELL,piece.color,piece.dark,piece.light)}}}}

function showOverlay(title,msg,btn){document.getElementById('ov-title').textContent=title;document.getElementById('ov-msg').textContent=msg;document.getElementById('ov-btn').textContent=btn||'▶ MULAI';document.getElementById('overlay').classList.remove('hidden')}
function hideOverlay(){document.getElementById('overlay').classList.add('hidden')}

function startGame(){board=newBoard();score=0;level=1;lines=0;status='playing';document.getElementById('score').textContent='0';document.getElementById('level').textContent='1';document.getElementById('lines').textContent='0';document.getElementById('msg').textContent='▶ Bermain!';hideOverlay();clearInterval(dropTimer);next=randPiece();spawn();dropTimer=setInterval(drop,SPEEDS[0]);draw()}

document.getElementById('ov-btn').addEventListener('click',startGame,{passive:true});
document.getElementById('bl').addEventListener('pointerdown',e=>{e.preventDefault();moveLeft()},{passive:false});
document.getElementById('br').addEventListener('pointerdown',e=>{e.preventDefault();moveRight()},{passive:false});
document.getElementById('brot').addEventListener('pointerdown',e=>{e.preventDefault();rotatePiece()},{passive:false});
document.getElementById('bd').addEventListener('pointerdown',e=>{e.preventDefault();softDrop()},{passive:false});
document.getElementById('bdrop').addEventListener('pointerdown',e=>{e.preventDefault();hardDrop()},{passive:false});
document.getElementById('bpause').addEventListener('click',()=>{if(status==='playing'){status='paused';clearInterval(dropTimer);document.getElementById('msg').textContent='⏸ Dijeda'}else if(status==='paused'){status='playing';dropTimer=setInterval(drop,SPEEDS[Math.min(level-1,9)]);document.getElementById('msg').textContent='▶ Lanjut!'}});
document.getElementById('breset').addEventListener('click',startGame,{passive:true});

// Swipe
let sx,sy;
canvas.addEventListener('touchstart',e=>{e.preventDefault();sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:false});
canvas.addEventListener('touchend',e=>{e.preventDefault();const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>Math.abs(dy)){if(dx<-30)moveLeft();else if(dx>30)moveRight()}else{if(dy<-30)rotatePiece();else if(dy>30)softDrop()}},{passive:false});

showOverlay('🧱 MZKYZAK TETRIS','Siap bermain Tetris!','▶ MULAI');
draw();
</script>
</body>
</html>`;

// ── Chess HTML ────────────────────────────────────────────────────────────────
const CHESS_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>MZKYZAK Chess</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-tap-highlight-color:transparent}
body{background:radial-gradient(ellipse at top,#1a1a2e,#0d0d1a);min-height:100vh;display:flex;flex-direction:column;align-items:center;font-family:'Segoe UI',Arial,sans-serif;color:#e2e8f0}
#app{width:100%;max-width:420px;padding:8px}
header{text-align:center;padding:10px 0;font:900 20px 'Arial Black',sans-serif;color:#f0c070;text-shadow:0 0 12px #f0c07088;letter-spacing:2px}
.player-bar{display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:8px 12px;margin:4px 0}
.player-name{font:bold 14px sans-serif;color:#e2e8f0}
.player-side{font-size:20px}
.turn-badge{font-size:11px;background:#f0c070;color:#1a1a2e;border-radius:4px;padding:2px 6px;font-weight:700}
#board-wrap{position:relative;border:3px solid rgba(240,192,112,.4);border-radius:12px;overflow:hidden;box-shadow:0 0 24px rgba(240,192,112,.15)}
canvas{display:block;width:100%;touch-action:none}
.msg{height:34px;display:flex;align-items:center;justify-content:center;background:rgba(18,18,40,.8);border:1px solid rgba(240,192,112,.2);border-radius:8px;font:bold 13px monospace;color:#f0c070;margin:6px 0;text-align:center}
.action-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:4px 0}
.a-btn{height:40px;border-radius:10px;border:2px solid;font:bold 12px sans-serif;cursor:pointer;touch-action:manipulation}
.btn-resign{background:rgba(255,59,48,.1);border-color:#ff3b30;color:#ff3b30}
.btn-draw{background:rgba(255,208,0,.1);border-color:#ffd000;color:#ffd000}
.btn-new{background:rgba(0,240,128,.1);border-color:#00f080;color:#00f080}
.move-hist{max-height:100px;overflow-y:auto;background:rgba(10,10,24,.8);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:6px 10px;margin:4px 0;font:12px monospace;color:#8a9bb8;display:flex;flex-wrap:wrap;gap:4px}
.move-chip{background:rgba(240,192,112,.15);border-radius:4px;padding:2px 5px;color:#e2e8f0}
.overlay{position:absolute;inset:0;background:rgba(4,7,15,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:10;border-radius:10px}
.overlay.hidden{display:none}
.overlay h2{font-size:26px;color:#f0c070}
.overlay p{color:#8a9bb8;font-size:13px;text-align:center;padding:0 20px}
.overlay .play-btn{padding:12px 28px;background:#f0c070;color:#1a1a2e;border:none;border-radius:12px;font:bold 15px sans-serif;cursor:pointer}
</style>
</head>
<body>
<div id="app">
  <header>♟️ MZKYZAK CHESS</header>
  <div class="player-bar">
    <span class="player-side">⚫</span>
    <span class="player-name" id="pBlack">Menunggu...</span>
    <span id="turnB"></span>
  </div>
  <div id="board-wrap">
    <canvas id="c"></canvas>
    <div class="overlay" id="overlay">
      <h2>♟️ CHESS</h2>
      <p>Gunakan .chess di WhatsApp untuk membuat sesi permainan baru</p>
      <button class="play-btn" id="ov-btn">Memuat...</button>
    </div>
  </div>
  <div class="player-bar">
    <span class="player-side">⚪</span>
    <span class="player-name" id="pWhite">Menunggu...</span>
    <span id="turnW"></span>
  </div>
  <div class="msg" id="msg">Memuat game...</div>
  <div class="action-row">
    <button class="a-btn btn-resign" id="btnResign">🏳 Resign</button>
    <button class="a-btn btn-draw" id="btnDraw">🤝 Draw</button>
    <button class="a-btn btn-new" id="btnNew">♟ Baru</button>
  </div>
  <div class="move-hist" id="hist"></div>
</div>
<script>
const SIZE=Math.min(window.innerWidth-32,400);
const CELL=Math.floor(SIZE/8);
const canvas=document.getElementById('c');canvas.width=CELL*8;canvas.height=CELL*8;
const ctx=canvas.getContext('2d');

const PIECE_UNICODE={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const LIGHT_SQ='#f0d9b5',DARK_SQ='#b58863',SEL_SQ='rgba(20,200,20,.5)',LEGAL_SQ='rgba(20,200,20,.35)',LAST_SQ='rgba(200,200,20,.4)',CHECK_SQ='rgba(255,40,40,.6)';

let state=null,selected=null,legalMoves=[],lastMove=null,sessionId=null,myColor=null,status='loading';

const params=new URLSearchParams(location.search);
sessionId=params.get('s');
myColor=params.get('c')||'white';

async function loadState(){
  if(!sessionId){showOverlay('Tidak ada sesi','Gunakan .chess di WhatsApp','—');return}
  try{
    const r=await fetch('/api/chess/state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId})});
    const d=await r.json();
    if(d.error){showMsg('⚠ '+d.error);return}
    state=d;status=d.status;
    renderBoard();updateUI();
    if(status==='playing'||status==='waiting')setTimeout(loadState,3000);
  }catch(e){showMsg('❌ Koneksi gagal');setTimeout(loadState,5000)}
}

function renderBoard(){
  if(!state)return;
  const board=fenToBoard(state.fen);
  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      const isLight=(r+c)%2===0;
      ctx.fillStyle=isLight?LIGHT_SQ:DARK_SQ;
      ctx.fillRect(c*CELL,r*CELL,CELL,CELL);
      if(lastMove&&((r===lastMove.fr&&c===lastMove.fc)||(r===lastMove.tr&&c===lastMove.tc))){ctx.fillStyle=LAST_SQ;ctx.fillRect(c*CELL,r*CELL,CELL,CELL)}
      if(selected&&selected[0]===r&&selected[1]===c){ctx.fillStyle=SEL_SQ;ctx.fillRect(c*CELL,r*CELL,CELL,CELL)}
      if(legalMoves.some(m=>m[0]===r&&m[1]===c)){ctx.fillStyle=LEGAL_SQ;ctx.fillRect(c*CELL,r*CELL,CELL,CELL);if(board[r][c]){ctx.strokeStyle='rgba(0,200,0,.8)';ctx.lineWidth=3;ctx.strokeRect(c*CELL+1.5,r*CELL+1.5,CELL-3,CELL-3)}}
    }
  }
  // Coords
  ctx.font=\`bold \${Math.floor(CELL*.22)}px monospace\`;ctx.textBaseline='top';
  for(let i=0;i<8;i++){ctx.fillStyle=(i%2===0)?DARK_SQ:LIGHT_SQ;ctx.fillText(String(8-i),2,i*CELL+2);ctx.fillText(String.fromCharCode(97+i),(i+1)*CELL-CELL*.2,(8-1)*CELL+CELL*.78)}
  // Pieces
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      const p=board[r][c];if(!p)continue;
      ctx.font=\`\${Math.floor(CELL*.72)}px serif\`;
      ctx.fillStyle=p===p.toUpperCase()?'#fff':'#111';
      ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=3;
      ctx.fillText(PIECE_UNICODE[p],(c+.5)*CELL,(r+.5)*CELL);
      ctx.shadowBlur=0;
    }
  }
}

function fenToBoard(fen){
  const rows=fen.split(' ')[0].split('/');
  return rows.map(row=>{const r=[];for(const ch of row){if(/\\d/.test(ch))for(let i=0;i<+ch;i++)r.push(null);else r.push(ch)}return r});
}

function algToRC(alg){return[8-parseInt(alg[1]),alg.charCodeAt(0)-97]}
function rcToAlg(r,c){return String.fromCharCode(97+c)+(8-r)}

canvas.addEventListener('pointerdown',async e=>{
  e.preventDefault();
  if(status!=='playing'||!state)return;
  const rect=canvas.getBoundingClientRect();
  const c=Math.floor((e.clientX-rect.left)/rect.width*8);
  const r=Math.floor((e.clientY-rect.top)/rect.height*8);
  const board=fenToBoard(state.fen);
  const p=board[r][c];
  const turn=state.fen.split(' ')[1];
  const isMyTurn=(turn==='w'&&myColor==='white')||(turn==='b'&&myColor==='black');

  if(selected){
    const isLegal=legalMoves.some(m=>m[0]===r&&m[1]===c);
    if(isLegal){
      const fromAlg=rcToAlg(selected[0],selected[1]);
      const toAlg=rcToAlg(r,c);
      await sendMove(fromAlg,toAlg);
      selected=null;legalMoves=[];
    } else if(isMyTurn&&p&&(turn==='w'?p===p.toUpperCase():p===p.toLowerCase())){
      selected=[r,c];await fetchLegal(r,c);
    } else {selected=null;legalMoves=[]}
  } else {
    if(!isMyTurn){showMsg('Bukan giliranmu!');return}
    if(p&&(turn==='w'?p===p.toUpperCase():p===p.toLowerCase())){selected=[r,c];await fetchLegal(r,c)}
  }
  renderBoard();
},{passive:false});

async function fetchLegal(r,c){
  try{
    const res=await fetch('/api/chess/moves',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId,square:rcToAlg(r,c)})});
    const d=await res.json();
    legalMoves=(d.moves||[]).map(alg=>algToRC(alg));
  }catch{legalMoves=[]}
}

async function sendMove(from,to){
  try{
    const res=await fetch('/api/chess/move',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId,from,to,color:myColor})});
    const d=await res.json();
    if(d.error){showMsg('⚠ '+d.error);return}
    lastMove={fr:algToRC(from)[0],fc:algToRC(from)[1],tr:algToRC(to)[0],tc:algToRC(to)[1]};
    state=d.state;status=d.status;renderBoard();updateUI();
    if(d.status!=='playing')showOverlay(statusLabel(d.status),'',null);
  }catch(e){showMsg('❌ Gagal kirim move')}
}

function statusLabel(s){
  if(s==='white_wins')return '⚪ Putih Menang!';
  if(s==='black_wins')return '⚫ Hitam Menang!';
  if(s.startsWith('draw'))return '🤝 Seri!';
  return s;
}

function updateUI(){
  if(!state)return;
  document.getElementById('pWhite').textContent=state.white?.name||'Pemain Putih';
  document.getElementById('pBlack').textContent=state.black?.name||'Menunggu lawan...';
  const turn=state.fen?.split(' ')[1];
  document.getElementById('turnW').innerHTML=turn==='w'?'<span class="turn-badge">GILIRAN</span>':'';
  document.getElementById('turnB').innerHTML=turn==='b'?'<span class="turn-badge">GILIRAN</span>':'';
  const hist=document.getElementById('hist');
  hist.innerHTML=(state.history||[]).map(h=>\`<span class="move-chip">\${h.from}-\${h.to}</span>\`).join('');hist.scrollLeft=hist.scrollWidth;
  if(status==='waiting')showMsg('Menunggu lawan bergabung...');
  else if(status==='playing')showMsg(turn==='w'?'Giliran Putih ⚪':'Giliran Hitam ⚫');
}

function showMsg(t){document.getElementById('msg').textContent=t}
function showOverlay(title,msg,btn){document.getElementById('ov-title'||'ov-btn');document.getElementById('overlay').querySelector('h2').textContent=title;document.getElementById('overlay').querySelector('p').textContent=msg;if(!btn)document.getElementById('ov-btn').style.display='none';else{document.getElementById('ov-btn').textContent=btn;document.getElementById('ov-btn').style.display=''}document.getElementById('overlay').classList.remove('hidden')}
function hideOverlay(){document.getElementById('overlay').classList.add('hidden')}

document.getElementById('btnResign').addEventListener('click',async()=>{if(!confirm('Yakin mau resign?'))return;try{await fetch('/api/chess/resign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId,color:myColor})});await loadState()}catch{}});
document.getElementById('btnDraw').addEventListener('click',async()=>{try{const r=await fetch('/api/chess/draw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId,color:myColor})});const d=await r.json();showMsg(d.message||'Draw ditawarkan')}catch{}});
document.getElementById('btnNew').addEventListener('click',()=>{window.location.href='/'});
document.getElementById('ov-btn').addEventListener('click',()=>{hideOverlay()});

loadState();
</script>
</body>
</html>`;

// ── Music Player HTML ─────────────────────────────────────────────────────────
const MUSIC_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>MZKYZAK Music Player</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-tap-highlight-color:transparent}
body{background:linear-gradient(135deg,#1a1a2e,#16213e,#0f3460);min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Segoe UI',Arial,sans-serif;color:#e2e8f0;padding:16px}
.player{width:100%;max-width:360px;background:rgba(255,255,255,.07);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.12);border-radius:24px;padding:28px 24px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.art-wrap{position:relative;width:220px;height:220px;margin:0 auto 24px;border-radius:50%;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,.5)}
.art{width:100%;height:100%;object-fit:cover;animation:spin 12s linear infinite;animation-play-state:paused}
.art.playing{animation-play-state:running}
@keyframes spin{to{transform:rotate(360deg)}}
.art-inner{position:absolute;inset:30%;border-radius:50%;background:#1a1a2e;box-shadow:inset 0 2px 8px rgba(0,0,0,.6)}
.track-info{text-align:center;margin-bottom:20px}
.track-title{font:bold 20px sans-serif;color:#fff;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.track-artist{font:14px sans-serif;color:rgba(255,255,255,.6)}
.progress-wrap{margin:16px 0}
.bar-bg{height:4px;background:rgba(255,255,255,.2);border-radius:2px;position:relative;cursor:pointer}
.bar-fill{height:100%;background:linear-gradient(90deg,#7c3aed,#a78bfa);border-radius:2px;width:0%;transition:width .5s linear}
.times{display:flex;justify-content:space-between;font:12px monospace;color:rgba(255,255,255,.5);margin-top:6px}
.controls{display:flex;align-items:center;justify-content:center;gap:24px;margin:16px 0}
.ctrl-btn{background:none;border:none;color:rgba(255,255,255,.7);font-size:24px;cursor:pointer;transition:all .2s;padding:8px}
.ctrl-btn:active{transform:scale(.9)}
.play-btn{width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#a78bfa);border:none;color:#fff;font-size:28px;cursor:pointer;box-shadow:0 4px 16px rgba(124,58,237,.5);transition:all .2s;display:flex;align-items:center;justify-content:center}
.play-btn:active{transform:scale(.95)}
.volume-wrap{display:flex;align-items:center;gap:10px;margin-top:8px}
.vol-icon{font-size:18px;color:rgba(255,255,255,.5)}
input[type=range]{flex:1;-webkit-appearance:none;height:4px;background:rgba(255,255,255,.2);border-radius:2px}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#a78bfa;cursor:pointer}
</style>
</head>
<body>
<div class="player">
  <div class="art-wrap">
    <img id="art" class="art" src="" alt="Album Art" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect fill=%22%231a1a2e%22 width=%22100%22 height=%22100%22/%3E%3Ctext y=%2260%22 x=%2230%22 font-size=%2250%22%3E🎵%3C/text%3E%3C/svg%3E'">
    <div class="art-inner"></div>
  </div>
  <div class="track-info">
    <div class="track-title" id="title">Memuat...</div>
    <div class="track-artist" id="artist">—</div>
  </div>
  <div class="progress-wrap">
    <div class="bar-bg" id="barBg"><div class="bar-fill" id="barFill"></div></div>
    <div class="times"><span id="tCur">0:00</span><span id="tDur">0:00</span></div>
  </div>
  <div class="controls">
    <button class="ctrl-btn" id="bPrev">⏮</button>
    <button class="play-btn" id="bPlay">▶</button>
    <button class="ctrl-btn" id="bNext">⏭</button>
  </div>
  <div class="volume-wrap">
    <span class="vol-icon">🔈</span>
    <input type="range" id="vol" min="0" max="100" value="80">
    <span class="vol-icon">🔊</span>
  </div>
</div>
<script>
const params=new URLSearchParams(location.search);
const title=params.get('title')||'Unknown Track';
const artist=params.get('artist')||'Unknown Artist';
const artUrl=params.get('art')||'';
const srcUrl=params.get('src')||'';
const dur=parseInt(params.get('dur'))||0;

document.getElementById('title').textContent=title;
document.getElementById('artist').textContent=artist;
if(artUrl)document.getElementById('art').src=artUrl;
document.getElementById('tDur').textContent=fmtTime(dur);

const audio=new Audio(srcUrl||undefined);
audio.volume=0.8;
let playing=false;

function fmtTime(s){const m=Math.floor(s/60);const ss=Math.floor(s%60);return m+':'+(ss<10?'0':'')+ss}

document.getElementById('bPlay').addEventListener('click',()=>{
  if(!srcUrl){alert('Audio tidak tersedia. Gunakan .play2 di WhatsApp untuk memutar lagu.');return}
  if(playing){audio.pause();playing=false;document.getElementById('bPlay').textContent='▶';document.getElementById('art').classList.remove('playing')}
  else{audio.play().then(()=>{playing=true;document.getElementById('bPlay').textContent='⏸';document.getElementById('art').classList.add('playing')}).catch(()=>alert('Gagal memutar audio.'))}
});

audio.addEventListener('timeupdate',()=>{
  const pct=dur>0?audio.currentTime/dur*100:audio.duration>0?audio.currentTime/audio.duration*100:0;
  document.getElementById('barFill').style.width=pct+'%';
  document.getElementById('tCur').textContent=fmtTime(audio.currentTime);
});

document.getElementById('vol').addEventListener('input',e=>{audio.volume=e.target.value/100});
document.getElementById('barBg').addEventListener('click',e=>{
  if(!audio.duration)return;
  const rect=e.target.getBoundingClientRect();
  const pct=(e.clientX-rect.left)/rect.width;
  audio.currentTime=pct*audio.duration;
});
</script>
</body>
</html>`;

// ══════════════════════════════════════════════════════════════════════════════
// HTTP SERVER
// ══════════════════════════════════════════════════════════════════════════════

let server = null;

export function startWebServer() {
  server = http.createServer(async (req, res) => {
    setCORS(res);

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const parsed = url.parse(req.url, true);
    const pathname = parsed.pathname;

    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    // ── Rate limiting ──────────────────────────────────────────────────────
    if (!rateLimit(ip, 60)) { return sendJSON(res, { error: 'Too many requests' }, 429); }

    // ── Static HTML Pages ──────────────────────────────────────────────────
    if (req.method === 'GET') {
      if (pathname === '/' || pathname === '/index.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!DOCTYPE html><html><head><title>MZKYZAK BOT Games</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:sans-serif;background:#0d1117;color:#e6edf3;text-align:center;padding:40px}a{color:#58a6ff;text-decoration:none;display:block;margin:10px}h1{color:#f0c070}</style></head><body><h1>🎮 MZKYZAK BOT</h1><p>Mini-App Games Platform</p><a href="/games/tetris">🧱 Tetris</a><a href="/games/chess">♟️ Chess</a><a href="/games/music">🎵 Music Player</a></body></html>`);
        return;
      }

      if (pathname === '/games/tetris') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(TETRIS_HTML);
        return;
      }

      if (pathname === '/games/chess') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(CHESS_HTML);
        return;
      }

      if (pathname === '/games/music') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(MUSIC_HTML);
        return;
      }

      if (pathname === '/calc' || pathname === '/kalkulator') {
        try {
          const { generateCalculatorHTML } = await import('../../plugins/game/kalkulator.js');
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(generateCalculatorHTML());
          return;
        } catch (err) {
          console.error('[CALC WEB ROUTE ERROR]', err);
          return sendJSON(res, { success: false, message: 'Gagal memuat kalkulator WebApp' }, 500);
        }
      }

      if (pathname === '/api/youtube/search') {
        const q = parsed.query.q || '';
        if (!q) return sendJSON(res, { success: false, message: 'Query parameter q is required' }, 400);
        try {
          const yts = (await import('yt-search')).default;
          const searchRes = await yts(q);
          const videos = (searchRes?.videos || []).slice(0, 20).map(v => ({
            id: v.videoId,
            title: v.title,
            channel: v.author ? v.author.name : 'YouTube',
            duration: v.timestamp || '0:00',
            views: v.views,
            viewsFormatted: typeof v.views === 'number' ? (v.views >= 1e6 ? (v.views/1e6).toFixed(1).replace('.',',') + ' jt x ditonton' : Math.round(v.views/1e3) + ' rb x ditonton') : '100 rb x ditonton',
            ago: v.ago || '2 hari yang lalu',
            thumbnail: `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`,
            url: v.url
          }));
          return sendJSON(res, { success: true, count: videos.length, results: videos });
        } catch (err) {
          return sendJSON(res, { success: false, message: err.message }, 500);
        }
      }

      // ── TKA WEB APPLICATION ───────────────────────────────────────────────
      if (pathname === '/tka') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(getTkaHtml(BASE_URL));
        return;
      }

      if (pathname === '/api/tka/config') {
        return sendJSON(res, getTkaMetadata());
      }

      if (pathname === '/api/tka/history') {
        const userId = parsed.query.user || null;
        if (!userId) return sendJSON(res, { error: 'Parameter user diperlukan.' }, 400);
        return sendJSON(res, getTkaUserStats(userId));
      }

      if (pathname.startsWith('/api/tka/session/') && !pathname.endsWith('/answer') && !pathname.endsWith('/submit')) {
        const sId = pathname.replace('/api/tka/session/', '');
        const userId = parsed.query.user || null;
        const session = getTkaSession(sId, userId);
        if (!session) return sendJSON(res, { error: 'Sesi tidak ditemukan.' }, 404);
        if (session.forbidden) return sendJSON(res, { error: 'Akses ditolak.' }, 403);
        return sendJSON(res, sanitizeSessionForClient(session));
      }

      if (pathname.startsWith('/api/tka/result/')) {
        const rId = pathname.replace('/api/tka/result/', '');
        const userId = parsed.query.user || null;
        const result = getTkaResultById(rId, userId);
        if (!result) return sendJSON(res, { error: 'Hasil ujian tidak ditemukan.' }, 404);
        if (result.forbidden) return sendJSON(res, { error: 'Akses ditolak.' }, 403);
        return sendJSON(res, result);
      }

      if (pathname === '/health') {
        return sendJSON(res, { status: 'ok', uptime: process.uptime() });
      }
    }

    // ── API Routes ─────────────────────────────────────────────────────────
    if (req.method === 'POST') {

      // ── TETRIS STATE ────────────────────────────────────────────────────
      if (pathname === '/api/tetris/state') {
        const body = await readBody(req);
        const { chatId } = body;
        if (!chatId) return sendJSON(res, { error: 'chatId required' }, 400);
        const tm = await getTetrisManager();
        const game = tm.getGame(chatId);
        if (!game) return sendJSON(res, { error: 'No active Tetris game' }, 404);
        return sendJSON(res, {
          board: game.board,
          score: game.score,
          level: game.level,
          lines: game.lines,
          gameOver: game.gameOver,
          paused: game.paused,
          playerName: game.playerName,
        });
      }

      // ── CHESS STATE ─────────────────────────────────────────────────────
      if (pathname === '/api/chess/state') {
        const body = await readBody(req);
        const { sessionId, chatId } = body;
        const cm = await getChessManager();
        const session = sessionId ? cm.getSessionById(sessionId) : chatId ? cm.getSession(chatId) : null;
        if (!session) return sendJSON(res, { error: 'Session not found' }, 404);
        return sendJSON(res, {
          sessionId: session.sessionId,
          fen: session.fen,
          white: session.white,
          black: session.black,
          status: session.status,
          history: session.history,
          turn: session.state?.turn,
        });
      }

      // ── CHESS MOVE ──────────────────────────────────────────────────────
      if (pathname === '/api/chess/move') {
        const body = await readBody(req);
        const { sessionId, from, to, promotion, color } = body;
        if (!sessionId || !from || !to) return sendJSON(res, { error: 'sessionId, from, to required' }, 400);
        const cm = await getChessManager();
        const session = cm.getSessionById(sessionId);
        if (!session) return sendJSON(res, { error: 'Session not found' }, 404);

        const playerJid = color === 'white' ? session.white?.jid : session.black?.jid;
        const result = cm.doMove(session.chatId, playerJid || '', from, to, promotion || 'Q');
        if (result.error) return sendJSON(res, { error: result.error }, 400);
        return sendJSON(res, {
          state: { fen: result.session.fen, white: result.session.white, black: result.session.black, history: result.session.history },
          status: result.session.status,
          inCheck: result.result.inCheck,
        });
      }

      // ── CHESS LEGAL MOVES ───────────────────────────────────────────────
      if (pathname === '/api/chess/moves') {
        const body = await readBody(req);
        const { sessionId, square } = body;
        if (!sessionId || !square) return sendJSON(res, { error: 'sessionId, square required' }, 400);
        const cm = await getChessManager();
        const session = cm.getSessionById(sessionId);
        if (!session) return sendJSON(res, { error: 'Session not found' }, 404);
        const moves = cm.getLegalMovesFrom(session.chatId, square);
        return sendJSON(res, { moves });
      }

      // ── CHESS RESIGN ────────────────────────────────────────────────────
      if (pathname === '/api/chess/resign') {
        const body = await readBody(req);
        const { sessionId, color } = body;
        if (!sessionId) return sendJSON(res, { error: 'sessionId required' }, 400);
        const cm = await getChessManager();
        const session = cm.getSessionById(sessionId);
        if (!session) return sendJSON(res, { error: 'Session not found' }, 404);
        const playerJid = color === 'white' ? session.white?.jid : session.black?.jid;
        const result = cm.resign(session.chatId, playerJid || '');
        if (result.error) return sendJSON(res, { error: result.error }, 400);
        return sendJSON(res, { status: result.status, winner: result.winner });
      }

      // ── CHESS DRAW ──────────────────────────────────────────────────────
      if (pathname === '/api/chess/draw') {
        const body = await readBody(req);
        const { sessionId, color } = body;
        if (!sessionId) return sendJSON(res, { error: 'sessionId required' }, 400);
        const cm = await getChessManager();
        const session = cm.getSessionById(sessionId);
        if (!session) return sendJSON(res, { error: 'Session not found' }, 404);
        const playerJid = color === 'white' ? session.white?.jid : session.black?.jid;
        const result = cm.offerDraw(session.chatId, playerJid || '');
        if (result.error) return sendJSON(res, { error: result.error }, 400);
        return sendJSON(res, { message: result.accepted ? 'Draw disepakati!' : 'Draw ditawarkan ke lawan.' });
      }

      // ── CLAIM TETRIS REWARD ─────────────────────────────────────────────
      if (pathname === '/api/tetris/claim') {
        const body = await readBody(req);
        const { code, phone } = body;
        if (!code) return sendJSON(res, { error: 'code required' }, 400);
        const result = claimReward(code, phone || '');
        return sendJSON(res, result, result.success ? 200 : 400);
      }

      // ── TKA API ENDPOINTS ──────────────────────────────────────────────────
      if (pathname === '/api/tka/session/create') {
        const body = await readBody(req);
        const { userId, subjectId, majorId, allowFixture } = body;
        if (!userId || !subjectId) return sendJSON(res, { error: 'userId dan subjectId wajib diisi.' }, 400);
        try {
          const session = createExamSession({ userId, subjectId, majorId, allowFixture: !!allowFixture });
          if (session.isEmptyBank) {
            return sendJSON(res, session, 200);
          }
          return sendJSON(res, sanitizeSessionForClient(session), 200);
        } catch (err) {
          return sendJSON(res, { error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/tka/session/') && pathname.endsWith('/answer')) {
        const parts = pathname.split('/');
        const sId = parts[4];
        const body = await readBody(req);
        const { userId, questionId, selectedOption, isFlagged } = body;
        const result = saveTemporaryAnswer(sId, userId, questionId, selectedOption, isFlagged);
        if (result?.forbidden) return sendJSON(res, { error: 'Akses ditolak.' }, 403);
        if (result?.error) return sendJSON(res, { error: result.error }, 400);
        return sendJSON(res, result, 200);
      }

      if (pathname.startsWith('/api/tka/session/') && pathname.endsWith('/submit')) {
        const parts = pathname.split('/');
        const sId = parts[4];
        const body = await readBody(req);
        const { userId } = body;
        const result = submitTkaExam(sId, userId);
        if (result?.forbidden) return sendJSON(res, { error: 'Akses ditolak.' }, 403);
        if (result?.error) return sendJSON(res, { error: result.error, result: result.result }, 400);
        return sendJSON(res, result, 200);
      }
    }

    // 404
    sendJSON(res, { error: 'Not found' }, 404);
  });

  // ── WebSocket Upgrade Handler untuk /api/tka/ws ─────────────────────────────
  const wss = new WebSocketServer({ noServer: true });
  server.on('upgrade', (request, socket, head) => {
    const parsed = url.parse(request.url);
    if (parsed.pathname === '/api/tka/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
        }
      } catch {}
    });
  });

  server.listen(PORT, () => {
    // console.log(`\x1b[36m[WEB]\x1b[0m 🌐 Mini-App server running at ${BASE_URL}`);
    // console.log(`\x1b[36m[WEB]\x1b[0m 🎮 Tetris: ${BASE_URL}/games/tetris`);
    // console.log(`\x1b[36m[WEB]\x1b[0m ♟️  Chess: ${BASE_URL}/games/chess`);
    // console.log(`\x1b[36m[WEB]\x1b[0m 🎵 Music: ${BASE_URL}/games/music`);
    // console.log(`\x1b[36m[WEB]\x1b[0m 🎓 TKA Center: ${BASE_URL}/tka`);
  });

  server.on('error', (err) => {
    console.error('[WEB SERVER ERROR]', err.message);
  });

  return server;
}

export function getBaseUrl() {
  return BASE_URL;
}

export { server };
export default { startWebServer, getBaseUrl, generateClaimCode, claimReward };
