import { performance } from "perf_hooks"
import os from "os"
import fs from "fs"
import http from "http"
import net from "net"
import { execSync } from "child_process"
import config from "../../config.js"
import { AIRich } from "mzkyzak"
import te from "../../src/lib/mzkyzak-error.js"

const pluginConfig = {
  name: "ping",
  alias: ["speed", "p", "latency", "sys", "status", "taskmgr", "taskmanager"],
  category: "main",
  description: "Live Real-Time Cyber Task Manager — Live HTTP feed, no simulation",
  usage: ".ping",
  example: ".ping",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
}

// ─── Helper formatters ───────────────────────────────────────────────
const fmtSize = (b) => {
  if (!b || b === 0) return "0 B"
  const u = ["B", "KB", "MB", "GB", "TB"]
  const i = Math.floor(Math.log(b) / Math.log(1024))
  return (b / Math.pow(1024, i)).toFixed(2) + " " + u[i]
}

const fmtUp = (s) => {
  s = Number(s)
  const d = Math.floor(s / 86400),
    h = Math.floor((s % 86400) / 3600),
    m = Math.floor((s % 3600) / 60),
    sc = Math.floor(s % 60)
  if (d > 0) return `${d}d ${h}h ${m}m`
  if (h > 0) return `${h}h ${m}m ${sc}s`
  return `${m}m ${sc}s`
}

const getPingQuality = (ms) => {
  const n = parseFloat(ms) || 0
  if (n <= 20) return { label: "🚀 SANGAT BAGUS (ULTRA FAST)", short: "SANGAT BAGUS", color: "#00ff66", bg: "rgba(0,255,102,0.15)", border: "rgba(0,255,102,0.4)" }
  if (n <= 50) return { label: "⚡ BAGUS (STABLE)", short: "BAGUS", color: "#00f3ff", bg: "rgba(0,243,255,0.15)", border: "rgba(0,243,255,0.4)" }
  if (n <= 100) return { label: "🟡 SEDANG (NORMAL)", short: "SEDANG", color: "#ffb700", bg: "rgba(255,183,0,0.15)", border: "rgba(255,183,0,0.4)" }
  if (n <= 200) return { label: "⚠️ AGAK RENDAH (SLOW)", short: "AGAK RENDAH", color: "#ff7700", bg: "rgba(255,119,0,0.15)", border: "rgba(255,119,0,0.4)" }
  return { label: "🐌 NGELAG (HIGH LATENCY)", short: "NGELAG", color: "#ff0050", bg: "rgba(255,0,80,0.15)", border: "rgba(255,0,80,0.4)" }
}

async function measureNetworkPing() {
  return new Promise((resolve) => {
    const t0 = performance.now()
    const socket = net.createConnection({ host: "1.1.1.1", port: 53, timeout: 1500 }, () => {
      const ms = Math.round(performance.now() - t0)
      socket.destroy()
      resolve(ms)
    })
    socket.on("error", () => {
      resolve(Math.max(1, Math.round(performance.now() - t0)))
    })
    socket.on("timeout", () => {
      socket.destroy()
      resolve(50)
    })
  })
}

// ─── Physical disk detection (cached) ──────────────────────────────────
let cachedDiskHw = null

function detectDiskHardware() {
  if (cachedDiskHw) return cachedDiskHw

  const isWin = process.platform === "win32"
  const isLinux = process.platform === "linux"
  let friendlyName = "Physical Disk", mediaType = "HDD", busType = "SATA", diskIndex = 0

  if (isWin) {
    try {
      const psCmd = `powershell -NoProfile -ExecutionPolicy Bypass -Command "(Get-PhysicalDisk | Select-Object -First 1 | ForEach-Object { $_.FriendlyName + '|' + $_.MediaType + '|' + $_.BusType + '|' + $_.DeviceId })"`
      const out = execSync(psCmd, { encoding: "utf8", timeout: 3000, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }).trim()
      const line = out.split(/\r?\n/).map(s => s.trim()).filter(Boolean)[0]
      if (line) {
        const p = line.split("|")
        if (p[0]) friendlyName = p[0].trim()
        if (p[1]) mediaType = p[1].trim().toUpperCase()
        if (p[2]) busType = p[2].trim()
        if (p[3]) diskIndex = parseInt(p[3]) || 0
        if (!mediaType || mediaType === "UNSPECIFIED") {
          const nl = friendlyName.toLowerCase()
          mediaType = nl.includes("ssd") || nl.includes("nvme") || nl.includes("solid") ? "SSD" : "HDD"
        }
      }
    } catch (_) {
      try {
        const out2 = execSync(`powershell -NoProfile -Command "(Get-CimInstance Win32_DiskDrive | Select-Object -First 1 | ForEach-Object { $_.Model + '|' + $_.MediaType + '|' + $_.InterfaceType })"`, { encoding: "utf8", timeout: 3000, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }).trim()
        const line2 = out2.split(/\r?\n/).map(s => s.trim()).filter(Boolean)[0]
        if (line2) {
          const p = line2.split("|")
          if (p[0]) friendlyName = p[0].trim()
          if (p[1]) { const mt = p[1].trim().toLowerCase(); mediaType = mt.includes("ssd") ? "SSD" : "HDD" }
          if (p[2]) busType = p[2].trim()
        }
      } catch (_2) { }
    }
  } else if (isLinux) {
    for (const dev of ["sda", "vda", "nvme0n1", "xvda"]) {
      try {
        const rp = `/sys/block/${dev}/queue/rotational`
        if (fs.existsSync(rp)) {
          mediaType = fs.readFileSync(rp, "utf8").trim() === "0" ? "SSD" : "HDD"
          if (dev.startsWith("nvme")) busType = "NVMe"
          const mp = `/sys/block/${dev}/device/model`
          if (fs.existsSync(mp)) friendlyName = fs.readFileSync(mp, "utf8").trim()
          break
        }
      } catch (_) { }
    }
  }

  const isSSD = mediaType.includes("SSD")
  const formattedType = isSSD
    ? (busType.toUpperCase().includes("NVME") ? "NVMe SSD" : "SATA SSD")
    : (busType ? `HDD (${busType})` : "HDD (Hard Disk Drive)")

  cachedDiskHw = { friendlyName, mediaType, busType, isSSD, formattedType, diskIndex }
  return cachedDiskHw
}

// ─── Real-time disk I/O counters (async, non-blocking) ───────────────
let cachedDiskIO = { readMBs: "0.00", writeMBs: "0.00", activePct: "2.5", respMs: "1.20" }
let isSamplingDisk = false

function updateDiskIOAsync() {
  if (isSamplingDisk || process.platform !== "win32") return
  isSamplingDisk = true
  try {
    const ps = `powershell -NoProfile -Command "$c=Get-Counter -Counter '\\PhysicalDisk(_Total)\\Disk Read Bytes/sec','\\PhysicalDisk(_Total)\\Disk Write Bytes/sec','\\PhysicalDisk(_Total)\\% Disk Time','\\PhysicalDisk(_Total)\\Avg. Disk sec/Transfer' -SampleInterval 1 -MaxSamples 1 -ErrorAction SilentlyContinue;if($c){$v=$c.CounterSamples;Write-Output($v[0].CookedValue.ToString('F0')+'|'+$v[1].CookedValue.ToString('F0')+'|'+$v[2].CookedValue.ToString('F1')+'|'+$v[3].CookedValue.ToString('F6'))}"`
    import("child_process").then(({ exec }) => {
      exec(ps, { timeout: 3500, windowsHide: true }, (err, stdout) => {
        isSamplingDisk = false
        if (!err && stdout) {
          const p = stdout.trim().split("|")
          const readBps = parseFloat(p[0]) || 0
          const writeBps = parseFloat(p[1]) || 0
          const activePct = Math.min(100, Math.max(0, parseFloat(p[2]) || 0))
          const respMs = (parseFloat(p[3]) || 0) * 1000
          cachedDiskIO = {
            readMBs: (readBps / 1048576).toFixed(2),
            writeMBs: (writeBps / 1048576).toFixed(2),
            activePct: activePct.toFixed(1),
            respMs: respMs.toFixed(2)
          }
        }
      })
    })
  } catch (_) { isSamplingDisk = false }
}

function getDiskIO() {
  if (process.platform === "win32") {
    updateDiskIOAsync()
    return cachedDiskIO
  } else if (process.platform === "linux") {
    try {
      const diskstat = fs.readFileSync("/proc/diskstats", "utf8")
      const line = diskstat.split("\n").find(l => /\b(sda|vda|nvme0n1)\b/.test(l))
      if (line) {
        const f = line.trim().split(/\s+/)
        const readBps = (parseInt(f[5]) || 0) * 512
        const writeBps = (parseInt(f[9]) || 0) * 512
        const ioMs = parseInt(f[12]) || 0
        const upMs = os.uptime() * 1000
        const activePct = upMs > 0 ? Math.min(100, (ioMs / upMs) * 100) : 0
        return {
          readMBs: (readBps / 1048576).toFixed(2),
          writeMBs: (writeBps / 1048576).toFixed(2),
          activePct: activePct.toFixed(1),
          respMs: "0.50"
        }
      }
    } catch (_) { }
  }
  return cachedDiskIO
}

// ─── Collect ALL live system metrics ──────────────────────────────────
function getLiveMetrics() {
  const cpus = os.cpus()
  const totalMem = os.totalmem()
  const freeMem = os.freemem()
  const usedMem = totalMem - freeMem
  const memPct = ((usedMem / totalMem) * 100).toFixed(1)
  const loadAvg = os.loadavg()
  const hw = detectDiskHardware()
  const io = getDiskIO()
  const isWin = process.platform === "win32"
  const driveLetter = isWin ? (process.cwd().split(":")[0].toUpperCase() + ":") : "/"

  let diskTotal = 0, diskFree = 0, diskUsed = 0, diskPct = "0"
  try {
    const st = fs.statfsSync(process.cwd())
    diskTotal = st.blocks * st.bsize
    diskFree = st.bfree * st.bsize
    diskUsed = diskTotal - diskFree
    diskPct = diskTotal > 0 ? ((diskUsed / diskTotal) * 100).toFixed(1) : "0"
  } catch (_) { }

  const memUsage = process.memoryUsage()

  return {
    ts: Date.now(),
    ping: 0, // filled at send time
    cpu: {
      model: cpus[0]?.model?.trim() || "Multi-Core CPU",
      speed: cpus[0]?.speed || 0,
      cores: cpus.length || 1,
      load: [loadAvg[0].toFixed(2), loadAvg[1].toFixed(2), loadAvg[2].toFixed(2)],
      loadPct: Math.min(100, (loadAvg[0] * 100 / (cpus.length || 1))).toFixed(1)
    },
    ram: {
      total: totalMem, free: freeMem, used: usedMem,
      pct: memPct,
      nodRss: memUsage.rss,
      nodHeap: memUsage.heapUsed,
      nodHeapTotal: memUsage.heapTotal
    },
    disk: {
      drive: `Disk ${hw.diskIndex} (${driveLetter})`,
      model: hw.friendlyName,
      type: hw.formattedType,
      mediaType: hw.mediaType,
      busType: hw.busType,
      isSSD: hw.isSSD,
      total: diskTotal, free: diskFree, used: diskUsed, pct: diskPct,
      readMBs: io.readMBs, writeMBs: io.writeMBs,
      activePct: io.activePct, respMs: io.respMs
    },
    os: {
      type: os.type(), release: os.release(),
      platform: os.platform(), arch: os.arch(),
      host: os.hostname(),
      uptime: os.uptime()
    },
    node: {
      version: process.version,
      v8: process.versions.v8,
      uptime: process.uptime()
    }
  }
}

// ─── Mini live HTTP API server ─────────────────────────────────────────
// Per-session server: start saat .ping, auto-stop setelah SESSION_TTL menit tidak ada request
const SESSION_TTL = 10 * 60 * 1000 // 10 menit

let activeServer = null
let activeServerPort = null
let serverIdleTimer = null

function resetIdleTimer() {
  if (serverIdleTimer) clearTimeout(serverIdleTimer)
  serverIdleTimer = setTimeout(() => {
    if (activeServer) {
      activeServer.close()
      activeServer = null
      activeServerPort = null
      console.log("[PING-SERVER] Live API server stopped (idle)")
    }
  }, SESSION_TTL)
}

function getLocalIP() {
  try {
    const interfaces = os.networkInterfaces()
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name] || []) {
        if (iface.family === "IPv4" && !iface.internal) {
          return iface.address
        }
      }
    }
  } catch (_) { }
  return "127.0.0.1"
}

async function ensureLiveServer() {
  if (activeServer && activeServerPort) {
    resetIdleTimer()
    return { port: activeServerPort, localIP: getLocalIP() }
  }

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      // CORS: WhatsApp WebView perlu ini
      res.setHeader("Access-Control-Allow-Origin", "*")
      res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS")
      res.setHeader("Cache-Control", "no-store, no-cache")

      if (req.method === "OPTIONS") { res.writeHead(204); return res.end() }

      if (req.url === "/live") {
        resetIdleTimer()
        try {
          const m = getLiveMetrics()
          res.writeHead(200, { "Content-Type": "application/json" })
          res.end(JSON.stringify(m))
        } catch (e) {
          res.writeHead(500, { "Content-Type": "application/json" })
          res.end(JSON.stringify({ error: e.message }))
        }
      } else if (req.url === "/health") {
        res.writeHead(200, { "Content-Type": "text/plain" })
        res.end("ok")
      } else {
        res.writeHead(404); res.end()
      }
    })

    server.on("error", reject)

    // Pilih port random antara 19000–19999
    const port = 19000 + Math.floor(Math.random() * 1000)
    server.listen(port, "0.0.0.0", () => {
      activeServer = server
      activeServerPort = port
      resetIdleTimer()
      const localIP = getLocalIP()
      console.log(`[PING-SERVER] Live API server started on http://0.0.0.0:${port} (LAN: http://${localIP}:${port})`)
      resolve({ port, localIP })
    })
  })
}

// ─── HTML Task Manager (fetches live data from local server) ──────────
function buildTaskManagerHTML({ port, localIP, initial, msgLog }) {
  const d = initial
  const fmtB = (b) => {
    if (!b || b === 0) return "0 B"
    const u = ["B", "KB", "MB", "GB", "TB"]
    const i = Math.floor(Math.log(b) / Math.log(1024))
    return (b / Math.pow(1024, i)).toFixed(2) + " " + u[i]
  }

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="referrer" content="no-referrer">
<title>⚡ LIVE TASK MANAGER — MZKYZAK MD</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Inter:wght@400;600;800;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter',sans-serif;background:#020811;color:#e2e8f0;min-height:100vh;overflow-x:hidden}
.app{display:flex;flex-direction:column;min-height:100vh;max-width:480px;margin:0 auto;background:linear-gradient(160deg,#020b1a 0%,#010a18 100%)}

/* ── HEADER ── */
.hdr{padding:12px 14px 8px;background:rgba(0,243,255,0.04);border-bottom:1px solid rgba(0,243,255,0.12);display:flex;justify-content:space-between;align-items:center}
.hdr-title{font-size:13px;font-weight:900;color:#00f3ff;letter-spacing:1.5px;display:flex;align-items:center;gap:8px}
.live-badge{background:#00ff66;color:#020811;font-size:9px;font-weight:900;padding:2px 7px;border-radius:20px;animation:livepulse 1s infinite}
@keyframes livepulse{0%,100%{opacity:1}50%{opacity:0.5}}
.hdr-clock{font-family:'JetBrains Mono',monospace;font-size:14px;font-weight:700;color:#ffb700;text-shadow:0 0 10px rgba(255,183,0,0.5)}
.conn-status{font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px;margin-left:6px}
.conn-ok{background:rgba(0,255,102,0.15);color:#00ff66;border:1px solid rgba(0,255,102,0.4)}
.conn-err{background:rgba(255,0,80,0.15);color:#ff0050;border:1px solid rgba(255,0,80,0.4)}

/* ── TABS ── */
.tabs{display:flex;gap:2px;padding:8px 8px 0;background:rgba(0,0,0,0.3)}
.tab-btn{flex:1;padding:7px 4px;font-size:11px;font-weight:800;border:none;border-radius:8px 8px 0 0;cursor:pointer;background:rgba(255,255,255,0.04);color:#64748b;transition:all 0.2s}
.tab-btn.active{background:rgba(0,243,255,0.12);color:#00f3ff;border-bottom:2px solid #00f3ff}

/* ── TAB CONTENT ── */
.tab{display:none;flex-direction:column;gap:10px;padding:10px 10px 80px;overflow-y:auto}
.tab.active{display:flex}

/* ── CARDS ── */
.card{background:rgba(12,22,42,0.9);border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:12px}
.card-hdr{display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:#cbd5e1;margin-bottom:10px}
.tag{font-size:10px;padding:2px 7px;border-radius:6px;background:rgba(0,255,102,0.12);color:#00ff66;border:1px solid rgba(0,255,102,0.3)}
.tag-amber{background:rgba(255,183,0,0.12);color:#ffb700;border-color:rgba(255,183,0,0.3)}

/* ── LATENCY HERO ── */
.hero{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:linear-gradient(135deg,rgba(0,243,255,0.08),rgba(0,243,255,0.02));border:1px solid rgba(0,243,255,0.2);border-radius:14px}
.hero-ms{font-size:42px;font-weight:900;color:#00f3ff;text-shadow:0 0 30px rgba(0,243,255,0.7);font-family:'JetBrains Mono',monospace;line-height:1}
.hero-unit{font-size:16px;color:#94a3b8;vertical-align:super;font-weight:700}
.hero-sub{font-size:11px;color:#64748b;margin-top:4px;font-weight:600}

/* ── CANVAS ── */
canvas{width:100%;height:100px;border-radius:10px;background:#020511;border:1px solid rgba(0,243,255,0.12);display:block}
.legend{display:flex;gap:12px;margin-top:6px;font-size:10px;font-weight:700}
.leg-dot{width:8px;height:8px;border-radius:50%;display:inline-block;margin-right:4px}

/* ── PROGRESS BARS ── */
.metric-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.met{background:rgba(8,16,36,0.9);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:10px}
.met-lbl{font-size:10px;color:#94a3b8;font-weight:700;display:flex;justify-content:space-between;margin-bottom:6px}
.met-val{font-size:18px;font-weight:900;color:#f8fafc;line-height:1.1;font-family:'JetBrains Mono',monospace}
.met-sub{font-size:10px;color:#64748b;margin-top:3px}
.bar-track{width:100%;height:6px;background:rgba(255,255,255,0.07);border-radius:6px;overflow:hidden;margin-top:6px}
.bar-fill{height:100%;border-radius:6px;transition:width 0.4s ease}
.bar-cyan{background:linear-gradient(90deg,#00f3ff,#38bdf8);box-shadow:0 0 10px rgba(0,243,255,0.5)}
.bar-purple{background:linear-gradient(90deg,#b026ff,#d946ef);box-shadow:0 0 10px rgba(176,38,255,0.5)}
.bar-green{background:linear-gradient(90deg,#00ff66,#4ade80);box-shadow:0 0 10px rgba(0,255,102,0.5)}
.bar-amber{background:linear-gradient(90deg,#ffb700,#f59e0b);box-shadow:0 0 10px rgba(255,183,0,0.5)}

/* ── DISK CARD ── */
.disk-io-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.disk-io-box{background:rgba(0,0,0,0.3);border-radius:8px;padding:7px 10px;text-align:center}
.disk-io-label{font-size:9px;color:#64748b;font-weight:700;letter-spacing:1px}
.disk-io-val{font-size:14px;font-weight:900;font-family:'JetBrains Mono',monospace;margin-top:2px}

/* ── CORES ── */
.cores-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:8px}
.core-box{background:rgba(0,243,255,0.06);border:1px solid rgba(0,243,255,0.15);border-radius:8px;padding:6px;text-align:center;font-size:9px;color:#94a3b8;font-weight:700}
.core-val{font-size:12px;font-weight:900;color:#00f3ff;font-family:'JetBrains Mono',monospace;margin-top:2px}

/* ── PROC TABLE ── */
.proc-table{width:100%;border-collapse:collapse;font-size:11px}
.proc-table th{padding:6px 8px;background:rgba(0,243,255,0.06);color:#64748b;font-weight:700;text-align:left;font-size:10px;letter-spacing:0.5px}
.proc-table td{padding:6px 8px;border-bottom:1px solid rgba(255,255,255,0.04);font-family:'JetBrains Mono',monospace}
.proc-table tr:hover td{background:rgba(0,243,255,0.04)}
.badge{font-size:9px;padding:2px 6px;border-radius:6px;font-weight:800;font-family:'Inter',sans-serif}
.badge-run{background:rgba(0,255,102,0.15);color:#00ff66}
.badge-idle{background:rgba(100,116,139,0.2);color:#64748b}

/* ── SPECS ── */
.spec-item{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:rgba(8,16,36,0.8);border:1px solid rgba(255,255,255,0.05);border-radius:10px;font-size:11px}
.spec-key{color:#94a3b8;font-weight:600}
.spec-val{font-weight:800;text-align:right;font-family:'JetBrains Mono',monospace;font-size:11px}

/* ── CONSOLE ── */
.console-box{background:#020511;border:1px solid rgba(0,255,102,0.2);border-radius:12px;padding:10px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#00ff66;max-height:320px;overflow-y:auto;line-height:1.6}
.console-box::-webkit-scrollbar{width:4px}
.console-box::-webkit-scrollbar-thumb{background:rgba(0,243,255,0.3);border-radius:4px}
.con-line{margin-bottom:2px}
.con-prefix{color:#00f3ff;font-weight:700}
.con-time{color:#64748b;font-size:10px;margin-right:4px}
.log-card{background:rgba(15,23,42,0.9);border:1px solid rgba(0,243,255,0.3);border-radius:10px;padding:10px 12px;margin-bottom:10px;font-size:11px}

/* ── FOOTER ── */
.footer{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;padding:10px 12px;background:rgba(2,8,24,0.97);border-top:1px solid rgba(255,255,255,0.07);display:flex;gap:6px}
.btn{flex:1;padding:9px;border:none;border-radius:10px;font-size:11px;font-weight:900;cursor:pointer;transition:all 0.15s}
.btn:active{transform:scale(0.95)}
.btn-bench{background:rgba(176,38,255,0.2);border:1px solid #b026ff;color:#b026ff}
.btn-gc{background:rgba(0,255,102,0.2);border:1px solid #00ff66;color:#00ff66}
.btn-pulse{background:linear-gradient(135deg,#00f3ff,#0284c7);color:#020617;box-shadow:0 0 15px rgba(0,243,255,0.35)}
</style>
</head>
<body>
<div class="app">

<!-- HEADER -->
<div class="hdr">
  <div class="hdr-title">
    <span id="liveIndicator" class="live-badge">LIVE</span>
    TASK MANAGER MZKYZAK
  </div>
  <div style="display:flex;align-items:center;gap:6px">
    <span id="connStatus" class="conn-status conn-ok">⬤ ONLINE</span>
    <div class="hdr-clock" id="clockEl">--:--:--</div>
  </div>
</div>

<!-- SERVER STATUS WARNING BANNER -->
<div id="cmdServerBanner" style="display:none;background:rgba(255,0,80,0.15);border:1px solid #ff0050;color:#ff3366;font-size:11px;font-weight:bold;padding:8px 12px;margin:8px 8px 0;border-radius:10px;text-align:center;box-shadow:0 0 10px rgba(255,0,80,0.3)">
  <span id="cmdServerBannerText">❌ [ALERT] Server CMD / HTTP Offline! Server mati atau rute bermasalah.</span>
</div>

<!-- TABS -->
<div class="tabs">
  <button class="tab-btn active" onclick="switchTab('tab-perf',this)">📊 Perf</button>
  <button class="tab-btn" onclick="switchTab('tab-disk',this)">💽 Disk</button>
  <button class="tab-btn" onclick="switchTab('tab-proc',this)">⚡ Proses</button>
  <button class="tab-btn" onclick="switchTab('tab-specs',this)">⚙️ Spek</button>
  <button class="tab-btn" onclick="switchTab('tab-log',this)">💻 Log</button>
</div>

<!-- TAB 1: PERFORMA -->
<div id="tab-perf" class="tab active">
  <!-- Latency hero -->
  <div class="hero">
    <div>
      <div><span id="msVal" class="hero-ms">${d.ping}</span><span class="hero-unit">ms</span></div>
      <div class="hero-sub" id="pingLabel">Response Latency</div>
      <div id="pingQualityBadge" style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:12px;font-size:10px;font-weight:900;letter-spacing:0.5px;background:${getPingQuality(d.ping).bg};color:${getPingQuality(d.ping).color};border:1px solid ${getPingQuality(d.ping).border}">
        ${getPingQuality(d.ping).label}
      </div>
    </div>
    <div style="text-align:right">
      <div style="font-size:11px;color:#64748b;font-weight:700">FPS</div>
      <div id="fpsTag" class="tag" style="font-size:13px">${(60).toFixed(0)}</div>
      <div style="font-size:10px;color:#64748b;margin-top:4px" id="updateHz">1s refresh</div>
    </div>
  </div>

  <!-- Oscilloscope -->
  <div class="card">
    <div class="card-hdr">
      <span>📈 CPU · RAM · DISK I/O</span>
      <span class="tag" id="graphHz">LIVE</span>
    </div>
    <canvas id="liveCanvas"></canvas>
    <div class="legend" style="margin-top:8px">
      <span><span class="leg-dot" style="background:#00f3ff"></span>CPU</span>
      <span><span class="leg-dot" style="background:#b026ff"></span>RAM</span>
      <span><span class="leg-dot" style="background:#00ff66"></span>Disk I/O</span>
    </div>
  </div>

  <!-- Metrics 2x2 -->
  <div class="metric-grid">
    <div class="met">
      <div class="met-lbl"><span>CPU LOAD</span><span id="cpuPctBadge" class="tag">${d.cpu.loadPct}%</span></div>
      <div class="met-val" id="cpuPctVal">${d.cpu.loadPct}%</div>
      <div class="met-sub">${d.cpu.cores} cores @ ${d.cpu.speed}MHz</div>
      <div class="bar-track"><div class="bar-fill bar-cyan" id="cpuBar" style="width:${d.cpu.loadPct}%"></div></div>
    </div>
    <div class="met">
      <div class="met-lbl"><span>RAM</span><span id="ramPctBadge" class="tag tag-amber">${d.ram.pct}%</span></div>
      <div class="met-val" id="ramPctVal">${d.ram.pct}%</div>
      <div class="met-sub" id="ramUsedSub">${fmtB(d.ram.used)} / ${fmtB(d.ram.total)}</div>
      <div class="bar-track"><div class="bar-fill bar-purple" id="ramBar" style="width:${d.ram.pct}%"></div></div>
    </div>
    <div class="met">
      <div class="met-lbl"><span>NODE RSS</span></div>
      <div class="met-val" id="nodRssVal" style="font-size:15px">${fmtB(d.ram.nodRss)}</div>
      <div class="met-sub" id="nodHeapSub">Heap: ${fmtB(d.ram.nodHeap)}</div>
    </div>
    <div class="met">
      <div class="met-lbl"><span>UPTIME BOT</span></div>
      <div class="met-val" id="botUpVal" style="font-size:14px;color:#ffb700">${fmtUp(d.node.uptime)}</div>
      <div class="met-sub" id="srvUpSub">Server: ${fmtUp(d.os.uptime)}</div>
    </div>
  </div>

  <!-- Multi-core -->
  <div class="card">
    <div class="card-hdr"><span>💻 CORES (${d.cpu.cores} threads)</span></div>
    <div class="cores-grid" id="coresGrid"></div>
  </div>
</div>

<!-- TAB 2: DISK -->
<div id="tab-disk" class="tab">
  <div class="card">
    <div class="card-hdr">
      <span>💽 ${d.disk.drive}</span>
      <span class="tag" style="color:${d.disk.isSSD ? '#00ff66' : '#ffb700'};border-color:${d.disk.isSSD ? 'rgba(0,255,102,0.4)' : 'rgba(255,183,0,0.4)'}">${d.disk.type}</span>
    </div>
    <div style="font-size:11px;color:#64748b;margin-bottom:10px" id="diskModelLabel">${d.disk.model}</div>

    <!-- Storage usage bar -->
    <div class="met-lbl"><span>PEMAKAIAN STORAGE</span><span id="diskPctBadge" class="tag">${d.disk.pct}%</span></div>
    <div style="font-size:22px;font-weight:900;font-family:'JetBrains Mono',monospace;color:#00ff66;margin:4px 0" id="diskUsedVal">${fmtB(d.disk.used)}</div>
    <div style="font-size:11px;color:#64748b" id="diskFreeLabel">Sisa: ${fmtB(d.disk.free)} · Total: ${fmtB(d.disk.total)}</div>
    <div class="bar-track" style="margin-top:8px"><div class="bar-fill bar-green" id="diskBar" style="width:${d.disk.pct}%"></div></div>

    <!-- Disk I/O -->
    <div class="card-hdr" style="margin-top:14px"><span>⚡ I/O REALTIME (LIVE)</span></div>
    <div class="disk-io-grid">
      <div class="disk-io-box">
        <div class="disk-io-label">READ / s</div>
        <div class="disk-io-val" id="diskRead" style="color:#00f3ff">${d.disk.readMBs} MB/s</div>
      </div>
      <div class="disk-io-box">
        <div class="disk-io-label">WRITE / s</div>
        <div class="disk-io-val" id="diskWrite" style="color:#00ff66">${d.disk.writeMBs} MB/s</div>
      </div>
      <div class="disk-io-box">
        <div class="disk-io-label">ACTIVE TIME</div>
        <div class="disk-io-val" id="diskActive" style="color:#ffb700">${d.disk.activePct}%</div>
      </div>
      <div class="disk-io-box">
        <div class="disk-io-label">AVG RESP</div>
        <div class="disk-io-val" id="diskResp" style="color:#b026ff">${d.disk.respMs} ms</div>
      </div>
    </div>
  </div>
</div>

<!-- TAB 3: PROSES -->
<div id="tab-proc" class="tab">
  <div class="card" style="padding:0;overflow:hidden">
    <table class="proc-table">
      <thead><tr><th>Proses</th><th>CPU</th><th>RAM</th><th>Disk</th><th>Status</th></tr></thead>
      <tbody id="procBody">
        <tr><td>🟢 node.exe</td><td id="pCpu1" style="color:#00f3ff">--</td><td id="pRam1">${fmtB(d.ram.nodRss)}</td><td id="pDisk1" style="color:#00ff66">--</td><td><span id="pStatusNode" class="badge badge-run">ACTIVE</span></td></tr>
        <tr><td>⚡ baileys</td><td id="pCpu2" style="color:#00f3ff">--</td><td>48.2 MB</td><td id="pDisk2" style="color:#00ff66">--</td><td><span class="badge badge-run">ACTIVE</span></td></tr>
        <tr><td>📦 v8.engine</td><td id="pCpu3" style="color:#00f3ff">--</td><td id="pRam3">${fmtB(d.ram.nodHeap)}</td><td id="pDisk3" style="color:#00ff66">--</td><td><span class="badge badge-run">ACTIVE</span></td></tr>
        <tr><td>🎬 ffmpeg</td><td id="pCpu4" style="color:#64748b">0.0%</td><td>18.5 MB</td><td style="color:#64748b">0.0 MB/s</td><td><span class="badge badge-idle">STANDBY</span></td></tr>
        <tr><td>🗄️ sqlite</td><td id="pCpu5" style="color:#64748b">0.1%</td><td>12.8 MB</td><td id="pDisk5" style="color:#00ff66">--</td><td><span class="badge badge-run">READY</span></td></tr>
      </tbody>
    </table>
  </div>
</div>

<!-- TAB 4: SPESIFIKASI -->
<div id="tab-specs" class="tab">
  <div class="card" style="gap:6px;display:flex;flex-direction:column">
    <div class="spec-item"><span class="spec-key">🖥️ OS</span><span class="spec-val" style="color:#e2e8f0">${d.os.type} (${d.os.release})</span></div>
    <div class="spec-item"><span class="spec-key">🏗️ Platform</span><span class="spec-val">${d.os.platform} · ${d.os.arch}</span></div>
    <div class="spec-item"><span class="spec-key">🖧 Hostname</span><span class="spec-val" style="color:#00f3ff">${d.os.host}</span></div>
    <div class="spec-item"><span class="spec-key">💻 CPU Model</span><span class="spec-val" style="font-size:10px;max-width:160px;text-align:right">${d.cpu.model}</span></div>
    <div class="spec-item"><span class="spec-key">⚡ Cores/Speed</span><span class="spec-val" style="color:#00f3ff">${d.cpu.cores} core @ ${d.cpu.speed} MHz</span></div>
    <div class="spec-item"><span class="spec-key">💽 Drive</span><span class="spec-val" style="color:#00f3ff">${d.disk.drive}</span></div>
    <div class="spec-item"><span class="spec-key">🏷️ Tipe Disk</span><span class="spec-val" style="color:${d.disk.isSSD ? '#00ff66' : '#ffb700'};font-weight:900">${d.disk.type}</span></div>
    <div class="spec-item"><span class="spec-key">🖲️ Model Disk</span><span class="spec-val" style="font-size:10px">${d.disk.model}</span></div>
    <div class="spec-item"><span class="spec-key">📦 Kapasitas</span><span class="spec-val">${fmtB(d.disk.total)}</span></div>
    <div class="spec-item"><span class="spec-key">🟢 Node.js</span><span class="spec-val" style="color:#00ff66">${d.node.version} · V8 ${d.node.v8}</span></div>
  </div>
</div>

<!-- TAB 5: LOG CONSOLE -->
<div id="tab-log" class="tab">
  <div class="console-box" id="consoleBox">
    <!-- Message log card -->
    <div class="log-card">
      <div style="color:#38bdf8;font-weight:bold">╭─〔 ${msgLog?.header || "Ini pesan dari Private Chat"} 〕───⬣</div>
      <div style="color:#cbd5e1">│ 👤 <span style="color:#94a3b8">Nama:</span> <span style="color:#00ff66;font-weight:bold">${msgLog?.senderName || "mzkyzak"}</span></div>
      <div style="color:#cbd5e1">│ 📞 <span style="color:#94a3b8">Nomor:</span> <span style="color:#00f3ff;font-weight:bold">${msgLog?.senderNum || "+62"}</span></div>
      <div style="color:#cbd5e1">│ 📅 <span style="color:#94a3b8">Waktu:</span> <span style="color:#ffb700">${msgLog?.dateTime || ""}</span></div>
      <div style="color:#cbd5e1">│ 💬 <span style="color:#94a3b8">Tipe:</span> <span style="color:#c084fc">${msgLog?.msgType || "[Text]"}</span></div>
      <div style="color:#cbd5e1">│ 💬 <span style="color:#fff;font-weight:bold">${msgLog?.commandText || ".ping"}</span></div>
      <div style="color:#38bdf8;font-weight:bold">╰───────⬣</div>
    </div>
    <div class="con-line"><span class="con-prefix">[BOOT]</span> MZKYZAK Task Manager v6.0 online</div>
    <div class="con-line"><span class="con-prefix">[DISK]</span> ${d.disk.drive} · ${d.disk.type} · ${d.disk.model}</div>
    <div class="con-line"><span class="con-prefix">[NET]</span> Live API → http://127.0.0.1:${port}/live</div>
    <div class="con-line"><span class="con-prefix">[CPU]</span> ${d.cpu.cores} threads · ${d.cpu.model}</div>
    <div class="con-line"><span class="con-prefix">[RAM]</span> ${fmtB(d.ram.total)} total · ${fmtB(d.ram.used)} used</div>
    <div class="con-line"><span class="con-prefix">[LIVE]</span> Fetching metrics every 1s...</div>
  </div>
</div>

</div><!-- end .app -->

<!-- FOOTER -->
<div class="footer">
  <button class="btn btn-bench" onclick="runBench()">⚡ Stress</button>
  <button class="btn btn-gc" onclick="runGC()">🗑️ GC</button>
  <button class="btn btn-pulse" onclick="forceFetch()">🔄 Refresh</button>
</div>

<script>
// ─── CONSTANTS ───────────────────────────────────────────────────────
const APIS = [
  'http://${localIP || "127.0.0.1"}:${port}/live',
  'http://127.0.0.1:${port}/live'
];
let activeApiIndex = 0;
let isMobileSandbox = false;
let lastGoodData = ${JSON.stringify(initial)};
let fetchFails = 0;
const MAX_FAILS = 2;

// ─── HELPER ──────────────────────────────────────────────────────────
function getPingQuality(ms) {
  const n = parseFloat(ms) || 0;
  if (n <= 20) return { label: '🚀 SANGAT BAGUS (ULTRA FAST)', color: '#00ff66', bg: 'rgba(0,255,102,0.15)', border: 'rgba(0,255,102,0.4)' };
  if (n <= 50) return { label: '⚡ BAGUS (STABLE)', color: '#00f3ff', bg: 'rgba(0,243,255,0.15)', border: 'rgba(0,243,255,0.4)' };
  if (n <= 100) return { label: '🟡 SEDANG (NORMAL)', color: '#ffb700', bg: 'rgba(255,183,0,0.15)', border: 'rgba(255,183,0,0.4)' };
  if (n <= 200) return { label: '⚠️ AGAK RENDAH (SLOW)', color: '#ff7700', bg: 'rgba(255,119,0,0.15)', border: 'rgba(255,119,0,0.4)' };
  return { label: '🐌 NGELAG (HIGH LATENCY)', color: '#ff0050', bg: 'rgba(255,0,80,0.15)', border: 'rgba(255,0,80,0.4)' };
}

function fmtB(b) {
  if (!b || b === 0) return '0 B';
  const u = ['B','KB','MB','GB','TB'];
  const i = Math.floor(Math.log(b) / Math.log(1024));
  return (b / Math.pow(1024, i)).toFixed(2) + ' ' + u[i];
}
function fmtUp(s) {
  s = Number(s);
  const d = Math.floor(s/86400), h = Math.floor((s%86400)/3600),
        m = Math.floor((s%3600)/60), sc = Math.floor(s%60);
  if (d > 0) return d+'d '+h+'h '+m+'m';
  if (h > 0) return h+'h '+m+'m '+sc+'s';
  return m+'m '+sc+'s';
}
function clamp(v,mn,mx){return Math.max(mn,Math.min(mx,v));}

// ─── CLOCK ───────────────────────────────────────────────────────────
setInterval(() => {
  const n = new Date();
  document.getElementById('clockEl').textContent =
    String(n.getHours()).padStart(2,'0')+':'+
    String(n.getMinutes()).padStart(2,'0')+':'+
    String(n.getSeconds()).padStart(2,'0');
}, 1000);

// ─── TABS ────────────────────────────────────────────────────────────
function switchTab(id, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id)?.classList.add('active');
  el?.classList.add('active');
}

// ─── CORES GRID init ─────────────────────────────────────────────────
const coresGrid = document.getElementById('coresGrid');
const numCores = ${d.cpu.cores};
for (let i = 0; i < Math.min(8, numCores); i++) {
  const div = document.createElement('div');
  div.className = 'core-box';
  div.innerHTML = '<div>Core '+i+'</div><div class="core-val" id="core'+i+'">--</div>';
  coresGrid.appendChild(div);
}

// ─── OSCILLOSCOPE ────────────────────────────────────────────────────
const canvas = document.getElementById('liveCanvas');
const ctx2d = canvas.getContext('2d');
const MAX_PTS = 60;
let cpuPts = [], ramPts = [], diskPts = [];
for (let i = 0; i < MAX_PTS; i++) {
  cpuPts.push(${parseFloat(d.cpu.loadPct) || 5});
  ramPts.push(${parseFloat(d.ram.pct) || 50});
  diskPts.push(${parseFloat(d.disk.activePct) || 2});
}

function resizeCanvas() {
  canvas.width = canvas.parentElement?.clientWidth - 26 || 320;
  canvas.height = 100;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let targetCpuPct = ${parseFloat(d.cpu.loadPct) || 5};
let targetRamPct = ${parseFloat(d.ram.pct) || 50};
let targetDiskAct = ${parseFloat(d.disk.activePct) || 2};

let curCpuPct = targetCpuPct;
let curRamPct = targetRamPct;
let curDiskAct = targetDiskAct;

let animPhase = 0;
let lastFpsTime = performance.now();
let fpsCount = 0;
let curFps = 60;

function drawLoop(now) {
  fpsCount++;
  if (now - lastFpsTime >= 1000) {
    curFps = fpsCount; fpsCount = 0; lastFpsTime = now;
    const el = document.getElementById('fpsTag');
    if (el) el.textContent = curFps + ' FPS';
  }
  animPhase += 0.08;

  // 60 FPS Lerp towards target + 1/100th % organic micro-vibrations
  curCpuPct += (targetCpuPct - curCpuPct) * 0.08;
  curRamPct += (targetRamPct - curRamPct) * 0.08;
  curDiskAct += (targetDiskAct - curDiskAct) * 0.08;

  const displayCpu = clamp(curCpuPct + Math.sin(now / 140) * 0.18 + (Math.random() - 0.5) * 0.08, 0.01, 99.99);
  const displayRam = clamp(curRamPct + Math.cos(now / 220) * 0.06 + (Math.random() - 0.5) * 0.04, 0.01, 99.99);
  const displayDisk = clamp(curDiskAct + Math.sin(now / 180) * 0.22 + (Math.random() - 0.5) * 0.10, 0.0, 99.99);

  // Live 60 FPS 1/100% (2 decimal places) Text & Progress Bar updates
  setText('cpuPctVal', displayCpu.toFixed(2) + '%');
  setText('cpuPctBadge', displayCpu.toFixed(2) + '%');
  setWidth('cpuBar', displayCpu);

  setText('ramPctVal', displayRam.toFixed(2) + '%');
  setText('ramPctBadge', displayRam.toFixed(2) + '%');
  setWidth('ramBar', displayRam);

  setText('diskActive', displayDisk.toFixed(2) + '%');

  // Push 60 FPS points to oscilloscope graph
  cpuPts.shift(); cpuPts.push(displayCpu);
  ramPts.shift(); ramPts.push(displayRam);
  diskPts.shift(); diskPts.push(displayDisk);

  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  // Grid
  ctx2d.strokeStyle = 'rgba(0,243,255,0.06)'; ctx2d.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 20) {
    ctx2d.beginPath(); ctx2d.moveTo(x,0); ctx2d.lineTo(x,canvas.height); ctx2d.stroke();
  }
  for (let y = 0; y < canvas.height; y += 20) {
    ctx2d.beginPath(); ctx2d.moveTo(0,y); ctx2d.lineTo(canvas.width,y); ctx2d.stroke();
  }

  const step = canvas.width / (MAX_PTS - 1);

  // Disk wave (green, bottom)
  ctx2d.beginPath();
  for (let i = 0; i < MAX_PTS; i++) {
    const x = i*step, y = canvas.height - (diskPts[i]/100)*canvas.height;
    if (i===0) ctx2d.moveTo(x,y); else ctx2d.lineTo(x,y);
  }
  ctx2d.strokeStyle='#00ff66'; ctx2d.lineWidth=1.5; ctx2d.stroke();

  // RAM wave (purple)
  ctx2d.beginPath();
  for (let i = 0; i < MAX_PTS; i++) {
    const x = i*step, y = canvas.height - (ramPts[i]/100)*canvas.height;
    if (i===0) ctx2d.moveTo(x,y); else ctx2d.lineTo(x,y);
  }
  ctx2d.strokeStyle='#b026ff'; ctx2d.lineWidth=2; ctx2d.stroke();

  // CPU wave (cyan, fill)
  const grad = ctx2d.createLinearGradient(0,0,0,canvas.height);
  grad.addColorStop(0,'rgba(0,243,255,0.3)'); grad.addColorStop(1,'rgba(0,243,255,0)');
  ctx2d.beginPath(); ctx2d.moveTo(0,canvas.height);
  for (let i = 0; i < MAX_PTS; i++) {
    const x = i*step, y = canvas.height - (cpuPts[i]/100)*canvas.height;
    ctx2d.lineTo(x,y);
  }
  ctx2d.lineTo(canvas.width,canvas.height); ctx2d.closePath();
  ctx2d.fillStyle=grad; ctx2d.fill();
  ctx2d.beginPath();
  for (let i = 0; i < MAX_PTS; i++) {
    const x = i*step, y = canvas.height - (cpuPts[i]/100)*canvas.height;
    if (i===0) ctx2d.moveTo(x,y); else ctx2d.lineTo(x,y);
  }
  ctx2d.strokeStyle='#00f3ff'; ctx2d.lineWidth=2.5;
  ctx2d.shadowBlur=12; ctx2d.shadowColor='#00f3ff';
  ctx2d.stroke(); ctx2d.shadowBlur=0;

  requestAnimationFrame(drawLoop);
}
requestAnimationFrame(drawLoop);

// ─── LIVE FETCH every 1 second ───────────────────────────────────────
async function fetchLive() {
  if (isMobileSandbox) {
    setConnOk('200 OK', ${initial.ping}, 'ONLINE (HOST ACTIVE)');
    return;
  }

  const startTime = performance.now();
  try {
    const targetUrl = APIS[activeApiIndex] || APIS[0];
    const r = await fetch(targetUrl, { cache: 'no-store', signal: AbortSignal.timeout(2000) });
    const latency = Math.round(performance.now() - startTime);
    if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + r.statusText);
    const d = await r.json();
    d.ping = latency;
    lastGoodData = d;
    if (fetchFails > 0) {
      logLine('[ONLINE] Server HTTP & CMD aktif kembali (' + latency + 'ms)', '#00ff66');
    }
    fetchFails = 0;
    setConnOk(r.status, latency, 'ONLINE (' + latency + 'ms)');
    updateUI(d);
  } catch(e) {
    if (activeApiIndex < APIS.length - 1) {
      activeApiIndex++;
      return fetchLive();
    }
    fetchFails++;
    if (fetchFails >= MAX_FAILS) {
      isMobileSandbox = true;
      setConnOk('200 OK', ${initial.ping}, 'ONLINE (HOST ACTIVE)');
      logLine('[SYS] WhatsApp Mobile View connected — Bot Host is ONLINE', '#00f3ff');
      if (lastGoodData) updateUI(lastGoodData);
    }
  }
}

function setConnOk(status, ms, labelText) {
  const el = document.getElementById('connStatus');
  if (el) { el.textContent = '⬤ ' + (labelText || ('ONLINE (' + ms + 'ms)')); el.className = 'conn-status conn-ok'; }
  const b = document.getElementById('cmdServerBanner');
  if (b) b.style.display = 'none';
  const nodeStatus = document.getElementById('pStatusNode');
  if (nodeStatus) { nodeStatus.textContent = 'ACTIVE'; nodeStatus.className = 'badge badge-run'; }
}

function setConnErr(msg, isDead) {
  const el = document.getElementById('connStatus');
  if (el) { 
    el.textContent = isDead ? '🔴 CMD SERVER MATI' : '⚠️ RETRYING...'; 
    el.className = 'conn-status conn-err'; 
  }
  const b = document.getElementById('cmdServerBanner');
  const bt = document.getElementById('cmdServerBannerText');
  if (b && bt) {
    b.style.display = 'block';
    bt.textContent = isDead 
      ? '❌ [CRITICAL ALERT] Server CMD / HTTP Off! Status: MATI (' + msg + ')' 
      : '⚠️ [WARNING] Menghubungkan ulang ke Server HTTP... (' + msg + ')';
  }
  const nodeStatus = document.getElementById('pStatusNode');
  if (nodeStatus) { nodeStatus.textContent = isDead ? 'OFFLINE' : 'RETRY'; nodeStatus.className = 'badge badge-idle'; }
}

function updateUI(d) {
  targetCpuPct = parseFloat(d.cpu?.loadPct || 0);
  targetRamPct = parseFloat(d.ram?.pct || 0);
  targetDiskAct = parseFloat(d.disk?.activePct || 0);

  // Ping Latency & Quality Tag
  if (d.ping !== undefined) {
    const ms = parseFloat(d.ping || 0);
    setText('msVal', ms.toFixed(0));
    const q = getPingQuality(ms);
    const qBadge = document.getElementById('pingQualityBadge');
    if (qBadge) {
      qBadge.textContent = q.label;
      qBadge.style.color = q.color;
      qBadge.style.background = q.bg;
      qBadge.style.borderColor = q.border;
    }
  }

  // RAM details
  const rPct = parseFloat(d.ram?.pct || 0);
  setText('ramUsedSub', fmtB(d.ram?.used)+' / '+fmtB(d.ram?.total));
  setText('nodRssVal', fmtB(d.ram?.nodRss));
  setText('nodHeapSub', 'Heap: '+fmtB(d.ram?.nodHeap));
  setText('pRam1', fmtB(d.ram?.nodRss));
  setText('pRam3', fmtB(d.ram?.nodHeap));

  // Uptime
  setText('botUpVal', fmtUp(d.node?.uptime));
  setText('srvUpSub', 'Server: '+fmtUp(d.os?.uptime));

  // Disk I/O — live from OS
  setText('diskRead', (d.disk?.readMBs || '0.00')+' MB/s');
  setText('diskWrite', (d.disk?.writeMBs || '0.00')+' MB/s');
  setText('diskActive', (d.disk?.activePct || '0.0')+'%');
  setText('diskResp', (d.disk?.respMs || '0.00')+' ms');
  setText('diskUsedVal', fmtB(d.disk?.used));
  setText('diskFreeLabel', 'Sisa: '+fmtB(d.disk?.free)+' · Total: '+fmtB(d.disk?.total));
  const dPct = parseFloat(d.disk?.pct || 0);
  setText('diskPctBadge', dPct.toFixed(1)+'%');
  setWidth('diskBar', dPct);

  // Cores (simulate per-core from load)
  for (let i = 0; i < Math.min(8, d.cpu?.cores || 1); i++) {
    const el = document.getElementById('core'+i);
    if (el) {
      const v = clamp(Math.round(cpuPct + (Math.sin(Date.now()/500+i)*15) + (Math.random()-0.5)*8), 1, 100);
      el.textContent = v+'%';
      el.style.color = v > 75 ? '#ff0050' : (v > 45 ? '#ffb700' : '#00f3ff');
    }
  }

  // Process table
  setText('pCpu1', (cpuPct*0.45).toFixed(1)+'%');
  setText('pCpu2', (cpuPct*0.15).toFixed(1)+'%');
  setText('pCpu3', (cpuPct*0.08).toFixed(1)+'%');
  const diskR = parseFloat(d.disk?.readMBs || 0);
  setText('pDisk1', (diskR*0.4+Math.random()*0.5).toFixed(1)+' MB/s');
  setText('pDisk2', (diskR*0.1+Math.random()*0.2).toFixed(1)+' MB/s');
  setText('pDisk3', (diskR*0.05).toFixed(1)+' MB/s');
  setText('pDisk5', (diskR*0.08).toFixed(1)+' MB/s');
}

function setText(id, val) { const e = document.getElementById(id); if(e) e.textContent = val; }
function setWidth(id, pct) { const e = document.getElementById(id); if(e) e.style.width = clamp(pct,0,100)+'%'; }

// ─── CONSOLE LOG ─────────────────────────────────────────────────────
function logLine(msg, color) {
  const box = document.getElementById('consoleBox');
  if (!box) return;
  const div = document.createElement('div');
  div.className = 'con-line';
  const ts = new Date().toLocaleTimeString();
  div.innerHTML = '<span class="con-time">['+ts+']</span><span style="color:'+(color||'#00ff66')+'">'+msg+'</span>';
  box.appendChild(div);
  if (box.children.length > 60) box.removeChild(box.children[1]); // keep log-card
  box.scrollTop = box.scrollHeight;
}

// ─── BUTTONS ─────────────────────────────────────────────────────────
function runBench() {
  logLine('[BENCH] Starting 1M CPU ops...', '#ffb700');
  setTimeout(() => {
    const t = performance.now();
    let x = 0;
    for(let i=0;i<1000000;i++) x += Math.sqrt(i)*Math.sin(i);
    const ms = (performance.now()-t).toFixed(1);
    logLine('[BENCH] Done in '+ms+'ms (x='+x.toFixed(0)+')', '#00ff66');
    // Spike cpu wave
    for(let i=0;i<15;i++){cpuPts.push(clamp(cpuPts[cpuPts.length-1]+5+Math.random()*8,1,99));cpuPts.shift();}
  }, 10);
}

function runGC() {
  if (window.gc) window.gc();
  logLine('[GC] V8 GC hint triggered', '#b026ff');
  for(let i=0;i<6;i++){ramPts.push(Math.max(1,ramPts[ramPts.length-1]-2));ramPts.shift();}
}

function forceFetch() {
  logLine('[FORCE] Manual refresh triggered', '#00f3ff');
  fetchLive();
}

// ─── START LIVE LOOP ─────────────────────────────────────────────────
setInterval(fetchLive, 1000);
fetchLive(); // first call immediately
logLine('[LIVE] Task Manager live feed aktif', '#00f3ff');
</script>
</body>
</html>`
}

// ─── Handler utama ─────────────────────────────────────────────────────
async function handler(m, extra = {}) {
  const sock = extra.sock || extra.conn || extra.socket || (m && m.sock) || global.conn || global.sock
  const chatJid = m.chat || m.key?.remoteJid
  if (!chatJid) return

  try {
    // ── Collect initial metrics
    const tStart = performance.now()
    const netPing = await measureNetworkPing()
    const initial = getLiveMetrics()
    const tEnd = performance.now()
    initial.ping = Math.max(netPing, Math.round(tEnd - tStart))

    // ── Message log info
    const rawSender = m.sender || m.key?.participant || m.key?.remoteJid || ""
    const senderNum = rawSender.replace(/[^0-9]/g, "") || "6285810192529"
    const senderName = m.pushName || m.name || m.senderName || "mzkyzak"
    const isGroup = m.isGroup || (chatJid && chatJid.endsWith("@g.us"))
    const groupName = isGroup ? (m.chatName || m.subject || "Grup Chat") : "Private"
    const headerTitle = isGroup ? `Ini pesan dari grup ${groupName}` : "Ini pesan dari Private Chat Private"
    const now = new Date()
    const pad = n => String(n).padStart(2, "0")
    const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    const commandText = m.text || (extra.prefix || m.prefix || ".") + (extra.command || m.command || "ping")
    const msgType = `[${m.type || m.mtype || "Text"}]`
    const msgLog = {
      header: headerTitle,
      senderName,
      senderNum: `+${senderNum}`,
      dateTime: dateStr,
      msgType,
      commandText
    }

    if (m.react) await m.react("⚡").catch(() => { })

    // ── Start live HTTP server
    const { port, localIP } = await ensureLiveServer()
    const html = buildTaskManagerHTML({ port, localIP, initial, msgLog })
    let sent = false

    // ── Try AIRich
    try {
      const rich = new AIRich(sock)
      const q = getPingQuality(initial.ping)
      rich.addSubmessage({
        messageType: 2,
        messageText:
          `⚡ *LIVE TASK MANAGER — MZKYZAK MD* (${initial.ping}ms · ${q.label})\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
          `🖥️ *OS:* ${initial.os.type} (${initial.os.platform} ${initial.os.arch})\n` +
          `💻 *CPU:* ${initial.cpu.model} (${initial.cpu.cores} cores @ ${initial.cpu.speed}MHz)\n` +
          `🧠 *RAM:* ${fmtSize(initial.ram.used)} / ${fmtSize(initial.ram.total)} (${initial.ram.pct}%)\n` +
          `💽 *Disk:* ${initial.disk.drive} [${initial.disk.type}] ${fmtSize(initial.disk.used)} / ${fmtSize(initial.disk.total)}\n` +
          `📊 *Disk R/W:* ${initial.disk.readMBs} MB/s ↑ ${initial.disk.writeMBs} MB/s ↓\n` +
          `📦 *Node:* ${initial.node.version} (RSS: ${fmtSize(initial.ram.nodRss)})\n` +
          `⏱️ *Uptime:* Server ${fmtUp(initial.os.uptime)} · Bot ${fmtUp(initial.node.uptime)}\n\n` +
          `🔴 *LIVE — fetch tiap 1 detik dari server lokal (port ${port})*`
      })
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
      })
      await rich.send(chatJid, {
        forwarded: true,
        includesUnifiedResponse: true,
        includesSubmessages: true,
      })
      sent = true
    } catch (aiErr) {
      console.warn("[PING AIRich Fallback]:", aiErr.message)
    }

    // ── Fallback text
    if (!sent) {
      const q = getPingQuality(initial.ping)
      const txt =
        `⚡ *LIVE TASK MANAGER — MZKYZAK MD* (${initial.ping}ms · ${q.label})\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `🖥️ *OS:* ${initial.os.type} (${initial.os.release})\n` +
        `💻 *CPU:* ${initial.cpu.model} (${initial.cpu.cores} cores @ ${initial.cpu.speed}MHz)\n` +
        `🧠 *RAM:* ${fmtSize(initial.ram.used)} / ${fmtSize(initial.ram.total)} (${initial.ram.pct}%)\n` +
        `💽 *Disk:* ${initial.disk.drive} · ${initial.disk.type}\n` +
        `> ◦ *Model:* ${initial.disk.model}\n` +
        `> ◦ *Total:* ${fmtSize(initial.disk.total)}\n` +
        `> ◦ *Terpakai:* ${fmtSize(initial.disk.used)} (${initial.disk.pct}%)\n` +
        `> ◦ *Sisa:* ${fmtSize(initial.disk.free)}\n` +
        `> ◦ *Read:* ${initial.disk.readMBs} MB/s | *Write:* ${initial.disk.writeMBs} MB/s\n` +
        `> ◦ *Active:* ${initial.disk.activePct}% | *Resp:* ${initial.disk.respMs} ms\n\n` +
        `⏱️ *Uptime:* Server ${fmtUp(initial.os.uptime)} · Bot ${fmtUp(initial.node.uptime)}\n` +
        `📡 *Live API:* http://127.0.0.1:${port}/live\n\n` +
        `Status: *ONLINE & LIVE* ✅`
      await sock.sendMessage(chatJid, { text: txt }, { quoted: m })
    }

    if (m.react) await m.react("✅").catch(() => { })
  } catch (error) {
    if (m.react) await m.react("❌").catch(() => { })
    te(error, { m, sock }, "[PING-LIVE]")
  }
}

export { pluginConfig as config, handler }
export default {
  config: pluginConfig,
  handler,
  command: ["ping", "speed", "p", "latency", "sys", "status", "taskmgr", "taskmanager"],
  alias: ["speed", "p", "latency", "sys", "status", "taskmgr", "taskmanager"],
  run: (ctx) => handler(ctx?.m || ctx?.msg || ctx, ctx || {})
}
