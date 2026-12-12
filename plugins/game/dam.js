/**
 * dam.js — MZKYZAK DAM (CHECKERS) PRO EDITION
 *
 * Game Dam / Checkers 8x8 modern, profesional, sangat ringan & animasi gerak realistis.
 * Fitur: Animasi geser & lompat FLIP 60fps, efek makan bidak, animasi promosi Raja 👑,
 * Raja Terbang (Flying King), makan wajib, lompat beruntun, 3 level AI (Mudah, Normal, Pro).
 * Menggunakan AIRich untuk bermain langsung di WhatsApp.
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

function generateDamHTML(playerName) {
  const safeName = String(playerName || "Player").replace(/[<>&"']/g, "");
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>♟️ DAM Pro — MZKYZAK</title>
<style>
:root{
  --bg:#0b1120;--card:#111827;--line:#1e293b;--text:#f8fafc;--muted:#94a3b8;
  --acc:#38bdf8;--mint:#34d399;--gold:#fbbf24;--red:#ef4444;
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{min-height:100%;background:radial-gradient(circle at 50% 0%,#172554 0%,#0b1120 65%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}
body{display:flex;justify-content:center;padding:10px 8px 16px}
.app{width:min(100%,420px)}
.card{background:linear-gradient(180deg,#131c31 0%,#0c1322 100%);border:1px solid #26354f;border-radius:20px;padding:12px;box-shadow:0 18px 45px rgba(0,0,0,.55);position:relative;overflow:hidden}

/* Header */
.hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:8px}
.logo{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#ef4444,#b91c1c);display:grid;place-items:center;font-size:18px;box-shadow:0 4px 12px rgba(239,68,68,.35)}
.brand h1{font-size:15px;font-weight:900;letter-spacing:.7px;line-height:1.1}
.brand small{display:block;font-size:9px;color:var(--muted);letter-spacing:1px;margin-top:2px}
.hdr-btns{display:flex;gap:5px}
.ibtn{background:#0b1326;border:1px solid #26354f;color:var(--text);border-radius:10px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer;transition:transform .12s}
.ibtn:active{transform:scale(.94)}

/* Difficulty Tabs */
.diff-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.dbtn{background:#0b1326;border:1px solid #24334d;color:var(--muted);border-radius:10px;padding:7px 4px;font-size:11px;font-weight:800;cursor:pointer;text-align:center;transition:all .15s}
.dbtn.active{background:linear-gradient(135deg,#2563eb,#1d4ed8);border-color:#38bdf8;color:#fff;box-shadow:0 4px 12px rgba(37,99,235,.35)}

/* Stats */
.stats{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin-bottom:10px}
.pbox{background:#0b1326;border:1px solid #24334d;border-radius:12px;padding:7px 10px;display:flex;align-items:center;justify-content:space-between;transition:border-color .2s,box-shadow .2s}
.pbox.active-p{border-color:#ef4444;box-shadow:0 0 12px rgba(239,68,68,.25)}
.pbox.active-b{border-color:#38bdf8;box-shadow:0 0 12px rgba(56,189,248,.25)}
.pbox .lbl{font-size:10px;color:var(--muted);font-weight:700}
.pbox .cnt{font-size:17px;font-weight:900;font-variant-numeric:tabular-nums}
.vs{font-size:10px;font-weight:900;color:var(--muted);letter-spacing:1px}

/* Turn bar */
.turn-bar{background:#0b1326;border:1px solid #24334d;border-radius:10px;padding:7px 10px;text-align:center;font-size:11.5px;font-weight:800;margin-bottom:10px;display:flex;align-items:center;justify-content:center;gap:6px;transition:all .2s}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block}
.dot.p{background:#ef4444;box-shadow:0 0 8px #ef4444}
.dot.b{background:#38bdf8;box-shadow:0 0 8px #38bdf8;animation:pulse .9s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}

/* Board */
.board-wrap{background:#0a101d;border:2px solid #2a3b5c;border-radius:14px;padding:6px;box-shadow:inset 0 2px 10px rgba(0,0,0,.6);position:relative}
.board{display:grid;grid-template-columns:repeat(8,1fr);aspect-ratio:1;border-radius:8px;overflow:visible;position:relative}
.sq{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1}
.sq.light{background:#dbeafe}
.sq.dark{background:#1e293b}
.sq:first-child{border-top-left-radius:8px}
.sq:nth-child(8){border-top-right-radius:8px}
.sq:nth-child(57){border-bottom-left-radius:8px}
.sq:nth-child(64){border-bottom-right-radius:8px}
.sq.last{box-shadow:inset 0 0 0 2px rgba(251,191,36,.65)}
.sq.valid{cursor:pointer}
.sq.valid::after{content:'';width:34%;height:34%;border-radius:50%;background:rgba(52,211,153,.88);box-shadow:0 0 10px rgba(52,211,153,.7);animation:pop .18s ease-out}
.sq.capture::after{width:76%;height:76%;background:transparent;border:3px solid #f43f5e;box-shadow:0 0 10px rgba(244,63,94,.65)}
@keyframes pop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}

/* Pieces (lightweight GPU transform) */
.piece{
  width:78%;height:78%;border-radius:50%;position:relative;cursor:pointer;
  display:flex;align-items:center;justify-content:center;
  transition:transform .16s cubic-bezier(.22,1,.36,1),box-shadow .16s ease;
  will-change:transform;z-index:2;
}
.piece.red{
  background:radial-gradient(circle at 32% 28%,#fca5a5,#ef4444 45%,#991b1b 100%);
  border:2px solid #fecaca;
  box-shadow:0 4px 0 #7f1d1d,0 6px 10px rgba(0,0,0,.45);
}
.piece.black{
  background:radial-gradient(circle at 32% 28%,#94a3b8,#334155 48%,#0f172a 100%);
  border:2px solid #cbd5e1;
  box-shadow:0 4px 0 #020617,0 6px 10px rgba(0,0,0,.45);
}
.piece::before{
  content:'';position:absolute;inset:16%;border-radius:50%;
  border:1.5px solid rgba(255,255,255,.28);pointer-events:none;
}
.piece.selected{
  transform:translateY(-4px) scale(1.1);
  box-shadow:0 0 0 3px #fbbf24,0 10px 18px rgba(251,191,36,.45);
  z-index:5;
}
.piece.king::after{
  content:'👑';font-size:clamp(12px,3.5vw,18px);line-height:1;
  filter:drop-shadow(0 1px 2px rgba(0,0,0,.6));
}
.piece.king.just-promoted::after{
  animation:crownPop .45s cubic-bezier(.34,1.56,.64,1);
}
@keyframes crownPop{
  0%{transform:scale(0) rotate(-30deg);opacity:0}
  60%{transform:scale(1.35) rotate(8deg);opacity:1}
  100%{transform:scale(1) rotate(0deg);opacity:1}
}
.piece.must{animation:hintRing 1.1s infinite}
@keyframes hintRing{0%,100%{box-shadow:0 0 0 2px #34d399,0 4px 0 #7f1d1d}50%{box-shadow:0 0 0 4px rgba(52,211,153,.4),0 4px 0 #7f1d1d}}

/* Ghost captured piece animation */
.piece.captured-ghost{
  position:absolute;pointer-events:none;z-index:1;
  animation:capFade .26s ease-out forwards;
}
@keyframes capFade{
  0%{transform:scale(1);opacity:.95}
  100%{transform:scale(.18);opacity:0}
}

/* Controls */
.row{display:flex;gap:8px;margin-top:10px}
.btn{flex:1;background:#0b1326;border:1px solid #26354f;color:var(--text);border-radius:11px;padding:10px;font-size:12px;font-weight:800;cursor:pointer;text-align:center;transition:transform .12s}
.btn:active{transform:scale(.96)}
.btn.primary{background:linear-gradient(135deg,#38bdf8,#2563eb);border-color:transparent;color:#fff}

/* Overlay */
.overlay{display:none;position:absolute;inset:0;background:rgba(11,17,32,.92);z-index:30;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:20px;padding:20px;text-align:center}
.overlay.show{display:flex;animation:pop .2s ease-out}
.overlay .emo{font-size:48px}
.overlay h2{font-size:20px;font-weight:900}
.overlay p{font-size:12.5px;color:var(--muted);line-height:1.45}
.overlay .btn{max-width:200px;width:100%}

.footer{text-align:center;margin-top:8px;font-size:9.5px;color:#475569;letter-spacing:.5px}
</style>
</head>
<body>
<div class="app"><div class="card">
  <div class="hdr">
    <div class="brand">
      <div class="logo">♟️</div>
      <div><h1>DAM CHECKERS</h1><small>MZKYZAK PRO</small></div>
    </div>
    <div class="hdr-btns">
      <button class="ibtn" id="sfxBtn" onclick="toggleSfx()">🔊</button>
      <button class="ibtn" onclick="resetGame()">↻</button>
    </div>
  </div>

  <div class="diff-row">
    <button class="dbtn" onclick="setDiff(1,this)">🐣 Mudah</button>
    <button class="dbtn active" onclick="setDiff(2,this)">⚡ Normal</button>
    <button class="dbtn" onclick="setDiff(3,this)">🧠 Pro</button>
  </div>

  <div class="stats">
    <div class="pbox active-p" id="boxP">
      <div><div class="lbl">🔴 ${safeName}</div></div>
      <div class="cnt" id="pCount" style="color:#f87171">12</div>
    </div>
    <div class="vs">VS</div>
    <div class="pbox" id="boxB">
      <div><div class="lbl">⚫ BOT AI</div></div>
      <div class="cnt" id="bCount" style="color:#38bdf8">12</div>
    </div>
  </div>

  <div class="turn-bar" id="turnBar"><span class="dot p"></span> Giliran Kamu (Merah)</div>

  <div class="board-wrap">
    <div class="board" id="board"></div>
  </div>

  <div class="row">
    <button class="btn" onclick="resetGame()">🔄 Ulang Game</button>
  </div>

  <div class="overlay" id="overlay">
    <div class="emo" id="oEmo">🏆</div>
    <h2 id="oTitle">Kamu Menang!</h2>
    <p id="oText">Semua bidak lawan habis.</p>
    <button class="btn primary" onclick="resetGame()">↻ Main Lagi</button>
  </div>

  <div class="footer">⚡ MZKYZAK • Raja Terbang · Makan Wajib · Lompat Beruntun</div>
</div></div>

<script>
const PLAYER = 1, BOT = 2;
let board = [];
let turn = PLAYER;
let selected = null;
let validMoves = [];
let mustChain = null;
let lastMove = null;
let animMove = null;
let diff = 2;
let gameOver = false;
let isAnimating = false;
let sfxOn = true;
let aCtx = null;

function playSound(freq, dur=0.08, type='sine'){
  if(!sfxOn) return;
  try{
    if(!aCtx) aCtx = new (window.AudioContext||window.webkitAudioContext)();
    if(aCtx.state==='suspended') aCtx.resume().catch(()=>{});
    const o = aCtx.createOscillator(), g = aCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.18, aCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, aCtx.currentTime + dur);
    o.connect(g); g.connect(aCtx.destination);
    o.start(); o.stop(aCtx.currentTime + dur);
  }catch(e){}
}

function toggleSfx(){
  sfxOn = !sfxOn;
  document.getElementById('sfxBtn').textContent = sfxOn ? '🔊' : '🔇';
}

function setDiff(d, el){
  diff = d;
  document.querySelectorAll('.dbtn').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  resetGame();
}

function initBoard(){
  board = Array.from({length:8}, ()=>Array(8).fill(null));
  for(let r=0;r<3;r++){
    for(let c=0;c<8;c++){
      if((r+c)%2===1) board[r][c] = {owner:BOT, king:false};
    }
  }
  for(let r=5;r<8;r++){
    for(let c=0;c<8;c++){
      if((r+c)%2===1) board[r][c] = {owner:PLAYER, king:false};
    }
  }
}

/* Authentic Dam rules:
 * - Normal piece moves 1 step forward diagonally; captures 1 jump forward (or backward in multi-jump? Standard: forward & backward capture for normal pieces or forward only; in Indonesian Dam, normal piece can capture forward & backward, moves forward 1).
 * - King (Raja) is a Flying King: slides any empty distance diagonally, and can jump over 1 enemy piece to any empty square behind it!
 */
function getPieceMoves(b, r, c, onlyCaptures=false){
  const p = b[r][c];
  if(!p) return [];
  const caps = [];
  const norms = [];

  if(p.king){
    const dirs = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for(const [dr, dc] of dirs){
      let nr = r + dr, nc = c + dc;
      let enemy = null;
      while(nr>=0 && nr<8 && nc>=0 && nc<8){
        const cell = b[nr][nc];
        if(!cell){
          if(!enemy){
            if(!onlyCaptures) norms.push({fr:r, fc:c, tr:nr, tc:nc, cap:null});
          } else {
            caps.push({fr:r, fc:c, tr:nr, tc:nc, cap:enemy});
          }
        } else {
          if(cell.owner === p.owner || enemy) break;
          enemy = {r:nr, c:nc, owner:cell.owner, king:cell.king};
        }
        nr += dr; nc += dc;
      }
    }
  } else {
    const moveDirs = p.owner===PLAYER ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]];
    const capDirs = [[-1,-1],[-1,1],[1,-1],[1,1]];
    if(!onlyCaptures){
      for(const [dr, dc] of moveDirs){
        const nr = r + dr, nc = c + dc;
        if(nr>=0 && nr<8 && nc>=0 && nc<8 && !b[nr][nc]){
          norms.push({fr:r, fc:c, tr:nr, tc:nc, cap:null});
        }
      }
    }
    for(const [dr, dc] of capDirs){
      const nr = r + dr, nc = c + dc;
      const jr = nr + dr, jc = nc + dc;
      if(jr>=0 && jr<8 && jc>=0 && jc<8 && b[nr][nc] && b[nr][nc].owner !== p.owner && !b[jr][jc]){
        caps.push({fr:r, fc:c, tr:jr, tc:jc, cap:{r:nr, c:nc, owner:b[nr][nc].owner, king:b[nr][nc].king}});
      }
    }
  }
  return caps.length ? caps : (onlyCaptures ? [] : norms);
}

function getAllMoves(b, owner){
  const caps = [];
  const norms = [];
  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      if(b[r][c] && b[r][c].owner === owner){
        const m = getPieceMoves(b, r, c, false);
        for(const mv of m){
          if(mv.cap) caps.push(mv);
          else norms.push(mv);
        }
      }
    }
  }
  return caps.length ? caps : norms;
}

function applyMoveOnBoard(b, mv){
  const nb = b.map(row=>row.map(cell=>cell ? {...cell} : null));
  const piece = nb[mv.fr][mv.fc];
  nb[mv.tr][mv.tc] = piece;
  nb[mv.fr][mv.fc] = null;
  if(mv.cap) nb[mv.cap.r][mv.cap.c] = null;
  let promoted = false;
  if(!piece.king && ((piece.owner===PLAYER && mv.tr===0) || (piece.owner===BOT && mv.tr===7))){
    piece.king = true;
    promoted = true;
  }
  return {board: nb, promoted};
}

function render(){
  const el = document.getElementById('board');
  el.innerHTML = '';
  const allValid = turn === PLAYER && !gameOver ? (mustChain ? getPieceMoves(board, mustChain.r, mustChain.c, true) : getAllMoves(board, PLAYER)) : [];
  const mustCapExists = allValid.some(m=>m.cap);

  let pCnt = 0, bCnt = 0;
  let movedPieceEl = null;

  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      const sq = document.createElement('div');
      const isDark = (r+c)%2===1;
      sq.className = 'sq ' + (isDark ? 'dark' : 'light');
      if(lastMove && ((lastMove.fr===r&&lastMove.fc===c)||(lastMove.tr===r&&lastMove.tc===c))){
        sq.classList.add('last');
      }
      const targetMove = validMoves.find(m=>m.tr===r&&m.tc===c);
      if(targetMove){
        sq.classList.add('valid');
        if(targetMove.cap) sq.classList.add('capture');
        sq.onclick = ()=>executePlayerMove(targetMove);
      }

      // Ghost captured piece fade-out
      if(animMove && animMove.cap && animMove.cap.r===r && animMove.cap.c===c){
        const ghost = document.createElement('div');
        ghost.className = 'piece ' + (animMove.cap.owner===PLAYER?'red':'black') + (animMove.cap.king?' king':'') + ' captured-ghost';
        sq.appendChild(ghost);
      }

      const p = board[r][c];
      if(p){
        if(p.owner===PLAYER) pCnt++; else bCnt++;
        const pe = document.createElement('div');
        pe.className = 'piece ' + (p.owner===PLAYER?'red':'black') + (p.king?' king':'');
        if(animMove && animMove.tr===r && animMove.tc===c){
          movedPieceEl = pe;
          if(animMove.promoted) pe.classList.add('just-promoted');
        }
        if(selected && selected.r===r && selected.c===c) pe.classList.add('selected');
        if(turn===PLAYER && p.owner===PLAYER && mustCapExists && allValid.some(m=>m.fr===r&&m.fc===c)){
          pe.classList.add('must');
        }
        if(turn===PLAYER && p.owner===PLAYER && !gameOver && !isAnimating){
          pe.onclick = (e)=>{e.stopPropagation(); selectPiece(r, c);};
        }
        sq.appendChild(pe);
      }
      el.appendChild(sq);
    }
  }

  // Realistic FLIP slide/jump animation
  if(animMove && movedPieceEl){
    const sqSize = el.clientWidth / 8;
    const dx = (animMove.fc - animMove.tc) * sqSize;
    const dy = (animMove.fr - animMove.tr) * sqSize;
    const isJump = !!animMove.cap;
    movedPieceEl.style.transition = 'none';
    movedPieceEl.style.zIndex = '10';
    movedPieceEl.style.transform = 'translate('+dx+'px,'+dy+'px) scale('+(isJump?1.16:1.05)+')';
    movedPieceEl.offsetWidth; // force reflow
    movedPieceEl.style.transition = 'transform '+(isJump?'260ms':'210ms')+' cubic-bezier(.22,1,.36,1)';
    movedPieceEl.style.transform = 'translate(0,0) scale(1)';
  }
  animMove = null;

  document.getElementById('pCount').textContent = pCnt;
  document.getElementById('bCount').textContent = bCnt;
  document.getElementById('boxP').className = 'pbox' + (turn===PLAYER ? ' active-p' : '');
  document.getElementById('boxB').className = 'pbox' + (turn===BOT ? ' active-b' : '');
  const tb = document.getElementById('turnBar');
  tb.innerHTML = turn===PLAYER
    ? '<span class="dot p"></span> ' + (mustChain ? 'Lompat lagi! (Makan beruntun)' : 'Giliran Kamu (Merah)')
    : '<span class="dot b"></span> BOT AI sedang berpikir...';
}

function selectPiece(r, c){
  if(turn !== PLAYER || gameOver || isAnimating) return;
  if(mustChain && (mustChain.r !== r || mustChain.c !== c)) return;
  const all = mustChain ? getPieceMoves(board, r, c, true) : getAllMoves(board, PLAYER);
  const mine = all.filter(m=>m.fr===r && m.fc===c);
  if(!mine.length){
    playSound(150, 0.06, 'triangle');
    return;
  }
  selected = {r, c};
  validMoves = mine;
  playSound(440, 0.05);
  render();
}

function executePlayerMove(mv){
  if(turn !== PLAYER || gameOver || isAnimating) return;
  const res = applyMoveOnBoard(board, mv);
  board = res.board;
  lastMove = mv;
  animMove = {...mv, promoted: res.promoted};
  selected = null;
  validMoves = [];

  if(mv.cap){
    playSound(580, 0.1);
    if(!res.promoted){
      const nextCaps = getPieceMoves(board, mv.tr, mv.tc, true);
      if(nextCaps.length){
        mustChain = {r: mv.tr, c: mv.tc};
        selected = {r: mv.tr, c: mv.tc};
        validMoves = nextCaps;
        render();
        return;
      }
    }
  } else {
    playSound(360, 0.06);
  }
  if(res.promoted) playSound(740, 0.16);
  mustChain = null;

  if(checkWinner()) return;
  turn = BOT;
  isAnimating = true;
  render();
  setTimeout(botTurn, 420);
}

/* ======= AI BOT (MUDAH / NORMAL / PRO) ======= */
function evalBoard(b){
  let score = 0;
  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      const p = b[r][c];
      if(!p) continue;
      let val = p.king ? 7.5 : 3;
      if(c===0 || c===7) val += 0.35; // edge safety
      if(r>=2 && r<=5 && c>=2 && c<=5) val += 0.25; // center control
      if(p.owner===BOT){
        if(!p.king) val += r * 0.14;
        if(r===0) val += 0.3; // back row defense
        score += val;
      } else {
        if(!p.king) val -= (7 - r) * 0.14;
        if(r===7) val -= 0.3;
        score -= val;
      }
    }
  }
  return score;
}

function minimax(b, depth, isMax, alpha, beta){
  const moves = getAllMoves(b, isMax ? BOT : PLAYER);
  if(depth === 0 || !moves.length){
    if(!moves.length) return isMax ? -999 - depth : 999 + depth;
    return evalBoard(b);
  }
  if(isMax){
    let best = -Infinity;
    for(const mv of moves){
      const {board: nb} = applyMoveOnBoard(b, mv);
      const val = minimax(nb, depth-1, false, alpha, beta);
      best = Math.max(best, val);
      alpha = Math.max(alpha, best);
      if(beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for(const mv of moves){
      const {board: nb} = applyMoveOnBoard(b, mv);
      const val = minimax(nb, depth-1, true, alpha, beta);
      best = Math.min(best, val);
      beta = Math.min(beta, best);
      if(beta <= alpha) break;
    }
    return best;
  }
}

function botTurn(){
  if(gameOver) return;
  const moves = getAllMoves(board, BOT);
  if(!moves.length){
    isAnimating = false;
    endGame(PLAYER);
    return;
  }

  let chosen;
  if(diff === 1 && Math.random() < 0.7){
    chosen = moves[Math.floor(Math.random() * moves.length)];
  } else {
    const depth = diff === 1 ? 1 : diff === 2 ? 2 : 4;
    let bestScore = -Infinity;
    let bestMoves = [];
    for(const mv of moves){
      const {board: nb} = applyMoveOnBoard(board, mv);
      const sc = minimax(nb, depth - 1, false, -Infinity, Infinity) + (diff === 3 ? 0 : Math.random()*0.15);
      if(sc > bestScore){ bestScore = sc; bestMoves = [mv]; }
      else if(Math.abs(sc - bestScore) < 0.01) bestMoves.push(mv);
    }
    chosen = bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  const res = applyMoveOnBoard(board, chosen);
  board = res.board;
  lastMove = chosen;
  animMove = {...chosen, promoted: res.promoted};

  if(chosen.cap){
    playSound(280, 0.1);
    if(!res.promoted){
      const nextCaps = getPieceMoves(board, chosen.tr, chosen.tc, true);
      if(nextCaps.length){
        render();
        setTimeout(()=>botContinueChain(chosen.tr, chosen.tc), 380);
        return;
      }
    }
  } else {
    playSound(300, 0.06);
  }
  if(res.promoted) playSound(220, 0.16);

  if(checkWinner()){ isAnimating = false; return; }
  turn = PLAYER;
  isAnimating = false;
  render();
}

function botContinueChain(r, c){
  if(gameOver) return;
  const caps = getPieceMoves(board, r, c, true);
  if(!caps.length){
    if(checkWinner()){ isAnimating = false; return; }
    turn = PLAYER;
    isAnimating = false;
    render();
    return;
  }
  const chosen = caps[0];
  const res = applyMoveOnBoard(board, chosen);
  board = res.board;
  lastMove = chosen;
  animMove = {...chosen, promoted: res.promoted};
  playSound(280, 0.1);
  if(!res.promoted && getPieceMoves(board, chosen.tr, chosen.tc, true).length){
    render();
    setTimeout(()=>botContinueChain(chosen.tr, chosen.tc), 380);
    return;
  }
  if(res.promoted) playSound(220, 0.16);
  if(checkWinner()){ isAnimating = false; return; }
  turn = PLAYER;
  isAnimating = false;
  render();
}

function checkWinner(){
  let p=0, b=0;
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){
    if(board[r][c]?.owner===PLAYER) p++;
    if(board[r][c]?.owner===BOT) b++;
  }
  if(b===0 || !getAllMoves(board, BOT).length){ endGame(PLAYER); return true; }
  if(p===0 || !getAllMoves(board, PLAYER).length){ endGame(BOT); return true; }
  return false;
}

function endGame(winner){
  gameOver = true;
  isAnimating = false;
  render();
  const ov = document.getElementById('overlay');
  if(winner === PLAYER){
    playSound(660, 0.25);
    document.getElementById('oEmo').textContent = '🏆';
    document.getElementById('oTitle').textContent = 'Kamu Menang!';
    document.getElementById('oText').textContent = 'Mantap! Semua bidak BOT berhasil dikalahkan.';
  } else {
    playSound(160, 0.35, 'sawtooth');
    document.getElementById('oEmo').textContent = '🤖';
    document.getElementById('oTitle').textContent = 'BOT AI Menang!';
    document.getElementById('oText').textContent = 'Coba lagi dengan strategi lebih tajam!';
  }
  ov.classList.add('show');
}

function resetGame(){
  gameOver = false;
  isAnimating = false;
  turn = PLAYER;
  selected = null;
  validMoves = [];
  mustChain = null;
  lastMove = null;
  animMove = null;
  document.getElementById('overlay').classList.remove('show');
  initBoard();
  render();
}

initBoard();
render();
</script>
</body>
</html>`;
}

export const config = {
  name: "dam",
  alias: ["checkers", "damrich"],
  category: "game",
  description: "♟️ DAM Checkers Pro: papan 8x8 modern ringan, animasi realistis, Raja Terbang, 3 level AI",
  usage: ".dam",
  example: ".dam",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "♟️", key: m.key } });
    const playerName = m.pushName || "Player";
    const gameHTML = generateDamHTML(playerName);

    const rich = new AIRich(sock);
    rich.addSubmessage({ type: "text", text: `♟️ *GAME DAM — ${playerName}*` });
    rich.addSubmessage({
      type: "text",
      text:
        `🎮 *CARA MAIN*\n` +
        `• Pilih bidak merah lalu klik titik hijau\n` +
        `• Makan wajib & lompat beruntun aktif\n` +
        `• Raja 👑 bisa jalan & makan serong jarak jauh\n` +
        `• Tersedia 3 level AI: Mudah, Normal, Pro\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ Powered by MZKYZAK`,
    });

    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: gameHTML,
          trusted_sources: [],
        },
      },
    });

    await rich.send(m.chat, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true,
    });
  } catch (error) {
    te(error, { m, sock }, "[DAM]");
  }
}
