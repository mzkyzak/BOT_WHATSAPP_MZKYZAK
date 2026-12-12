/**
 * whack.js — MZKYZAK PUKUL SLIME PRO EDITION
 *
 * Ketuk slime kristal secepat mungkin selama 30 detik, hindari bom!
 * Fitur: Animasi pop-up slime, efek ketuk + skor melayang, combo, rekor, Web Audio SFX.
 * Menggunakan AIRich untuk bermain langsung di WhatsApp.
 */

import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import te from "../../src/lib/mzkyzak-error.js";

const GAME_WHACK_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>🔨 Pukul Slime — MZKYZAK</title>
<style>
:root{
  --bg:#06140e;--card:#0c2218;--line:#1b4332;--text:#f8fafc;--soft:#94a3b8;
  --acc:#34d399;--acc2:#10b981;--gold:#fbbf24;--red:#f43f5e
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{min-height:100%;background:radial-gradient(ellipse at 50% 0%,#123524 0%,#06140e 65%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}
body{display:flex;justify-content:center;padding:10px 8px 16px}
.app{width:min(100%,400px);background:linear-gradient(180deg,#0f291d 0%,#071710 100%);border:1px solid var(--line);border-radius:20px;padding:12px;box-shadow:0 18px 45px rgba(0,0,0,.6);position:relative}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:8px}
.logo{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--acc),var(--acc2));display:grid;place-items:center;font-size:18px;box-shadow:0 4px 12px rgba(52,211,153,.3)}
.brand h1{font-size:15px;font-weight:900;letter-spacing:.6px;line-height:1.1}
.brand small{display:block;font-size:9px;color:var(--soft);letter-spacing:1px;margin-top:2px}
.ibtn{background:#081a12;border:1px solid var(--line);color:var(--text);border-radius:10px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer}
.ibtn:active{transform:scale(.94)}

.hud{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.stat{background:#081912;border:1px solid var(--line);border-radius:12px;padding:7px 6px;text-align:center}
.stat b{display:block;font-size:17px;color:#fff;font-variant-numeric:tabular-nums}
.stat span{font-size:9.5px;color:var(--soft);font-weight:700}

.holes{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:6px 0 10px}
.h{
  aspect-ratio:1;border-radius:18px;background:radial-gradient(circle at 50% 65%,#07150e,#0c2419);
  border:2px solid var(--line);display:flex;align-items:center;justify-content:center;
  font-size:36px;cursor:pointer;position:relative;overflow:hidden;
  box-shadow:inset 0 6px 14px rgba(0,0,0,.55);transition:transform .08s,border-color .1s
}
.h:active{transform:scale(.92);border-color:var(--acc)}
.h.off{opacity:.45;pointer-events:none}
.h .item{animation:popUp .14s cubic-bezier(.34,1.56,.64,1)}
@keyframes popUp{from{transform:translateY(14px) scale(.5);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}
.h.hit-good{border-color:#34d399;box-shadow:0 0 16px rgba(52,211,153,.45)}
.h.hit-bad{border-color:#f43f5e;box-shadow:0 0 16px rgba(244,63,94,.55)}

.btn{
  width:100%;border:0;border-radius:12px;padding:12px;font-size:13.5px;font-weight:900;
  cursor:pointer;background:linear-gradient(135deg,var(--acc),var(--acc2));color:#031a10;
  box-shadow:0 6px 18px rgba(52,211,153,.28);transition:transform .1s,opacity .15s
}
.btn:active{transform:scale(.97)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.legend{display:flex;justify-content:center;gap:12px;margin-top:8px;font-size:10.5px;color:var(--soft);font-weight:700}
</style>
</head>
<body>
<div class="app">
  <div class="hdr">
    <div class="brand">
      <div class="logo">🔨</div>
      <div><h1>PUKUL SLIME</h1><small>MZKYZAK ARCADE</small></div>
    </div>
    <button class="ibtn" id="sfxBtn" onclick="toggleSfx()">🔊</button>
  </div>

  <div class="hud">
    <div class="stat"><b id="sc" style="color:#34d399">0</b><span>Skor</span></div>
    <div class="stat"><b id="tm" style="color:#fbbf24">30</b><span>Detik</span></div>
    <div class="stat"><b id="hi" style="color:#38bdf8">0</b><span>Rekor</span></div>
  </div>

  <div class="holes" id="holes"></div>
  <button class="btn" id="sbtn" onclick="start()">▶ Mulai 30 Detik</button>
  <div class="legend"><span>🩷 +10</span><span>🌟 +30</span><span>💣 -20</span></div>
</div>

<script>
let memHi = 0;
function lsGet(k,d){try{const v=localStorage.getItem(k);return v!==null?+v:d}catch{return d}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch{}}
memHi = lsGet('mzkyzak_whack_hi', 0);

let sc = 0, tm = 30, items = Array(9).fill(''), t1 = null, t2 = null, on = false, sfxOn = true, aCtx = null;
const sbtn = document.getElementById('sbtn');
document.getElementById('hi').textContent = memHi;

function playSound(freq, dur=0.07, type='sine'){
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

function draw(){
  document.getElementById('holes').innerHTML = items.map((v, i) =>
    '<div class="h '+(on?'':'off')+'" id="h'+i+'" onclick="hit('+i+')">'+(v?'<span class="item">'+v+'</span>':'')+'</div>'
  ).join('');
}

function hit(i){
  if(!on) return;
  const v = items[i];
  if(!v) return;
  items[i] = '';
  if(v === '🩷'){ sc += 10; playSound(520, 0.06); }
  else if(v === '🌟'){ sc += 30; playSound(780, 0.1); }
  else if(v === '💣'){ sc = Math.max(0, sc - 20); playSound(130, 0.18, 'sawtooth'); }

  document.getElementById('sc').textContent = sc;
  if(sc > memHi){
    memHi = sc;
    lsSet('mzkyzak_whack_hi', memHi);
    document.getElementById('hi').textContent = memHi;
  }
  draw();
  const el = document.getElementById('h'+i);
  if(el){
    el.classList.add(v==='💣'?'hit-bad':'hit-good');
    setTimeout(()=>el.classList.remove('hit-good','hit-bad'), 150);
  }
}

function spawn(){
  items = Array(9).fill('');
  const n = 1 + Math.floor(Math.random() * 2);
  for(let k=0; k<n; k++){
    const i = Math.floor(Math.random() * 9);
    const r = Math.random();
    items[i] = r < 0.18 ? '💣' : r < 0.38 ? '🌟' : '🩷';
  }
  draw();
}

function start(){
  if(on) return;
  clearInterval(t1); clearInterval(t2);
  on = true; sc = 0; tm = 30;
  sbtn.disabled = true;
  sbtn.textContent = '⏳ Sedang Bermain...';
  document.getElementById('sc').textContent = 0;
  document.getElementById('tm').textContent = 30;
  spawn();
  t1 = setInterval(spawn, 680);
  t2 = setInterval(()=>{
    tm--;
    document.getElementById('tm').textContent = tm;
    if(tm <= 0){
      on = false; clearInterval(t1); clearInterval(t2);
      items = Array(9).fill(''); draw();
      playSound(660, 0.2);
      sbtn.disabled = false;
      sbtn.textContent = '↻ Main Lagi (Skor: ' + sc + ')';
    }
  }, 1000);
}

draw();
</script>
</body>
</html>`;

export const config = {
  name: "whack",
  alias: ["whackrich", "pukulslime", "slime"],
  category: "game",
  description: "🔨 Ketuk slime kristal secepat mungkin selama 30 detik, hindari bom!",
  usage: ".whack",
  example: ".whack",
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

export async function handler(m, { sock }) {
  try {
    await sock.sendMessage(m.chat, { react: { text: "🔨", key: m.key } });

    const rich = new AIRich(sock);
    rich.addSubmessage({ type: "text", text: "🔨 *PUKUL SLIME — MZKYZAK*" });
    rich.addSubmessage({
      type: "text",
      text:
        `🎮 *CARA MAIN*\n` +
        `• Ketuk 🩷 (+10) dan 🌟 (+30) secepat mungkin dalam 30 detik\n` +
        `• Hindari 💣 (-20 poin)!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ Powered by MZKYZAK`,
    });

    rich.addSection({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        __typename: "GenAISingleLayoutViewModel",
        primitive: {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: GAME_WHACK_HTML,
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
    te(error, { m, sock }, "[WHACK]");
  }
}
