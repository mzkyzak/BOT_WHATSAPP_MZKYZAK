/**
 * plugins/game/tictactoe.js
 * Tic Tac Toe - Player vs AI Bot
 * Interactive HTML game dengan AIRich WebSocket
 */

import { AIRich } from "mzkyzak";

const pluginConfig = {
  name: "tictactoe",
  alias: ["ttt", "xo"],
  category: "game",
  description: "Main Tic Tac Toe melawan AI bot",
  usage: ".tictactoe",
  example: ".tictactoe",
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

function generateTicTacToeHTML(playerName = "Player") {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🎯 TIC TAC TOE - MZKYZAK</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}

/* Animated Background */
body{
  min-height:100vh;
  padding:8px;
  font-family:'Segoe UI',Arial,sans-serif;
  color:#fff;
  overflow-x:hidden;
  overflow-y:auto;
  position:relative;
  background:#0f0f23;
}

/* Animated Gradient Background */
body::before{
  content:'';
  position:fixed;
  inset:0;
  background:linear-gradient(45deg,#667eea,#764ba2,#f093fb,#4facfe);
  background-size:400% 400%;
  animation:gradientFlow 15s ease infinite;
  z-index:-2;
}

@keyframes gradientFlow{
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

/* Floating Particles */
body::after{
  content:'';
  position:fixed;
  inset:0;
  background-image:
    radial-gradient(circle at 20% 80%,rgba(255,255,255,.1) 1px,transparent 1px),
    radial-gradient(circle at 80% 20%,rgba(255,255,255,.1) 1px,transparent 1px),
    radial-gradient(circle at 40% 40%,rgba(255,255,255,.08) 1px,transparent 1px),
    radial-gradient(circle at 60% 60%,rgba(255,255,255,.08) 1px,transparent 1px);
  background-size:50px 50px,80px 80px,100px 100px,120px 120px;
  background-position:0 0,40px 60px,130px 270px,70px 100px;
  animation:particlesFloat 20s linear infinite;
  z-index:-1;
  opacity:0.6;
}

@keyframes particlesFloat{
  0%{transform:translate(0,0)}
  100%{transform:translate(50px,50px)}
}

.container{width:100%;max-width:100%;padding:0;position:relative;z-index:1}

/* Header */
.header{
  text-align:center;
  margin-bottom:12px;
  background:rgba(15,15,35,.8);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:12px;
  box-shadow:0 8px 32px rgba(0,0,0,.3);
}
.title{
  font:900 24px 'Arial Black',Impact,sans-serif;
  background:linear-gradient(135deg,#4ade80,#3b82f6,#a78bfa);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  background-clip:text;
  text-shadow:none;
  letter-spacing:2px;
  margin-bottom:6px;
  animation:titleGlow 3s ease-in-out infinite;
}
@keyframes titleGlow{
  0%,100%{filter:brightness(1)}
  50%{filter:brightness(1.3)}
}
.subtitle{
  font-size:11px;
  color:rgba(255,255,255,.8);
  letter-spacing:1px;
  text-transform:uppercase;
}
.brand{
  font-size:9px;
  color:#4ade80;
  margin-top:4px;
  font-weight:bold;
  letter-spacing:2px;
}

/* Game Info */
.info-bar{display:flex;gap:6px;margin-bottom:12px}
.info-card{
  flex:1;
  background:rgba(15,15,35,.8);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:12px;
  padding:10px 8px;
  text-align:center;
  box-shadow:0 4px 16px rgba(0,0,0,.2);
  transition:all .3s;
}
.info-card:hover{
  transform:translateY(-2px);
  box-shadow:0 8px 24px rgba(0,0,0,.3);
}
.info-label{font-size:9px;color:rgba(255,255,255,.7);margin-bottom:4px;text-transform:uppercase;letter-spacing:1px}
.info-value{font:bold 15px monospace;color:#fff}
.info-value.player-x{
  color:#4ade80;
  text-shadow:0 0 10px rgba(74,222,128,.5);
}
.info-value.player-o{
  color:#f87171;
  text-shadow:0 0 10px rgba(248,113,113,.5);
}

/* Game Board */
.board-container{
  background:rgba(15,15,35,.8);
  backdrop-filter:blur(20px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:12px;
  margin-bottom:12px;
  box-shadow:0 12px 40px rgba(0,0,0,.4);
}
.board{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;max-width:100%}
.cell{
  aspect-ratio:1;
  background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.05));
  backdrop-filter:blur(10px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:12px;
  display:flex;
  align-items:center;
  justify-content:center;
  font:bold 42px 'Arial Black',sans-serif;
  cursor:pointer;
  transition:all .3s;
  position:relative;
  overflow:hidden;
  box-shadow:0 4px 12px rgba(0,0,0,.2);
}
.cell::before{
  content:'';
  position:absolute;
  inset:0;
  background:radial-gradient(circle at center,rgba(255,255,255,.1),transparent);
  opacity:0;
  transition:opacity .3s;
}
.cell:hover:not(.taken)::before{opacity:1}
.cell:hover:not(.taken){
  background:linear-gradient(135deg,rgba(255,255,255,.2),rgba(255,255,255,.1));
  transform:translateY(-2px) scale(1.02);
  box-shadow:0 8px 20px rgba(0,0,0,.3);
  border-color:rgba(74,222,128,.5);
}
.cell:active:not(.taken){
  transform:translateY(0) scale(.98);
}
.cell.taken{cursor:not-allowed}
.cell.x{
  color:#4ade80;
  text-shadow:0 0 15px rgba(74,222,128,.8);
  animation:fadeInScale .4s;
}
.cell.o{
  color:#f87171;
  text-shadow:0 0 15px rgba(248,113,113,.8);
  animation:fadeInScale .4s;
}
@keyframes fadeInScale{
  0%{transform:scale(0);opacity:0}
  100%{transform:scale(1);opacity:1}
}
.cell.win{
  animation:winPulse 0.6s ease-in-out;
  background:linear-gradient(135deg,rgba(251,191,36,.4),rgba(245,158,11,.3))!important;
  box-shadow:0 0 30px rgba(251,191,36,.6)!important;
}

@keyframes winPulse{
  0%,100%{transform:scale(1)}
  50%{transform:scale(1.15)}
}

/* Status */
.status{
  background:rgba(15,15,35,.6);
  backdrop-filter:blur(15px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:12px;
  padding:12px;
  text-align:center;
  margin-bottom:12px;
  box-shadow:0 4px 16px rgba(0,0,0,.2);
}
.status-text{
  font:bold 14px sans-serif;
  color:#fff;
  margin-bottom:4px;
  text-shadow:0 2px 8px rgba(0,0,0,.3);
}
.status-turn{
  font-size:11px;
  color:rgba(255,255,255,.8);
  letter-spacing:0.5px;
}

/* Buttons */
.buttons{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.btn{
  padding:14px 12px;
  background:linear-gradient(135deg,#4ade80,#22c55e);
  border:2px solid #4ade80;
  border-radius:12px;
  color:#fff;
  font:bold 12px sans-serif;
  cursor:pointer;
  transition:all .3s;
  box-shadow:0 6px 16px rgba(74,222,128,.4);
  text-transform:uppercase;
  letter-spacing:1px;
  position:relative;
  overflow:hidden;
}
.btn::before{
  content:'';
  position:absolute;
  inset:0;
  background:linear-gradient(45deg,transparent,rgba(255,255,255,.2),transparent);
  transform:translateX(-100%);
  transition:transform .6s;
}
.btn:hover::before{
  transform:translateX(100%);
}
.btn:hover{
  transform:translateY(-2px);
  box-shadow:0 8px 24px rgba(74,222,128,.5);
}
.btn:active{
  transform:translateY(0) scale(.98);
}
.btn.secondary{
  background:linear-gradient(135deg,#64748b,#475569);
  border-color:#64748b;
  box-shadow:0 6px 16px rgba(100,116,139,.4);
}
.btn.secondary:hover{
  box-shadow:0 8px 24px rgba(100,116,139,.5);
}

/* Game Over Overlay */
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.9);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:100;padding:20px}
.overlay.show{display:flex}
.overlay-content{text-align:center}
.overlay-icon{font-size:80px;margin-bottom:20px;animation:bounceIn .6s}
@keyframes bounceIn{
  0%{transform:scale(0);opacity:0}
  50%{transform:scale(1.1)}
  100%{transform:scale(1);opacity:1}
}
.overlay-title{font:bold 36px sans-serif;color:#fff;margin-bottom:12px;text-shadow:0 4px 12px rgba(0,0,0,.5)}
.overlay-msg{font-size:16px;color:rgba(255,255,255,.9);margin-bottom:24px}
.overlay-btn{padding:16px 40px;background:linear-gradient(135deg,#4ade80,#22c55e);border:none;border-radius:12px;color:#fff;font:bold 16px sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(74,222,128,.4);transition:all .2s;text-transform:uppercase;letter-spacing:1px}
.overlay-btn:active{transform:scale(.95)}

/* Difficulty Selector */
.difficulty{display:flex;gap:6px;margin-bottom:12px}
.diff-btn{
  flex:1;
  padding:10px 8px;
  background:rgba(15,15,35,.6);
  backdrop-filter:blur(10px);
  border:2px solid rgba(255,255,255,.2);
  border-radius:10px;
  color:rgba(255,255,255,.8);
  font:bold 10px sans-serif;
  cursor:pointer;
  transition:all .3s;
  text-transform:uppercase;
  letter-spacing:0.5px;
}
.diff-btn:hover{
  background:rgba(255,255,255,.1);
  transform:translateY(-1px);
}
.diff-btn.active{
  background:linear-gradient(135deg,rgba(74,222,128,.3),rgba(34,197,94,.2));
  border-color:#4ade80;
  color:#4ade80;
  box-shadow:0 0 20px rgba(74,222,128,.4);
  font-weight:900;
}
</style>
</head>
<body>
<div class="container">
  <!-- Header -->
  <div class="header">
    <div class="title">🎯 TIC TAC TOE</div>
    <div class="subtitle">Kamu vs Bot MZKYZAK</div>
    <div class="brand">⚡ POWERED BY MZKYZAK</div>
  </div>

  <!-- Game Info -->
  <div class="info-bar">
    <div class="info-card">
      <div class="info-label">Player</div>
      <div class="info-value player-x" id="player-name">${playerName}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Score</div>
      <div class="info-value" id="score">0 - 0</div>
    </div>
    <div class="info-card">
      <div class="info-label">AI Bot</div>
      <div class="info-value player-o">MZKYZAK</div>
    </div>
  </div>

  <!-- Difficulty -->
  <div class="difficulty">
    <button class="diff-btn active" data-diff="easy">🟢 MUDAH</button>
    <button class="diff-btn" data-diff="medium">🟡 SEDANG</button>
    <button class="diff-btn" data-diff="hard">🔴 SUSAH</button>
  </div>

  <!-- Game Board -->
  <div class="board-container">
    <div class="board" id="board">
      <div class="cell" data-index="0"></div>
      <div class="cell" data-index="1"></div>
      <div class="cell" data-index="2"></div>
      <div class="cell" data-index="3"></div>
      <div class="cell" data-index="4"></div>
      <div class="cell" data-index="5"></div>
      <div class="cell" data-index="6"></div>
      <div class="cell" data-index="7"></div>
      <div class="cell" data-index="8"></div>
    </div>

    <!-- Status -->
    <div class="status">
      <div class="status-text" id="status-text">🎮 Giliran Kamu!</div>
      <div class="status-turn" id="status-turn">Ketuk kotak untuk taruh X</div>
    </div>

    <!-- Buttons -->
    <div class="buttons">
      <button class="btn" id="restart-btn">🔄 MAIN LAGI</button>
      <button class="btn secondary" id="hint-btn">💡 BANTUAN</button>
    </div>
  </div>

  <!-- Game Over Overlay -->
  <div class="overlay" id="game-over">
    <div class="overlay-content">
      <div class="overlay-icon" id="result-icon">🏆</div>
      <div class="overlay-title" id="result-title">KAMU MENANG!</div>
      <div class="overlay-msg" id="result-msg">Selamat! Kamu mengalahkan Bot!</div>
      <button class="overlay-btn" id="play-again-btn">▶ MAIN LAGI</button>
    </div>
  </div>
</div>

<script>
// Game State
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X'; // X = Player, O = AI
let gameActive = true;
let playerScore = 0;
let aiScore = 0;
let difficulty = 'easy';

const winConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-text');
const statusTurn = document.getElementById('status-turn');
const scoreDisplay = document.getElementById('score');
const overlay = document.getElementById('game-over');
const resultIcon = document.getElementById('result-icon');
const resultTitle = document.getElementById('result-title');
const resultMsg = document.getElementById('result-msg');

// Event Listeners
cells.forEach(cell => {
  cell.addEventListener('click', () => handleCellClick(cell));
});

document.getElementById('restart-btn').addEventListener('click', resetGame);
document.getElementById('play-again-btn').addEventListener('click', () => {
  overlay.classList.remove('show');
  resetGame();
});

document.getElementById('hint-btn').addEventListener('click', showHint);

document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    difficulty = this.dataset.diff;
    resetGame();
  });
});

// Handle Cell Click
function handleCellClick(cell) {
  const index = parseInt(cell.dataset.index);
  
  // ONLY allow player move when it's player turn AND cell is empty
  if (board[index] !== '' || !gameActive || currentPlayer !== 'X') {
    return;
  }

  // Player makes move
  makeMove(index, 'X');
  
  // After player move, if game still active, AI turn
  if (gameActive && currentPlayer === 'O') {
    statusText.textContent = '🤖 Bot Berpikir...';
    statusTurn.textContent = 'Tunggu sebentar...';
    
    // Disable all cells during AI turn
    cells.forEach(c => c.style.pointerEvents = 'none');
    
    setTimeout(() => {
      aiMove();
      // Re-enable cells after AI move
      cells.forEach(c => c.style.pointerEvents = '');
    }, 800);
  }
}

// Make Move
function makeMove(index, player) {
  board[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add('taken', player.toLowerCase());
  
  if (checkWin(player)) {
    gameActive = false;
    highlightWinningCells(player);
    
    setTimeout(() => {
      if (player === 'X') {
        playerScore++;
        showGameOver('🏆', 'KAMU MENANG!', 'Selamat! Kamu mengalahkan Bot MZKYZAK!');
      } else {
        aiScore++;
        showGameOver('😢', 'BOT MENANG!', 'Bot MZKYZAK menang! Coba lagi!');
      }
      updateScore();
    }, 800);
    return;
  }
  
  if (board.every(cell => cell !== '')) {
    gameActive = false;
    setTimeout(() => {
      showGameOver('🤝', 'SERI!', 'Permainan seri! Main lagi yuk!');
    }, 500);
    return;
  }
  
  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateStatus();
}

// AI Move
function aiMove() {
  let move;
  
  if (difficulty === 'easy') {
    move = getRandomMove();
  } else if (difficulty === 'medium') {
    move = Math.random() < 0.5 ? getBestMove() : getRandomMove();
  } else {
    move = getBestMove();
  }
  
  if (move !== -1) {
    makeMove(move, 'O');
  }
}

// Get Random Move (Easy)
function getRandomMove() {
  const available = board.map((cell, index) => cell === '' ? index : null).filter(i => i !== null);
  return available.length > 0 ? available[Math.floor(Math.random() * available.length)] : -1;
}

// Get Best Move (Hard) - Minimax Algorithm
function getBestMove() {
  let bestScore = -Infinity;
  let bestMove = -1;
  
  for (let i = 0; i < 9; i++) {
    if (board[i] === '') {
      board[i] = 'O';
      let score = minimax(board, 0, false);
      board[i] = '';
      
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }
  
  return bestMove;
}

// Minimax Algorithm
function minimax(boardState, depth, isMaximizing) {
  if (checkWin('O')) return 10 - depth;
  if (checkWin('X')) return depth - 10;
  if (boardState.every(cell => cell !== '')) return 0;
  
  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (boardState[i] === '') {
        boardState[i] = 'O';
        let score = minimax(boardState, depth + 1, false);
        boardState[i] = '';
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (boardState[i] === '') {
        boardState[i] = 'X';
        let score = minimax(boardState, depth + 1, true);
        boardState[i] = '';
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

// Check Win
function checkWin(player) {
  return winConditions.some(condition => {
    return condition.every(index => board[index] === player);
  });
}

// Highlight Winning Cells
function highlightWinningCells(player) {
  winConditions.forEach(condition => {
    if (condition.every(index => board[index] === player)) {
      condition.forEach(index => {
        cells[index].classList.add('win');
      });
    }
  });
}

// Show Hint
function showHint() {
  if (!gameActive || currentPlayer === 'O') return;
  
  const move = getBestMove();
  if (move !== -1) {
    cells[move].style.background = 'rgba(74,222,128,.5)';
    setTimeout(() => {
      cells[move].style.background = '';
    }, 1000);
  }
}

// Update Status
function updateStatus() {
  if (currentPlayer === 'X') {
    statusText.textContent = '🎮 Giliran Kamu!';
    statusTurn.textContent = 'Ketuk kotak untuk taruh X';
  } else {
    statusText.textContent = '🤖 Giliran Bot';
    statusTurn.textContent = 'Bot MZKYZAK sedang berpikir...';
  }
}

// Update Score
function updateScore() {
  scoreDisplay.textContent = \`\${playerScore} - \${aiScore}\`;
}

// Show Game Over
function showGameOver(icon, title, message) {
  resultIcon.textContent = icon;
  resultTitle.textContent = title;
  resultMsg.textContent = message;
  overlay.classList.add('show');
}

// Reset Game
function resetGame() {
  board = ['', '', '', '', '', '', '', '', ''];
  currentPlayer = 'X';
  gameActive = true;
  
  cells.forEach(cell => {
    cell.textContent = '';
    cell.classList.remove('taken', 'x', 'o', 'win');
    cell.style.background = '';
  });
  
  updateStatus();
}

// Initialize
updateStatus();
updateScore();
</script>
</body>
</html>`;
}

async function handler(m, { sock }) {
  try {
    const playerName = m.pushName || "Player";
    
    await m.react("🎯");

    // Generate HTML game
    const gameHTML = generateTicTacToeHTML(playerName);

    // Send AIRich message (pattern kayak snake)
    const rich = new AIRich(sock);
    
    rich.addSubmessage({
      messageType: 2,
      messageText:
        `🎯 *TIC TAC TOE — YOU vs AI*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `🎮 Player: *${playerName}* (X)\n` +
        `🤖 AI Bot: *MZKYZAK* (O)\n\n` +
        `💡 *How to Play:*\n` +
        `• Tap any cell to place your X\n` +
        `• Get 3 in a row to win!\n` +
        `• Choose difficulty: Easy, Medium, Hard\n` +
        `• Use HINT button for help\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `🏆 Compete with AI bot and win!`,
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

    await m.react("✅");

  } catch (error) {
    console.error("[TICTACTOE ERROR]", error);
    await m.react("❌");
    await m.reply(
      `❌ *Error loading Tic Tac Toe!*\n\n` +
      `Coba lagi: \`${m.prefix}tictactoe\``
    );
  }
}

export { pluginConfig as config, handler };
