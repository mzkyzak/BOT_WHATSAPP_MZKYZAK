/**
 * plugins/game/tka.js
 * 🎓 MZKYZAK TKA CENTER — Sistem Ujian Akademik Lengkap & Profesional
 *
 * Fitur & Standar:
 * 1. Alur .tka: Menu 5 mapel (Bahasa Indonesia, Matematika, Bahasa Inggris, PPLG, KIK)
 * 2. Alur Memilih Mapel: Notifikasi mapel + Form input nama peserta + Mulai Ujian & Batal
 * 3. Halaman Ujian: Nama & mapel, nomor soal aktual, single timer konsisten, Mundur, Lanjut, Ragu-ragu, Navigasi nomor
 * 4. 3 Tipe Soal: Pilihan Ganda Sederhana, Pilihan Ganda Kompleks, Pilihan Ganda Kategori
 * 5. Responsivitas: Event delegation menyeluruh + Pointer bridge stabil dari hillracer.js
 * 6. Hasil & Pembahasan: Skor 0-100, benar, salah, kosong, durasi pengerjaan, waktu selesai, pembahasan
 * 7. Bank Soal: 5 file JSON mandiri di src/data/tka/
 */

import { AIRich } from "mzkyzak";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../src/data/tka");

// 5 MATA PELAJARAN TKA 
const SUBJECTS = [
  { id: "bindo", label: "Bahasa Indonesia", short: "B. Indo", icon: "📘", color: "#e74c3c", accent: "#ff6b6b", file: "bindo.json", duration: 90, cat: "wajib" },
  { id: "mtk", label: "Matematika", short: "MTK", icon: "📐", color: "#9b59b6", accent: "#a29bfe", file: "mtk.json", duration: 90, cat: "wajib" },
  { id: "bing", label: "Bahasa Inggris", short: "B. Ing", icon: "🌐", color: "#3498db", accent: "#74b9ff", file: "bing.json", duration: 90, cat: "wajib" },
  { id: "pplg", label: "PPLG", short: "PPLG", icon: "💻", color: "#27ae60", accent: "#55efc4", file: "pplg.json", duration: 90, cat: "pilihan" },
  { id: "kik", label: "KIK", short: "KIK", icon: "🛡️", color: "#e67e22", accent: "#fdcb6e", file: "kik.json", duration: 90, cat: "pilihan" },
];

// LOAD RAW DULU DARI QUESTIONS DAN DATA FOLDER 
function loadSubjectBank(subjectId) {
  try {
    const sub = SUBJECTS.find(s => s.id === subjectId);
    if (!sub) return [];
    const fp = path.join(DATA_DIR, sub.file);
    if (!fs.existsSync(fp)) return [];
    const content = fs.readFileSync(fp, "utf8").trim();
    if (!content) return [];
    const parsed = JSON.parse(content);
    const list = Array.isArray(parsed) ? parsed : (parsed?.questions || []);
    return list.map(q => {
      const { source, difficulty, ...rest } = q;
      return rest;
    });
  } catch {
    return [];
  }
}

// WEBSITES HALAMAN UJIAN DI TKA GENERATE WEB HTML (AIRich) 
function generateTkaHTML(defaultPlayerName, initialSubId = "") {
  const allBanks = {};
  SUBJECTS.forEach(s => {
    allBanks[s.id] = loadSubjectBank(s.id);
  });

  const subjectsMeta = SUBJECTS.map(s => ({
    ...s,
    hasBank: (allBanks[s.id] || []).length > 0,
    totalBankCount: (allBanks[s.id] || []).length
  }));

  const wajibHTML = subjectsMeta.filter(s => s.cat === "wajib").map(s => `
    <button class="subj-btn ${s.hasBank ? 'ready' : 'empty'}" id="btnSubj_${s.id}" type="button" data-sub="${s.id}" onclick="window.tka && window.tka.selectSubject('${s.id}')">
      <span class="sico">${s.icon}</span>
      <div class="sname">${s.label}</div>
      <div class="sinfo">${s.hasBank ? s.totalBankCount + ' Soal Tersedia' : 'Soal Belum Tersedia'}</div>
      <div class="sbadge">${s.hasBank ? '✅ SIAP UJIAN' : '⏳ KOSONG'}</div>
    </button>`).join("");

  const pilihanHTML = subjectsMeta.filter(s => s.cat === "pilihan").map(s => `
    <button class="subj-btn ${s.hasBank ? 'ready' : 'empty'}" id="btnSubj_${s.id}" type="button" data-sub="${s.id}" onclick="window.tka && window.tka.selectSubject('${s.id}')">
      <span class="sico">${s.icon}</span>
      <div class="sname">${s.label}</div>
      <div class="sinfo">${s.hasBank ? s.totalBankCount + ' Soal Tersedia' : 'Soal Belum Tersedia'}</div>
      <div class="sbadge">${s.hasBank ? '✅ SIAP UJIAN' : '⏳ KOSONG'}</div>
    </button>`).join("");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0a0a1a">
<title>🎓 MZKYZAK TKA CENTER</title>
<style>
:root{
  --bg:#0a0a1a;--bg2:#12103a;--bg3:#1a1a2e;
  --card-bg:linear-gradient(180deg,#1c2040,#0d1025);
  --border:rgba(255,255,255,.1);--border2:rgba(255,255,255,.18);
  --txt:#f2f6ff;--dim:#93a2b8;
  --green:#34d399;--red:#f87171;--yellow:#fde047;--blue:#58a6ff;--purple:#a78bfa;
}
*{
  margin:0;padding:0;box-sizing:border-box;
  -webkit-tap-highlight-color:transparent;
  -webkit-touch-callout:none;
  -webkit-user-select:none;
  user-select:none;
  -webkit-user-drag:none;
}
input,textarea{
  -webkit-user-select:text!important;
  user-select:text!important;
  -webkit-user-drag:auto!important;
}
html,body{
  min-height:100%;
  background:radial-gradient(760px 430px at 50% -8%,#1c2f47 0%,#0a1220 58%,#05080e 100%);
  color:var(--txt);
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;
  overflow-x:hidden;
  overflow-y:auto;
}
body{
  display:flex;justify-content:center;align-items:flex-start;
  padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
  touch-action:manipulation;
}
.app{width:min(100%,560px);margin:0 auto;box-sizing:border-box}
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
  overflow:hidden;
  animation:cabAmbient 6s ease-in-out infinite;
}

/* ═══ HEADER ═══ */
.hd{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  background:#0b1119;border:1px solid #2b3d50;border-radius:14px;
  padding:9px 12px;margin-bottom:10px;
}
.hd-left{display:flex;align-items:center;gap:10px;min-width:0}
.hd-ico{
  width:40px;height:40px;flex:none;display:grid;place-items:center;
  border-radius:11px;background:linear-gradient(150deg,#3b5265,#17222c);
  border:1px solid #d8a63c;font-size:20px;
  box-shadow:0 4px 0 #0a0f15,inset 0 1px 0 rgba(255,255,255,.1);
}
.hd-title{
  font-size:15px;font-weight:900;letter-spacing:.4px;
  background:linear-gradient(180deg,#fff4d2,#ffc247 58%,#c98a12);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-fill-color:transparent;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.hd-sub{font-size:9px;color:var(--dim);letter-spacing:.3px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.timer-box{
  background:#101a24;border:1px solid #2b4054;border-radius:9px;
  padding:5px 10px;font-size:15px;font-weight:900;color:#ffb020;
  font-variant-numeric:tabular-nums;letter-spacing:1px;min-width:68px;text-align:center;
}
.timer-box.warn{border-color:#ffb020;color:#ffd166}
.timer-box.crit{border-color:#e0442e;color:#ff9a7a;animation:pulse .6s infinite alternate}
@keyframes pulse{to{box-shadow:0 0 14px rgba(224,68,46,.7)}}

/* ═══ SCENE SWITCHING ═══ */
.scr{display:none}
.scr.on{display:block}

/* ═══ SCREEN: MENU ═══ */
.menu-hero{text-align:center;padding:12px 0 14px}
.menu-hero .big-icon{font-size:38px;line-height:1;margin-bottom:6px;display:block}
.menu-hero h1{font-size:18px;font-weight:900;letter-spacing:.5px;color:#fff}
.menu-hero p{font-size:11px;color:var(--dim);margin-top:4px}

.cat-label{
  display:flex;align-items:center;gap:6px;
  font-size:11px;font-weight:800;letter-spacing:.5px;
  color:var(--dim);text-transform:uppercase;margin:10px 0 6px;
}
.cat-wajib{background:rgba(231,76,60,.18);color:#ff6b6b;border:1px solid rgba(231,76,60,.35);padding:2px 8px;border-radius:6px;font-size:9px}
.cat-pilihan{background:rgba(39,174,96,.18);color:#55efc4;border:1px solid rgba(39,174,96,.35);padding:2px 8px;border-radius:6px;font-size:9px}

.subj-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px}
.subj-btn{
  background:linear-gradient(180deg,#20303f,#101822);
  border:1px solid #33465a;border-radius:13px;padding:12px 10px;
  text-align:left;cursor:pointer;touch-action:manipulation;
  box-shadow:0 4px 0 #0a0f15,inset 0 1px 0 rgba(255,255,255,.08);
  transition:transform .08s ease,border-color .15s ease;
  position:relative;overflow:hidden;
}
.subj-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #0a0f15}
.subj-btn.ready{border-color:#3a5a78}
.subj-btn.empty{opacity:.6}
.subj-btn .sico{font-size:22px;line-height:1;display:block;margin-bottom:5px}
.subj-btn .sname{font-size:13px;font-weight:900;color:#fff;line-height:1.2}
.subj-btn .sinfo{font-size:9.5px;color:var(--dim);margin-top:3px}
.subj-btn .sbadge{
  font-size:8.5px;font-weight:800;letter-spacing:.3px;
  margin-top:6px;display:inline-block;padding:2px 6px;border-radius:5px;
  background:#0b1119;color:#ffb020;border:1px solid #2b3d50;
}
.subj-btn.ready .sbadge{color:#4ad07a;border-color:rgba(74,208,122,.3)}

.info-notice{
  background:#0b1119;border:1px solid #2b3d50;border-radius:10px;
  padding:9px 12px;font-size:10.5px;color:var(--dim);margin-top:10px;
  display:flex;align-items:center;gap:8px;line-height:1.4;
}

/* ═══ SCREEN: REGISTRASI / FORM NAMA ═══ */
.form-hero{text-align:center;padding:10px 0 14px}
.subj-badge-lg{
  display:inline-block;padding:5px 14px;border-radius:8px;
  font-size:12px;font-weight:900;letter-spacing:.4px;
  background:#101a24;border:1px solid #3c5570;color:#ffd166;
  margin-bottom:8px;
}
.form-title{font-size:16px;font-weight:900;color:#fff}
.form-desc{font-size:11px;color:var(--dim);margin-top:4px}

.form-card{
  background:#0b1119;border:1px solid #2b3d50;border-radius:14px;
  padding:14px;margin-bottom:12px;
}
.form-label{
  display:block;font-size:11px;font-weight:800;color:var(--dim);
  text-transform:uppercase;letter-spacing:.4px;margin-bottom:6px;
}
.name-input{
  width:100%;padding:12px 14px;background:#141f2d;border:1px solid #3c5570;
  border-radius:10px;color:#fff;font-size:14px;font-weight:700;
  outline:none;box-shadow:inset 0 2px 4px rgba(0,0,0,.4);
  transition:border-color .18s ease;touch-action:manipulation;
}
.name-input:focus{border-color:#58a6ff;box-shadow:0 0 0 2px rgba(88,166,255,.25)}
.name-input::placeholder{color:#6b7d92;font-weight:500}

.form-meta-box{
  background:#101822;border:1px solid #243445;border-radius:10px;
  padding:10px 12px;margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px;
}
.meta-item b{display:block;font-size:12px;color:#fff}
.meta-item span{display:block;font-size:9px;color:var(--dim);margin-top:1px}

/* ═══ SCREEN: EXAM (AESTHETIC VIBRANT & CLEAN NEON DESIGN) ═══ */
.exam-stats{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;width:100%}
.stat-pill{
  background:rgba(15,23,42,0.85);border:1.5px solid #38bdf8;border-radius:10px;
  padding:7px 10px;font-size:11px;color:#94a3b8;font-weight:700;
  box-shadow:0 0 10px rgba(56,189,248,0.2);backdrop-filter:blur(6px);
  flex:1;min-width:90px;text-align:center;box-sizing:border-box;
}
.stat-pill b{color:#38bdf8;font-size:12px;font-weight:900}
.stat-pill.pill-ans{border-color:#34d399;box-shadow:0 0 10px rgba(52,211,153,0.2)}
.stat-pill.pill-ans b{color:#34d399}
.stat-pill.pill-flg{border-color:#fbbf24;box-shadow:0 0 10px rgba(251,191,36,0.2)}
.stat-pill.pill-flg b{color:#fbbf24}

.prog-wrap{margin-bottom:12px;width:100%;box-sizing:border-box}
.prog-track{
  height:9px;background:#0f172a;border:1px solid #334155;
  border-radius:6px;overflow:hidden;position:relative;
  box-shadow:inset 0 1px 3px rgba(0,0,0,0.6);
}
@keyframes progShimmer{
  0%{background-position:0% 50%}
  100%{background-position:200% 50%}
}
.prog-fill{
  height:100%;
  background:linear-gradient(90deg,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#f59e0b,#10b981);
  background-size:200% 100%;
  animation:progShimmer 3s linear infinite;
  box-shadow:0 0 10px rgba(99,102,241,0.6);
  transition:width .25s ease;
}
.prog-lbl{display:flex;justify-content:space-between;font-size:10px;font-weight:700;color:#94a3b8;margin-top:4px}

.nav-dots{
  display:flex;flex-wrap:wrap;gap:6px;max-height:92px;overflow-y:auto;width:100%;box-sizing:border-box;
  background:rgba(11,17,25,0.92);border:1.5px solid rgba(99,102,241,0.35);border-radius:12px;
  padding:9px;margin-bottom:12px;
  box-shadow:inset 0 2px 6px rgba(0,0,0,0.5), 0 0 16px rgba(99,102,241,0.15);
}
.nd{
  width:28px;height:28px;min-width:28px;border-radius:8px;
  background:#141f2d;border:1.5px solid #334155;color:#94a3b8;
  font-size:10.5px;font-weight:900;display:flex;align-items:center;justify-content:center;
  cursor:pointer;touch-action:manipulation;transition:all .12s ease;
}
.nd.cur{border-color:#38bdf8;background:#0284c7;color:#fff;box-shadow:0 0 10px rgba(56,189,248,0.8)}
.nd.ans{border-color:#34d399;background:#064e3b;color:#a7f3d0;box-shadow:0 0 6px rgba(52,211,153,0.35)}
.nd.flg{border-color:#f59e0b;background:#78350f;color:#fef08a;box-shadow:0 0 8px rgba(245,158,11,0.6)}
.nd.cur.flg{border-color:#fef08a;background:#92400e;color:#fff;box-shadow:0 0 12px rgba(245,158,11,0.9), 0 0 0 2px #f59e0b}

/* Question Card with Glowing Animated Rainbow Border */
@keyframes borderRainbow{
  0%{
    border-color:#06b6d4;
    box-shadow:0 0 18px rgba(6,182,212,0.5), 0 8px 30px rgba(0,0,0,0.7);
  }
  20%{
    border-color:#3b82f6;
    box-shadow:0 0 18px rgba(59,130,246,0.5), 0 8px 30px rgba(0,0,0,0.7);
  }
  40%{
    border-color:#a855f7;
    box-shadow:0 0 22px rgba(168,85,247,0.55), 0 8px 30px rgba(0,0,0,0.7);
  }
  60%{
    border-color:#ec4899;
    box-shadow:0 0 22px rgba(236,72,153,0.55), 0 8px 30px rgba(0,0,0,0.7);
  }
  80%{
    border-color:#f59e0b;
    box-shadow:0 0 18px rgba(245,158,11,0.5), 0 8px 30px rgba(0,0,0,0.7);
  }
  100%{
    border-color:#10b981;
    box-shadow:0 0 18px rgba(16,185,129,0.5), 0 8px 30px rgba(0,0,0,0.7);
  }
}
.q-card{
  background:#0d1522;
  border:2.5px solid #06b6d4;
  border-radius:18px;
  padding:14px 14px 16px;margin-bottom:12px;
  box-sizing:border-box;width:100%;overflow:hidden;
  animation:borderRainbow 4s linear infinite alternate;
}
.q-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;width:100%}
.q-num-label{font-size:12px;font-weight:900;color:#93c5fd;letter-spacing:.3px;text-transform:uppercase;word-break:break-word}
.pgk-tag{font-size:9.5px;font-weight:900;padding:3px 9px;border-radius:6px;letter-spacing:.3px;white-space:nowrap;flex-shrink:0}
.pgk-tag.single{background:rgba(56,189,248,0.15);border:1px solid #38bdf8;color:#7dd3fc;box-shadow:0 0 8px rgba(56,189,248,0.25)}
.pgk-tag.complex{background:rgba(192,132,252,0.15);border:1px solid #c084fc;color:#e9d5ff;box-shadow:0 0 8px rgba(192,132,252,0.25)}
.pgk-tag.category{background:rgba(251,191,36,0.15);border:1px solid #fbbf24;color:#fde68a;box-shadow:0 0 8px rgba(251,191,36,0.25)}

/* Ukuran teks pertanyaan proporsional, rapi & nyaman dibaca (tidak berukuran raksasa) */
.q-text{
  font-size:13.5px;line-height:1.55;color:#f1f5f9;font-weight:500;
  white-space:pre-wrap;word-break:break-word;overflow-wrap:break-word;
  letter-spacing:.1px;box-sizing:border-box;width:100%;
}

/* GAMBAR SOAL: TAMPIL JELAS, LEBAR MAKSIMAL & BISA DIKETUK UNTUK ZOOM */
.q-img-wrap, .rev-img-wrap{
  position:relative;
  margin:10px -14px 12px -14px;
  width:calc(100% + 28px);
  box-sizing:border-box;
  background:#04070d;
  border-top:1.5px solid rgba(56,189,248,0.5);
  border-bottom:1.5px solid rgba(56,189,248,0.5);
  border-left:none;border-right:none;
  padding:8px 6px 10px;
  box-shadow:inset 0 0 25px rgba(0,0,0,0.85),0 4px 16px rgba(0,0,0,0.5);
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  cursor:pointer;touch-action:manipulation;
}
.q-img-hint{
  display:inline-flex;align-items:center;gap:5px;
  font-size:9.5px;font-weight:800;color:#38bdf8;
  background:rgba(15,23,42,0.9);border:1px solid rgba(56,189,248,0.45);
  padding:3px 10px;border-radius:20px;margin-bottom:6px;
  box-shadow:0 2px 6px rgba(0,0,0,0.5);letter-spacing:.3px;
  pointer-events:none;
}
.q-img{
  width:100% !important;
  max-width:100% !important;
  height:auto !important;
  min-height:170px;
  max-height:500px;
  object-fit:contain;
  display:block;
  margin:0 auto;
  border-radius:6px;
  filter:drop-shadow(0 2px 10px rgba(0,0,0,0.7));
  cursor:zoom-in;
}

/* Options with Distinct Colorful Neon Borders & Balanced Font */
.opts-list{display:flex;flex-direction:column;gap:9px;margin-bottom:12px;width:100%;box-sizing:border-box}
.opt{
  display:flex;align-items:flex-start;gap:10px;
  background:linear-gradient(180deg,#1e293b,#0f172a);
  border:1.5px solid #334155;border-radius:12px;padding:10px 12px;
  cursor:pointer;touch-action:manipulation;text-align:left;width:100%;
  box-sizing:border-box;
  box-shadow:0 3px 0 #070d14, 0 3px 8px rgba(0,0,0,0.3);
  transition:all .12s ease;overflow:hidden;
}
.opt:active{transform:translateY(2px);box-shadow:0 1px 0 #070d14}
.opt-letter{
  width:28px;height:28px;min-width:28px;border-radius:8px;
  background:#090e17;border:1.5px solid #334155;
  display:flex;align-items:center;justify-content:center;
  font-weight:900;font-size:12px;color:#94a3b8;margin-top:1px;flex-shrink:0;
}
.opt-letter.round{border-radius:50%}
.opt-text{
  font-size:13px;color:#f1f5f9;line-height:1.45;flex:1;min-width:0;
  font-weight:500;word-break:break-word;overflow-wrap:break-word;
}

/* Distinct Colorful Borders for each Option A, B, C, D, E */
.opt.opt-a{border-color:rgba(6,182,212,0.7);box-shadow:0 3px 0 #070d14, 0 2px 8px rgba(6,182,212,0.2)}
.opt.opt-a .opt-letter{color:#38bdf8;border-color:#06b6d4;background:rgba(6,182,212,0.15);box-shadow:0 0 8px rgba(6,182,212,0.35)}
.opt.opt-b{border-color:rgba(99,102,241,0.7);box-shadow:0 3px 0 #070d14, 0 2px 8px rgba(99,102,241,0.2)}
.opt.opt-b .opt-letter{color:#a5b4fc;border-color:#6366f1;background:rgba(99,102,241,0.15);box-shadow:0 0 8px rgba(99,102,241,0.35)}
.opt.opt-c{border-color:rgba(217,70,239,0.7);box-shadow:0 3px 0 #070d14, 0 2px 8px rgba(217,70,239,0.2)}
.opt.opt-c .opt-letter{color:#f0abfc;border-color:#d946ef;background:rgba(217,70,239,0.15);box-shadow:0 0 8px rgba(217,70,239,0.35)}
.opt.opt-d{border-color:rgba(16,185,129,0.7);box-shadow:0 3px 0 #070d14, 0 2px 8px rgba(16,185,129,0.2)}
.opt.opt-d .opt-letter{color:#6ee7b7;border-color:#10b981;background:rgba(16,185,129,0.15);box-shadow:0 0 8px rgba(16,185,129,0.35)}
.opt.opt-e{border-color:rgba(245,158,11,0.7);box-shadow:0 3px 0 #070d14, 0 2px 8px rgba(245,158,11,0.2)}
.opt.opt-e .opt-letter{color:#fde047;border-color:#f59e0b;background:rgba(245,158,11,0.15);box-shadow:0 0 8px rgba(245,158,11,0.35)}

/* Active Selected Option with Pulsing Glow Animation */
@keyframes selPulse{
  0%{border-color:#10b981;box-shadow:0 0 15px rgba(16,185,129,0.45), inset 0 0 8px rgba(16,185,129,0.2)}
  100%{border-color:#34d399;box-shadow:0 0 22px rgba(52,211,153,0.7), inset 0 0 12px rgba(52,211,153,0.3)}
}
.opt.sel{
  border-color:#10b981 !important;
  background:linear-gradient(135deg,#064e3b,#022c22) !important;
  animation:selPulse 1.8s ease-in-out infinite alternate !important;
}
.opt.sel .opt-letter{
  background:#10b981 !important;border-color:#34d399 !important;color:#fff !important;
  box-shadow:0 0 12px rgba(52,211,153,0.8) !important;
}
.opt.sel .opt-text{color:#f0fdf4 !important;font-weight:700}

/* Tipe 3: Kategori Matrix (Stacked Responsive Layout, Never Overflows) */
.cat-table{display:flex;flex-direction:column;gap:8px;width:100%;box-sizing:border-box}
.cat-row{
  background:linear-gradient(180deg,#1e293b,#0f172a);
  border:1.5px solid rgba(99,102,241,0.5);border-radius:12px;padding:10px 12px;
  display:flex;flex-direction:column;gap:8px;box-sizing:border-box;width:100%;
  box-shadow:0 3px 8px rgba(0,0,0,0.3), 0 0 12px rgba(99,102,241,0.1);
}
.cat-q{font-size:12.5px;color:#f8fafc;font-weight:600;line-height:1.45;word-break:break-word}
.cat-pills{display:flex;gap:7px;width:100%;box-sizing:border-box}
.cat-pill{
  flex:1;padding:7px 12px;border-radius:9px;font-size:12px;font-weight:900;
  background:#0f172a;border:1.5px solid #475569;color:#94a3b8;cursor:pointer;touch-action:manipulation;
  text-align:center;transition:all .15s ease;
}
.cat-pill:active{transform:scale(.97)}
.cat-pill.sel{
  background:linear-gradient(135deg,#059669,#047857);
  border-color:#34d399;color:#fff;
  box-shadow:0 0 14px rgba(52,211,153,0.6);
}

/* ═══ LIGHTBOX FULLSCREEN ZOOM GAMBAR (TIDAK AKAN KEPOTONG / FULL SCREEN) ═══ */
.modal-zoom-overlay{
  position:fixed !important;
  inset:0 !important;
  width:100vw !important;
  height:100vh !important;
  z-index:999999 !important;
  display:none;
  flex-direction:column;
  background:rgba(2,6,15,0.96) !important;
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  padding:max(12px, env(safe-area-inset-top)) 12px max(14px, env(safe-area-inset-bottom)) 12px;
  box-sizing:border-box;
}
.modal-zoom-overlay.on{
  display:flex !important;
}
.zoom-bar{
  display:flex;justify-content:space-between;align-items:center;gap:10px;
  padding:10px 14px;background:#0d1522;border:1.5px solid #38bdf8;
  border-radius:12px;margin-bottom:10px;flex:none;width:100%;box-sizing:border-box;
  box-shadow:0 4px 15px rgba(0,0,0,0.6);
}
.zoom-bar-title{
  font-size:13px;font-weight:900;color:#38bdf8;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.zoom-bar-close{
  background:#1e293b;border:1.5px solid #475569;color:#fff;
  border-radius:8px;padding:6px 14px;font-size:12.5px;font-weight:900;
  cursor:pointer;touch-action:manipulation;white-space:nowrap;flex:none;
}
.zoom-bar-close:active{
  background:#38bdf8;color:#000;
}
.zoom-view{
  flex:1 1 auto;
  width:100%;
  height:100%;
  min-height:280px;
  box-sizing:border-box;
  background:#050912;
  border:1.5px solid #1e293b;
  border-radius:14px;
  overflow:auto;
  -webkit-overflow-scrolling:touch;
  display:flex;
  justify-content:center;
  align-items:center;
  padding:12px;
  touch-action:pan-x pan-y pinch-zoom;
}
.zoom-view img{
  width:100% !important;
  max-width:100% !important;
  height:auto !important;
  min-height:200px !important;
  max-height:85vh !important;
  object-fit:contain !important;
  display:block !important;
  margin:auto !important;
  border-radius:6px;
  box-shadow:0 4px 20px rgba(0,0,0,0.8);
}
.zoom-bar-hint{
  font-size:10.5px;color:#94a3b8;font-weight:600;
  text-align:center;margin-top:8px;flex:none;padding:2px 0;
}

.subj-btn, .opt, .btn, .btn-flag, .cat-pill, .nd, .rev-jump-chip{
  cursor:pointer;touch-action:manipulation;pointer-events:auto!important;
}
.subj-btn > *, .opt > *, .btn > *, .cat-pill > *{
  pointer-events:none;
}

/* Action Buttons with Colorful Neon Borders & Large Click Targets */
.act-row{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;margin-bottom:10px;width:100%;box-sizing:border-box}
.act-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;width:100%;box-sizing:border-box}

.btn{
  min-height:44px;border:1.5px solid #38bdf8;border-radius:12px;
  background:linear-gradient(180deg,#1e293b,#0f172a);
  color:#f8fafc;font:900 13.5px system-ui;letter-spacing:.03em;
  box-shadow:0 4px 0 #070d14, 0 4px 12px rgba(0,0,0,0.4);
  cursor:pointer;touch-action:manipulation;
  display:flex;align-items:center;justify-content:center;gap:6px;
  transition:all .12s ease;box-sizing:border-box;padding:0 10px;white-space:nowrap;
}
.btn:active{transform:translateY(2px);box-shadow:0 2px 0 #070d14}

.btn-nav{
  background:linear-gradient(180deg,#1e293b,#0f172a);
  border:1.5px solid #06b6d4;color:#38bdf8;
  box-shadow:0 4px 0 #070d14, 0 0 12px rgba(6,182,212,0.25);
}
.btn-nav:hover{background:#1e293b;border-color:#38bdf8;color:#fff}
.btn-nav:disabled,.btn-nav.dis{opacity:.35;border-color:#334155;color:#64748b;cursor:not-allowed;box-shadow:none}

#btnNext{
  background:linear-gradient(135deg,#2563eb,#4f46e5);border:1.5px solid #60a5fa;color:#fff;
  box-shadow:0 4px 0 #1e1b4b, 0 0 18px rgba(37,99,235,0.45);
}
#btnNext:hover{background:linear-gradient(135deg,#3b82f6,#2563eb);border-color:#93c5fd}

.btn-flag{
  min-height:44px;padding:0 14px;border:1.5px solid #f59e0b;border-radius:12px;
  background:linear-gradient(180deg,#1e293b,#0f172a);color:#fbbf24;
  font:900 13px system-ui;cursor:pointer;touch-action:manipulation;
  box-shadow:0 4px 0 #070d14, 0 0 12px rgba(245,158,11,0.25);
  transition:all .15s ease;box-sizing:border-box;white-space:nowrap;
}
.btn-flag.on{
  background:linear-gradient(135deg,#f59e0b,#d97706);border-color:#fef08a;color:#000;
  box-shadow:0 4px 0 #78350f, 0 0 18px rgba(245,158,11,0.8);
  font-weight:900;
}
.btn-flag:active{transform:translateY(2px)}

.btn-submit{
  border-color:#10b981;background:linear-gradient(135deg,#059669,#047857);
  color:#fff;font-weight:900;box-shadow:0 4px 0 #064e3b, 0 0 16px rgba(16,185,129,0.5);
}
.btn-submit:active{transform:translateY(2px)}

.btn-back{
  border-color:#f43f5e;background:linear-gradient(180deg,#24181b,#140d10);
  color:#fda4af;box-shadow:0 4px 0 #1f1013, 0 0 12px rgba(244,63,94,0.3);
}

.btn-retry{
  border-color:#38bdf8;background:linear-gradient(135deg,#0284c7,#0369a1);
  color:#fff;font-weight:900;box-shadow:0 4px 0 #075985, 0 0 15px rgba(56,189,248,0.4);
}

/* ═══ SCREEN: RESULT ═══ */
.result-hero{text-align:center;padding:16px 0 10px}
.score-big{
  font-size:70px;font-weight:900;line-height:1;
  background:linear-gradient(180deg,#fff4d2,#ffc247 58%,#c98a12);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-fill-color:transparent;
}
.grade-txt{font-size:16px;font-weight:800;margin-top:6px}
.grade-a{color:#4ad07a} .grade-b{color:#3498db} .grade-c{color:#f1c40f} .grade-d{color:#e74c3c}
.result-meta-box{
  background:#0b1119;border:1px solid #2b3d50;border-radius:11px;
  padding:10px;margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:10.5px;
}
.result-meta-box div b{color:#fff;display:inline}
.result-meta-box div span{color:var(--dim);display:inline}

.res-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}
.rs-item{background:#0b1119;border:1px solid #2b3d50;border-radius:9px;padding:8px 5px;text-align:center}
.rs-val{font-size:20px;font-weight:900}
.rs-lbl{font-size:9px;color:var(--dim);margin-top:2px;letter-spacing:.3px;text-transform:uppercase}

/* ═══ REVIEW LIST & SCROLLBAR ═══ */
::-webkit-scrollbar{width:6px;height:6px}
::-webkit-scrollbar-track{background:rgba(0,0,0,.25);border-radius:10px}
::-webkit-scrollbar-thumb{background:#3a5064;border-radius:10px}
::-webkit-scrollbar-thumb:hover{background:#58a6ff}

.review-header-bar{
  display:flex;align-items:center;justify-content:space-between;gap:6px;
  margin:14px 0 8px;padding:8px 10px;background:#0b1119;border:1px solid #2b3d50;
  border-radius:10px;
}
.review-header-title{font-size:11.5px;font-weight:900;color:#ffd166;display:flex;align-items:center;gap:6px}
.review-header-sub{font-size:9.5px;color:var(--dim)}

/* KONTROL SCROLL ATAS / BAWAH & QUICK JUMP */
.rev-ctrl-bar{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  margin:12px 0 6px;padding:8px 10px;background:#0b1119;border:1px solid #2b3d50;
  border-radius:10px;
}
.rev-ctrl-info{display:flex;align-items:center;gap:6px}
.rev-ctrl-title{font-size:12px;font-weight:900;color:#ffd166}
.rev-ctrl-btns{display:flex;gap:6px}
.btn-ctrl{
  min-height:34px;padding:0 12px;font-size:11px;font-weight:900;
  background:linear-gradient(180deg,#2b3d50,#141d26);border:1px solid #3c5570;
  border-radius:8px;color:#eaf2ff;cursor:pointer;touch-action:manipulation;
  box-shadow:0 3px 0 #0a0f15;display:inline-flex;align-items:center;gap:4px;
}
.btn-ctrl:active{transform:translateY(2px);box-shadow:0 1px 0 #0a0f15}
.btn-ctrl:disabled, .btn-ctrl-big:disabled{opacity:.35;cursor:not-allowed;transform:none!important;box-shadow:none!important}

.rev-jump-wrap{
  display:flex;flex-wrap:wrap;gap:4px;
  background:#0b1119;border:1px solid #2b3d50;border-radius:10px;
  padding:8px;margin-bottom:10px;justify-content:center;
}
.rev-jump-chip{
  width:26px;height:26px;min-width:26px;border-radius:6px;
  background:#141f2d;border:1px solid #33465a;color:var(--dim);
  font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;
  cursor:pointer;touch-action:manipulation;transition:all .15s ease;
}
.rev-jump-chip.ok{background:#0d2f17;border-color:#4ad07a;color:#4ad07a}
.rev-jump-chip.no{background:#381313;border-color:#e74c3c;color:#ff7675}
.rev-jump-chip.blank{background:#2d2005;border-color:#ffb020;color:#ffd166}
.rev-jump-chip.active{
  border:2px solid #ffd166!important;color:#fff!important;
  box-shadow:0 0 10px rgba(255,209,102,.6);transform:scale(1.15);z-index:2;
}

.rev-ctrl-bar-bottom{
  display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;
}
.btn-ctrl-big{
  min-height:42px;padding:8px 12px;font-size:12px;font-weight:900;
  background:linear-gradient(180deg,#223447,#111b24);border:1px solid #3d5875;
  border-radius:10px;color:#fff;cursor:pointer;touch-action:manipulation;
  box-shadow:0 3px 0 #0a0f15;display:flex;align-items:center;justify-content:center;gap:6px;
}
.btn-ctrl-big:active{transform:translateY(2px);box-shadow:0 1px 0 #0a0f15}

.rev-bottom-ctrl{
  display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;
}

.review-wrap{
  margin-bottom:10px;
  padding:2px 0;
}
.rev-item{
  background:#0a1119;border:1px solid #2b3d50;border-radius:12px;
  padding:12px 13px;touch-action:pan-y!important;
  -webkit-user-select:text!important;user-select:text!important;
  box-shadow:0 2px 6px rgba(0,0,0,.35);
}
.rev-item.ok{border-color:rgba(74,208,122,.5);background:rgba(39,174,96,.08);border-left:4px solid #4ad07a}
.rev-item.no{border-color:rgba(231,76,60,.5);background:rgba(231,76,60,.08);border-left:4px solid #e74c3c}
.rev-item.blank{border-color:rgba(255,176,32,.5);background:rgba(255,176,32,.08);border-left:4px solid #ffb020}

.rev-top-bar{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  margin-bottom:7px;padding-bottom:5px;border-bottom:1px solid rgba(255,255,255,.07);
}
.rev-q-num{font-size:10.5px;font-weight:900;color:#ffd166}
.rev-badge{font-size:9px;font-weight:900;padding:2px 7px;border-radius:5px;letter-spacing:.3px}
.rev-badge.ok{background:rgba(74,208,122,.2);color:#4ad07a;border:1px solid rgba(74,208,122,.4)}
.rev-badge.no{background:rgba(231,76,60,.2);color:#ff7675;border:1px solid rgba(231,76,60,.4)}
.rev-badge.blank{background:rgba(255,176,32,.2);color:#ffd166;border:1px solid rgba(255,176,32,.4)}

.rev-q{
  font-size:12.5px;color:var(--txt);line-height:1.55;margin-bottom:8px;
  font-weight:500;touch-action:pan-y!important;
}
.rev-ans{font-size:11.5px;display:flex;flex-direction:column;gap:4px;margin-bottom:6px}
.rev-ans .ok-tag{background:rgba(74,208,122,.2);color:#4ad07a;border-radius:5px;padding:3px 7px;display:inline-block;border:1px solid rgba(74,208,122,.3);font-weight:700}
.rev-ans .no-tag{background:rgba(231,76,60,.2);color:#ff7675;border-radius:5px;padding:3px 7px;display:inline-block;border:1px solid rgba(231,76,60,.3);font-weight:700}
.rev-expl{
  font-size:11px;color:#c2d1e0;margin-top:6px;line-height:1.45;
  background:rgba(0,0,0,.3);padding:7px 9px;border-radius:7px;
  border:1px solid rgba(255,255,255,.05);
}

/* ═══ MODAL ═══ */
.ov{
  position:fixed;inset:0;z-index:99;display:none;place-items:center;
  background:#04070acc;backdrop-filter:blur(8px);padding:14px;
}
.ov.on{display:grid}
.ovCard{
  width:min(92%,340px);text-align:center;padding:18px 14px;
  border:1px solid #3a5064;border-radius:16px;
  background:linear-gradient(180deg,#1c2735,#0c1219);
  box-shadow:0 20px 46px #0009,inset 0 1px 0 rgba(255,255,255,.1);
  animation:pop .22s ease;
}
@keyframes pop{from{transform:scale(.92);opacity:0}to{transform:scale(1);opacity:1}}
.ovCard h3{font-size:17px;font-weight:900;margin-bottom:6px;color:#fff}
.ovCard p{font-size:11.5px;color:var(--dim);margin-bottom:15px;line-height:1.5;white-space:pre-wrap}
.ovBtns{display:grid;grid-template-columns:1fr 1fr;gap:8px}

/* ═══ PROTEKSI KEAMANAN UJIAN ═══ */
.securityCard{
  border:1px solid #e74c3c !important;
  box-shadow:0 0 35px rgba(231,76,60,.45), 0 20px 46px #000c !important;
}
.sec-badge{
  display:inline-block;padding:3px 12px;border-radius:20px;
  background:#491212;border:1px solid #e74c3c;
  color:#ff9f9f;font-size:10.5px;font-weight:800;letter-spacing:.6px;
}
.sec-info-box{
  background:#130b0b;border:1px solid #4a1c1c;border-radius:10px;
  padding:10px 12px;margin:10px 0 14px;text-align:left;font-size:11.5px;
}
.sec-info-item{display:flex;justify-content:space-between;margin-bottom:5px;color:var(--dim)}
.sec-info-item b{color:#fff}
.sec-info-item:last-child{margin-bottom:0}

/* ═══ TOAST ═══ */
.toast{
  position:fixed;top:14px;left:50%;transform:translateX(-50%) translateY(-90px);
  background:#131c28;border:1px solid #3a5064;border-radius:11px;
  padding:9px 18px;font-size:12px;color:#ffd166;z-index:200;
  transition:transform .26s cubic-bezier(.34,1.56,.64,1);
  white-space:nowrap;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.6);
}
.toast.on{transform:translateX(-50%) translateY(0)}

@media(max-width:380px){.score-big{font-size:56px}.subj-grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="app">
  <div class="cab">

    <!-- HEADER -->
    <div class="hd">
      <div class="hd-left">
        <div class="hd-ico" id="hdIco">🎓</div>
        <div>
          <div class="hd-title" id="hdTitle">MZKYZAK TKA CENTER</div>
          <div class="hd-sub" id="hdSub">Sistem Ujian Akademik</div>
        </div>
      </div>
      <div class="timer-box" id="timerBox" style="display:none">--:--</div>
    </div>

    <!-- ═══ SCREEN 1: MENU UTAMA ═══ -->
    <div id="scrMenu" class="scr on">
      <div class="menu-hero">
        <span class="big-icon">🎓</span>
        <h1>MZKYZAK TKA CENTER</h1>
        <p>Pilih mata pelajaran untuk memulai ujian</p>
      </div>

      <div class="cat-label"><span class="cat-wajib">WAJIB</span> Mata Pelajaran Wajib</div>
      <div class="subj-grid" id="wajibGrid">
        ${wajibHTML}
      </div>

      <div class="cat-label" style="margin-top:14px"><span class="cat-pilihan">PILIHAN</span> Mata Pelajaran Kejuruan</div>
      <div class="subj-grid" id="pilihanGrid">
        ${pilihanHTML}
      </div>

      <div class="info-notice">
        💡 Pilih mapel di atas untuk memasukkan nama peserta sebelum ujian dimulai.
      </div>
    </div>

    <!-- ═══ SCREEN 2: REGISTRASI / FORM NAMA ═══ -->
    <div id="scrRegist" class="scr">
      <div class="form-hero">
        <div class="subj-badge-lg" id="formSubjBadge">📘 UJIAN TKA — BAHASA INDONESIA</div>
        <div class="form-title">Registrasi Peserta Ujian</div>
        <p class="form-desc">Masukkan nama peserta untuk memulai ujian.</p>
      </div>

      <div class="form-card">
        <label class="form-label" for="inputPlayerName">Nama Peserta</label>
        <input type="text" id="inputPlayerName" class="name-input" placeholder="Ketik nama peserta di sini..." maxlength="35" autocomplete="off" spellcheck="false" value="${defaultPlayerName.replace(/"/g, "&quot;")}">

        <div class="form-meta-box">
          <div class="meta-item">
            <span id="formSubjNameLabel">Mata Pelajaran</span>
            <b id="formSubjVal">—</b>
          </div>
          <div class="meta-item">
            <span>Jumlah Soal</span>
            <b id="formCountVal">— Soal</b>
          </div>
          <div class="meta-item">
            <span>Durasi Waktu</span>
            <b id="formDurationVal">— Menit</b>
          </div>
          <div class="meta-item">
            <span>Status Bank</span>
            <b id="formStatusVal" style="color:#4ad07a">Siap Dikerjakan</b>
          </div>
        </div>

        <div class="act-row2" style="margin-top:14px">
          <button class="btn btn-back" id="btnCancelName" type="button" onclick="window.tka && window.tka.cancelName()">❌ Batal</button>
          <button class="btn btn-submit" id="btnStartExam" type="button" onclick="window.tka && window.tka.startExamClick()">🚀 Mulai Ujian</button>
        </div>
      </div>
    </div>

    <!-- ═══ SCREEN 3: EXAM ═══ -->
    <div id="scrExam" class="scr">
      <div class="exam-stats">
        <div class="stat-pill">Soal <b id="qCurr">1</b>/<b id="qTotal">1</b></div>
        <div class="stat-pill pill-ans">Dijawab: <b id="qAnswered">0</b></div>
        <div class="stat-pill pill-flg">Ragu: <b id="qFlagged">0</b></div>
      </div>

      <div class="prog-wrap">
        <div class="prog-track"><div class="prog-fill" id="progFill" style="width:0%"></div></div>
        <div class="prog-lbl"><span id="progAns">0 dijawab</span><span id="progTot">0 soal</span></div>
      </div>

      <div class="nav-dots" id="navDots"></div>

      <div class="q-card">
        <div class="q-meta">
          <span class="q-num-label" id="qNumLabel">SOAL 1</span>
          <span class="pgk-tag single" id="pgkTag">🔘 PILIHAN GANDA SEDERHANA</span>
        </div>
        <div class="q-img-wrap" id="qImgWrap" style="display:none" onclick="window.tka && window.tka.openImgZoom(this)">
          <div class="q-img-hint">🔍 Ketuk gambar untuk memperbesar layar penuh</div>
          <img id="qImg" class="q-img" alt="Ilustrasi Soal" />
        </div>
        <div class="q-text" id="qText">...</div>
      </div>

      <!-- TEMPAT OPSI (3 TIPE PILIHAN GANDA) -->
      <div class="opts-list" id="optsList"></div>

      <!-- NAV BUTTONS -->
      <div class="act-row">
        <button class="btn btn-nav" id="btnPrev" type="button" onclick="event.stopPropagation();window.tka && window.tka.prevQuestion(event)">◀ Mundur</button>
        <button class="btn-flag" id="btnFlag" type="button" onclick="event.stopPropagation();window.tka && window.tka.toggleFlag(event)">🚩 Ragu-ragu</button>
        <button class="btn btn-nav" id="btnNext" type="button" onclick="event.stopPropagation();window.tka && window.tka.nextQuestion(event)">Lanjut ▶</button>
      </div>

      <div class="act-row2">
        <button class="btn btn-back" id="btnBackMenu" type="button" onclick="window.tka && window.tka.askExitExam()">✕ Keluar</button>
        <button class="btn btn-submit" id="btnSubmit" type="button" onclick="window.tka && window.tka.askSubmit()">✓ Selesai Ujian</button>
      </div>
    </div>

    <!-- ═══ SCREEN 4: RESULT ═══ -->
    <div id="scrResult" class="scr">
      <div class="result-hero">
        <div id="resultEmoji" style="font-size:44px">🏆</div>
        <div class="score-big" id="scoreBig">0</div>
        <div class="grade-txt" id="gradeText">—</div>
      </div>

      <div class="result-meta-box">
        <div><span>Peserta: </span><b id="resMetaName">—</b></div>
        <div><span>Mata Pelajaran: </span><b id="resMetaSubj">—</b></div>
        <div><span>Durasi: </span><b id="resMetaDuration">—</b></div>
        <div><span>Selesai: </span><b id="resMetaTime">—</b></div>
      </div>

      <div class="res-stats">
        <div class="rs-item"><div class="rs-val" style="color:#4ad07a" id="rsCorrect">0</div><div class="rs-lbl">✓ Benar</div></div>
        <div class="rs-item"><div class="rs-val" style="color:#e74c3c" id="rsWrong">0</div><div class="rs-lbl">✗ Salah</div></div>
        <div class="rs-item"><div class="rs-val" style="color:var(--dim)" id="rsBlank">0</div><div class="rs-lbl">○ Tidak Dijawab</div></div>
      </div>

      <!-- NAVIGASI PEMBAHASAN: TOMBOL ATAS & BAWAH -->
      <div class="rev-ctrl-bar">
        <div class="rev-ctrl-info">
          <span class="rev-ctrl-title" id="revCurrLabel">Soal #1</span>
          <span class="rev-badge" id="revStatusBadge">—</span>
        </div>
        <div class="rev-ctrl-btns">
          <button class="btn btn-ctrl" id="btnRevPrevTop" type="button" onclick="window.tka && window.tka.revPrev()">⬆️ Atas</button>
          <button class="btn btn-ctrl" id="btnRevNextTop" type="button" onclick="window.tka && window.tka.revNext()">⬇️ Bawah</button>
        </div>
      </div>

      <!-- QUICK JUMP NOMOR SOAL PEMBAHASAN -->
      <div class="rev-jump-wrap" id="revJumpWrap"></div>

      <!-- KARTU SOAL PEMBAHASAN (TAMPIL LENGKAP TANPA PERLU SCROLL) -->
      <div class="review-wrap" id="reviewWrap"></div>

      <div class="act-row2">
        <button class="btn btn-back" id="btnBackResult" type="button" onclick="window.tka && window.tka.exitToMenu()">← Menu Utama</button>
        <button class="btn btn-retry" id="btnRetry" type="button" onclick="window.tka && window.tka.retryExam()">🔄 Ulangi Ujian</button>
      </div>
    </div>

    <!-- ═══ MODAL KONFIRMASI PENGUMPULAN ═══ -->
    <div class="ov" id="modalSubmit">
      <div class="ovCard">
        <h3>⚠️ Selesai Ujian?</h3>
        <p id="modalSubmitTxt">Yakin ingin mengumpulkan jawaban sekarang?</p>
        <div class="ovBtns">
          <button class="btn btn-back" id="btnModalSubmitCancel" type="button" onclick="window.tka && window.tka.closeModals()">Batal</button>
          <button class="btn btn-submit" id="btnModalSubmitOk" type="button" onclick="window.tka && window.tka.submitExam()">Kumpulkan ✓</button>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL KONFIRMASI KELUAR ═══ -->
    <div class="ov" id="modalExit">
      <div class="ovCard">
        <h3>⚠️ Tinggalkan Ujian?</h3>
        <p>Ujian sedang berlangsung! Jawaban belum dikumpulkan.\nKeluar ke menu utama sekarang?</p>
        <div class="ovBtns">
          <button class="btn btn-back" id="btnModalExitCancel" type="button" onclick="window.tka && window.tka.closeModals()">Lanjut Ujian</button>
          <button class="btn btn-submit" id="btnModalExitOk" style="background:linear-gradient(180deg,#c0392b,#78281f);border-color:#e74c3c;color:#fff" type="button" onclick="window.tka && window.tka.exitToMenu()">Keluar Menu</button>
        </div>
      </div>
    </div>

  
    <div class="ov" id="modalSecurity">
      <div class="ovCard securityCard">
        <div class="sec-badge">🚨 PROTEKSI KEAMANAN UJIAN TKA</div>
        <h3 style="color:#ff6b6b;font-size:18px;margin-top:8px">⚠️ DILARANG KELUAR UJIAN</h3>
        <p id="modalSecurityTxt">Anda terdeteksi keluar dari layar ujian atau berpindah aplikasi/chat bot!\n\nDemi menjaga integritas dan kejujuran ujian, sesi ujian dihentikan. Anda harus mengulang ujian dari awal.</p>
        <div class="sec-info-box">
          <div class="sec-info-item"><span>Status:</span> <b style="color:#ff6b6b">Pelanggaran Terdeteksi</b></div>
          <div class="sec-info-item"><span>Aturan:</span> <b>Dilarang Tutup / Ganti Tab</b></div>
          <div class="sec-info-item"><span>Tindakan:</span> <b>Sesi Ujian Direset</b></div>
        </div>
        <div class="ovBtns" style="margin-top:14px">
          <button class="btn btn-back" id="btnSecurityMenu" type="button" onclick="window.tka && window.tka.securityMenu()">🏠 Menu Utama</button>
          <button class="btn btn-submit" id="btnSecurityRestart" style="background:linear-gradient(180deg,#c0392b,#78281f);border-color:#e74c3c;color:#fff" type="button" onclick="window.tka && window.tka.securityRestart()">🔄 Mulai Ujian Ulang</button>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL ZOOM GAMBAR (LIGHTBOX FULLSCREEN) ═══ -->
    <div id="modalImgZoom" class="modal-zoom-overlay" onclick="window.tka && window.tka.closeImgZoom()">
      <div class="zoom-bar" onclick="event.stopPropagation()">
        <span class="zoom-bar-title">🔍 Ilustrasi & Diagram Soal</span>
        <button class="zoom-bar-close" type="button" onclick="window.tka && window.tka.closeImgZoom()">✕ Tutup</button>
      </div>
      <div class="zoom-view" onclick="event.stopPropagation()">
        <img id="zoomImgTarget" alt="Ilustrasi Diperbesar" />
      </div>
      <div class="zoom-bar-hint" onclick="event.stopPropagation()">💡 Geser atau zoom untuk melihat detail teks & diagram</div>
    </div>

    <!-- ═══ TOAST ═══ -->
    <div class="toast" id="toast"></div>

  </div>
</div>

<!-- SCRIPT 1: LOGIKA & SISTEM TKA MODERN -->
<script>
'use strict';
(function(){
  var D = document;
  function $$(id){ return D.getElementById(id); }

  var ALL_BANKS = ${JSON.stringify(allBanks)};
  var SUBJECTS_META = ${JSON.stringify(subjectsMeta)};
  var DEFAULT_PLAYER_NAME = ${JSON.stringify(defaultPlayerName)};
  var INITIAL_SUB = ${JSON.stringify(initialSubId)};

  // State
  var selectedSub = null;
  var activePlayerName = DEFAULT_PLAYER_NAME;
  var examQuestions = [];
  var currentIdx = 0;
  var userAnswers = {};
  var flaggedQuestions = {};
  var timerInterval = null;
  var secondsLeft = 0;
  var totalExamSeconds = 0;
  var examStartTime = 0;
  var isSubmitted = false;
  var isExamActive = false;
  var isExamLockedBySecurity = false;
  var activeReviewIdx = 0;
  var currentReviewList = [];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = a[i];
      a[i] = a[j];
      a[j] = temp;
    }
    return a;
  }

  function formatTime(s) {
    var m = Math.floor(s / 60);
    var sec = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function showToast(msg, duration) {
    var t = $$('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    setTimeout(function(){ t.classList.remove('on'); }, duration || 2500);
  }

  function showScreen(scrId) {
    var screens = ['scrMenu', 'scrRegist', 'scrExam', 'scrResult'];
    for (var i = 0; i < screens.length; i++) {
      var el = $$(screens[i]);
      if (el) el.classList.remove('on');
    }
    var target = $$(scrId);
    if (target) target.classList.add('on');
  }

  function updateHeader(icon, title, sub, showTimer) {
    $$('hdIco').textContent = icon;
    $$('hdTitle').textContent = title;
    $$('hdSub').textContent = sub;
    $$('timerBox').style.display = showTimer ? '' : 'none';
  }

  function showMenuScreen() {
    isExamActive = false;
    isExamLockedBySecurity = false;
    if (timerInterval) clearInterval(timerInterval);
    try { sessionStorage.removeItem('tka_active_exam'); } catch(e) {}
    selectedSub = null;
    updateHeader('🎓', 'MZKYZAK TKA CENTER', 'Pilih Mata Pelajaran', false);
    showScreen('scrMenu');
  }

  // ─── 2. ALUR MEMILIH MAPEL (FORM INPUT NAMA) ───
  function selectSubject(subId) {
    var meta = SUBJECTS_META.find(function(s){ return s.id === subId; });
    var rawBank = ALL_BANKS[subId] || [];

    if (!rawBank || rawBank.length === 0) {
      showToast('⚠️ Soal untuk mapel ' + (meta ? meta.label : subId) + ' belum tersedia!', 2800);
      return;
    }

    selectedSub = meta;
    showToast('📘 Mapel ' + meta.label + ' dipilih.', 2000);

    // Update Form Registrasi
    $$('formSubjBadge').textContent = meta.icon + ' UJIAN TKA — ' + meta.label.toUpperCase();
    $$('formSubjVal').textContent = meta.label;
    $$('formCountVal').textContent = rawBank.length + ' Soal';
    $$('formDurationVal').textContent = meta.duration + ' Menit';
    $$('formStatusVal').textContent = '✅ Siap Dikerjakan';

    var nameInp = $$('inputPlayerName');
    if (nameInp && !nameInp.value) {
      nameInp.value = DEFAULT_PLAYER_NAME;
    }

    updateHeader(meta.icon, 'TKA ' + meta.label.toUpperCase(), 'Form Peserta Ujian', false);
    showScreen('scrRegist');
  }

  // ─── 3. MULAI UJIAN TKA ───
  function handleStartExamClick() {
    if (!selectedSub) {
      showToast('⚠️ Silakan pilih mata pelajaran terlebih dahulu.', 2400);
      showMenuScreen();
      return;
    }

    var nameVal = ($$('inputPlayerName').value || '').trim();
    if (!nameVal) {
      showToast('⚠️ Nama peserta tidak boleh kosong!', 2400);
      var inp = $$('inputPlayerName');
      if (inp) inp.focus();
      return;
    }

    activePlayerName = nameVal;
    startExam(selectedSub.id, activePlayerName);
  }

  function startExam(subId, playerName) {
    var meta = SUBJECTS_META.find(function(s){ return s.id === subId; });
    var rawBank = ALL_BANKS[subId] || [];

    if (!rawBank || rawBank.length === 0) {
      showToast('⚠️ Bank soal ' + (meta ? meta.label : subId) + ' belum tersedia!', 2600);
      showMenuScreen();
      return;
    }

    selectedSub = meta;
    activePlayerName = playerName || activePlayerName || 'Peserta';
    isSubmitted = false;
    isExamActive = true;
    isExamLockedBySecurity = false;
    currentIdx = 0;
    userAnswers = {};
    flaggedQuestions = {};
    totalExamSeconds = (meta.duration || 45) * 60;
    secondsLeft = totalExamSeconds;
    examStartTime = Date.now();

    try {
      sessionStorage.setItem('tka_active_exam', JSON.stringify({
        subId: meta.id,
        label: meta.label,
        playerName: activePlayerName,
        time: Date.now()
      }));
    } catch(e) {}

    // Normalisasi & Deteksi 3 Tipe Soal
    var normalized = rawBank.map(function(q, i) {
      var qType = 'single_choice';
      if (q.type === 'category' || q.type === 'category_choice' || q.type === 'true_false' || (Array.isArray(q.statements) && q.statements.length > 0)) {
        qType = 'category_choice';
      } else if (q.type === 'complex' || q.type === 'complex_choice' || (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 1) || (typeof q.correctAnswer === 'string' && /^[A-E]{2,}$/i.test(q.correctAnswer.trim()))) {
        qType = 'complex_choice';
      } else {
        qType = 'single_choice';
      }

      var rawOpts = q.options || q.opsi || [];
      var opts = rawOpts.map(function(o, oi) {
        var letter = ['A','B','C','D','E'][oi];
        if (typeof o === 'string') {
          return { id: letter, text: o.replace(/^[A-E][.)\s]+\s*/i, '').trim() };
        }
        return { id: (o.id || letter).toUpperCase(), text: o.text || o.teks || '' };
      });

      var rawKey = q.correctAnswer || q.kunci_jawaban || q.kunci || q.correct_answer || q.jawaban || q.correctOptionId || '';
      var cleanKey = '';
      if (typeof rawKey === 'string') {
        if (qType === 'category_choice') {
          cleanKey = rawKey.trim();
        } else if (qType === 'complex_choice') {
          var letters = rawKey.toUpperCase().match(/[A-E]/g);
          cleanKey = letters ? Array.from(new Set(letters)).sort().join('') : 'A';
        } else {
          var m = rawKey.match(/^[A-E]/i);
          cleanKey = m ? m[0].toUpperCase() : rawKey.trim().toUpperCase();
        }
      }

      var correctAnswersArr = [];
      if (Array.isArray(q.correctAnswers)) {
        correctAnswersArr = q.correctAnswers.map(function(x){ return String(x).trim().toUpperCase(); }).sort();
      } else if (cleanKey && qType === 'complex_choice') {
        correctAnswersArr = cleanKey.split('').sort();
      }

      return {
        id: q.id || q.kode || ('Q' + (i + 1)),
        question: q.question || q.soal || '',
        qType: qType,
        options: opts,
        statements: q.statements || null,
        correctAnswer: cleanKey || (correctAnswersArr[0] || 'A'),
        correctAnswers: correctAnswersArr,
        explanation: q.explanation || q.penjelasan || q.pembahasan || '',
        topic: q.topic || q.kategori || q.tipe || '',
        imageUrl: q.imageUrl || q.image || q.gambar || ''
      };
    });

    examQuestions = normalized;

    updateHeader(meta.icon, meta.label, 'Peserta: ' + activePlayerName, true);
    buildNavDots();
    renderQuestion(0);
    showScreen('scrExam');
    startTimer();
  }

  // ─── NAV DOTS ───
  function buildNavDots() {
    var wrap = $$('navDots');
    wrap.innerHTML = '';
    examQuestions.forEach(function(q, i) {
      var d = D.createElement('button');
      d.type = 'button';
      d.className = 'nd';
      d.textContent = i + 1;
      d.id = 'nd_' + i;
      d.setAttribute('data-ndidx', i);
      d.onclick = function() {
        if (window.tka) window.tka.renderQuestion(i);
      };
      wrap.appendChild(d);
    });
  }

  function refreshDots() {
    examQuestions.forEach(function(q, i) {
      var d = $$('nd_' + i);
      if (!d) return;
      var ans = userAnswers[q.id];
      var hasAns = false;
      if (Array.isArray(ans)) hasAns = ans.length > 0;
      else if (ans && typeof ans === 'object') hasAns = Object.keys(ans).length > 0;
      else hasAns = !!ans;

      var isFlag = !!flaggedQuestions[q.id];
      var isCur = (i === currentIdx);
      var cls = 'nd';
      if (isCur) cls += ' cur';
      if (isFlag) cls += ' flg';
      else if (hasAns) cls += ' ans';
      d.className = cls;
    });
  }

  // ─── RENDER SOAL ───
  function renderQuestion(idx) {
    if (idx < 0 || idx >= examQuestions.length) return;
    currentIdx = idx;
    var q = examQuestions[idx];

    var answeredCount = Object.keys(userAnswers).filter(function(k){
      var ans = userAnswers[k];
      if (Array.isArray(ans)) return ans.length > 0;
      if (ans && typeof ans === 'object') return Object.keys(ans).length > 0;
      return !!ans;
    }).length;
    var flaggedCount = Object.keys(flaggedQuestions).filter(function(k){ return flaggedQuestions[k]; }).length;

    $$('qCurr').textContent = idx + 1;
    $$('qTotal').textContent = examQuestions.length;
    $$('qAnswered').textContent = answeredCount;
    $$('qFlagged').textContent = flaggedCount;
    $$('progAns').textContent = answeredCount + ' dijawab';
    $$('progTot').textContent = examQuestions.length + ' soal';
    $$('progFill').style.width = ((answeredCount / examQuestions.length) * 100) + '%';

    $$('qNumLabel').textContent = 'SOAL ' + (idx + 1) + ' DARI ' + examQuestions.length + (q.topic ? ' · ' + q.topic : '');
    $$('qText').textContent = q.question;

    var imgWrap = $$('qImgWrap');
    var qImg = $$('qImg');
    if (imgWrap && qImg) {
      if (q.imageUrl) {
        qImg.onerror = function() {
          imgWrap.style.display = 'none';
        };
        qImg.src = q.imageUrl;
        imgWrap.style.display = 'flex';
      } else {
        imgWrap.style.display = 'none';
        qImg.onerror = null;
        qImg.removeAttribute('src');
      }
    }

    var tagEl = $$('pgkTag');
    if (q.qType === 'complex_choice') {
      tagEl.textContent = '☑️ PILIHAN GANDA KOMPLEKS (Bisa >1 Jawaban)';
      tagEl.className = 'pgk-tag complex';
    } else if (q.qType === 'category_choice') {
      tagEl.textContent = '⚖️ PILIHAN GANDA KATEGORI (Pernyataan)';
      tagEl.className = 'pgk-tag category';
    } else {
      tagEl.textContent = '🔘 PILIHAN GANDA SEDERHANA (Pilih 1 Jawaban)';
      tagEl.className = 'pgk-tag single';
    }

    var fb = $$('btnFlag');
    fb.textContent = flaggedQuestions[q.id] ? '🚩 Ragu (Ya)' : '🚩 Ragu-ragu';
    fb.className = 'btn-flag' + (flaggedQuestions[q.id] ? ' on' : '');

    var prevBtn = $$('btnPrev');
    var nextBtn = $$('btnNext');
    if (idx === 0) { prevBtn.classList.add('dis'); prevBtn.setAttribute('data-disabled', '1'); }
    else { prevBtn.classList.remove('dis'); prevBtn.removeAttribute('data-disabled'); }
    if (idx === examQuestions.length - 1) { nextBtn.classList.add('dis'); nextBtn.setAttribute('data-disabled', '1'); }
    else { nextBtn.classList.remove('dis'); nextBtn.removeAttribute('data-disabled'); }

    var list = $$('optsList');
    list.innerHTML = '';

    var hasStatements = q.statements && Array.isArray(q.statements) && q.statements.length > 0;
    var hasOptions = q.options && Array.isArray(q.options) && q.options.length > 0;

    if (q.qType === 'category_choice' || (hasStatements && !hasOptions)) {
      var catTable = D.createElement('div');
      catTable.className = 'cat-table';
      var userCatAns = userAnswers[q.id] || {};

      (q.statements || []).forEach(function(stmt, si) {
        var row = D.createElement('div');
        row.className = 'cat-row';

        var sText = D.createElement('div');
        sText.className = 'cat-q';
        sText.textContent = (si + 1) + '. ' + stmt.text;

        var pills = D.createElement('div');
        pills.className = 'cat-pills';

        var choices = stmt.choices || ['Benar', 'Salah'];
        var stmtKey = stmt.id !== undefined ? String(stmt.id) : String(si);
        var curVal = (userCatAns && (userCatAns[stmtKey] !== undefined ? userCatAns[stmtKey] : userCatAns[si])) || '';
        choices.forEach(function(ch) {
          var pill = D.createElement('button');
          pill.type = 'button';
          var isSel = String(curVal).trim().toLowerCase() === String(ch).trim().toLowerCase();
          pill.className = 'cat-pill' + (isSel ? ' sel' : '');
          pill.textContent = ch;
          pill.setAttribute('data-catpill', '1');
          pill.setAttribute('data-qid', q.id);
          pill.setAttribute('data-stmtkey', stmtKey);
          pill.setAttribute('data-ch', ch);
          pill.onclick = function(e) {
            if (e) {
              if (e.preventDefault) e.preventDefault();
              if (e.stopPropagation) e.stopPropagation();
            }
            if (window.tka) window.tka.pickCatPill(stmtKey, ch);
          };
          pills.appendChild(pill);
        });

        row.appendChild(sText);
        row.appendChild(pills);
        catTable.appendChild(row);
      });

      list.appendChild(catTable);
    } else if (hasOptions) {
      q.options.forEach(function(opt) {
        var btn = D.createElement('button');
        btn.type = 'button';

        var isSelected = false;
        if (q.qType === 'complex_choice') {
          var curArr = userAnswers[q.id] || [];
          isSelected = curArr.indexOf(opt.id) >= 0;
        } else {
          isSelected = userAnswers[q.id] === opt.id;
        }

        var optLetterCls = ' opt-' + String(opt.id || '').toLowerCase();
        btn.className = 'opt' + optLetterCls + (isSelected ? ' sel' : '');
        btn.setAttribute('data-optid', opt.id);
        btn.setAttribute('data-qid', q.id);
        btn.onclick = function(e) {
          if (e) {
            if (e.preventDefault) e.preventDefault();
            if (e.stopPropagation) e.stopPropagation();
          }
          if (window.tka) window.tka.pickAnswer(opt.id);
        };

        var badgeClass = q.qType === 'complex_choice' ? 'opt-letter' : 'opt-letter round';
        var checkMark = q.qType === 'complex_choice' ? (isSelected ? '☑ ' : '☐ ') : '';

        btn.innerHTML =
          '<div class="' + badgeClass + '">' + checkMark + opt.id + '</div>' +
          '<div class="opt-text">' + opt.text + '</div>';

        list.appendChild(btn);
      });
    }

    refreshDots();
  }

  // ─── PILIH JAWABAN ───
  function pickAnswer(q, optId) {
    if (isSubmitted) return;

    if (q.qType === 'complex_choice') {
      var curVal = userAnswers[q.id];
      var arr = Array.isArray(curVal) ? curVal.slice() : (curVal ? [curVal] : []);
      var pos = arr.indexOf(optId);
      if (pos >= 0) arr.splice(pos, 1);
      else arr.push(optId);
      userAnswers[q.id] = arr;
    } else {
      userAnswers[q.id] = optId;
    }

    renderQuestion(currentIdx);
  }

  var _isFlagging = false;
  function toggleFlag() {
    if (_isFlagging) return;
    var q = examQuestions[currentIdx];
    if (!q) return;
    _isFlagging = true;
    flaggedQuestions[q.id] = !flaggedQuestions[q.id];
    var isFlg = !!flaggedQuestions[q.id];
    showToast(isFlg ? '🚩 Soal ditandai ragu-ragu' : '🏳️ Tanda ragu-ragu dihapus', 1200);
    renderQuestion(currentIdx);
    setTimeout(function() {
      _isFlagging = false;
    }, 350);
  }

  var _isNavigating = false;
  function navigateQuestion(delta) {
    if (_isNavigating) return;
    var targetIdx = currentIdx + delta;
    if (targetIdx < 0 || targetIdx >= examQuestions.length) return;
    _isNavigating = true;
    currentIdx = targetIdx;
    renderQuestion(currentIdx);
    setTimeout(function() {
      _isNavigating = false;
    }, 350);
  }

  // ─── TIMER (SINGLE PER SESI) ───
  function startTimer() {
    clearInterval(timerInterval);
    updateTimerUI();
    timerInterval = setInterval(function() {
      secondsLeft--;
      updateTimerUI();
      if (secondsLeft <= 0) {
        clearInterval(timerInterval);
        showToast('⏰ Waktu Ujian Habis! Mengumpulkan...', 3000);
        submitExam();
      }
    }, 1000);
  }

  function updateTimerUI() {
    var tb = $$('timerBox');
    tb.textContent = formatTime(secondsLeft);
    var ratio = secondsLeft / totalExamSeconds;
    tb.className = 'timer-box' + (ratio < 0.1 ? ' crit' : ratio < 0.25 ? ' warn' : '');
  }

  // ─── MODAL DIALOGS ───
  function askSubmit() {
    if (isSubmitted) return;
    var answered = Object.keys(userAnswers).filter(function(k){
      var ans = userAnswers[k];
      if (Array.isArray(ans)) return ans.length > 0;
      if (ans && typeof ans === 'object') return Object.keys(ans).length > 0;
      return !!ans;
    }).length;
    var blank = examQuestions.length - answered;
    var flagged = Object.keys(flaggedQuestions).filter(function(k){ return flaggedQuestions[k]; }).length;

    var txt = answered + ' dari ' + examQuestions.length + ' soal dijawab.';
    if (blank > 0) txt += '\\n⚠️ ' + blank + ' soal belum terisi!';
    if (flagged > 0) txt += '\\n🚩 ' + flagged + ' soal masih bertanda ragu.';
    txt += '\\n\\nYakin ingin menyelesaikan ujian sekarang?';

    $$('modalSubmitTxt').textContent = txt;
    $$('modalSubmit').classList.add('on');
  }

  function closeModals() {
    $$('modalSubmit').classList.remove('on');
    $$('modalExit').classList.remove('on');
    var mSec = $$('modalSecurity');
    if (mSec) mSec.classList.remove('on');
    var mZoom = $$('modalImgZoom');
    if (mZoom) mZoom.classList.remove('on');
  }

  function askExitExam() {
    if (isSubmitted) {
      showMenuScreen();
      return;
    }
    $$('modalExit').classList.add('on');
  }

  // ─── PENGUMPULAN & PENILAIAN ───
  function submitExam() {
    if (isSubmitted) return;
    isSubmitted = true;
    isExamActive = false;
    isExamLockedBySecurity = false;
    clearInterval(timerInterval);
    closeModals();
    try { sessionStorage.removeItem('tka_active_exam'); } catch(e) {}

    var correctCount = 0;
    var wrongCount = 0;
    var blankCount = 0;
    var reviewItems = [];

    examQuestions.forEach(function(q) {
      var ans = userAnswers[q.id];
      var isBlank = false;

      if (ans === undefined || ans === null || ans === '') {
        isBlank = true;
      } else if (Array.isArray(ans)) {
        isBlank = ans.length === 0;
      } else if (typeof ans === 'object') {
        isBlank = Object.keys(ans).length === 0;
      }

      var isCorrect = false;

      if (isBlank) {
        blankCount++;
      } else {
        if (q.qType === 'complex_choice') {
          var userArr = Array.isArray(ans) ? ans : [ans];
          var userStr = userArr.map(function(x){ return String(x).toUpperCase(); }).sort().join('');
          var correctStr = (q.correctAnswers && q.correctAnswers.length > 0 ? q.correctAnswers : (q.correctAnswer ? q.correctAnswer.split('') : []))
                            .map(function(x){ return String(x).toUpperCase(); }).sort().join('');
          isCorrect = userStr.length > 0 && userStr === correctStr;
        } else if (q.qType === 'category_choice' && q.statements && q.statements.length > 0) {
          var allMatch = true;
          var totalAnswered = 0;
          q.statements.forEach(function(st, si) {
            var k = st.id !== undefined ? String(st.id) : String(si);
            var userVal = (ans && (ans[k] !== undefined ? ans[k] : ans[si])) || '';
            if (userVal) totalAnswered++;
            var expectedVal = String(st.correct || '').trim().toLowerCase();
            var givenVal = String(userVal || '').trim().toLowerCase();
            if (givenVal !== expectedVal) {
              allMatch = false;
            }
          });
          if (totalAnswered === 0) {
            isBlank = true;
          } else {
            isCorrect = allMatch;
          }
        } else {
          // Single choice
          var userA = String(ans || '').trim().toUpperCase();
          var correctA = String(q.correctAnswer || '').trim().toUpperCase();
          isCorrect = userA === correctA;
        }

        if (isBlank) {
          blankCount++;
        } else if (isCorrect) {
          correctCount++;
        } else {
          wrongCount++;
        }
      }

      reviewItems.push({
        q: q,
        ans: ans,
        isBlank: isBlank,
        isCorrect: isCorrect
      });
    });

    var total = examQuestions.length;
    var score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    var elapsedSec = Math.max(1, Math.floor((Date.now() - examStartTime) / 1000));
    var elapsedMins = Math.floor(elapsedSec / 60);
    var elapsedRemSec = elapsedSec % 60;
    var durationStr = elapsedMins + ' Menit ' + elapsedRemSec + ' Detik';

    var now = new Date();
    var finishTimeStr = (now.getHours() < 10 ? '0' : '') + now.getHours() + ':' +
                        (now.getMinutes() < 10 ? '0' : '') + now.getMinutes() + ':' +
                        (now.getSeconds() < 10 ? '0' : '') + now.getSeconds() + ' WIB';

    showResult(score, correctCount, wrongCount, blankCount, total, durationStr, finishTimeStr, reviewItems);
  }

  // ─── TAMPILAN REVIEW PEMBAHASAN PER SOAL ───
  function renderReviewCard() {
    var rw = $$('reviewWrap');
    if (!rw || !currentReviewList || currentReviewList.length === 0) return;

    var total = currentReviewList.length;
    if (activeReviewIdx < 0) activeReviewIdx = 0;
    if (activeReviewIdx >= total) activeReviewIdx = total - 1;

    var curItem = currentReviewList[activeReviewIdx];
    if (!curItem) return;

    var q = curItem.q;
    var idx = activeReviewIdx;
    var statusClass = curItem.isCorrect ? 'ok' : curItem.isBlank ? 'blank' : 'no';
    var statusText = curItem.isCorrect ? '✓ BENAR' : curItem.isBlank ? '○ TIDAK DIJAWAB' : '✗ SALAH';

    // Update Counter & Badge Atas
    var lbl = $$('revCurrLabel');
    if (lbl) lbl.textContent = 'Soal #' + (idx + 1) + ' dari ' + total;
    var sBadge = $$('revStatusBadge');
    if (sBadge) {
      sBadge.className = 'rev-badge ' + statusClass;
      sBadge.textContent = statusText;
    }

    // Update Quick Jump Active Chip
    var chips = D.querySelectorAll('.rev-jump-chip');
    chips.forEach(function(c, ci) {
      if (ci === idx) c.classList.add('active');
      else c.classList.remove('active');
    });

    // Update Tombol Disable
    var prevDisabled = (idx === 0);
    var nextDisabled = (idx === total - 1);
    var pTop = $$('btnRevPrevTop');
    var nTop = $$('btnRevNextTop');
    if (pTop) pTop.disabled = prevDisabled;
    if (nTop) nTop.disabled = nextDisabled;

    // Format Jawaban User
    var userText = '';
    if (curItem.isBlank) {
      userText = '(Tidak dijawab)';
    } else if (q.qType === 'complex_choice') {
      userText = (curItem.ans || []).join(', ');
    } else if (q.qType === 'category_choice' && q.statements) {
      userText = q.statements.map(function(st, si){
        var k = st.id !== undefined ? String(st.id) : String(si);
        var uVal = (curItem.ans && (curItem.ans[k] !== undefined ? curItem.ans[k] : curItem.ans[si])) || '-';
        return (si + 1) + '. ' + uVal;
      }).join(' | ');
    } else {
      var opt = (q.options || []).find(function(o){ return o.id === curItem.ans; });
      userText = curItem.ans + (opt ? '. ' + opt.text : '');
    }

    // Format Kunci Jawaban
    var correctText = '';
    if (q.qType === 'complex_choice') {
      correctText = (q.correctAnswers || []).join(', ');
    } else if (q.qType === 'category_choice' && q.statements) {
      correctText = q.statements.map(function(st, si){
        return (si + 1) + '. ' + st.correct;
      }).join(' | ');
    } else {
      var cOpt = (q.options || []).find(function(o){ return o.id === q.correctAnswer; });
      correctText = q.correctAnswer + (cOpt ? '. ' + cOpt.text : '');
    }

    var html = '<div class="rev-item ' + statusClass + '" id="revItem_' + idx + '">' +
      '<div class="rev-top-bar">' +
        '<span class="rev-q-num">SOAL #' + (idx + 1) + (q.topic ? ' · ' + q.topic : '') + '</span>' +
        '<span class="rev-badge ' + statusClass + '">' + statusText + '</span>' +
      '</div>' +
      (q.imageUrl ? '<div class="rev-img-wrap" onclick="window.tka && window.tka.openImgZoom(this)"><div class="q-img-hint">🔍 Ketuk gambar untuk memperbesar</div><img class="q-img" src="' + q.imageUrl + '" alt="Ilustrasi Soal" onerror="this.parentElement.style.display=&quot;none&quot;;"></div>' : '') +
      '<div class="rev-q">' + q.question + '</div>' +
      '<div class="rev-ans">';
    if (!curItem.isCorrect) {
      html += '<span class="no-tag">✗ Jawaban Anda: ' + userText + '</span>';
    }
    html += '<span class="ok-tag">✓ Kunci Jawaban: ' + correctText + '</span>' +
      '</div>';

    if (q.explanation) {
      html += '<div class="rev-expl">💡 <b>Pembahasan:</b> ' + q.explanation + '</div>';
    }
    html += '</div>';

    rw.innerHTML = html;
  }

  // ─── TAMPILAN HASIL ───
  function showResult(score, correct, wrong, blank, total, durationStr, finishTimeStr, reviews) {
    updateHeader('🏆', 'Hasil Ujian TKA', selectedSub.label + ' · ' + activePlayerName, false);

    $$('scoreBig').textContent = score;
    var grade = '', gClass = '', emoji = '';
    if (score >= 85) { emoji = '🏆'; grade = 'A — Luar Biasa 🌟'; gClass = 'grade-a'; }
    else if (score >= 70) { emoji = '🎉'; grade = 'B — Sangat Baik 👍'; gClass = 'grade-b'; }
    else if (score >= 55) { emoji = '💪'; grade = 'C — Cukup / Lulus 📚'; gClass = 'grade-c'; }
    else { emoji = '📖'; grade = 'D — Perlu Belajar Lagi 🔥'; gClass = 'grade-d'; }

    $$('resultEmoji').textContent = emoji;
    $$('gradeText').textContent = grade;
    $$('gradeText').className = 'grade-txt ' + gClass;

    $$('resMetaName').textContent = activePlayerName;
    $$('resMetaSubj').textContent = selectedSub.label;
    $$('resMetaDuration').textContent = durationStr;
    $$('resMetaTime').textContent = finishTimeStr;

    $$('rsCorrect').textContent = correct;
    $$('rsWrong').textContent = wrong;
    $$('rsBlank').textContent = blank;

    currentReviewList = reviews;
    activeReviewIdx = 0;

    // Quick Jump Chips per Nomor Soal
    var jw = $$('revJumpWrap');
    if (jw) {
      jw.innerHTML = '';
      reviews.forEach(function(item, idx) {
        var c = D.createElement('button');
        c.type = 'button';
        var sc = item.isCorrect ? 'ok' : item.isBlank ? 'blank' : 'no';
        c.className = 'rev-jump-chip ' + sc + (idx === 0 ? ' active' : '');
        c.textContent = idx + 1;
        c.setAttribute('data-revjump', idx);
        jw.appendChild(c);
      });
    }

    renderReviewCard();
    showScreen('scrResult');

    try {
      window.scrollTo(0, 0);
    } catch(err) {}
  }

  // ─── EVENT DELEGATION MENYELURUH (DOCUMENT-LEVEL) ───
  // ─── GLOBAL TKA CONTROLLER (INLINE & DIRECT CALL) ───
  window.tka = {
    selectSubject: selectSubject,
    startExamClick: handleStartExamClick,
    cancelName: showMenuScreen,
    pickAnswer: function(optId) {
      var curQ = examQuestions[currentIdx];
      if (curQ) pickAnswer(curQ, optId);
    },
    pickCatPill: function(stmtKey, ch) {
      var curQ = examQuestions[currentIdx];
      if (curQ) {
        var userCatAns = (userAnswers[curQ.id] && typeof userAnswers[curQ.id] === 'object' && !Array.isArray(userAnswers[curQ.id])) ? userAnswers[curQ.id] : {};
        userCatAns[String(stmtKey)] = ch;
        userAnswers[curQ.id] = userCatAns;
        renderQuestion(currentIdx);
      }
    },
    renderQuestion: renderQuestion,
    toggleFlag: function(e){ if (e && e.stopPropagation) e.stopPropagation(); toggleFlag(); },
    prevQuestion: function(e){ if (e && e.stopPropagation) e.stopPropagation(); navigateQuestion(-1); },
    nextQuestion: function(e){ if (e && e.stopPropagation) e.stopPropagation(); navigateQuestion(1); },
    askSubmit: askSubmit,
    askExitExam: askExitExam,
    closeModals: closeModals,
    submitExam: submitExam,
    exitToMenu: function(){ closeModals(); if (timerInterval) clearInterval(timerInterval); showMenuScreen(); },
    retryExam: function(){ if (selectedSub && selectedSub.id) startExam(selectedSub.id, activePlayerName); else showMenuScreen(); },
    revJump: function(idx){ activeReviewIdx = idx; renderReviewCard(); },
    revNext: function(){ if (activeReviewIdx < currentReviewList.length - 1) { activeReviewIdx++; renderReviewCard(); } },
    revPrev: function(){ if (activeReviewIdx > 0) { activeReviewIdx--; renderReviewCard(); } },
    securityMenu: function(){ closeModals(); isExamLockedBySecurity = false; showMenuScreen(); },
    securityRestart: function(){ closeModals(); isExamLockedBySecurity = false; if (selectedSub && selectedSub.id) startExam(selectedSub.id, activePlayerName); else showMenuScreen(); },
    openImgZoom: function(el) {
      var img = el ? (el.tagName === 'IMG' ? el : el.querySelector('img')) : null;
      var src = img ? (img.getAttribute('src') || img.src) : '';
      if (!src) return;
      var target = $$('zoomImgTarget');
      if (target) {
        target.removeAttribute('src');
        target.src = src;
      }
      var modal = $$('modalImgZoom');
      if (modal) modal.classList.add('on');
    },
    closeImgZoom: function() {
      var modal = $$('modalImgZoom');
      if (modal) modal.classList.remove('on');
    }
  };

  // ─── RESILIENT DOCUMENT-LEVEL CLICK DELEGATION ───
  D.addEventListener('click', function(e) {
    if (e.defaultPrevented) return;
    var el = e.target;
    if (!el || !el.closest) return;
    if (el.closest('[data-disabled="1"]')) return;

    // 1. Mapel
    var subBtn = el.closest('[data-sub]');
    if (subBtn) {
      var sId = subBtn.getAttribute('data-sub');
      if (sId) { selectSubject(sId); return; }
    }

    // 2. Nav dots
    var ndBtn = el.closest('[data-ndidx]');
    if (ndBtn) {
      var nIdx = parseInt(ndBtn.getAttribute('data-ndidx'), 10);
      if (!isNaN(nIdx)) { renderQuestion(nIdx); return; }
    }

    // 3. Option
    var optBtn = el.closest('[data-optid]');
    if (optBtn) {
      var optid = optBtn.getAttribute('data-optid');
      var qid = optBtn.getAttribute('data-qid');
      var curQ = examQuestions[currentIdx];
      if (curQ && (!qid || curQ.id === qid)) { pickAnswer(curQ, optid); return; }
    }

    // 4. Cat pill
    var catBtn = el.closest('[data-catpill]');
    if (catBtn) {
      var qid2 = catBtn.getAttribute('data-qid');
      var stmtkey = catBtn.getAttribute('data-stmtkey');
      var ch = catBtn.getAttribute('data-ch');
      var curQ2 = examQuestions[currentIdx];
      if (curQ2 && (!qid2 || curQ2.id === qid2)) {
        var userCatAns = (userAnswers[curQ2.id] && typeof userAnswers[curQ2.id] === 'object' && !Array.isArray(userAnswers[curQ2.id])) ? userAnswers[curQ2.id] : {};
        userCatAns[stmtkey] = ch;
        userAnswers[curQ2.id] = userCatAns;
        renderQuestion(currentIdx);
        return;
      }
    }

    // 5. Rev Jump
    var revChip = el.closest('[data-revjump]');
    if (revChip) {
      var rIdx = parseInt(revChip.getAttribute('data-revjump'), 10);
      if (!isNaN(rIdx)) { activeReviewIdx = rIdx; renderReviewCard(); return; }
    }

    // 6. Action buttons by ID
    var actEl = el.closest('button, [id]');
    if (actEl && actEl.id) {
      switch (actEl.id) {
        case 'btnSubj_bindo': selectSubject('bindo'); return;
        case 'btnSubj_mtk': selectSubject('mtk'); return;
        case 'btnSubj_bing': selectSubject('bing'); return;
        case 'btnSubj_pplg': selectSubject('pplg'); return;
        case 'btnSubj_kik': selectSubject('kik'); return;
        case 'btnCancelName': showMenuScreen(); return;
        case 'btnStartExam': handleStartExamClick(); return;
        case 'btnPrev': navigateQuestion(-1); return;
        case 'btnNext': navigateQuestion(1); return;
        case 'btnFlag': toggleFlag(); return;
        case 'btnSubmit': askSubmit(); return;
        case 'btnBackMenu': askExitExam(); return;
        case 'btnModalSubmitCancel': closeModals(); return;
        case 'btnModalSubmitOk': submitExam(); return;
        case 'btnModalExitCancel': closeModals(); return;
        case 'btnModalExitOk': closeModals(); if (timerInterval) clearInterval(timerInterval); showMenuScreen(); return;
        case 'btnBackResult': showMenuScreen(); return;
        case 'btnRetry': if (selectedSub && selectedSub.id) startExam(selectedSub.id, activePlayerName); else showMenuScreen(); return;
        case 'btnRevNextTop':
        case 'btnRevNextBottom':
        case 'btnScrollDown':
          if (activeReviewIdx < currentReviewList.length - 1) { activeReviewIdx++; renderReviewCard(); }
          return;
        case 'btnRevPrevTop':
        case 'btnRevPrevBottom':
        case 'btnScrollUp':
          if (activeReviewIdx > 0) { activeReviewIdx--; renderReviewCard(); }
          return;
        case 'btnScrollTop':
          activeReviewIdx = 0;
          renderReviewCard();
          try { window.scrollTo(0, 0); } catch(err){}
          return;
        case 'btnScrollBottom':
          activeReviewIdx = currentReviewList.length - 1;
          renderReviewCard();
          return;
        case 'btnSecurityRestart':
          closeModals();
          isExamLockedBySecurity = false;
          if (selectedSub && selectedSub.id) startExam(selectedSub.id, activePlayerName);
          else showMenuScreen();
          return;
        case 'btnSecurityMenu':
          closeModals();
          isExamLockedBySecurity = false;
          showMenuScreen();
          return;
      }
    }
  }, false);

  // Event Enter pada input nama peserta
  var inpEl = $$('inputPlayerName');
  if (inpEl) {
    inpEl.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleStartExamClick();
      }
    }, false);
  }

  // ─── PROTEKSI KEAMANAN UJIAN (ANTI-CHEAT / EXIT PREVENTION) ───
  function showSecurityWarning(msg) {
    if (msg && $$('modalSecurityTxt')) $$('modalSecurityTxt').textContent = msg;
    closeModals();
    var mSec = $$('modalSecurity');
    if (mSec) mSec.classList.add('on');
  }

  function handleExamExitDetected() {
    if (!isExamActive || isSubmitted || isExamLockedBySecurity) return;
    isExamLockedBySecurity = true;
    isExamActive = false;
    if (timerInterval) clearInterval(timerInterval);
    try { sessionStorage.removeItem('tka_active_exam'); } catch(e) {}
    showSecurityWarning('⚠️ ANDA TERDETEKSI KELUAR DARI HALAMAN UJIAN!\\n\\nSelama ujian TKA berlangsung, peserta DILARANG meninggalkan layar ujian (berpindah aplikasi, menutup tab, atau keluar dari chat bot).\\n\\nSesi ujian telah DIHENTIKAN secara otomatis demi menjaga integritas nilai. Silakan mulai ujian ulang.');
  }

  // Deteksi ketika pengguna meninggalkan halaman / beralih aplikasi / minimize
  D.addEventListener('visibilitychange', function() {
    if (D.hidden) {
      if (isExamActive && !isSubmitted) {
        handleExamExitDetected();
      }
    } else {
      if (isExamLockedBySecurity) {
        showSecurityWarning();
      }
    }
  }, false);

  // Deteksi saat jendela/tab akan ditutup atau berpindah
  window.addEventListener('pagehide', function() {
    if (isExamActive && !isSubmitted) {
      handleExamExitDetected();
    }
  }, false);

  // Inisialisasi awal & deteksi sesi yang terputus sebelumnya
  var hadInterruptedSession = false;
  try {
    var savedExamStr = sessionStorage.getItem('tka_active_exam');
    if (savedExamStr) {
      sessionStorage.removeItem('tka_active_exam');
      var parsedExam = JSON.parse(savedExamStr);
      if (parsedExam && parsedExam.subId) {
        hadInterruptedSession = true;
        selectedSub = SUBJECTS_META.find(function(s){ return s.id === parsedExam.subId; }) || null;
        activePlayerName = parsedExam.playerName || DEFAULT_PLAYER_NAME;
        isExamLockedBySecurity = true;
        showMenuScreen();
        setTimeout(function() {
          showSecurityWarning('⚠️ Sesi ujian ' + (parsedExam.label || 'TKA') + ' sebelumnya terputus karena Anda keluar dari aplikasi atau menutup chat bot!\\n\\nSesuai standar integritas TKA, Anda harus memulai ujian ulang.');
        }, 200);
      }
    }
  } catch(e) {}

  if (!hadInterruptedSession) {
    if (INITIAL_SUB && ALL_BANKS[INITIAL_SUB] && ALL_BANKS[INITIAL_SUB].length > 0) {
      selectSubject(INITIAL_SUB);
    } else {
      showMenuScreen();
    }
  }

})();
</script>

</body>
</html>`;
}

// ─── PLUGIN CONFIGURATION ────────────────────────────────────────────────────
const pluginConfig = {
  name: "tka",
  alias: ["tkabindo", "tkabind", "tkabing", "tkamtk", "tkapplg", "tkakik", "tkamenu", "tkanilai"],
  category: "game",
  description: "🎓 MZKYZAK TKA Ujian Akademik — Wajib (B.Indo, B.Ing, MTK) | Pilihan (PPLG, KIK)",
  usage: ".tka | .tka bindo | .tka bing | .tka mtk | .tka pplg | .tka kik",
  example: ".tka\n.tka bindo\n.tka bing\n.tka mtk\n.tka pplg\n.tka kik",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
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
  if (reactionKey && m.react) await m.react("🎓").catch(() => { });

  const playerName = m.pushName || m.sender?.split("@")[0] || "Peserta";
  const args = extra.args || (m.text ? m.text.trim().split(/\s+/).slice(1) : []);
  const subArg = (args[0] || "").toLowerCase().trim();

  const subMap = {
    bindo: "bindo", bind: "bindo", indo: "bindo", indonesia: "bindo",
    bing: "bing", ing: "bing", inggris: "bing", english: "bing",
    mtk: "mtk", mat: "mtk", math: "mtk", matematika: "mtk",
    pplg: "pplg", pl: "pplg",
    kik: "kik", keamanan: "kik",
  };

  const initialSubId = subMap[subArg] || "";
  const html = generateTkaHTML(playerName, initialSubId);

  try {
    const rich = new AIRich(sock);
    rich.addSubmessage({
      messageType: 2,
      messageText:
        `🎓 *MZKYZAK TKA CENTER — SISTEM UJIAN AKADEMIK*\n` +
        `Peserta: *${playerName}*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `📖 *MATA PELAJARAN WAJIB:*\n` +
        `1. *${subArg === "bindo" ? "> " : ""} .tka bindo* — Bahasa Indonesia (✅ 30 Soal Siap)\n` +
        `2. *${subArg === "bing" ? "> " : ""} .tka bing* — Bahasa Inggris (✅ 50 Soal Siap)\n` +
        `3. *${subArg === "mtk" ? "> " : ""} .tka mtk* — Matematika (✅ 50 Soal Siap)\n\n` +
        `💻 *MATA PELAJARAN PILIHAN:*\n` +
        `4. *${subArg === "pplg" ? "> " : ""} .tka pplg* — PPLG (✅ 25 Soal Siap)\n` +
        `5. *${subArg === "kik" ? "> " : ""} .tka kik* — KIK (✅ 75 Soal Siap)\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `🛡️ *PROTEKSI KEAMANAN UJIAN (ANTI-CHEAT):*\n` +
        `• 🚫 Dilarang keluar dari layar ujian / chat bot\n` +
        `• ⏸️ Sesi otomatis terhenti jika beralih aplikasi\n` +
        `• 🔄 Wajib mulai ujian ulang jika terdeteksi keluar\n\n` +
        `📝 *FITUR UJIAN TKA:*\n` +
        `• 📋 Form Registrasi Nama Peserta sebelum Ujian\n` +
        `• 🔘 3 Tipe Soal: Sederhana, Kompleks & Kategori\n` +
        `• ⏱️ Single Countdown Timer per Sesi\n` +
        `• ◀▶ Navigasi Manual & Tanda Ragu-ragu\n` +
        `• 🏆 Skor 0-100 & Pembahasan Lengkap\n\n` +
        `📱 Sentuh kartu Web di atas & ikuti alur ujian!`,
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

  } catch (err) {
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
                    messageText: `🎓 MZKYZAK TKA CENTER — ${playerName}`,
                  },
                ],
                unifiedResponse: {
                  data: Buffer.from(
                    JSON.stringify({
                      response_id: "mzkyzak-tka-2026",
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
      ).catch(() => { });
    } else {
      console.error("[TKA ERROR]", err);
      if (m && m.reply) {
        m.reply("❌ Gagal memuat WebView TKA AIRich. Silakan coba lagi.");
      }
    }
  }
}

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
  command: ["tka", "tkabindo", "tkabind", "tkabing", "tkamtk", "tkapplg", "tkakik", "tkamenu", "tkanilai"],
  alias: ["tkabindo", "tkabind", "tkabing", "tkamtk", "tkapplg", "tkakik", "tkamenu", "tkanilai"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {}),
};

// SELESAI CUY 2026 BUILD TO WEBSITES AIRICH MESSAGE TKA 2026 BY:MZKYZAK
