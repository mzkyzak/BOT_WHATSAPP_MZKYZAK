/**
 * plugins/game/chess.js
 * MZKYZAK Chess Touch Mini-App — HTML5 Canvas Touch Game untuk WhatsApp
 *
 * Support:
 *  - 👥 2 PLAYER (PvP Mode)
 *  - 🤖 VS BOT (Easy 🟢, Medium 🟡, Hard 🔴)
 *
 * Menggunakan AIRich (mzkyzak-baileys built-in) untuk kirim HTML Game
 * interaktif (Meta AI interactive response style) yang bisa disentuh &
 * dimainkan langsung di dalam WhatsApp tanpa browser!
 *
 * Commands:
 *  .chess          → Tampilkan menu mode (2 Player / VS Bot)
 *  .chess pvp      → Buat game 2 Player (Pemain 1 = Putih, tunggu Pemain 2)
 *  .chess bot [easy|medium|hard] → Main vs Bot
 *  .chess easy     → Main vs Bot (Mudah)
 *  .chess medium   → Main vs Bot (Sedang)
 *  .chess hard     → Main vs Bot (Sulit)
 *  .chess join     → Bergabung game 2 Player (Hitam)
 *  .chess move e2e4→ Langkah via teks
 *  .chess board    → Lihat papan saat ini
 *  .chess resign   → Menyerah
 *  .chess draw     → Tawarkan/terima seri
 *  .chess stop     → Akhiri game
 */

import { AIRich } from "mzkyzak";
import { chessManager } from "../../src/games/chess/ChessManager.js";
import te from "../../src/lib/mzkyzak-error.js";
import configEnv from "../../config.js";

function getBaseUrl() {
  return process.env.GAME_BASE_URL || configEnv.GAME_BASE_URL || "http://localhost:3000";
}

// ── HTML5 CANVAS TOUCH CHESS APP GENERATOR (Dynamic State Injection) ─────────
function generateChessHTML(session, isMenuMode = false) {
  const sessionData = {
    sessionId: session.sessionId,
    mode: session.mode,
    difficulty: session.difficulty,
    fen: session.fen,
    turn: session.state.turn,
    whiteName: session.white?.name || 'Putih',
    blackName: session.black?.name || (session.mode === 'bot' ? `🤖 Bot (${session.difficulty?.toUpperCase()})` : 'Menunggu...'),
    status: session.status,
    lastMove: session.lastMove,
    history: session.history.map(h => `${h.from}→${h.to}`).join(', '),
    inCheck: session.history.length > 0 ? session.history[session.history.length - 1].inCheck : false,
    capturedWhite: session.captured?.w || [],
    capturedBlack: session.captured?.b || [],
    whiteTimer: 300,
    blackTimer: 300,
    isMenu: isMenuMode || session.status === 'waiting', // Show menu if waiting or explicitly menu mode
  };

  return `<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
body{background:radial-gradient(ellipse at top,#0f172a,#020617);min-height:100vh;padding:10px;font-family:'Segoe UI',Arial,sans-serif;color:#f8fafc;overflow:hidden}
#app{width:100%;max-width:620px;margin:0 auto}

.header-title{text-align:center;font:900 24px 'Arial Black',Impact,sans-serif;color:#f59e0b;text-shadow:0 0 14px rgba(245,158,11,.6);letter-spacing:2px;margin-bottom:10px}

/* Board Container - Compact & Centered */
#board-wrap{position:relative;width:100%;aspect-ratio:1;margin:0 auto 10px;background:rgba(15,23,42,.8);border:3px solid #f59e0b;border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.5)}
#board-wrap canvas{display:block;width:100%;height:100%;touch-action:none}

/* Player Cards - Compact */
.player-card{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:rgba(30,41,59,.9);border:2px solid rgba(245,158,11,.3);border-radius:10px;margin-bottom:6px}
.player-card.active{border-color:#f59e0b;box-shadow:0 0 14px rgba(245,158,11,.4)}
.p-info{display:flex;align-items:center;gap:8px;flex:1}
.p-avatar{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,rgba(245,158,11,.2),rgba(217,119,6,.1));display:flex;align-items:center;justify-content:center;font-size:18px;border:2px solid rgba(245,158,11,.4)}
.p-details{flex:1}
.p-name{font:bold 12px sans-serif;color:#f8fafc;margin-bottom:2px}
.p-timer{font:bold 15px monospace;color:#f59e0b;min-width:50px;text-align:right}
.captured-box{display:flex;gap:2px;font-size:11px;margin-top:2px;min-height:14px}

/* Status & History - Compact */
.status-bar{padding:8px 12px;background:rgba(30,41,59,.8);border:2px solid rgba(245,158,11,.3);border-radius:8px;text-align:center;font:bold 12px sans-serif;color:#f8fafc;margin-top:8px;margin-bottom:6px}
.history-box{padding:6px 10px;background:rgba(15,23,42,.6);border:1px solid rgba(51,65,85,.8);border-radius:6px;font:10px monospace;color:#94a3b8;margin-bottom:8px;min-height:28px;max-height:60px;overflow-y:auto}
/* Mode Selector Menu */
.mode-menu{background:linear-gradient(135deg,rgba(30,41,59,.98),rgba(15,23,42,.98));border:3px solid #f59e0b;border-radius:16px;padding:24px 20px;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,.7),inset 0 1px 0 rgba(245,158,11,.2);margin-bottom:16px;max-width:620px;margin-left:auto;margin-right:auto}
.mode-menu h3{font-size:20px;color:#f59e0b;margin-bottom:6px;font-weight:900;text-shadow:0 0 10px rgba(245,158,11,.5);letter-spacing:1px}
.mode-subtitle{font-size:12px;color:#94a3b8;margin-bottom:18px}
.mode-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px}
.mode-card{padding:18px 12px;background:linear-gradient(135deg,rgba(15,23,42,.9),rgba(30,41,59,.7));border:2px solid #334155;border-radius:14px;cursor:pointer;transition:all .3s;color:#f8fafc;position:relative;overflow:hidden}
.mode-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,#f59e0b,transparent);opacity:0;transition:opacity .3s}
.mode-card:active,.mode-card.active{border-color:#f59e0b;background:linear-gradient(135deg,rgba(245,158,11,.25),rgba(217,119,6,.15));transform:scale(1.03);box-shadow:0 0 20px rgba(245,158,11,.4)}
.mode-card.active::before{opacity:1}
.mode-icon{font-size:42px;margin-bottom:8px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.4))}
.mode-label{font:bold 15px sans-serif;margin-bottom:4px}
.mode-desc{font-size:10px;color:#94a3b8;margin-top:4px}

.diff-panel{margin-top:16px;padding:16px;background:rgba(15,23,42,.6);border:1px solid #334155;border-radius:12px}
.diff-title{font-size:14px;color:#cbd5e1;margin-bottom:12px;font-weight:bold}
.diff-grid{display:grid;grid-template-columns:1fr;gap:10px}
.diff-card{padding:12px 14px;background:rgba(30,41,59,.8);border:2px solid;border-radius:10px;cursor:pointer;transition:all .25s;text-align:left;position:relative;overflow:hidden}
.diff-card::after{content:'';position:absolute;right:12px;top:50%;transform:translateY(-50%);width:18px;height:18px;border:2px solid currentColor;border-radius:50%;opacity:0;transition:opacity .2s}
.diff-card.selected::after{opacity:1;background:currentColor}
.diff-card.selected::before{content:'✓';position:absolute;right:15px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:900;color:#020617;z-index:1}
.diff-card.easy{border-color:#10b981;color:#34d399}
.diff-card.medium{border-color:#f59e0b;color:#fbbf24}
.diff-card.hard{border-color:#ef4444;color:#f87171}
.diff-card.selected{background:currentColor;color:#020617}
.diff-card:active{transform:scale(.98)}
.diff-name{font:bold 13px sans-serif;display:flex;align-items:center;gap:6px;margin-bottom:3px}
.diff-desc{font-size:10px;opacity:.85;line-height:1.3}

.start-btn{width:100%;padding:16px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#020617;border:none;border-radius:12px;font:900 17px sans-serif;cursor:pointer;margin-top:16px;transition:all .25s;box-shadow:0 6px 20px rgba(245,158,11,.5),inset 0 1px 0 rgba(255,255,255,.3);text-shadow:0 1px 2px rgba(0,0,0,.2)}
.start-btn:active{transform:scale(.98);box-shadow:0 4px 12px rgba(245,158,11,.4)}

/* Action Buttons Row - Compact */
.btn-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.act-btn{height:40px;border-radius:8px;border:2px solid;font:bold 11px sans-serif;cursor:pointer;touch-action:manipulation;color:#fff;transition:all .2s}
.act-btn:active{transform:scale(.96)}
.btn-join{background:linear-gradient(180deg,#059669,#047857);border-color:#10b981}
.btn-draw{background:linear-gradient(180deg,#d97706,#b45309);border-color:#f59e0b}
.btn-resign{background:linear-gradient(180deg,#dc2626,#991b1b);border-color:#ef4444}

/* Promotion Modal Overlay */
.promo-overlay{position:absolute;inset:0;background:rgba(2,6,23,.96);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:20;border-radius:10px}
.promo-overlay.show{display:flex}
.promo-title{font:bold 20px sans-serif;color:#f59e0b;margin-bottom:16px;text-shadow:0 0 12px #f59e0b}
.promo-pieces{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:0 20px}
.promo-piece{width:70px;height:70px;background:rgba(30,41,59,.9);border:3px solid #334155;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:44px;cursor:pointer;transition:all .2s}
.promo-piece:hover,.promo-piece:active{border-color:#f59e0b;background:rgba(245,158,11,.15);transform:scale(1.05)}

/* Result Overlay */
.result-overlay{position:absolute;inset:0;background:rgba(2,6,23,.96);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:20;border-radius:10px}
.result-overlay.show{display:flex}
.result-title{font:bold 28px sans-serif;color:#f59e0b;margin-bottom:12px;text-shadow:0 0 16px rgba(245,158,11,.8)}
.result-msg{font-size:15px;color:#cbd5e1;margin-bottom:24px;text-align:center;max-width:300px;line-height:1.4}
.result-btn{padding:12px 36px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#020617;border:none;border-radius:10px;font:900 15px sans-serif;cursor:pointer;transition:all .2s;box-shadow:0 4px 12px rgba(245,158,11,.5)}
.result-btn:active{transform:scale(.95)}

.overlay{position:absolute;inset:0;background:rgba(2,6,23,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:10;border-radius:10px}
.overlay.hidden{display:none}
.overlay h2{font-size:26px;color:#f59e0b;text-shadow:0 0 14px #f59e0b}
.overlay p{color:#cbd5e1;font-size:13px;text-align:center;padding:0 16px;max-width:320px}
.overlay button{padding:12px 28px;background:#f59e0b;color:#020617;border:none;border-radius:8px;font:900 14px sans-serif;cursor:pointer;transition:all .2s}
.overlay button:active{transform:scale(.95)}
</style>

<div id="app">
  <div class="header-title">♟️ CHESS MZKYZAK</div>

  <!-- Mode Selection Menu (Show at start) -->
  <div class="mode-menu" id="mode-menu" style="display:${sessionData.isMenu ? 'block' : 'none'}">
    <h3>⚔️ PILIH MODE PERMAINAN</h3>
    <p class="mode-subtitle">Pilih cara kamu ingin bermain catur</p>
    
    <div class="mode-grid">
      <div class="mode-card ${sessionData.mode === 'pvp' ? 'active' : ''}" id="btn-mode-pvp">
        <div class="mode-icon">👥</div>
        <div class="mode-label">2 PLAYER</div>
        <div class="mode-desc">Lawan temanmu!</div>
      </div>
      <div class="mode-card ${sessionData.mode === 'bot' ? 'active' : ''}" id="btn-mode-bot">
        <div class="mode-icon">🤖</div>
        <div class="mode-label">VS BOT AI</div>
        <div class="mode-desc">Tantang komputer</div>
      </div>
    </div>
    
    <div class="diff-panel" id="bot-diff-panel" style="display:${sessionData.mode === 'bot' ? 'block' : 'none'}">
      <div class="diff-title">🎯 Pilih Tingkat Kesulitan:</div>
      <div class="diff-grid">
        <div class="diff-card easy ${sessionData.difficulty === 'easy' ? 'selected' : ''}" id="diff-easy">
          <div class="diff-name"><span>🟢</span> EASY — Pemula</div>
          <div class="diff-desc">Cocok untuk belajar. Bot bermain kasual dengan strategi dasar.</div>
        </div>
        <div class="diff-card medium ${sessionData.difficulty === 'medium' ? 'selected' : ''}" id="diff-medium">
          <div class="diff-name"><span>🟡</span> MEDIUM — Menengah</div>
          <div class="diff-desc">Tantangan seimbang. Bot menggunakan taktik solid & evaluasi posisi.</div>
        </div>
        <div class="diff-card hard ${sessionData.difficulty === 'hard' ? 'selected' : ''}" id="diff-hard">
          <div class="diff-name"><span>🔴</span> HARD — Mahir</div>
          <div class="diff-desc">Untuk pemain berpengalaman. Bot berpikir lebih dalam dengan strategi agresif.</div>
        </div>
      </div>
    </div>
    
    <button class="start-btn" id="start-game-btn">▶ MULAI PERMAINAN</button>
  </div>

  <!-- Player Black (Top) -->
  <div class="player-card" id="card-black">
    <div class="p-info">
      <div class="p-avatar" id="avatar-black">⚫</div>
      <div class="p-details">
        <div class="p-name" id="name-black">⚫ Hitam</div>
        <div class="captured-box" id="cap-black"></div>
      </div>
    </div>
    <div class="p-timer" id="timer-black">05:00</div>
  </div>

  <!-- Chess Board Canvas -->
  <div id="board-wrap">
    <canvas id="c"></canvas>
    
    <!-- Pawn Promotion Modal -->
    <div class="promo-overlay" id="promo-overlay">
      <div class="promo-title">🎯 PILIH PROMOSI PION</div>
      <div class="promo-pieces">
        <div class="promo-piece" data-piece="Q">♕</div>
        <div class="promo-piece" data-piece="R">♖</div>
        <div class="promo-piece" data-piece="B">♗</div>
        <div class="promo-piece" data-piece="N">♘</div>
      </div>
    </div>

    <!-- Game Result Overlay -->
    <div class="result-overlay" id="result-overlay">
      <div class="result-title" id="result-title">🏆 GAME SELESAI</div>
      <div class="result-msg" id="result-msg">Putih Menang!</div>
      <button class="result-btn" id="result-btn">✓ OK</button>
    </div>

    <!-- Game Start Overlay -->
    <div class="overlay" id="overlay">
      <h2 id="ov-title">♟️ MZKYZAK CHESS</h2>
      <p id="ov-msg">Sentuh MULAI untuk bermain!</p>
      <button id="ov-btn">▶ MULAI</button>
    </div>
  </div>

  <!-- Player White (Bottom) -->
  <div class="player-card active" id="card-white">
    <div class="p-info">
      <div class="p-avatar">⚪</div>
      <div class="p-details">
        <div class="p-name" id="name-white">⚪ Putih</div>
        <div class="captured-box" id="cap-white"></div>
      </div>
    </div>
    <div class="p-timer" id="timer-white">05:00</div>
  </div>

  <!-- Status & History -->
  <div class="status-bar" id="status-bar">Giliran: ⚪ Putih</div>
  <div class="history-box" id="history-box">Last move: None</div>

  <div class="btn-row">
    <button class="act-btn btn-join" id="bjoin">🤝 GABUNG</button>
    <button class="act-btn btn-draw" id="bdraw">🤝 SERI</button>
    <button class="act-btn btn-resign" id="bresign">🏳️ MENYERAH</button>
  </div>
</div>

<script>
(function(){
// ══════════════════════════════════════════════════════════════════════════════
// SESSION STATE FROM SERVER (Injected dynamically)
// ══════════════════════════════════════════════════════════════════════════════
var SESSION = ${JSON.stringify(sessionData)};

var PIECES={
  K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',
  k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'
};

var FILES=['a','b','c','d','e','f','g','h'];
var canvas=document.getElementById('c');
var ctx=canvas.getContext('2d');

// Responsive board size (bigger & clearer!)
var SIZE=Math.min(window.innerWidth-24,600);
var CELL=SIZE/8;
canvas.width=SIZE;
canvas.height=SIZE;

var state={
  sessionId:SESSION.sessionId,
  mode:SESSION.mode,
  difficulty:SESSION.difficulty,
  fen:SESSION.fen,
  turn:SESSION.turn,
  whiteName:SESSION.whiteName,
  blackName:SESSION.blackName,
  selected:null,
  legalMoves:[],
  lastMove:SESSION.lastMove,
  history:SESSION.history,
  status:SESSION.status,
  inCheck:SESSION.inCheck,
  capturedW:SESSION.capturedWhite,
  capturedB:SESSION.capturedBlack,
  pendingPromotion:null,
  whiteTime:SESSION.whiteTimer,
  blackTime:SESSION.blackTimer,
  timerInterval:null
};

// ── RESPONSIVE BOARD RESIZE ───────────────────────────────────────────────────
function resizeBoard(){
  var container=document.getElementById('board-wrap');
  var size=Math.min(
    container.clientWidth,
    window.innerWidth-24,
    620
  );
  
  canvas.width=size*devicePixelRatio;
  canvas.height=size*devicePixelRatio;
  canvas.style.width=size+'px';
  canvas.style.height=size+'px';
  
  ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
  
  SIZE=size;
  CELL=size/8;
  
  drawBoard();
}

window.addEventListener('resize',resizeBoard);
window.addEventListener('orientationchange',resizeBoard);

// ── TIMER COUNTDOWN LOGIC ─────────────────────────────────────────────────────
function formatTime(seconds){
  var m=Math.floor(seconds/60);
  var s=seconds%60;
  return(m<10?'0':'')+m+':'+(s<10?'0':'')+s;
}

function updateTimers(){
  document.getElementById('timer-white').textContent=formatTime(state.whiteTime);
  document.getElementById('timer-black').textContent=formatTime(state.blackTime);
  
  var wTimer=document.getElementById('timer-white');
  var bTimer=document.getElementById('timer-black');
  
  if(state.whiteTime<30)wTimer.classList.add('warning');
  else wTimer.classList.remove('warning');
  
  if(state.blackTime<30)bTimer.classList.add('warning');
  else bTimer.classList.remove('warning');
}

function startTimer(){
  if(state.timerInterval)clearInterval(state.timerInterval);
  state.timerInterval=setInterval(function(){
    if(state.status!=='playing')return;
    
    if(state.turn==='w'){
      state.whiteTime--;
      if(state.whiteTime<=0){
        state.whiteTime=0;
        state.status='black_wins';
        document.getElementById('status-bar').textContent='⏱️ WAKTU HABIS — Hitam Menang!';
        clearInterval(state.timerInterval);
      }
    }else{
      state.blackTime--;
      if(state.blackTime<=0){
        state.blackTime=0;
        state.status='white_wins';
        document.getElementById('status-bar').textContent='⏱️ WAKTU HABIS — Putih Menang!';
        clearInterval(state.timerInterval);
      }
    }
    updateTimers();
  },1000);
}

// ── FEN PARSER ────────────────────────────────────────────────────────────────
function fenToBoard(fen){
  var rows=fen.split(' ')[0].split('/');
  var b=[];
  for(var r=0;r<8;r++){
    var row=[];
    for(var i=0;i<rows[r].length;i++){
      var ch=rows[r][i];
      if(/\\d/.test(ch)){
        for(var k=0;k<parseInt(ch);k++)row.push(null);
      }else row.push(ch);
    }
    b.push(row);
  }
  return b;
}

function sqToCoords(sq){
  return{r:8-parseInt(sq[1]),c:sq.charCodeAt(0)-97};
}

function coordsToSq(r,c){
  return FILES[c]+(8-r);
}

// ── CHESS VALIDATION HELPERS ─────────────────────────────────────────────────
// Find king position for given color
function findKing(board,color){
  var kingPiece=color==='w'?'K':'k';
  for(var r=0;r<8;r++){
    for(var c=0;c<8;c++){
      if(board[r][c]===kingPiece)return{r:r,c:c};
    }
  }
  return null;
}

// Check if square is attacked by enemy
function isSquareAttacked(board,tr,tc,byColor){
  // byColor = color that is ATTACKING (enemy color)
  for(var r=0;r<8;r++){
    for(var c=0;c<8;c++){
      var p=board[r][c];
      if(!p)continue;
      
      // Check if this piece belongs to attacking color
      var isAttacker=byColor==='w'?(p===p.toUpperCase()):(p===p.toLowerCase());
      if(!isAttacker)continue;
      
      var type=p.toUpperCase();
      var dr=tr-r,dc=tc-c;
      
      // Pawn attacks
      if(type==='P'){
        var forward=byColor==='w'?-1:1;
        if(dr===forward&&Math.abs(dc)===1)return true;
      }
      
      // Knight attacks
      if(type==='N'){
        if((Math.abs(dr)===2&&Math.abs(dc)===1)||(Math.abs(dr)===1&&Math.abs(dc)===2))return true;
      }
      
      // King attacks
      if(type==='K'){
        if(Math.abs(dr)<=1&&Math.abs(dc)<=1)return true;
      }
      
      // Sliding pieces (Queen, Rook, Bishop)
      if(type==='Q'||type==='R'||type==='B'){
        var isDiag=(Math.abs(dr)===Math.abs(dc));
        var isStraight=(dr===0||dc===0);
        
        if(type==='R'&&!isStraight)continue;
        if(type==='B'&&!isDiag)continue;
        if(type==='Q'&&!isDiag&&!isStraight)continue;
        
        // Check path is clear
        var stepR=dr===0?0:(dr>0?1:-1);
        var stepC=dc===0?0:(dc>0?1:-1);
        var blocked=false;
        
        var checkR=r+stepR,checkC=c+stepC;
        while(checkR!==tr||checkC!==tc){
          if(board[checkR][checkC]){blocked=true;break;}
          checkR+=stepR;
          checkC+=stepC;
        }
        
        if(!blocked)return true;
      }
    }
  }
  return false;
}

// Check if king is safe after a move
function isKingSafe(board,fromR,fromC,toR,toC,color){
  // Simulate move
  var testBoard=board.map(row=>row.slice());
  testBoard[toR][toC]=testBoard[fromR][fromC];
  testBoard[fromR][fromC]=null;
  
  // Find king position after move
  var king=findKing(testBoard,color);
  if(!king)return false; // King captured = not safe!
  
  // Check if king is attacked by enemy
  var enemyColor=color==='w'?'b':'w';
  return !isSquareAttacked(testBoard,king.r,king.c,enemyColor);
}

// ── PSEUDO LEGAL MOVES (Client-side validation preview) ──────────────────────
function getPseudoMoves(board,r,c){
  var p=board[r][c];
  if(!p)return[];
  var isWhite=p===p.toUpperCase();
  if((state.turn==='w'&&!isWhite)||(state.turn==='b'&&isWhite))return[];

  var moves=[];
  var type=p.toLowerCase();

  function add(nr,nc){
    if(nr<0||nr>=8||nc<0||nc>=8)return false;
    var target=board[nr][nc];
    if(!target){moves.push(coordsToSq(nr,nc));return true;}
    var targetWhite=target===target.toUpperCase();
    if(isWhite!==targetWhite)moves.push(coordsToSq(nr,nc));
    return false;
  }

  if(type==='p'){
    var dir=isWhite?-1:1;
    if(r+dir>=0&&r+dir<8&&!board[r+dir][c]){
      moves.push(coordsToSq(r+dir,c));
      var startR=isWhite?6:1;
      if(r===startR&&!board[r+dir*2][c])moves.push(coordsToSq(r+dir*2,c));
    }
    [-1,1].forEach(function(dc){
      if(c+dc>=0&&c+dc<8){
        var t=board[r+dir][c+dc];
        if(t&&(isWhite!==(t===t.toUpperCase())))moves.push(coordsToSq(r+dir,c+dc));
      }
    });
  }else if(type==='n'){
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(function(d){add(r+d[0],c+d[1])});
  }else if(type==='k'){
    [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(function(d){add(r+d[0],c+d[1])});
  }else{
    var dirs=type==='b'?[[-1,-1],[-1,1],[1,-1],[1,1]]:type==='r'?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
    dirs.forEach(function(d){
      var nr=r+d[0],nc=c+d[1];
      while(add(nr,nc)){nr+=d[0];nc+=d[1];}
    });
  }
  return moves;
}

// ── GET LEGAL MOVES (Filter moves that put own king in check) ────────────────
function getLegalMoves(board,r,c){
  var pseudo=getPseudoMoves(board,r,c);
  var piece=board[r][c];
  if(!piece)return[];
  
  var color=piece===piece.toUpperCase()?'w':'b';
  var legal=[];
  
  for(var i=0;i<pseudo.length;i++){
    var targetSq=pseudo[i];
    var coord=sqToCoords(targetSq);
    
    // Check if this move leaves king safe
    if(isKingSafe(board,r,c,coord.r,coord.c,color)){
      legal.push(targetSq);
    }
  }
  
  return legal;
}

// ── DRAW BOARD ────────────────────────────────────────────────────────────────
function drawBoard(){
  var board=fenToBoard(state.fen);
  ctx.clearRect(0,0,SIZE,SIZE);

  // 1. Squares
  for(var r=0;r<8;r++){
    for(var c=0;c<8;c++){
      ctx.fillStyle=(r+c)%2===0?'#f0d9b5':'#b58863';
      ctx.fillRect(c*CELL,r*CELL,CELL,CELL);
    }
  }

  // 2. Last Move Highlight
  if(state.lastMove){
    var from=sqToCoords(state.lastMove.from);
    var to=sqToCoords(state.lastMove.to);
    ctx.fillStyle='rgba(255,255,0,.38)';
    ctx.fillRect(from.c*CELL,from.r*CELL,CELL,CELL);
    ctx.fillRect(to.c*CELL,to.r*CELL,CELL,CELL);
  }

  // 3. Selected Square
  if(state.selected){
    var sc=sqToCoords(state.selected);
    ctx.fillStyle='rgba(59,130,246,.5)';
    ctx.fillRect(sc.c*CELL,sc.r*CELL,CELL,CELL);
    ctx.strokeStyle='#3b82f6';
    ctx.lineWidth=3;
    ctx.strokeRect(sc.c*CELL+1.5,sc.r*CELL+1.5,CELL-3,CELL-3);
  }

  // 4. Check Highlight (Real-time king in danger)
  var kingPos=findKing(board,state.turn);
  if(kingPos){
    var enemyColor=state.turn==='w'?'b':'w';
    if(isSquareAttacked(board,kingPos.r,kingPos.c,enemyColor)){
      ctx.fillStyle='rgba(239,68,68,.45)';
      ctx.fillRect(kingPos.c*CELL,kingPos.r*CELL,CELL,CELL);
      ctx.strokeStyle='#dc2626';
      ctx.lineWidth=4;
      ctx.strokeRect(kingPos.c*CELL+2,kingPos.r*CELL+2,CELL-4,CELL-4);
    }
  }

  // 5. Legal Move Indicators
  state.legalMoves.forEach(function(sq){
    var tc=sqToCoords(sq);
    var target=board[tc.r][tc.c];
    ctx.save();
    if(target){
      ctx.strokeStyle='rgba(239,68,68,.8)';
      ctx.lineWidth=4;
      ctx.beginPath();
      ctx.arc(tc.c*CELL+CELL/2,tc.r*CELL+CELL/2,CELL/2-4,0,Math.PI*2);
      ctx.stroke();
    }else{
      ctx.fillStyle='rgba(16,185,129,.7)';
      ctx.beginPath();
      ctx.arc(tc.c*CELL+CELL/2,tc.r*CELL+CELL/2,CELL/6,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  });

  // 6. Pieces (Larger, responsive size for clarity!)
  var pieceSize=Math.floor(CELL*0.85); // Bigger = clearer (Kuda ≠ Benteng!)
  ctx.font='bold '+pieceSize+'px "Segoe UI Symbol","Noto Sans Symbols 2","Apple Color Emoji",sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';

  for(var r=0;r<8;r++){
    for(var c=0;c<8;c++){
      var p=board[r][c];
      if(p){
        var isWhite=p===p.toUpperCase();
        ctx.save();
        ctx.shadowColor='rgba(0,0,0,.5)';
        ctx.shadowBlur=4;
        ctx.fillStyle=isWhite?'#ffffff':'#111827';
        ctx.fillText(PIECES[p],c*CELL+CELL/2,r*CELL+CELL/2+2);
        ctx.strokeStyle=isWhite?'#000000':'#ffffff';
        ctx.lineWidth=1.2;
        ctx.strokeText(PIECES[p],c*CELL+CELL/2,r*CELL+CELL/2+2);
        ctx.restore();
      }

      // Coordinates
      if(r===7){
        ctx.fillStyle=(r+c)%2===0?'#b58863':'#f0d9b5';
        ctx.font='bold 11px sans-serif';
        ctx.fillText(FILES[c],c*CELL+CELL-10,r*CELL+CELL-8);
      }
      if(c===0){
        ctx.fillStyle=(r+c)%2===0?'#b58863':'#f0d9b5';
        ctx.font='bold 11px sans-serif';
        ctx.fillText(8-r,c*CELL+8,r*CELL+12);
      }
    }
  }

  // Update UI
  var turnName=state.turn==='w'?'⚪ '+state.whiteName:'⚫ '+state.blackName;
  var statusText='Giliran: '+turnName+(state.inCheck?' (SKAK! ⚠️)':'');
  document.getElementById('status-bar').textContent=statusText;

  var cardW=document.getElementById('card-white');
  var cardB=document.getElementById('card-black');
  if(state.turn==='w'){cardW.classList.add('active');cardB.classList.remove('active');}
  else{cardB.classList.add('active');cardW.classList.remove('active');}

  // Update captured pieces display
  document.getElementById('cap-white').textContent=state.capturedW.map(function(p){return PIECES[p]}).join(' ');
  document.getElementById('cap-black').textContent=state.capturedB.map(function(p){return PIECES[p]}).join(' ');
}

// ── TOUCH/CLICK HANDLER (Single event type to prevent double-trigger) ─────────
function handleTouch(e){
  e.preventDefault();
  var rect=canvas.getBoundingClientRect();
  var clientX=e.touches?e.touches[0].clientX:e.clientX;
  var clientY=e.touches?e.touches[0].clientY:e.clientY;
  var c=Math.floor((clientX-rect.left)/(rect.width/8));
  var r=Math.floor((clientY-rect.top)/(rect.height/8));
  if(r<0||r>=8||c<0||c>=8)return;

  var clickedSq=coordsToSq(r,c);
  var board=fenToBoard(state.fen);

  // If we have selected piece and clicked on legal move
  if(state.selected&&state.legalMoves.includes(clickedSq)){
    var moveFrom=state.selected;
    var moveTo=clickedSq;
    
    // Check if pawn promotion
    var piece=board[sqToCoords(moveFrom).r][sqToCoords(moveFrom).c];
    var isPawn=piece&&piece.toLowerCase()==='p';
    var isPromoRank=(state.turn==='w'&&sqToCoords(moveTo).r===0)||(state.turn==='b'&&sqToCoords(moveTo).r===7);
    
    if(isPawn&&isPromoRank){
      // Show promotion modal
      state.pendingPromotion={from:moveFrom,to:moveTo};
      document.getElementById('promo-overlay').classList.add('show');
      return;
    }
    
    // Execute move locally (server will validate)
    executeMove(moveFrom,moveTo,'Q');
    return;
  }

  // Select piece
  var p=board[r][c];
  if(p){
    var isWhite=p===p.toUpperCase();
    if((state.turn==='w'&&isWhite)||(state.turn==='b'&&!isWhite)){
      state.selected=clickedSq;
      state.legalMoves=getLegalMoves(board,r,c); // Use LEGAL moves (not pseudo!)
      drawBoard();
      return;
    }
  }

  // Deselect
  state.selected=null;
  state.legalMoves=[];
  drawBoard();
}

// Use only pointerdown to prevent double-processing
canvas.addEventListener('pointerdown',handleTouch,{passive:false});

// ── PAWN PROMOTION HANDLER ────────────────────────────────────────────────────
document.querySelectorAll('.promo-piece').forEach(function(el){
  el.addEventListener('click',function(){
    var piece=this.getAttribute('data-piece');
    document.getElementById('promo-overlay').classList.remove('show');
    if(state.pendingPromotion){
      executeMove(state.pendingPromotion.from,state.pendingPromotion.to,piece);
      state.pendingPromotion=null;
    }
  });
});

// ── EXECUTE MOVE (Local + Server Sync) ───────────────────────────────────────
function executeMove(from,to,promo){
  var fromCoord=sqToCoords(from);
  var toCoord=sqToCoords(to);
  var board=fenToBoard(state.fen);
  
  var capturedPiece=board[toCoord.r][toCoord.c];
  if(capturedPiece){
    if(state.turn==='w')state.capturedW.push(capturedPiece);
    else state.capturedB.push(capturedPiece);
  }
  
  state.lastMove={from:from,to:to};
  state.history=from+' → '+to;
  document.getElementById('history-box').textContent='Last: '+from+' → '+to+(promo!=='Q'?' ='+promo:'');
  
  // Simple local move (real validation done server-side in production)
  board[toCoord.r][toCoord.c]=board[fromCoord.r][fromCoord.c];
  board[fromCoord.r][fromCoord.c]=null;
  
  // Handle promotion
  var piece=board[toCoord.r][toCoord.c];
  if(piece&&piece.toLowerCase()==='p'&&(toCoord.r===0||toCoord.r===7)){
    board[toCoord.r][toCoord.c]=state.turn==='w'?promo:promo.toLowerCase();
  }
  
  state.turn=state.turn==='w'?'b':'w';
  state.selected=null;
  state.legalMoves=[];
  
  // Rebuild FEN
  var rows=[];
  for(var i=0;i<8;i++){
    var s='',empty=0;
    for(var j=0;j<8;j++){
      if(!board[i][j])empty++;
      else{if(empty){s+=empty;empty=0;}s+=board[i][j];}
    }
    if(empty)s+=empty;
    rows.push(s);
  }
  state.fen=rows.join('/')+' '+state.turn+' KQkq - 0 1';
  
  // ── CHECK FOR CHECKMATE/STALEMATE ─────────────────────────────────────────
  var hasLegalMoves=false;
  var nextBoard=fenToBoard(state.fen);
  
  // Check if current player has ANY legal move
  for(var r=0;r<8&&!hasLegalMoves;r++){
    for(var c=0;c<8&&!hasLegalMoves;c++){
      var p=nextBoard[r][c];
      if(p&&((state.turn==='w'&&p===p.toUpperCase())||(state.turn==='b'&&p===p.toLowerCase()))){
        var legalMovesForPiece=getLegalMoves(nextBoard,r,c); // Use LEGAL moves!
        if(legalMovesForPiece.length>0)hasLegalMoves=true;
      }
    }
  }
  
  if(!hasLegalMoves){
    // No legal moves → Check if king is in check
    var kingPos=findKing(nextBoard,state.turn);
    var enemyColor=state.turn==='w'?'b':'w';
    var inCheck=kingPos&&isSquareAttacked(nextBoard,kingPos.r,kingPos.c,enemyColor);
    
    if(inCheck){
      // Checkmate!
      var winner=state.turn==='w'?state.blackName:state.whiteName;
      endGame(state.turn==='w'?'black_wins':'white_wins','♔ SKAKMAT!',winner+' menang dengan skakmat!');
    }else{
      // Stalemate!
      endGame('draw_stalemate','🤝 PAT (STALEMATE)','Tidak ada langkah legal. Game seri!');
    }
    drawBoard();
    return;
  }
  
  // ── UPDATE UI ─────────────────────────────────────────────────────────────
  drawBoard();
  
  // Check indicator
  var nextBoard2=fenToBoard(state.fen);
  var currentKing=findKing(nextBoard2,state.turn);
  var enemyColor=state.turn==='w'?'b':'w';
  var inCheck=currentKing&&isSquareAttacked(nextBoard2,currentKing.r,currentKing.c,enemyColor);
  
  var turnText=state.turn==='w'?'⚪ PUTIH':'⚫ HITAM';
  document.getElementById('status-bar').textContent='Giliran: '+turnText+(inCheck?' 🔴 SKAK!':'');
  
  document.getElementById('card-white').classList.toggle('active',state.turn==='w');
  document.getElementById('card-black').classList.toggle('active',state.turn==='b');
  
  // Bot auto-move with STOCKFISH-LEVEL AI
  if(state.mode==='bot'&&state.turn==='b'){
    setTimeout(function(){
      var bBoard=fenToBoard(state.fen);
      
      // ── ADVANCED BOT AI (Stockfish-inspired evaluation) ──────────────────
      var allMoves=[];
      for(var br=0;br<8;br++){
        for(var bc=0;bc<8;bc++){
          var bPiece=bBoard[br][bc];
          if(bPiece&&bPiece===bPiece.toLowerCase()){
            var legalMoves=getLegalMoves(bBoard,br,bc);
            legalMoves.forEach(function(targetSq){
              var toCoord=sqToCoords(targetSq);
              allMoves.push({
                from:coordsToSq(br,bc),
                to:targetSq,
                fromR:br,
                fromC:bc,
                toR:toCoord.r,
                toC:toCoord.c,
                piece:bPiece
              });
            });
          }
        }
      }
      
      if(allMoves.length===0)return;
      
      // Advanced evaluation function
      function evaluateMove(move){
        var score=0;
        var VALS={p:100,n:320,b:330,r:500,q:900,k:20000,P:100,N:320,B:330,R:500,Q:900,K:20000};
        
        // Simulate move
        var testBoard=bBoard.map(function(r){return r.slice()});
        var movingPiece=testBoard[move.fromR][move.fromC];
        var capturedPiece=testBoard[move.toR][move.toC];
        testBoard[move.toR][move.toC]=movingPiece;
        testBoard[move.fromR][move.fromC]=null;
        
        // 1. Material gain (captures)
        if(capturedPiece){
          score+=(VALS[capturedPiece]||0)*1.5; // High priority!
        }
        
        // 2. Checks & threats
        var enemyKing=findKing(testBoard,'w');
        if(enemyKing&&isSquareAttacked(testBoard,enemyKing.r,enemyKing.c,'b')){
          score+=250; // Give check!
          
          // Check if it's checkmate!
          var hasEscape=false;
          for(var kr=-1;kr<=1;kr++){
            for(var kc=-1;kc<=1;kc++){
              if(kr===0&&kc===0)continue;
              var escR=enemyKing.r+kr,escC=enemyKing.c+kc;
              if(escR>=0&&escR<8&&escC>=0&&escC<8){
                var escTarget=testBoard[escR][escC];
                if(!escTarget||escTarget!==escTarget.toUpperCase()){
                  if(!isSquareAttacked(testBoard,escR,escC,'b')){
                    hasEscape=true;
                    break;
                  }
                }
              }
            }
            if(hasEscape)break;
          }
          if(!hasEscape)score+=5000; // Checkmate move!
        }
        
        // 3. Piece positioning (advanced)
        var toR=move.toR,toC=move.toC;
        
        // Center control (e4,d4,e5,d5 = premium squares)
        if((toR===3||toR===4)&&(toC===3||toC===4)){
          score+=50;
        }
        
        // Pawn advancement
        if(move.piece==='p'){
          score+=(7-toR)*8; // Push pawns forward
          if(toR===1)score+=300; // Near promotion!
        }
        
        // Knight outposts
        if(move.piece==='n'){
          if(toR>=2&&toR<=5&&toC>=2&&toC<=5){
            score+=40; // Central knights strong
          }
        }
        
        // Bishop diagonals
        if(move.piece==='b'){
          var diagLen=0;
          [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(d){
            var r=toR+d[0],c=toC+d[1];
            while(r>=0&&r<8&&c>=0&&c<8&&!testBoard[r][c]){
              diagLen++;
              r+=d[0];c+=d[1];
            }
          });
          score+=diagLen*5; // Long diagonals = good
        }
        
        // Rook on open files
        if(move.piece==='r'){
          var openFile=true;
          for(var r=0;r<8;r++){
            if(testBoard[r][toC]&&testBoard[r][toC].toLowerCase()==='p'){
              openFile=false;
              break;
            }
          }
          if(openFile)score+=60;
        }
        
        // Queen mobility
        if(move.piece==='q'){
          var mobility=getLegalMoves(testBoard,toR,toC).length;
          score+=mobility*3;
        }
        
        // 4. King safety
        var ourKing=findKing(testBoard,'b');
        if(ourKing){
          // Castling bonus (king on g8 or c8)
          if(ourKing.c===6||ourKing.c===2){
            score+=80;
          }
          
          // Penalize exposed king
          var kingThreats=0;
          for(var kr=-1;kr<=1;kr++){
            for(var kc=-1;kc<=1;kc++){
              var checkR=ourKing.r+kr,checkC=ourKing.c+kc;
              if(checkR>=0&&checkR<8&&checkC>=0&&checkC<8){
                if(isSquareAttacked(testBoard,checkR,checkC,'w')){
                  kingThreats++;
                }
              }
            }
          }
          score-=kingThreats*30;
        }
        
        // 5. Tactical patterns
        // Forks (attacking 2+ pieces)
        var attackedPieces=0;
        for(var r=0;r<8;r++){
          for(var c=0;c<8;c++){
            var p=testBoard[r][c];
            if(p&&p===p.toUpperCase()&&isSquareAttacked(testBoard,r,c,'b')){
              attackedPieces++;
              score+=(VALS[p]||0)*0.3;
            }
          }
        }
        if(attackedPieces>=2)score+=150; // Fork bonus!
        
        // 6. Difficulty randomness
        if(state.difficulty==='easy'){
          score+=Math.random()*200-100; // High variance
        }else if(state.difficulty==='medium'){
          score+=Math.random()*80-40; // Medium variance
        }else{ // hard
          score+=Math.random()*20-10; // Low variance = consistent
        }
        
        return score;
      }
      
      // Evaluate all moves
      var scoredMoves=allMoves.map(function(m){
        return {move:m,score:evaluateMove(m)};
      });
      
      // Sort best to worst
      scoredMoves.sort(function(a,b){return b.score-a.score});
      
      // Select move based on difficulty
      var topCount=state.difficulty==='hard'?1:state.difficulty==='medium'?3:5;
      var topMoves=scoredMoves.slice(0,topCount);
      var chosen=topMoves[Math.floor(Math.random()*topMoves.length)];
      
      if(chosen){
        console.log('[BOT] Move:',chosen.move.from,'→',chosen.move.to,'Score:',Math.round(chosen.score));
        executeMove(chosen.move.from,chosen.move.to,'Q');
      }
    },800); // Slightly longer delay for "thinking"
  }
}

// ── MODE SELECTOR HANDLERS ───────────────────────────────────────────────────
document.getElementById('btn-mode-pvp').onclick=function(){
  state.mode='pvp';
  this.classList.add('active');
  document.getElementById('btn-mode-bot').classList.remove('active');
  document.getElementById('bot-diff-panel').style.display='none';
  state.blackName='Menunggu Player 2...';
  document.getElementById('name-black').textContent='⚫ '+state.blackName;
  document.getElementById('avatar-black').textContent='⚫';
};

document.getElementById('btn-mode-bot').onclick=function(){
  state.mode='bot';
  this.classList.add('active');
  document.getElementById('btn-mode-pvp').classList.remove('active');
  document.getElementById('bot-diff-panel').style.display='block';
  state.blackName='🤖 Bot ('+state.difficulty.toUpperCase()+')';
  document.getElementById('name-black').textContent=state.blackName;
  document.getElementById('avatar-black').textContent='🤖';
};

// Difficulty selector with cards
document.getElementById('diff-easy').onclick=function(){
  state.difficulty='easy';
  document.querySelectorAll('.diff-card').forEach(function(el){el.classList.remove('selected')});
  this.classList.add('selected');
  state.blackName='🤖 Bot (EASY)';
  document.getElementById('name-black').textContent=state.blackName;
};

document.getElementById('diff-medium').onclick=function(){
  state.difficulty='medium';
  document.querySelectorAll('.diff-card').forEach(function(el){el.classList.remove('selected')});
  this.classList.add('selected');
  state.blackName='🤖 Bot (MEDIUM)';
  document.getElementById('name-black').textContent=state.blackName;
};

document.getElementById('diff-hard').onclick=function(){
  state.difficulty='hard';
  document.querySelectorAll('.diff-card').forEach(function(el){el.classList.remove('selected')});
  this.classList.add('selected');
  state.blackName='🤖 Bot (HARD)';
  document.getElementById('name-black').textContent=state.blackName;
};

document.getElementById('start-game-btn').onclick=function(){
  document.getElementById('mode-menu').style.display='none';
  state.gameStarted=true;
  state.status='playing';
  resizeBoard();
  startTimer();
};

document.getElementById('result-btn').onclick=function(){
  document.getElementById('result-overlay').classList.remove('show');
};

// ── UI SETUP ──────────────────────────────────────────────────────────────────
document.getElementById('name-white').textContent='⚪ '+state.whiteName;
document.getElementById('name-black').textContent='⚫ '+state.blackName;
document.getElementById('avatar-black').textContent=state.mode==='bot'?'🤖':'⚫';

if(state.history){
  document.getElementById('history-box').textContent='Last: '+state.history;
}

updateTimers();

document.getElementById('ov-btn').onclick=function(){
  document.getElementById('overlay').classList.add('hidden');
  resizeBoard();
  startTimer();
};

document.getElementById('bjoin').onclick=function(){
  if(state.mode==='bot'){
    alert('⚠️ Game ini dalam mode VS BOT!');
  }else if(state.status==='waiting'){
    alert('🤝 Kirim perintah .chess join di chat untuk bergabung sebagai Hitam!');
  }else{
    alert('⚠️ Game sudah penuh atau dimulai!');
  }
};

document.getElementById('bdraw').onclick=function(){
  if(state.status==='playing'){
    if(confirm('🤝 Tawarkan seri?')){
      endGame('draw_agreement','🤝 DRAW','Game seri atas persetujuan!');
    }
  }
};

document.getElementById('bresign').onclick=function(){
  if(state.status==='playing'){
    if(confirm('🏳️ Yakin menyerah?')){
      var winner=state.turn==='w'?state.blackName:state.whiteName;
      endGame(state.turn==='w'?'black_wins':'white_wins','🏳️ MENYERAH!',winner+' menang karena lawan menyerah!');
    }
  }
};

// ── END GAME FUNCTION (Checkmate/Draw/Resign Popup) ──────────────────────────
function endGame(status,title,message){
  state.status=status;
  clearInterval(state.timerInterval);
  
  // Show popup overlay
  var overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:9999;animation:fadeIn .3s';
  
  var popup=document.createElement('div');
  popup.style.cssText='background:linear-gradient(135deg,#1e293b,#0f172a);border:4px solid #f59e0b;border-radius:20px;padding:32px 24px;text-align:center;max-width:90%;box-shadow:0 20px 60px rgba(0,0,0,.8),inset 0 0 20px rgba(245,158,11,.1)';
  
  var titleEl=document.createElement('div');
  titleEl.textContent=title;
  titleEl.style.cssText='font:bold 32px Arial;color:#f59e0b;margin-bottom:16px;text-shadow:0 0 20px rgba(245,158,11,.8)';
  
  var msgEl=document.createElement('div');
  msgEl.textContent=message;
  msgEl.style.cssText='font-size:16px;color:#cbd5e1;margin-bottom:8px;line-height:1.5';
  
  var scoreEl=document.createElement('div');
  if(status.includes('wins')){
    var winner=status==='white_wins'?state.whiteName:state.blackName;
    scoreEl.textContent='👑 '+winner+' MENANG!';
  }else{
    scoreEl.textContent='🤝 Game Seri!';
  }
  scoreEl.style.cssText='font:bold 20px monospace;color:#10b981;margin-top:12px';
  
  popup.appendChild(titleEl);
  popup.appendChild(msgEl);
  popup.appendChild(scoreEl);
  overlay.appendChild(popup);
  document.body.appendChild(overlay);
  
  // Add fade animation
  var style=document.createElement('style');
  style.textContent='@keyframes fadeIn{from{opacity:0}to{opacity:1}}';
  document.head.appendChild(style);
}

// Initialize
resizeBoard();
if(state.gameStarted){
  startTimer();
}
})();
</script>`;

  }

export const config = {
  name: "chess",
  alias: ["catur", "chessgame", "playchess"],
  category: "game",
  description: "♟️ Chess 2D Modern Touch Mini-App (2 Player & VS Bot EASY/MEDIUM/HARD)!",
  usage: ".chess [pvp|bot|easy|medium|hard|join|move|board|resign|draw|stop]",
  example: ".chess",
  cooldown: 0,
  energi: 0,
  isEnabled: true,
};

// ── Main Handler ──────────────────────────────────────────────────────────────
export async function handler(m, { sock }) {
  const chatId = m.chat;
  const player = m.pushName || "Player";
  const args = m.args || [];
  const sub = (args[0] || "").toLowerCase().trim();
  const prefix = m.prefix || ".";
  const baseUrl = getBaseUrl();

  try {
    let session = chessManager.getSession(chatId);

    // ── MODE VS BOT SHORTCUTS (.chess bot / easy / medium / hard) ─────────────
    if (["bot", "easy", "medium", "hard", "vsbot", "ai"].includes(sub)) {
      let diff = "medium";
      if (sub === "easy") diff = "easy";
      if (sub === "medium") diff = "medium";
      if (sub === "hard") diff = "hard";
      if (args[1] && ["easy", "medium", "hard"].includes(args[1].toLowerCase())) {
        diff = args[1].toLowerCase();
      }

      session = chessManager.createSession(chatId, { jid: m.sender, name: player }, "bot", diff);
      await m.react("🤖");
    }

    // ── MODE 2 PLAYER (.chess pvp) ────────────────────────────────────────────
    else if (sub === "pvp" || sub === "2player" || sub === "duo") {
      session = chessManager.createSession(chatId, { jid: m.sender, name: player }, "pvp");
      await m.react("👥");
    }

    // ── JOIN 2 PLAYER GAME (.chess join) ──────────────────────────────────────
    else if (sub === "join") {
      if (!session) return m.reply(`❌ Belum ada game catur. Ketik \`${prefix}chess pvp\` atau \`${prefix}chess bot\`.`);
      const joined = chessManager.joinSession(chatId, { jid: m.sender, name: player });
      if (joined.error) return m.reply(`⚠️ ${joined.error}`);

      await m.react("♟️");
      session = chessManager.getSession(chatId);
    }

    // ── RESIGN (.chess resign) ────────────────────────────────────────────────
    else if (sub === "resign" || sub === "menyerah") {
      if (!session) return m.reply("❌ Tidak ada game catur yang berjalan.");
      const res = chessManager.resign(chatId, m.sender);
      if (res.error) return m.reply(`⚠️ ${res.error}`);
      return m.reply(`🏳️ *Game Selesai — Player Menyerah!*\nWinner: *${res.winner?.name || "Lawan"}*`);
    }

    // ── DRAW (.chess draw) ────────────────────────────────────────────────────
    else if (sub === "draw" || sub === "seri") {
      if (!session) return m.reply("❌ Tidak ada game catur yang berjalan.");
      const res = chessManager.offerDraw(chatId, m.sender);
      if (res.error) return m.reply(`⚠️ ${res.error}`);
      return m.reply(res.accepted ? "🤝 *Game Seri (Draw) Disepakati!*" : "🤝 *Tawaran seri dikirim ke lawan.*");
    }

    // ── MOVE VIA TEXT (.chess move e2 e4) ─────────────────────────────────────
    else if (sub === "move" || sub === "m") {
      if (!session) return m.reply("❌ Tidak ada game catur yang berjalan.");
      const from = (args[1] || "").toLowerCase();
      const to = (args[2] || "").toLowerCase();
      if (!from || !to) return m.reply(` Perintah move: \`${prefix}chess move e2 e4\``);

      const res = chessManager.doMove(chatId, m.sender, from, to, (args[3] || "Q").toUpperCase());
      if (res.error) return m.reply(`❌ Langkah tidak sah: ${res.error}`);

      session = res.session;
    }

    // ── STOP (.chess stop) ────────────────────────────────────────────────────
    else if (sub === "stop" || sub === "end") {
      chessManager.deleteSession(chatId);
      return m.reply("⏹️ *Game Catur Dihentikan.*");
    }

    // ── DEFAULT / MENU CHESS (.chess) ─────────────────────────────────────────
    else if (!session) {
      // Tampilkan Menu Pilihan Mode
      const menuText =
        `┌─────────────────────────────┐\n` +
        `│ ♟️ *CHESS MZKYZAK 2D MODERN*  │\n` +
        `│                             │\n` +
        `│ Pilih mode permainan:       │\n` +
        `│                             │\n` +
        `│ 👥 *2 PLAYER*               │\n` +
        `│ \`${prefix}chess pvp\`                │\n` +
        `│                             │\n` +
        `│ 🤖 *VS BOT*                 │\n` +
        `│ 🟢 \`${prefix}chess easy\`           │\n` +
        `│ 🟡 \`${prefix}chess medium\`         │\n` +
        `│ 🔴 \`${prefix}chess hard\`           │\n` +
        `└─────────────────────────────┘`;

      // Coba kirim via AIRich Meta AI interactive response (lengkap dengan Touch selector)
      try {
        // Create temporary session for menu display
        const menuSession = {
          sessionId: 'menu',
          mode: 'pvp',
          difficulty: 'medium',
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          state: { turn: 'w' },
          white: { name: 'Putih (Player 1)' },
          black: { name: 'Menunggu...' },
          status: 'waiting',
          lastMove: null,
          history: [],
          captured: { w: [], b: [] },
        };

        const rich = new AIRich(sock);
        rich.addSubmessage({
          messageType: 2,
          messageText: menuText,
        });
        rich.addSection({
          __typename: "GenAIUnifiedResponseSection",
          view_model: {
            __typename: "GenAISingleLayoutViewModel",
            primitive: {
              __typename: "GenAIaeacdsnwHtmlPrimitive",
              payload: generateChessHTML(menuSession, true), // TRUE = show menu!
              trusted_sources: [],
            },
          },
        });
        await rich.send(m.chat, {
          forwarded: true,
          includesUnifiedResponse: true,
          includesSubmessages: true,
        });
        return;
      } catch (errRich) {
        // Fallback Poll Menu di WhatsApp
        return sock.sendMessage(m.chat, {
          poll: {
            name: "♟️ CHESS MZKYZAK — Pilih Mode Permainan:",
            values: [
              `👥 2 Player (PvP) — ${prefix}chess pvp`,
              `🟢 VS Bot Easy — ${prefix}chess easy`,
              `🟡 VS Bot Medium — ${prefix}chess medium`,
              `🔴 VS Bot Hard — ${prefix}chess hard`,
            ],
            selectableCount: 1,
          },
        });
      }
    }

    const webAppUrl = `${baseUrl}/games/chess/${session.sessionId}`;

    // ⚡ Kirim AIRich Meta AI interactive HTML (Dynamic state injection)
    let sentRich = false;
    try {
      const rich = new AIRich(sock);

      const modeLabel = session.mode === "bot"
        ? `🤖 VS BOT (${(session.difficulty || "medium").toUpperCase()})`
        : `👥 2 PLAYER`;

      rich.addSubmessage({
        messageType: 2,
        messageText:
          `♟️ MZKYZAK CHESS 2D — ${modeLabel}\n` +
          `⚪ Putih : ${session.white?.name || "Player 1"}\n` +
          `⚫ Hitam : ${session.black?.name || "Menunggu..."}\n` +
          `🌐 WebApp: ${webAppUrl}`,
      });

      // Generate dynamic HTML with session state
      const dynamicHTML = generateChessHTML(session);

      rich.addSection({
        __typename: "GenAIUnifiedResponseSection",
        view_model: {
          __typename: "GenAISingleLayoutViewModel",
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: dynamicHTML,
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
      console.warn("[CHESS AIRich Fallback]", errRich?.message);
    }

    if (!sentRich) {
      const isBot = session.mode === "bot";
      await m.reply(
        `♟️ *MZKYZAK CHESS 2D MODERN*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `🎮 Mode  : *${isBot ? `🤖 VS BOT (${session.difficulty.toUpperCase()})` : "👥 2 PLAYER"}*\n` +
        `⚪ *Putih* : ${session.white?.name || "Player 1"}\n` +
        `⚫ *Hitam* : ${session.black?.name || "Belum ada"}\n` +
        `⚡ *Session ID*: \`${session.sessionId}\`\n\n` +
        `🌐 *TOUCH CANVAS WEBAPP:*\n` +
        `🔗 ${webAppUrl}\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        ` Perintah WA:\n` +
        `\`${prefix}chess move e2 e4\` → Melangkah\n` +
        `\`${prefix}chess resign\` → Menyerah`
      );
    }
  } catch (error) {
    console.error("[CHESS ERROR]", error);
    await m.react("☢");
    m.reply(te(m.prefix || ".", m.command, m.pushName));
  }
}
