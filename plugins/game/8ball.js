import config from "../../config.js";
import { AIRich } from "../../src/lib/mzkyzak-builder.js";

const pluginConfig = {
    name: "8ball",
    alias: ["8pool", "pool", "biliar", "billiard", "eightball"],
    category: "game",
    description: "Game 8-Ball Pool Pro (Biliar Klasik) Mode 1-Klik ramah WhatsApp — VS AI Bot & 2 Pemain",
    usage: ".8ball",
    example: ".8ball",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
};

const POOL_CSS = `
*{box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;background:#080c14;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
button{font-family:inherit;cursor:pointer;border:0;background:none;color:inherit;padding:0}
svg{pointer-events:none}
.app{max-width:440px;width:100%;margin:0 auto;padding:10px 10px 12px;background:radial-gradient(circle at 50% 10%,#172033 0%,#0b0f17 65%,#06080d 100%);position:relative;border-radius:16px;overflow:hidden;min-height:540px}
.hdr{display:flex;align-items:center;justify-content:space-between;background:rgba(15,23,42,.88);border:1px solid rgba(148,163,184,.18);border-radius:14px;padding:7px 10px;margin-bottom:8px}
.brand{display:flex;align-items:center;gap:8px}
.logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#fbbf24,#d97706);color:#0f172a;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.b-title{font-size:13px;font-weight:900;line-height:1.1}.b-title span{color:#fbbf24}
.b-sub{font-size:10px;color:#94a3b8;font-weight:600;margin-top:2px}
.hdr-btns{display:flex;gap:5px}
.hbtn{padding:5px 8px;border-radius:9px;background:#1e293b;border:1px solid rgba(148,163,184,.25);color:#e2e8f0;font-size:10.5px;font-weight:700}
.hbtn:active{transform:scale(.95)}
.hbtn-amb{background:rgba(245,158,11,.18);border-color:rgba(245,158,11,.45);color:#fcd34d}
.players{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:7px}
.pcard{background:rgba(15,23,42,.88);border:2px solid #1e293b;border-radius:13px;padding:7px 8px;transition:all .15s}
.pcard.active{border-color:#fbbf24;box-shadow:0 0 14px rgba(251,191,36,.25);background:linear-gradient(180deg,rgba(30,41,59,.95),rgba(15,23,42,.98))}
.ptop{display:flex;align-items:center;gap:6px}
.pav{width:24px;height:24px;border-radius:9999px;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.pav1{background:rgba(56,189,248,.2);border:1px solid rgba(56,189,248,.5);color:#7dd3fc}
.pav2{background:rgba(244,63,94,.2);border:1px solid rgba(244,63,94,.5);color:#fda4af}
.pname{font-size:11px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.pbadge{font-size:9px;font-weight:800;padding:1px 5px;border-radius:5px;text-transform:uppercase;background:#1e293b;color:#94a3b8}
.bg-solid{background:rgba(245,158,11,.2);color:#fcd34d}.bg-stripe{background:rgba(56,189,248,.2);color:#7dd3fc}
.pballs{display:flex;gap:3px;flex-wrap:wrap;margin-top:5px;min-height:16px;align-items:center}
.mb{width:15px;height:15px;border-radius:9999px;border:1px solid rgba(255,255,255,.25);display:inline-flex;align-items:center;justify-content:center;font-size:8px;font-weight:900;color:#0f172a}
.mb span{background:rgba(255,255,255,.92);border-radius:9999px;width:9px;height:9px;display:flex;align-items:center;justify-content:center;line-height:1}
.status{display:flex;align-items:center;justify-content:center;gap:6px;padding:5px 10px;border-radius:10px;background:rgba(15,23,42,.92);border:1px solid #1e293b;font-size:11px;font-weight:700;color:#fcd34d;margin-bottom:8px;text-align:center}
.dot{width:7px;height:7px;border-radius:9999px;background:#fbbf24;flex-shrink:0}
.table-wrap{position:relative;width:100%;max-width:416px;margin:0 auto 9px;border-radius:14px;overflow:hidden;background:#2d160c;border:2px solid rgba(251,191,36,.35);box-shadow:0 12px 30px rgba(0,0,0,.75)}
#poolCanvas{display:block;width:100%;height:auto;aspect-ratio:1000/560;touch-action:none;cursor:crosshair}
.foul{position:absolute;top:8px;left:50%;transform:translateX(-50%);background:rgba(225,29,72,.95);color:#fff;padding:4px 12px;border-radius:9999px;font-size:10.5px;font-weight:800;white-space:nowrap;border:1px solid rgba(254,205,211,.45);z-index:10;pointer-events:none}
.foul.hidden{display:none}
.ctrl-box{background:rgba(15,23,42,.92);border:1px solid rgba(148,163,184,.2);border-radius:14px;padding:9px;display:flex;flex-direction:column;gap:8px}
.row-aim{display:flex;align-items:center;justify-content:space-between;gap:6px}
.nudge{padding:8px 12px;border-radius:10px;background:#1e293b;border:1px solid rgba(148,163,184,.25);color:#f8fafc;font-size:12px;font-weight:800;flex:1;text-align:center}
.nudge:active{transform:scale(.95);background:#334155}
.pwr-lbl{font-size:10.5px;font-weight:800;color:#94a3b8;text-align:center;min-width:64px}
.pwr-row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.pwr-btn{padding:8px 4px;border-radius:10px;background:#1e293b;border:1.5px solid rgba(148,163,184,.2);color:#cbd5e1;font-size:11.5px;font-weight:800;text-align:center}
.pwr-btn.active{background:rgba(245,158,11,.22);border-color:#fbbf24;color:#fde68a}
.btn-shoot{width:100%;padding:12px;border-radius:12px;background:linear-gradient(90deg,#10b981,#14b8a6);color:#022c22;font-size:14px;font-weight:900;letter-spacing:.8px;box-shadow:0 4px 16px rgba(16,185,129,.4)}
.btn-shoot:active{transform:scale(.97)}
.btn-shoot:disabled{opacity:.45}
.hint{text-align:center;font-size:10px;color:#94a3b8;margin-top:6px;line-height:1.4}
.modal{position:absolute;inset:0;z-index:40;background:rgba(6,8,13,.9);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:14px}
.modal.hidden{display:none}
.mbox{width:100%;max-width:340px;background:#0f172a;border:1.5px solid rgba(251,191,36,.4);border-radius:20px;padding:18px;box-shadow:0 0 36px rgba(0,0,0,.75)}
.mhdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.mtitle{font-size:16px;font-weight:900;margin:0}
.msub{font-size:11px;color:#94a3b8;margin:2px 0 0}
.mbtn-x{width:30px;height:30px;border-radius:9px;background:#1e293b;color:#cbd5e1;font-weight:800;font-size:12px}
.mode-card{background:#1e293b;border:1px solid rgba(148,163,184,.2);border-radius:14px;padding:11px;margin-bottom:10px}
.diff-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.dbtn{padding:9px 4px;border-radius:10px;font-size:11.5px;font-weight:800;text-align:center;border:1px solid transparent}
.db-e{background:rgba(16,185,129,.18);border-color:rgba(16,185,129,.45);color:#6ee7b7}
.db-m{background:rgba(245,158,11,.2);border-color:rgba(245,158,11,.5);color:#fde68a}
.db-h{background:rgba(244,63,94,.18);border-color:rgba(244,63,94,.45);color:#fda4af}
.pvp-btn{width:100%;padding:12px;border-radius:14px;background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.45);color:#e0f2fe;display:flex;justify-content:space-between;align-items:center;text-align:left}
.rules{margin:0;padding-left:16px;font-size:11.5px;color:#cbd5e1;line-height:1.55}
.rules li{margin-bottom:6px}
.btn-prim{width:100%;padding:11px;border-radius:12px;background:#fbbf24;color:#0f172a;font-size:12.5px;font-weight:900;margin-top:12px}
.btn-sec{width:100%;padding:9px;border-radius:11px;background:#1e293b;color:#cbd5e1;font-size:11.5px;font-weight:700;margin-top:7px}
`.trim();

const POOL_JS = String.raw`(function(){
  'use strict';
  var sfx = {
    ctx: null, muted: false,
    init: function(){
      if(!this.ctx){ var A=window.AudioContext||window.webkitAudioContext; if(A) this.ctx=new A(); }
      if(this.ctx && this.ctx.state==='suspended') this.ctx.resume();
    },
    tone: function(f1,f2,dur,vol,type){
      if(this.muted) return;
      try{
        this.init(); if(!this.ctx) return;
        var n=this.ctx.currentTime, o=this.ctx.createOscillator(), g=this.ctx.createGain();
        o.type=type||'sine'; o.frequency.setValueAtTime(f1,n);
        if(f2) o.frequency.exponentialRampToValueAtTime(f2,n+dur);
        g.gain.setValueAtTime(vol,n); g.gain.exponentialRampToValueAtTime(0.001,n+dur);
        o.connect(g); g.connect(this.ctx.destination); o.start(n); o.stop(n+dur+0.01);
      }catch(e){}
    },
    ball: function(i){ this.tone(1650+Math.random()*220,420,0.035,Math.min(0.6,Math.max(0.03,i*0.4)),'triangle'); },
    cue: function(p){ this.tone(320+p*220,95,0.06,0.2+p*0.35,'sine'); },
    wall: function(i){ this.tone(145,52,0.07,Math.min(0.4,Math.max(0.02,i*0.22)),'sine'); },
    pocket: function(){ this.tone(210,68,0.18,0.32,'sine'); }
  };

  var W=1000,H=560,RAIL=46,PL=RAIL,PR=W-RAIL,PT=RAIL,PB=H-RAIL,PW=PR-PL,PH=PB-PT;
  var BR=13.8,PRC=25.5,PRS=23.5,FRIC=0.9885,STOP=0.07,REST=0.94,WB=0.80,MAXS=24.5;
  var POCKETS=[
    {x:PL+4,y:PT+4,r:PRC},{x:W/2,y:PT-3,r:PRS},{x:PR-4,y:PT+4,r:PRC},
    {x:PL+4,y:PB-4,r:PRC},{x:W/2,y:PB+3,r:PRS},{x:PR-4,y:PB-4,r:PRC}
  ];
  var BCOL={0:'#f8fafc',1:'#eab308',2:'#2563eb',3:'#dc2626',4:'#7c3aed',5:'#ea580c',6:'#16a34a',7:'#881337',8:'#111827',9:'#eab308',10:'#2563eb',11:'#dc2626',12:'#7c3aed',13:'#ea580c',14:'#16a34a',15:'#881337'};

  var game = {
    mode:'ai', aiDiff:'medium', turn:1, groups:{1:null,2:null}, isBreak:true,
    phase:'aiming', balls:[], potted:[], firstHit:null, cueIn:false,
    aimAngle:0, power:0.75, aiTimer:null
  };

  function $(id){ return document.getElementById(id); }
  function bType(n){ return n===0?'cue':(n===8?'eight':(n<=7?'solid':'stripe')); }

  function rack(){
    var arr=[{num:0,x:PL+PW*0.25,y:H/2,vx:0,vy:0,pocketed:false,pa:0,tp:null}];
    var order=[[1],[9,2],[3,8,10],[11,4,14,5],[6,15,13,12,7]];
    var ax=PL+PW*0.72, ay=H/2, rs=BR*Math.sqrt(3)+0.4, cs=BR*2+0.4;
    for(var r=0;r<order.length;r++){
      var x=ax+r*rs, sy=ay-((order[r].length-1)*cs)/2;
      for(var c=0;c<order[r].length;c++){
        arr.push({num:order[r][c],x:x,y:sy+c*cs,vx:0,vy:0,pocketed:false,pa:0,tp:null});
      }
    }
    return arr;
  }

  function startMatch(mode, diff){
    if(game.aiTimer){ clearTimeout(game.aiTimer); game.aiTimer=null; }
    game.mode=mode||game.mode; game.aiDiff=diff||game.aiDiff;
    game.turn=1; game.groups={1:null,2:null}; game.isBreak=true; game.phase='aiming';
    game.balls=rack(); game.potted=[]; game.firstHit=null; game.cueIn=false; game.aimAngle=0;
    $('modeModal').classList.add('hidden');
    $('gameOverModal').classList.add('hidden');
    $('foulBanner').classList.add('hidden');
    var dn={easy:'Mudah',medium:'Sedang',hard:'Sulit'};
    $('modeSubtitle').textContent = game.mode==='ai' ? ('VS AI Bot · '+dn[game.aiDiff]) : '2 Pemain · Pass & Play';
    $('p2Name').textContent = game.mode==='ai' ? ('AI ('+dn[game.aiDiff]+')') : 'Pemain 2';
    updatePowerBtns(); updateHUD();
  }

  function remTargets(p){
    var g=game.groups[p];
    if(!g) return game.balls.filter(function(b){return !b.pocketed&&b.num!==0&&b.num!==8;});
    var gb=game.balls.filter(function(b){return !b.pocketed&&bType(b.num)===g;});
    if(gb.length) return gb;
    var e=game.balls.filter(function(b){return b.num===8&&!b.pocketed;});
    return e;
  }

  function renderBallsHud(pn, grp){
    var el=$(pn===1?'p1BallsList':'p2BallsList'); el.innerHTML='';
    if(!grp){ el.innerHTML='<span style="font-size:9px;color:#64748b;font-style:italic">Terbuka</span>'; return; }
    var nums=grp==='solid'?[1,2,3,4,5,6,7]:[9,10,11,12,13,14,15];
    var rem=nums.filter(function(n){ var f=game.balls.filter(function(b){return b.num===n;})[0]; return f&&!f.pocketed; });
    var disp=rem.length?rem:[8];
    disp.forEach(function(n){
      var s=document.createElement('span'); s.className='mb';
      s.style.background = n>=9 ? ('linear-gradient(180deg,#fff 20%,'+BCOL[n]+' 20%,'+BCOL[n]+' 80%,#fff 80%)') : BCOL[n];
      s.innerHTML='<span>'+n+'</span>';
      el.appendChild(s);
    });
  }

  function updateHUD(){
    $('p1Card').classList.toggle('active', game.turn===1&&game.phase!=='gameover');
    $('p2Card').classList.toggle('active', game.turn===2&&game.phase!=='gameover');
    var gl={'null':'Terbuka',solid:'Polos 1-7',stripe:'Belang 9-15'};
    var g1=game.groups[1], g2=game.groups[2];
    $('p1GroupBadge').textContent=gl[String(g1)]; $('p2GroupBadge').textContent=gl[String(g2)];
    $('p1GroupBadge').className='pbadge '+(g1==='solid'?'bg-solid':(g1==='stripe'?'bg-stripe':''));
    $('p2GroupBadge').className='pbadge '+(g2==='solid'?'bg-solid':(g2==='stripe'?'bg-stripe':''));
    renderBallsHud(1,g1); renderBallsHud(2,g2);

    var who=game.turn===1?'Pemain 1':(game.mode==='ai'?'AI Bot':'Pemain 2');
    var msg='';
    if(game.phase==='ball_in_hand') msg=who+': Tap meja untuk taruh Bola Putih';
    else if(game.phase==='ai_thinking') msg='AI Bot sedang membidik...';
    else if(game.phase==='shooting') msg=who+' menembak...';
    else {
      var mg=game.groups[game.turn];
      if(!mg) msg='Giliran '+who+' — Meja Terbuka';
      else {
        var rt=remTargets(game.turn);
        msg=(rt.length===1&&rt[0].num===8)?('Giliran '+who+' — Target BOLA 8!'):('Giliran '+who+' — '+gl[mg]);
      }
    }
    $('statusText').textContent=msg;
    var sb=$('btnShoot');
    if(sb) sb.disabled = !(game.phase==='aiming' && (game.mode==='pvp' || game.turn===1));
  }

  function updatePowerBtns(){
    var pct=Math.round(game.power*100);
    $('pwrLabel').textContent='POWER: '+pct+'%';
    var bs=document.querySelectorAll('.pwr-btn');
    for(var i=0;i<bs.length;i++){
      bs[i].classList.toggle('active', parseInt(bs[i].getAttribute('data-p'),10)===pct);
    }
  }

  function validPlace(x,y){
    if(x<PL+BR||x>PR-BR||y<PT+BR||y>PB-BR) return false;
    for(var i=1;i<game.balls.length;i++){
      var b=game.balls[i]; if(b.pocketed) continue;
      if(Math.hypot(x-b.x,y-b.y)<BR*2.1) return false;
    }
    return true;
  }
  function respawnCue(){
    var c=game.balls[0]; c.pocketed=false; c.pa=0; c.vx=0; c.vy=0;
    var tx=PL+PW*0.25, ty=H/2;
    for(var off=0;off<180;off+=15){
      var cs=[[tx,ty+off],[tx,ty-off],[tx-off,ty],[tx+off,ty]];
      for(var i=0;i<cs.length;i++){ if(validPlace(cs[i][0],cs[i][1])){ c.x=cs[i][0]; c.y=cs[i][1]; return; } }
    }
    c.x=tx; c.y=ty;
  }
  function autoAim(){
    var c=game.balls[0]; if(!c||c.pocketed) return;
    var ts=remTargets(game.turn); if(!ts.length) return;
    var best=ts[0], bd=1e9;
    for(var i=0;i<ts.length;i++){ var d=Math.hypot(ts[i].x-c.x,ts[i].y-c.y); if(d<bd){bd=d;best=ts[i];} }
    game.aimAngle=Math.atan2(best.y-c.y, best.x-c.x);
  }
  function showFoul(txt){
    var b=$('foulBanner'); b.textContent=txt; b.classList.remove('hidden');
    setTimeout(function(){ b.classList.add('hidden'); }, 3200);
  }
  function declareWin(wn, reason){
    game.phase='gameover'; updateHUD();
    $('winnerTitle').textContent=(wn===1?'PEMAIN 1':(game.mode==='ai'?'AI BOT':'PEMAIN 2'))+' MENANG!';
    $('winnerReason').textContent=reason;
    $('gameOverModal').classList.remove('hidden');
  }

  function pocketBall(b,p){
    if(b.pocketed) return;
    b.pocketed=true; b.vx=0; b.vy=0; b.pa=0.05; b.tp=p; sfx.pocket();
    if(b.num===0) game.cueIn=true; else game.potted.push(b.num);
  }

  function evaluateTurn(){
    var cp=game.turn, op=cp===1?2:1;
    var cn=cp===1?'Pemain 1':(game.mode==='ai'?'AI Bot':'Pemain 2');
    var on=op===1?'Pemain 1':(game.mode==='ai'?'AI Bot':'Pemain 2');
    var eightIn=game.potted.indexOf(8)>-1, mg=game.groups[cp];
    var foul=false, freason='';
    if(game.cueIn){ foul=true; freason='Bola putih masuk lubang!'; }
    else if(game.firstHit===null){ foul=true; freason='Tidak mengenai bola!'; }
    else if(!game.isBreak && mg!==null){
      var ht=bType(game.firstHit), tl=remTargets(cp), on8=(tl.length===1&&tl[0].num===8);
      if(on8 && game.firstHit!==8){ foul=true; freason='Harus kena Bola 8!'; }
      else if(!on8 && ht!==mg){ foul=true; freason='Kena bola lawan duluan!'; }
    }
    if(eightIn){
      var remBefore=mg?game.balls.filter(function(b){return !b.pocketed&&bType(b.num)===mg;}).length:7;
      if(game.isBreak){
        var eb=game.balls.filter(function(b){return b.num===8;})[0];
        eb.pocketed=false; eb.pa=0; eb.x=PL+PW*0.72; eb.y=H/2;
      } else if(foul||mg===null||remBefore>0){
        declareWin(op, cn+' memasukkan Bola 8 secara tidak sah!'); return;
      } else {
        declareWin(cp, cn+' memasukkan Bola 8 secara sah!'); return;
      }
    }
    var ownIn=false;
    if(!foul && game.potted.length){
      var ne=game.potted.filter(function(n){return n!==8;});
      if(mg===null && !game.isBreak && ne.length){
        var ft=bType(ne[0]);
        game.groups[cp]=ft; game.groups[op]=ft==='solid'?'stripe':'solid'; ownIn=true;
      } else if(mg!==null){
        ownIn=ne.some(function(n){return bType(n)===mg;});
      } else if(game.isBreak && ne.length){ ownIn=true; }
    }
    game.isBreak=false;
    if(foul){
      respawnCue(); game.turn=op; game.phase='ball_in_hand';
      showFoul('FOUL! '+freason+' ('+on+' Ball in Hand)');
      updateHUD();
      if(game.mode==='ai' && game.turn===2) aiTurn();
      return;
    }
    if(!ownIn) game.turn=op;
    game.phase='aiming'; autoAim(); updateHUD();
    if(game.mode==='ai' && game.turn===2 && game.phase!=='gameover') aiTurn();
  }

  function stepPhysics(){
    if(game.phase!=='shooting') return;
    var SUB=8, moving=false;
    for(var s=0;s<SUB;s++){
      for(var i=0;i<game.balls.length;i++){
        var b=game.balls[i]; if(b.pocketed) continue;
        b.x+=b.vx/SUB; b.y+=b.vy/SUB;
        var near=false;
        for(var pi=0;pi<POCKETS.length;pi++){
          var p=POCKETS[pi], d=Math.hypot(b.x-p.x,b.y-p.y);
          if(d<p.r*1.15) near=true;
          if(d<p.r-BR*0.25){ pocketBall(b,p); break; }
        }
        if(b.pocketed) continue;
        if(!near){
          var hw=false;
          if(b.x-BR<PL){b.x=PL+BR;b.vx=Math.abs(b.vx)*WB;hw=true;}
          else if(b.x+BR>PR){b.x=PR-BR;b.vx=-Math.abs(b.vx)*WB;hw=true;}
          if(b.y-BR<PT){b.y=PT+BR;b.vy=Math.abs(b.vy)*WB;hw=true;}
          else if(b.y+BR>PB){b.y=PB-BR;b.vy=-Math.abs(b.vy)*WB;hw=true;}
          if(hw&&s===0) sfx.wall(Math.hypot(b.vx,b.vy)/MAXS);
        }
      }
      for(var a=0;a<game.balls.length;a++){
        var b1=game.balls[a]; if(b1.pocketed) continue;
        for(var c=a+1;c<game.balls.length;c++){
          var b2=game.balls[c]; if(b2.pocketed) continue;
          var dx=b2.x-b1.x, dy=b2.y-b1.y, dist=Math.hypot(dx,dy), md=BR*2;
          if(dist>0 && dist<md){
            if(game.firstHit===null){ if(b1.num===0) game.firstHit=b2.num; else if(b2.num===0) game.firstHit=b1.num; }
            var ov=(md-dist)*0.5, nx=dx/dist, ny=dy/dist;
            b1.x-=nx*ov; b1.y-=ny*ov; b2.x+=nx*ov; b2.y+=ny*ov;
            var rvx=b2.vx-b1.vx, rvy=b2.vy-b1.vy, vn=rvx*nx+rvy*ny;
            if(vn<0){
              var imp=-(1+REST)*vn*0.5;
              b1.vx-=imp*nx; b1.vy-=imp*ny; b2.vx+=imp*nx; b2.vy+=imp*ny;
              if(Math.abs(vn)>0.35) sfx.ball(Math.abs(vn)/MAXS);
            }
          }
        }
      }
    }
    for(var k=0;k<game.balls.length;k++){
      var bk=game.balls[k];
      if(bk.pocketed){
        if(bk.pa<1){ bk.pa=Math.min(1,bk.pa+0.14); if(bk.tp){bk.x+=(bk.tp.x-bk.x)*0.25;bk.y+=(bk.tp.y-bk.y)*0.25;} moving=true; }
        continue;
      }
      bk.vx*=FRIC; bk.vy*=FRIC;
      if(Math.hypot(bk.vx,bk.vy)<STOP){ bk.vx=0; bk.vy=0; } else moving=true;
    }
    if(!moving) evaluateTurn();
  }

  function shoot(angle, pwr){
    var c=game.balls[0], spd=pwr*MAXS;
    c.vx=Math.cos(angle)*spd; c.vy=Math.sin(angle)*spd;
    game.potted=[]; game.firstHit=null; game.cueIn=false; game.phase='shooting';
    sfx.cue(pwr); updateHUD();
  }

  function blocked(x1,y1,x2,y2,ign){
    var dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy); if(len<1) return false;
    var ux=dx/len,uy=dy/len;
    for(var i=0;i<game.balls.length;i++){
      var b=game.balls[i]; if(b.pocketed||ign.indexOf(b.num)>-1) continue;
      var px=b.x-x1,py=b.y-y1,pr=px*ux+py*uy;
      if(pr>0&&pr<len && Math.abs(px*uy-py*ux)<BR*2.05) return true;
    }
    return false;
  }

  function aiTurn(){
    if(game.phase==='gameover') return;
    var wasHand=(game.phase==='ball_in_hand'); game.phase='ai_thinking'; updateHUD();
    game.aiTimer=setTimeout(function(){
      if(game.phase!=='ai_thinking') return;
      var cue=game.balls[0], ts=remTargets(2), best=null, bs=-1e9;
      for(var i=0;i<ts.length;i++){
        var t=ts[i];
        for(var j=0;j<POCKETS.length;j++){
          var p=POCKETS[j], tx=p.x-t.x, ty=p.y-t.y, dp=Math.hypot(tx,ty); if(dp<1) continue;
          var dx=tx/dp, dy=ty/dp, gx=t.x-dx*BR*2, gy=t.y-dy*BR*2;
          if(wasHand){ var ix=gx-dx*95,iy=gy-dy*95; if(validPlace(ix,iy)){cue.x=ix;cue.y=iy;} }
          var sa=Math.atan2(gy-cue.y,gx-cue.x), cd=Math.hypot(gx-cue.x,gy-cue.y);
          var al=Math.cos(sa)*dx+Math.sin(sa)*dy; if(al<=0.15) continue;
          var sc=al*120-(dp+cd)*0.08;
          if(blocked(cue.x,cue.y,gx,gy,[0,t.num])) sc-=180;
          if(blocked(t.x,t.y,p.x,p.y,[0,t.num])) sc-=150;
          if(sc>bs){ bs=sc; best={a:sa,p:Math.min(0.88,Math.max(0.38,(cd+dp)/950))}; }
        }
      }
      if(!best && ts.length) best={a:Math.atan2(ts[0].y-cue.y,ts[0].x-cue.x),p:0.65};
      var sp={easy:0.14,medium:0.055,hard:0.012}[game.aiDiff]||0.055;
      var fa=game.isBreak?(Math.random()-0.5)*0.04:(best?best.a+(Math.random()-0.5)*sp:0);
      var fp=game.isBreak?0.96:(best?best.p:0.6);
      game.aimAngle=fa;
      setTimeout(function(){ if(game.phase==='ai_thinking') shoot(fa,fp); }, 350);
    }, 800);
  }

  function aimPreview(){
    var c=game.balls[0], dx=Math.cos(game.aimAngle), dy=Math.sin(game.aimAngle), mt=1e9, hit=null;
    if(dx>0) mt=Math.min(mt,(PR-BR-c.x)/dx); else if(dx<0) mt=Math.min(mt,(PL+BR-c.x)/dx);
    if(dy>0) mt=Math.min(mt,(PB-BR-c.y)/dy); else if(dy<0) mt=Math.min(mt,(PT+BR-c.y)/dy);
    for(var i=1;i<game.balls.length;i++){
      var b=game.balls[i]; if(b.pocketed) continue;
      var ox=c.x-b.x, oy=c.y-b.y, rs=BR*2, hb=ox*dx+oy*dy, cc=ox*ox+oy*oy-rs*rs, disc=hb*hb-cc;
      if(disc>=0){ var t=-hb-Math.sqrt(disc); if(t>=0&&t<mt){mt=t;hit=b;} }
    }
    var gx=c.x+dx*mt, gy=c.y+dy*mt, td=null;
    if(hit){ var nx=hit.x-gx, ny=hit.y-gy, nl=Math.hypot(nx,ny)||1; td={x:nx/nl,y:ny/nl}; }
    return {gx:gx,gy:gy,hit:hit,td:td};
  }

  var cv=$('poolCanvas'), ctx=cv.getContext('2d');
  cv.width=W; cv.height=H;

  function draw(){
    ctx.clearRect(0,0,W,H);
    var wg=ctx.createLinearGradient(0,0,W,H);
    wg.addColorStop(0,'#4a2210'); wg.addColorStop(0.5,'#341609'); wg.addColorStop(1,'#260f05');
    ctx.fillStyle=wg; ctx.fillRect(0,0,W,H);
    var fg=ctx.createRadialGradient(W/2,H/2,40,W/2,H/2,W*0.62);
    fg.addColorStop(0,'#15803d'); fg.addColorStop(0.65,'#116330'); fg.addColorStop(1,'#0b4621');
    ctx.fillStyle=fg; ctx.fillRect(PL-6,PT-6,PW+12,PH+12);
    ctx.strokeStyle='rgba(255,255,255,0.14)'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(PL+PW*0.25,PT); ctx.lineTo(PL+PW*0.25,PB); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(PL+PW*0.72,H/2,3.5,0,Math.PI*2); ctx.fill();
    for(var p=0;p<POCKETS.length;p++){
      var pk=POCKETS[p];
      ctx.beginPath(); ctx.arc(pk.x,pk.y,pk.r+5,0,Math.PI*2); ctx.fillStyle='#b45309'; ctx.fill();
      ctx.beginPath(); ctx.arc(pk.x,pk.y,pk.r,0,Math.PI*2); ctx.fillStyle='#05070a'; ctx.fill();
    }
    if((game.phase==='aiming'||game.phase==='ai_thinking') && !game.balls[0].pocketed){
      var c=game.balls[0], pv=aimPreview();
      ctx.save(); ctx.beginPath(); ctx.moveTo(c.x,c.y); ctx.lineTo(pv.gx,pv.gy);
      ctx.strokeStyle='rgba(255,255,255,0.6)'; ctx.lineWidth=2; ctx.setLineDash([7,6]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(pv.gx,pv.gy,BR,0,Math.PI*2); ctx.strokeStyle=pv.hit?'#fbbf24':'rgba(255,255,255,0.5)'; ctx.lineWidth=2; ctx.stroke();
      if(pv.hit&&pv.td){
        var mg=game.groups[game.turn], bt=bType(pv.hit.num);
        var ok=!mg||bt===mg||(pv.hit.num===8&&remTargets(game.turn).some(function(x){return x.num===8;}));
        ctx.beginPath(); ctx.moveTo(pv.hit.x,pv.hit.y); ctx.lineTo(pv.hit.x+pv.td.x*80,pv.hit.y+pv.td.y*80);
        ctx.strokeStyle=ok?'#34d399':'#fb7185'; ctx.lineWidth=2.6; ctx.stroke();
      }
      ctx.restore();
    }
    for(var i=0;i<game.balls.length;i++){
      var b=game.balls[i]; if(b.pocketed&&b.pa>=1) continue;
      var sc=b.pocketed?Math.max(0.1,1-b.pa*0.7):1, r=BR*sc;
      ctx.save(); ctx.translate(b.x,b.y);
      ctx.beginPath(); ctx.arc(2.5,3,r,0,Math.PI*2); ctx.fillStyle='rgba(0,0,0,0.38)'; ctx.fill();
      ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fillStyle=b.num>=9?'#f8fafc':BCOL[b.num]; ctx.fill();
      if(b.num>=9){ ctx.save(); ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.clip(); ctx.fillStyle=BCOL[b.num]; ctx.fillRect(-r,-r*0.56,r*2,r*1.12); ctx.restore(); }
      if(b.num>0){
        ctx.beginPath(); ctx.arc(0,0,r*0.48,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
        ctx.fillStyle='#0f172a'; ctx.font='800 '+Math.max(7,Math.round(r*0.66))+'px sans-serif';
        ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(String(b.num),0,0.6);
      }
      var gl=ctx.createRadialGradient(-r*0.35,-r*0.35,r*0.08,0,0,r);
      gl.addColorStop(0,'rgba(255,255,255,0.52)'); gl.addColorStop(0.5,'rgba(255,255,255,0.04)'); gl.addColorStop(1,'rgba(0,0,0,0.3)');
      ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fillStyle=gl; ctx.fill();
      ctx.restore();
    }
    if(game.phase==='ball_in_hand'){
      var cb=game.balls[0];
      ctx.save(); ctx.beginPath(); ctx.arc(cb.x,cb.y,BR+7,0,Math.PI*2);
      ctx.strokeStyle='#38bdf8'; ctx.lineWidth=2.5; ctx.setLineDash([5,4]); ctx.stroke(); ctx.restore();
    }
    if((game.phase==='aiming'||game.phase==='ai_thinking') && !game.balls[0].pocketed){
      var cu=game.balls[0], off=BR+10+game.power*55;
      ctx.save(); ctx.translate(cu.x,cu.y); ctx.rotate(game.aimAngle+Math.PI);
      var sg=ctx.createLinearGradient(off,0,off+280,0);
      sg.addColorStop(0,'#fef3c7'); sg.addColorStop(0.45,'#d97706'); sg.addColorStop(0.46,'#1e293b'); sg.addColorStop(1,'#0f172a');
      ctx.beginPath(); ctx.moveTo(off,0); ctx.lineTo(off+280,0); ctx.strokeStyle=sg; ctx.lineWidth=6.5; ctx.lineCap='round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(off,0); ctx.lineTo(off+6,0); ctx.strokeStyle='#38bdf8'; ctx.lineWidth=5.5; ctx.stroke();
      ctx.restore();
    }
  }

  // 1-CLICK AIM / BALL IN HAND (NO DRAG REQUIRED!)
  function handleTap(clientX, clientY){
    if(game.phase!=='aiming'&&game.phase!=='ball_in_hand') return;
    if(game.mode==='ai'&&game.turn===2) return;
    sfx.init();
    var rect=cv.getBoundingClientRect();
    var x=((clientX-rect.left)/rect.width)*W, y=((clientY-rect.top)/rect.height)*H;
    var cue=game.balls[0];
    if(game.phase==='ball_in_hand'){
      if(validPlace(x,y)){ cue.x=x; cue.y=y; game.phase='aiming'; autoAim(); updateHUD(); }
      return;
    }
    game.aimAngle=Math.atan2(y-cue.y, x-cue.x);
  }
  var lastT=0;
  cv.addEventListener('touchstart', function(e){ lastT=Date.now(); if(e.cancelable)e.preventDefault(); var t=e.touches[0]; handleTap(t.clientX,t.clientY); }, {passive:false});
  cv.addEventListener('mousedown', function(e){ if(Date.now()-lastT<450) return; handleTap(e.clientX,e.clientY); });

  $('btnAimL').addEventListener('click', function(){ if(game.phase==='aiming') game.aimAngle-=0.035; });
  $('btnAimR').addEventListener('click', function(){ if(game.phase==='aiming') game.aimAngle+=0.035; });
  $('btnAimLL').addEventListener('click', function(){ if(game.phase==='aiming') game.aimAngle-=0.14; });
  $('btnAimRR').addEventListener('click', function(){ if(game.phase==='aiming') game.aimAngle+=0.14; });
  $('btnShoot').addEventListener('click', function(){
    if(game.phase==='aiming' && (game.mode==='pvp'||game.turn===1)) shoot(game.aimAngle, game.power);
  });

  var pbtns=document.querySelectorAll('.pwr-btn');
  for(var pi=0;pi<pbtns.length;pi++){
    pbtns[pi].addEventListener('click', function(){
      game.power = parseInt(this.getAttribute('data-p'),10)/100;
      updatePowerBtns();
    });
  }

  $('btnOpenMode').addEventListener('click', function(){ $('modeModal').classList.remove('hidden'); });
  $('btnCloseMode').addEventListener('click', function(){ $('modeModal').classList.add('hidden'); });
  $('btnRules').addEventListener('click', function(){ $('rulesModal').classList.remove('hidden'); });
  $('btnCloseRules').addEventListener('click', function(){ $('rulesModal').classList.add('hidden'); });
  $('btnGotItRules').addEventListener('click', function(){ $('rulesModal').classList.add('hidden'); });
  $('btnRestartTop').addEventListener('click', function(){ startMatch(game.mode, game.aiDiff); });
  $('btnPlayAgain').addEventListener('click', function(){ startMatch(game.mode, game.aiDiff); });
  $('btnChangeModeEnd').addEventListener('click', function(){ $('gameOverModal').classList.add('hidden'); $('modeModal').classList.remove('hidden'); });
  $('btnMute').addEventListener('click', function(){ sfx.muted=!sfx.muted; this.textContent=sfx.muted?'🔇':'🔊'; });

  var mbtns=document.querySelectorAll('[data-mode]');
  for(var mi=0;mi<mbtns.length;mi++){
    mbtns[mi].addEventListener('click', function(){
      startMatch(this.getAttribute('data-mode'), this.getAttribute('data-diff'));
    });
  }

  function loop(){ stepPhysics(); draw(); requestAnimationFrame(loop); }
  startMatch('ai', 'medium');
  requestAnimationFrame(loop);
})();`;

const POOL_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>8-Ball Pool Pro</title>
<style>${POOL_CSS}</style>
</head>
<body>
<div class="app">
  <div class="hdr">
    <div class="brand">
      <div class="logo">8</div>
      <div>
        <div class="b-title">8-BALL POOL <span>PRO</span></div>
        <div id="modeSubtitle" class="b-sub">VS AI Bot · Sedang</div>
      </div>
    </div>
    <div class="hdr-btns">
      <button id="btnOpenMode" class="hbtn">Mode</button>
      <button id="btnRules" class="hbtn">Aturan</button>
      <button id="btnMute" class="hbtn">🔊</button>
      <button id="btnRestartTop" class="hbtn hbtn-amb">↻</button>
    </div>
  </div>

  <div class="players">
    <div id="p1Card" class="pcard active">
      <div class="ptop"><div class="pav pav1">P1</div><div class="pname">Pemain 1</div><span id="p1GroupBadge" class="pbadge">Terbuka</span></div>
      <div id="p1BallsList" class="pballs"></div>
    </div>
    <div id="p2Card" class="pcard">
      <div class="ptop"><div class="pav pav2">P2</div><div id="p2Name" class="pname">AI (Sedang)</div><span id="p2GroupBadge" class="pbadge">Terbuka</span></div>
      <div id="p2BallsList" class="pballs"></div>
    </div>
  </div>

  <div class="status"><span class="dot"></span><span id="statusText">Giliran Pemain 1 — Meja Terbuka</span></div>

  <div class="table-wrap">
    <canvas id="poolCanvas" width="1000" height="560"></canvas>
    <div id="foulBanner" class="foul hidden">FOUL!</div>
  </div>

  <div class="ctrl-box">
    <div class="row-aim">
      <button id="btnAimLL" class="nudge">◄◄</button>
      <button id="btnAimL" class="nudge">◄</button>
      <div id="pwrLabel" class="pwr-lbl">POWER: 75%</div>
      <button id="btnAimR" class="nudge">►</button>
      <button id="btnAimRR" class="nudge">►►</button>
    </div>
    <div class="pwr-row">
      <button class="pwr-btn" data-p="25">25%</button>
      <button class="pwr-btn" data-p="50">50%</button>
      <button class="pwr-btn active" data-p="75">75%</button>
      <button class="pwr-btn" data-p="100">100%</button>
    </div>
    <button id="btnShoot" class="btn-shoot">🎱 TEMBAK!</button>
  </div>
  <div class="hint">1-Klik Meja untuk bidik · Pilih Power · Klik TEMBAK!</div>

  <div id="modeModal" class="modal hidden">
    <div class="mbox">
      <div class="mhdr">
        <div><h2 class="mtitle">PILIH MODE GAME</h2><p class="msub">VS AI Bot atau 2 Pemain 1 HP</p></div>
        <button id="btnCloseMode" class="mbtn-x">✕</button>
      </div>
      <div class="mode-card">
        <div style="font-size:12.5px;font-weight:800">🤖 Lawan Komputer (VS AI Bot)</div>
        <div class="diff-row">
          <button class="dbtn db-e" data-mode="ai" data-diff="easy">Mudah</button>
          <button class="dbtn db-m" data-mode="ai" data-diff="medium">Sedang</button>
          <button class="dbtn db-h" data-mode="ai" data-diff="hard">Sulit</button>
        </div>
      </div>
      <button class="pvp-btn" data-mode="pvp" data-diff="none">
        <div><div style="font-size:12.5px;font-weight:800">👥 2 Pemain (Pass &amp; Play)</div><div style="font-size:10px;color:#94a3b8">Main bergantian di 1 perangkat</div></div>
        <span style="font-size:12px;font-weight:900;color:#7dd3fc">Main →</span>
      </button>
    </div>
  </div>

  <div id="rulesModal" class="modal hidden">
    <div class="mbox">
      <div class="mhdr"><h2 class="mtitle">ATURAN 8-BALL POOL</h2><button id="btnCloseRules" class="mbtn-x">✕</button></div>
      <ul class="rules">
        <li><b>Meja Terbuka:</b> Pemain pertama yang memasukkan bola sah menentukan kelompok: Polos (1–7) atau Belang (9–15).</li>
        <li><b>Lanjut Menembak:</b> Bola kelompok sendiri masuk tanpa foul = giliran lanjut.</li>
        <li><b>Foul &amp; Ball in Hand:</b> Bola putih masuk / kena bola lawan duluan = lawan bebas tap meja untuk taruh bola putih.</li>
        <li><b>Menang:</b> Setelah 7 bola kelompok habis, masukkan <b>Bola 8</b> secara sah!</li>
      </ul>
      <button id="btnGotItRules" class="btn-prim">MENGERTI</button>
    </div>
  </div>

  <div id="gameOverModal" class="modal hidden">
    <div class="mbox" style="text-align:center">
      <div style="font-size:34px;margin-bottom:4px">🏆</div>
      <h2 id="winnerTitle" class="mtitle">PEMAIN 1 MENANG!</h2>
      <p id="winnerReason" class="msub" style="margin-top:6px">Berhasil memasukkan Bola 8 secara sah!</p>
      <button id="btnPlayAgain" class="btn-prim">MAIN LAGI</button>
      <button id="btnChangeModeEnd" class="btn-sec">Ganti Mode / Kesulitan</button>
    </div>
  </div>
</div>
<script>${POOL_JS}</script>
</body>
</html>`;

async function handler(m, { sock, config: botConfig }) {
    const botName = botConfig?.bot?.name || config.bot?.name || "MZKYZAK AI";
    try {
        await sock?.sendMessage?.(m.chat, { react: { text: "🎱", key: m.key } });
    } catch { }

    let sent = false;
    try {
        const rich = new AIRich(sock);
        rich.addSubmessage({
            messageType: 2,
            messageText:
                `🎱 8-BALL POOL PRO (${botName})\n` +
                `👤 Player: ${m.pushName || "Player"}\n` +
                `🎯 Mode 1-Klik · VS AI Bot & 2 Pemain!`,
        });
        rich.addSection({
            __typename: "GenAIUnifiedResponseSection",
            view_model: {
                __typename: "GenAISingleLayoutViewModel",
                primitive: {
                    __typename: "GenAIaeacdsnwHtmlPrimitive",
                    payload: POOL_HTML,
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
    } catch (err) {
        console.warn("[8ball AIRich Fallback]", err?.message);
    }

    if (!sent) {
        await m.reply(
            `🎱 *8-BALL POOL PRO*\n\n` +
            `• Mode 1-Klik khusus WhatsApp (Tap meja untuk bidik, pilih power, klik TEMBAK!)\n` +
            `• VS AI Bot (Mudah/Sedang/Sulit) & 2 Pemain\n\n` +
            `_Perangkat/WhatsApp Anda tidak mendukung tampilan AIRich WebView._`,
        );
    }
}

export { pluginConfig as config, handler };
export default { config: pluginConfig, handler };
