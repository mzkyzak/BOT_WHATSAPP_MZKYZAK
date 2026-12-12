/**
 * sudoku.js — MZKYZAK SUDOKU 9x9 PRO EDITION
 *
 * Sudoku 9x9 interaktif dengan 3 tingkat kesulitan (Mudah, Normal, Sulit),
 * batas blok 3x3 yang jelas, cek otomatis, highlight angka sama, tombol Hint,
 * timer, Web Audio SFX. Menggunakan AIRich untuk bermain langsung di WhatsApp.
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const GAME_SUDOKU_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🔢 Sudoku 9×9 — MZKYZAK</title>
<style>
:root{
  --bg:#090d1a;--card:#11182c;--line:#233152;--text:#f8fafc;--muted:#94a3b8;
  --acc:#a855f7;--acc2:#6366f1;--mint:#34d399;--gold:#fbbf24;--red:#f43f5e
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{min-height:100%;background:radial-gradient(ellipse at 50% 0%,#1e1b4b 0%,#090d1a 65%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}
body{display:flex;justify-content:center;padding:10px 8px 16px}
.app{width:min(100%,410px)}
.card{background:linear-gradient(180deg,#151b33 0%,#0b1020 100%);border:1px solid #2b3459;border-radius:20px;padding:12px;box-shadow:0 18px 45px rgba(0,0,0,.6);position:relative;overflow:hidden}

.hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:8px}
.logo{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--acc),var(--acc2));display:grid;place-items:center;font-size:18px;box-shadow:0 4px 12px rgba(168,85,247,.35)}
.brand h1{font-size:15px;font-weight:900;letter-spacing:.7px;line-height:1.1}
.brand small{display:block;font-size:9px;color:var(--muted);letter-spacing:1px;margin-top:2px}
.hdr-btns{display:flex;gap:5px}
.ibtn{background:#0b1224;border:1px solid var(--line);color:var(--text);border-radius:10px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer}
.ibtn:active{transform:scale(.94)}

.diff-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.dbtn{background:#0b1224;border:1px solid var(--line);color:var(--muted);border-radius:10px;padding:6px 4px;font-size:11px;font-weight:800;cursor:pointer;text-align:center;transition:.15s}
.dbtn.active{background:linear-gradient(135deg,var(--acc),var(--acc2));border-color:#c084fc;color:#fff}

.hud{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.stat{background:#0a1020;border:1px solid var(--line);border-radius:11px;padding:6px 4px;text-align:center}
.stat b{display:block;font-size:14px;color:#fff;font-variant-numeric:tabular-nums}
.stat span{font-size:9.5px;color:var(--muted);font-weight:700}

/* 9x9 Grid with clear 3x3 block dividers */
.sg{
  display:grid;grid-template-columns:repeat(9,1fr);
  background:#4c1d95;gap:1px;padding:3px;border-radius:12px;
  border:2px solid #6d28d9;
}
.sc{
  aspect-ratio:1;display:flex;align-items:center;justify-content:center;
  font-weight:800;font-size:15px;background:#13182e;color:#38bdf8;
  cursor:pointer;transition:background .1s;
}
.sc.b-right{border-right:2px solid #7c3aed}
.sc.b-bottom{border-bottom:2px solid #7c3aed}
.sc.fix{background:#1d2442;color:#f8fafc}
.sc.peer{background:#1b203a}
.sc.same{background:#2d2252;color:#e879f9}
.sc.sel{background:#4c1d95!important;color:#fff!important;box-shadow:inset 0 0 0 2px #e879f9}
.sc.bad{background:#451226!important;color:#fb7185!important}

/* Number pad */
.nums{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:10px}
.nb{
  padding:10px 0;border-radius:10px;border:1px solid var(--line);
  background:#0e162c;color:#fff;font-weight:800;font-size:15px;cursor:pointer;
  transition:transform .1s,background .1s;
}
.nb:active{transform:scale(.94);background:#2e1065}

.row{display:flex;gap:8px;margin-top:10px}
.btn{flex:1;background:#0b1224;border:1px solid var(--line);color:var(--text);border-radius:11px;padding:10px;font-size:12px;font-weight:800;cursor:pointer;text-align:center}
.btn:active{transform:scale(.96)}
.btn.alt{background:linear-gradient(135deg,#f59e0b,#d97706);border-color:transparent;color:#1e1000}
.btn.primary{background:linear-gradient(135deg,var(--acc),var(--acc2));border-color:transparent;color:#fff}

.overlay{display:none;position:absolute;inset:0;background:rgba(9,13,26,.92);z-index:20;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:20px;padding:20px;text-align:center}
.overlay.show{display:flex}
.overlay .emo{font-size:48px}
.overlay h2{font-size:20px;font-weight:900}
.overlay p{font-size:12.5px;color:var(--muted);line-height:1.45}
.overlay .btn{max-width:200px;width:100%}
.footer{text-align:center;margin-top:8px;font-size:9.5px;color:#475569}
</style>
</head>
<body>
<div class="app"><div class="card">
  <div class="hdr">
    <div class="brand">
      <div class="logo">🔢</div>
      <div><h1>SUDOKU 9×9</h1><small>MZKYZAK PRO</small></div>
    </div>
    <div class="hdr-btns">
      <button class="ibtn" id="sfxBtn" onclick="toggleSfx()">🔊</button>
      <button class="ibtn" onclick="newGame()">↻</button>
    </div>
  </div>

  <div class="diff-row">
    <button class="dbtn active" onclick="setDiff(34,this)">🐣 Mudah</button>
    <button class="dbtn" onclick="setDiff(44,this)">⚡ Normal</button>
    <button class="dbtn" onclick="setDiff(54,this)">🧠 Sulit</button>
  </div>

  <div class="hud">
    <div class="stat"><b id="st" style="color:#34d399">Main</b><span>Status</span></div>
    <div class="stat"><b id="err" style="color:#fb7185">0</b><span>Salah</span></div>
    <div class="stat"><b id="tm" style="color:#38bdf8">00:00</b><span>Waktu</span></div>
  </div>

  <div class="sg" id="sg"></div>
  <div class="nums" id="nums"></div>
  <div class="row">
    <button class="btn alt" onclick="hint()">💡 Hint (<span id="hCnt">3</span>)</button>
    <button class="btn primary" onclick="newGame()">↻ Game Baru</button>
  </div>

  <div class="overlay" id="overlay">
    <div class="emo">🎉</div>
    <h2>Sudoku Selesai!</h2>
    <p id="oText">Hebat! Semua kotak terisi benar.</p>
    <button class="btn primary" onclick="newGame()">↻ Main Lagi</button>
  </div>

  <div class="footer">⚡ MZKYZAK • Isi angka 1–9 tanpa kembar per baris, kolom & kotak 3×3</div>
</div></div>

<script>
const BASE = "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
let sol = [], cur = [], fix = [], sel = -1, sec = 0, tmr = null, mistakes = 0, hintsLeft = 3, removeCount = 34, sfxOn = true, aCtx = null;

function playSound(freq, dur=0.07, type='sine'){
  if(!sfxOn) return;
  try{
    if(!aCtx) aCtx = new (window.AudioContext||window.webkitAudioContext)();
    if(aCtx.state==='suspended') aCtx.resume().catch(()=>{});
    const o = aCtx.createOscillator(), g = aCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.15, aCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, aCtx.currentTime + dur);
    o.connect(g); g.connect(aCtx.destination);
    o.start(); o.stop(aCtx.currentTime + dur);
  }catch(e){}
}

function toggleSfx(){
  sfxOn = !sfxOn;
  document.getElementById('sfxBtn').textContent = sfxOn ? '🔊' : '🔇';
}

function setDiff(rem, el){
  removeCount = rem;
  document.querySelectorAll('.dbtn').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  newGame();
}

function shuffleBoard(){
  const map = [1,2,3,4,5,6,7,8,9].sort(()=>Math.random() - 0.5);
  let grid = [...BASE].map(c => map[+c - 1]);
  // Shuffle rows within each 3-row band & cols within each 3-col band for variety
  for(let band=0; band<3; band++){
    const rOrder = [0,1,2].sort(()=>Math.random()-0.5);
    const copy = [...grid];
    for(let r=0;r<3;r++){
      for(let c=0;c<9;c++){
        grid[(band*3+r)*9+c] = copy[(band*3+rOrder[r])*9+c];
      }
    }
  }
  return grid;
}

function newGame(){
  sol = shuffleBoard();
  cur = [...sol];
  fix = Array(81).fill(true);
  const idxs = Array.from({length:81}, (_,i)=>i).sort(()=>Math.random()-0.5);
  for(let k=0; k<removeCount; k++){
    cur[idxs[k]] = 0;
    fix[idxs[k]] = false;
  }
  sel = -1; sec = 0; mistakes = 0; hintsLeft = 3;
  clearInterval(tmr);
  document.getElementById('tm').textContent = '00:00';
  document.getElementById('err').textContent = '0';
  document.getElementById('hCnt').textContent = hintsLeft;
  document.getElementById('st').textContent = 'Main';
  document.getElementById('overlay').classList.remove('show');
  tmr = setInterval(()=>{
    sec++;
    document.getElementById('tm').textContent = String(Math.floor(sec/60)).padStart(2,'0') + ':' + String(sec%60).padStart(2,'0');
  }, 1000);
  render();
}

function render(){
  const selR = sel>=0 ? Math.floor(sel/9) : -1;
  const selC = sel>=0 ? sel%9 : -1;
  const selVal = sel>=0 ? cur[sel] : 0;

  document.getElementById('sg').innerHTML = cur.map((v, i)=>{
    const r = Math.floor(i/9), c = i%9;
    const bad = v && v !== sol[i];
    const isPeer = sel>=0 && !fix[i] && (r===selR || c===selC);
    const isSame = selVal && v === selVal && i !== sel;
    const bR = (c===2 || c===5) ? 'b-right' : '';
    const bB = (r===2 || r===5) ? 'b-bottom' : '';
    return '<div class="sc '+(fix[i]?'fix ':'')+(isPeer?'peer ':'')+(isSame?'same ':'')+(i===sel?'sel ':'')+(bad?'bad ':'')+bR+' '+bB+'" onclick="pick('+i+')">'+(v||'')+'</div>';
  }).join('');

  if(cur.every((v,i)=>v===sol[i])){
    document.getElementById('st').textContent = 'SELESAI!';
    clearInterval(tmr);
    playSound(660, 0.22);
    document.getElementById('oText').innerHTML =
      'Waktu: ' + document.getElementById('tm').textContent + '<br>Kesalahan: ' + mistakes;
    document.getElementById('overlay').classList.add('show');
  }
}

function pick(i){
  sel = i;
  playSound(420, 0.04);
  render();
}

function put(n){
  if(sel < 0 || fix[sel]) return;
  cur[sel] = n;
  if(n !== 0 && n !== sol[sel]){
    mistakes++;
    document.getElementById('err').textContent = mistakes;
    playSound(150, 0.12, 'sawtooth');
  } else {
    playSound(520, 0.06);
  }
  render();
}

function hint(){
  if(hintsLeft <= 0) return;
  const e = cur.map((v,i)=>v!==sol[i]?i:-1).filter(i=>i>=0);
  if(!e.length) return;
  const i = (sel>=0 && cur[sel]!==sol[sel]) ? sel : e[Math.floor(Math.random()*e.length)];
  cur[i] = sol[i];
  fix[i] = true;
  sel = i;
  hintsLeft--;
  document.getElementById('hCnt').textContent = hintsLeft;
  playSound(700, 0.12);
  render();
}

document.getElementById('nums').innerHTML = [1,2,3,4,5,6,7,8,9,0].map(n=>'<button class="nb" onclick="put('+n+')">'+(n||'⌫')+'</button>').join('');
newGame();
</script>
</body>
</html>`;

export const config = {
  name: "sudoku",
  alias: ["sudokurich", "sudoku9x9"],
  category: "game",
  description: "🔢 Sudoku 9x9 interaktif dengan 3 level, cek otomatis & tombol petunjuk",
  usage: ".sudoku",
  example: ".sudoku",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "🔢", key: m.key } });

    const rich = new AIRich(sock);
    rich.addSubmessage({ type: "text", text: "🔢 *SUDOKU 9×9 — MZKYZAK*" });
    rich.addSubmessage({
      type: "text",
      text:
        `🎮 *CARA MAIN*\n` +
        `• Pilih kotak kosong lalu isi angka 1–9\n` +
        `• Angka tidak boleh kembar per baris, kolom, atau blok 3×3\n` +
        `• Tersedia 3 level (Mudah, Normal, Sulit) & tombol Hint 💡\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ Powered by MZKYZAK`,
    });

    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: GAME_SUDOKU_HTML,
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
    te(error, { m, sock }, "[SUDOKU]");
  }
}
