'use strict';

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
    name: "kalender",
    alias: ["calendar", "tanggalan", "jadwal", "kal", "liburnasional", "harilibur"],
    category: "game",
    description: "AIRich Kalender Interaktif Indonesia Profesional — Hari Libur Nasional, Cuti Bersama, Event & Jadwal",
    usage: ".kalender [bulan] [tahun]",
    example: ".kalender 11 2026",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 2,
    energi: 0,
    isEnabled: true,
};

function generateCalendarHTML(initMonth, initYear) {
    return `<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Kalender Indonesia</title>
<style>
:root{--bg:#060b12;--s1:#0d1420;--s2:#131c2d;--card:#111827;--line:#1e2d42;--ink:#f0f4fc;--dim:#7b8fad;--acc:#3b82f6;--acc2:#60a5fa;--red:#ef4444;--green:#22c55e;--yellow:#eab308;--pink:#ec4899;--purple:#a78bfa;--orange:#f97316;--cyan:#06b6d4}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0;user-select:none}
body{background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;padding:6px}
.app{max-width:480px;margin:0 auto;background:var(--s1);border:1.5px solid var(--line);border-radius:22px;padding:12px;box-shadow:0 12px 40px rgba(0,0,0,.7);position:relative;overflow:hidden}
/* Header */
.hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.hd-brand{display:flex;align-items:center;gap:9px}
.hd-icon{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--acc),var(--acc2));display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 0 14px rgba(59,130,246,.4)}
.hd-t{font-size:14px;font-weight:900;background:linear-gradient(90deg,#fff,var(--acc2));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.hd-sub{font-size:7.5px;color:var(--dim);text-transform:uppercase;letter-spacing:1.2px;font-weight:700}
.hd-today{background:var(--s2);border:1px solid var(--line);color:var(--acc2);padding:5px 10px;border-radius:999px;font-size:9px;font-weight:800;cursor:pointer}
/* Nav */
.nav{display:flex;justify-content:space-between;align-items:center;background:var(--s2);border:1px solid var(--line);border-radius:14px;padding:6px 10px;margin-bottom:8px}
.nav-btn{background:none;border:1px solid var(--line);color:var(--ink);width:32px;height:32px;border-radius:8px;font-size:14px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center}
.nav-btn:active{background:var(--acc);color:#fff}
.nav-center{text-align:center}
.nav-month{font-size:15px;font-weight:900}
.nav-year{font-size:9px;color:var(--dim);font-weight:700;letter-spacing:.5px}
/* Tabs */
.tabs{display:grid;grid-template-columns:1fr 1fr 1fr;background:var(--s2);padding:3px;border-radius:12px;gap:3px;margin-bottom:8px}
.tab{background:transparent;border:none;color:var(--dim);font-size:10px;font-weight:800;padding:7px 4px;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px}
.tab.on{background:var(--acc);color:#fff;box-shadow:0 3px 10px rgba(59,130,246,.35)}
/* Calendar Grid */
.cg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.cg-hdr{text-align:center;font-size:8.5px;font-weight:800;color:var(--dim);padding:6px 0;text-transform:uppercase;letter-spacing:.5px}
.cg-hdr.sun{color:var(--red)}
.day{position:relative;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid transparent;transition:all .12s}
.day:hover{background:var(--s2)}
.day.other{color:#3a4560;font-weight:500}
.day.today{background:var(--acc);color:#fff;border-color:var(--acc2);box-shadow:0 0 12px rgba(59,130,246,.5);font-weight:900}
.day.holiday{color:var(--red);font-weight:800}
.day.holiday.today{background:linear-gradient(135deg,var(--red),#be123c);color:#fff}
.day.selected{border-color:var(--acc2);background:rgba(59,130,246,.15)}
.day-dot{position:absolute;bottom:3px;display:flex;gap:2px}
.dot{width:4px;height:4px;border-radius:50%}
.dot-red{background:var(--red)}
.dot-blue{background:var(--acc)}
.dot-green{background:var(--green)}
.dot-yellow{background:var(--yellow)}
.dot-pink{background:var(--pink)}
/* Event List */
.ev-section{margin-top:8px;display:flex;flex-direction:column;gap:6px}
.ev-date-head{font-size:10px;font-weight:800;color:var(--dim);text-transform:uppercase;letter-spacing:.5px;padding:4px 0;display:flex;justify-content:space-between;align-items:center}
.ev-card{display:flex;gap:8px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px;cursor:pointer;position:relative}
.ev-card:active{background:var(--s2)}
.ev-stripe{width:4px;min-height:28px;border-radius:999px;flex-shrink:0}
.ev-body{flex:1;min-width:0}
.ev-title{font-size:11px;font-weight:800;line-height:1.2}
.ev-meta{font-size:8px;color:var(--dim);margin-top:2px;font-weight:600}
.ev-badge{display:inline-block;padding:2px 7px;border-radius:999px;font-size:7px;font-weight:800;margin-left:6px}
.ev-empty{text-align:center;padding:20px 10px;color:var(--dim);font-size:10px}
/* Stats */
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:8px}
.st-box{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 5px;text-align:center}
.st-val{font-size:16px;font-weight:900}
.st-lbl{font-size:7px;color:var(--dim);text-transform:uppercase;font-weight:700;margin-top:1px;letter-spacing:.3px}
/* Libur List */
.libur-list{display:flex;flex-direction:column;gap:5px;max-height:320px;overflow-y:auto;padding:2px}
.libur-card{display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px}
.libur-date{min-width:44px;text-align:center}
.libur-date b{display:block;font-size:14px;font-weight:900;color:var(--red)}
.libur-date span{font-size:7px;color:var(--dim);text-transform:uppercase;font-weight:700}
.libur-name{font-size:10.5px;font-weight:800;flex:1}
.libur-type{font-size:7px;font-weight:800;padding:2px 7px;border-radius:999px}
.type-nasional{background:rgba(239,68,68,.2);color:var(--red);border:1px solid rgba(239,68,68,.3)}
.type-cuti{background:rgba(234,179,8,.15);color:var(--yellow);border:1px solid rgba(234,179,8,.3)}
/* Add Event Modal */
.overlay{position:absolute;inset:0;background:rgba(4,8,16,.93);backdrop-filter:blur(6px);border-radius:22px;z-index:80;display:none;align-items:center;justify-content:center;padding:14px}
.overlay.on{display:flex}
.modal{width:100%;max-width:360px;background:var(--s1);border:1.5px solid var(--line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,.8)}
.modal-title{font-size:14px;font-weight:900;text-align:center}
.field{display:flex;flex-direction:column;gap:3px}
.field label{font-size:8px;font-weight:800;color:var(--dim);text-transform:uppercase;letter-spacing:.5px}
.field input,.field select,.field textarea{background:var(--card);border:1px solid var(--line);color:#fff;padding:9px 10px;border-radius:10px;font-size:11px;outline:none;font-family:inherit}
.field input:focus,.field select:focus,.field textarea:focus{border-color:var(--acc)}
.field textarea{resize:none;height:45px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.btn{border:none;border-radius:12px;padding:11px;font-size:12px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;transition:all .12s}
.btn:active{transform:scale(.97)}
.btn-primary{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;box-shadow:0 4px 14px rgba(59,130,246,.35)}
.btn-ghost{background:var(--card);border:1px solid var(--line);color:var(--ink)}
.btn-red{background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff}
/* Detail */
.detail{display:none;flex-direction:column;gap:8px;padding:8px 0}
.detail.on{display:flex}
.d-head{font-size:18px;font-weight:900}
.d-sub{font-size:10px;color:var(--dim)}
.d-ev-list{display:flex;flex-direction:column;gap:5px}
/* Toast */
.toast{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);background:rgba(13,20,32,.95);border:1px solid var(--acc);padding:5px 14px;border-radius:999px;font-size:9px;font-weight:800;color:#fff;box-shadow:0 4px 12px rgba(59,130,246,.3);pointer-events:none;opacity:0;transition:opacity .2s;white-space:nowrap;z-index:90}
.toast.show{opacity:1}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
</style></head><body>
<div class="app">
<div class="hd">
<div class="hd-brand"><div class="hd-icon">📅</div><div><div class="hd-t">KALENDER INDONESIA</div><div class="hd-sub">Hari Libur Nasional & Jadwal</div></div></div>
<button class="hd-today" id="btnToday">📌 HARI INI</button>
</div>
<div class="nav">
<button class="nav-btn" id="prevM">◀</button>
<div class="nav-center"><div class="nav-month" id="navMonth">November</div><div class="nav-year" id="navYear">2026</div></div>
<button class="nav-btn" id="nextM">▶</button>
</div>
<div class="tabs">
<button class="tab on" data-v="cal">📅 Kalender</button>
<button class="tab" data-v="libur">🔴 Hari Libur</button>
<button class="tab" data-v="events">📋 Event Saya</button>
</div>
<!-- VIEW: CALENDAR -->
<div id="vCal">
<div class="cg" id="calGrid"></div>
<div class="detail" id="dayDetail">
<div class="d-head" id="detailDate">1 November 2026</div>
<div class="d-sub" id="detailDay">Minggu</div>
<div class="d-ev-list" id="detailEvents"></div>
<div class="row2" style="margin-top:6px">
<button class="btn btn-primary" id="btnAddFromDetail">➕ Tambah Event</button>
<button class="btn btn-ghost" id="btnCloseDetail">✖ Tutup</button>
</div>
</div>
<div class="stats">
<div class="st-box"><div class="st-val" id="stLibur" style="color:var(--red)">0</div><div class="st-lbl">Libur Nasional</div></div>
<div class="st-box"><div class="st-val" id="stCuti" style="color:var(--yellow)">0</div><div class="st-lbl">Cuti Bersama</div></div>
<div class="st-box"><div class="st-val" id="stEvents" style="color:var(--acc)">0</div><div class="st-lbl">Event Saya</div></div>
</div>
</div>
<!-- VIEW: LIBUR -->
<div id="vLibur" style="display:none">
<div class="libur-list" id="liburList"></div>
</div>
<!-- VIEW: MY EVENTS -->
<div id="vEvents" style="display:none">
<button class="btn btn-primary" id="btnAddEvent" style="width:100%;margin-bottom:8px">➕ TAMBAH EVENT BARU</button>
<div id="myEventsList"></div>
</div>
<!-- ADD EVENT MODAL -->
<div class="overlay" id="addModal">
<div class="modal">
<div class="modal-title">📝 TAMBAH EVENT BARU</div>
<div class="field"><label>Tanggal</label><input type="date" id="evDate"></div>
<div class="field"><label>Judul Event</label><input type="text" id="evTitle" placeholder="Contoh: Meeting Tim, Deadline, dll" maxlength="60"></div>
<div class="row2">
<div class="field"><label>Jam Mulai (opsional)</label><input type="time" id="evTime"></div>
<div class="field"><label>Warna Label</label><select id="evColor">
<option value="#3b82f6">🔵 Biru</option>
<option value="#22c55e">🟢 Hijau</option>
<option value="#f97316">🟠 Oranye</option>
<option value="#ec4899">🩷 Pink</option>
<option value="#a78bfa">🟣 Ungu</option>
<option value="#eab308">🟡 Kuning</option>
</select></div>
</div>
<div class="field"><label>Catatan (opsional)</label><textarea id="evNote" placeholder="Catatan tambahan..."></textarea></div>
<div class="row2">
<button class="btn btn-primary" id="btnSaveEvent">💾 SIMPAN</button>
<button class="btn btn-ghost" id="btnCancelEvent">BATAL</button>
</div>
</div>
</div>
<div class="toast" id="toast">OK</div>
</div>
<script>
(()=>{
const MONTHS=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const DAYS=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const DAYS_S=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];

// HARI LIBUR NASIONAL INDONESIA 2025-2027 (SKB 3 Menteri Resmi)
const H=[ // [tahun,bulan(0-idx),tanggal,nama,tipe] tipe: N=Nasional, C=Cuti Bersama
[2025,0,1,'Tahun Baru 2025 Masehi','N'],
[2025,0,27,'Isra Mikraj Nabi Muhammad SAW','N'],
[2025,0,28,'Cuti Bersama Imlek','C'],
[2025,0,29,'Tahun Baru Imlek 2576','N'],
[2025,2,28,'Cuti Bersama Nyepi','C'],
[2025,2,29,'Hari Suci Nyepi Tahun Baru Saka 1947','N'],
[2025,2,31,'Hari Raya Idul Fitri 1446 H (Hari 1)','N'],
[2025,3,1,'Hari Raya Idul Fitri 1446 H (Hari 2)','N'],
[2025,3,2,'Cuti Bersama Idul Fitri','C'],
[2025,3,3,'Cuti Bersama Idul Fitri','C'],
[2025,3,4,'Cuti Bersama Idul Fitri','C'],
[2025,3,7,'Cuti Bersama Idul Fitri','C'],
[2025,3,18,'Wafat Yesus Kristus (Jumat Agung)','N'],
[2025,3,20,'Kebangkitan Yesus Kristus (Paskah)','N'],
[2025,4,1,'Hari Buruh Internasional','N'],
[2025,4,12,'Hari Raya Waisak 2569 BE','N'],
[2025,4,13,'Cuti Bersama Waisak','C'],
[2025,4,29,'Kenaikan Yesus Kristus','N'],
[2025,4,30,'Cuti Bersama Kenaikan Yesus Kristus','C'],
[2025,5,1,'Hari Lahir Pancasila','N'],
[2025,5,6,'Hari Raya Idul Adha 1446 H','N'],
[2025,5,9,'Cuti Bersama Idul Adha','C'],
[2025,5,27,'Tahun Baru Islam 1447 H','N'],
[2025,7,17,'Hari Kemerdekaan RI ke-80','N'],
[2025,8,5,'Maulid Nabi Muhammad SAW','N'],
[2025,11,25,'Hari Natal','N'],
[2025,11,26,'Cuti Bersama Natal','C'],
[2026,0,1,'Tahun Baru 2026 Masehi','N'],
[2026,0,16,'Isra Mikraj Nabi Muhammad SAW','N'],
[2026,1,16,'Cuti Bersama Imlek','C'],
[2026,1,17,'Tahun Baru Imlek 2577','N'],
[2026,2,18,'Cuti Bersama Nyepi','C'],
[2026,2,19,'Hari Suci Nyepi Tahun Baru Saka 1948','N'],
[2026,2,21,'Hari Raya Idul Fitri 1447 H (Hari 1)','N'],
[2026,2,22,'Hari Raya Idul Fitri 1447 H (Hari 2)','N'],
[2026,2,23,'Cuti Bersama Idul Fitri','C'],
[2026,2,24,'Cuti Bersama Idul Fitri','C'],
[2026,3,3,'Wafat Yesus Kristus (Jumat Agung)','N'],
[2026,3,5,'Kebangkitan Yesus Kristus (Paskah)','N'],
[2026,4,1,'Hari Buruh Internasional','N'],
[2026,4,14,'Kenaikan Yesus Kristus','N'],
[2026,4,15,'Cuti Bersama Kenaikan Yesus Kristus','C'],
[2026,4,27,'Hari Raya Idul Adha 1447 H','N'],
[2026,4,28,'Cuti Bersama Idul Adha','C'],
[2026,4,31,'Hari Raya Waisak 2570 BE','N'],
[2026,5,1,'Hari Lahir Pancasila','N'],
[2026,5,2,'Cuti Bersama Hari Lahir Pancasila','C'],
[2026,5,16,'Tahun Baru Islam 1448 H','N'],
[2026,7,17,'Hari Kemerdekaan RI ke-81','N'],
[2026,7,25,'Maulid Nabi Muhammad SAW','N'],
[2026,11,24,'Cuti Bersama Natal','C'],
[2026,11,25,'Hari Natal','N'],
[2027,0,1,'Tahun Baru 2027 Masehi','N'],
[2027,0,5,'Isra Mikraj Nabi Muhammad SAW 1448 H','N'],
[2027,1,5,'Cuti Bersama Imlek','C'],
[2027,1,6,'Tahun Baru Imlek 2578','N'],
[2027,2,8,'Hari Suci Nyepi Tahun Baru Saka 1949','N'],
[2027,2,9,'Cuti Bersama Idul Fitri','C'],
[2027,2,10,'Hari Raya Idul Fitri 1448 H (Hari 1)','N'],
[2027,2,11,'Hari Raya Idul Fitri 1448 H (Hari 2)','N'],
[2027,2,12,'Cuti Bersama Idul Fitri','C'],
[2027,2,15,'Cuti Bersama Idul Fitri','C'],
[2027,2,25,'Cuti Bersama Jumat Agung','C'],
[2027,2,26,'Wafat Yesus Kristus (Jumat Agung)','N'],
[2027,2,28,'Kebangkitan Yesus Kristus (Paskah)','N'],
[2027,4,1,'Hari Buruh Internasional','N'],
[2027,4,6,'Kenaikan Yesus Kristus','N'],
[2027,4,17,'Hari Raya Idul Adha 1448 H','N'],
[2027,4,18,'Cuti Bersama Idul Adha','C'],
[2027,4,20,'Hari Raya Waisak 2571 BE','N'],
[2027,4,21,'Cuti Bersama Waisak','C'],
[2027,5,1,'Hari Lahir Pancasila','N'],
[2027,5,6,'Tahun Baru Islam 1449 H','N'],
[2027,7,15,'Maulid Nabi Muhammad SAW 1449 H','N'],
[2027,7,17,'Hari Kemerdekaan RI ke-82','N'],
[2027,11,24,'Cuti Bersama Natal','C'],
[2027,11,25,'Hari Natal','N'],
[2027,11,26,'Isra Mikraj Nabi Muhammad SAW 1449 H','N']
];

const now=new Date();
let curM=${initMonth};
let curY=${initYear};
let selDate=null;
let curView='cal';
const STORE_KEY='mzkyzak_cal_events_v2';

function loadEvents(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'[]')}catch(e){return[]}}
function saveEvents(ev){try{localStorage.setItem(STORE_KEY,JSON.stringify(ev))}catch(e){}}
let events=loadEvents();

function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1600)}

function getHolidays(y,m){return H.filter(h=>h[0]===y&&h[1]===m)}
function getHolidaysByYear(y){return H.filter(h=>h[0]===y)}
function isHoliday(y,m,d){return H.some(h=>h[0]===y&&h[1]===m&&h[2]===d&&h[4]==='N')}
function isCuti(y,m,d){return H.some(h=>h[0]===y&&h[1]===m&&h[2]===d&&h[4]==='C')}
function getHolidayInfo(y,m,d){return H.filter(h=>h[0]===y&&h[1]===m&&h[2]===d)}
function getEventsForDate(y,m,d){const ds=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');return events.filter(e=>e.date===ds)}
function isToday(y,m,d){return now.getFullYear()===y&&now.getMonth()===m&&now.getDate()===d}

function daysInMonth(y,m){return new Date(y,m+1,0).getDate()}
function firstDayOfMonth(y,m){return new Date(y,m,1).getDay()}

function renderCalendar(){
  const grid=document.getElementById('calGrid');
  grid.innerHTML='';
  // Header
  DAYS_S.forEach((d,i)=>{
    const el=document.createElement('div');
    el.className='cg-hdr'+(i===0?' sun':'');
    el.textContent=d;
    grid.appendChild(el);
  });
  const fd=firstDayOfMonth(curY,curM);
  const dim=daysInMonth(curY,curM);
  const pdim=daysInMonth(curY,curM===0?11:curM-1);
  // Prev month fill
  for(let i=fd-1;i>=0;i--){
    const el=document.createElement('div');
    el.className='day other';
    el.textContent=pdim-i;
    grid.appendChild(el);
  }
  // Current month
  for(let d=1;d<=dim;d++){
    const el=document.createElement('div');
    let cls='day';
    const hol=isHoliday(curY,curM,d);
    const cut=isCuti(curY,curM,d);
    const td=isToday(curY,curM,d);
    const dow=new Date(curY,curM,d).getDay();
    if(dow===0&&!td) cls+=' holiday';
    if(hol) cls+=' holiday';
    if(td) cls+=' today'+(hol?' holiday':'');
    if(selDate&&selDate.y===curY&&selDate.m===curM&&selDate.d===d) cls+=' selected';
    el.className=cls;
    el.textContent=d;
    // Dots
    const dots=document.createElement('div');
    dots.className='day-dot';
    if(hol){const dt=document.createElement('span');dt.className='dot dot-red';dots.appendChild(dt)}
    if(cut){const dt=document.createElement('span');dt.className='dot dot-yellow';dots.appendChild(dt)}
    const userEvs=getEventsForDate(curY,curM,d);
    if(userEvs.length>0){const dt=document.createElement('span');dt.className='dot dot-blue';dots.appendChild(dt)}
    if(dots.childElementCount>0)el.appendChild(dots);
    const day=d;
    el.onclick=()=>{selDate={y:curY,m:curM,d:day};renderCalendar();showDayDetail(curY,curM,day)};
    grid.appendChild(el);
  }
  // Next month fill
  const total=fd+dim;
  const rem=total%7===0?0:7-total%7;
  for(let i=1;i<=rem;i++){
    const el=document.createElement('div');
    el.className='day other';
    el.textContent=i;
    grid.appendChild(el);
  }
  // Nav text
  document.getElementById('navMonth').textContent=MONTHS[curM];
  document.getElementById('navYear').textContent=curY+' Masehi';
  // Stats
  const hols=getHolidays(curY,curM);
  document.getElementById('stLibur').textContent=hols.filter(h=>h[4]==='N').length;
  document.getElementById('stCuti').textContent=hols.filter(h=>h[4]==='C').length;
  const ds0=curY+'-'+String(curM+1).padStart(2,'0');
  document.getElementById('stEvents').textContent=events.filter(e=>e.date.startsWith(ds0)).length;
}

function showDayDetail(y,m,d){
  const det=document.getElementById('dayDetail');
  det.classList.add('on');
  document.getElementById('detailDate').textContent=d+' '+MONTHS[m]+' '+y;
  document.getElementById('detailDay').textContent=DAYS[new Date(y,m,d).getDay()];
  const list=document.getElementById('detailEvents');
  list.innerHTML='';
  const hols=getHolidayInfo(y,m,d);
  const evs=getEventsForDate(y,m,d);
  const isSunday=new Date(y,m,d).getDay()===0;
  if(hols.length===0&&evs.length===0&&!isSunday){
    list.innerHTML='<div class="ev-empty">Tidak ada event atau hari libur pada tanggal ini</div>';
    return;
  }
  if(isSunday&&hols.length===0){
    const c=document.createElement('div');
    c.className='ev-card';
    c.innerHTML='<div class="ev-stripe" style="background:var(--dim)"></div><div class="ev-body"><div class="ev-title">Hari Minggu</div><div class="ev-meta">Hari libur mingguan</div></div>';
    list.appendChild(c);
  }
  hols.forEach(h=>{
    const c=document.createElement('div');
    c.className='ev-card';
    const col=h[4]==='N'?'var(--red)':'var(--yellow)';
    const badge=h[4]==='N'?'<span class="ev-badge type-nasional">LIBUR NASIONAL</span>':'<span class="ev-badge type-cuti">CUTI BERSAMA</span>';
    c.innerHTML='<div class="ev-stripe" style="background:'+col+'"></div><div class="ev-body"><div class="ev-title">'+h[3]+badge+'</div><div class="ev-meta">'+DAYS[new Date(h[0],h[1],h[2]).getDay()]+', '+h[2]+' '+MONTHS[h[1]]+' '+h[0]+'</div></div>';
    list.appendChild(c);
  });
  evs.forEach((e,idx)=>{
    const c=document.createElement('div');
    c.className='ev-card';
    c.innerHTML='<div class="ev-stripe" style="background:'+(e.color||'var(--acc)')+'"></div><div class="ev-body"><div class="ev-title">'+esc(e.title)+'</div><div class="ev-meta">'+(e.time||'Sepanjang hari')+(e.note?' · '+esc(e.note):'')+'</div></div>';
    c.onclick=()=>{if(confirm('Hapus event "'+e.title+'"?')){events.splice(events.indexOf(e),1);saveEvents(events);renderCalendar();showDayDetail(y,m,d);toast('Event dihapus')}};
    list.appendChild(c);
  });
}
function esc(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}

function renderLiburList(){
  const list=document.getElementById('liburList');
  const hols=getHolidaysByYear(curY).sort((a,b)=>(a[1]*100+a[2])-(b[1]*100+b[2]));
  if(!hols.length){list.innerHTML='<div class="ev-empty">Data libur nasional untuk tahun '+curY+' belum tersedia.<br>Data tersedia: 2025, 2026, 2027</div>';return}
  list.innerHTML=hols.map(h=>{
    const cls=h[4]==='N'?'type-nasional':'type-cuti';
    const lbl=h[4]==='N'?'LIBUR':'CUTI';
    return '<div class="libur-card"><div class="libur-date"><b>'+h[2]+'</b><span>'+MONTHS[h[1]].slice(0,3)+'</span></div><div class="libur-name">'+h[3]+'</div><span class="libur-type '+cls+'">'+lbl+'</span></div>';
  }).join('');
}

function renderMyEvents(){
  const list=document.getElementById('myEventsList');
  const sorted=[...events].sort((a,b)=>a.date.localeCompare(b.date));
  if(!sorted.length){list.innerHTML='<div class="ev-empty">Belum ada event pribadi.<br>Tekan tombol di atas untuk menambahkan.</div>';return}
  list.innerHTML=sorted.map((e,i)=>{
    const [y,m,d]=e.date.split('-').map(Number);
    return '<div class="ev-card" data-idx="'+i+'"><div class="ev-stripe" style="background:'+(e.color||'var(--acc)')+'"></div><div class="ev-body"><div class="ev-title">'+esc(e.title)+'</div><div class="ev-meta">'+DAYS[new Date(y,m-1,d).getDay()]+', '+d+' '+MONTHS[m-1]+' '+y+(e.time?' · '+e.time:'')+(e.note?' · '+esc(e.note):'')+'</div></div></div>';
  }).join('');
  list.querySelectorAll('.ev-card').forEach((c,i)=>{
    c.onclick=()=>{if(confirm('Hapus event "'+sorted[i].title+'"?')){const idx=events.indexOf(sorted[i]);if(idx>=0)events.splice(idx,1);saveEvents(events);renderMyEvents();renderCalendar();toast('Event dihapus')}}
  });
}

// Tab switching
document.querySelectorAll('.tab').forEach(t=>{
  t.onclick=()=>{
    document.querySelectorAll('.tab').forEach(b=>b.classList.remove('on'));
    t.classList.add('on');
    curView=t.dataset.v;
    document.getElementById('vCal').style.display=curView==='cal'?'block':'none';
    document.getElementById('vLibur').style.display=curView==='libur'?'block':'none';
    document.getElementById('vEvents').style.display=curView==='events'?'block':'none';
    if(curView==='libur')renderLiburList();
    if(curView==='events')renderMyEvents();
  }
});

// Month navigation
document.getElementById('prevM').onclick=()=>{curM--;if(curM<0){curM=11;curY--}selDate=null;document.getElementById('dayDetail').classList.remove('on');renderCalendar();if(curView==='libur')renderLiburList()};
document.getElementById('nextM').onclick=()=>{curM++;if(curM>11){curM=0;curY++}selDate=null;document.getElementById('dayDetail').classList.remove('on');renderCalendar();if(curView==='libur')renderLiburList()};
document.getElementById('btnToday').onclick=()=>{curY=now.getFullYear();curM=now.getMonth();selDate={y:curY,m:curM,d:now.getDate()};renderCalendar();showDayDetail(curY,curM,now.getDate())};
document.getElementById('btnCloseDetail').onclick=()=>{document.getElementById('dayDetail').classList.remove('on');selDate=null;renderCalendar()};

// Add Event
const modal=document.getElementById('addModal');
function openAdd(dateStr){
  document.getElementById('evDate').value=dateStr||'';
  document.getElementById('evTitle').value='';
  document.getElementById('evTime').value='';
  document.getElementById('evNote').value='';
  document.getElementById('evColor').value='#3b82f6';
  modal.classList.add('on');
}
document.getElementById('btnAddEvent').onclick=()=>{const td=curY+'-'+String(curM+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');openAdd(td)};
document.getElementById('btnAddFromDetail').onclick=()=>{if(selDate){const ds=selDate.y+'-'+String(selDate.m+1).padStart(2,'0')+'-'+String(selDate.d).padStart(2,'0');openAdd(ds)}else openAdd('')};
document.getElementById('btnCancelEvent').onclick=()=>modal.classList.remove('on');
document.getElementById('btnSaveEvent').onclick=()=>{
  const date=document.getElementById('evDate').value;
  const title=document.getElementById('evTitle').value.trim();
  if(!date||!title){toast('Tanggal & judul wajib diisi!');return}
  events.push({date,title,time:document.getElementById('evTime').value||'',color:document.getElementById('evColor').value,note:document.getElementById('evNote').value.trim()});
  saveEvents(events);
  modal.classList.remove('on');
  renderCalendar();
  if(curView==='events')renderMyEvents();
  toast('✅ Event berhasil ditambahkan!');
};

// Keyboard nav
window.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')document.getElementById('prevM').click();
  if(e.key==='ArrowRight')document.getElementById('nextM').click();
});

renderCalendar();
})();
</script>
</body></html>`;
}

async function handler(m, { sock, args, text, prefix }) {
    try {
        const rawInput = (text || args?.join(" ") || "").trim();
        const usedPrefix = prefix || m.prefix || ".";

        await m.react("📅");

        const now = new Date();
        let initMonth = now.getMonth();
        let initYear = now.getFullYear();

        // Parse argumen bulan & tahun: ".kalender 11 2026" atau ".kalender 2027"
        if (rawInput) {
            const parts = rawInput.split(/\s+/).map(Number).filter(n => !isNaN(n));
            if (parts.length >= 2) {
                const m = Math.max(1, Math.min(12, parts[0]));
                initMonth = m - 1;
                initYear = parts[1] < 100 ? 2000 + parts[1] : parts[1];
            } else if (parts.length === 1) {
                if (parts[0] > 12) {
                    initYear = parts[0] < 100 ? 2000 + parts[0] : parts[0];
                } else {
                    initMonth = Math.max(0, parts[0] - 1);
                }
            }
        }

        const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        let submessageText =
            `📅 *AIRICH KALENDER INDONESIA INTERAKTIF*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `📆 *Bulan:* ${monthNames[initMonth]} ${initYear}\n` +
            `📌 *Hari Ini:* ${now.getDate()} ${monthNames[now.getMonth()]} ${now.getFullYear()}\n\n` +
            `🔥 *Fitur Lengkap:*\n` +
            `• 📅 *Kalender Grid Bulanan* — Navigasi bulan, tahun & highlight hari ini\n` +
            `• 🔴 *Hari Libur Nasional RI 2025-2027* — Data resmi SKB 3 Menteri\n` +
            `• 🟡 *Cuti Bersama Resmi* — Lengkap per tahun\n` +
            `• 📋 *Event Pribadi* — Buat, simpan & kelola jadwal kamu sendiri\n` +
            `• 📌 *Detail Tanggal* — Tap tanggal untuk lihat info libur & event\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `💡 *Contoh Penggunaan:*\n` +
            `› \`${usedPrefix}kalender\` → Buka kalender bulan ini\n` +
            `› \`${usedPrefix}kalender 12\` → Lihat bulan Desember\n` +
            `› \`${usedPrefix}kalender 8 2027\` → Lihat Agustus 2027\n\n` +
            `👇 *Buka kalender interaktif di bawah ini:*`;

        const htmlPayload = generateCalendarHTML(initMonth, initYear);

        let richSent = false;
        if (AIRich) {
            try {
                const rich = new AIRich(sock);
                rich.addSubmessage({ messageType: 2, messageText: submessageText });
                rich.addSection({
                    __typename: "GenAIUnifiedResponseSection",
                    view_model: {
                        __typename: "GenAISingleLayoutViewModel",
                        primitive: {
                            __typename: "GenAIaeacdsnwHtmlPrimitive",
                            payload: htmlPayload,
                            trusted_sources: [],
                        },
                    },
                });
                await rich.send(m.chat, {
                    forwarded: true,
                    includesUnifiedResponse: true,
                    includesSubmessages: true,
                });
                richSent = true;
                await m.react("✅");
            } catch (err) {
                console.warn("[AIRICH KALENDER ERROR, FALLBACK]", err?.message);
                richSent = false;
            }
        }

        if (!richSent) {
            await sock.relayMessage(
                m.chat,
                {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2,
                        botMetadata: {},
                    },
                    botForwardedMessage: {
                        message: {
                            richResponseMessage: {
                                messageType: 1,
                                submessages: [{ messageType: 2, messageText: submessageText }],
                                unifiedResponse: {
                                    data: Buffer.from(JSON.stringify({
                                        response_id: 'mzkyzak-kalender-indonesia-v2',
                                        sections: [{
                                            view_model: {
                                                primitive: {
                                                    __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                                    payload: htmlPayload,
                                                    trusted_sources: []
                                                },
                                                __typename: 'GenAISingleLayoutViewModel'
                                            }
                                        }],
                                    })).toString('base64'),
                                },
                                contextInfo: {
                                    forwardingScore: 1,
                                    isForwarded: true,
                                    forwardedAiBotMessageInfo: { botJid: '867051314767696@bot' },
                                    forwardOrigin: 4
                                },
                            },
                        },
                    },
                },
                {}
            ).catch(() => { });
            await m.react("✅");
        }
    } catch (error) {
        console.error("[KALENDER HANDLER ERROR]", error);
        if (te) te(error, { m, sock }, "[KALENDER]");
        await m.react("❌");
        await m.reply(`❌ *Gagal memuat AIRich Kalender!*\n\n> Error: ${error.message}`);
    }
}

handler.help = ['kalender', 'calendar', 'tanggalan', 'jadwal', 'liburnasional', 'harilibur'];
handler.tags = ['game', 'tools'];
handler.command = /^(kalender|calendar|tanggalan|jadwal|kal|liburnasional|harilibur)$/i;
handler.category = 'game';
handler.groupOnly = false;
handler.limit = false;
handler.description = 'AIRich Kalender Interaktif Indonesia — Hari Libur Nasional, Cuti Bersama, Event & Jadwal';

export { pluginConfig as config, handler, generateCalendarHTML };
export default {
    config: pluginConfig,
    handler,
    command: ["kalender", "calendar", "tanggalan", "jadwal", "kal", "liburnasional", "harilibur"],
    alias: ["calendar", "tanggalan", "jadwal", "kal", "liburnasional", "harilibur"],
    run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};

