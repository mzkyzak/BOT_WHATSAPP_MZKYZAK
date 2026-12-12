'use strict';

import { AIRich } from "mzkyzak";
import * as math from "mathjs";

const pluginConfig = {
    name: "kalkulator",
    alias: ["calc", "airichcalc", "airich-kalkulator", "kalku", "scientific", "kalkulatorrich", "hitung"],
    category: "game",
    description: "AIRich Kalkulator HyperOS Xiaomi AMOLED Profesional Lengkap (Scientific, Financial, Converter & BMI)",
    usage: ".kalkulator [ekspresi matematika | sub-menu]",
    example: ".kalkulator 25 * 4 + 10",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 2,
    energi: 1,
    isEnabled: true,
};

// Payload HTML minimal — alat diagnostik renderer AIRich
const TEST_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body { margin: 0; padding: 24px; background: #0a0b12; color: #2f9bff; font: 20px system-ui, Arial, sans-serif; }
button { background: #ff2f55; color: #ffffff; border: 0; border-radius: 10px; padding: 12px 18px; font-size: 16px; font-weight: 800; cursor: pointer; }
.ok { color: #4ad07a; font-size: 14px; }
</style>
</head>
<body>
<h2>MZKYZAK AIRich TEST</h2>
<p>HTML renderer aktif</p>
<button onclick="document.getElementById('result').textContent='JavaScript aktif'">Uji JavaScript</button>
<p id="result">Menunggu pengujian...</p>
<p class="ok">JS auto-check: <span id="auto">script BELUM jalan</span></p>
<script>
document.getElementById('auto').textContent = 'script JALAN otomatis';
</script>
</body>
</html>`;

function formatIDR(num) {
    if (isNaN(num)) return "0";
    return new Intl.NumberFormat('id-ID').format(Math.round(num));
}

function fmtNum(x, maxDec) {
    if (x === null || x === undefined || isNaN(x) || !isFinite(x)) return String(x);
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: maxDec || 6 }).format(x);
}

function isPrimeN(n) {
    if (!isFinite(n) || n < 2 || n % 1 !== 0) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0) return false;
    for (var d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
    return true;
}

function terbilangID(x) {
    if (x === null || x === undefined || isNaN(x) || !isFinite(x)) return '-';
    var neg = x < 0;
    x = Math.abs(x);
    var intPart = Math.floor(x);
    var decPart = x - intPart;
    var sat = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
    var bel = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas'];
    function tiga(v) {
        var out = '', r = Math.floor(v / 100), s = v % 100;
        if (r === 1) out = 'seratus';
        else if (r > 1) out = sat[r] + ' ratus';
        if (s < 10) { if (s > 0) out += (out ? ' ' : '') + sat[s]; }
        else if (s < 20) { out += (out ? ' ' : '') + bel[s - 10]; }
        else {
            var p = Math.floor(s / 10), u = s % 10;
            out += (out ? ' ' : '') + sat[p] + ' puluh';
            if (u > 0) out += ' ' + sat[u];
        }
        return out;
    }
    function intWords(v) {
        if (v === 0) return 'nol';
        var groups = [], names = ['', 'ribu', 'juta', 'miliar', 'triliun', 'kuadriliun'], parts = [], i;
        while (v >= 1) { groups.push(v % 1000); v = Math.floor(v / 1000); }
        if (groups.length > names.length) return 'angka terlalu besar';
        for (i = 0; i < groups.length; i++) {
            var g = groups[i];
            if (g === 0) continue;
            var t = tiga(g);
            if (i === 1 && g === 1) {
                parts.unshift('seribu');
            } else {
                parts.unshift(t + (names[i] ? ' ' + names[i] : ''));
            }
        }
        return parts.join(' ');
    }
    var out = intWords(intPart);
    if (decPart > 0) {
        var ds = (String(decPart).split('.')[1] || '').slice(0, 9);
        var w = [];
        for (var k = 0; k < ds.length; k++) w.push(sat[parseInt(ds[k], 10)]);
        out += ' koma ' + w.join(' ');
    }
    return (neg ? 'minus ' : '') + out;
}

// Full Hybrid Math Engine (mathjs + Recursive Descent Parser fallback)
function evaluateMathExpression(input, isDeg = true) {
    if (!input) return null;
    let str = String(input)
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/x/gi, '*')
        .replace(/:/g, '/');

    // Cerdas mengenali titik ribuan Indonesia (contoh: 1.000.000 atau 999.999)
    str = str.replace(/\b(\d{1,3}(?:\.\d{3})+)(?:,(\d+))?\b/g, (m, intPart, decPart) => {
        const cleanInt = intPart.replace(/\./g, '');
        return decPart !== undefined ? cleanInt + '.' + decPart : cleanInt;
    });

    str = str
        .replace(/,/g, '.')
        .replace(/π/g, 'pi')
        .replace(/√/g, 'sqrt')
        .replace(/\s+/g, '');

    if (!str) return null;
    while (str.length > 0 && /[+*/^%-]/.test(str[str.length - 1])) {
        str = str.slice(0, -1);
    }
    if (!str) return null;

    // 1. Coba via mathjs
    try {
        let expr = str
            .replace(/\blg\(/gi, 'log10(')
            .replace(/\bln\(/gi, 'log(');

        if (isDeg) {
            expr = expr.replace(/\b(sin|cos|tan)\(([^)]+)\)/gi, (m, fn, arg) => fn.toLowerCase() + '((' + arg + ') deg)');
        }

        const evalResult = math.evaluate(expr);
        if (typeof evalResult === 'number' && !isNaN(evalResult) && isFinite(evalResult)) {
            return Number(Math.round(evalResult * 1e10) / 1e10);
        }
        if (evalResult && typeof evalResult.toNumber === 'function') {
            const num = evalResult.toNumber();
            if (!isNaN(num) && isFinite(num)) return Number(Math.round(num * 1e10) / 1e10);
        }
    } catch (err) {
        // Abaikan dan gunakan parser lokal
    }

    // 2. Parser Lokal Cepat (Zero-Eval, 100% Aman)
    const tokens = [];
    let i = 0;
    while (i < str.length) {
        const ch = str[i];
        if (/[0-9.]/.test(ch)) {
            let num = '';
            while (i < str.length && /[0-9.]/.test(str[i])) {
                num += str[i++];
            }
            tokens.push({ type: 'num', value: parseFloat(num) });
        } else if (/[a-zA-Z]/.test(ch)) {
            let id = '';
            while (i < str.length && /[a-zA-Z0-9]/.test(str[i])) {
                id += str[i++];
            }
            tokens.push({ type: 'id', value: id.toLowerCase() });
        } else if ('+-*/^%()!'.includes(ch)) {
            tokens.push({ type: 'op', value: ch });
            i++;
        } else {
            i++;
        }
    }

    let pos = 0;
    function peek() { return tokens[pos]; }
    function consume(val) {
        const t = tokens[pos];
        if (val && (!t || t.value !== val)) return null;
        pos++;
        return t;
    }

    function parseExpr() {
        let left = parseTerm();
        while (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
            const op = consume().value;
            const right = parseTerm();
            left = op === '+' ? left + right : left - right;
        }
        return left;
    }

    function parseTerm() {
        let left = parsePower();
        while (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
            const op = consume().value;
            const right = parsePower();
            if (op === '*') left = left * right;
            else if (op === '/') {
                if (right === 0) throw new Error('Tidak Terdefinisi');
                left = left / right;
            } else if (op === '%') {
                left = left % right;
            }
        }
        return left;
    }

    function parsePower() {
        let left = parseUnary();
        if (pos < tokens.length && peek() && peek().type === 'op' && peek().value === '^') {
            consume();
            const right = parsePower();
            left = Math.pow(left, right);
        }
        return left;
    }

    function parseUnary() {
        if (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
            const op = consume().value;
            const factor = parseUnary();
            return op === '-' ? -factor : factor;
        }
        return parsePostfix();
    }

    function parsePostfix() {
        let val = parseFactor();
        while (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '%' || peek().value === '!')) {
            const op = consume().value;
            if (op === '%') {
                val = val / 100;
            } else if (op === '!') {
                let f = 1;
                for (let n = 2; n <= Math.round(val); n++) f *= n;
                val = f;
            }
        }
        return val;
    }

    function parseFactor() {
        const t = peek();
        if (!t) return 0;

        if (t.type === 'num') {
            consume();
            return t.value;
        }

        if (t.type === 'id') {
            consume();
            const id = t.value;
            if (id === 'pi') return Math.PI;
            if (id === 'e') return Math.E;

            if (pos < tokens.length && peek() && peek().value === '(') {
                consume('(');
                const arg = parseExpr();
                consume(')');
                switch (id) {
                    case 'sin': return isDeg ? Math.sin(arg * Math.PI / 180) : Math.sin(arg);
                    case 'cos': return isDeg ? Math.cos(arg * Math.PI / 180) : Math.cos(arg);
                    case 'tan': return isDeg ? Math.tan(arg * Math.PI / 180) : Math.tan(arg);
                    case 'asin': return isDeg ? Math.asin(arg) * 180 / Math.PI : Math.asin(arg);
                    case 'acos': return isDeg ? Math.acos(arg) * 180 / Math.PI : Math.acos(arg);
                    case 'atan': return isDeg ? Math.atan(arg) * 180 / Math.PI : Math.atan(arg);
                    case 'sqrt': return Math.sqrt(arg);
                    case 'cbrt': return Math.cbrt(arg);
                    case 'log':
                    case 'lg': return Math.log10(arg);
                    case 'ln': return Math.log(arg);
                    case 'abs': return Math.abs(arg);
                    default: return arg;
                }
            }
            return 0;
        }

        if (t.value === '(') {
            consume('(');
            const val = parseExpr();
            consume(')');
            return val;
        }

        return 0;
    }

    try {
        const res = parseExpr();
        if (isNaN(res) || !isFinite(res)) return null;
        return Number(Math.round(res * 1e10) / 1e10);
    } catch (e) {
        if (e.message === 'Tidak Terdefinisi') return 'Tidak Terdefinisi';
        return null;
    }
}

function generateCalculatorHTML(initialValue = "0", initialExpr = "") {
    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[ch]);
    }
    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0c0d14">
<title>APP KALKULATOR - By:mzkyzak</title>
<style>
:root {
  --bg-amoled: #060810;
  --card-bg: #0c0f1d;
  --panel-calc: #04060b;
  --btn-bg: #141829;
  --btn-active: #222944;
  --btn-sci-bg: #0f1322;
  --btn-num-text: #ffffff;
  --btn-sci-text: #8ea2c6;
  --neon-red: #ff1e56;
  --neon-red-glow: rgba(255, 30, 86, 0.5);
  --neon-blue: #00e5ff;
  --neon-blue-glow: rgba(0, 229, 255, 0.5);
  --btn-orange: #00e5ff;
  --btn-orange-active: #00b4d8;
  --btn-blue: #00e5ff;
  --btn-red: #ff1e56;
  --text-preview: #00e5ff;
  --text-hist: #6f7c9c;
  --font-sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-code: "SF Mono", Consolas, "Liberation Mono", Menlo, Courier, monospace;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
}

html, body {
  min-height: 100%;
  background-color: var(--bg-amoled);
  color: #ffffff;
  font-family: var(--font-sans);
}

body {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 6px 4px;
  touch-action: manipulation;
  background: radial-gradient(circle at 12% 8%, rgba(255, 30, 86, 0.16) 0%, transparent 45%),
              radial-gradient(circle at 88% 92%, rgba(0, 229, 255, 0.16) 0%, transparent 45%),
              var(--bg-amoled);
}

.app-container {
  width: 100%;
  max-width: 470px;
  margin: 0 auto;
  background: var(--card-bg);
  border: 2px solid #ff1e56;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.85);
  display: flex;
  flex-direction: column;
  position: relative;
}

/* HEADER WITH BRANDING */
.header {
  padding: 8px 12px 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(12, 14, 22, 0.95);
  flex: none;
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
}
.brand-icon {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: linear-gradient(135deg, #ff2f55 0%, #2f9bff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}
.brand-info h1 {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: #ffffff;
}
.brand-info p {
  font-size: 8px;
  color: var(--btn-orange);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}
.badge-stack {
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-items: flex-end;
}
.badge-status {
  padding: 2px 7px;
  border-radius: 20px;
  background: rgba(47, 155, 255, 0.12);
  border: 1px solid rgba(47, 155, 255, 0.35);
  color: var(--btn-orange);
  font-size: 9px;
  font-weight: 700;
}
.badge-js {
  background: rgba(74, 208, 122, 0.12);
  border-color: rgba(74, 208, 122, 0.35);
  color: #4ad07a;
}

/* DIRECT VISIBLE NAVIGATION TABS (5 SYSTEM TABS) */
.nav-tabs {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  padding: 6px 8px;
  background: #141722;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.nav-tabs::-webkit-scrollbar { display: none; }
.tab-btn {
  flex: 1;
  min-width: 62px;
  padding: 6px 4px;
  border-radius: 10px;
  background: transparent;
  border: 1px solid transparent;
  color: #8e95a5;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
  user-select: none;
  touch-action: manipulation;
}
.tab-btn:active {
  transform: scale(0.94);
}
.tab-btn.active {
  background: #202434;
  color: var(--btn-blue);
  border-color: rgba(47, 155, 255, 0.45);
  box-shadow: 0 2px 10px rgba(47, 155, 255, 0.28);
}
.tab-icon {
  font-size: 14px;
}

/* CONTENT PANELS */
.content-body {
  padding: 8px 10px 10px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}
.tab-panel {
  display: none;
  flex-direction: column;
  width: 100%;
}
.tab-panel.active {
  display: flex;
}

/* SCREEN AREA (Exact Xiaomi AMOLED Layout) */
.screen-area {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-end;
  padding: 8px 10px 10px;
  background: var(--panel-calc);
  border-radius: 14px;
  margin-bottom: 8px;
  border: 1px solid #1a1a1a;
  min-height: 85px;
}
.screen-mode-bar {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 4px;
}
.mode-badge {
  padding: 2px 7px;
  border-radius: 6px;
  background: #1c1c1e;
  border: 1px solid #333;
  color: var(--btn-orange);
  font-size: 9.5px;
  font-weight: 800;
  cursor: pointer;
}
.screen-hist {
  font-size: 13px;
  color: var(--text-hist);
  font-weight: 400;
  min-height: 16px;
  margin-bottom: 2px;
  text-align: right;
  word-break: break-all;
}
.screen-expr {
  font-size: 32px;
  font-weight: 600;
  color: #ffffff;
  min-height: 38px;
  line-height: 1.15;
  margin-bottom: 2px;
  text-align: right;
  word-break: break-all;
  font-family: var(--font-code);
}
.screen-preview {
  font-size: 20px;
  font-weight: 500;
  color: var(--text-preview);
  min-height: 24px;
  text-align: right;
  word-break: break-all;
}

/* KEYPAD 5x7 GRID */
.keypad-grid-5x7 {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 7px;
  width: 100%;
}
.fn-label {
  color: var(--btn-blue);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .4px;
  padding: 2px 2px 4px;
  opacity: .8;
}
.keypad-fn {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
  width: 100%;
  margin-bottom: 8px;
}
.keypad-fn .kbtn {
  height: clamp(30px, 5vh, 40px);
  border-radius: 12px;
  font-size: 12.5px;
  font-weight: 700;
  background: var(--btn-sci-bg);
  color: #cfd6e6;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}
.kbtn {
  background: var(--btn-bg);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  height: clamp(40px, 8.2vh, 56px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  transition: background 0.12s, transform 0.08s, box-shadow 0.12s;
  font-family: var(--font-sans);
  position: relative;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}
.kbtn * {
  pointer-events: none;
}
.kbtn:active {
  background: var(--btn-active);
  transform: scale(0.93);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}
.kbtn-sci {
  background: var(--btn-sci-bg);
  color: var(--btn-sci-text);
  font-size: 14px;
  font-weight: 600;
}
.kbtn-sci.active-2nd {
  color: #ffffff;
  background: #38383e;
  border-color: var(--btn-blue);
  box-shadow: 0 0 12px rgba(47, 155, 255, 0.55);
}
.kbtn-num {
  color: var(--btn-num-text);
  font-size: 23px;
  font-weight: 600;
}
.kbtn-orange {
  background: linear-gradient(135deg, #00e5ff 0%, #0072ff 100%);
  color: #ffffff;
  font-size: 24px;
  font-weight: 700;
  border: none;
  box-shadow: 0 3px 12px rgba(0, 229, 255, 0.45);
}
.kbtn-orange:active {
  background: linear-gradient(135deg, #00b4d8 0%, #0056b3 100%);
}
.kbtn-red {
  background: linear-gradient(135deg, #ff1e56 0%, #ba0032 100%);
  color: #ffffff;
  font-size: 22px;
  font-weight: 700;
  border: none;
  box-shadow: 0 3px 12px rgba(255, 30, 86, 0.5);
}
.kbtn-red:active {
  background: linear-gradient(135deg, #d60036 0%, #8c0021 100%);
  transform: scale(0.93);
}
.kbtn-equal {
  background: linear-gradient(135deg, #ff1e56 0%, #7928ca 52%, #00e5ff 100%);
  color: #ffffff;
  font-size: 28px;
  font-weight: 800;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(255, 30, 86, 0.55), 0 0 16px rgba(0, 229, 255, 0.45);
}
.kbtn-equal:active {
  background: linear-gradient(135deg, #d60036 0%, #5d1b9b 52%, #00b4d8 100%);
  transform: scale(0.93);
}

/* DETAIL JAWABAN CARD */
.detail-card {
  margin-top: 10px;
  background: #0f1118;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 10px 12px;
}
.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  color: var(--btn-orange);
  margin-bottom: 6px;
}
.copy-btn {
  background: #202434;
  border: 1px solid rgba(47, 155, 255, 0.45);
  color: #fff;
  border-radius: 7px;
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
}
.d-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 0;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.06);
  font-size: 12px;
}
.d-row:last-child { border-bottom: none; }
.d-label { color: #888; }
.d-val { color: #fff; font-family: var(--font-code); font-weight: 600; }
.d-val.hl { color: var(--btn-orange); font-size: 13.5px; }
.d-val.gold { color: #ffd166; }
.d-val.cy { color: #00f2fe; }

/* TOAST */
.toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%) translateY(80px);
  background: #202434;
  color: #fff;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 4px 20px rgba(0,0,0,0.6);
  opacity: 0;
  transition: transform 0.25s, opacity 0.25s;
  pointer-events: none;
  z-index: 9999;
}
.toast.show {
  transform: translateX(-50%) translateY(0);
  opacity: 1;
}

/* COMPACT MODE (WhatsApp Bubble Height <= 560px) */
@media (max-height: 560px) {
  body { padding: 2px; }
  .app-container { border-radius: 14px; }
  .screen-area { padding: 4px 8px 6px; min-height: 58px; margin-bottom: 4px; }
  .screen-hist { font-size: 11px; min-height: 13px; }
  .screen-expr { font-size: 25px; min-height: 28px; }
  .screen-preview { font-size: 16px; min-height: 18px; }
  .keypad-grid-5x7 { gap: 5px; }
  .kbtn { height: clamp(34px, 7vh, 46px); border-radius: 12px; box-shadow: none; }
  .kbtn-sci { font-size: 12px; }
  .kbtn-num { font-size: 18px; }
  .kbtn-orange { font-size: 19px; }
  .kbtn-equal { font-size: 21px; border-radius: 12px; }
}

/* OTHER TABS STYLING */
.sub-tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 10px; }
.sub-btn { padding: 6px 11px; border-radius: 8px; background: #202024; border: 1px solid rgba(255,255,255,0.08); color: #888; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap; }
.sub-btn.active { background: var(--btn-orange); color: #fff; border-color: transparent; }
.fin-sub { display: none; }
.fin-sub.active { display: block; }
.form-group { margin-bottom: 10px; }
.form-label { display: block; font-size: 11px; font-weight: 700; color: var(--btn-orange); margin-bottom: 4px; text-transform: uppercase; }
.form-input { width: 100%; padding: 10px 12px; background: #101218; border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: #fff; font-size: 13px; font-family: var(--font-code); outline: none; }
.btn-action { width: 100%; padding: 11px; background: var(--btn-orange); border: none; border-radius: 10px; color: #fff; font-size: 13.5px; font-weight: 800; cursor: pointer; margin-top: 4px; }
.res-card { margin-top: 10px; background: #0f1118; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px; }
.res-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px dashed rgba(255,255,255,0.06); }
.res-row:last-child { border-bottom: none; }
.res-label { font-size: 11.5px; color: #888; }
.res-val { font-size: 13px; font-weight: 800; font-family: var(--font-code); color: #fff; }
.res-val.highlight { color: var(--btn-orange); font-size: 15px; }
.res-val.gold { color: #ffd166; font-size: 15px; }
.history-list { max-height: 340px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }
.history-item { background: #161822; border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 8px 12px; cursor: pointer; }
.hist-expr { font-size: 11px; color: #888; }
.hist-res { font-size: 14.5px; font-weight: 800; color: var(--btn-orange); margin-top: 2px; }

/* ===== ANIMASI HIDUP LEVEL 9999: BORDER OSILASI MERAH ↔ BIRU ===== */
@keyframes borderGlowOscillate {
  0% {
    border-color: #ff1e56;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.88),
                0 0 0 1.5px #ff1e56,
                0 0 24px rgba(255, 30, 86, 0.7),
                0 0 55px rgba(255, 30, 86, 0.32);
  }
  25% {
    border-color: #d11fb8;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.88),
                0 0 0 1.5px #d11fb8,
                0 0 24px rgba(209, 31, 184, 0.7),
                0 0 55px rgba(209, 31, 184, 0.32);
  }
  50% {
    border-color: #00e5ff;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.88),
                0 0 0 1.5px #00e5ff,
                0 0 28px rgba(0, 229, 255, 0.75),
                0 0 60px rgba(0, 229, 255, 0.35);
  }
  75% {
    border-color: #3f5efb;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.88),
                0 0 0 1.5px #3f5efb,
                0 0 24px rgba(63, 94, 251, 0.7),
                0 0 55px rgba(63, 94, 251, 0.32);
  }
  100% {
    border-color: #ff1e56;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.88),
                0 0 0 1.5px #ff1e56,
                0 0 24px rgba(255, 30, 86, 0.7),
                0 0 55px rgba(255, 30, 86, 0.32);
  }
}
.app-container { animation: borderGlowOscillate 3.6s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

@keyframes screenPulse {
  0%   { box-shadow: inset 0 0 0 1px rgba(255,30,86,.38), inset 0 0 22px rgba(255,30,86,.14); border-color: rgba(255,30,86,.35); }
  50%  { box-shadow: inset 0 0 0 1px rgba(0,229,255,.45), inset 0 0 26px rgba(0,229,255,.18); border-color: rgba(0,229,255,.40); }
  100% { box-shadow: inset 0 0 0 1px rgba(255,30,86,.38), inset 0 0 22px rgba(255,30,86,.14); border-color: rgba(255,30,86,.35); }
}
.screen-area { animation: screenPulse 3.6s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

@keyframes equalShine {
  0%   { transform: translateX(-160%) skewX(-20deg); }
  55%, 100% { transform: translateX(340%) skewX(-20deg); }
}
.kbtn-equal { overflow: hidden; }
.kbtn-equal::after {
  content: "";
  position: absolute; top: 0; left: 0;
  width: 50%; height: 100%;
  background: linear-gradient(120deg, transparent, rgba(255,255,255,.75), transparent);
  pointer-events: none;
  animation: equalShine 2.4s ease-in-out infinite;
}

/* Ripple ring saat tombol ditekan */
.kbtn::before {
  content: "";
  position: absolute; inset: 0;
  border-radius: inherit;
  box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
  transition: box-shadow .22s ease;
  pointer-events: none;
}
.kbtn:active::before { box-shadow: 0 0 0 3px rgba(255,255,255,.45); }

/* Hasil berkedip halus saat muncul */
@keyframes popIn { 0% { transform: scale(.9); opacity: .5; } 100% { transform: scale(1); opacity: 1; } }
.screen-expr.pop { animation: popIn .18s ease-out; }
</style>
</head>
<body>

<div class="app-container" id="main-card">
  <!-- HEADER -->
  <div class="header">
    <div class="brand">
      <div class="brand-icon">🧮</div>
      <div class="brand-info">
        <h1>APP KALKULATOR</h1>
        <p>By:mzkyzak</p>
      </div>
    </div>
    <div class="badge-stack">
      <div class="badge-status">HYPEROS 5×7</div>
      <div class="badge-status badge-js" id="js-status">JS: AKTIF ✅</div>
    </div>
  </div>

  <!-- DIRECT 5-SYSTEM NAVIGATION TABS -->
  <div class="nav-tabs">
    <button type="button" class="tab-btn active" id="tab-btn-calc" data-tab="calc" onclick="switchTab('calc')">
      <span class="tab-icon">🧮</span>Ilmiah
    </button>
    <button type="button" class="tab-btn" id="tab-btn-converter" data-tab="converter" onclick="switchTab('converter')">
      <span class="tab-icon">🔄</span>Konversi
    </button>
    <button type="button" class="tab-btn" id="tab-btn-finance" data-tab="finance" onclick="switchTab('finance')">
      <span class="tab-icon">💼</span>Finansial
    </button>
    <button type="button" class="tab-btn" id="tab-btn-bmi" data-tab="bmi" onclick="switchTab('bmi')">
      <span class="tab-icon">⚖️</span>BMI
    </button>
    <button type="button" class="tab-btn" id="tab-btn-history" data-tab="history" onclick="switchTab('history')">
      <span class="tab-icon">📜</span>Riwayat
    </button>
  </div>

  <div class="content-body">
    <!-- TAB 1: SCIENTIFIC CALCULATOR (EXACT 5x7 HYPEROS KEYPAD) -->
    <div id="tab-calc" class="tab-panel active">
      <div class="screen-area">
        <div class="screen-mode-bar">
          <span id="deg-badge" class="mode-badge" onclick="toggleDeg()">DEG</span>
          <!-- Compat indicators for tests/scripts -->
          <span id="deg-indicator" style="display:none;">DEG</span>
          <span id="mem-indicator" style="display:none;"></span>
          <div id="sci-panel" style="display:none;"></div>
        </div>
        <div class="screen-hist" id="screen-hist">${escapeHTML(initialExpr ? initialExpr + ' = ' + initialValue : '')}</div>
        <div class="screen-expr" id="screen-expr">${escapeHTML(initialExpr || initialValue)}</div>
        <div class="screen-preview" id="screen-preview"></div>
        <span id="screen-main" style="display:none;">${escapeHTML(initialValue)}</span>
      </div>

      <!-- KEYBOARD FUNGSI FULL (semua fungsi bisa langsung dipencet) -->
      <div class="fn-label">🔬 Keyboard Fungsi Ilmiah</div>
      <div class="keypad-fn">
        <!-- Trig -->
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('sin(')">sin</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('cos(')">cos</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('tan(')">tan</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('asin(')">asin</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('acos(')">acos</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('atan(')">atan</button>
        <!-- Log / Exp / Root -->
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('ln(')">ln</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('log(')">log</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('lg(')">lg</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('sqrt(')">√</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('cbrt(')">∛</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('abs(')">|x|</button>
        <!-- Pangkat / Faktorial -->
        <button type="button" class="kbtn kbtn-sci" onclick="insertOp('^')">xʸ</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertPostfix('^2')">x²</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertPostfix('^3')">x³</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertPostfix('!')">x!</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('10^(')">10ˣ</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('e^(')">eˣ</button>
        <!-- Kurung / Konstanta / Invers / Persen -->
        <button type="button" class="kbtn kbtn-sci" onclick="insertParen('(')">(</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertParen(')')">)</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('pi')">π</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertFuncTok('e')">e</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertPostfix('^(-1)')">1/x</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertPostfix('%')">%</button>
      </div>

      <!-- KEYPAD 5x7 GRID (EXACT XIAOMI HYPEROS) -->
      <div class="keypad-grid-5x7">
        <!-- Row 1 -->
        <button type="button" class="kbtn kbtn-sci" id="btn-2nd" onclick="toggle2nd()">2nd</button>
        <button type="button" class="kbtn kbtn-sci" id="btn-deg" onclick="toggleDeg()">deg</button>
        <button type="button" class="kbtn kbtn-sci" id="btn-sin" data-normal="sin" data-alt="sin⁻¹" onclick="handleSciKey('sin')">sin</button>
        <button type="button" class="kbtn kbtn-sci" id="btn-cos" data-normal="cos" data-alt="cos⁻¹" onclick="handleSciKey('cos')">cos</button>
        <button type="button" class="kbtn kbtn-sci" id="btn-tan" data-normal="tan" data-alt="tan⁻¹" onclick="handleSciKey('tan')">tan</button>

        <!-- Row 2 -->
        <button type="button" class="kbtn kbtn-sci" id="btn-pow" data-normal="xʸ" data-alt="ʸ√x" onclick="handleSciKey('pow')">xʸ</button>
        <button type="button" class="kbtn kbtn-sci" id="btn-lg" data-normal="lg" data-alt="10ˣ" onclick="handleSciKey('lg')">lg</button>
        <button type="button" class="kbtn kbtn-sci" id="btn-ln" data-normal="ln" data-alt="eˣ" onclick="handleSciKey('ln')">ln</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertParen('(')">(</button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertParen(')')">)</button>

        <!-- Row 3 -->
        <button type="button" class="kbtn kbtn-sci" id="btn-sqrt" data-normal="√x" data-alt="x²" onclick="handleSciKey('sqrt')">√x</button>
        <button type="button" class="kbtn kbtn-red" onclick="clearAll()">C</button>
        <button type="button" class="kbtn kbtn-red" onclick="deleteChar()" title="Hapus">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path>
            <line x1="18" y1="9" x2="12" y2="15"></line>
            <line x1="12" y1="9" x2="18" y2="15"></line>
          </svg>
        </button>
        <button type="button" class="kbtn kbtn-orange" onclick="insertOp('%')">%</button>
        <button type="button" class="kbtn kbtn-orange" onclick="insertOp('/')">÷</button>

        <!-- Row 4 -->
        <button type="button" class="kbtn kbtn-sci" onclick="handleSciKey('fact')">x!</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('7')">7</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('8')">8</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('9')">9</button>
        <button type="button" class="kbtn kbtn-orange" onclick="insertOp('*')">×</button>

        <!-- Row 5 -->
        <button type="button" class="kbtn kbtn-sci" onclick="handleSciKey('inv')">1/x</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('4')">4</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('5')">5</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('6')">6</button>
        <button type="button" class="kbtn kbtn-orange" onclick="insertOp('-')">−</button>

        <!-- Row 6 -->
        <button type="button" class="kbtn kbtn-sci" onclick="insertConst('pi')">π</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('1')">1</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('2')">2</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('3')">3</button>
        <button type="button" class="kbtn kbtn-orange" onclick="insertOp('+')">+</button>

        <!-- Row 7 -->
        <button type="button" class="kbtn kbtn-sci" onclick="toggleDetailCard()" title="Detail & Analisis Lengkap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="7" width="14" height="14" rx="2"></rect>
            <path d="M16 3H20a2 2 0 0 1 2 2v4"></path>
            <path d="M22 3l-7 7"></path>
          </svg>
        </button>
        <button type="button" class="kbtn kbtn-sci" onclick="insertConst('e')">e</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertNum('0')">0</button>
        <button type="button" class="kbtn kbtn-num" onclick="insertDot()">,</button>
        <button type="button" class="kbtn kbtn-equal" onclick="calculateResult()">=</button>
      </div>

      <!-- DETAIL JAWABAN HASIL -->
      <div class="detail-card" id="detail-card" style="display:none;">
        <div class="detail-head">
          <span>🔎 DETAIL & ANALISIS ANGKA</span>
          <button type="button" class="copy-btn" onclick="copyResult()">📋 SALIN</button>
        </div>
        <div class="detail-body" id="detail-body"></div>
      </div>
    </div>

    <!-- TAB 2: CONVERTER -->
    <div id="tab-converter" class="tab-panel">
      <div class="form-group">
        <label class="form-label">Kategori Konversi</label>
        <select id="conv-type" class="form-input" onchange="updateConvUnits()">
          <option value="length">📏 Panjang (m, km, cm, mil, kaki, inci)</option>
          <option value="mass">⚖️ Massa & Berat (kg, gram, ton, pon, ons)</option>
          <option value="temp">🌡️ Suhu (Celsius, Fahrenheit, Kelvin, Reamur)</option>
          <option value="data">💾 Data Digital (B, KB, MB, GB, TB)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Nilai Masukan</label>
        <input type="number" id="conv-val" class="form-input" value="100" oninput="runConvert()">
      </div>
      <div style="display:flex;gap:8px;">
        <div class="form-group" style="flex:1;">
          <label class="form-label">Dari</label>
          <select id="conv-from" class="form-input" onchange="runConvert()"></select>
        </div>
        <div class="form-group" style="flex:1;">
          <label class="form-label">Ke</label>
          <select id="conv-to" class="form-input" onchange="runConvert()"></select>
        </div>
      </div>
      <div class="res-card">
        <div class="res-row">
          <span class="res-label">Hasil Konversi:</span>
          <span class="res-val highlight" id="conv-result">0</span>
        </div>
      </div>
    </div>

    <!-- TAB 3: FINANCIAL CALCULATOR -->
    <div id="tab-finance" class="tab-panel">
      <div class="sub-tabs">
        <button type="button" class="sub-btn active" onclick="switchFin('diskon')">🏷️ Diskon</button>
        <button type="button" class="sub-btn" onclick="switchFin('compound')">📈 Bunga Majemuk</button>
        <button type="button" class="sub-btn" onclick="switchFin('ppn')">🧾 PPN 12%</button>
        <button type="button" class="sub-btn" onclick="switchFin('zakat')">🕌 Zakat Mal</button>
      </div>

      <!-- DISKON -->
      <div id="fin-diskon" class="fin-sub active">
        <div class="form-group">
          <label class="form-label">Harga Asli (Rp)</label>
          <input type="number" id="disc-price" class="form-input" placeholder="Contoh: 250000" value="250000">
        </div>
        <div class="form-group">
          <label class="form-label">Diskon (%)</label>
          <input type="number" id="disc-percent" class="form-input" placeholder="Contoh: 20" value="20">
        </div>
        <button type="button" class="btn-action" onclick="calcDiskon()">Hitung Diskon</button>
        <div class="res-card">
          <div class="res-row">
            <span class="res-label">Potongan Diskon:</span>
            <span class="res-val" id="disc-cut">Rp 50.000</span>
          </div>
          <div class="res-row">
            <span class="res-label">Total Setelah Diskon:</span>
            <span class="res-val highlight" id="disc-final">Rp 200.000</span>
          </div>
        </div>
      </div>

      <!-- BUNGA MAJEMUK -->
      <div id="fin-compound" class="fin-sub">
        <div class="form-group">
          <label class="form-label">Modal Pokok (Rp)</label>
          <input type="number" id="comp-principal" class="form-input" placeholder="Contoh: 10000000" value="10000000">
        </div>
        <div class="form-group">
          <label class="form-label">Bunga Pertahun (%)</label>
          <input type="number" id="comp-rate" class="form-input" placeholder="Contoh: 12" value="12">
        </div>
        <div class="form-group">
          <label class="form-label">Jangka Waktu (Tahun)</label>
          <input type="number" id="comp-years" class="form-input" placeholder="Contoh: 5" value="5">
        </div>
        <button type="button" class="btn-action" onclick="calcCompound()">Hitung Bunga Majemuk</button>
        <div class="res-card">
          <div class="res-row">
            <span class="res-label">Total Akumulasi:</span>
            <span class="res-val highlight" id="comp-total">Rp 17.623.417</span>
          </div>
          <div class="res-row">
            <span class="res-label">Keuntungan Bunga:</span>
            <span class="res-val gold" id="comp-interest">Rp 7.623.417</span>
          </div>
        </div>
      </div>

      <!-- PPN 12% -->
      <div id="fin-ppn" class="fin-sub">
        <div class="form-group">
          <label class="form-label">Nilai DPP (Dasar Pengenaan Pajak)</label>
          <input type="number" id="ppn-dpp" class="form-input" placeholder="Contoh: 500000" value="500000">
        </div>
        <button type="button" class="btn-action" onclick="calcPPN()">Hitung PPN 12%</button>
        <div class="res-card">
          <div class="res-row">
            <span class="res-label">Tarif Pajak:</span>
            <span class="res-val">12% (UU HPP)</span>
          </div>
          <div class="res-row">
            <span class="res-label">Nilai PPN:</span>
            <span class="res-val gold" id="ppn-tax">Rp 60.000</span>
          </div>
          <div class="res-row">
            <span class="res-label">Total Tagihan (DPP + PPN):</span>
            <span class="res-val highlight" id="ppn-total">Rp 560.000</span>
          </div>
        </div>
      </div>

      <!-- ZAKAT MAL -->
      <div id="fin-zakat" class="fin-sub">
        <div class="form-group">
          <label class="form-label">Total Harta Tersimpan 1 Tahun (Rp)</label>
          <input type="number" id="zakat-asset" class="form-input" placeholder="Contoh: 150000000" value="150000000">
        </div>
        <div class="form-group">
          <label class="form-label">Harga Emas Per Gram Saat Ini (Rp)</label>
          <input type="number" id="zakat-gold" class="form-input" placeholder="Contoh: 1400000" value="1400000">
        </div>
        <button type="button" class="btn-action" onclick="calcZakat()">Hitung Zakat Mal</button>
        <div class="res-card">
          <div class="res-row">
            <span class="res-label">Nisab (85 gram emas):</span>
            <span class="res-val gold" id="zakat-nisab">Rp 119.000.000</span>
          </div>
          <div class="res-row">
            <span class="res-label">Status Kewajiban:</span>
            <span class="res-val highlight" id="zakat-status">WAJIB ZAKAT</span>
          </div>
          <div class="res-row">
            <span class="res-label">Zakat Wajib Dikeluarkan (2.5%):</span>
            <span class="res-val highlight" id="zakat-val">Rp 3.750.000</span>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 4: BMI CALCULATOR -->
    <div id="tab-bmi" class="tab-panel">
      <div class="form-group">
        <label class="form-label">Berat Badan (kg)</label>
        <input type="number" id="bmi-weight" class="form-input" placeholder="Contoh: 65" value="65" oninput="calcBMI()">
      </div>
      <div class="form-group">
        <label class="form-label">Tinggi Badan (cm)</label>
        <input type="number" id="bmi-height" class="form-input" placeholder="Contoh: 172" value="172" oninput="calcBMI()">
      </div>
      <div class="res-card">
        <div class="res-row">
          <span class="res-label">Skor BMI:</span>
          <span class="res-val highlight" id="bmi-val">22.0</span>
        </div>
        <div class="res-row">
          <span class="res-label">Kategori:</span>
          <span class="res-val gold" id="bmi-cat">Normal (Ideal) ✨</span>
        </div>
        <div class="res-row">
          <span class="res-label">Rentang Berat Sehat:</span>
          <span class="res-val" id="bmi-range">54.7 kg - 73.7 kg</span>
        </div>
      </div>
    </div>

    <!-- TAB 5: HISTORY -->
    <div id="tab-history" class="tab-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="font-size:12px;color:#888;">RIWAYAT PERHITUNGAN</span>
        <button type="button" class="copy-btn" onclick="clearHistory()">🗑️ Bersihkan</button>
      </div>
      <div class="history-list" id="history-container"></div>
    </div>
  </div>
</div>

<div class="toast" id="toast">Disalin ke clipboard!</div>

<script>
// ==========================================
// CALCULATOR CLIENT STATE & LOGIC
// ==========================================
function escapeHTML(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

let currentExpr = (function() { var e = document.getElementById('screen-expr'); return e ? (e.textContent || '') : ''; })();
let currentVal = (function() { var e = document.getElementById('screen-main'); return e ? (e.textContent || '0') : '0'; })();
// FIX bug "0" nempel: screen-expr saat load berisi angka polos (mis. '0'),
// itu sebenarnya NILAI, bukan ekspresi. Pindahin ke currentVal, kosongkan expr.
if (currentExpr && !/[+\u2212\u00d7\u00f7*/%^().]/.test(currentExpr)) {
  currentVal = currentExpr;
  currentExpr = '';
}
if (!currentVal) currentVal = '0';
let currentHist = (function() { var e = document.getElementById('screen-hist'); return e ? (e.textContent || '') : ''; })();
let isDeg = true;
let is2nd = false;
let memory = 0;
let justCalculated = false;
let historyItems = [];

try {
  const saved = localStorage.getItem('airich_calc_history');
  if (saved) {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) historyItems = parsed;
  }
} catch(e) {}

function toggle2nd() {
  is2nd = !is2nd;
  const btn2nd = document.getElementById('btn-2nd');
  if (btn2nd) btn2nd.classList.toggle('active-2nd', is2nd);

  document.querySelectorAll('[data-normal]').forEach(function(btn) {
    const norm = btn.getAttribute('data-normal');
    const alt = btn.getAttribute('data-alt');
    btn.textContent = is2nd ? alt : norm;
  });
}

function toggleDeg() {
  isDeg = !isDeg;
  const btnDeg = document.getElementById('btn-deg');
  if (btnDeg) btnDeg.textContent = isDeg ? 'deg' : 'rad';
  const badge = document.getElementById('deg-badge');
  if (badge) badge.textContent = isDeg ? 'DEG' : 'RAD';
  const degInd = document.getElementById('deg-indicator');
  if (degInd) degInd.textContent = isDeg ? 'DEG' : 'RAD';
  updateScreen();
}

// Format tampilan angka: kasih pemisah ribuan gaya Indonesia ('.' ribuan, ',' desimal).
// PENTING: cuma buat DISPLAY. Nilai asli (currentVal/currentExpr) tetap pakai '.' desimal
// biar solveMathClient nggak salah baca titik sebagai desimal.
function prettyNums(str) {
  if (str === null || str === undefined || str === '') return str;
  return String(str).replace(/[0-9]+(?:[.][0-9]*)?/g, function (tok) {
    var dot = tok.indexOf('.');
    var intp = dot === -1 ? tok : tok.slice(0, dot);
    var dec = dot === -1 ? null : tok.slice(dot + 1);
    var out = '', c = 0;
    for (var i = intp.length - 1; i >= 0; i--) {
      out = intp[i] + out;
      c++;
      if (c % 3 === 0 && i > 0) out = '.' + out;
    }
    if (dec === null) return out;
    if (dec === '') return out + ',';
    return out + ',' + dec;
  });
}

function updateScreen() {
  const exprElem = document.getElementById('screen-expr');
  const histElem = document.getElementById('screen-hist');
  const mainElem = document.getElementById('screen-main');
  const prevElem = document.getElementById('screen-preview');

  if (histElem) histElem.textContent = prettyNums(currentHist);
  
  let disp = currentExpr;
  if (!disp) disp = currentVal;
  else if (currentVal && currentVal !== '0' && !currentExpr.endsWith(currentVal)) {
    disp = currentExpr + ' ' + currentVal;
  }
  if (exprElem) exprElem.textContent = prettyNums(disp || '0');
  if (mainElem) mainElem.textContent = currentVal || '0';

  // Live Preview Result
  if (prevElem) {
    let full = (disp || '').replace(/=/g, '').trim();
    if (full && /[+*/^%-]/.test(full) && !justCalculated) {
      try {
        const live = solveMathClient(full, isDeg);
        if (live !== null && live !== undefined) {
          prevElem.textContent = '= ' + prettyNums(live);
        } else {
          prevElem.textContent = '';
        }
      } catch(e) {
        prevElem.textContent = '';
      }
    } else {
      prevElem.textContent = '';
    }
  }
}

function insertNum(n) {
  if (justCalculated) {
    currentVal = n;
    currentExpr = '';
    justCalculated = false;
  } else if (currentVal === '0' || currentVal === 'Error' || currentVal === 'Tidak Terdefinisi') {
    currentVal = n;
  } else {
    currentVal += n;
  }
  updateScreen();
}

function insertDot() {
  if (justCalculated) {
    currentVal = '0.';
    currentExpr = '';
    justCalculated = false;
  } else if (!currentVal.includes('.')) {
    currentVal = (currentVal || '0') + '.';
  }
  updateScreen();
}

function toggleNeg() {
  if (currentVal && currentVal !== '0' && currentVal !== 'Error') {
    if (currentVal.startsWith('-')) currentVal = currentVal.substring(1);
    else currentVal = '-' + currentVal;
    updateScreen();
  }
}

function insertOp(op) {
  let opSymbol = op;
  if (op === '*') opSymbol = '×';
  if (op === '/') opSymbol = '÷';
  if (op === '-') opSymbol = '−';

  // Setelah "=" -> sambung dari hasil (modern chaining).
  if (justCalculated) {
    currentExpr = currentVal + ' ' + opSymbol;
    currentVal = '0';
    justCalculated = false;
    updateScreen();
    return;
  }

  const hasOperand =
    currentVal &&
    currentVal !== '0' &&
    currentVal !== 'Error' &&
    currentVal !== 'Tidak Terdefinisi';

  if (hasOperand) {
    currentExpr += (currentExpr ? ' ' : '') + currentVal + ' ' + opSymbol;
    currentVal = '0';
    updateScreen();
    return;
  }

  // currentVal masih '0'/Error (belum ada angka nyata diketik).
  if (!currentExpr) return; // mulai dari 0 terus pencet operator -> ABAIKAN (jangan sisip "0")

  currentExpr = currentExpr.trim();
  if (/[+\u2212\u00d7\u00f7*/%^]$/.test(currentExpr)) {
    // operator dobel -> ganti operator terakhir, jangan tambah "0"
    currentExpr = currentExpr.slice(0, -1).trim() + ' ' + opSymbol;
  } else {
    // expr sudah lengkap (mis. kurung tutup) -> lanjut operator
    currentExpr += ' ' + opSymbol;
    currentVal = '0';
  }
  updateScreen();
}

function insertParen(p) {
  if (p === '(') {
    if (justCalculated) {
      currentExpr = '(';
      currentVal = '0';
      justCalculated = false;
    } else {
      currentExpr += (currentExpr ? ' ' : '') + '(';
    }
  } else {
    currentExpr += (currentExpr ? ' ' : '') + (currentVal !== '0' ? currentVal : '') + ')';
    currentVal = '0';
  }
  updateScreen();
}

function insertConst(c) {
  if (c === 'pi') currentVal = String(Number(Math.PI.toFixed(10)));
  else if (c === 'e') currentVal = String(Number(Math.E.toFixed(10)));
  justCalculated = false;
  updateScreen();
}

// Sisipkan token fungsi/nilai ke dalam EKSPRESI (keyboard full):
// contoh 'sin(' -> user lalu ketik angka -> '= sin(30)'. Operand yang lagi
// diketik di-flush dulu dengan kali implisit (2 sin( -> 2*sin().
function insertFuncTok(tok) {
  if (justCalculated) { currentExpr = ''; currentVal = '0'; justCalculated = false; }
  if (currentVal && currentVal !== '0' && currentVal !== 'Error' && currentVal !== 'Tidak Terdefinisi') {
    currentExpr += (currentExpr ? ' ' : '') + currentVal + '*';
    currentVal = '0';
  }
  currentExpr += tok;
  updateScreen();
}

// Tempel token post-fix ke operand terakhir: '^2', '^3', '!', '%', '^(-1)'.
function insertPostfix(tok) {
  if (justCalculated) { currentExpr = currentVal; currentVal = '0'; justCalculated = false; }
  else if (currentVal && currentVal !== '0' && currentVal !== 'Error' && currentVal !== 'Tidak Terdefinisi') {
    currentExpr += (currentExpr ? ' ' : '') + currentVal;
    currentVal = '0';
  }
  if (!currentExpr) return; // belum ada operand -> abaikan
  currentExpr += tok;
  updateScreen();
}

function handleSciKey(key) {
  if (key === 'sin') {
    if (is2nd) mathFunc('asin');
    else mathFunc('sin');
  } else if (key === 'cos') {
    if (is2nd) mathFunc('acos');
    else mathFunc('cos');
  } else if (key === 'tan') {
    if (is2nd) mathFunc('atan');
    else mathFunc('tan');
  } else if (key === 'lg') {
    if (is2nd) {
      let v = parseFloat(currentVal) || 0;
      currentVal = String(Math.pow(10, v));
      justCalculated = false;
      updateScreen();
    } else {
      mathFunc('log');
    }
  } else if (key === 'ln') {
    if (is2nd) {
      let v = parseFloat(currentVal) || 0;
      currentVal = String(Number(Math.exp(v).toFixed(10)));
      justCalculated = false;
      updateScreen();
    } else {
      mathFunc('ln');
    }
  } else if (key === 'pow') {
    insertOp('^');
  } else if (key === 'sqrt') {
    if (is2nd) {
      let v = parseFloat(currentVal) || 0;
      currentVal = String(Number((v * v).toFixed(10)));
      justCalculated = false;
      updateScreen();
    } else {
      mathFunc('sqrt');
    }
  } else if (key === 'fact') {
    mathFunc('fact');
  } else if (key === 'inv') {
    let v = parseFloat(currentVal);
    if (!isNaN(v) && v !== 0) {
      currentVal = String(Number((1 / v).toFixed(10)));
      justCalculated = false;
      updateScreen();
    }
  }
}

function mathFunc(fn) {
  let v = parseFloat(currentVal);
  if (isNaN(v)) return;
  let res = 0;
  if (fn === 'sin') res = isDeg ? Math.sin(v * Math.PI / 180) : Math.sin(v);
  else if (fn === 'cos') res = isDeg ? Math.cos(v * Math.PI / 180) : Math.cos(v);
  else if (fn === 'tan') res = isDeg ? Math.tan(v * Math.PI / 180) : Math.tan(v);
  else if (fn === 'asin') res = isDeg ? Math.asin(v) * 180 / Math.PI : Math.asin(v);
  else if (fn === 'acos') res = isDeg ? Math.acos(v) * 180 / Math.PI : Math.acos(v);
  else if (fn === 'atan') res = isDeg ? Math.atan(v) * 180 / Math.PI : Math.atan(v);
  else if (fn === 'sqrt') res = Math.sqrt(v);
  else if (fn === 'log') res = Math.log10(v);
  else if (fn === 'ln') res = Math.log(v);
  else if (fn === 'fact') {
    let f = 1;
    for (let i = 2; i <= Math.round(v); i++) f *= i;
    res = f;
  }

  currentVal = String(Number(res.toFixed(10)));
  justCalculated = false;
  updateScreen();
}

function memOp(type) {
  let v = parseFloat(currentVal) || 0;
  if (type === 'MC') { memory = 0; }
  else if (type === 'MR') { currentVal = String(memory); justCalculated = false; }
  else if (type === 'M+') { memory += v; }
  const memElem = document.getElementById('mem-indicator');
  if (memElem) memElem.classList.toggle('active', memory !== 0);
  updateScreen();
}

function clearAll() {
  currentExpr = '';
  currentVal = '0';
  currentHist = '';
  justCalculated = false;
  updateScreen();
}

function deleteChar() {
  if (justCalculated) {
    currentExpr = '';
    justCalculated = false;
    updateScreen();
    return;
  }
  if (currentVal.length > 1) {
    currentVal = currentVal.slice(0, -1);
  } else {
    currentVal = '0';
  }
  updateScreen();
}

function calculateResult() {
  let full = (currentExpr + ' ' + (currentVal === '0' && currentExpr ? '' : currentVal)).trim();
  if (!full) return;

  // Auto-tutup kurung yang belum ditutup (mis. 'sin(30' dari keyboard fungsi) biar tetap ke-evaluasi.
  const openP = full.split('(').length - 1;
  const closeP = full.split(')').length - 1;
  if (openP > closeP) full += ')'.repeat(openP - closeP);

  let res = solveMathClient(full, isDeg);
  if (res !== null && res !== undefined) {
    let formatted = String(res);
    currentHist = full + '= ' + formatted;
    saveHistory(full, formatted);
    currentExpr = '';
    currentVal = formatted;
    justCalculated = true;
    lastResult = res;
    buildDetail(parseFloat(formatted), full);
    const prevElem = document.getElementById('screen-preview');
    if (prevElem) prevElem.textContent = '';
    updateScreen();
    // Trigger pop-in halus pada hasil.
    const exEl = document.getElementById('screen-expr');
    if (exEl && exEl.classList) {
      exEl.classList.remove('pop');
      if (exEl.offsetWidth) { /* force reflow */ }
      exEl.classList.add('pop');
    }
  } else {
    currentVal = 'Error';
    updateScreen();
  }
}

// PURE SAFE RECURSIVE CLIENT MATH PARSER (NO EXTERNAL DEPENDENCIES)
function solveMathClient(input, isDeg) {
  if (!input) return null;
  let str = String(input)
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/x/gi, '*')
    .replace(/:/g, '/');

  // Cerdas mengenali format ribuan Indonesia (contoh: 1.000.000 atau 999.999)
  str = str.replace(/([0-9]{1,3}(?:[.][0-9]{3})+)(?:,([0-9]+))?/g, function(m, intPart, decPart) {
    const cleanInt = intPart.split('.').join('');
    return decPart !== undefined ? cleanInt + '.' + decPart : cleanInt;
  });

  str = str
    .replace(/,/g, '.')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .split(' ').join('');

  if (!str) return null;
  while (str.length > 0 && /[+*/^%-]/.test(str[str.length - 1])) {
    str = str.slice(0, -1);
  }
  if (!str) return null;

  const tokens = [];
  let i = 0;
  while (i < str.length) {
    const ch = str[i];
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < str.length && /[0-9.]/.test(str[i])) num += str[i++];
      tokens.push({ type: 'num', value: parseFloat(num) });
    } else if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < str.length && /[a-zA-Z0-9]/.test(str[i])) id += str[i++];
      tokens.push({ type: 'id', value: id.toLowerCase() });
    } else if ('+-*/^%()!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
    } else {
      i++;
    }
  }

  let pos = 0;
  function peek() { return tokens[pos]; }
  function consume(val) {
    const t = tokens[pos];
    if (val && (!t || t.value !== val)) return null;
    pos++;
    return t;
  }

  function parseExpr() {
    let left = parseTerm();
    while (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm() {
    let left = parsePower();
    while (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
      const op = consume().value;
      const right = parsePower();
      if (op === '*') left = left * right;
      else if (op === '/') {
        if (right === 0) throw new Error('Tidak Terdefinisi');
        left = left / right;
      } else if (op === '%') {
        left = left % right;
      }
    }
    return left;
  }

  function parsePower() {
    let left = parseUnary();
    if (pos < tokens.length && peek() && peek().type === 'op' && peek().value === '^') {
      consume();
      const right = parsePower();
      left = Math.pow(left, right);
    }
    return left;
  }

  function parseUnary() {
    if (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const factor = parseUnary();
      return op === '-' ? -factor : factor;
    }
    return parsePostfix();
  }

  function parsePostfix() {
    let val = parseFactor();
    while (pos < tokens.length && peek() && peek().type === 'op' && (peek().value === '%' || peek().value === '!')) {
      const op = consume().value;
      if (op === '%') {
        val = val / 100;
      } else if (op === '!') {
        let f = 1;
        for (let n = 2; n <= Math.round(val); n++) f *= n;
        val = f;
      }
    }
    return val;
  }

  function parseFactor() {
    const t = peek();
    if (!t) return 0;

    if (t.type === 'num') {
      consume();
      return t.value;
    }

    if (t.type === 'id') {
      consume();
      const id = t.value;
      if (id === 'pi') return Math.PI;
      if (id === 'e') return Math.E;

      if (pos < tokens.length && peek() && peek().value === '(') {
        consume('(');
        const arg = parseExpr();
        consume(')');
        switch (id) {
          case 'sin': return isDeg ? Math.sin(arg * Math.PI / 180) : Math.sin(arg);
          case 'cos': return isDeg ? Math.cos(arg * Math.PI / 180) : Math.cos(arg);
          case 'tan': return isDeg ? Math.tan(arg * Math.PI / 180) : Math.tan(arg);
          case 'asin': return isDeg ? Math.asin(arg) * 180 / Math.PI : Math.asin(arg);
          case 'acos': return isDeg ? Math.acos(arg) * 180 / Math.PI : Math.acos(arg);
          case 'atan': return isDeg ? Math.atan(arg) * 180 / Math.PI : Math.atan(arg);
          case 'sqrt': return Math.sqrt(arg);
          case 'cbrt': return Math.cbrt(arg);
          case 'log':
          case 'lg': return Math.log10(arg);
          case 'ln': return Math.log(arg);
          case 'abs': return Math.abs(arg);
          default: return arg;
        }
      }
      return 0;
    }

    if (t.value === '(') {
      consume('(');
      const val = parseExpr();
      consume(')');
      return val;
    }

    return 0;
  }

  try {
    const res = parseExpr();
    if (isNaN(res) || !isFinite(res)) return null;
    return Number(Math.round(res * 1e10) / 1e10);
  } catch (e) {
    if (e.message === 'Tidak Terdefinisi') return 'Tidak Terdefinisi';
    return null;
  }
}

// ==========================================
// FORMAT & DETAIL JAWABAN (DESIGN SYSTEM)
// ==========================================
var lastResult = null;

function fmtGroup(x, maxDec) {
  if (x === null || x === undefined || isNaN(x) || !isFinite(x)) return String(x);
  if (typeof maxDec === 'undefined') maxDec = 4;
  if (Math.abs(x) >= 1e21) return String(x);
  var neg = x < 0;
  x = Math.abs(x);
  var parts = String(Number(x.toFixed(maxDec))).split('.');
  var intPart = parts[0], out = '', i, c = 0;
  for (i = intPart.length - 1; i >= 0; i--) {
    out = intPart[i] + out;
    c++;
    if (c % 3 === 0 && i > 0) out = '.' + out;
  }
  if (parts[1]) out += ',' + parts[1];
  return (neg ? '-' : '') + out;
}

function isPrimeN(n) {
  if (!isFinite(n) || n < 2 || n % 1 !== 0) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0) return false;
  for (var d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}

function terbilangID(x) {
  if (x === null || x === undefined || isNaN(x) || !isFinite(x)) return '-';
  var neg = x < 0;
  x = Math.abs(x);
  var intPart = Math.floor(x);
  var decPart = x - intPart;
  var sat = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
  var bel = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas'];
  function tiga(v) {
    var out = '', r = Math.floor(v / 100), s = v % 100;
    if (r === 1) out = 'seratus';
    else if (r > 1) out = sat[r] + ' ratus';
    if (s < 10) { if (s > 0) out += (out ? ' ' : '') + sat[s]; }
    else if (s < 20) { out += (out ? ' ' : '') + bel[s - 10]; }
    else {
      var p = Math.floor(s / 10), u = s % 10;
      out += (out ? ' ' : '') + sat[p] + ' puluh';
      if (u > 0) out += ' ' + sat[u];
    }
    return out;
  }
  function intWords(v) {
    if (v === 0) return 'nol';
    var groups = [], names = ['', 'ribu', 'juta', 'miliar', 'triliun', 'kuadriliun'], parts = [], i;
    while (v >= 1) { groups.push(v % 1000); v = Math.floor(v / 1000); }
    if (groups.length > names.length) return 'angka terlalu besar';
    for (i = 0; i < groups.length; i++) {
      var g = groups[i];
      if (g === 0) continue;
      var t = tiga(g);
      if (i === 1 && g === 1) {
        parts.unshift('seribu');
      } else {
        parts.unshift(t + (names[i] ? ' ' + names[i] : ''));
      }
    }
    return parts.join(' ');
  }
  var out = intWords(intPart);
  if (decPart > 0) {
    var ds = (String(decPart).split('.')[1] || '').slice(0, 9);
    var w = [];
    for (var k = 0; k < ds.length; k++) w.push(sat[parseInt(ds[k], 10)]);
    out += ' koma ' + w.join(' ');
  }
  return (neg ? 'minus ' : '') + out;
}

function buildDetail(res, expr) {
  var card = document.getElementById('detail-card');
  var body = document.getElementById('detail-body');
  if (!card || !body) return;
  if (res === null || res === undefined || isNaN(res) || !isFinite(res)) { card.style.display = 'none'; return; }
  var rows = [];
  function row(icon, label, val, cls) {
    rows.push('<div class="d-row"><span class="d-label">' + escapeHTML(icon) + ' ' + escapeHTML(label) + '</span><span class="d-val ' + escapeHTML(cls || '') + '">' + escapeHTML(val) + '</span></div>');
  }
  row('🧾', 'Soal', expr || '-');
  row('🔢', 'Hasil Angka', fmtGroup(res, 10), 'hl');
  row('🗣️', 'Terbilang', terbilangID(res));
  var r2 = Math.abs(res);
  if (Number.isInteger(res) && Math.abs(res) < 1e15) {
    row('💳', 'Format Rupiah', 'Rp ' + fmtGroup(res, 0), 'gold');
    row('🔤', 'Heksadesimal', (res < 0 ? '-' : '') + Math.abs(res).toString(16).toUpperCase(), 'cy');
    row('8️⃣', 'Oktal', (res < 0 ? '-' : '') + Math.abs(res).toString(8), 'cy');
    row('⚙️', 'Biner', (res < 0 ? '-' : '') + Math.abs(res).toString(2), 'cy');
    row('🔁', 'Jenis Bilangan', (res % 2 === 0 ? 'Genap' : 'Ganjil') + (isPrimeN(res) ? ' • Prima' : '') + (res === 0 ? '' : (res > 0 ? ' • Positif' : ' • Negatif')));
  }
  if (r2 !== 0 && (r2 >= 1e9 || r2 < 1e-6)) row('🔬', 'Notasi Ilmiah', res.toExponential(6), 'cy');
  if (r2 > 0) {
    row('√', 'Akar Kuadrat', fmtGroup(Math.sqrt(r2), 6));
    row('x²', 'Kuadrat', fmtGroup(r2 * r2, 6));
  }
  row('📏', 'Pembulatan', fmtGroup(Math.round(res), 0));
  row('💯', 'Bentuk Persen', fmtGroup(res * 100, 4) + '%');
  body.innerHTML = rows.join('');
  card.style.display = 'block';
}

function toggleDetailCard() {
  var card = document.getElementById('detail-card');
  if (!card) return;
  card.style.display = (card.style.display === 'none' || !card.style.display) ? 'block' : 'none';
}

function saveHistory(expr, res) {
  historyItems.unshift({ expr: expr, res: res, time: Date.now() });
  if (historyItems.length > 30) historyItems.pop();
  try { localStorage.setItem('airich_calc_history', JSON.stringify(historyItems)); } catch(e) {}
  renderHistory();
}

function renderHistory() {
  const c = document.getElementById('history-container');
  if (!c) return;
  if (!historyItems.length) {
    c.innerHTML = '<div style="text-align:center;color:#888;font-size:12px;padding:20px;">Belum ada riwayat</div>';
    return;
  }
  c.innerHTML = historyItems.map(function(item, idx) {
    return '<div class="history-item" onclick="reuseHistory(' + idx + ')">' +
      '<div class="hist-expr">' + escapeHTML(item.expr) + '</div>' +
      '<div class="hist-res">= ' + escapeHTML(item.res) + '</div>' +
    '</div>';
  }).join('');
}

function reuseHistory(idx) {
  var item = historyItems[idx];
  if (!item) return;
  currentVal = String(item.res);
  currentExpr = '';
  justCalculated = false;
  switchTab('calc');
  updateScreen();
  showToast('Nilai dipasang ke kalkulator!');
}

function clearHistory() {
  historyItems = [];
  try { localStorage.removeItem('airich_calc_history'); } catch(e) {}
  renderHistory();
  showToast('Riwayat dihapus!');
}

function copyResult() {
  var txt = (lastResult !== null && lastResult !== undefined) ? String(lastResult) : '';
  if (!txt) { var m = document.getElementById('screen-main'); txt = m ? m.textContent.split('.').join('').replace(/,/g, '.') : ''; }
  if (!txt) return;
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); showToast('Hasil disalin ke clipboard!'); } catch (e) { showToast('Gagal menyalin hasil'); }
    document.body.removeChild(ta);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(function() { showToast('Hasil disalin ke clipboard!'); }).catch(fallback);
  } else { fallback(); }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 2000);
}

// TAB SWITCHER (SUPPORTS ALL 5 SYSTEMS RELIABLY)
function switchTab(tabId) {
  if (document.querySelectorAll) {
    document.querySelectorAll('.tab-panel').forEach(function(el) { el.classList.remove('active'); });
    document.querySelectorAll('.tab-btn').forEach(function(el) { el.classList.remove('active'); });
  }

  const panel = document.getElementById('tab-' + tabId);
  if (panel) panel.classList.add('active');

  const btn = document.getElementById('tab-btn-' + tabId) || (document.querySelectorAll ? Array.from(document.querySelectorAll('.tab-btn')).find(function(b) {
    return b.getAttribute('data-tab') === tabId;
  }) : null);
  if (btn) btn.classList.add('active');

  if (tabId === 'converter' && typeof updateConvUnits === 'function') updateConvUnits();
  if (tabId === 'history' && typeof renderHistory === 'function') renderHistory();
  var cb = document.querySelector ? document.querySelector('.content-body') : null;
  if (cb) cb.scrollTop = 0;
}

// FINANCIAL CALCULATORS
function switchFin(subId) {
  if (document.querySelectorAll) {
    document.querySelectorAll('.fin-sub').forEach(function(el) { el.classList.remove('active'); });
    document.querySelectorAll('.sub-btn').forEach(function(el) { el.classList.remove('active'); });
  }

  const sub = document.getElementById('fin-' + subId);
  if (sub) sub.classList.add('active');

  const btn = document.querySelectorAll ? Array.from(document.querySelectorAll('.sub-btn')).find(function(b) {
    return b.getAttribute('onclick') && b.getAttribute('onclick').includes(subId);
  }) : null;
  if (btn) btn.classList.add('active');
}

function formatRupiah(num) {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(num));
}

function calcDiskon() {
  const p = parseFloat(document.getElementById('disc-price').value) || 0;
  const d = parseFloat(document.getElementById('disc-percent').value) || 0;
  const cut = (p * d) / 100;
  const finalPrice = p - cut;
  document.getElementById('disc-cut').textContent = formatRupiah(cut);
  document.getElementById('disc-final').textContent = formatRupiah(finalPrice);
  saveHistory(formatRupiah(p) + ' - ' + d + '%', formatRupiah(finalPrice));
}

function calcCompound() {
  const p = parseFloat(document.getElementById('comp-principal').value) || 0;
  const r = (parseFloat(document.getElementById('comp-rate').value) || 0) / 100;
  const t = parseFloat(document.getElementById('comp-years').value) || 0;
  const total = p * Math.pow(1 + r, t);
  const interest = total - p;
  document.getElementById('comp-total').textContent = formatRupiah(total);
  document.getElementById('comp-interest').textContent = formatRupiah(interest);
  saveHistory(formatRupiah(p) + ' @ ' + (r * 100) + '% ^ ' + t + 'th', formatRupiah(total));
}

function calcPPN() {
  const dpp = parseFloat(document.getElementById('ppn-dpp').value) || 0;
  const tax = dpp * 0.12;
  const total = dpp + tax;
  document.getElementById('ppn-tax').textContent = formatRupiah(tax);
  document.getElementById('ppn-total').textContent = formatRupiah(total);
  saveHistory('DPP ' + formatRupiah(dpp) + ' + PPN 12%', formatRupiah(total));
}

function calcZakat() {
  const asset = parseFloat(document.getElementById('zakat-asset').value) || 0;
  const gold = parseFloat(document.getElementById('zakat-gold').value) || 1400000;
  const nisab = 85 * gold;
  document.getElementById('zakat-nisab').textContent = formatRupiah(nisab);

  const statusElem = document.getElementById('zakat-status');
  const valElem = document.getElementById('zakat-val');
  if (asset >= nisab) {
    statusElem.textContent = 'WAJIB ZAKAT (Mencapai Nisab)';
    statusElem.style.color = 'var(--btn-orange)';
    valElem.textContent = formatRupiah(asset * 0.025);
  } else {
    statusElem.textContent = 'BELUM WAJIB (Di Bawah Nisab)';
    statusElem.style.color = '#ff3366';
    valElem.textContent = 'Rp 0 (Sedekah Sukarela)';
  }
}

// UNIT CONVERTER
const UNIT_DATA = {
  length: {
    Meter: 1,
    Kilometer: 1000,
    Centimeter: 0.01,
    Milimeter: 0.001,
    Mil: 1609.344,
    Kaki: 0.3048,
    Inci: 0.0254
  },
  mass: {
    Kilogram: 1,
    Gram: 0.001,
    Miligram: 0.000001,
    Ton: 1000,
    Pon: 0.453592,
    Ons: 0.0283495
  },
  temp: {
    Celsius: 'C',
    Fahrenheit: 'F',
    Kelvin: 'K',
    Reamur: 'R'
  },
  data: {
    Byte: 1,
    Kilobyte: 1024,
    Megabyte: 1048576,
    Gigabyte: 1073741824,
    Terabyte: 1099511627776
  }
};

function updateConvUnits() {
  const type = document.getElementById('conv-type').value;
  const fromSel = document.getElementById('conv-from');
  const toSel = document.getElementById('conv-to');
  const units = Object.keys(UNIT_DATA[type] || {});

  fromSel.innerHTML = units.map(function(u) { return '<option value="' + u + '">' + u + '</option>'; }).join('');
  toSel.innerHTML = units.map(function(u) { return '<option value="' + u + '">' + u + '</option>'; }).join('');

  if (units.length > 1) toSel.selectedIndex = 1;
  runConvert();
}

function runConvert() {
  const type = document.getElementById('conv-type').value;
  const val = parseFloat(document.getElementById('conv-val').value) || 0;
  const from = document.getElementById('conv-from').value;
  const to = document.getElementById('conv-to').value;
  const resElem = document.getElementById('conv-result');

  if (type === 'temp') {
    let c = val;
    if (from === 'Fahrenheit') c = (val - 32) * 5 / 9;
    else if (from === 'Kelvin') c = val - 273.15;
    else if (from === 'Reamur') c = val * 5 / 4;

    let res = c;
    if (to === 'Fahrenheit') res = (c * 9 / 5) + 32;
    else if (to === 'Kelvin') res = c + 273.15;
    else if (to === 'Reamur') res = c * 4 / 5;
    resElem.textContent = res.toFixed(2) + ' °' + to.charAt(0);
  } else {
    const rates = UNIT_DATA[type] || {};
    const base = val * (rates[from] || 1);
    const res = base / (rates[to] || 1);
    resElem.textContent = (Number(res.toFixed(8))) + ' ' + to;
  }
}

// BMI CALCULATOR
function calcBMI() {
  const w = parseFloat(document.getElementById('bmi-weight').value) || 0;
  const h = (parseFloat(document.getElementById('bmi-height').value) || 0) / 100;
  if (w <= 0 || h <= 0) return;

  const bmi = w / (h * h);
  let cat = 'Normal (Ideal)';
  if (bmi < 18.5) cat = 'Kekurangan Berat Badan';
  else if (bmi < 24.9) cat = 'Normal (Ideal) ✨';
  else if (bmi < 29.9) cat = 'Kelebihan Berat Badan';
  else cat = 'Obesitas ⚠️';

  const minW = (18.5 * h * h).toFixed(1);
  const maxW = (24.9 * h * h).toFixed(1);

  document.getElementById('bmi-val').textContent = bmi.toFixed(1);
  document.getElementById('bmi-cat').textContent = cat;
  document.getElementById('bmi-range').textContent = minW + ' kg - ' + maxW + ' kg';
}

function toggleFx() {
  toggle2nd();
}

// EXPLICIT WINDOW BINDINGS
window.insertNum = insertNum;
window.insertOp = insertOp;
window.insertDot = insertDot;
window.insertParen = insertParen;
window.insertConst = insertConst;
window.insertFuncTok = insertFuncTok;
window.insertPostfix = insertPostfix;
window.toggleNeg = toggleNeg;
window.toggleDeg = toggleDeg;
window.toggle2nd = toggle2nd;
window.handleSciKey = handleSciKey;
window.mathFunc = mathFunc;
window.memOp = memOp;
window.clearAll = clearAll;
window.deleteChar = deleteChar;
window.calculateResult = calculateResult;
window.toggleDetailCard = toggleDetailCard;
window.toggleFx = toggleFx;
window.switchTab = switchTab;
window.switchFin = switchFin;
window.calcDiskon = calcDiskon;
window.calcCompound = calcCompound;
window.calcPPN = calcPPN;
window.calcZakat = calcZakat;
window.calcBMI = calcBMI;
window.runConvert = runConvert;
window.updateConvUnits = updateConvUnits;
window.clearHistory = clearHistory;
window.reuseHistory = reuseHistory;
window.buildDetail = buildDetail;
window.copyResult = copyResult;

var jsStatus = document.getElementById('js-status');
if (jsStatus) {
  jsStatus.textContent = 'JS: AKTIF ✅';
  jsStatus.style.borderColor = 'rgba(0, 229, 255, 0.6)';
  jsStatus.style.color = '#00e5ff';
}

updateScreen();
renderHistory();

// Fast click & touch visual feedback
document.addEventListener('click', function(e) {
  var b = e.target && e.target.closest ? e.target.closest('.kbtn, .tab-btn') : null;
  if (b) {
    b.style.transform = 'scale(0.92)';
    setTimeout(function() { b.style.transform = ''; }, 100);
  }
}, { passive: true });
</script>
</body>
</html>`;
}

async function handler(m, { sock, args, text }) {
    try {
        const rawInput = (text || args?.join(" ") || "").trim();
        const prefix = m.prefix || ".";

        await m.react("🧮");

        let submessageText = "";
        let evaluatedVal = "0";
        let evaluatedExpr = "";

        if (rawInput) {
            const lower = rawInput.toLowerCase();

            // TEST RENDERER
            if (lower === "test" || lower === "testhtml" || lower === "cekrender") {
                try {
                    const richTest = new AIRich(sock);
                    richTest.addSubmessage({
                        messageType: 2,
                        messageText:
                            `🧪 *AIRICH RENDERER SELF-TEST*\n` +
                            `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                            `• Teks *HTML renderer aktif* muncul → renderer OK\n` +
                            `• Baris *JS auto-check: script JALAN otomatis* → JavaScript dieksekusi\n` +
                            `• Tombol *Uji JavaScript* mengubah teks → interaksi OK\n` +
                            `• Blank total → payload/format AIRich bermasalah`,
                    });
                    richTest.addSection({
                        __typename: "GenAIUnifiedResponseSection",
                        view_model: {
                            __typename: "GenAISingleLayoutViewModel",
                            primitive: {
                                __typename: "GenAIaeacdsnwHtmlPrimitive",
                                payload: TEST_HTML,
                                trusted_sources: [],
                            },
                        },
                    });
                    await richTest.send(m.chat, {
                        forwarded: true,
                        includesUnifiedResponse: true,
                        includesSubmessages: true,
                    });
                    await m.react("✅");
                } catch (testErr) {
                    console.warn("[AIRICH TEST RENDERER ERROR]", testErr?.message);
                    await m.react("❌");
                    await m.reply(`❌ *Payload test AIRich gagal dikirim!*\n\n> ${testErr.message}`);
                }
                return;
            }

            // Fitur Cepat Diskon
            if (lower.startsWith("diskon ") || lower.startsWith("disc ")) {
                const parts = lower.split(/\s+/);
                const price = parseFloat(parts[1]?.replace(/[^\d.]/g, '')) || 0;
                const disc = parseFloat(parts[2]?.replace(/[^\d.]/g, '')) || 0;
                const cut = (price * disc) / 100;
                const total = price - cut;

                evaluatedVal = String(total);
                evaluatedExpr = `${formatIDR(price)} - ${disc}%`;

                submessageText =
                    `🏷️ *KALKULATOR DISKON PROFESIONAL*\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `💵 Harga Asli : Rp ${formatIDR(price)}\n` +
                    `🎁 Diskon     : ${disc}%\n` +
                    `✂️ Potongan   : Rp ${formatIDR(cut)}\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `🎯 *Total Bayar: Rp ${formatIDR(total)}*\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `✨ _Gunakan interface interaktif di bawah untuk kalkulasi lebih lanjut!_`;
            }
            // Fitur Cepat Bunga Majemuk
            else if (lower.startsWith("compound ") || lower.startsWith("bunga ")) {
                const parts = lower.split(/\s+/);
                const principal = parseFloat(parts[1]?.replace(/[^\d.]/g, '')) || 0;
                const rate = (parseFloat(parts[2]?.replace(/[^\d.]/g, '')) || 0) / 100;
                const years = parseFloat(parts[3]?.replace(/[^\d.]/g, '')) || 0;
                const total = principal * Math.pow(1 + rate, years);
                const interest = total - principal;

                evaluatedVal = String(Math.round(total));
                evaluatedExpr = `${formatIDR(principal)} @ ${(rate * 100)}% ^ ${years}th`;

                submessageText =
                    `📈 *KALKULATOR BUNGA MAJEMUK*\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `💰 Modal Awal : Rp ${formatIDR(principal)}\n` +
                    `📊 Bunga/Tahun: ${(rate * 100)}%\n` +
                    `⏳ Jangka Wkt : ${years} Tahun\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `💵 Total Saldo: Rp ${formatIDR(total)}\n` +
                    `🔥 Keuntungan : Rp ${formatIDR(interest)}`;
            }
            // Fitur Cepat PPN
            else if (lower.startsWith("ppn ") || lower.startsWith("pajak ")) {
                const parts = lower.split(/\s+/);
                const dpp = parseFloat(parts[1]?.replace(/[^\d.]/g, '')) || 0;
                const tax = dpp * 0.12;
                const total = dpp + tax;

                evaluatedVal = String(Math.round(total));
                evaluatedExpr = `${formatIDR(dpp)} + PPN 12%`;

                submessageText =
                    `🧾 *KALKULATOR PAJAK PPN (12%)*\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `📦 Nilai DPP : Rp ${formatIDR(dpp)}\n` +
                    `🏷️ Tarif PPN : 12% (UU HPP)\n` +
                    `💵 Nilai PPN : Rp ${formatIDR(tax)}\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `🎯 *Total DPP + PPN: Rp ${formatIDR(total)}*`;
            }
            // Fitur Cepat Zakat
            else if (lower.startsWith("zakat ")) {
                const parts = lower.split(/\s+/);
                const asset = parseFloat(parts[1]?.replace(/[^\d.]/g, '')) || 0;
                const goldPrice = 1400000;
                const nisab = 85 * goldPrice;
                const wajib = asset >= nisab;
                const zakatVal = wajib ? asset * 0.025 : 0;

                evaluatedVal = String(Math.round(zakatVal));
                evaluatedExpr = `Zakat Mal (${formatIDR(asset)})`;

                submessageText =
                    `🕌 *KALKULATOR ZAKAT MAL / PROFESI*\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `💰 Harta/Gaji : Rp ${formatIDR(asset)}\n` +
                    `⚖️ Nisab (85g): Rp ${formatIDR(nisab)}\n` +
                    `📌 Status     : ${wajib ? '✅ *WAJIB ZAKAT*' : '❌ *BELUM WAJIB*'}\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `🎯 *Kewajiban Zakat (2.5%): Rp ${formatIDR(zakatVal)}*`;
            }
            // Evaluasi ekspresi matematika langsung via pure math parser
            else {
                const mathResult = evaluateMathExpression(rawInput);
                if (mathResult !== null) {
                    evaluatedVal = String(mathResult);
                    evaluatedExpr = rawInput;

                    if (typeof mathResult === 'number' && isFinite(mathResult)) {
                        const rn = mathResult;
                        const lines = [
                            `📥 Soal / Input : \`${rawInput}\``,
                            `📤 Hasil Angka  : *${fmtNum(rn)}*`,
                            `🗣️ Terbilang    : ${terbilangID(rn)}`,
                        ];
                        if (Number.isInteger(rn) && Math.abs(rn) < 1e15) {
                            lines.push(`💳 Format Uang  : Rp ${formatIDR(rn)}`);
                            lines.push(`🔤 Heksadesimal : ${(rn < 0 ? '-' : '') + Math.abs(rn).toString(16).toUpperCase()}`);
                            lines.push(`⚙️ Biner        : ${(rn < 0 ? '-' : '') + Math.abs(rn).toString(2)}`);
                            lines.push(`🔁 Jenis        : ${rn % 2 === 0 ? 'Genap' : 'Ganjil'}${isPrimeN(rn) ? ' • Bilangan Prima' : ''}${rn > 0 ? ' • Positif' : ' • Negatif'}`);
                        }
                        if (rn > 0) {
                            lines.push(`√ Akar Kuadrat : ${fmtNum(Math.sqrt(rn), 6)}`);
                            lines.push(`x² Kuadrat     : ${fmtNum(rn * rn)}`);
                        }
                        lines.push(`💯 Bentuk Persen : ${fmtNum(rn * 100, 4)}%`);
                        submessageText =
                            `🧮 *AIRICH CALCULATOR HYPEROS — HASIL DETAIL*\n` +
                            `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                            lines.join('\n') + '\n' +
                            `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                            `✨ _Detail lengkap juga tampil di interface interaktif di bawah!_`;
                    } else {
                        submessageText =
                            `🧮 *AIRICH CALCULATOR HYPEROS — HASIL*\n` +
                            `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                            `📥 Soal / Input : \`${rawInput}\`\n` +
                            `📤 Hasil Angka  : *${mathResult}*\n` +
                            `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                            `✨ _Buka antarmuka interaktif di bawah untuk fitur lengkap!_`;
                    }
                }
            }
        }

        if (!submessageText) {
            submessageText =
                `🧮 *APP KALKULATOR HYPEROS — By:mzkyzak*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `🔥 *Fitur Lengkap yang Tersedia:*\n` +
                `• 📐 *Scientific Calculator* (Trigonometri, Logaritma, Akar, Pangkat, Deg/Rad)\n` +
                `• 💼 *Kalkulator Finansial* (Diskon, Bunga Majemuk, Cicilan, PPN 12%, Zakat)\n` +
                `• 🔄 *Konversi Satuan* (Panjang, Massa, Suhu C/F/K/R, Data Digital)\n` +
                `• ⚖️ *Kalkulator BMI* (Skor Berat Ideal & Rekomendasi Kesehatan)\n` +
                `• 📜 *Riwayat Interaktif* (Tersimpan otomatis)\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `💡 *Cara Cepat Via Text:*\n` +
                `› \`${prefix}kalkulator 1 + 1\`\n` +
                `› \`${prefix}kalkulator 25 * 40 + 15%\`\n` +
                `› \`${prefix}kalkulator diskon 250000 20\`\n` +
                `› \`${prefix}kalkulator compound 10000000 12 5\`\n` +
                `› \`${prefix}kalkulator ppn 500000\`\n` +
                `› \`${prefix}kalkulator zakat 150000000\`\n` +
                `› \`${prefix}kalkulator test\` → 🧪 tes renderer AIRich\n\n` +
                `🌐 *Buka di Browser:* ${process.env.GAME_BASE_URL || 'http://localhost:3000'}/calc\n\n` +
                `👇 *Sentuh dan gunakan kalkulator HyperOS interaktif di bawah:*`;
        }

        // Bangun HTML Interaktif
        const htmlPayload = generateCalculatorHTML(evaluatedVal, evaluatedExpr);

        // Kirim pesan AIRich dengan builder resmi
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

            await m.react("✅");
        } catch (airichError) {
            console.warn("[AIRICH CALC ERROR, FALLBACK TO DIRECT TEXT]", airichError?.message);
            await m.reply(submessageText);
            await m.react("✅");
        }
    } catch (error) {
        console.error("[AIRICH CALC HANDLER ERROR]", error);
        await m.react("❌");
        await m.reply(`❌ *Gagal memuat AIRich Kalkulator!*\n\n> Error: ${error.message}`);
    }
}

export { pluginConfig as config, handler, generateCalculatorHTML, evaluateMathExpression };
export default { config: pluginConfig, handler, generateCalculatorHTML, evaluateMathExpression };
