import config from "../../config.js";
import { AIRich } from "../../src/lib/mzkyzak-builder.js";
import { randomUUID } from "node:crypto";

/* =========================================================
 * PLUGIN CONFIGURATION
 * ========================================================= */
const pluginConfig = {
    name: "sambungwarna",
    alias: ["sw", "colorlink", "flowfree", "sambung"],
    category: "game",
    description: "Game Teka-Teki Neon Sambung Warna 30 Level Berjenjang (Timer 30s + Bonus +3s)",
    usage: ".sambungwarna [level 1-30]",
    example: ".sambungwarna | .sambungwarna 10",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
};

/* =========================================================
 * SELF-CONTAINED CSS (NO EXTERNAL CDN REQUIRED)
 * ========================================================= */
const GAME_CSS = `
*{box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;background:#090712;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
svg{pointer-events:none}
button{font-family:inherit;cursor:pointer;border:0;background:none;color:inherit;padding:0}
.app-shell{background:radial-gradient(circle at 50% 15%,#191330 0%,#0e0b1a 65%,#090712 100%);max-width:430px;width:100%;margin:0 auto;padding:10px 14px 14px;display:flex;flex-direction:column;justify-content:space-between;position:relative;min-height:590px;overflow:hidden;border-radius:16px}
.hdr{display:flex;align-items:center;justify-content:space-between;padding:2px 0 8px}
.icon-btn{width:38px;height:38px;border-radius:9999px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.icon-btn:active{transform:scale(.92);background:rgba(255,255,255,.14)}
.pill-dark{background:#2c2444;border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 1px rgba(255,255,255,.1);border-radius:9999px}
.diff-badge{padding:5px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.diff-badge:active{transform:scale(.95)}
.diff-txt{font-size:12px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;line-height:1.2}
.lvl-txt{font-size:10.5px;font-weight:700;color:rgba(233,213,255,.9);line-height:1.2}
.d-easy{color:#34d399}.d-med{color:#38bdf8}.d-hard{color:#fbbf24}.d-ext{color:#e879f9}
.status-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:6px}
.coin-pill{display:flex;align-items:center;padding:4px 12px 4px 5px;gap:7px}
.coin-icon{width:22px;height:22px;border-radius:9999px;background:radial-gradient(circle at 35% 35%,#fef08a,#eab308 60%,#a16207 100%);border:1.5px solid #fef9c3;box-shadow:0 0 6px rgba(234,179,8,.5);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:#78350f;flex-shrink:0}
.coin-sm{width:15px;height:15px;font-size:9px;margin-right:3px}
.coin-num{font-size:13px;font-weight:800;letter-spacing:.3px}
.pill-btn{background:linear-gradient(180deg,#3b305c 0%,#2a2142 100%);border:1px solid rgba(255,255,255,.14);border-radius:9999px;padding:6px 12px;display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:#fff;box-shadow:0 4px 10px rgba(0,0,0,.3)}
.pill-btn:active{transform:scale(.95)}
.cost-tag{font-size:10px;background:rgba(245,158,11,.22);color:#fcd34d;padding:2px 6px;border-radius:9999px;font-weight:800}
.grid-ind{display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:rgba(255,255,255,.92)}
.timer-wrap{width:100%;margin-bottom:9px}
.timer-top{display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:4px}
.timer-lbl{display:flex;align-items:center;gap:5px;color:rgba(233,213,255,.85)}
.timer-right{display:flex;align-items:center;gap:7px}
.bonus-badge{pointer-events:none;opacity:0;font-size:11px;font-weight:900;color:#6ee7b7;background:rgba(16,185,129,.22);border:1px solid rgba(52,211,153,.5);padding:1px 7px;border-radius:9999px}
.timer-num{font-size:13.5px;font-weight:900;letter-spacing:.4px;font-variant-numeric:tabular-nums;color:#67e8f9}
.timer-warn{color:#fcd34d}.timer-crit{color:#fb7185;animation:pulseDanger .55s infinite ease-in-out}
.timer-track{width:100%;height:9px;background:#1b1530;border-radius:9999px;overflow:hidden;border:1px solid rgba(255,255,255,.1);padding:1px}
.timer-fill{height:100%;border-radius:9999px;transition:width .1s linear;background:linear-gradient(90deg,#34d399,#22d3ee)}
.fill-warn{background:linear-gradient(90deg,#f59e0b,#facc15)}.fill-crit{background:linear-gradient(90deg,#e11d48,#ef4444)}
.board-frame{background:#130f24;border:2px solid rgba(168,85,247,.5);box-shadow:0 0 20px rgba(139,92,246,.28),inset 0 0 16px rgba(139,92,246,.16);border-radius:10px;padding:4px;width:100%;max-width:340px;margin:0 auto;aspect-ratio:1/1;position:relative;touch-action:none}
#gameCanvas{display:block;width:100%;height:100%;border-radius:6px;touch-action:none}
.prog-row{display:flex;align-items:center;justify-content:space-between;margin:8px 0 10px;font-size:11.5px;font-weight:600;color:rgba(233,213,255,.72)}
.prog-row strong{color:#fff}
.toast{color:#fcd34d;font-weight:700;opacity:0;transition:opacity .2s;text-align:center;font-size:11px}
.ftr{display:flex;align-items:flex-end;justify-content:space-around;padding:4px 0 2px}
.act-col{display:flex;flex-direction:column;align-items:center;gap:6px;position:relative}
.ctrl-circle{width:50px;height:50px;border-radius:9999px;background:#1c182e;border:1px solid rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center}
.ctrl-circle:active{transform:scale(.92);background:#292342}
.hint-circle{width:62px;height:62px;border-radius:9999px;background:radial-gradient(circle,rgba(245,158,11,.25) 0%,rgba(28,24,46,.95) 75%);border:2.5px solid #f59e0b;box-shadow:0 0 16px rgba(245,158,11,.45),inset 0 0 10px rgba(245,158,11,.3);display:flex;align-items:center;justify-content:center;position:relative}
.hint-circle:active{transform:scale(.92)}
.hint-tag{position:absolute;top:-6px;right:-14px;display:flex;align-items:center;background:#e11d48;border:1px solid #fcd34d;border-radius:9999px;padding:2px 6px 2px 2px;font-size:10.5px;font-weight:800;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.act-lbl{font-size:11px;font-weight:800;letter-spacing:.7px;color:#fff}
.modal{position:absolute;inset:0;z-index:40;background:rgba(6,4,14,.92);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px}
.modal.hidden{display:none}
.modal-box{width:100%;max-width:340px;background:#1b1533;border:2px solid rgba(168,85,247,.5);border-radius:20px;padding:18px;text-align:center;box-shadow:0 0 36px rgba(168,85,247,.38);animation:popIn .2s ease forwards}
.modal-danger{background:#1e1226;border-color:rgba(244,63,94,.6);box-shadow:0 0 36px rgba(244,63,94,.4)}
.modal-ico{width:56px;height:56px;margin:0 auto 10px;border-radius:9999px;display:flex;align-items:center;justify-content:center}
.ico-win{background:linear-gradient(135deg,#10b981,#5eead4);color:#022c22;box-shadow:0 0 18px rgba(16,185,129,.6)}
.ico-time{background:linear-gradient(135deg,#e11d48,#f59e0b);color:#fff;box-shadow:0 0 18px rgba(244,63,94,.6)}
.m-title{font-size:20px;font-weight:900;margin:0 0 4px}
.m-sub{font-size:12.5px;color:rgba(233,213,255,.82);margin:0}
.reward-box{margin:14px auto;padding:8px 14px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);display:inline-flex;align-items:center;gap:8px;font-weight:800;color:#fcd34d;font-size:14px}
.btn-stack{display:flex;flex-direction:column;gap:8px;margin-top:14px}
.btn-prim{width:100%;padding:12px;border-radius:14px;background:linear-gradient(90deg,#9333ea,#c026d3);font-weight:800;font-size:13px;color:#fff;box-shadow:0 0 16px rgba(192,38,211,.45)}
.btn-amber{width:100%;padding:12px;border-radius:14px;background:linear-gradient(90deg,#f59e0b,#f97316);font-weight:800;font-size:13px;color:#0f172a;display:flex;align-items:center;justify-content:center;gap:8px}
.btn-sec{width:100%;padding:10px;border-radius:12px;background:rgba(255,255,255,.08);font-weight:700;font-size:12px;color:#e9d5ff}
.lvl-sheet{width:100%;height:100%;max-height:100%;background:#120d22;border:1px solid rgba(168,85,247,.45);border-radius:18px;padding:12px;display:flex;flex-direction:column;overflow:hidden}
.lvl-hdr{display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.1);flex-shrink:0}
.diff-tabs{display:flex;gap:5px;flex-wrap:wrap;padding:8px 0 6px;flex-shrink:0}
.diff-tab{padding:5px 9px;border-radius:9999px;font-size:10px;font-weight:800;background:#1b1533;border:1px solid rgba(255,255,255,.12);color:#cbd5e1}
.diff-tab.active{background:rgba(168,85,247,.32);border-color:#c084fc;color:#fff}
.lvl-grid{flex:1;min-height:0;overflow-y:auto;padding:4px 4px 8px 0;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#a855f7 #1b1533}
.lvl-grid::-webkit-scrollbar{width:7px}
.lvl-grid::-webkit-scrollbar-track{background:#1b1533;border-radius:9999px}
.lvl-grid::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#a855f7,#ec4899);border-radius:9999px}
.lvl-scroll-bar{display:flex;gap:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1);flex-shrink:0}
.lvl-sbtn{flex:1;padding:9px;border-radius:12px;background:#241c3f;border:1px solid rgba(168,85,247,.45);color:#f3e8ff;font-size:12px;font-weight:800}
.lvl-sbtn:active{transform:scale(.96);background:#342859}
.lvl-card{padding:10px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:#1b1533;text-align:left;display:flex;flex-direction:column;gap:6px}
.lvl-card.cur{background:rgba(147,51,234,.28);border-color:#c084fc}
.lvl-top{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:13.5px}
.lvl-bot{display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:800}
.b-tag{padding:2px 7px;border-radius:9999px}
.b-easy{color:#34d399;background:rgba(16,185,129,.15)}.b-med{color:#38bdf8;background:rgba(56,189,248,.15)}.b-hard{color:#fbbf24;background:rgba(245,158,11,.15)}.b-ext{color:#e879f9;background:rgba(217,70,239,.15)}
.set-row{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06);margin-bottom:10px;font-size:13px;font-weight:700}
.toggle{width:46px;height:26px;border-radius:9999px;background:#10b981;padding:3px;display:flex;align-items:center;justify-content:flex-end;transition:all .15s}
.toggle.off{background:#475569;justify-content:flex-start}
.knob{width:20px;height:20px;border-radius:9999px;background:#fff}
.rules-box{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);font-size:11.5px;color:rgba(233,213,255,.85);line-height:1.5;text-align:left;margin-bottom:10px}
.btn-reset{width:100%;padding:9px;border-radius:12px;background:rgba(244,63,94,.18);border:1px solid rgba(244,63,94,.4);color:#fda4af;font-size:11.5px;font-weight:700}
@keyframes popIn{0%{transform:scale(.86);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes shakeBoard{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}
.shake{animation:shakeBoard .26s ease}
@keyframes floatBonus{0%{transform:translateY(5px) scale(.85);opacity:0}25%{transform:translateY(-2px) scale(1.15);opacity:1}80%{transform:translateY(-10px) scale(1);opacity:1}100%{transform:translateY(-18px) scale(.95);opacity:0}}
.animate-bonus{animation:floatBonus 1.05s ease forwards}
@keyframes pulseDanger{0%,100%{opacity:1}50%{opacity:.55}}
`.trim();

/* =========================================================
 * CLIENT GAME ENGINE (30 LEVELS + TIMER 30s + BONUS +3s)
 * ========================================================= */
const GAME_JS = String.raw`(function(){
  'use strict';
  var NEON = {
    red:{core:'#ff3b3b',glow:'#ff1e56',light:'#ff9e9e'},
    blue:{core:'#2563eb',glow:'#3b82f6',light:'#93c5fd'},
    yellow:{core:'#facc15',glow:'#eab308',light:'#fef08a'},
    green:{core:'#22c55e',glow:'#16a34a',light:'#86efac'},
    purple:{core:'#c026d3',glow:'#d946ef',light:'#f5d0fe'},
    cyan:{core:'#06b6d4',glow:'#22d3ee',light:'#a5f3fc'},
    orange:{core:'#f97316',glow:'#fb923c',light:'#fed7aa'},
    pink:{core:'#ec4899',glow:'#f43f5e',light:'#fbcfe8'},
    brown:{core:'#92400e',glow:'#b45309',light:'#fde68a'},
    magenta:{core:'#e11d48',glow:'#fb7185',light:'#fecdd3'}
  };
  var CKEYS = Object.keys(NEON);

  var sfx = {
    enabled: true, ctx: null,
    init: function(){
      if(!this.ctx){ var A = window.AudioContext || window.webkitAudioContext; if(A) this.ctx = new A(); }
      if(this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone: function(f,t,d,v,sl){
      if(!this.enabled) return;
      try{
        this.init(); if(!this.ctx) return;
        var now = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = t || 'sine'; o.frequency.setValueAtTime(f, now);
        if(sl) o.frequency.exponentialRampToValueAtTime(sl, now + (d||0.08));
        g.gain.setValueAtTime(v||0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (d||0.08));
        o.connect(g); g.connect(this.ctx.destination); o.start(now); o.stop(now + (d||0.08));
      }catch(e){}
    },
    tap: function(){ this.tone(420,'sine',0.07,0.14,580); },
    step: function(l){ this.tone(280+Math.min(l*22,420),'triangle',0.045,0.08); },
    connect: function(){ var self=this; this.tone(523.25,'sine',0.12,0.14); setTimeout(function(){self.tone(783.99,'sine',0.18,0.14);},65); },
    cut: function(){ this.tone(220,'sawtooth',0.09,0.07,140); },
    err: function(){ this.tone(150,'square',0.11,0.07,110); try{ if(navigator.vibrate) navigator.vibrate([35,25,35]); }catch(e){} },
    tick: function(){ this.tone(880,'sine',0.04,0.06); },
    timeUp: function(){ var self=this; this.tone(300,'sawtooth',0.22,0.14,180); setTimeout(function(){self.tone(210,'sawtooth',0.35,0.14,110);},180); },
    win: function(){ var self=this; [523.25,659.25,783.99,1046.5].forEach(function(n,i){ setTimeout(function(){self.tone(n,'triangle',0.24,0.15);},i*95); }); }
  };

  function genHam(N, v){
    var cells = [], r, c;
    if(v%4===0){
      for(r=0;r<N;r++){ if(r%2===0){for(c=0;c<N;c++)cells.push([r,c]);} else {for(c=N-1;c>=0;c--)cells.push([r,c]);} }
    } else if(v%4===1){
      for(c=0;c<N;c++){ if(c%2===0){for(r=0;r<N;r++)cells.push([r,c]);} else {for(r=N-1;r>=0;r--)cells.push([r,c]);} }
    } else if(v%4===2){
      var t=0,b=N-1,l=0,ri=N-1;
      while(t<=b&&l<=ri){
        for(c=l;c<=ri;c++)cells.push([t,c]); t++;
        for(r=t;r<=b;r++)cells.push([r,ri]); ri--;
        if(t<=b){for(c=ri;c>=l;c--)cells.push([b,c]); b--;}
        if(l<=ri){for(r=b;r>=t;r--)cells.push([r,l]); l++;}
      }
    } else {
      var t2=0,b2=N-1,l2=0,ri2=N-1;
      while(t2<=b2&&l2<=ri2){
        for(r=t2;r<=b2;r++)cells.push([r,l2]); l2++;
        for(c=l2;c<=ri2;c++)cells.push([b2,c]); b2--;
        if(l2<=ri2){for(r=b2;r>=t2;r--)cells.push([r,ri2]); ri2--;}
        if(t2<=b2){for(c=ri2;c>=l2;c--)cells.push([t2,c]); t2++;}
      }
    }
    return cells;
  }

  function buildLvl(id, diff, sz, rew, segs, v, off){
    var fp = genHam(sz, v), sols = {}, cur = 0;
    for(var i=0;i<segs.length;i++){
      sols[CKEYS[(i+(off||0))%CKEYS.length]] = fp.slice(cur, cur+segs[i]);
      cur += segs[i];
    }
    return { id:id, difficulty:diff, size:sz, reward:rew, solutions:sols };
  }

  var LEVELS = [
    {id:1,difficulty:'EASY',size:5,reward:15,solutions:{red:[[0,0],[1,0],[2,0],[3,0],[4,0],[4,1]],blue:[[0,1],[1,1],[2,1],[3,1],[3,2]],green:[[0,2],[0,3],[0,4],[1,4],[1,3],[1,2],[2,2]],yellow:[[2,3],[2,4],[3,4],[3,3]],orange:[[4,2],[4,3],[4,4]]}},
    {id:2,difficulty:'EASY',size:5,reward:15,solutions:{cyan:[[0,0],[0,1],[0,2],[0,3],[0,4]],pink:[[1,0],[2,0],[3,0],[4,0],[4,1],[3,1],[2,1],[1,1]],purple:[[1,2],[2,2],[3,2],[4,2]],yellow:[[1,3],[1,4],[2,4],[2,3]],green:[[3,3],[3,4],[4,4],[4,3]]}},
    buildLvl(3,'EASY',5,15,[6,7,6,6],2,1),
    buildLvl(4,'EASY',5,15,[5,5,5,5,5],3,2),
    buildLvl(5,'EASY',6,18,[8,7,7,7,7],0,3),
    buildLvl(6,'EASY',6,18,[9,6,8,6,7],1,4),
    buildLvl(7,'EASY',6,18,[10,7,6,7,6],2,0),
    buildLvl(8,'EASY',6,18,[7,8,7,6,8],3,5),
    {id:9,difficulty:'EASY',size:6,reward:18,solutions:{red:[[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[1,5],[2,5]],blue:[[1,0],[2,0],[3,0],[4,0],[5,0],[5,1],[4,1],[3,1],[2,1],[1,1]],green:[[1,2],[1,3],[1,4],[2,4],[2,3],[2,2]],yellow:[[3,2],[4,2],[5,2],[5,3],[4,3],[3,3]],purple:[[3,4],[4,4],[5,4],[5,5],[4,5],[3,5]]}},
    {id:10,difficulty:'EASY',size:6,reward:20,solutions:{orange:[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]],cyan:[[0,1],[0,2],[0,3],[0,4],[0,5],[1,5],[1,4],[1,3],[1,2],[1,1]],pink:[[2,1],[3,1],[4,1],[5,1],[5,2],[4,2],[3,2],[2,2]],green:[[2,3],[2,4],[2,5],[3,5],[3,4],[3,3]],red:[[4,3],[5,3],[5,4],[4,4]],yellow:[[4,5],[5,5]]}},
    buildLvl(11,'MEDIUM',6,22,[6,6,6,6,6,6],2,2),
    buildLvl(12,'MEDIUM',7,25,[9,8,8,8,8,8],0,1),
    buildLvl(13,'MEDIUM',7,25,[10,9,7,8,7,8],1,3),
    buildLvl(14,'MEDIUM',7,25,[8,7,7,7,7,7,6],2,4),
    buildLvl(15,'MEDIUM',7,25,[9,8,6,7,6,7,6],3,0),
    buildLvl(16,'MEDIUM',7,25,[11,7,6,6,7,6,6],2,5),
    {id:17,difficulty:'MEDIUM',size:7,reward:26,solutions:{purple:[[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,6],[2,6],[3,6]],red:[[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[6,1],[5,1],[4,1],[3,1],[2,1],[1,1]],yellow:[[1,2],[1,3],[1,4],[1,5],[2,5],[2,4],[2,3],[2,2]],green:[[3,2],[4,2],[5,2],[6,2],[6,3],[5,3],[4,3],[3,3]],cyan:[[3,4],[4,4],[5,4],[6,4],[6,5],[5,5],[4,5],[3,5]],blue:[[4,6],[5,6],[6,6]]}},
    {id:18,difficulty:'MEDIUM',size:7,reward:26,solutions:{blue:[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[6,1],[6,2]],orange:[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,6],[1,5],[1,4],[1,3],[1,2],[1,1]],pink:[[2,1],[3,1],[4,1],[5,1],[5,2],[4,2],[3,2],[2,2]],green:[[2,3],[2,4],[2,5],[2,6],[3,6],[3,5],[3,4],[3,3]],yellow:[[4,3],[5,3],[6,3],[6,4],[5,4],[4,4]],purple:[[4,5],[5,5],[6,5],[6,6],[5,6],[4,6]]}},
    buildLvl(19,'MEDIUM',7,28,[9,8,8,8,8,8],2,0),
    buildLvl(20,'MEDIUM',7,28,[10,8,8,8,8,7],3,2),
    buildLvl(21,'HARD',8,35,[9,8,8,8,8,8,8,7],0,1),
    buildLvl(22,'HARD',8,35,[10,9,8,7,8,7,8,7],1,4),
    buildLvl(23,'HARD',8,35,[12,8,7,8,7,8,7,7],2,3),
    {id:24,'difficulty':'HARD',size:8,reward:38,solutions:buildLvl(24,'HARD',8,38,[10,9,9,9,9,9,9],0,2).solutions},
    {id:25,'difficulty':'HARD',size:8,reward:40,solutions:buildLvl(25,'HARD',8,40,[11,10,8,8,9,9,9],1,5).solutions},
    buildLvl(26,'EXTREME',9,50,[11,10,10,10,10,10,10,10],2,0),
    buildLvl(27,'EXTREME',9,50,[12,11,10,9,10,9,10,10],3,2),
    buildLvl(28,'EXTREME',9,55,[10,9,9,9,9,9,9,9,8],2,1),
    buildLvl(29,'EXTREME',9,55,[11,10,9,8,9,8,9,8,9],3,4),
    buildLvl(30,'EXTREME',9,75,[10,9,8,8,8,8,8,8,7,7],2,0)
  ];

  var INIT_TIME = 30.0, BONUS_TIME = 3.0;
  var startLvl = typeof window.__START_LVL === 'number' ? window.__START_LVL : -1;
  var state = {
    levelIndex: 0, coins: 430, completedLevels: [], paths: {}, activeColor: null,
    undoStack: [], isWon: false, isTimeUp: false, timeLeft: INIT_TIME,
    maxTimeBar: INIT_TIME, rewardedColors: {}, timerInterval: null, lastTick: 6
  };

  function $(id){ return document.getElementById(id); }
  function loadProgress(){
    try{
      var s = localStorage.getItem('sambung_warna_save_v2');
      if(s){
        var p = JSON.parse(s);
        if(typeof p.coins==='number') state.coins = p.coins;
        if(Array.isArray(p.completedLevels)) state.completedLevels = p.completedLevels;
        if(typeof p.levelIndex==='number' && p.levelIndex>=0 && p.levelIndex<LEVELS.length) state.levelIndex = p.levelIndex;
      }
    }catch(e){}
    if(startLvl>=0 && startLvl<LEVELS.length) state.levelIndex = startLvl;
  }
  function saveProgress(){
    try{ localStorage.setItem('sambung_warna_save_v2', JSON.stringify({coins:state.coins,completedLevels:state.completedLevels,levelIndex:state.levelIndex})); }catch(e){}
  }

  function stopTimer(){ if(state.timerInterval){ clearInterval(state.timerInterval); state.timerInterval=null; } }
  function updateTimerUI(){
    var tt=$('timerText'), tf=$('timerBarFill');
    if(!tt||!tf) return;
    tt.textContent = state.timeLeft.toFixed(1) + 's';
    var pct = Math.min(100, Math.max(0, (state.timeLeft/state.maxTimeBar)*100));
    tf.style.width = pct + '%';
    if(state.timeLeft<=5.0){ tf.className='timer-fill fill-crit'; tt.className='timer-num timer-crit'; }
    else if(state.timeLeft<=12.0){ tf.className='timer-fill fill-warn'; tt.className='timer-num timer-warn'; }
    else { tf.className='timer-fill'; tt.className='timer-num'; }
  }
  function startTimer(){
    stopTimer();
    var last = Date.now();
    state.timerInterval = setInterval(function(){
      if(state.isWon || state.isTimeUp){ stopTimer(); return; }
      if(!$('menuModal').classList.contains('hidden') || !$('levelsModal').classList.contains('hidden') || !$('settingsModal').classList.contains('hidden')){
        last = Date.now(); return;
      }
      var now = Date.now(), dt = (now-last)/1000; last = now;
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      updateTimerUI();
      if(state.timeLeft>0 && state.timeLeft<=5.0){
        var cs = Math.ceil(state.timeLeft);
        if(cs < state.lastTick){ state.lastTick = cs; sfx.tick(); }
      }
      if(state.timeLeft<=0){
        state.isTimeUp = true; state.activeColor = null; stopTimer(); sfx.timeUp(); render();
        $('timeUpModal').classList.remove('hidden');
      }
    }, 100);
  }
  function awardTimeBonus(col){
    if(state.rewardedColors[col]) return;
    state.rewardedColors[col] = true;
    state.timeLeft += BONUS_TIME;
    if(state.timeLeft > state.maxTimeBar) state.maxTimeBar = state.timeLeft;
    if(state.timeLeft > 5.0) state.lastTick = 6;
    updateTimerUI();
    var b = $('bonusBadge');
    if(b){ b.classList.remove('animate-bonus'); void b.offsetWidth; b.classList.add('animate-bonus'); }
  }

  var canvas = $('gameCanvas'), ctx = canvas.getContext('2d'), cellSize = 0;
  function lvl(){ return LEVELS[state.levelIndex]; }
  function same(a,b){ return a && b && a[0]===b[0] && a[1]===b[1]; }
  function epColorAt(r,c,L){
    var ks = Object.keys(L.solutions);
    for(var i=0;i<ks.length;i++){
      var p = L.solutions[ks[i]];
      if(same([r,c],p[0]) || same([r,c],p[p.length-1])) return ks[i];
    }
    return null;
  }
  function isComplete(col, L){
    var p = state.paths[col]; if(!p||p.length<2) return false;
    var s = L.solutions[col], st = s[0], en = s[s.length-1];
    return (same(p[0],st)&&same(p[p.length-1],en)) || (same(p[0],en)&&same(p[p.length-1],st));
  }
  function clonePaths(o){
    var c = {}, ks = Object.keys(o);
    for(var i=0;i<ks.length;i++) c[ks[i]] = o[ks[i]].map(function(pt){return [pt[0],pt[1]];});
    return c;
  }
  function pushUndo(){ state.undoStack.push(clonePaths(state.paths)); if(state.undoStack.length>30) state.undoStack.shift(); }

  function updateHeader(){
    var L = lvl(), d = $('difficultyText');
    d.textContent = L.difficulty;
    var dc = {EASY:'d-easy',MEDIUM:'d-med',HARD:'d-hard',EXTREME:'d-ext'}[L.difficulty]||'';
    d.className = 'diff-txt ' + dc;
    $('levelNumberText').textContent = 'LEVEL ' + L.id + ' / ' + LEVELS.length;
    $('gridSizeLabel').textContent = L.size + 'X' + L.size;
    $('coinCount').textContent = state.coins;
  }

  var toastT = null;
  function showToast(m){
    var e = $('toastMessage'); if(!e) return;
    e.textContent = m; e.style.opacity = '1';
    clearTimeout(toastT); toastT = setTimeout(function(){e.style.opacity='0';}, 2200);
  }

  function updateStats(){
    var L = lvl(), ks = Object.keys(L.solutions), conn = 0, occ = {};
    for(var i=0;i<ks.length;i++){
      var col = ks[i];
      if(isComplete(col, L)) conn++;
      var p = state.paths[col]||[];
      for(var j=0;j<p.length;j++) occ[p[j][0]+','+p[j][1]] = 1;
      var s = L.solutions[col];
      occ[s[0][0]+','+s[0][1]] = 1;
      occ[s[s.length-1][0]+','+s[s.length-1][1]] = 1;
    }
    var tot = L.size * L.size, occCount = Object.keys(occ).length;
    var pct = Math.min(100, Math.round((occCount/tot)*100));
    $('flowsStatus').textContent = conn + '/' + ks.length;
    $('pipePercent').textContent = pct + '%';
    if(!state.isWon && conn===ks.length && occCount===tot){
      state.isWon = true; state.activeColor = null; stopTimer(); sfx.win();
      var first = state.completedLevels.indexOf(L.id) === -1;
      var earned = (first ? L.reward : 5) + Math.floor(state.timeLeft/5);
      if(first) state.completedLevels.push(L.id);
      state.coins += earned; saveProgress(); updateHeader();
      $('rewardText').textContent = '+' + earned + ' Koin';
      $('winSubtext').textContent = first ? ('Level '+L.id+'/30 ('+L.difficulty+') selesai · sisa '+state.timeLeft.toFixed(1)+'s!') : ('Bonus ulang Level '+L.id+'/30!');
      setTimeout(function(){ $('winModal').classList.remove('hidden'); }, 300);
    } else if(!state.isWon && conn===ks.length && occCount<tot){
      showToast('Isi semua kotak kosong hingga 100%!');
    }
  }

  function hexRgba(hex, a){
    var h = hex.replace('#',''), n = parseInt(h,16);
    return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
  }
  function drawPoly(path){
    ctx.beginPath();
    for(var i=0;i<path.length;i++){
      var x=(path[i][1]+0.5)*cellSize, y=(path[i][0]+0.5)*cellSize;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  function render(){
    var L = lvl(), N = L.size, tot = cellSize * N;
    if(!tot) return;
    ctx.clearRect(0,0,tot,tot);
    ctx.fillStyle = '#120e21'; ctx.fillRect(0,0,tot,tot);
    var ks = Object.keys(state.paths);
    for(var i=0;i<ks.length;i++){
      var p = state.paths[ks[i]]; if(!p||!p.length) continue;
      ctx.fillStyle = hexRgba(NEON[ks[i]].core, 0.15);
      for(var j=0;j<p.length;j++) ctx.fillRect(p[j][1]*cellSize+1, p[j][0]*cellSize+1, cellSize-2, cellSize-2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1.2;
    for(var g=0;g<=N;g++){
      var pos = Math.round(g*cellSize)+0.5;
      ctx.beginPath(); ctx.moveTo(pos,0); ctx.lineTo(pos,tot); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,pos); ctx.lineTo(tot,pos); ctx.stroke();
    }
    var pw = Math.max(8, cellSize*0.28);
    for(var k=0;k<ks.length;k++){
      var col = ks[k], path = state.paths[col];
      if(!path||path.length<2) continue;
      var th = NEON[col];
      ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
      ctx.shadowColor=th.glow; ctx.shadowBlur=cellSize*0.42; ctx.strokeStyle=th.core; ctx.lineWidth=pw; drawPoly(path);
      ctx.shadowBlur=0; ctx.strokeStyle=th.light; ctx.lineWidth=pw*0.42; drawPoly(path);
      ctx.restore();
    }
    var dr = cellSize*0.34, sk = Object.keys(L.solutions);
    for(var m=0;m<sk.length;m++){
      var c2 = sk[m], th2 = NEON[c2], sol = L.solutions[c2], eps = [sol[0], sol[sol.length-1]], done = isComplete(c2,L);
      for(var e=0;e<2;e++){
        var cx=(eps[e][1]+0.5)*cellSize, cy=(eps[e][0]+0.5)*cellSize;
        ctx.save();
        ctx.shadowColor=th2.glow; ctx.shadowBlur=done?cellSize*0.4:cellSize*0.22;
        ctx.beginPath(); ctx.arc(cx,cy,dr,0,Math.PI*2); ctx.fillStyle=th2.core; ctx.fill();
        ctx.shadowBlur=0; ctx.lineWidth=Math.max(1.8,cellSize*0.04); ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.stroke();
        if(selectedColor===c2 || state.activeColor===c2){
          ctx.beginPath(); ctx.arc(cx,cy,dr*1.3,0,Math.PI*2); ctx.strokeStyle=th2.light; ctx.lineWidth=2.5; ctx.stroke();
        }
        ctx.restore();
      }
    }
    if(selectedColor && state.paths[selectedColor] && state.paths[selectedColor].length && !isComplete(selectedColor, L)){
      var sp = state.paths[selectedColor], head = sp[sp.length-1], sth = NEON[selectedColor];
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      for(var d=0;d<4;d++){
        var nr=head[0]+dirs[d][0], nc=head[1]+dirs[d][1];
        if(nr<0||nr>=N||nc<0||nc>=N) continue;
        var nep=epColorAt(nr,nc,L);
        if(nep) continue;
        ctx.save();
        ctx.fillStyle = hexRgba(sth.light, 0.42);
        ctx.beginPath(); ctx.arc((nc+0.5)*cellSize, (nr+0.5)*cellSize, Math.max(4, cellSize*0.14), 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = hexRgba(sth.core, 0.7);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(nc*cellSize+3, nr*cellSize+3, cellSize-6, cellSize-6);
        ctx.restore();
      }
    }
  }

  function resizeCanvas(){
    var box = $('boardContainer'), rect = box.getBoundingClientRect();
    var w = Math.floor((rect.width || 320) - 8);
    if(w < 200) w = 312;
    box.style.height = (w + 8) + 'px';
    var dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr; canvas.height = w * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cellSize = w / lvl().size;
    render();
  }

  function initLevel(idx){
    state.levelIndex = idx; state.paths = {}; state.activeColor = null; state.undoStack = [];
    state.isWon = false; state.isTimeUp = false; state.timeLeft = INIT_TIME;
    state.maxTimeBar = INIT_TIME; state.rewardedColors = {}; state.lastTick = 6;
    var ks = Object.keys(lvl().solutions);
    for(var i=0;i<ks.length;i++) state.paths[ks[i]] = [];
    $('winModal').classList.add('hidden'); $('timeUpModal').classList.add('hidden');
    updateHeader(); updateTimerUI(); resizeCanvas(); updateStats(); saveProgress(); startTimer();
  }

  function cellFromPt(cx, cy){
    var rect = canvas.getBoundingClientRect(), L = lvl();
    var col = Math.floor((cx-rect.left)/(rect.width/L.size)), row = Math.floor((cy-rect.top)/(rect.height/L.size));
    if(row<0||row>=L.size||col<0||col>=L.size) return null;
    return [row, col];
  }
  var selectedColor = null;
  function extendStraightTo(col, targetR, targetC, L){
    var path = state.paths[col];
    if(!path || !path.length) return false;
    var last = path[path.length - 1];
    if(last[0] === targetR && last[1] === targetC) return false;
    if(last[0] !== targetR && last[1] !== targetC) return false;
    var dr = targetR > last[0] ? 1 : (targetR < last[0] ? -1 : 0);
    var dc = targetC > last[1] ? 1 : (targetC < last[1] ? -1 : 0);
    var cr = last[0] + dr, cc = last[1] + dc;
    var steps = [];
    while(true){
      var ep = epColorAt(cr, cc, L);
      if(ep && ep !== col) return false;
      // Jangan potong / ganggu jalur warna lain!
      var ksChk = Object.keys(state.paths);
      for(var jc=0; jc<ksChk.length; jc++){
        if(ksChk[jc] === col) continue;
        var opc = state.paths[ksChk[jc]];
        for(var kc=0; kc<opc.length; kc++){
          if(opc[kc][0] === cr && opc[kc][1] === cc) return false;
        }
      }
      steps.push([cr, cc]);
      if(cr === targetR && cc === targetC) break;
      cr += dr; cc += dc;
    }
    pushUndo();
    for(var s=0; s<steps.length; s++){
      var sr = steps[s][0], sc = steps[s][1];
      var ex = -1;
      for(var x=0; x<path.length; x++){ if(path[x][0]===sr && path[x][1]===sc){ ex=x; break; } }
      if(ex !== -1) state.paths[col] = path = path.slice(0, ex + 1);
      else path.push([sr, sc]);
      if(isComplete(col, L)){ sfx.connect(); vib(35); awardTimeBonus(col); selectedColor = null; state.activeColor = null; render(); updateStats(); return true; }
    }
    sfx.step(path.length);
    render(); updateStats();
    return true;
  }

  function shakeBoard(){
    var b = $('boardContainer'); if(!b) return;
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
  }
  function vib(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms||25); }catch(e){} }

  var lastTouchTs = 0;
  function onDown(e){
    if(state.isWon||state.isTimeUp) return;
    if(e.type === 'touchstart'){
      lastTouchTs = Date.now();
      if(e.cancelable) e.preventDefault();
    } else if(e.type === 'mousedown' && Date.now() - lastTouchTs < 500){
      return;
    }
    var pt = e.touches ? e.touches[0] : e, cell = cellFromPt(pt.clientX, pt.clientY);
    if(!cell) return;
    var r=cell[0], c=cell[1], L=lvl(), ep=epColorAt(r,c,L);

    // 1. Jika warna sudah dipilih & klik titik pasangan warna yang SAMA -> sambung lurus jika sejajar
    if(selectedColor && ep === selectedColor){
      var sp = state.paths[selectedColor];
      if(sp && sp.length && !same(sp[sp.length-1], [r,c])){
        if(extendStraightTo(selectedColor, r, c, L)){ return; }
        // Jika titik belum sejajar, pindah mulai dari titik yang baru diklik
        pushUndo(); state.activeColor=ep; selectedColor=ep; state.paths[ep]=[[r,c]]; sfx.tap(); vib(15); render(); updateStats(); return;
      }
      selectedColor = null; state.activeColor = null; render(); return;
    }

    // 2. Klik titik warna lain -> LANGSUNG ganti/pilih warna tersebut (tidak diblokir!)
    if(ep){
      pushUndo(); state.activeColor=ep; selectedColor=ep; state.paths[ep]=[[r,c]]; sfx.tap(); vib(15); render(); updateStats(); return;
    }

    // 3. Jika warna sudah dipilih & klik kotak kosong sejajar -> sambung lurus (+ auto-snap jika dekat pasangan)
    if(selectedColor && !ep){
      if(extendStraightTo(selectedColor, r, c, L)){
        state.activeColor = selectedColor;
        vib(15);
        return;
      }
    }

    // 4. Klik jalur warna yang sudah ada -> lanjutkan dari titik itu
    var ks = Object.keys(state.paths);
    for(var i=0;i<ks.length;i++){
      var p = state.paths[ks[i]];
      for(var j=0;j<p.length;j++){
        if(p[j][0]===r && p[j][1]===c){ pushUndo(); state.activeColor=ks[i]; selectedColor=ks[i]; state.paths[ks[i]]=p.slice(0,j+1); sfx.tap(); vib(12); render(); updateStats(); return; }
      }
    }
  }
  function onMove(e){
    if(!state.activeColor||state.isWon||state.isTimeUp) return;
    if(e.cancelable) e.preventDefault();
    var pt = e.touches ? e.touches[0] : e, cell = cellFromPt(pt.clientX, pt.clientY);
    if(!cell) return;
    var r=cell[0], c=cell[1], col=state.activeColor, L=lvl(), path=state.paths[col];
    if(!path||!path.length) return;
    var last = path[path.length-1];
    if(last[0]===r && last[1]===c) return;
    if(isComplete(col, L)){
      var prev = path[path.length-2];
      if(prev && prev[0]===r && prev[1]===c){ path.pop(); sfx.step(path.length); render(); updateStats(); }
      return;
    }
    for(var i=0;i<path.length;i++){
      if(path[i][0]===r && path[i][1]===c){ state.paths[col]=path.slice(0,i+1); sfx.step(state.paths[col].length); render(); updateStats(); return; }
    }
    if(Math.abs(last[0]-r)+Math.abs(last[1]-c)!==1) return;
    var ep = epColorAt(r,c,L);
    if(ep && ep!==col) return;
    // Jangan potong jalur warna lain saat geser
    var ks = Object.keys(state.paths);
    for(var j=0;j<ks.length;j++){
      if(ks[j]===col) continue;
      var op = state.paths[ks[j]];
      for(var k=0;k<op.length;k++){
        if(op[k][0]===r && op[k][1]===c) return;
      }
    }
    path.push([r,c]);
    if(isComplete(col,L)){ sfx.connect(); vib(35); awardTimeBonus(col); selectedColor=null; state.activeColor=null; }
    else sfx.step(path.length);
    render(); updateStats();
  }
  function onUp(){ if(state.activeColor){ state.activeColor=null; render(); updateStats(); } }

  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('touchstart', onDown, {passive:false});
  window.addEventListener('touchmove', onMove, {passive:false});
  window.addEventListener('touchend', onUp);
  window.addEventListener('resize', resizeCanvas);

  $('btnRestart').addEventListener('click', function(){
    sfx.tap(); pushUndo();
    var ks = Object.keys(lvl().solutions);
    for(var i=0;i<ks.length;i++) state.paths[ks[i]] = [];
    state.activeColor = null; render(); updateStats(); showToast('Papan di-reset');
  });
  $('btnUndo').addEventListener('click', function(){
    if(!state.undoStack.length){ showToast('Tidak ada langkah untuk dibatalkan'); return; }
    sfx.tap(); state.paths = state.undoStack.pop(); state.activeColor = null; render(); updateStats();
  });
  $('btnHint').addEventListener('click', function(){
    if(state.isWon||state.isTimeUp) return;
    if(state.coins<10){ showToast('Koin tidak cukup! (Butuh 10 koin)'); return; }
    var L=lvl(), ks=Object.keys(L.solutions), target=null;
    for(var i=0;i<ks.length;i++){ if(!isComplete(ks[i],L)){ target=ks[i]; break; } }
    if(!target){
      for(var j=0;j<ks.length;j++){ if(state.paths[ks[j]].length!==L.solutions[ks[j]].length){ target=ks[j]; break; } }
    }
    if(!target){ showToast('Semua warna sudah tersambung!'); return; }
    pushUndo(); state.coins-=10; saveProgress(); updateHeader();
    var sol = L.solutions[target].map(function(pt){return [pt[0],pt[1]];});
    for(var k=0;k<ks.length;k++){
      if(ks[k]===target) continue;
      var op=state.paths[ks[k]], cutAt=-1;
      for(var a=0;a<op.length;a++){
        for(var b=0;b<sol.length;b++){ if(op[a][0]===sol[b][0]&&op[a][1]===sol[b][1]){ cutAt=a; break; } }
        if(cutAt!==-1) break;
      }
      if(cutAt!==-1) state.paths[ks[k]] = op.slice(0, cutAt);
    }
    state.paths[target] = sol; sfx.connect(); awardTimeBonus(target); render(); updateStats(); showToast('Petunjuk diterapkan (+3s)!');
  });
  $('btnAutoComplete').addEventListener('click', function(){
    if(state.isWon||state.isTimeUp) return;
    if(state.coins<30){ showToast('Butuh 30 koin untuk Auto-Complete!'); return; }
    pushUndo(); state.coins-=30; saveProgress(); updateHeader();
    var L=lvl(), ks=Object.keys(L.solutions);
    for(var i=0;i<ks.length;i++) state.paths[ks[i]] = L.solutions[ks[i]].map(function(pt){return [pt[0],pt[1]];});
    render(); updateStats();
  });
  $('btnNextLevel').addEventListener('click', function(){ sfx.tap(); initLevel((state.levelIndex+1)%LEVELS.length); });
  $('btnReplayLevel').addEventListener('click', function(){ sfx.tap(); initLevel(state.levelIndex); });
  $('btnExtendTime').addEventListener('click', function(){
    if(state.coins<15){ showToast('Butuh 15 koin untuk tambah waktu!'); return; }
    sfx.connect(); state.coins-=15; saveProgress(); updateHeader();
    state.isTimeUp=false; state.timeLeft=15.0; state.maxTimeBar=Math.max(state.maxTimeBar,15.0); state.lastTick=6;
    $('timeUpModal').classList.add('hidden'); updateTimerUI(); startTimer();
  });
  $('btnRetryTimeUp').addEventListener('click', function(){ sfx.tap(); initLevel(state.levelIndex); });

  var lvlFilter = 'SEMUA';
  function renderLevels(){
    var list = $('levelsList'); list.innerHTML = '';
    $('completedSummary').textContent = 'Selesai: ' + state.completedLevels.length + ' / ' + LEVELS.length + ' Level';
    var tabsEl = $('diffTabs');
    if(tabsEl){
      var dts = [
        {k:'SEMUA',l:'SEMUA (30)'},
        {k:'EASY',l:'EASY (1-10)'},
        {k:'MEDIUM',l:'MEDIUM (11-20)'},
        {k:'HARDEXT',l:'HARD/EXT (21-30)'}
      ];
      tabsEl.innerHTML = '';
      dts.forEach(function(dt){
        var b = document.createElement('button');
        b.className = 'diff-tab' + (lvlFilter===dt.k?' active':'');
        b.textContent = dt.l;
        b.addEventListener('click', function(){ sfx.tap(); lvlFilter = dt.k; renderLevels(); });
        tabsEl.appendChild(b);
      });
    }
    LEVELS.forEach(function(L, idx){
      if(lvlFilter === 'EASY' && L.difficulty !== 'EASY') return;
      if(lvlFilter === 'MEDIUM' && L.difficulty !== 'MEDIUM') return;
      if(lvlFilter === 'HARDEXT' && (L.difficulty !== 'HARD' && L.difficulty !== 'EXTREME')) return;
      var done = state.completedLevels.indexOf(L.id) > -1, cur = idx === state.levelIndex;
      var bc = {EASY:'b-easy',MEDIUM:'b-med',HARD:'b-hard',EXTREME:'b-ext'}[L.difficulty]||'';
      var card = document.createElement('button');
      card.className = 'lvl-card' + (cur?' cur':'');
      card.innerHTML = '<div class="lvl-top"><span>Level ' + L.id + '</span>' + (done?'<span style="font-size:11px;color:#34d399">✔ Selesai</span>':'<span style="font-size:11px;color:rgba(255,255,255,.55)">'+L.size+'×'+L.size+'</span>') + '</div>' +
        '<div class="lvl-bot"><span class="b-tag ' + bc + '">' + L.difficulty + '</span><span style="color:#fcd34d">+' + L.reward + ' Koin</span></div>';
      card.addEventListener('click', function(){ sfx.tap(); $('levelsModal').classList.add('hidden'); $('menuModal').classList.add('hidden'); initLevel(idx); });
      list.appendChild(card);
    });
  }
  $('btnLevels').addEventListener('click', function(){ sfx.tap(); renderLevels(); $('levelsModal').classList.remove('hidden'); });
  $('btnDifficultyBadge').addEventListener('click', function(){ sfx.tap(); renderLevels(); $('levelsModal').classList.remove('hidden'); });
  $('btnCloseLevels').addEventListener('click', function(){ sfx.tap(); $('levelsModal').classList.add('hidden'); });
  $('btnLvlUp').addEventListener('click', function(){ sfx.tap(); var g=$('levelsList'); if(g) g.scrollTop = Math.max(0, g.scrollTop - 180); });
  $('btnLvlDown').addEventListener('click', function(){ sfx.tap(); var g=$('levelsList'); if(g) g.scrollTop = g.scrollTop + 180; });
  $('btnSettings').addEventListener('click', function(){ sfx.tap(); $('settingsModal').classList.remove('hidden'); });
  $('btnCloseSettings').addEventListener('click', function(){ sfx.tap(); $('settingsModal').classList.add('hidden'); });
  $('toggleSound').addEventListener('click', function(){
    sfx.enabled = !sfx.enabled;
    this.classList.toggle('off', !sfx.enabled);
    if(sfx.enabled) sfx.tap();
  });
  $('btnResetProgress').addEventListener('click', function(){
    try{ localStorage.removeItem('sambung_warna_save_v2'); }catch(e){}
    state.coins=430; state.completedLevels=[]; $('settingsModal').classList.add('hidden'); initLevel(0); showToast('Progres berhasil direset');
  });

  $('btnMenuPlay').addEventListener('click', function(){ sfx.tap(); $('menuModal').classList.add('hidden'); initLevel(state.levelIndex); });
  $('btnMenuLevels').addEventListener('click', function(){ sfx.tap(); $('menuModal').classList.add('hidden'); renderLevels(); $('levelsModal').classList.remove('hidden'); });

  loadProgress();
  updateHeader();
  updateTimerUI();
  resizeCanvas();
  if(startLvl >= 0 && startLvl < LEVELS.length){
    $('menuModal').classList.add('hidden');
    initLevel(startLvl);
  }
})();`;

function renderGameHtml(startLvlIdx) {
    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Sambung Warna - Teka-teki Neon</title>
<style>${GAME_CSS}</style>
</head>
<body>
<div class="app-shell">
  <header class="hdr">
    <button id="btnLevels" class="icon-btn" aria-label="Pilih Level">
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/></svg>
    </button>
    <button id="btnDifficultyBadge" class="pill-dark diff-badge">
      <span id="difficultyText" class="diff-txt d-easy">EASY</span>
      <span id="levelNumberText" class="lvl-txt">LEVEL 1 / 30</span>
    </button>
    <button id="btnSettings" class="icon-btn" aria-label="Pengaturan">
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
    </button>
  </header>

  <main>
    <div class="status-row">
      <div class="pill-dark coin-pill">
        <div class="coin-icon">$</div>
        <span id="coinCount" class="coin-num">430</span>
      </div>
      <button id="btnAutoComplete" class="pill-btn">
        <span>Auto-Complete</span>
        <span class="cost-tag">30</span>
      </button>
      <div class="grid-ind">
        <svg width="16" height="16" fill="#c084fc" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
        <span id="gridSizeLabel">5X5</span>
      </div>
    </div>

    <div class="timer-wrap">
      <div class="timer-top">
        <div class="timer-lbl">
          <svg width="15" height="15" fill="none" stroke="#22d3ee" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span>WAKTU TERSISA</span>
        </div>
        <div class="timer-right">
          <span id="bonusBadge" class="bonus-badge">+3s!</span>
          <span id="timerText" class="timer-num">30.0s</span>
        </div>
      </div>
      <div class="timer-track"><div id="timerBarFill" class="timer-fill" style="width:100%"></div></div>
    </div>

    <div id="boardContainer" class="board-frame">
      <canvas id="gameCanvas"></canvas>
    </div>

    <div class="prog-row">
      <span>Terhubung: <strong id="flowsStatus">0/0</strong></span>
      <span id="toastMessage" class="toast"></span>
      <span>Kotak: <strong id="pipePercent">0%</strong></span>
    </div>
  </main>

  <footer class="ftr">
    <button id="btnRestart" class="act-col">
      <div class="ctrl-circle">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/></svg>
      </div>
      <span class="act-lbl">RESTART</span>
    </button>
    <button id="btnHint" class="act-col">
      <div class="hint-circle">
        <svg width="28" height="28" fill="none" stroke="#fcd34d" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18"/></svg>
        <div class="hint-tag"><div class="coin-icon coin-sm">$</div><span>10</span></div>
      </div>
      <span class="act-lbl">HINT</span>
    </button>
    <button id="btnUndo" class="act-col">
      <div class="ctrl-circle">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"/></svg>
      </div>
      <span class="act-lbl">UNDO</span>
    </button>
  </footer>

<div id="menuModal" class="modal">
  <div class="modal-box">
    <div style="font-size:28px;margin-bottom:4px">🌈</div>
    <h2 class="m-title" style="color:#e879f9">SAMBUNG WARNA</h2>
    <p class="m-sub">Teka-Teki Neon · 30 Level Berjenjang</p>
    <div class="rules-box" style="margin-top:12px">
      <strong>📖 Panduan 1-Klik (Ramah WhatsApp):</strong><br>
      1. <strong>Tap 1 titik warna</strong> — warna tetap aktif (bercahaya).<br>
      2. <strong>Tap langsung titik pasangan warna sama</strong> untuk auto-sambung, atau tap kotak bertanda.<br>
      3. Salah sambung beda warna → <strong>getar &amp; bunyi peringatan</strong>.<br>
      • Bonus <strong>+3 detik</strong> tiap warna tersambung.<br>
      • <strong>1–10:</strong> EASY · <strong>11–20:</strong> MEDIUM · <strong>21–30:</strong> HARD/EXTREME.
    </div>
    <div class="btn-stack">
      <button id="btnMenuPlay" class="btn-prim">▶ MULAI BERMAIN</button>
      <button id="btnMenuLevels" class="btn-sec">📋 PILIH LEVEL (1 / 30)</button>
    </div>
  </div>
</div>

<div id="winModal" class="modal hidden">
  <div class="modal-box">
    <div class="modal-ico ico-win"><svg width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg></div>
    <h2 class="m-title">LEVEL SELESAI!</h2>
    <p id="winSubtext" class="m-sub">Semua warna tersambung sempurna 100%!</p>
    <div class="reward-box"><div class="coin-icon">$</div><span id="rewardText">+20 Koin</span></div>
    <div class="btn-stack">
      <button id="btnNextLevel" class="btn-prim">LEVEL BERIKUTNYA</button>
      <button id="btnReplayLevel" class="btn-sec">Mainkan Ulang Level Ini</button>
    </div>
  </div>
</div>

<div id="timeUpModal" class="modal hidden">
  <div class="modal-box modal-danger">
    <div class="modal-ico ico-time"><svg width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div>
    <h2 class="m-title">WAKTU HABIS!</h2>
    <p class="m-sub">Waktu 30 detik berakhir sebelum semua jalur tersambung.</p>
    <div class="btn-stack">
      <button id="btnExtendTime" class="btn-amber"><span>TAMBAH +15 DETIK</span><span style="background:rgba(0,0,0,.2);padding:2px 8px;border-radius:9999px;font-size:11px">$ 15</span></button>
      <button id="btnRetryTimeUp" class="btn-sec">COBA LAGI (RESTART)</button>
    </div>
  </div>
</div>

<div id="levelsModal" class="modal hidden">
  <div class="lvl-sheet">
    <div class="lvl-hdr">
      <div>
        <div style="font-size:16px;font-weight:900">PILIH LEVEL (1 - 30)</div>
        <div id="completedSummary" style="font-size:11px;color:#d8b4fe;font-weight:700">Selesai: 0 / 30 Level</div>
      </div>
      <button id="btnCloseLevels" class="icon-btn"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
    </div>
    <div id="diffTabs" class="diff-tabs"></div>
    <div id="levelsList" class="lvl-grid"></div>
    <div class="lvl-scroll-bar">
      <button id="btnLvlUp" class="lvl-sbtn">▲ Atas</button>
      <button id="btnLvlDown" class="lvl-sbtn">▼ Bawah</button>
    </div>
  </div>
</div>

<div id="settingsModal" class="modal hidden">
  <div class="modal-box">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div style="font-size:16px;font-weight:900">PENGATURAN</div>
      <button id="btnCloseSettings" class="icon-btn"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
    </div>
    <div class="set-row">
      <span>Efek Suara</span>
      <button id="toggleSound" class="toggle"><span class="knob"></span></button>
    </div>
    <div class="rules-box">
      <strong>Aturan &amp; Bonus Waktu:</strong><br>
      • Setiap level dimulai dengan <strong>30 detik</strong>.<br>
      • Setiap <strong>1 warna tersambung</strong> memberi bonus <strong>+3 detik</strong>.<br>
      • Isi 100% kotak papan tanpa tabrakan jalur!
    </div>
    <button id="btnResetProgress" class="btn-reset">Reset Semua Progres &amp; Koin</button>
  </div>
</div>
</div>

<script>
window.__START_LVL = ${startLvlIdx};
${GAME_JS}
</script>
</body>
</html>`;
}

function buildRichHtmlPayload(html, title) {
    const responseId = randomUUID();
    const data = Buffer.from(
        JSON.stringify({
            __typename: "GenAIUnifiedResponse",
            response_id: responseId,
            sections: [
                {
                    __typename: "GenAIUnifiedResponseSection",
                    view_model: {
                        __typename: "GenAISingleLayoutViewModel",
                        primitive: {
                            __typename: "GenAIaeacdsnwHtmlPrimitive",
                            payload: html,
                            trusted_sources: [],
                        },
                    },
                },
            ],
        }),
    ).toString("base64");

    return {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: {
                messageDisclaimerText: "",
                botResponseId: randomUUID(),
            },
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages: [
                        {
                            messageType: 2,
                            messageText: title || "🌈 SAMBUNG WARNA · Teka-Teki Neon 30 Level",
                        },
                    ],
                    unifiedResponse: { data },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedAiBotMessageInfo: { botJid: "0@bot" },
                        forwardOrigin: 4,
                    },
                },
            },
        },
    };
}

/* =========================================================
 * MAIN HANDLER
 * ========================================================= */
async function handler(m, { sock, config: botConfig, args }) {
    const botName = botConfig?.bot?.name || config.bot?.name || "MZKYZAK AI";
    try {
        await sock?.sendMessage?.(m.chat, { react: { text: "🌈", key: m.key } });
    } catch { }

    let startLvlIdx = -1;
    const lvlArg = parseInt(args?.[0] || "", 10);
    if (!isNaN(lvlArg) && lvlArg >= 1 && lvlArg <= 30) {
        startLvlIdx = lvlArg - 1;
    }

    const html = renderGameHtml(startLvlIdx);
    let sent = false;

    try {
        const rich = new AIRich(sock);
        rich.addSubmessage({
            messageType: 2,
            messageText:
                `🌈 SAMBUNG WARNA NEON (${botName})\n` +
                `👤 Player: ${m.pushName || "Player"}\n` +
                `🎯 30 Level Berjenjang · Timer 30s + Bonus +3s!`,
        });
        rich.addSection({
            __typename: "GenAIUnifiedResponseSection",
            view_model: {
                __typename: "GenAISingleLayoutViewModel",
                primitive: {
                    __typename: "GenAIaeacdsnwHtmlPrimitive",
                    payload: html,
                    trusted_sources: [],
                },
            },
        });
        await rich.send(m.chat, {
            forwarded: true,
            includesUnifiedResponse: true,
            includesSubmessages: true,
        });
        sent = true;
    } catch (errRich) {
        console.warn("[sambungwarna AIRich Fallback]", errRich?.message);
    }

    if (!sent) {
        const relay = sock?.relayMessage || sock?.sock?.relayMessage;
        if (relay) {
            try {
                const payload = buildRichHtmlPayload(html, `🌈 SAMBUNG WARNA NEON · ${botName}`);
                await relay.call(sock, m.chat, payload, {});
                sent = true;
            } catch (err) {
                console.error("[sambungwarna] relayMessage error:", err.message);
            }
        }
    }

    if (!sent) {
        await m.reply(
            `🌈 *SAMBUNG WARNA — TEKA-TEKI NEON*\n\n` +
            `• 30 Level Berjenjang (EASY, MEDIUM, HARD, EXTREME)\n` +
            `• Timer 30 detik + Bonus +3s tiap warna tersambung\n` +
            `• Fitur Hint, Undo, Restart, Auto-Complete & Menu Level\n\n` +
            `_Perangkat/WhatsApp Anda tidak mendukung tampilan AIRich WebView._`,
        );
    }
}

export { pluginConfig as config, handler };
export default { config: pluginConfig, handler };
