'use strict';

import { AIRich } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "timer",
  alias: ["stopwatch", "pomodoro", "timerpro", "chronometer", "hitungmundur", "waktu", "jam"],
  category: "game",
  description: "AIRich Chrono Timer & Stopwatch AMOLED Profesional Lengkap (Countdown, Stopwatch Lap, Pomodoro & Interval)",
  usage: ".timer [durasi seperti 5m, 10s, 1h30m, 25m pomodoro | preset]",
  example: ".timer 5m rebus mie",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 2,
  energi: 0,
  isEnabled: true,
};

// Global active reminders map: Map<string, Array<{ id, chat, sender, label, endTime, timeout }>>
if (!global._mzkyzak_timers) {
  global._mzkyzak_timers = new Map();
}

/**
 * Parsing durasi fleksibel dari teks bahasa Indonesia / Inggris:
 * Contoh: "10s", "5m", "1h30m", "2 jam 15 menit", "05:00", "90"
 */
function parseDurationString(input) {
  if (!input) return null;
  const raw = String(input).trim().toLowerCase();

  let totalSeconds = 0;
  let matched = false;

  // Ekstrak Jam
  const hourMatch = raw.match(/(\d+)\s*(?:h|jam|hours?)/);
  if (hourMatch) {
    totalSeconds += parseInt(hourMatch[1], 10) * 3600;
    matched = true;
  }

  // Ekstrak Menit
  const minMatch = raw.match(/(\d+)\s*(?:m|menit|mnt|mins?)/);
  if (minMatch) {
    totalSeconds += parseInt(minMatch[1], 10) * 60;
    matched = true;
  }

  // Ekstrak Detik
  const secMatch = raw.match(/(\d+)\s*(?:s|detik|dtk|secs?)/);
  if (secMatch) {
    totalSeconds += parseInt(secMatch[1], 10);
    matched = true;
  }

  // Format MM:SS atau HH:MM:SS
  if (!matched && raw.includes(':')) {
    const parts = raw.split(':').map(p => parseInt(p.trim(), 10));
    if (parts.every(p => !isNaN(p))) {
      if (parts.length === 2) {
        totalSeconds = parts[0] * 60 + parts[1];
        matched = true;
      } else if (parts.length === 3) {
        totalSeconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
        matched = true;
      }
    }
  }

  // Format angka murni (jika <= 60 anggap menit, jika > 60 anggap detik)
  if (!matched) {
    const numMatch = raw.match(/^(\d+)$/);
    if (numMatch) {
      const n = parseInt(numMatch[1], 10);
      totalSeconds = n <= 60 ? n * 60 : n;
      matched = true;
    }
  }

  return matched && totalSeconds > 0 ? totalSeconds : null;
}

function formatDurationHuman(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const parts = [];
  if (h > 0) parts.push(`${h} Jam`);
  if (m > 0) parts.push(`${m} Menit`);
  if (s > 0 || parts.length === 0) parts.push(`${s} Detik`);
  return parts.join(' ');
}

function generateTimerHTML(initialSeconds = 300, initialLabel = "Timer Fokus") {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>mzkyzak timer</title>
<style>
:root {
  --bg: #070913;
  --surface: #0f1322;
  --surface-2: #171d33;
  --card: #13182b;
  --line: #222b47;
  --text: #f0f4fc;
  --text-muted: #8290b5;
  --accent: #00f2fe;
  --accent-2: #4facfe;
  --green: #10b981;
  --red: #f43f5e;
  --yellow: #f59e0b;
  --purple: #8b5cf6;
}
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; margin: 0; padding: 0; user-select: none; }
body {
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  min-height: 100vh;
  padding: 8px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.app {
  width: 100%;
  max-width: 480px;
  background: var(--surface);
  border: 1.5px solid var(--line);
  border-radius: 24px;
  padding: 14px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.65), 0 0 25px rgba(0,242,254,0.12);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
/* HEADER */
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--line);
  padding-bottom: 10px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 0 15px rgba(0,242,254,0.4);
}
.brand-title {
  font-size: 15px;
  font-weight: 900;
  letter-spacing: 0.4px;
  background: linear-gradient(90deg, #fff, var(--accent));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.brand-sub {
  font-size: 8.5px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1.2px;
  font-weight: 700;
}
.sound-toggle {
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--text);
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* NAVIGATION TABS */
.tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: var(--surface-2);
  padding: 4px;
  border-radius: 14px;
  gap: 4px;
}
.tab-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 10.5px;
  font-weight: 800;
  padding: 8px 4px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.tab-btn span { font-size: 13px; }
.tab-btn.active {
  background: linear-gradient(135deg, var(--accent-2), var(--accent));
  color: #030816;
  font-weight: 900;
  box-shadow: 0 4px 12px rgba(0,242,254,0.3);
}

/* VIEWS */
.view { display: none; flex-direction: column; gap: 12px; }
.view.active { display: flex; }

/* CIRCULAR PROGRESS DISPLAY */
.ring-wrap {
  position: relative;
  width: 230px;
  height: 230px;
  margin: 8px auto 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ring-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.ring-bg {
  fill: none;
  stroke: var(--surface-2);
  stroke-width: 9;
}
.ring-bar {
  fill: none;
  stroke: url(#cyanGrad);
  stroke-width: 9;
  stroke-linecap: round;
  stroke-dasharray: 628;
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 0.1s linear, stroke 0.3s;
  filter: drop-shadow(0 0 8px rgba(0,242,254,0.6));
}
.ring-inner {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.time-display {
  font-family: 'SF Pro Display', -apple-system, monospace;
  font-size: 38px;
  font-weight: 900;
  letter-spacing: -0.5px;
  color: #fff;
  text-shadow: 0 0 20px rgba(0,242,254,0.4);
}
.time-sub {
  font-size: 11px;
  font-weight: 700;
  color: var(--accent);
  letter-spacing: 0.5px;
  margin-top: 2px;
}
.time-state {
  font-size: 8.5px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 1.5px;
  margin-top: 4px;
}

/* PRESETS CHIPS */
.presets-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.presets-title {
  font-size: 9.5px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 0.8px;
  display: flex;
  justify-content: space-between;
}
.chips-row {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}
.chips-row::-webkit-scrollbar { display: none; }
.chip {
  background: var(--card);
  border: 1px solid var(--line);
  color: var(--text);
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.15s;
}
.chip:hover, .chip:active {
  background: var(--surface-2);
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-1px);
}
.chip.active {
  background: var(--accent);
  color: #030816;
  border-color: var(--accent);
}

/* ACTIONS BUTTONS */
.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.btn {
  border: none;
  border-radius: 14px;
  padding: 13px 12px;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.15s;
}
.btn:active { transform: scale(0.97); }
.btn-primary {
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #040915;
  box-shadow: 0 4px 18px rgba(0,242,254,0.35);
}
.btn-danger {
  background: linear-gradient(135deg, #f43f5e, #be123c);
  color: #fff;
  box-shadow: 0 4px 18px rgba(244,63,94,0.35);
}
.btn-secondary {
  background: var(--card);
  border: 1px solid var(--line);
  color: var(--text);
}
.btn-green {
  background: linear-gradient(135deg, #10b981, #059669);
  color: #fff;
  box-shadow: 0 4px 18px rgba(16,185,129,0.35);
}
.btn-span-2 { grid-column: span 2; }

/* QUICK ADD ROW */
.quick-adds {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.btn-mini {
  background: var(--card);
  border: 1px solid var(--line);
  color: var(--text-muted);
  border-radius: 10px;
  padding: 7px 4px;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
}
.btn-mini:active {
  background: var(--surface-2);
  color: var(--accent);
}

/* STOPWATCH LAP LIST */
.lap-list {
  max-height: 170px;
  overflow-y: auto;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  display: flex;
  flex-direction: column;
}
.lap-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 700;
  border-bottom: 1px solid var(--line);
  font-family: monospace;
}
.lap-item:last-child { border-bottom: none; }
.lap-best { color: var(--green); }
.lap-worst { color: var(--red); }

/* POMODORO INDICATORS */
.pomo-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 4px 0;
}
.pomo-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--surface-2);
  border: 1.5px solid var(--line);
}
.pomo-dot.done {
  background: var(--red);
  border-color: #ff758f;
  box-shadow: 0 0 10px var(--red);
}

/* INTERVAL ROW */
.interval-config {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  background: var(--card);
  padding: 8px;
  border-radius: 12px;
  border: 1px solid var(--line);
  text-align: center;
}
.int-box span { font-size: 8px; color: var(--text-muted); text-transform: uppercase; font-weight: 800; }
.int-box b { display: block; font-size: 13px; font-weight: 900; margin-top: 2px; }

/* MODAL TIME PICKER */
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(4,8,16,0.92);
  backdrop-filter: blur(8px);
  border-radius: 24px;
  z-index: 100;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 14px;
}
.overlay.active { display: flex; }
.modal {
  width: 100%;
  max-width: 340px;
  background: var(--surface);
  border: 1.5px solid var(--line);
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.8);
}
.modal-title { font-size: 14px; font-weight: 900; text-align: center; }
.picker-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.picker-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.picker-col input {
  width: 100%;
  background: var(--card);
  border: 1.5px solid var(--line);
  color: #fff;
  border-radius: 10px;
  padding: 10px 4px;
  font-size: 18px;
  font-weight: 900;
  text-align: center;
  outline: none;
}
.picker-col input:focus { border-color: var(--accent); }
.picker-lbl { font-size: 9px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }

/* TOAST */
.toast {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(15,19,34,0.95);
  border: 1px solid var(--accent);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  color: #fff;
  box-shadow: 0 4px 15px rgba(0,242,254,0.3);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
  white-space: nowrap;
  z-index: 50;
}
.toast.show { opacity: 1; }
</style>
</head>
<body>

<div class="app">
  <!-- HEADER -->
  <div class="head">
    <div class="brand">
      <div class="brand-icon">⏱️</div>
      <div>
        <div class="brand-title">TIMER</div>
        <div class="brand-sub">BY:MZKYZAK</div>
      </div>
    </div>
    <button class="sound-toggle" id="btnSound">🔊 SOUND ON</button>
  </div>

  <!-- TABS -->
  <div class="tabs">
    <button class="tab-btn active" data-tab="timer">
      <span>⏳</span> Timer
    </button>
    <button class="tab-btn" data-tab="stopwatch">
      <span>⏱️</span> Stopwatch
    </button>
    <button class="tab-btn" data-tab="pomodoro">
      <span>🍅</span> Pomodoro
    </button>
    <button class="tab-btn" data-tab="interval">
      <span>⚡</span> Interval
    </button>
  </div>

  <!-- TAB 1: COUNTDOWN TIMER -->
  <div class="view active" id="viewTimer">
    <div class="ring-wrap">
      <svg class="ring-svg" viewBox="0 0 220 220">
        <defs>
          <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00f2fe" />
            <stop offset="100%" stop-color="#4facfe" />
          </linearGradient>
        </defs>
        <circle class="ring-bg" cx="110" cy="110" r="95"></circle>
        <circle class="ring-bar" id="timerRing" cx="110" cy="110" r="95"></circle>
      </svg>
      <div class="ring-inner">
        <div class="time-display" id="timerDisplay">05:00</div>
        <div class="time-sub" id="timerLabel">${initialLabel}</div>
        <div class="time-state" id="timerStatus">SIAP</div>
      </div>
    </div>

    <!-- PRESETS -->
    <div class="presets-wrap">
      <div class="presets-title">
        <span>Presets Cepat</span>
        <span style="color:var(--accent); cursor:pointer;" id="btnCustomTime">⚙️ Kustom Waktu</span>
      </div>
      <div class="chips-row">
        <div class="chip" data-sec="10">10 Dtk</div>
        <div class="chip" data-sec="30">30 Dtk</div>
        <div class="chip" data-sec="60">1 Mnt</div>
        <div class="chip" data-sec="180">3 Mnt</div>
        <div class="chip active" data-sec="300">5 Mnt</div>
        <div class="chip" data-sec="600">10 Mnt</div>
        <div class="chip" data-sec="900">15 Mnt</div>
        <div class="chip" data-sec="1500">25 Mnt</div>
        <div class="chip" data-sec="3600">1 Jam</div>
      </div>
    </div>

    <!-- QUICK ADDS -->
    <div class="quick-adds">
      <button class="btn-mini" data-add="30">+30 Detik</button>
      <button class="btn-mini" data-add="60">+1 Menit</button>
      <button class="btn-mini" data-add="300">+5 Menit</button>
    </div>

    <!-- ACTIONS -->
    <div class="actions">
      <button class="btn btn-primary" id="btnTimerStart">▶️ MULAI</button>
      <button class="btn btn-secondary" id="btnTimerReset">🔄 RESET</button>
    </div>
  </div>

  <!-- TAB 2: STOPWATCH -->
  <div class="view" id="viewStopwatch">
    <div class="ring-wrap">
      <svg class="ring-svg" viewBox="0 0 220 220">
        <circle class="ring-bg" cx="110" cy="110" r="95"></circle>
        <circle class="ring-bar" id="swRing" cx="110" cy="110" r="95" style="stroke: #10b981;"></circle>
      </svg>
      <div class="ring-inner">
        <div class="time-display" id="swDisplay" style="font-size: 32px;">00:00.00</div>
        <div class="time-sub">CHRONOGRAPH</div>
        <div class="time-state" id="swStatus">BERHENTI</div>
      </div>
    </div>

    <div class="actions">
      <button class="btn btn-green" id="btnSwStart">▶️ MULAI</button>
      <button class="btn btn-secondary" id="btnSwLap" disabled>🏁 LAP</button>
    </div>

    <div class="lap-list" id="lapList">
      <div class="lap-item" style="color:var(--text-muted); justify-content:center;">Belum ada catatan lap</div>
    </div>
  </div>

  <!-- TAB 3: POMODORO -->
  <div class="view" id="viewPomodoro">
    <div class="ring-wrap">
      <svg class="ring-svg" viewBox="0 0 220 220">
        <circle class="ring-bg" cx="110" cy="110" r="95"></circle>
        <circle class="ring-bar" id="pomoRing" cx="110" cy="110" r="95" style="stroke: #f43f5e;"></circle>
      </svg>
      <div class="ring-inner">
        <div class="time-display" id="pomoDisplay">25:00</div>
        <div class="time-sub" id="pomoPhase">FOKUS KERJA</div>
        <div class="pomo-dots" id="pomoDots">
          <div class="pomo-dot"></div>
          <div class="pomo-dot"></div>
          <div class="pomo-dot"></div>
          <div class="pomo-dot"></div>
        </div>
      </div>
    </div>

    <div class="chips-row" style="justify-content:center;">
      <div class="chip active" id="pomoModeFocus">🎯 Fokus (25m)</div>
      <div class="chip" id="pomoModeShort">☕ Istirahat (5m)</div>
      <div class="chip" id="pomoModeLong">🌴 Libur (15m)</div>
    </div>

    <div class="actions">
      <button class="btn btn-danger" id="btnPomoStart">▶️ MULAI FOKUS</button>
      <button class="btn btn-secondary" id="btnPomoReset">🔄 RESET</button>
    </div>
  </div>

  <!-- TAB 4: INTERVAL WORKOUT (HIIT) -->
  <div class="view" id="viewInterval">
    <div class="ring-wrap">
      <svg class="ring-svg" viewBox="0 0 220 220">
        <circle class="ring-bg" cx="110" cy="110" r="95"></circle>
        <circle class="ring-bar" id="intRing" cx="110" cy="110" r="95" style="stroke: #f59e0b;"></circle>
      </svg>
      <div class="ring-inner">
        <div class="time-display" id="intDisplay">00:30</div>
        <div class="time-sub" id="intPhaseTitle" style="color:var(--yellow);">SIAP-SIAP</div>
        <div class="time-state" id="intRoundText">RONDE 1 / 8</div>
      </div>
    </div>

    <div class="interval-config">
      <div class="int-box">
        <span>WORK</span>
        <b style="color:var(--green);">30 Dtk</b>
      </div>
      <div class="int-box">
        <span>REST</span>
        <b style="color:var(--red);">10 Dtk</b>
      </div>
      <div class="int-box">
        <span>SETS</span>
        <b style="color:var(--yellow);">8 Ronde</b>
      </div>
    </div>

    <div class="actions">
      <button class="btn btn-primary" id="btnIntStart" style="background:linear-gradient(135deg, #f59e0b, #d97706); color:#fff;">▶️ MULAI INTERVAL</button>
      <button class="btn btn-secondary" id="btnIntReset">🔄 RESET</button>
    </div>
  </div>

  <!-- CUSTOM TIME PICKER MODAL -->
  <div class="overlay" id="customModal">
    <div class="modal">
      <div class="modal-title">⚙️ SETEL WAKTU KUSTOM</div>
      <div class="picker-grid">
        <div class="picker-col">
          <input type="number" id="pickHours" min="0" max="99" value="0">
          <span class="picker-lbl">Jam</span>
        </div>
        <div class="picker-col">
          <input type="number" id="pickMins" min="0" max="59" value="5">
          <span class="picker-lbl">Menit</span>
        </div>
        <div class="picker-col">
          <input type="number" id="pickSecs" min="0" max="59" value="0">
          <span class="picker-lbl">Detik</span>
        </div>
      </div>
      <input type="text" id="pickLabel" placeholder="Label / Catatan (opsional)" style="background:var(--card); border:1px solid var(--line); color:#fff; padding:10px; border-radius:10px; font-size:12px; outline:none;">
      <div class="actions">
        <button class="btn btn-primary" id="btnSaveCustom">TERAPKAN</button>
        <button class="btn btn-secondary" id="btnCancelCustom">BATAL</button>
      </div>
    </div>
  </div>

  <div class="toast" id="toast">Pemberitahuan</div>
</div>

<script>
(()=>{
  const CIRCLE_LEN = 2 * Math.PI * 95; // ~596.9

  // AUDIO SYNTHESIZER
  let actx = null;
  let soundEnabled = true;

  function getAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }

  function playTone(freq, type = 'sine', dur = 0.08, vol = 0.1) {
    if (!soundEnabled) return;
    try {
      const ac = getAudio();
      if (!ac) return;
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(ac.destination);
      osc.start(t); osc.stop(t + dur + 0.01);
    } catch(e){}
  }

  function playAlarm() {
    if (!soundEnabled) return;
    [587.33, 739.99, 880.00, 1174.66].forEach((f, i) => {
      setTimeout(() => playTone(f, 'sine', 0.25, 0.2), i * 140);
    });
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 1800);
  }

  function fmtTime(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
    }
    return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
  }

  function fmtMS(ms) {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0') + '.' + String(cs).padStart(2,'0');
  }

  // --- SOUND TOGGLE ---
  const btnSound = document.getElementById('btnSound');
  btnSound.onclick = () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊 SOUND ON' : '🔇 SOUND OFF';
    showToast(soundEnabled ? 'Suara diaktifkan' : 'Suara dimatikan');
  };

  // --- TAB SWITCHING ---
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(btn => {
    btn.onclick = () => {
      tabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      const target = btn.getAttribute('data-tab');
      document.getElementById('view' + target.charAt(0).toUpperCase() + target.slice(1)).classList.add('active');
      playTone(400, 'triangle', 0.04, 0.05);
    };
  });

  // ==========================================
  // TAB 1: COUNTDOWN TIMER
  // ==========================================
  let timerTotal = ${initialSeconds};
  let timerLeft = ${initialSeconds};
  let timerInterval = null;
  let timerRunning = false;

  const timerRing = document.getElementById('timerRing');
  const timerDisplay = document.getElementById('timerDisplay');
  const timerStatus = document.getElementById('timerStatus');
  const btnTimerStart = document.getElementById('btnTimerStart');
  const btnTimerReset = document.getElementById('btnTimerReset');

  function updateTimerUI() {
    timerDisplay.textContent = fmtTime(timerLeft);
    const progress = timerTotal > 0 ? (timerLeft / timerTotal) : 0;
    const offset = CIRCLE_LEN * (1 - progress);
    timerRing.style.strokeDashoffset = offset;
  }

  function startTimer() {
    if (timerRunning) {
      // Pause
      clearInterval(timerInterval);
      timerRunning = false;
      timerStatus.textContent = 'JEDA';
      btnTimerStart.textContent = '▶️ LANJUT';
      btnTimerStart.className = 'btn btn-primary';
      playTone(320, 'sine', 0.06);
      return;
    }

    if (timerLeft <= 0) timerLeft = timerTotal;

    timerRunning = true;
    timerStatus.textContent = 'BERJALAN';
    btnTimerStart.textContent = '⏸️ JEDA';
    btnTimerStart.className = 'btn btn-danger';
    playTone(520, 'sine', 0.06);

    const startTime = Date.now();
    const initialLeft = timerLeft;

    timerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      timerLeft = Math.max(0, initialLeft - elapsed);
      updateTimerUI();

      if (timerLeft <= 3 && timerLeft > 0) {
        playTone(660, 'sawtooth', 0.05, 0.15);
      }

      if (timerLeft <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        timerStatus.textContent = '🔔 WAKTU HABIS!';
        btnTimerStart.textContent = '▶️ MULAI';
        btnTimerStart.className = 'btn btn-primary';
        playAlarm();
        showToast('⏰ Waktu timer telah habis!');
      }
    }, 250);
  }

  function resetTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
    timerLeft = timerTotal;
    timerStatus.textContent = 'SIAP';
    btnTimerStart.textContent = '▶️ MULAI';
    btnTimerStart.className = 'btn btn-primary';
    updateTimerUI();
    playTone(280, 'sine', 0.05);
  }

  btnTimerStart.onclick = startTimer;
  btnTimerReset.onclick = resetTimer;

  // Presets
  document.querySelectorAll('#viewTimer .chip').forEach(ch => {
    ch.onclick = () => {
      document.querySelectorAll('#viewTimer .chip').forEach(c => c.classList.remove('active'));
      ch.classList.add('active');
      timerTotal = parseInt(ch.getAttribute('data-sec'), 10);
      resetTimer();
    };
  });

  // Quick Adds
  document.querySelectorAll('.btn-mini').forEach(b => {
    b.onclick = () => {
      const add = parseInt(b.getAttribute('data-add'), 10);
      timerTotal += add;
      timerLeft += add;
      updateTimerUI();
      playTone(480, 'sine', 0.04);
      showToast('+' + add + ' detik');
    };
  });

  // Custom Modal
  const customModal = document.getElementById('customModal');
  document.getElementById('btnCustomTime').onclick = () => customModal.classList.add('active');
  document.getElementById('btnCancelCustom').onclick = () => customModal.classList.remove('active');
  document.getElementById('btnSaveCustom').onclick = () => {
    const h = parseInt(document.getElementById('pickHours').value, 10) || 0;
    const m = parseInt(document.getElementById('pickMins').value, 10) || 0;
    const s = parseInt(document.getElementById('pickSecs').value, 10) || 0;
    const lbl = document.getElementById('pickLabel').value.trim() || 'Timer Kustom';
    const total = h * 3600 + m * 60 + s;
    if (total <= 0) {
      showToast('Durasi harus lebih dari 0!');
      return;
    }
    timerTotal = total;
    document.getElementById('timerLabel').textContent = lbl;
    customModal.classList.remove('active');
    resetTimer();
  };

  updateTimerUI();

  // ==========================================
  // TAB 2: STOPWATCH (CHRONO)
  // ==========================================
  let swStartTime = 0;
  let swElapsed = 0;
  let swInterval = null;
  let swRunning = false;
  let laps = [];

  const swDisplay = document.getElementById('swDisplay');
  const swStatus = document.getElementById('swStatus');
  const btnSwStart = document.getElementById('btnSwStart');
  const btnSwLap = document.getElementById('btnSwLap');
  const lapList = document.getElementById('lapList');
  const swRing = document.getElementById('swRing');

  function renderLaps() {
    if (laps.length === 0) {
      lapList.innerHTML = '<div class="lap-item" style="color:var(--text-muted); justify-content:center;">Belum ada catatan lap</div>';
      return;
    }
    let minTime = Infinity, maxTime = -Infinity;
    if (laps.length >= 2) {
      laps.forEach(l => {
        if (l.diff < minTime) minTime = l.diff;
        if (l.diff > maxTime) maxTime = l.diff;
      });
    }
    lapList.innerHTML = laps.slice().reverse().map(l => {
      let cls = '';
      if (laps.length >= 2) {
        if (l.diff === minTime) cls = 'lap-best';
        else if (l.diff === maxTime) cls = 'lap-worst';
      }
      return '<div class="lap-item ' + cls + '"><span>Lap ' + l.num + '</span><span>+' + fmtMS(l.diff) + '</span><span>' + fmtMS(l.total) + '</span></div>';
    }).join('');
  }

  btnSwStart.onclick = () => {
    if (!swRunning) {
      swRunning = true;
      swStartTime = Date.now() - swElapsed;
      btnSwStart.textContent = '⏸️ JEDA';
      btnSwStart.className = 'btn btn-danger';
      btnSwLap.disabled = false;
      btnSwLap.textContent = '🏁 LAP';
      swStatus.textContent = 'BERJALAN';
      playTone(540, 'triangle', 0.05);

      swInterval = setInterval(() => {
        swElapsed = Date.now() - swStartTime;
        swDisplay.textContent = fmtMS(swElapsed);
        const secFrac = (swElapsed % 60000) / 60000;
        swRing.style.strokeDashoffset = CIRCLE_LEN * (1 - secFrac);
      }, 33);
    } else {
      swRunning = false;
      clearInterval(swInterval);
      btnSwStart.textContent = '▶️ LANJUT';
      btnSwStart.className = 'btn btn-green';
      btnSwLap.textContent = '🔄 RESET';
      swStatus.textContent = 'JEDA';
      playTone(340, 'triangle', 0.05);
    }
  };

  btnSwLap.onclick = () => {
    if (swRunning) {
      const prevTotal = laps.length > 0 ? laps[laps.length - 1].total : 0;
      const diff = swElapsed - prevTotal;
      laps.push({ num: laps.length + 1, diff, total: swElapsed });
      renderLaps();
      playTone(660, 'sine', 0.04);
    } else {
      // Reset
      swElapsed = 0;
      laps = [];
      swDisplay.textContent = '00:00.00';
      swRing.style.strokeDashoffset = CIRCLE_LEN;
      swStatus.textContent = 'BERHENTI';
      btnSwStart.textContent = '▶️ MULAI';
      btnSwLap.disabled = true;
      renderLaps();
      playTone(250, 'sine', 0.05);
    }
  };

  // ==========================================
  // TAB 3: POMODORO
  // ==========================================
  let pomoDur = 1500; // 25 min
  let pomoLeft = 1500;
  let pomoRunning = false;
  let pomoInterval = null;
  let pomoCycle = 0; // 0 to 4

  const pomoRing = document.getElementById('pomoRing');
  const pomoDisplay = document.getElementById('pomoDisplay');
  const btnPomoStart = document.getElementById('btnPomoStart');
  const btnPomoReset = document.getElementById('btnPomoReset');

  function updatePomoUI() {
    pomoDisplay.textContent = fmtTime(pomoLeft);
    const progress = pomoLeft / pomoDur;
    pomoRing.style.strokeDashoffset = CIRCLE_LEN * (1 - progress);
    const dots = document.querySelectorAll('.pomo-dot');
    dots.forEach((d, idx) => {
      d.classList.toggle('done', idx < pomoCycle);
    });
  }

  btnPomoStart.onclick = () => {
    if (pomoRunning) {
      clearInterval(pomoInterval);
      pomoRunning = false;
      btnPomoStart.textContent = '▶️ LANJUT';
      return;
    }
    pomoRunning = true;
    btnPomoStart.textContent = '⏸️ JEDA';
    playTone(560, 'sine', 0.06);

    const sTime = Date.now();
    const init = pomoLeft;
    pomoInterval = setInterval(() => {
      const el = Math.floor((Date.now() - sTime)/1000);
      pomoLeft = Math.max(0, init - el);
      updatePomoUI();
      if (pomoLeft <= 0) {
        clearInterval(pomoInterval);
        pomoRunning = false;
        pomoCycle = (pomoCycle + 1) % 5;
        playAlarm();
        showToast('🍅 Sesi Pomodoro Selesai!');
        btnPomoStart.textContent = '▶️ MULAI';
      }
    }, 250);
  };

  btnPomoReset.onclick = () => {
    clearInterval(pomoInterval);
    pomoRunning = false;
    pomoLeft = pomoDur;
    btnPomoStart.textContent = '▶️ MULAI';
    updatePomoUI();
  };

  document.getElementById('pomoModeFocus').onclick = () => {
    pomoDur = 1500; pomoLeft = 1500;
    document.getElementById('pomoPhase').textContent = 'FOKUS KERJA';
    btnPomoReset.click();
  };
  document.getElementById('pomoModeShort').onclick = () => {
    pomoDur = 300; pomoLeft = 300;
    document.getElementById('pomoPhase').textContent = 'ISTIRAHAT PENDEK';
    btnPomoReset.click();
  };
  document.getElementById('pomoModeLong').onclick = () => {
    pomoDur = 900; pomoLeft = 900;
    document.getElementById('pomoPhase').textContent = 'ISTIRAHAT PANJANG';
    btnPomoReset.click();
  };

  updatePomoUI();

  // ==========================================
  // TAB 4: INTERVAL WORKOUT (HIIT)
  // ==========================================
  let intWork = 30, intRest = 10, intRounds = 8;
  let intCurRound = 1;
  let intPhase = 'work'; // 'work' or 'rest'
  let intLeft = intWork;
  let intRunning = false;
  let intInterval = null;

  const intDisplay = document.getElementById('intDisplay');
  const intPhaseTitle = document.getElementById('intPhaseTitle');
  const intRoundText = document.getElementById('intRoundText');
  const intRing = document.getElementById('intRing');
  const btnIntStart = document.getElementById('btnIntStart');
  const btnIntReset = document.getElementById('btnIntReset');

  function updateIntUI() {
    intDisplay.textContent = fmtTime(intLeft);
    const dur = intPhase === 'work' ? intWork : intRest;
    intRing.style.strokeDashoffset = CIRCLE_LEN * (1 - (intLeft / dur));
    intRing.style.stroke = intPhase === 'work' ? '#10b981' : '#f43f5e';
    intPhaseTitle.textContent = intPhase === 'work' ? '🔥 WORK / GO!' : '☕ REST / ISTIRAHAT';
    intPhaseTitle.style.color = intPhase === 'work' ? '#10b981' : '#f43f5e';
    intRoundText.textContent = 'RONDE ' + intCurRound + ' / ' + intRounds;
  }

  btnIntStart.onclick = () => {
    if (intRunning) {
      clearInterval(intInterval);
      intRunning = false;
      btnIntStart.textContent = '▶️ LANJUT';
      return;
    }
    intRunning = true;
    btnIntStart.textContent = '⏸️ JEDA';
    playTone(600, 'square', 0.1);

    intInterval = setInterval(() => {
      intLeft--;
      if (intLeft < 0) {
        if (intPhase === 'work') {
          intPhase = 'rest';
          intLeft = intRest;
          playTone(440, 'sawtooth', 0.15);
        } else {
          intCurRound++;
          if (intCurRound > intRounds) {
            clearInterval(intInterval);
            intRunning = false;
            showToast('🏆 Latihan Interval Selesai!');
            playAlarm();
            btnIntReset.click();
            return;
          }
          intPhase = 'work';
          intLeft = intWork;
          playTone(880, 'square', 0.15);
        }
      }
      updateIntUI();
    }, 1000);
  };

  btnIntReset.onclick = () => {
    clearInterval(intInterval);
    intRunning = false;
    intCurRound = 1;
    intPhase = 'work';
    intLeft = intWork;
    btnIntStart.textContent = '▶️ MULAI INTERVAL';
    updateIntUI();
  };

  updateIntUI();
})();
</script>
</body>
</html>`;
}

async function handler(m, { sock, args, text, prefix }) {
  try {
    const rawInput = (text || args?.join(" ") || "").trim();
    const usedPrefix = prefix || m.prefix || ".";
    const sender = m.sender || m.key?.participant || m.chat;

    await m.react("⏱️");

    let initialSeconds = 300; // Default 5 menit
    let label = "Timer Fokus";
    let reminderScheduled = false;

    if (rawInput) {
      // Coba cari durasi di teks
      const parsed = parseDurationString(rawInput);
      if (parsed) {
        initialSeconds = parsed;

        // Ambil sisa teks sebagai label/catatan
        const cleanLabel = rawInput
          .replace(/(\d+)\s*(?:h|jam|hours?)/gi, '')
          .replace(/(\d+)\s*(?:m|menit|mnt|mins?)/gi, '')
          .replace(/(\d+)\s*(?:s|detik|dtk|secs?)/gi, '')
          .replace(/^\d+$/, '')
          .trim();

        if (cleanLabel) label = cleanLabel;

        // Jadwalkan pengingat otomatis di server jika durasi realistis (<= 24 jam)
        if (initialSeconds <= 86400) {
          reminderScheduled = true;
          const endTime = Date.now() + initialSeconds * 1000;
          const timerId = `${m.chat}_${Date.now()}`;

          const timeout = setTimeout(async () => {
            try {
              const alertMsg =
                `⏰ *ALARM TIMER BERBUNYI! (WAKTU HABIS)*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `👤 *Pemilik:* @${sender.split('@')[0]}\n` +
                `⏳ *Durasi:* ${formatDurationHuman(initialSeconds)}\n` +
                `📝 *Catatan:* ${label}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🔔 _Waktu hitung mundur Anda telah selesai!_`;

              await sock.sendMessage(m.chat, {
                text: alertMsg,
                mentions: [sender]
              });
            } catch (err) {
              console.error("[TIMER ALARM SEND ERROR]", err);
            }
          }, initialSeconds * 1000);

          if (!global._mzkyzak_timers.has(m.chat)) {
            global._mzkyzak_timers.set(m.chat, []);
          }
          global._mzkyzak_timers.get(m.chat).push({
            id: timerId,
            sender,
            label,
            endTime,
            timeout
          });
        }
      }
    }

    // Bangun Pesan Submessage WhatsApp
    let submessageText =
      `⏱️ *AIRICH CHRONO TIMER & STOPWATCH PRO*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `⏳ *Timer Disetel:* ${formatDurationHuman(initialSeconds)}\n` +
      `📝 *Catatan:* ${label}\n` +
      (reminderScheduled ? `🔔 *Status Alarm:* ✅ Aktif (Bot akan notif otomatis di chat!)\n\n` : `\n`) +
      `🔥 *Fitur Lengkap yang Tersedia:*\n` +
      `• ⏳ *Countdown Timer* (Presets 10s - 1 Jam, Ring Progress SVG)\n` +
      `• ⏱️ *Chrono Stopwatch* (Presisi 1/100 Detik + Pencatat Lap Terbaik)\n` +
      `• 🍅 *Pomodoro Focus* (25m Fokus, 5m Break, 4 Siklus)\n` +
      `• ⚡ *Interval HIIT Workout* (Work, Rest & Ronde Otomatis)\n` +
      `• 🔊 *Web Audio Sound Engine* (Alarm Chime, Beep & Detik Jam)\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `💡 *Cara Cepat Via Text:*\n` +
      `› \`${usedPrefix}timer 10s\` → Timer 10 detik\n` +
      `› \`${usedPrefix}timer 5m rebus telur\` → Timer 5 menit + notif\n` +
      `› \`${usedPrefix}timer 25m pomodoro\` → Timer fokus 25 menit\n` +
      `› \`${usedPrefix}timer 1h30m istirahat\` → Timer 1.5 jam\n\n` +
      `👇 *Buka dan gunakan Timer AMOLED interaktif di bawah:*`;

    // Buat HTML Payload
    const htmlPayload = generateTimerHTML(initialSeconds, label);

    // Kirim pesan AIRich
    let richSent = false;
    if (AIRich) {
      try {
        const rich = new AIRich(sock);

        rich.addSubmessage({
          messageType: 2,
          messageText: submessageText,
        });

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
        console.warn("[AIRICH TIMER ERROR, FALLBACK TO RELAY]", err?.message);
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
                    response_id: 'mzkyzak-chrono-timer-pro',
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
    console.error("[TIMER HANDLER ERROR]", error);
    if (te) te(error, { m, sock }, "[TIMER]");
    await m.react("❌");
    await m.reply(`❌ *Gagal memuat AIRich Timer!*\n\n> Error: ${error.message}`);
  }
}

handler.help = ['timer', 'stopwatch', 'pomodoro', 'timerpro'];
handler.tags = ['game', 'tools'];
handler.command = /^(timer|stopwatch|pomodoro|timerpro|chronometer|hitungmundur|waktu|jam)$/i;
handler.category = 'game';
handler.groupOnly = false;
handler.limit = false;
handler.description = 'AIRich Chrono Timer & Stopwatch AMOLED Profesional Lengkap (Countdown, Stopwatch, Pomodoro & Interval)';

export { pluginConfig as config, handler, generateTimerHTML, parseDurationString };
export default {
  config: pluginConfig,
  handler,
  command: ["timer", "stopwatch", "pomodoro", "timerpro", "chronometer", "hitungmundur", "waktu", "jam"],
  alias: ["stopwatch", "pomodoro", "timerpro", "chronometer", "hitungmundur", "waktu", "jam"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
};

