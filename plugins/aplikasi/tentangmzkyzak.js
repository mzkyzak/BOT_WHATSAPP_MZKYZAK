import config from "../../config.js";
import { randomUUID } from "node:crypto";
import axios from "axios";

/* =========================================================
 * PLUGIN CONFIGURATION
 * ========================================================= */
const pluginConfig = {
    name: "tentangmzkyzak",
    alias: ["mzkyzak", "dashboardmzkyzak", "portfolio", "statspkl", "pklstats", "tentang"],
    category: "aplikasi",
    description: "Dashboard Statistik Portofolio & PKL Real-Time MZKYZAK (WhatsApp AIRich WebView)",
    usage: ".tentangmzkyzak [pkl | portfolio | info]",
    example: ".tentangmzkyzak | .tentangmzkyzak pkl",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
};

/* =========================================================
 * FIREBASE READ-ONLY CONFIG (GET ONLY - TIDAK MENGUBAH DATA)
 * ========================================================= */
const FB_PROJECT = "device-streaming-d7bccff2";
const FB_KEY = "AIzaSyDLM89YwACYdMngSTwfj7M8H47mcWBuMyk";
const FB_BASE = `https://firestore.googleapis.com/v1/projects/${FB_PROJECT}/databases/(default)/documents`;

/* =========================================================
 * PORTFOLIO DATA (Mirror Read-Only dari portfolio-mzkyzak)
 * ========================================================= */
const PORTFOLIO_META = {
    totalProyek: 21,
    totalSertifikat: 34,
    totalTools: 29,
    totalOS: 4,
    totalDesign: 5,
    osList: ["Windows", "Android", "Ubuntu", "Linux"],
    designList: ["Figma", "Canva", "Lightroom", "CapCut", "Photoshop"],
    toolsList: [
        "HTML", "CSS", "Tailwind", "JavaScript", "PHP", "Dart", "XML", "Python",
        "Java", "C#", "Next.js", "Three.js", "GSAP", "Fiber.js", "Kotlin",
        "Bash (sh)", "MySQL", "Laravel", "React", "Flutter", "Git",
        "Google AI Studio", "VS Code", "Cursor IDE", "Android Studio",
        "Sketchware", "Antigravity", "Kiro", "Google Stitch",
    ],
    certsByMonth: [
        { bulan: "Jan '26", jumlah: 2 },
        { bulan: "Feb '26", jumlah: 6 },
        { bulan: "Mar '26", jumlah: 1 },
        { bulan: "Mei '26", jumlah: 1 },
        { bulan: "Jun '26", jumlah: 2 },
        { bulan: "Jul '26", jumlah: 1 },
        { bulan: "Agu '26", jumlah: 1 },
        { bulan: "Sep '26", jumlah: 2 },
    ],
    projects: [
        { t: "APP_DOS", d: "Attack websites testing cyber" },
        { t: "APP_terjemahan", d: "Translate bahasa lengkap" },
        { t: "APP_Clayrat", d: "Security & device telemetry research" },
        { t: "Websites_3D_HUT ID", d: "Website animasi 3D pesan & kesan" },
        { t: "App_record_Background_", d: "Aplikasi perekam suara background" },
        { t: "App_Camera_Background", d: "Aplikasi kamera background" },
        { t: "Bot_absen_otomatis", d: "Absensi PKL bot WhatsApp using JS" },
        { t: "APP_music", d: "Aplikasi music offline" },
        { t: "Birthday_mzky_3D", d: "Website 3D perayaan ulang tahun" },
        { t: "APP_Alarm_ProZak", d: "Aplikasi pengingat waktu" },
        { t: "Web idul-adha", d: "Animasi web Idul Adha" },
        { t: "APP_kalkulator", d: "Aplikasi kalkulator modern" },
        { t: "To-Do List mzkyzak", d: "Aplikasi daftar tugas" },
        { t: "APP_ai", d: "Aplikasi AI using Sketchware" },
        { t: "Pengumunan_kelulusan", d: "Tugas website sekolah MR SUKAS" },
        { t: "Terdeteksi Kamera", d: "MediaPipe Hand Detection Camera" },
        { t: "Website transaksi_Canva", d: "CRUD dengan PHP dan SQL" },
        { t: "Dinozak", d: "Game engine 2D" },
        { t: "Home_zak", d: "Sketchware mobile launcher" },
        { t: "App_Lock", d: "Android Studio app locker" },
        { t: "Hack_mzkyzak", d: "Kali Linux security toolkit" },
    ],
};

/* =========================================================
 * FIRESTORE REST PARSER (READ-ONLY)
 * ========================================================= */
function decodeFsValue(v) {
    if (!v || typeof v !== "object") return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return Number(v.doubleValue);
    if ("booleanValue" in v) return Boolean(v.booleanValue);
    if ("nullValue" in v) return null;
    if ("timestampValue" in v) return v.timestampValue;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(decodeFsValue);
    if ("mapValue" in v) {
        const out = {};
        const fields = v.mapValue.fields || {};
        for (const k of Object.keys(fields)) out[k] = decodeFsValue(fields[k]);
        return out;
    }
    return null;
}

async function fetchLiveDashboardData() {
    const req = (p) =>
        axios
            .get(`${FB_BASE}/${p}?key=${FB_KEY}`, { timeout: 5500 })
            .then((r) => r.data)
            .catch(() => null);

    const ghReq = axios
        .get("https://api.github.com/users/mzkyzak", {
            timeout: 5000,
            headers: { "User-Agent": "BOT_MZKYZAK" },
        })
        .then((r) => r.data)
        .catch(() => null);

    const [absenDoc, jurnalDoc, tugasDoc, dokDoc, dokCol, gh] = await Promise.all([
        req("dashboard/absenHistory"),
        req("dashboard/jurnalHistory"),
        req("dashboard/tugasHistory"),
        req("dashboard/dokumentasiHistory"),
        req("dokumentasi_pkl"),
        ghReq,
    ]);

    const absenArr = decodeFsValue(absenDoc?.fields?.data) || [];
    const jurnalArr = decodeFsValue(jurnalDoc?.fields?.data) || [];
    const tugasArr = decodeFsValue(tugasDoc?.fields?.data) || [];
    const dokArr = decodeFsValue(dokDoc?.fields?.data) || [];
    const dokColCount = Array.isArray(dokCol?.documents) ? dokCol.documents.length : 0;

    const pklStats = {
        absen: absenArr.length,
        hadir: absenArr.filter((r) => r?.status === "Hadir" || r?.status === "Terlambat").length,
        izin: absenArr.filter((r) => r?.status === "Izin").length,
        sakit: absenArr.filter((r) => r?.status === "Sakit").length,
        wfh: absenArr.filter((r) => r?.status === "WFH").length,
        alpa: absenArr.filter((r) => r?.status === "Alpa").length,
        libur: absenArr.filter((r) => ["Libur Kerja", "Libur", "Hari Libur"].includes(r?.status)).length,
        jurnal: jurnalArr.length,
        tugas: tugasArr.length,
        dokumentasi: Math.max(dokArr.length, dokColCount),
    };

    const trimAbsen = absenArr.slice(0, 20).map((r) => ({
        date: r?.date || "-",
        timeIn: r?.timeIn || "-",
        status: r?.status || "-",
        loc: r?.locationName || "-",
    }));
    const trimJurnal = jurnalArr.slice(0, 20).map((r) => ({
        title: String(r?.title || "-").slice(0, 140),
        date: r?.date || "-",
        priority: r?.priority || "Sedang",
    }));
    const trimTugas = tugasArr.slice(0, 20).map((r) => ({
        title: String(r?.title || "-").slice(0, 140),
        status: r?.status || "Proses",
        date: r?.date || "-",
        priority: r?.priority || "Sedang",
    }));

    const github = gh
        ? {
              login: gh.login || "mzkyzak",
              name: gh.name || "MZKYZAK",
              repos: gh.public_repos ?? 0,
              followers: gh.followers ?? 0,
              following: gh.following ?? 0,
              bio: String(gh.bio || "Full-Stack & WhatsApp Bot Developer").slice(0, 110),
          }
        : {
              login: "mzkyzak",
              name: "MZKYZAK",
              repos: 18,
              followers: 14,
              following: 8,
              bio: "Full-Stack, Android & WhatsApp Bot Developer",
          };

    return {
        pklStats,
        absenList: trimAbsen,
        jurnalList: trimJurnal,
        tugasList: trimTugas,
        github,
        fetchedAt: new Date().toLocaleTimeString("id-ID", {
            timeZone: "Asia/Jakarta",
            hour12: false,
        }),
    };
}

/* =========================================================
 * CSS & SVG ICONS (ENTERPRISE HACKER CYAN & NEON)
 * ========================================================= */
const DASH_CSS = `
:root{
  --bg:#070b14;--card:#0e1526;--card2:#131c33;--line:rgba(53,245,255,.16);
  --cy:#35F5FF;--gn:#00FF88;--am:#FF8C00;--rd:#fb7185;--tx:#f1f5f9;--mu:#94a3b8;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;background:var(--bg);color:var(--tx);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px}
.wrap{max-width:430px;margin:0 auto;background:var(--bg);min-height:100%}
.app{display:flex;flex-direction:column;background:radial-gradient(circle at top right,rgba(53,245,255,.08),transparent 45%),var(--bg)}
.topbar{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:rgba(7,11,20,.94);border-bottom:1px solid var(--line);backdrop-filter:blur(10px)}
.brand{display:flex;align-items:center;gap:7px;font-weight:800;font-size:13px;letter-spacing:.3px;color:var(--tx)}
.live-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;font-size:9.5px;font-weight:800;background:rgba(0,255,136,.12);color:var(--gn);border:1px solid rgba(0,255,136,.35)}
.dot{width:6px;height:6px;border-radius:50%;background:var(--gn);box-shadow:0 0 8px var(--gn);animation:pulse 1.5s infinite}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.8)}}
.btn-sync{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:rgba(53,245,255,.1);color:var(--cy);font-size:11px;font-weight:700;cursor:pointer}
.btn-sync:active{transform:scale(.96)}
.content{padding:11px 12px 14px;min-height:300px}
.sub-bar{display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:var(--mu);margin-bottom:10px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:10px}
.card{background:linear-gradient(180deg,rgba(19,28,51,.9),rgba(14,21,38,.95));border:1px solid var(--line);border-radius:12px;padding:10px}
.kpi-top{display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:var(--mu);font-weight:700;margin-bottom:4px}
.kpi-val{font-size:20px;font-weight:900;line-height:1.1;margin-bottom:4px}
.kpi-sub{font-size:10px;color:var(--mu)}
.bar-track{height:5px;background:rgba(255,255,255,.07);border-radius:999px;overflow:hidden;margin-top:6px}
.bar-fill{height:100%;border-radius:999px;transition:width .4s ease}
.sec-title{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:800;color:var(--cy);text-transform:uppercase;letter-spacing:.6px;margin:12px 0 8px}
.sec-title span{color:var(--mu);font-weight:600;font-size:10px;text-transform:none}
.pill-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.pill{padding:6px 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--mu);font-size:11px;font-weight:700;cursor:pointer}
.pill.active{background:rgba(53,245,255,.16);color:var(--cy);border-color:var(--cy)}
.search-box{display:flex;align-items:center;gap:7px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:7px 10px;margin-bottom:10px}
.search-box input{flex:1;background:transparent;border:0;outline:0;color:var(--tx);font-size:12px}
.item{background:var(--card);border:1px solid rgba(148,163,184,.14);border-radius:10px;padding:9px 10px;margin-bottom:7px}
.item-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px}
.item-title{font-size:12px;font-weight:700;color:var(--tx);line-height:1.35}
.item-meta{font-size:10.5px;color:var(--mu);display:flex;gap:8px;flex-wrap:wrap}
.badge{display:inline-block;padding:2px 7px;border-radius:6px;font-size:9.5px;font-weight:800;white-space:nowrap}
.b-gn{background:rgba(0,255,136,.14);color:var(--gn);border:1px solid rgba(0,255,136,.3)}
.b-cy{background:rgba(53,245,255,.14);color:var(--cy);border:1px solid rgba(53,245,255,.3)}
.b-am{background:rgba(255,140,0,.14);color:var(--am);border:1px solid rgba(255,140,0,.3)}
.b-rd{background:rgba(251,113,133,.14);color:var(--rd);border:1px solid rgba(251,113,133,.3)}
.chart-row{display:flex;align-items:center;gap:8px;margin-bottom:7px}
.chart-lbl{width:82px;font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chart-bar-wrap{flex:1;height:10px;background:rgba(255,255,255,.06);border-radius:999px;overflow:hidden}
.chart-bar{height:100%;border-radius:999px}
.chart-num{width:28px;text-align:right;font-size:10.5px;font-weight:800;color:var(--tx)}
.tag-wrap{display:flex;flex-wrap:wrap;gap:5px}
.tag{padding:4px 8px;border-radius:7px;font-size:10.5px;font-weight:700;background:rgba(53,245,255,.08);border:1px solid rgba(53,245,255,.2);color:var(--tx)}
.tabbar{position:sticky;bottom:0;z-index:20;display:grid;grid-template-columns:repeat(4,1fr);background:rgba(7,11,20,.96);border-top:1px solid var(--line);padding:6px 4px}
.tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:6px 4px;border-radius:8px;color:var(--mu);font-size:10px;font-weight:700;cursor:pointer}
.tab.active{color:var(--cy);background:rgba(53,245,255,.1)}
.fi{width:15px;height:15px;pointer-events:none;flex-shrink:0}
.empty{padding:18px;text-align:center;color:var(--mu);font-size:11.5px;background:var(--card);border-radius:10px;border:1px dashed var(--line)}
`.replace(/\s+/g, " ").replace(/\s*([{}:;,])\s*/g, "$1").trim();

const CLIENT_JS = String.raw`(function(){
  'use strict';
  var D = window.__DASH || {};
  var tab = D.startTab || 'dashboard';
  var pklSub = 'absen';
  var query = '';
  var autoSync = true;
  var syncing = false;
  var syncTimer = null;

  function $(id){ return document.getElementById(id); }
  function E(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function decodeFs(v){
    if(!v || typeof v !== 'object') return null;
    if('stringValue' in v) return v.stringValue;
    if('integerValue' in v) return Number(v.integerValue);
    if('doubleValue' in v) return Number(v.doubleValue);
    if('booleanValue' in v) return Boolean(v.booleanValue);
    if('arrayValue' in v) return (v.arrayValue.values || []).map(decodeFs);
    if('mapValue' in v){
      var o = {}, f = v.mapValue.fields || {}, ks = Object.keys(f);
      for(var i=0;i<ks.length;i++) o[ks[i]] = decodeFs(f[ks[i]]);
      return o;
    }
    return null;
  }

  function statusBadge(st){
    var s = String(st || '');
    if(s === 'Hadir' || s === 'Selesai' || s === 'Tuntas') return 'b-gn';
    if(s === 'WFH' || s === 'Terlambat' || s === 'Proses' || s === 'Sedang') return 'b-cy';
    if(s === 'Izin' || s === 'Libur' || s === 'Libur Kerja') return 'b-am';
    return 'b-rd';
  }

  function barChartHtml(rows){
    var max = 1;
    for(var i=0;i<rows.length;i++){ if(rows[i].val > max) max = rows[i].val; }
    var h = '';
    for(var j=0;j<rows.length;j++){
      var r = rows[j];
      var pct = Math.max(4, Math.round((r.val / max) * 100));
      h += '<div class="chart-row">' +
        '<div class="chart-lbl">' + E(r.lbl) + '</div>' +
        '<div class="chart-bar-wrap"><div class="chart-bar" style="width:' + pct + '%;background:' + r.col + '"></div></div>' +
        '<div class="chart-num">' + r.val + '</div></div>';
    }
    return h;
  }

  function syncLive(){
    if(syncing) return;
    syncing = true;
    var sb = $('syncBtn');
    if(sb) sb.textContent = '⏳ Sync...';
    var base = D.fbBase + '/';
    var key = '?key=' + D.fbKey;
    var getJ = function(u){ return fetch(u).then(function(r){ return r.json(); }).catch(function(){ return null; }); };

    Promise.all([
      getJ(base + 'dashboard/absenHistory' + key),
      getJ(base + 'dashboard/jurnalHistory' + key),
      getJ(base + 'dashboard/tugasHistory' + key),
      getJ(base + 'dashboard/dokumentasiHistory' + key),
      getJ(base + 'dokumentasi_pkl' + key),
      getJ('https://api.github.com/users/mzkyzak')
    ]).then(function(res){
      var absenArr = (res[0] && res[0].fields && decodeFs(res[0].fields.data)) || null;
      var jurnalArr = (res[1] && res[1].fields && decodeFs(res[1].fields.data)) || null;
      var tugasArr = (res[2] && res[2].fields && decodeFs(res[2].fields.data)) || null;
      var dokArr = (res[3] && res[3].fields && decodeFs(res[3].fields.data)) || [];
      var dokCol = (res[4] && res[4].documents) ? res[4].documents.length : 0;
      var gh = res[5];

      if(absenArr){
        D.pklStats.absen = absenArr.length;
        D.pklStats.hadir = absenArr.filter(function(r){ return r && (r.status==='Hadir'||r.status==='Terlambat'); }).length;
        D.pklStats.izin = absenArr.filter(function(r){ return r && r.status==='Izin'; }).length;
        D.pklStats.sakit = absenArr.filter(function(r){ return r && r.status==='Sakit'; }).length;
        D.pklStats.wfh = absenArr.filter(function(r){ return r && r.status==='WFH'; }).length;
        D.pklStats.alpa = absenArr.filter(function(r){ return r && r.status==='Alpa'; }).length;
        D.pklStats.libur = absenArr.filter(function(r){ return r && (r.status==='Libur Kerja'||r.status==='Libur'||r.status==='Hari Libur'); }).length;
        D.absenList = absenArr.slice(0, 20).map(function(r){
          return { date: (r&&r.date)||'-', timeIn: (r&&r.timeIn)||'-', status: (r&&r.status)||'-', loc: (r&&r.locationName)||'-' };
        });
      }
      if(jurnalArr){
        D.pklStats.jurnal = jurnalArr.length;
        D.jurnalList = jurnalArr.slice(0, 20).map(function(r){
          return { title: String((r&&r.title)||'-').slice(0,140), date: (r&&r.date)||'-', priority: (r&&r.priority)||'Sedang' };
        });
      }
      if(tugasArr){
        D.pklStats.tugas = tugasArr.length;
        D.tugasList = tugasArr.slice(0, 20).map(function(r){
          return { title: String((r&&r.title)||'-').slice(0,140), status: (r&&r.status)||'Proses', date: (r&&r.date)||'-', priority: (r&&r.priority)||'Sedang' };
        });
      }
      if(res[3] || res[4]){
        D.pklStats.dokumentasi = Math.max(dokArr.length, dokCol, D.pklStats.dokumentasi || 0);
      }
      if(gh && gh.login){
        D.github = {
          login: gh.login,
          name: gh.name || 'MZKYZAK',
          repos: gh.public_repos || 0,
          followers: gh.followers || 0,
          following: gh.following || 0,
          bio: gh.bio || D.github.bio
        };
      }
      var now = new Date();
      D.fetchedAt = String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0') + ':' + String(now.getSeconds()).padStart(2,'0');
    }).finally(function(){
      syncing = false;
      render();
    });
  }

  function renderDashboard(){
    var pm = D.portfolio;
    var pk = D.pklStats;
    var gh = D.github;
    var hadirPct = pk.absen ? Math.round((pk.hadir / pk.absen) * 100) : 0;

    var h = '<div class="sub-bar"><span>🔥 Firebase Read-Only · @' + E(gh.login) + '</span><span>Update: ' + E(D.fetchedAt) + '</span></div>';

    h += '<div class="grid2">' +
      '<div class="card"><div class="kpi-top"><span>📂 Total Proyek</span><span style="color:var(--cy)">Portofolio</span></div><div class="kpi-val" style="color:var(--cy)">' + pm.totalProyek + '</div><div class="kpi-sub">Web, Mobile & Game 2D/3D</div><div class="bar-track"><div class="bar-fill" style="width:92%;background:var(--cy)"></div></div></div>' +
      '<div class="card"><div class="kpi-top"><span>🏆 Sertifikat</span><span style="color:var(--am)">Terverifikasi</span></div><div class="kpi-val" style="color:var(--am)">' + pm.totalSertifikat + '</div><div class="kpi-sub">Kompetensi & Pelatihan</div><div class="bar-track"><div class="bar-fill" style="width:85%;background:var(--am)"></div></div></div>' +
      '<div class="card"><div class="kpi-top"><span>⚡ Teknologi</span><span style="color:var(--gn)">Stack</span></div><div class="kpi-val" style="color:var(--gn)">' + pm.totalTools + '</div><div class="kpi-sub">' + pm.totalOS + ' OS · ' + pm.totalDesign + ' Design Tools</div><div class="bar-track"><div class="bar-fill" style="width:88%;background:var(--gn)"></div></div></div>' +
      '<div class="card"><div class="kpi-top"><span>📅 Absensi PKL</span><span style="color:var(--gn)">' + hadirPct + '% Hadir</span></div><div class="kpi-val" style="color:#38bdf8">' + pk.absen + '</div><div class="kpi-sub">' + pk.jurnal + ' Jurnal · ' + pk.tugas + ' Tugas</div><div class="bar-track"><div class="bar-fill" style="width:' + hadirPct + '%;background:var(--gn)"></div></div></div>' +
      '</div>';

    h += '<div class="sec-title">Statistik Kehadiran PKL <span>Live Firestore</span></div>';
    h += '<div class="card">' + barChartHtml([
      { lbl: 'Hadir', val: pk.hadir, col: '#00FF88' },
      { lbl: 'WFH', val: pk.wfh, col: '#35F5FF' },
      { lbl: 'Izin', val: pk.izin, col: '#FF8C00' },
      { lbl: 'Sakit', val: pk.sakit, col: '#fb7185' },
      { lbl: 'Libur', val: pk.libur, col: '#94a3b8' },
      { lbl: 'Alpa', val: pk.alpa, col: '#ef4444' }
    ]) + '</div>';

    h += '<div class="sec-title">Aktivitas Terbaru <span>Absen & Jurnal</span></div>';
    var latestAbs = D.absenList[0];
    var latestJur = D.jurnalList[0];
    var latestTgs = D.tugasList[0];
    if(latestAbs){
      h += '<div class="item"><div class="item-head"><div class="item-title">📍 Absen: ' + E(latestAbs.date) + '</div><span class="badge ' + statusBadge(latestAbs.status) + '">' + E(latestAbs.status) + '</span></div><div class="item-meta"><span>⏰ ' + E(latestAbs.timeIn) + '</span><span>📌 ' + E(latestAbs.loc) + '</span></div></div>';
    }
    if(latestJur){
      h += '<div class="item"><div class="item-head"><div class="item-title">📝 ' + E(latestJur.title) + '</div><span class="badge b-cy">Jurnal</span></div><div class="item-meta"><span>📅 ' + E(latestJur.date) + '</span><span>⚡ ' + E(latestJur.priority) + '</span></div></div>';
    }
    if(latestTgs){
      h += '<div class="item"><div class="item-head"><div class="item-title">✅ ' + E(latestTgs.title) + '</div><span class="badge ' + statusBadge(latestTgs.status) + '">' + E(latestTgs.status) + '</span></div><div class="item-meta"><span>📅 ' + E(latestTgs.date) + '</span></div></div>';
    }
    return h;
  }

  function renderPortfolio(){
    var pm = D.portfolio;
    var gh = D.github;
    var q = query.trim().toLowerCase();

    var h = '<div class="card" style="margin-bottom:10px">' +
      '<div class="item-head"><div><div style="font-weight:800;font-size:14px;color:var(--cy)">🐙 GitHub @' + E(gh.login) + '</div><div style="font-size:11px;color:var(--mu);margin-top:2px">' + E(gh.bio) + '</div></div><span class="badge b-gn">LIVE API</span></div>' +
      '<div class="grid3" style="margin:8px 0 0">' +
      '<div style="background:rgba(255,255,255,.04);padding:7px;border-radius:8px;text-align:center"><div style="font-size:16px;font-weight:900;color:var(--cy)">' + gh.repos + '</div><div style="font-size:9.5px;color:var(--mu)">Repos</div></div>' +
      '<div style="background:rgba(255,255,255,.04);padding:7px;border-radius:8px;text-align:center"><div style="font-size:16px;font-weight:900;color:var(--gn)">' + gh.followers + '</div><div style="font-size:9.5px;color:var(--mu)">Followers</div></div>' +
      '<div style="background:rgba(255,255,255,.04);padding:7px;border-radius:8px;text-align:center"><div style="font-size:16px;font-weight:900;color:var(--am)">' + gh.following + '</div><div style="font-size:9.5px;color:var(--mu)">Following</div></div>' +
      '</div></div>';

    h += '<div class="sec-title">Sertifikat per Bulan <span>Total ' + pm.totalSertifikat + '</span></div>';
    var certRows = pm.certsByMonth.map(function(c){ return { lbl: c.bulan, val: c.jumlah, col: '#35F5FF' }; });
    h += '<div class="card">' + barChartHtml(certRows) + '</div>';

    h += '<div class="sec-title">Daftar Proyek <span>(' + pm.projects.length + ' proyek)</span></div>';
    h += '<div class="search-box"><span>🔍</span><input id="qInput" type="text" placeholder="Cari proyek mzkyzak..." value="' + E(query) + '"></div>';
    var filtered = pm.projects.filter(function(p){
      return !q || p.t.toLowerCase().indexOf(q) > -1 || p.d.toLowerCase().indexOf(q) > -1;
    });
    if(!filtered.length){
      h += '<div class="empty">Proyek tidak ditemukan.</div>';
    } else {
      for(var i=0;i<filtered.length;i++){
        var p = filtered[i];
        h += '<div class="item"><div class="item-head"><div class="item-title">' + E(p.t) + '</div><span class="badge b-cy">#' + (i+1) + '</span></div><div class="item-meta"><span>' + E(p.d) + '</span></div></div>';
      }
    }

    h += '<div class="sec-title">Tech Stack & OS <span>' + pm.totalTools + ' Tools</span></div>';
    h += '<div class="card"><div class="tag-wrap">';
    for(var j=0;j<pm.toolsList.length;j++){
      h += '<span class="tag">' + E(pm.toolsList[j]) + '</span>';
    }
    h += '</div></div>';
    return h;
  }

  function renderPKL(){
    var pk = D.pklStats;
    var q = query.trim().toLowerCase();

    var h = '<div class="grid3">' +
      '<div class="card" style="text-align:center"><div style="font-size:18px;font-weight:900;color:var(--gn)">' + pk.hadir + '/' + pk.absen + '</div><div style="font-size:10px;color:var(--mu)">Hadir/Total</div></div>' +
      '<div class="card" style="text-align:center"><div style="font-size:18px;font-weight:900;color:var(--cy)">' + pk.jurnal + '</div><div style="font-size:10px;color:var(--mu)">Jurnal</div></div>' +
      '<div class="card" style="text-align:center"><div style="font-size:18px;font-weight:900;color:var(--am)">' + pk.tugas + '</div><div style="font-size:10px;color:var(--mu)">Tugas (' + pk.dokumentasi + ' Dok)</div></div>' +
      '</div>';

    h += '<div class="pill-row">' +
      '<div class="pill' + (pklSub==='absen'?' active':'') + '" data-pkl="absen">📍 Absen (' + pk.absen + ')</div>' +
      '<div class="pill' + (pklSub==='jurnal'?' active':'') + '" data-pkl="jurnal">📝 Jurnal (' + pk.jurnal + ')</div>' +
      '<div class="pill' + (pklSub==='tugas'?' active':'') + '" data-pkl="tugas">✅ Tugas (' + pk.tugas + ')</div>' +
      '</div>';

    h += '<div class="search-box"><span>🔍</span><input id="qInput" type="text" placeholder="Filter riwayat PKL..." value="' + E(query) + '"></div>';

    var list = pklSub === 'absen' ? D.absenList : (pklSub === 'jurnal' ? D.jurnalList : D.tugasList);
    var filtered = list.filter(function(x){
      if(!q) return true;
      return JSON.stringify(x).toLowerCase().indexOf(q) > -1;
    });
    if(!filtered.length){
      h += '<div class="empty">Tidak ada data cocok.</div>';
    } else {
      for(var i=0;i<filtered.length;i++){
        var it = filtered[i];
        if(pklSub === 'absen'){
          h += '<div class="item"><div class="item-head"><div class="item-title">' + E(it.date) + '</div><span class="badge ' + statusBadge(it.status) + '">' + E(it.status) + '</span></div><div class="item-meta"><span>⏰ ' + E(it.timeIn) + '</span><span>📍 ' + E(it.loc) + '</span></div></div>';
        } else if(pklSub === 'jurnal'){
          h += '<div class="item"><div class="item-head"><div class="item-title">' + E(it.title) + '</div><span class="badge ' + statusBadge(it.priority) + '">' + E(it.priority) + '</span></div><div class="item-meta"><span>📅 ' + E(it.date) + '</span></div></div>';
        } else {
          h += '<div class="item"><div class="item-head"><div class="item-title">' + E(it.title) + '</div><span class="badge ' + statusBadge(it.status) + '">' + E(it.status) + '</span></div><div class="item-meta"><span>📅 ' + E(it.date) + '</span><span>⚡ ' + E(it.priority) + '</span></div></div>';
        }
      }
    }
    return h;
  }

  function renderInfo(){
    var pm = D.portfolio;
    return '<div class="card" style="margin-bottom:10px">' +
      '<div style="font-size:15px;font-weight:900;color:var(--cy);margin-bottom:4px">👨🏻‍💻 MZKYZAK DEVELOPER</div>' +
      '<div style="font-size:11.5px;color:var(--mu);line-height:1.5">Full-Stack Web, Android, AI & WhatsApp Bot Developer. Dashboard ini terhubung langsung ke Firebase Firestore secara <b>READ-ONLY</b> sehingga data asli website tetap 100% aman.</div>' +
      '</div>' +
      '<div class="item"><div class="item-head"><div class="item-title">🔥 Firebase Project</div><span class="badge b-gn">READ-ONLY</span></div><div class="item-meta"><span>' + E(D.fbProject) + '</span></div></div>' +
      '<div class="item"><div class="item-head"><div class="item-title">🔄 Auto-Refresh Real-Time</div><button class="pill' + (autoSync?' active':'') + '" data-act="toggle-auto">' + (autoSync?'ON (15 detik)':'OFF') + '</button></div><div class="item-meta"><span>Sinkronisasi otomatis data Absen, Jurnal, Tugas & GitHub</span></div></div>' +
      '<div class="item"><div class="item-head"><div class="item-title">💻 Sistem Operasi</div><span class="badge b-cy">' + pm.totalOS + ' OS</span></div><div class="item-meta"><span>' + E(pm.osList.join(' · ')) + '</span></div></div>' +
      '<div class="item"><div class="item-head"><div class="item-title">🎨 Desain & Media</div><span class="badge b-am">' + pm.totalDesign + ' Tools</span></div><div class="item-meta"><span>' + E(pm.designList.join(' · ')) + '</span></div></div>';
  }

  function render(){
    var cEl = $('content');
    if(!cEl) return;
    if(tab === 'dashboard') cEl.innerHTML = renderDashboard();
    else if(tab === 'portfolio') cEl.innerHTML = renderPortfolio();
    else if(tab === 'pkl') cEl.innerHTML = renderPKL();
    else cEl.innerHTML = renderInfo();

    var tabs = document.querySelectorAll('.tab');
    for(var i=0;i<tabs.length;i++){
      tabs[i].classList.toggle('active', tabs[i].getAttribute('data-tab') === tab);
    }

    var qIn = $('qInput');
    if(qIn){
      qIn.addEventListener('input', function(){
        query = this.value;
        var pos = this.selectionStart;
        render();
        var nx = $('qInput');
        if(nx){ nx.focus(); try{ nx.setSelectionRange(pos, pos); }catch(e){} }
      });
    }
  }

  document.addEventListener('click', function(e){
    var el = e.target;
    while(el && el.nodeType === 1 && !el.hasAttribute('data-tab') && !el.hasAttribute('data-pkl') && !el.hasAttribute('data-act')){
      el = el.parentElement || el.parentNode;
    }
    if(!el || el.nodeType !== 1) return;

    if(el.hasAttribute('data-tab')){
      tab = el.getAttribute('data-tab');
      query = '';
      render();
      return;
    }
    if(el.hasAttribute('data-pkl')){
      pklSub = el.getAttribute('data-pkl');
      query = '';
      render();
      return;
    }
    var act = el.getAttribute('data-act');
    if(act === 'sync'){
      syncLive();
    } else if(act === 'toggle-auto'){
      autoSync = !autoSync;
      render();
    }
  });

  syncTimer = setInterval(function(){
    if(autoSync) syncLive();
  }, 15000);

  render();
})();`;

/* =========================================================
 * HTML & BAILEYS RICH PAYLOAD BUILDER
 * ========================================================= */
function renderDashboardHtml(payloadData, botName) {
    const jsonSafe = JSON.stringify(payloadData)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026")
        .replace(/\u2028|\u2029/g, "");

    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>MZKYZAK Dashboard - ${botName}</title>
<style>${DASH_CSS}</style>
</head>
<body>
<div class="wrap">
  <div class="app">
    <div class="topbar">
      <div class="brand">
        <span>⚡ MZKYZAK STATS</span>
        <span class="live-pill"><span class="dot"></span>LIVE</span>
      </div>
      <button class="btn-sync" id="syncBtn" data-act="sync">🔄 Sync</button>
    </div>
    <div id="content" class="content"></div>
    <div class="tabbar">
      <div class="tab active" data-tab="dashboard"><span>📊</span><span>Overview</span></div>
      <div class="tab" data-tab="portfolio"><span>📂</span><span>Portofolio</span></div>
      <div class="tab" data-tab="pkl"><span>🔥</span><span>PKL Live</span></div>
      <div class="tab" data-tab="info"><span>⚙️</span><span>Info</span></div>
    </div>
  </div>
</div>
<script>
window.__DASH = ${jsonSafe};
${CLIENT_JS}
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
                            messageText: title || "📊 MZKYZAK · Real-Time Portfolio & PKL Dashboard",
                        },
                    ],
                    unifiedResponse: { data },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedAiBotMessageInfo: { botJid: "867051314767696@bot" },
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
        await sock?.sendMessage?.(m.chat, { react: { text: "📊", key: m.key } });
    } catch { }

    const sub = (args?.[0] || "").toLowerCase();
    let startTab = "dashboard";
    if (sub === "pkl" || sub === "absen" || sub === "jurnal" || sub === "tugas") startTab = "pkl";
    else if (sub === "portfolio" || sub === "proyek" || sub === "github") startTab = "portfolio";
    else if (sub === "info" || sub === "settings" || sub === "profil") startTab = "info";

    const live = await fetchLiveDashboardData();
    const payloadData = {
        startTab,
        fbProject: FB_PROJECT,
        fbBase: FB_BASE,
        fbKey: FB_KEY,
        portfolio: PORTFOLIO_META,
        pklStats: live.pklStats,
        absenList: live.absenList,
        jurnalList: live.jurnalList,
        tugasList: live.tugasList,
        github: live.github,
        fetchedAt: live.fetchedAt,
    };

    const html = renderDashboardHtml(payloadData, botName);
    const relay = sock?.relayMessage || sock?.sock?.relayMessage;
    let sent = false;

    if (relay) {
        try {
            const payload = buildRichHtmlPayload(html, `📊 MZKYZAK DASHBOARD · ${botName}`);
            await relay.call(sock, m.chat, payload, {});
            sent = true;
        } catch (err) {
            console.error("[tentangmzkyzak] relayMessage error:", err.message);
        }
    }

    if (!sent) {
        const pk = live.pklStats;
        const gh = live.github;
        await m.reply(
            `📊 *MZKYZAK REAL-TIME DASHBOARD*\n\n` +
            `📂 *Portofolio:* ${PORTFOLIO_META.totalProyek} Proyek · ${PORTFOLIO_META.totalSertifikat} Sertifikat · ${PORTFOLIO_META.totalTools} Tools\n` +
            `🐙 *GitHub (@${gh.login}):* ${gh.repos} Repos · ${gh.followers} Followers\n` +
            `🔥 *PKL Live (Firebase):*\n` +
            `  • Absen: ${pk.absen} (Hadir: ${pk.hadir}, WFH: ${pk.wfh}, Izin: ${pk.izin}, Sakit: ${pk.sakit})\n` +
            `  • Jurnal: ${pk.jurnal} · Tugas: ${pk.tugas} · Dokumentasi: ${pk.dokumentasi}\n` +
            `⏱️ _Update: ${live.fetchedAt} WIB_`,
        );
    }
}

export { pluginConfig as config, handler };
export default { config: pluginConfig, handler };
