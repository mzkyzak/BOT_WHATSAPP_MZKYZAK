/**
 * plugins/game/tkamateri.js
 * 📚 MZKYZAK TKA MATERI CENTER — Perpustakaan Digital & Modul TKA 2026
 *
 * Standar & Fitur Sesuai tka.js:
 * 1. Tampilan Full & Anti-Cutoff di WhatsApp WebView (Container stabil & responsif)
 * 2. Menu 5 Mapel Berjejer Rapi (3 Wajib, 2 Pilihan) dengan Badge Status Asli:
 *    - [📐 MTK] ➔ Badge: ✅ 20 Modul
 *    - [📘 B.INDO] ➔ Badge: ✅ 29 Modul
 *    - [🌐 B.ING] ➔ Badge: ⏳ Kosong
 *    - [🛡️ KIK] ➔ Badge: ⏳ Kosong
 *    - [💻 PPLG] ➔ Badge: ⏳ Kosong
 * 3. Dialog Konfirmasi "Apakah yakin mulai belajar?" sebelum masuk ruang belajar
 * 4. Ruang Belajar:
 *    - Jika kosong: Efek BLUR dengan pesan "Materi belum tersedia. Silakan tunggu materi ditambahkan."
 *    - Jika ada materi: Rak buku modul digital + pencarian + halaman detail modul + Drive link
 * 5. Ringan & Cepat (Payload terkompresi anti-truncate di Baileys)
 * 6. Detail modul = HALAMAN IN-FLOW (#scrDetail), bukan overlay position:fixed,
 *    karena iframe WebView WhatsApp membuat fixed overlay tampil gelap/kosong.
 */

import { AIRich } from "mzkyzak";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../src/data/tka");
const ROOT_DIR = path.resolve(__dirname, "../..");

// AMBIL FILE preview.html (web TKA MATERI LENGKAP SIAP BACA) DI ROOT REPO
// Prioritas utama untuk di-forward sebagai dokumen ke WA.
function loadPreviewHtml() {
  try {
    const fp = path.join(ROOT_DIR, "preview.html");
    if (!fs.existsSync(fp)) return null;
    const raw = fs.readFileSync(fp, "utf8");
    return raw && raw.includes("MZKYZAK TKA MATERI") ? raw : null;
  } catch {
    return null;
  }
}

// 5 MATA PELAJARAN TKA MATERI 2026
const SUBJECTS = [
  {
    id: "mtk",
    label: "Matematika",
    short: "MTK",
    icon: "📐",
    color: "#9b59b6",
    accent: "#a29bfe",
    file: "materi_mtk.json",
    folder: "https://drive.google.com/drive/folders/1jT5wbs4PVgK2dgQ1vodwcGjbgxLj3u2v",
    cat: "wajib",
    catLabel: "Wajib",
    desc: "Aljabar, Geometri, Trigonometri, Deret, Fungsi & Kalkulus Dasar"
  },
  {
    id: "bindo",
    label: "Bahasa Indonesia",
    short: "B. Indo",
    icon: "📘",
    color: "#e74c3c",
    accent: "#ff6b6b",
    file: "materi_bindo.json",
    folder: "https://drive.google.com/drive/folders/1dg3tZKS_bFnWfqH2iE92gmipBv8r77ze",
    cat: "wajib",
    catLabel: "Wajib",
    desc: "Laporan Observasi, Teks Eksposisi, Anekdot, Negosiasi & Wacana"
  },
  {
    id: "bing",
    label: "Bahasa Inggris",
    short: "B. Ing",
    icon: "🌐",
    color: "#3498db",
    accent: "#74b9ff",
    file: "materi_bing.json",
    folder: "https://drive.google.com/drive/folders/1k4NH28Eq8yvWp1I-15V2KSgM1qH5YKNU",
    cat: "wajib",
    catLabel: "Wajib",
    desc: "Reading Comprehension, Grammar, Vocabulary & Analytical Texts"
  },
  {
    id: "kik",
    label: "KIK",
    short: "KIK",
    icon: "🛡️",
    color: "#e67e22",
    accent: "#fdcb6e",
    file: "materi_kik.json",
    folder: "https://drive.google.com/drive/folders/1spf3OteL2D161InP8WaA1eMJoTNKMyqd",
    cat: "pilihan",
    catLabel: "Pilihan",
    desc: "Kreatif Inovasi & Kewirausahaan (PKK) — Mutu, Produksi & HaKI"
  },
  {
    id: "pplg",
    label: "PPLG",
    short: "PPLG",
    icon: "💻",
    color: "#27ae60",
    accent: "#55efc4",
    file: "materi_pplg.json",
    folder: "",
    cat: "pilihan",
    catLabel: "Pilihan",
    desc: "Pengembangan Perangkat Lunak & Gim — Pemrograman, Database & OOP"
  }
];

// LOAD BANK MATERI DARI FILE JSON
function loadMateriBank(subjectId) {
  try {
    const sub = SUBJECTS.find(s => s.id === subjectId);
    if (!sub) return [];
    const fp = path.join(DATA_DIR, sub.file);
    if (!fs.existsSync(fp)) return [];
    const content = fs.readFileSync(fp, "utf8").trim();
    if (!content) return [];
    const parsed = JSON.parse(content);
    const list = Array.isArray(parsed) ? parsed : (parsed?.materi || parsed?.data || []);
    return list.filter(m => m && (m.judul || m.title));
  } catch {
    return [];
  }
}

// EKSTRAKSI FILE ID GOOGLE DRIVE
function driveIdOf(m) {
  const src = m.gambar || m.url || m.unduh || "";
  const match = /id=([0-9A-Za-z_-]{10,})/.exec(src) || /\/file\/d\/([0-9A-Za-z_-]{10,})/.exec(src);
  return match ? match[1] : "";
}

// KOMPRESI ENTRI MATERI AGAR PAYLOAD HTML SANGAT RINGAN & TIDAK TERPOTONG
function compactMateri(m, subId) {
  const c = {
    i: m.id || `${subId}-${Math.random().toString(36).substring(2, 7)}`,
    j: m.judul || m.title || "Modul Materi",
    t: m.tipe || "pdf",
    f: driveIdOf(m)
  };
  if (m.isi) c.s = m.isi;
  if (m.deskripsi) c.d = m.deskripsi;
  return c;
}

// GENERATE HTML WEBSITES TKA MATERI DENGAN DESAIN PERSIS STANDAR TKA.JS
function generateMateriHTML(defaultPlayerName = "Pelajar", initialSubId = "") {
  const allBanks = {};
  SUBJECTS.forEach(s => {
    allBanks[s.id] = loadMateriBank(s.id).map(m => compactMateri(m, s.id));
  });

  const subjectsMeta = SUBJECTS.map(s => {
    const total = (allBanks[s.id] || []).length;
    return {
      id: s.id,
      label: s.label,
      short: s.short,
      icon: s.icon,
      folder: s.folder,
      cat: s.cat,
      catLabel: s.catLabel,
      desc: s.desc,
      hasBank: total > 0,
      total: total
    };
  });

  const wajibButtonsHTML = subjectsMeta.filter(s => s.cat === "wajib").map((s, idx) => {
    const fullSpan = (idx === 2) ? 'style="grid-column:1/-1"' : '';
    const bClass = s.hasBank ? 'ready' : 'empty';
    const badgeText = s.hasBank ? `✅ ${s.total} Modul` : `⏳ Kosong`;
    return `
      <button class="subj-btn ${bClass}" ${fullSpan} type="button" data-act="prompt" data-sub="${s.id}" onclick="window.tkamateri && window.tkamateri.selectSubject('${s.id}')">
        <span class="sico">${s.icon}</span>
        <div class="sname">${s.label}</div>
        <div class="sinfo">${s.desc}</div>
        <div class="sbadge">${badgeText}</div>
      </button>`;
  }).join("");

  const pilihanButtonsHTML = subjectsMeta.filter(s => s.cat === "pilihan").map(s => {
    const bClass = s.hasBank ? 'ready' : 'empty';
    const badgeText = s.hasBank ? `✅ ${s.total} Modul` : `⏳ Kosong`;
    return `
      <button class="subj-btn ${bClass}" type="button" data-act="prompt" data-sub="${s.id}" onclick="window.tkamateri && window.tkamateri.selectSubject('${s.id}')">
        <span class="sico">${s.icon}</span>
        <div class="sname">${s.label}</div>
        <div class="sinfo">${s.desc}</div>
        <div class="sbadge">${badgeText}</div>
      </button>`;
  }).join("");

  const initialMenuHTML = `
    <div id="menuScreen">
      <div class="menu-hero">
        <span class="big-icon">📚</span>
        <h1>MZKYZAK TKA MATERI 2026</h1>
        <p>Pilih Mata Pelajaran untuk Membaca Modul & Buku Digital</p>
      </div>

      <div class="cat-label"><span class="cat-wajib">WAJIB</span> MATA PELAJARAN UTAMA</div>
      <div class="subj-grid">
        ${wajibButtonsHTML}
      </div>

      <div class="cat-label" style="margin-top:14px"><span class="cat-pilihan">PILIHAN</span> JURUSAN KEJURUAN</div>
      <div class="subj-grid">
        ${pilihanButtonsHTML}
      </div>
    </div>`;

  let preRenderedRoomHTML = "";
  let initialContextLabel = "Menu";

  const targetSub = subjectsMeta.find(s => s.id === (initialSubId || "mtk"));
  if (targetSub) {
    if (initialSubId) initialContextLabel = targetSub.short;
    const list = allBanks[targetSub.id] || [];
    let roomHTML = `
      <div class="room-bar">
        <button class="back-btn" type="button" data-act="back" onclick="window.tkamateri && window.tkamateri.backToMenu()">◀ Menu</button>
        <input class="search-input" id="inpQ" type="text" placeholder="🔍 Cari modul ${targetSub.label}..." value="">
      </div>`;

    if (!targetSub.hasBank || list.length === 0) {
      roomHTML += `
        <div class="blur-box">
          <div class="blur-bg"><div class="blur-item"></div><div class="blur-item"></div><div class="blur-item"></div></div>
          <div class="blur-content">
            <div class="blur-ico">⏳</div>
            <div class="blur-title">Materi Belum Tersedia</div>
            <div class="blur-text">Materi belum tersedia. Silakan tunggu materi ditambahkan.</div>
            <button class="back-btn" type="button" data-act="back" onclick="window.tkamateri && window.tkamateri.backToMenu()" style="padding:10px 18px">◀ Pilih Mapel Lain</button>
          </div>
        </div>`;
    } else {
      roomHTML += `
        <div style="font-size:12px;font-weight:900;color:#38bdf8;margin:8px 0 10px">${targetSub.icon} Modul ${targetSub.label} (${list.length} Tampil)</div>
        <div class="book-grid">`;
      list.forEach((m, idx) => {
        const tag = `MODUL #${idx + 1}`;
        const cover = m.f ? `<img class="cover-img" loading="lazy" src="https://drive.google.com/thumbnail?id=${m.f}&sz=w1000" alt="">` : "";
        roomHTML += `
          <div class="book-card" data-act="detail" data-sub="${targetSub.id}" data-mid="${m.i}">
            <div class="book-thumb-box">
              <span class="book-thumb-emoji">${targetSub.icon}</span>
              ${cover}
              <span class="book-tag">${tag}</span>
            </div>
            <div class="book-body">
              <div class="book-title">${m.j}</div>
              <div class="book-action">📖 Baca Modul ➔</div>
            </div>
          </div>`;
      });
      roomHTML += `</div>`;
    }
    preRenderedRoomHTML = roomHTML;
  }

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0a0a1a">
<title>📚 MZKYZAK TKA MATERI</title>
<style>
:root{
  --bg:#0a0a1a;--bg2:#12103a;--bg3:#1a1a2e;
  --card-bg:linear-gradient(180deg,#1c2040,#0d1025);
  --border:rgba(255,255,255,.1);--border2:rgba(255,255,255,.18);
  --txt:#f2f6ff;--dim:#93a2b8;
  --green:#34d399;--red:#f87171;--yellow:#fde047;--blue:#58a6ff;--purple:#a78bfa;--cyan:#06b6d4;
}
*{
  margin:0;padding:0;box-sizing:border-box;
  -webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;
  -webkit-user-select:none;user-select:none;
}
input,textarea{
  -webkit-user-select:text!important;user-select:text!important;
}
html,body{
  min-height:100%;
  height:auto;
  background:radial-gradient(760px 430px at 50% -8%,#1c2f47 0%,#0a1220 58%,#05080e 100%);
  color:var(--txt);
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;
  overflow-x:hidden;
  overflow-y:auto;
  -webkit-overflow-scrolling:touch;
}
body{
  display:flex;justify-content:center;align-items:flex-start;
  padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
  touch-action:manipulation;
}
.app{
  width:min(100%,560px);
  margin:0 auto;
  box-sizing:border-box;
}
@keyframes cabAmbient{
  0%,100%{border-color:rgba(6,182,212,0.45);box-shadow:0 0 25px rgba(6,182,212,0.18),0 30px 80px rgba(0,0,0,.85)}
  50%{border-color:rgba(217,70,239,0.45);box-shadow:0 0 25px rgba(217,70,239,0.18),0 30px 80px rgba(0,0,0,.85)}
}
.cab{
  position:relative;width:100%;box-sizing:border-box;
  background:linear-gradient(180deg,#1e293b,#0b111a);
  border:1.5px solid rgba(6,182,212,0.45);
  border-radius:20px;
  padding:12px;
  box-shadow:0 30px 80px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.1);
  animation:cabAmbient 6s ease-in-out infinite;
}

/* HEADER IDENTIK TKA.JS */
.hd{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  background:#0b1119;border:1px solid #2b3d50;border-radius:14px;
  padding:9px 12px;margin-bottom:12px;
}
.hd-left{display:flex;align-items:center;gap:10px;min-width:0}
.hd-ico{
  width:40px;height:40px;flex:none;display:grid;place-items:center;
  border-radius:11px;background:linear-gradient(150deg,#3b5265,#17222c);
  border:1.5px solid #00f0ff;font-size:20px;
  box-shadow:0 0 14px rgba(0,240,255,.3);
}
.hd-title{
  font-size:15px;font-weight:900;letter-spacing:.4px;
  background:linear-gradient(180deg,#fff4d2,#00f0ff 58%,#0284c7);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-fill-color:transparent;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.hd-sub{font-size:10px;color:var(--dim);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hd-right{text-align:right;font-size:11px;color:var(--dim);flex:none}
.hd-right b{display:block;color:#38bdf8;font-size:12px;font-weight:900}

/* MENU HERO */
.menu-hero{text-align:center;padding:8px 0 12px}
.menu-hero .big-icon{font-size:36px;line-height:1;margin-bottom:4px;display:block}
.menu-hero h1{font-size:17px;font-weight:900;color:#fff;letter-spacing:.4px}
.menu-hero p{font-size:11.5px;color:var(--dim);margin-top:3px}

/* LABEL KATEGORI */
.cat-label{
  display:flex;align-items:center;gap:6px;
  font-size:11px;font-weight:900;letter-spacing:.5px;
  color:var(--dim);text-transform:uppercase;margin:12px 0 8px;
}
.cat-wajib{background:rgba(231,76,60,.2);color:#ff6b6b;border:1px solid rgba(231,76,60,.4);padding:2px 8px;border-radius:6px;font-size:9.5px}
.cat-pilihan{background:rgba(39,174,96,.2);color:#55efc4;border:1px solid rgba(39,174,96,.4);padding:2px 8px;border-radius:6px;font-size:9.5px}

/* GRID TOMBOL 5 MAPEL IDENTIK TKA.JS */
.subj-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:6px}
.subj-btn{
  background:linear-gradient(180deg,#20303f,#101822);
  border:1.5px solid #33465a;border-radius:14px;padding:12px 10px;
  text-align:left;cursor:pointer;touch-action:manipulation;
  box-shadow:0 4px 0 #0a0f15,inset 0 1px 0 rgba(255,255,255,.08);
  transition:transform .08s ease,border-color .15s ease;
  position:relative;overflow:hidden;
  font-family:inherit;
  display:flex;flex-direction:column;
}
.subj-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #0a0f15}
.subj-btn.ready{border-color:#00f0ff;box-shadow:0 4px 0 #0a0f15,0 0 12px rgba(0,240,255,.15)}
.subj-btn.empty{border-color:#3a4b60;opacity:.78}
.subj-btn .sico{font-size:24px;line-height:1;display:block;margin-bottom:6px}
.subj-btn .sname{font-size:13.5px;font-weight:900;color:#fff;line-height:1.2}
.subj-btn .sinfo{font-size:10px;color:var(--dim);margin-top:3px;line-height:1.3}
.subj-btn .sbadge{
  font-size:9px;font-weight:900;letter-spacing:.3px;
  margin-top:8px;display:inline-block;padding:3px 8px;border-radius:6px;
  background:#0b1119;color:#fde047;border:1px solid #2b3d50;
  width:fit-content;
}
.subj-btn.ready .sbadge{color:#34d399;border-color:rgba(52,211,153,.4);background:rgba(52,211,153,.1)}
.subj-btn.empty .sbadge{color:#fbbf24;border-color:rgba(251,191,36,.4);background:rgba(251,191,36,.1)}

/* ═══ SCENE SWITCHING IDENTIK TKA.JS ═══ */
.scr{display:none}
.scr.on{display:block}

/* CEGAH ELEMEN ANAK MEMBLOKIR SENTUHAN DI WEBVIEW WHATSAPP */
.subj-btn, .opt, .btn, .back-btn, .book-card, .act-link {
  cursor: pointer !important;
  touch-action: manipulation !important;
  pointer-events: auto !important;
  -webkit-tap-highlight-color: rgba(0, 240, 255, 0.25) !important;
}
.subj-btn *, .subj-btn > *, .book-card *, .book-card > *, .back-btn *, .back-btn > * {
  pointer-events: none !important;
}
.act-link {
  pointer-events: auto !important;
}

/* RUANG BELAJAR MATERI */
.room-bar{display:flex;align-items:center;gap:8px;margin-bottom:12px}
.back-btn{
  flex:none;background:#0b1119;border:1px solid #2b3d50;border-radius:12px;
  color:#fff;padding:9px 12px;font-size:12.5px;font-weight:900;cursor:pointer;
  display:flex;align-items:center;gap:5px;
}
.back-btn:active{transform:scale(.96)}
.search-input{
  flex:1;background:#0b1119;border:1px solid #2b3d50;border-radius:12px;
  padding:9px 12px;color:#fff;font-size:12.5px;outline:none;font-family:inherit;
}
.search-input:focus{border-color:#00f0ff}

/* RAK BUKU & KARTU NOVEL DIGITAL */
.book-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.book-card{
  background:linear-gradient(180deg,#1c2638,#0d1422);
  border:1px solid #26384f;border-radius:14px;overflow:hidden;
  cursor:pointer;display:flex;flex-direction:column;transition:transform .12s ease;
}
.book-card:active{transform:scale(.97)}
/* COVER TANPA GAMBAR: selalu ada gradien + emoji, jadi kartu tidak pernah tampak kosong */
.book-thumb-box{width:100%;aspect-ratio:3/4;position:relative;overflow:hidden;display:grid;place-items:center;background:linear-gradient(150deg,#2b3f63,#141d33 55%,#0b1120)}
.book-thumb-emoji{font-size:46px;line-height:1;position:relative;z-index:1;filter:drop-shadow(0 4px 10px rgba(0,0,0,.55))}
.cover-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:2}
.book-tag{position:absolute;top:6px;left:6px;background:rgba(11,17,25,.88);border:1px solid rgba(255,255,255,.15);padding:2px 6px;border-radius:5px;font-size:9px;font-weight:900;color:#fde047}
.book-body{padding:8px;display:flex;flex-direction:column;gap:3px;flex:1}
.book-title{font-size:12px;font-weight:800;color:#fff;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.book-action{font-size:10px;color:#00f0ff;font-weight:800;margin-top:auto;padding-top:4px}

/* BLUR CONTAINER JIKA MATERI KOSONG */
.blur-box{position:relative;border-radius:16px;overflow:hidden;padding:36px 14px;text-align:center;background:#0d1422;border:1px solid #26384f}
.blur-bg{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;filter:blur(8px);opacity:.2;pointer-events:none}
.blur-item{aspect-ratio:3/4;background:#1e293b;border-radius:10px}
.blur-content{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center}
.blur-ico{font-size:42px;margin-bottom:10px}
.blur-title{font-size:16px;font-weight:900;color:#fef08a;margin-bottom:6px}
.blur-text{font-size:13px;font-weight:700;color:#f1f5f9;line-height:1.45;max-width:400px;margin-bottom:14px}

/* ═══ HALAMAN DETAIL MODUL (INLINE SCREEN, BUKAN OVERLAY FIXED) ═══
   WhatsApp WebView merender HTML ini di dalam iframe. position:fixed + inset:0
   membuat konten overlay jatuh ke luar area tampil (layar jadi gelap kosong).
   Karena itu detail modul dirender sebagai .scr biasa seperti scrRoom. */
#scrDetail.on{display:block}
.detail-bar{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.detail-title{font-size:14.5px;font-weight:900;color:#fff;line-height:1.3;flex:1;min-width:0}
.detail-meta{font-size:11px;font-weight:900;color:#93a2b8;background:#0b1119;border:1px solid #1e2c45;border-radius:8px;padding:4px 9px;flex:none;margin-left:auto}
.detail-cover{width:100%;aspect-ratio:16/9;position:relative;overflow:hidden;border-radius:16px;border:1px solid #1e2c45;display:grid;place-items:center;margin-bottom:10px;background:linear-gradient(150deg,#2b3f63,#141d33 55%,#0b1120)}
.detail-emoji{font-size:64px;line-height:1;position:relative;z-index:1;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6))}
.detail-cover .cover-img{border-radius:16px}
.detail-desc{font-size:12px;color:#cbd5e1;line-height:1.45;background:#0b1119;padding:10px;border-radius:10px;border:1px solid #1e2c45;margin-bottom:10px}
.detail-note{font-size:11.5px;color:#fbbf24;background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.3);border-radius:10px;padding:9px 11px;line-height:1.4;margin-bottom:10px}
.novel-read{
  background:#090e18;border:1.5px solid #1e2c42;border-radius:14px;
  padding:16px 14px;font-size:13px;line-height:1.7;color:#e2e8f0;
  margin-bottom:12px;word-break:break-word;
}
.novel-read h2{font-size:15px;font-weight:900;color:#38bdf8;margin:16px 0 8px;padding-bottom:5px;border-bottom:1px solid #1e2c45}
.novel-read h3{font-size:13.5px;font-weight:800;color:#a5f3fc;margin:12px 0 6px}
.novel-read strong{color:#fff;font-weight:800}
.novel-read em{color:#fde047;font-style:italic}
.novel-read hr{border:none;border-top:1px solid #1e2c45;margin:16px 0}
.novel-read blockquote{border-left:3px solid #00f0ff;background:rgba(0,240,255,.06);padding:8px 12px;margin:10px 0;border-radius:0 8px 8px 0;color:#bae6fd}
.novel-read pre{background:#030712;border:1px solid #1f2937;border-radius:10px;padding:12px;overflow-x:auto;margin:10px 0}
.novel-read code{background:rgba(56,189,248,.12);color:#38bdf8;padding:2px 6px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px}
.novel-read pre code{background:transparent;padding:0;color:#67e8f9;font-size:12px}
.novel-read svg{max-width:100%;height:auto}

/* Diagram & Flowchart Visual Helpers */
.novel-read .flex{display:flex}
.novel-read .flex-col{flex-direction:column}
.novel-read .items-center{align-items:center}
.novel-read .justify-center{justify-content:center}
.novel-read .justify-between{justify-content:space-between}
.novel-read .space-y-4 > * + *{margin-top:1rem}
.novel-read .space-y-2 > * + *{margin-top:0.5rem}
.novel-read .space-y-1 > * + *{margin-top:0.25rem}
.novel-read .gap-4{gap:1rem}
.novel-read .gap-6{gap:1.5rem}
.novel-read .grid{display:grid}
.novel-read .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.novel-read .inline-block{display:inline-block}
.novel-read .align-middle{vertical-align:middle}
.novel-read .rounded-2xl{border-radius:16px}
.novel-read .rounded-xl{border-radius:12px}
.novel-read .rounded-lg{border-radius:8px}
.novel-read .rounded-full{border-radius:9999px}
.novel-read .rounded-br-lg{border-bottom-right-radius:8px}
.novel-read .rounded-bl-lg{border-bottom-left-radius:8px}
.novel-read .relative{position:relative}
.novel-read .absolute{position:absolute}
.novel-read .shadow-inner{box-shadow:inset 0 2px 4px 0 rgba(0,0,0,0.6)}
.novel-read .text-cyan-400{color:#22d3ee}
.novel-read .text-cyan-300{color:#67e8f9}
.novel-read .text-emerald-400{color:#34d399}
.novel-read .text-amber-400{color:#fbbf24}
.novel-read .text-purple-400{color:#c084fc}
.novel-read .text-purple-300{color:#d8b4fe}
.novel-read .text-rose-400{color:#fb7185}
.novel-read .text-rose-300{color:#fda4af}
.novel-read .text-slate-100{color:#f1f5f9}
.novel-read .text-slate-300{color:#cbd5e1}
.novel-read .bg-slate-900\/50{background-color:rgba(15,23,42,0.6)}
.novel-read .border-slate-700\/50{border-color:rgba(51,65,85,0.6)}
.novel-read .border-cyan-500{border-color:#06b6d4}
.novel-read .bg-cyan-500\/10{background-color:rgba(6,182,212,0.12)}
.novel-read .border-emerald-500{border-color:#10b981}
.novel-read .bg-emerald-500\/10{background-color:rgba(16,185,129,0.12)}
.novel-read .border-amber-500{border-color:#f59e0b}
.novel-read .bg-amber-500\/10{background-color:rgba(245,158,11,0.12)}
.novel-read .border-purple-500{border-color:#a855f7}
.novel-read .bg-purple-500\/10{background-color:rgba(168,85,247,0.12)}
.novel-read .border-rose-500{border-color:#f43f5e}
.novel-read .bg-rose-500\/10{background-color:rgba(244,63,94,0.12)}
.novel-read .bg-slate-600{background-color:#475569}
.novel-read .border-slate-600{border-color:#475569}
.novel-read .border-2{border-width:2px;border-style:solid}
.novel-read .border-r-2{border-right-width:2px;border-right-style:solid}
.novel-read .border-b-2{border-bottom-width:2px;border-bottom-style:solid}
.novel-read .border-t-2{border-top-width:2px;border-top-style:solid}
.novel-read .border-l-2{border-left-width:2px;border-left-style:solid}
.novel-read .rotate-45{transform:rotate(45deg)}
.novel-read .font-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace}
.novel-read .font-sans{font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
.novel-read .font-bold{font-weight:700}

/* ═══ E-BOOK DIGITAL READER STYLES ═══ */
.book-reader-header{
  background:linear-gradient(180deg,#131f33,#0a111e);
  border:1.5px solid #1e2c45;border-radius:14px;
  padding:14px;margin-bottom:12px;
}
.book-reader-header .book-badge{
  font-size:10px;font-weight:900;letter-spacing:.6px;
  color:#38bdf8;background:rgba(56,189,248,.12);
  border:1px solid rgba(56,189,248,.3);padding:3px 8px;border-radius:6px;
  display:inline-block;margin-bottom:8px;
}
.book-reader-header h1{
  font-size:15.5px;font-weight:900;color:#fff;line-height:1.35;margin-bottom:6px;
}
.book-reader-header .book-sub-meta{
  font-size:11px;color:#94a3b8;display:flex;align-items:center;gap:6px;flex-wrap:wrap;
}

/* EXAM CARDS & KASUS NYATA */
.exam-card{
  background:linear-gradient(180deg,#0f172a,#020617);
  border:1.5px solid #334155;border-radius:14px;
  padding:14px;margin:16px 0;box-shadow:0 6px 16px rgba(0,0,0,.4);
}
.exam-header{
  display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:10px;
  padding-bottom:8px;border-bottom:1px solid #1e293b;
}
.exam-pill{
  font-size:10.5px;font-weight:900;color:#fde047;background:rgba(253,224,71,.12);
  border:1px solid rgba(253,224,71,.3);padding:2px 8px;border-radius:6px;
}
.exam-topic{font-size:10.5px;font-weight:800;color:#38bdf8}
.exam-diagram{
  margin:10px 0;border-radius:10px;overflow:hidden;border:1px solid #1e293b;
  background:#020617;text-align:center;
}
.exam-diagram img{
  max-width:100%;height:auto;display:block;margin:0 auto;border-radius:8px;
}
.exam-qtext{
  font-size:13px;color:#f1f5f9;line-height:1.6;margin-bottom:12px;font-weight:500;
}
.exam-options{
  display:flex;flex-direction:column;gap:6px;margin-bottom:12px;
}
.exam-opt{
  font-size:12px;padding:8px 10px;border-radius:8px;background:#1e293b44;
  border:1px solid #334155;color:#cbd5e1;line-height:1.4;display:flex;align-items:flex-start;gap:6px;
}
.exam-opt.correct{
  background:rgba(16,185,129,.12);border-color:#10b981;color:#6ee7b7;font-weight:700;
}
.opt-badge-correct{
  background:#10b981;color:#022c22;font-size:9.5px;font-weight:900;
  padding:1px 6px;border-radius:4px;margin-left:auto;flex:none;
}
.exam-solution{
  background:#09121f;border:1px solid #1e3a5f;border-radius:10px;padding:12px;margin-top:10px;
}
.solution-title{
  font-size:12px;font-weight:900;color:#38bdf8;margin-bottom:6px;display:flex;align-items:center;gap:6px;
}
.solution-text{
  font-size:12px;color:#94a3b8;line-height:1.55;
}

/* ═══ CVE & HACKING ALERT CARDS ═══ */
.cve-box{
  background:linear-gradient(180deg,#1c0e12,#090305);
  border:1.5px solid #ef4444;border-radius:14px;
  padding:14px;margin:16px 0;box-shadow:0 0 20px rgba(239,68,68,.15);
}
.cve-header{
  display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;
  margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(239,68,68,.3);
}
.cve-id{
  font-size:12px;font-weight:900;color:#f87171;letter-spacing:.5px;
  display:flex;align-items:center;gap:6px;
}
.cvss-score{
  font-size:10px;font-weight:900;padding:2px 8px;border-radius:6px;
  background:#ef4444;color:#fff;letter-spacing:.3px;
}
.cvss-score.critical{background:#dc2626;box-shadow:0 0 10px rgba(220,38,38,.5)}
.cvss-score.high{background:#f97316}
.cve-desc{font-size:12px;color:#fca5a5;line-height:1.6;margin-bottom:10px}
.cve-exploit{
  background:#050102;border:1px solid #7f1d1d;border-radius:8px;
  padding:10px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;
  font-size:11.5px;color:#fecaca;margin-bottom:10px;overflow-x:auto;
}
.cve-mitigation{
  background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.3);
  border-radius:8px;padding:10px;font-size:12px;color:#6ee7b7;line-height:1.5;
}

/* ═══ TOOLS SPOTLIGHT ═══ */
.tool-grid{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:14px 0;
}
.tool-card{
  background:linear-gradient(180deg,#111b2b,#09101d);
  border:1px solid #1e3a5f;border-radius:12px;padding:12px;
}
.tool-top{
  display:flex;align-items:center;gap:8px;margin-bottom:6px;
}
.tool-ico{font-size:20px}
.tool-title{font-size:12.5px;font-weight:900;color:#38bdf8}
.tool-cat{font-size:9.5px;color:#94a3b8;background:#1e293b;padding:1px 6px;border-radius:4px;margin-left:auto}
.tool-desc{font-size:11.5px;color:#cbd5e1;line-height:1.45}
.tool-cmd{
  margin-top:8px;padding:6px 8px;border-radius:6px;background:#030712;
  border:1px solid #1f2937;font-family:ui-monospace,monospace;font-size:11px;color:#a5f3fc;
}

/* ═══ TERMINAL CODE BOX (MAC-STYLE) ═══ */
.terminal-box{
  background:#030712;border:1px solid #1e293b;border-radius:12px;
  overflow:hidden;margin:14px 0;box-shadow:0 8px 24px rgba(0,0,0,.6);
}
.terminal-bar{
  background:#0f172a;border-bottom:1px solid #1e293b;padding:8px 12px;
  display:flex;align-items:center;gap:6px;
}
.term-dot{width:10px;height:10px;border-radius:50%}
.term-dot.r{background:#ef4444}
.term-dot.y{background:#f59e0b}
.term-dot.g{background:#10b981}
.term-title{font-size:11px;color:#94a3b8;font-family:ui-monospace,monospace;margin-left:8px}
.terminal-body{
  padding:12px;overflow-x:auto;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;
  font-size:12px;line-height:1.6;color:#e2e8f0;
}

.act-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}
.act-link{padding:10px;border-radius:10px;font-size:12px;font-weight:900;text-align:center;text-decoration:none;display:block}
.act-link.drive{background:linear-gradient(135deg,#00f0ff,#0284c7);color:#03101c}
.act-link.dl{background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff}
.act-link.folder{grid-column:1/-1;background:#0b1119;border:1px solid #2b3d50;color:#fff}

.ft{margin-top:12px;text-align:center;font-size:10.5px;color:var(--dim)}
</style>
</head>
<body>
<div class="app">
  <div class="cab">
    <!-- HEADER -->
    <div class="hd">
      <div class="hd-left">
        <div class="hd-ico">📚</div>
        <div>
          <div class="hd-title">MZKYZAK TKA MATERI</div>
          <div class="hd-sub">Perpustakaan Digital Modul & Buku TKA 2026</div>
        </div>
      </div>
      <div class="hd-right">
        Peserta<b>${defaultPlayerName}</b>
        <span id="hdCtx" style="color:#00f0ff">${initialContextLabel}</span>
      </div>
    </div>

    <!-- ═══ SCREEN 1: MENU UTAMA 5 MAPEL ═══ -->
    <div id="scrMenu" class="scr ${initialSubId ? '' : 'on'}">
      ${initialMenuHTML}
    </div>

    <!-- ═══ SCREEN 2: RUANG MATERI & MODUL ═══ -->
    <div id="scrRoom" class="scr ${initialSubId ? 'on' : ''}">
      ${preRenderedRoomHTML}
    </div>

    <!-- ═══ SCREEN 3: HALAMAN DETAIL MODUL (in-flow, bukan overlay) ═══ -->
    <div id="scrDetail" class="scr"></div>

    <!-- FOOTER -->
    <div class="ft">
      🎓 MZKYZAK TKA MATERI 2026 • Mode Baca Novel & Modul Digital
    </div>
  </div>
</div>

<script>
(function(){
  var SUBJECTS = ${JSON.stringify(subjectsMeta)};
  var ALL_BANKS = ${JSON.stringify(allBanks)};
  var INITIAL_SUB = ${JSON.stringify(initialSubId)};

  var scrMenu = document.getElementById('scrMenu');
  var scrRoom = document.getElementById('scrRoom');
  var scrDetail = document.getElementById('scrDetail');
  var hdCtx = document.getElementById('hdCtx');

  var currentSubId = INITIAL_SUB || null;
  var qFilter = '';

  function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function thumbUrl(fid){ return 'https://drive.google.com/thumbnail?id='+fid+'&sz=w1000'; }
  function viewUrl(fid){ return 'https://drive.google.com/file/d/'+fid+'/view'; }
  function dlUrl(fid){ return 'https://drive.usercontent.google.com/uc?id='+fid+'&export=download'; }
  function openLink(url){
    try{ if(window.top && window.top !== window){ window.open(url, '_blank'); return; } }catch(e){}
    try{ window.open(url, '_blank'); }catch(e){ location.href = url; }
  }

  function showMenu(){
    currentSubId = null;
    qFilter = '';
    hdCtx.textContent = 'Menu';
    if(scrDetail) scrDetail.classList.remove('on');
    if(scrRoom) scrRoom.classList.remove('on');
    if(scrMenu) scrMenu.classList.add('on');
  }

  function renderRoomContent(s){
    var rawList = ALL_BANKS[s.id] || [];
    var list = rawList.filter(function(m){
      return !qFilter || (m.j && m.j.toLowerCase().indexOf(qFilter.toLowerCase()) > -1);
    });

    var html = '<div class="room-bar">'
      + '<button class="back-btn" type="button" data-act="back" onclick="window.tkamateri && window.tkamateri.backToMenu()">◀ Menu</button>'
      + '<input class="search-input" id="inpQ" type="text" placeholder="🔍 Cari modul ' + esc(s.label) + '..." value="' + esc(qFilter) + '">'
      + '</div>';

    if(!s.hasBank || rawList.length === 0){
      html += '<div class="blur-box">'
        + '<div class="blur-bg"><div class="blur-item"></div><div class="blur-item"></div><div class="blur-item"></div></div>'
        + '<div class="blur-content">'
        + '  <div class="blur-ico">⏳</div>'
        + '  <div class="blur-title">Materi Belum Tersedia</div>'
        + '  <div class="blur-text">Materi belum tersedia. Silakan tunggu materi ditambahkan.</div>'
        + '  <button class="back-btn" type="button" data-act="back" onclick="window.tkamateri && window.tkamateri.backToMenu()" style="padding:10px 18px">◀ Pilih Mapel Lain</button>'
        + '</div>'
        + '</div>';
    } else {
      html += '<div style="font-size:12px;font-weight:900;color:#38bdf8;margin:8px 0 10px">' + s.icon + ' Modul ' + esc(s.label) + ' (' + list.length + ' Tampil)</div>';
      if(list.length === 0){
        html += '<div style="padding:40px 10px;text-align:center;color:var(--dim);font-size:12.5px">Tidak ada modul dengan kata "' + esc(qFilter) + '"</div>';
      } else {
        html += '<div class="book-grid">';
        list.forEach(function(m, idx){
          var tag = 'MODUL #' + (idx + 1);
          var cover = m.f ? '<img class="cover-img" loading="lazy" src="' + thumbUrl(m.f) + '" alt="">' : '';
          html += '<div class="book-card" data-act="detail" data-sub="' + s.id + '" data-mid="' + esc(m.i) + '">'
            + '<div class="book-thumb-box">'
            + '<span class="book-thumb-emoji">' + s.icon + '</span>'
            + cover
            + '<span class="book-tag">' + tag + '</span>'
            + '</div>'
            + '<div class="book-body">'
            + '  <div class="book-title">' + esc(m.j) + '</div>'
            + '  <div class="book-action">📖 Baca Modul ➔</div>'
            + '</div>'
            + '</div>';
        });
        html += '</div>';
      }
    }

    scrRoom.innerHTML = html;

    var inp = document.getElementById('inpQ');
    if(inp){
      inp.addEventListener('input', function(){
        qFilter = this.value;
        var pos = this.selectionStart;
        renderRoomContent(s);
        var n = document.getElementById('inpQ');
        if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} }
      });
    }
  }

  function showSubjectRoom(subId){
    var s = SUBJECTS.find(function(x){ return x.id === subId; });
    if(!s){ showMenu(); return; }
    currentSubId = s.id;
    hdCtx.textContent = s.short;
    renderRoomContent(s);
    if(scrDetail) scrDetail.classList.remove('on');
    if(scrMenu) scrMenu.classList.remove('on');
    if(scrRoom) scrRoom.classList.add('on');
    try{ window.scrollTo(0, 0); }catch(e){}
  }

  // Kartu modul selalu punya cover (gradien + emoji), jadi tidak pernah tampak kosong
  // meskipun WebView memblokir gambar dari Google Drive.
  function coverBlock(fid, icon){
    return '<div class="detail-cover"><span class="detail-emoji">' + (icon || '📖') + '</span>'
      + (fid ? '<img class="cover-img" loading="lazy" src="' + thumbUrl(fid) + '" alt="" onerror="this.remove()">' : '')
      + '</div>';
  }

  function detailShell(inner){
    if(!scrDetail) return;
    scrDetail.innerHTML = inner;
    if(scrMenu) scrMenu.classList.remove('on');
    if(scrRoom) scrRoom.classList.remove('on');
    scrDetail.classList.add('on');
    try{ window.scrollTo(0, 0); }catch(e){}
  }

  function formatMateriContent(str){
    if(!str) return '';
    var out = String(str);
    out = out.replace(/\\x60\\x60\\x60([a-zA-Z0-9_-]*)\\n([\\s\\S]*?)\\x60\\x60\\x60/g, function(_, lang, code){
      return '<pre><code class="lang-' + esc(lang) + '">' + esc(code.trim()) + '</code></pre>';
    });
    out = out.replace(/^>\\s*(.+)$/gm, '<blockquote class="m-quote">$1</blockquote>');
    out = out.replace(/^###\\s*(.+)$/gm, '<h3>$1</h3>');
    out = out.replace(/^##\\s*(.+)$/gm, '<h2>$1</h2>');
    out = out.replace(/^#\\s*(.+)$/gm, '<h2>$1</h2>');
    out = out.replace(/^---$/gm, '<hr class="m-hr">');
    out = out.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
    out = out.replace(/\\x60([^\\x60\\n]+)\\x60/g, '<code>$1</code>');
    
    var parts = out.split(/(<div[\\s\\S]*?<\\/div>)/gi);
    for(var i = 0; i < parts.length; i++){
      if(parts[i].indexOf('<div') !== 0){
        parts[i] = parts[i].replace(/\\n\\n+/g, '<div style="height:12px"></div>');
      }
    }
    return parts.join('');
  }

  function showDetail(subOrEl, mid){
    var subId = subOrEl;
    if(typeof subOrEl === 'object' && subOrEl && subOrEl.getAttribute){
      subId = subOrEl.getAttribute('data-sub');
      mid = subOrEl.getAttribute('data-mid');
    }
    subId = String(subId == null ? '' : subId);
    mid = String(mid == null ? '' : mid);
    var s = SUBJECTS.find(function(x){ return x.id === subId; }) || SUBJECTS[0];
    var bank = ALL_BANKS[s.id] || [];
    var m = bank.find(function(x){ return String(x.i) === mid; });

    hdCtx.textContent = s.short;

    if(!m){
      detailShell('<div class="detail-bar">'
        + '<button class="back-btn" type="button" data-act="backRoom">◀ Kembali</button>'
        + '<div class="detail-title">Modul tidak ditemukan</div>'
        + '</div>'
        + '<div class="detail-note">Data modul "' + esc(mid) + '" tidak ada di bank materi. Silakan kembali lalu pilih ulang modulnya.</div>'
        + coverBlock('', s.icon)
        + (s.folder && s.folder.indexOf('http') === 0 ? '<div class="act-grid">'
        + '<a class="act-link folder" href="' + esc(s.folder) + '" target="_blank" rel="noopener noreferrer" data-act="link" data-href="' + esc(s.folder) + '">🗂️ Buka Folder Drive ' + esc(s.short) + '</a>'
        + '</div>' : ''));
      return;
    }

    var driveLink = m.f ? viewUrl(m.f) : s.folder;
    var dlLink = m.f ? dlUrl(m.f) : s.folder;

    var html = '<div class="detail-bar">'
      + '<button class="back-btn" type="button" data-act="backRoom">◀ Daftar Bab</button>'
      + '<div class="detail-title">' + esc(m.j) + '</div>'
      + '<span class="detail-meta">' + s.icon + ' ' + esc(s.short) + '</span>'
      + '</div>';

    if(m.f){
      html += coverBlock(m.f, s.icon);
      if(m.d){
        html += '<div class="detail-desc"><b>📝 Ringkasan:</b><br>' + esc(m.d) + '</div>';
      }
      if(m.s){
        html += '<div class="novel-read">' + formatMateriContent(m.s) + '</div>';
      }
      html += '<div class="detail-note">📱 WhatsApp memblokir tampilan PDF di dalam chat. Gunakan tombol di bawah untuk membaca modul ini.</div>';
      html += '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px">'
        + '<a class="act-link drive" href="' + esc(driveLink) + '" target="_blank" rel="noopener noreferrer" data-act="link" data-href="' + esc(driveLink) + '" style="padding:14px;font-size:13px;border-radius:12px;text-align:center">📖 Baca Modul (Buka PDF)</a>'
        + '<a class="act-link dl" href="' + esc(dlLink) + '" target="_blank" rel="noopener noreferrer" data-act="link" data-href="' + esc(dlLink) + '" style="padding:14px;font-size:13px;border-radius:12px;text-align:center">⬇️ Unduh PDF ke HP</a>'
        + '</div>';
      if(s.folder && s.folder.indexOf('http') === 0){
        html += '<div class="act-grid">'
          + '<a class="act-link folder" href="' + esc(s.folder) + '" target="_blank" rel="noopener noreferrer" data-act="link" data-href="' + esc(s.folder) + '">🗂️ Buka Folder Mapel</a>'
          + '</div>';
      }
    } else {
      html += '<div class="book-reader-header">'
        + '<div class="book-badge">📖 MODUL BELAJAR RESMI TKA 2026</div>'
        + '<h1>' + esc(m.j) + '</h1>'
        + '<div class="book-sub-meta">'
        + '  <span>⏱️ Estimasi 7 Menit</span> • <span>' + s.icon + ' ' + esc(s.label) + '</span> • <span>🎯 Kisi-Kisi Resmi Pusmendik</span>'
        + '</div>'
        + '</div>';

      if(m.d){
        html += '<div class="detail-desc" style="border-left:3px solid #38bdf8;background:rgba(56,189,248,.06);margin-bottom:12px"><b>📌 Standar Pembelajaran & Kisi-Kisi:</b><br>' + esc(m.d) + '</div>';
      }

      if(m.s){
        html += '<div class="novel-read">' + formatMateriContent(m.s) + '</div>';
      }

      html += '<div style="display:flex;gap:8px;margin:14px 0">'
        + '<button class="back-btn" type="button" data-act="backRoom" style="flex:1;justify-content:center;padding:12px;background:#00f0ff;color:#04131f;border:none">◀ Selesai Baca & Kembali ke Bab Lain</button>'
        + '</div>';
    }

    detailShell(html);
  }

  // Kembali dari halaman detail ke ruang modul mapel terkait
  function showRoom(){
    if(scrDetail) scrDetail.classList.remove('on');
    var s = SUBJECTS.find(function(x){ return x.id === currentSubId; });
    if(!s){ showMenu(); return; }
    hdCtx.textContent = s.short;
    renderRoomContent(s);
    if(scrMenu) scrMenu.classList.remove('on');
    if(scrRoom) scrRoom.classList.add('on');
    try{ window.scrollTo(0, 0); }catch(e){}
  }

  function hideDetail(){
    if(scrDetail) scrDetail.classList.remove('on');
  }

  // GLOBAL TKA MATERI CONTROLLER (DIJAMIN DAPAT DIPANGGIL NATIVE OLEH BROWSER & WEBVIEW)
  window.tkamateri = {
    selectSubject: function(subIdOrEl) {
      var subId = subIdOrEl;
      if(typeof subIdOrEl === 'object' && subIdOrEl && subIdOrEl.getAttribute){
        subId = subIdOrEl.getAttribute('data-sub');
      }
      showSubjectRoom(String(subId));
    },
    backToMenu: function() {
      hideDetail();
      showMenu();
    },
    openDetail: function(subIdOrEl, mid) {
      // Selalu normalisasi ke string ID, bukan elemen DOM
      var subId = subIdOrEl;
      if(typeof subIdOrEl === 'object' && subIdOrEl && subIdOrEl.getAttribute){
        mid = subIdOrEl.getAttribute('data-mid');
        subId = subIdOrEl.getAttribute('data-sub');
      }
      if(!subId || mid == null) return;
      showDetail(String(subId), String(mid));
    },
    closeDetail: function() {
      hideDetail();
      showRoom();
    }
  };

  // EVENT DELEGATION — manual parent walk (aman untuk WebView WhatsApp lama)
  document.addEventListener('click', function(ev){
    var el = ev.target;
    // Jalan naik ke atas DOM untuk menemukan elemen data-act
    while(el && el !== document.body){
      if(el.getAttribute && el.getAttribute('data-act')) break;
      el = el.parentNode;
    }

    if(!el || el === document.body || !el.getAttribute) return;

    var act = el.getAttribute('data-act');

    if(act === 'prompt'){
      ev.preventDefault();
      showSubjectRoom(el.getAttribute('data-sub'));
    }
    else if(act === 'back'){
      ev.preventDefault();
      hideDetail();
      showMenu();
    }
    else if(act === 'detail'){
      ev.preventDefault();
      showDetail(el.getAttribute('data-sub'), el.getAttribute('data-mid'));
    }
    else if(act === 'backRoom'){
      ev.preventDefault();
      hideDetail();
      showRoom();
    }
    else if(act === 'link'){
      var href = el.getAttribute('data-href') || el.getAttribute('href');
      if(href && href !== '#'){
        ev.preventDefault();
        openLink(href);
      }
    }
  }, false);

  // INIT
  if(INITIAL_SUB){
    var target = SUBJECTS.find(function(x){ return x.id === INITIAL_SUB; });
    if(target) showSubjectRoom(target.id);
  } else {
    showMenu();
  }
})();
</script>
</body>
</html>`;
}

// ─── PLUGIN CONFIGURATION ────────────────────────────────────────────────────
const pluginConfig = {
  name: "tkamateri",
  alias: [
    "materitka",
    "tkamateri",
    "bacaduan",
    "duhantka",
    "materi",
    "tkamtk",
    "tkabindo",
    "tkabing",
    "tkakik",
    "tkapplg",
    "materimtk",
    "materibindo",
    "materibing",
    "materikik",
    "materipplg"
  ],
  category: "game",
  description: "📚 MZKYZAK TKA MATERI — Perpustakaan Digital & Modul TKA 2026 (Wajib: MTK, B.Indo, B.Ing | Pilihan: KIK, PPLG)",
  usage: ".tkamateri | .tkamateri <mapel>",
  example: ".tkamateri\n.tkamateri mtk\n.tkamateri bindo\n.tkamateri bing\n.tkamateri kik\n.tkamateri pplg",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

// ─── COMMAND HANDLER ─────────────────────────────────────────────────────────
async function handler(m, extra = {}) {
  const conn = extra.conn || extra.sock || (m && m.sock) || global.conn || global.sock;
  const sock = extra.sock || extra.conn || (m && m.sock) || global.conn || global.sock;
  const chatJid = m.chat || m.key?.remoteJid;
  if (!chatJid) return;

  const reactionKey = m?.raw?.key || m?.key;
  if (reactionKey && m.react) await m.react("📚").catch(() => { });

  const playerName = m.pushName || m.sender?.split("@")[0] || "Pelajar";
  const args = extra.args || (m.text ? m.text.trim().split(/\s+/).slice(1) : []);
  const commandUsed = (m.command || "").toLowerCase().trim();

  const subMap = {
    mtk: "mtk", mat: "mtk", math: "mtk", matematika: "mtk", tkamtk: "mtk", materimtk: "mtk",
    bindo: "bindo", bind: "bindo", indo: "bindo", indonesia: "bindo", "b.indo": "bindo", tkabindo: "bindo", materibindo: "bindo",
    bing: "bing", ing: "bing", inggris: "bing", binggris: "bing", "b.ing": "bing", english: "bing", tkabing: "bing", materibing: "bing",
    kik: "kik", pkk: "kik", wirausaha: "kik", kewirausahaan: "kik", tkakik: "kik", materikik: "kik",
    pplg: "pplg", rpl: "pplg", gim: "pplg", coding: "pplg", tkapplg: "pplg", materipplg: "pplg"
  };

  let subArg = (args[0] || "").toLowerCase().trim();
  if (!subArg && subMap[commandUsed]) {
    subArg = commandUsed;
  }

  const initialSubId = subMap[subArg] || "";
  const html = generateMateriHTML(playerName, initialSubId);

  const counts = {};
  SUBJECTS.forEach(s => {
    counts[s.id] = loadMateriBank(s.id).length;
  });

  const mtkStatus = counts.mtk > 0 ? `✅ ${counts.mtk} Modul` : `⏳ Kosong`;
  const bindoStatus = counts.bindo > 0 ? `✅ ${counts.bindo} Modul` : `⏳ Kosong`;
  const bingStatus = counts.bing > 0 ? `✅ ${counts.bing} Modul` : `⏳ Kosong`;
  const kikStatus = counts.kik > 0 ? `✅ ${counts.kik} Modul` : `⏳ Kosong`;
  const pplgStatus = counts.pplg > 0 ? `✅ ${counts.pplg} Modul` : `⏳ Kosong`;

  try {
    const rich = new AIRich(sock);
    rich.addSubmessage({
      messageType: 2,
      messageText:
        `📚 *MZKYZAK TKA MATERI CENTER — PERPUSTAKAAN DIGITAL 2026*\n` +
        `Pelajar: *${playerName}*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `📖 *MATA PELAJARAN WAJIB:*\n` +
        `1. *${initialSubId === "mtk" ? "> " : ""}.tkamateri mtk* — Matematika (Badge: ${mtkStatus} 📐)\n` +
        `2. *${initialSubId === "bindo" ? "> " : ""}.tkamateri bindo* — Bahasa Indonesia (Badge: ${bindoStatus} 📘)\n` +
        `3. *${initialSubId === "bing" ? "> " : ""}.tkamateri bing* — Bahasa Inggris (Badge: ${bingStatus} 🌐)\n\n` +
        `💻 *MATA PELAJARAN PILIHAN:*\n` +
        `4. *${initialSubId === "kik" ? "> " : ""}.tkamateri kik* — KIK (Badge: ${kikStatus} 🛡️)\n` +
        `5. *${initialSubId === "pplg" ? "> " : ""}.tkamateri pplg* — PPLG (Badge: ${pplgStatus} 💻)\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `📱 Sentuh tampilan Web interaktif di atas untuk mulai membaca!`,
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

    await rich.send(chatJid, {
      forwarded: true,
      includesUnifiedResponse: true,
      includesSubmessages: true,
    });

    // KIRIM FILE HTML LENGKAP (5 MAPEL) SEBAGAI DOKUMEN WA
    // Prioritas: preview.html di root repo (file asli), fallback ke HTML generate.
    // Supaya bisa diunduh & dibuka penuh di browser (Chrome/Firefox),
    // karena preview WebView WA kadang tidak suporte semua materi.
    try {
      const finalHtml = loadPreviewHtml() || html;
      const srcName = loadPreviewHtml() ? "preview.html" : "generated";
      console.log(`[TKAMATERI] dokumen WA dari ${srcName} (${finalHtml.length} bytes)`);

      await sock.sendMessage(chatJid, {
        document: Buffer.from(finalHtml, "utf8"),
        fileName: "MZKYZAK-TKA-MATERI-2026.html",
        mimetype: "text/html",
        caption:
          `📂 *FILE HTML LENGKAP TKA MATERI 2026*\n\n` +
          `Berisi semua mapel: 📐 MTK • 📘 B.Indo • 🌐 B.Ing • 🛡️ KIK • 💻 PPLG\n\n` +
          `✅ *Cara baca (anti tidak suporte):*\n` +
          `1. Unduh file ini di WhatsApp\n` +
          `2. Buka lewat *Chrome/Firefox* (bukan preview WA)\n` +
          `3. Semua modul & materi bisa dibaca lengkap & interaktif\n\n` +
          `📱 Preview web di atas tetap bisa dipakai, tapi kalau tampilannya error/gelap, pakai file ini.`,
      }).catch(e => console.warn("[TKAMATERI] document send failed:", e?.message || e));

    } catch (docErr) {
      console.warn("[TKAMATERI] HTML document flow error:", docErr?.message || docErr);
    }

  } catch (err) {
    console.warn("[TKAMATERI] AIRich send fallback:", err?.message || err);

    // Preview AIRich gagal — tetap kirim file HTML lengkap sebagai dokumen
    try {
      const finalHtml = loadPreviewHtml() || html;
      if (sock && sock.sendMessage) {
        await sock.sendMessage(chatJid, {
          document: Buffer.from(finalHtml, "utf8"),
          fileName: "MZKYZAK-TKA-MATERI-2026.html",
          mimetype: "text/html",
          caption:
            `📂 *FILE HTML LENGKAP TKA MATERI 2026*\n\n` +
            `Preview web gagal dimuat, jadi ini file lengkapnya (5 mapel).\n` +
            `Unduh lalu buka lewat *Chrome/Firefox* untuk belajar.`,
        });
      }
      return;
    } catch (docErr) {
      console.warn("[TKAMATERI] fallback document send failed:", docErr?.message || docErr);
    }

    if (conn && conn.relayMessage) {
      await conn.relayMessage(
        chatJid,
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
                submessages: [
                  {
                    messageType: 2,
                    messageText: `📚 MZKYZAK TKA MATERI — ${playerName}`,
                  },
                ],
                unifiedResponse: {
                  data: Buffer.from(
                    JSON.stringify({
                      response_id: "mzkyzak-tkamateri-2026",
                      sections: [
                        {
                          view_model: {
                            primitive: {
                              __typename: "GenAIaeacdsnwHtmlPrimitive",
                              payload: html,
                              trusted_sources: [],
                            },
                            __typename: "GenAISingleLayoutViewModel",
                          },
                        },
                      ],
                    })
                  ).toString("base64"),
                },
                contextInfo: {
                  forwardingScore: 1,
                  isForwarded: true,
                  forwardedAiBotMessageInfo: {
                    botJid: "867051314767696@bot",
                  },
                  forwardOrigin: 4,
                },
              },
            },
          },
        },
        {}
      ).catch(e => {
        if (m && m.reply) {
          m.reply(
            `📚 *MZKYZAK TKA MATERI 2026*\n\n` +
            `• .tkamateri mtk (${mtkStatus})\n• .tkamateri bindo (${bindoStatus})\n• .tkamateri bing (${bingStatus})\n• .tkamateri kik (${kikStatus})\n• .tkamateri pplg (${pplgStatus})`
          );
        }
      });
    } else if (m && m.reply) {
      m.reply("❌ Gagal memuat WebView Materi AIRich. Silakan coba lagi.");
    }
  }
}

export { pluginConfig as config, handler, generateMateriHTML, loadMateriBank, SUBJECTS };
export default {
  config: pluginConfig,
  handler,
  command: pluginConfig.alias,
  alias: pluginConfig.alias,
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {}),
};
