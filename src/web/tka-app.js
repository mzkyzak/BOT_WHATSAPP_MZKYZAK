/**
 * src/web/tka-app.js
 * MZKYZAK TKA CENTER — Modern Web Application UI & Frontend Logic
 */

export function getTkaHtml(baseUrl = "") {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>MZKYZAK TKA CENTER — Sistem Ujian Akademik Modern</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-dark: #070b14;
      --bg-card: #0d1527;
      --bg-card-hover: #131f38;
      --border-color: rgba(56, 189, 248, 0.15);
      --border-focus: #00f2fe;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #38bdf8;
      --primary-glow: rgba(56, 189, 248, 0.35);
      --accent: #10b981;
      --accent-glow: rgba(16, 185, 129, 0.35);
      --danger: #ef4444;
      --warning: #f59e0b;
      --font-sans: 'Plus Jakarta Sans', system-ui, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
      --radius-sm: 8px;
      --radius-md: 14px;
      --radius-lg: 20px;
      --shadow-card: 0 10px 30px -10px rgba(0, 0, 0, 0.7);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    body {
      background-color: var(--bg-dark);
      background-image: 
        radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.08) 0%, transparent 40%),
        radial-gradient(circle at 85% 85%, rgba(16, 185, 129, 0.08) 0%, transparent 40%);
      color: var(--text-main);
      font-family: var(--font-sans);
      font-size: 17px;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
    }

    /* Container */
    .app-container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 20px 16px 80px;
      width: 100%;
      flex: 1;
    }

    /* Header Nav */
    header.app-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      background: rgba(13, 21, 39, 0.85);
      backdrop-filter: blur(12px);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      margin-bottom: 24px;
      box-shadow: var(--shadow-card);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: inherit;
    }

    .brand-logo {
      width: 42px;
      height: 42px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, #0284c7, #10b981);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      box-shadow: 0 0 15px var(--primary-glow);
    }

    .brand-text h1 {
      font-size: 1.15rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      background: linear-gradient(90deg, #38bdf8, #34d399);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .brand-text p {
      font-size: 0.75rem;
      color: var(--text-muted);
      font-weight: 500;
    }

    .header-user {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(56, 189, 248, 0.08);
      border: 1px solid rgba(56, 189, 248, 0.2);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.8rem;
      color: var(--primary);
      font-weight: 600;
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 8px var(--accent-glow);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.85); }
    }

    /* Views Navigation */
    .nav-tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
      background: rgba(13, 21, 39, 0.5);
      padding: 6px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      overflow-x: auto;
    }

    .nav-tab-btn {
      flex: 1;
      min-width: 120px;
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-family: inherit;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .nav-tab-btn:hover {
      color: var(--text-main);
      background: rgba(255, 255, 255, 0.04);
    }

    .nav-tab-btn.active {
      background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(16, 185, 129, 0.2));
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.4);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }

    /* Main View Sections */
    .view-section {
      display: none;
      animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .view-section.active {
      display: block;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Dashboard Widgets */
    .hero-banner {
      background: linear-gradient(135deg, #0d1e38 0%, #0d2823 100%);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 28px 24px;
      margin-bottom: 24px;
      position: relative;
      overflow: hidden;
      box-shadow: var(--shadow-card);
    }

    .hero-banner::after {
      content: '';
      position: absolute;
      top: -50px;
      right: -50px;
      width: 180px;
      height: 180px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.2), transparent 70%);
      pointer-events: none;
    }

    .hero-banner h2 {
      font-size: 1.5rem;
      font-weight: 800;
      margin-bottom: 8px;
      letter-spacing: -0.01em;
    }

    .hero-banner p {
      color: var(--text-muted);
      font-size: 0.9rem;
      max-width: 600px;
      line-height: 1.5;
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }

    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 18px 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      transition: transform 0.2s, border-color 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      border-color: rgba(56, 189, 248, 0.4);
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      background: rgba(56, 189, 248, 0.1);
      color: var(--primary);
    }

    .stat-info p {
      font-size: 0.78rem;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 0.05em;
    }

    .stat-info h3 {
      font-size: 1.5rem;
      font-weight: 800;
      margin-top: 4px;
      color: #fff;
    }

    /* Section Title */
    .section-title {
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .section-title span {
      color: var(--primary);
    }

    /* Subject & Major Cards Grid */
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .select-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 20px;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .select-card:hover {
      background: var(--bg-card-hover);
      border-color: rgba(56, 189, 248, 0.5);
      transform: translateY(-3px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    }

    .select-card.selected {
      border: 2px solid #00f2fe;
      background: rgba(13, 33, 58, 0.85);
      box-shadow: 0 0 20px rgba(0, 242, 254, 0.25);
    }

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .card-icon {
      font-size: 28px;
    }

    .card-tag {
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      text-transform: uppercase;
    }

    .select-card h4 {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 6px;
    }

    .select-card p {
      color: var(--text-muted);
      font-size: 0.82rem;
      line-height: 1.45;
      margin-bottom: 16px;
      flex: 1;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.78rem;
      color: var(--text-muted);
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      padding-top: 12px;
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 12px 24px;
      border-radius: var(--radius-sm);
      font-family: inherit;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      border: none;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .btn-primary {
      background: linear-gradient(135deg, #0284c7 0%, #10b981 100%);
      color: #fff;
      box-shadow: 0 4px 15px var(--primary-glow);
    }

    .btn-primary:hover {
      box-shadow: 0 6px 22px rgba(56, 189, 248, 0.55);
      transform: translateY(-2px);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-main);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.14);
    }

    .btn-danger {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .btn-danger:hover {
      background: rgba(239, 68, 68, 0.25);
    }

    .btn-warning {
      background: rgba(245, 158, 11, 0.15);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }

    .btn-warning:hover {
      background: rgba(245, 158, 11, 0.25);
    }

    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
      transform: none !important;
      box-shadow: none !important;
    }

    /* Exam Runner Interface */
    .exam-wrapper {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: 20px;
    }

    @media (max-width: 900px) {
      .exam-wrapper {
        grid-template-columns: 1fr;
      }
    }

    .exam-header-bar {
      grid-column: 1 / -1;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }

    .exam-timer-box {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.35);
      padding: 8px 16px;
      border-radius: var(--radius-md);
      font-family: var(--font-mono);
      font-size: 1.45rem;
      font-weight: 700;
      color: var(--accent);
    }

    .exam-timer-box.warning {
      background: rgba(239, 68, 68, 0.15);
      border-color: rgba(239, 68, 68, 0.4);
      color: #f87171;
      animation: pulse 1s infinite;
    }

    .question-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 28px 24px;
      box-shadow: var(--shadow-card);
    }

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding-bottom: 14px;
    }

    .question-num-tag {
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--primary);
    }

    .passage-block {
      background: rgba(255, 255, 255, 0.03);
      border-left: 3px solid var(--primary);
      padding: 16px 20px;
      border-radius: var(--radius-sm);
      margin-bottom: 20px;
      font-size: 1.12rem;
      line-height: 1.75;
      color: #cbd5e1;
    }

    .question-text {
      font-size: 1.28rem;
      font-weight: 700;
      line-height: 1.7;
      margin-bottom: 24px;
    }

    .options-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 30px;
    }

    .option-item {
      display: flex;
      align-items: center;
      gap: 16px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: var(--radius-md);
      padding: 16px 20px;
      cursor: pointer;
      transition: all 0.2s ease;
      user-select: none;
    }

    .option-item:hover {
      background: rgba(56, 189, 248, 0.06);
      border-color: rgba(56, 189, 248, 0.4);
    }

    .option-item.selected {
      background: rgba(56, 189, 248, 0.16);
      border: 2px solid #38bdf8;
      box-shadow: 0 0 16px rgba(56, 189, 248, 0.25);
    }

    .option-circle {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1.1rem;
      flex-shrink: 0;
      transition: all 0.2s;
    }

    .option-item.selected .option-circle {
      background: var(--primary);
      color: #000;
      font-weight: 800;
    }

    .option-content {
      font-size: 1.15rem;
      line-height: 1.6;
      flex: 1;
    }

    .exam-nav-controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding-top: 20px;
    }

    /* Question Palette Sidebar */
    .palette-box {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 20px;
      height: fit-content;
      box-shadow: var(--shadow-card);
    }

    .palette-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      max-height: 380px;
      overflow-y: auto;
      margin-top: 14px;
      padding-right: 4px;
    }

    .palette-btn {
      aspect-ratio: 1;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-muted);
      font-family: var(--font-mono);
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .palette-btn.answered {
      background: rgba(16, 185, 129, 0.2);
      border-color: var(--accent);
      color: #34d399;
    }

    .palette-btn.flagged {
      background: rgba(245, 158, 11, 0.25);
      border-color: var(--warning);
      color: #fbbf24;
    }

    .palette-btn.current {
      outline: 2px solid #00f2fe;
      outline-offset: 2px;
      color: #fff;
    }

    .palette-legend {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding-top: 12px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .legend-dot {
      width: 12px;
      height: 12px;
      border-radius: 3px;
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(6px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 9999;
    }

    .modal-backdrop.active {
      display: flex;
    }

    .modal-box {
      background: #0f172a;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      max-width: 480px;
      width: 100%;
      padding: 28px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.8);
      animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes modalPop {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    .modal-box h3 {
      font-size: 1.3rem;
      font-weight: 800;
      margin-bottom: 12px;
    }

    .modal-box p {
      color: var(--text-muted);
      font-size: 0.9rem;
      line-height: 1.5;
      margin-bottom: 20px;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }

    /* Result View */
    .result-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 36px 28px;
      text-align: center;
      box-shadow: var(--shadow-card);
      margin-bottom: 28px;
    }

    .score-circle {
      width: 140px;
      height: 140px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, rgba(2, 132, 199, 0.1) 100%);
      border: 3px solid var(--accent);
      margin: 0 auto 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 30px var(--accent-glow);
    }

    .score-number {
      font-size: 2.8rem;
      font-weight: 800;
      font-family: var(--font-mono);
      background: linear-gradient(135deg, #34d399, #38bdf8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1;
    }

    .score-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 700;
      margin-top: 4px;
    }

    /* History Table */
    .history-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 14px;
    }

    .history-table th, .history-table td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 0.88rem;
    }

    .history-table th {
      color: var(--text-muted);
      font-weight: 700;
      text-transform: uppercase;
      font-size: 0.75rem;
    }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 48px 20px;
      background: var(--bg-card);
      border: 1px dashed var(--border-color);
      border-radius: var(--radius-lg);
    }

    .empty-icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.6;
    }

    .empty-state h4 {
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .empty-state p {
      color: var(--text-muted);
      font-size: 0.88rem;
      max-width: 450px;
      margin: 0 auto 20px;
      line-height: 1.5;
    }

    /* Toast Notification */
    #toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #0f172a;
      border: 1px solid var(--primary);
      padding: 12px 20px;
      border-radius: var(--radius-md);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.6);
      font-size: 0.88rem;
      font-weight: 600;
      color: #fff;
      display: none;
      align-items: center;
      gap: 10px;
      z-index: 10000;
    }
  </style>
</head>
<body>
  <div class="app-container">
    <!-- Header -->
    <header class="app-header">
      <a href="#" class="brand" id="brandLink">
        <div class="brand-logo">🎓</div>
        <div class="brand-text">
          <h1>MZKYZAK TKA CENTER</h1>
          <p>Sistem Simulasi & Evaluasi Akademik</p>
        </div>
      </a>
      <div class="header-user">
        <div class="user-badge" id="userBadge">
          <div class="pulse-dot"></div>
          <span id="userNameLabel">Peserta TKA</span>
        </div>
      </div>
    </header>

    <!-- Nav Tabs -->
    <nav class="nav-tabs" id="navTabs">
      <button class="nav-tab-btn active" id="tabDashboard" onclick="switchView('dashboard')">
        <span>📊</span> Dashboard
      </button>
      <button class="nav-tab-btn" id="tabExamSelect" onclick="switchView('exam-select')">
        <span>📝</span> Mulai Ujian
      </button>
      <button class="nav-tab-btn" id="tabHistory" onclick="switchView('history')">
        <span>📜</span> Riwayat Nilai
      </button>
    </nav>

    <!-- 1. DASHBOARD VIEW -->
    <section class="view-section active" id="viewDashboard">
      <div class="hero-banner">
        <h2>Selamat Datang di Portal TKA 2026</h2>
        <p>Uji kompetensi akademik terstandar dengan sistem penilaian backend terpercaya, bank soal terverifikasi, dan analisis nilai real-time.</p>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-info">
            <p>Nilai Tertinggi</p>
            <h3 id="statHighestScore">0</h3>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:rgba(16,185,129,0.1);color:#34d399;">⏱️</div>
          <div class="stat-info">
            <p>Nilai Terakhir</p>
            <h3 id="statLatestScore">0</h3>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:rgba(245,158,11,0.1);color:#fbbf24;">📈</div>
          <div class="stat-info">
            <p>Rata-Rata Nilai</p>
            <h3 id="statAverageScore">0</h3>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:rgba(139,92,246,0.1);color:#a78bfa;">📝</div>
          <div class="stat-info">
            <p>Total Ujian</p>
            <h3 id="statTotalExams">0</h3>
          </div>
        </div>
      </div>

      <div class="section-title">
        <span>📚</span> Mata Pelajaran Tersedia
      </div>
      <div class="cards-grid" id="dashboardSubjectsGrid">
        <!-- Rendered via JS -->
      </div>
    </section>

    <!-- 2. EXAM SELECTION & CONFIGURATION VIEW -->
    <section class="view-section" id="viewExamSelect">
      <div class="section-title">
        <span>1️⃣</span> Pilih Mata Pelajaran
      </div>
      <div class="cards-grid" id="selectSubjectsGrid">
        <!-- Rendered via JS -->
      </div>

      <div class="section-title">
        <span>2️⃣</span> Pilih Jurusan Keahlian
      </div>
      <div class="cards-grid" id="selectMajorsGrid">
        <!-- Rendered via JS -->
      </div>

      <div class="section-title">
        <span>3️⃣</span> Pengaturan & Mulai Ujian
      </div>
      <div class="question-card" style="margin-bottom:24px;">
        <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between;">
          <div>
            <h4 style="font-size:1.05rem;margin-bottom:6px;">Mode Pengujian Teknis (Fixture)</h4>
            <p style="color:var(--text-muted);font-size:0.85rem;">Aktifkan untuk menguji alur sistem jika bank soal resmi produksi masih kosong.</p>
          </div>
          <label style="display:flex;align-items:center;gap:10px;cursor:pointer;">
            <input type="checkbox" id="chkUseFixture" style="width:18px;height:18px;accent-color:#00f2fe;">
            <span style="font-size:0.9rem;font-weight:600;">Gunakan Data Uji Teknis</span>
          </label>
        </div>
        <div style="margin-top:24px;display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" id="btnStartExam" onclick="startNewExamSession()">
            🚀 Mulai Kerjakan Ujian Sekarang
          </button>
        </div>
      </div>
    </section>

    <!-- 3. EXAM RUNNER VIEW -->
    <section class="view-section" id="viewExamRunner">
      <div class="exam-wrapper">
        <div class="exam-header-bar">
          <div>
            <h3 id="runnerSubjectTitle" style="font-size:1.3rem;font-weight:800;">Bahasa Indonesia</h3>
            <p style="color:var(--text-muted);font-size:0.8rem;" id="runnerMajorBadge">Jurusan: PPLG</p>
          </div>
          <div class="exam-timer-box" id="timerBox">
            <span>⏱️</span>
            <span id="timerText">45:00</span>
          </div>
        </div>

        <!-- Left Question Panel -->
        <div class="question-card">
          <div class="question-header">
            <span class="question-num-tag" id="questionNumberTag">Soal No. 1 dari 30</span>
            <button class="btn btn-warning" id="btnFlagQuestion" onclick="toggleFlagCurrentQuestion()" style="padding:6px 14px;font-size:0.8rem;">
              🚩 <span id="flagBtnText">Tandai Ragu-ragu</span>
            </button>
          </div>

          <div class="passage-block" id="questionPassage" style="display:none;"></div>
          <div id="questionImgWrap" style="display:none;text-align:center;margin:14px 0 18px 0;width:100%;">
            <img id="questionImg" style="max-width:100%;width:100%;max-height:480px;object-fit:contain;border-radius:12px;border:1px solid var(--border-color);box-shadow:0 6px 20px rgba(0,0,0,0.5);background:#0b1119;display:block;margin:0 auto;" alt="Ilustrasi Soal">
          </div>
          <div class="question-text" id="questionText">Memuat pertanyaan...</div>
          <div class="options-list" id="optionsList"></div>

          <div class="exam-nav-controls">
            <button class="btn btn-secondary" id="btnPrevQuestion" onclick="navigateQuestion(-1)">
              ◀ Sebelumnya
            </button>
            <div style="display:flex;gap:10px;">
              <button class="btn btn-primary" id="btnNextQuestion" onclick="navigateQuestion(1)">
                Berikutnya ▶
              </button>
              <button class="btn btn-danger" id="btnFinishExam" onclick="openSubmitConfirmModal()">
                ✅ Selesai & Kumpulkan
              </button>
            </div>
          </div>
        </div>

        <!-- Right Palette Panel -->
        <div class="palette-box">
          <h4 style="font-size:0.95rem;font-weight:700;">Nomor Soal</h4>
          <div class="palette-grid" id="paletteGrid"></div>

          <div class="palette-legend">
            <div class="legend-item">
              <div class="legend-dot" style="background:#34d399;"></div>
              <span>Sudah Dijawab</span>
            </div>
            <div class="legend-item">
              <div class="legend-dot" style="background:#fbbf24;"></div>
              <span>Ragu-ragu</span>
            </div>
            <div class="legend-item">
              <div class="legend-dot" style="background:rgba(255,255,255,0.15);"></div>
              <span>Belum Dijawab</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. EXAM RESULT VIEW -->
    <section class="view-section" id="viewResult">
      <div class="result-card">
        <div class="score-circle">
          <div class="score-number" id="resultScore">0</div>
          <div class="score-label">Nilai Akhir</div>
        </div>
        <h3 id="resultTitle" style="font-size:1.4rem;font-weight:800;margin-bottom:8px;">Hasil Ujian Anda</h3>
        <p style="color:var(--text-muted);font-size:0.9rem;" id="resultSubtitle">Ujian telah selesai dinilai secara otomatis di backend.</p>

        <div class="stats-row" style="margin-top:28px;">
          <div class="stat-card">
            <div class="stat-info">
              <p>Total Soal</p>
              <h3 id="resultTotalQuestions">0</h3>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-info">
              <p>Benar</p>
              <h3 id="resultCorrectCount" style="color:#34d399;">0</h3>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-info">
              <p>Salah</p>
              <h3 id="resultIncorrectCount" style="color:#f87171;">0</h3>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-info">
              <p>Kosong</p>
              <h3 id="resultBlankCount" style="color:#94a3b8;">0</h3>
            </div>
          </div>
        </div>

        <div style="display:flex;gap:12px;justify-content:center;margin-top:20px;">
          <button class="btn btn-primary" onclick="switchView('dashboard')">
            🏠 Kembali ke Dashboard
          </button>
          <button class="btn btn-secondary" onclick="switchView('exam-select')">
            📝 Ujian Mapel Lain
          </button>
        </div>
      </div>

      <div class="section-title">
        <span>🔍</span> Pembahasan & Kunci Jawaban
      </div>
      <div id="resultDetailsList" style="display:flex;flex-direction:column;gap:16px;"></div>
    </section>

    <!-- 5. HISTORY VIEW -->
    <section class="view-section" id="viewHistory">
      <div class="section-title">
        <span>📜</span> Riwayat Ujian Anda
      </div>
      <div class="question-card">
        <div id="historyTableContainer">
          <div class="empty-state" id="emptyHistoryState">
            <div class="empty-icon">📭</div>
            <h4>Belum Ada Riwayat Ujian</h4>
            <p>Anda belum pernah menyelesaikan sesi ujian TKA. Mulai ujian sekarang untuk mencatat pencapaian akademik Anda.</p>
            <button class="btn btn-primary" onclick="switchView('exam-select')">Mulai Ujian Pertama</button>
          </div>
        </div>
      </div>
    </section>
  </div>

  <!-- Confirmation Modal -->
  <div class="modal-backdrop" id="submitModal">
    <div class="modal-box">
      <h3>Konfirmasi Pengumpulan Ujian</h3>
      <p id="modalSummaryText">Apakah Anda yakin ingin mengumpulkan ujian ini sekarang?</p>
      <div class="modal-actions">
        <button class="btn btn-secondary" onclick="closeSubmitConfirmModal()">Batal</button>
        <button class="btn btn-primary" onclick="confirmSubmitExam()">Ya, Kumpulkan</button>
      </div>
    </div>
  </div>

  <!-- Toast -->
  <div id="toast"></div>

  <script>
    // ══════════════════════════════════════════════════════════════════════════
    // STATE & CONFIG
    // ══════════════════════════════════════════════════════════════════════════
    const urlParams = new URLSearchParams(window.location.search);
    const CURRENT_USER = urlParams.get('user') || 'guest_user';
    const INITIAL_ACTION = urlParams.get('action') || 'dashboard';

    let appConfig = { subjects: [], majors: [] };
    let selectedSubject = 'bindo';
    let selectedMajor = 'pplg';

    let activeSession = null;
    let currentQuestionIndex = 0;
    let timerInterval = null;
    let _navigating = false; // debounce guard for nav buttons
    let wsConnection = null;

    // Toast Helper
    function showToast(msg) {
      const t = document.getElementById('toast');
      t.innerText = msg;
      t.style.display = 'flex';
      setTimeout(() => { t.style.display = 'none'; }, 3000);
    }

    // View Switcher
    function switchView(viewName) {
      document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.nav-tab-btn').forEach(el => el.classList.remove('active'));

      if (viewName === 'dashboard') {
        document.getElementById('viewDashboard').classList.add('active');
        document.getElementById('tabDashboard').classList.add('active');
        loadUserStats();
      } else if (viewName === 'exam-select') {
        document.getElementById('viewExamSelect').classList.add('active');
        document.getElementById('tabExamSelect').classList.add('active');
      } else if (viewName === 'exam-runner') {
        document.getElementById('viewExamRunner').classList.add('active');
      } else if (viewName === 'result') {
        document.getElementById('viewResult').classList.add('active');
      } else if (viewName === 'history') {
        document.getElementById('viewHistory').classList.add('active');
        document.getElementById('tabHistory').classList.add('active');
        loadHistory();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Initialize App
    async function initApp() {
      document.getElementById('userNameLabel').innerText = CURRENT_USER.split('@')[0];

      try {
        const res = await fetch('/api/tka/config');
        appConfig = await res.json();
        renderSelectionGrids();
        loadUserStats();

        // Cek resume sesi aktif di localStorage jika ada
        const savedSessionId = localStorage.getItem('tka_active_session_' + CURRENT_USER);
        if (savedSessionId) {
          resumeSession(savedSessionId);
        } else if (INITIAL_ACTION === 'exam') {
          switchView('exam-select');
        } else if (INITIAL_ACTION === 'history') {
          switchView('history');
        }
      } catch (err) {
        showToast('Gagal memuat konfigurasi sistem');
      }

      initWebSocket();
    }

    // WebSocket Connection
    function initWebSocket() {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = \`\${protocol}//\${window.location.host}/api/tka/ws\`;
        wsConnection = new WebSocket(wsUrl);

        wsConnection.onopen = () => {
          wsConnection.send(JSON.stringify({ type: 'identify', userId: CURRENT_USER }));
        };

        wsConnection.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data);
            if (data.type === 'session_expired') {
              showToast('Waktu ujian telah berakhir!');
              submitExamSession();
            }
          } catch {}
        };
      } catch (e) {}
    }

    // Render Subjects and Majors
    function renderSelectionGrids() {
      const dashGrid = document.getElementById('dashboardSubjectsGrid');
      const selSubGrid = document.getElementById('selectSubjectsGrid');
      const selMajGrid = document.getElementById('selectMajorsGrid');

      dashGrid.innerHTML = '';
      selSubGrid.innerHTML = '';
      selMajGrid.innerHTML = '';

      appConfig.subjects.forEach(s => {
        // Dashboard card
        const card1 = document.createElement('div');
        card1.className = 'select-card';
        card1.innerHTML = \`
          <div class="card-top">
            <div class="card-icon">\${s.icon}</div>
            <div class="card-tag">\${s.code}</div>
          </div>
          <h4>\${s.name}</h4>
          <p>\${s.description}</p>
          <div class="card-footer">
            <span>⏱️ \${s.defaultDurationMinutes} Menit</span>
            <span style="color:#38bdf8;font-weight:700;">Uji Sekarang ➔</span>
          </div>
        \`;
        card1.onclick = () => {
          selectedSubject = s.id;
          switchView('exam-select');
          highlightSelectedCards();
        };
        dashGrid.appendChild(card1);

        // Selection card
        const card2 = document.createElement('div');
        card2.className = 'select-card ' + (selectedSubject === s.id ? 'selected' : '');
        card2.id = 'sub_card_' + s.id;
        card2.innerHTML = \`
          <div class="card-top">
            <div class="card-icon">\${s.icon}</div>
            <div class="card-tag">\${s.code}</div>
          </div>
          <h4>\${s.name}</h4>
          <p>\${s.description}</p>
          <div class="card-footer">
            <span>Standar: \${s.defaultDurationMinutes} Menit</span>
          </div>
        \`;
        card2.onclick = () => {
          selectedSubject = s.id;
          highlightSelectedCards();
        };
        selSubGrid.appendChild(card2);
      });

      appConfig.majors.forEach(m => {
        const mCard = document.createElement('div');
        mCard.className = 'select-card ' + (selectedMajor === m.id ? 'selected' : '');
        mCard.id = 'maj_card_' + m.id;
        mCard.innerHTML = \`
          <div class="card-top">
            <div class="card-icon">\${m.icon}</div>
            <div class="card-tag">\${m.code}</div>
          </div>
          <h4>\${m.name}</h4>
          <p>\${m.description}</p>
        \`;
        mCard.onclick = () => {
          selectedMajor = m.id;
          highlightSelectedCards();
        };
        selMajGrid.appendChild(mCard);
      });
    }

    function highlightSelectedCards() {
      document.querySelectorAll('#selectSubjectsGrid .select-card').forEach(el => el.classList.remove('selected'));
      document.querySelectorAll('#selectMajorsGrid .select-card').forEach(el => el.classList.remove('selected'));

      const activeSub = document.getElementById('sub_card_' + selectedSubject);
      if (activeSub) activeSub.classList.add('selected');

      const activeMaj = document.getElementById('maj_card_' + selectedMajor);
      if (activeMaj) activeMaj.classList.add('selected');
    }

    // Stats Loader
    async function loadUserStats() {
      try {
        const res = await fetch('/api/tka/history?user=' + encodeURIComponent(CURRENT_USER));
        const data = await res.json();
        document.getElementById('statHighestScore').innerText = data.highestScore || 0;
        document.getElementById('statLatestScore').innerText = data.latestScore || 0;
        document.getElementById('statAverageScore').innerText = data.averageScore || 0;
        document.getElementById('statTotalExams').innerText = data.totalExams || 0;
      } catch {}
    }

    // Start New Exam
    async function startNewExamSession() {
      const useFixture = document.getElementById('chkUseFixture').checked;
      const btn = document.getElementById('btnStartExam');
      btn.disabled = true;
      btn.innerText = 'Menyiapkan Sesi Ujian...';

      try {
        const res = await fetch('/api/tka/session/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: CURRENT_USER,
            subjectId: selectedSubject,
            majorId: selectedMajor,
            allowFixture: useFixture
          })
        });

        const data = await res.json();
        btn.disabled = false;
        btn.innerText = '🚀 Mulai Kerjakan Ujian Sekarang';

        if (data.isEmptyBank) {
          alert('⚠️ ' + data.message + '\\n\\nTips: Centang kotak "Gunakan Data Uji Teknis" untuk mencoba sistem dengan bank soal pengujian.');
          return;
        }

        if (data.error) {
          alert('Error: ' + data.error);
          return;
        }

        activeSession = data;
        localStorage.setItem('tka_active_session_' + CURRENT_USER, activeSession.sessionId);
        currentQuestionIndex = 0;
        startExamRunner();
      } catch (err) {
        btn.disabled = false;
        btn.innerText = '🚀 Mulai Kerjakan Ujian Sekarang';
        alert('Gagal membuat sesi ujian. Pastikan server aktif.');
      }
    }

    // Resume Existing Session on Refresh
    async function resumeSession(sessionId) {
      try {
        const res = await fetch('/api/tka/session/' + sessionId + '?user=' + encodeURIComponent(CURRENT_USER));
        const data = await res.json();
        if (data.sessionId && data.status === 'in_progress') {
          activeSession = data;
          currentQuestionIndex = 0;
          startExamRunner();
          showToast('Melanjutkan sesi ujian aktif.');
        } else {
          localStorage.removeItem('tka_active_session_' + CURRENT_USER);
        }
      } catch {
        localStorage.removeItem('tka_active_session_' + CURRENT_USER);
      }
    }

    // Exam Runner Controller
    function startExamRunner() {
      switchView('exam-runner');
      document.getElementById('runnerSubjectTitle').innerText = activeSession.subjectName;
      document.getElementById('runnerMajorBadge').innerText = 'Jurusan: ' + (activeSession.majorName || 'Umum');

      startTimer(activeSession.expiresAt);
      renderPalette();
      renderCurrentQuestion();
    }

    // Timer Loop
    function startTimer(expiresAt) {
      if (timerInterval) clearInterval(timerInterval);

      function update() {
        const remainMs = Math.max(0, expiresAt - Date.now());
        const totalSec = Math.floor(remainMs / 1000);
        const mins = Math.floor(totalSec / 60);
        const secs = totalSec % 60;

        const box = document.getElementById('timerBox');
        document.getElementById('timerText').innerText = 
          String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');

        if (mins < 5) box.classList.add('warning');
        else box.classList.remove('warning');

        if (remainMs <= 0) {
          clearInterval(timerInterval);
          alert('Waktu ujian telah habis! Ujian akan otomatis dikumpulkan.');
          submitExamSession();
        }
      }

      update();
      timerInterval = setInterval(update, 1000);
    }

    // Render Question & Options
    function renderCurrentQuestion() {
      const q = activeSession.clientQuestions[currentQuestionIndex];
      if (!q) return;

      document.getElementById('questionNumberTag').innerText = \`Soal No. \${currentQuestionIndex + 1} dari \${activeSession.clientQuestions.length}\`;

      const passageEl = document.getElementById('questionPassage');
      if (q.passage) {
        passageEl.innerText = q.passage;
        passageEl.style.display = 'block';
      } else {
        passageEl.style.display = 'none';
      }

      // Question Image
      const imgWrap = document.getElementById('questionImgWrap');
      const imgEl = document.getElementById('questionImg');
      if (imgWrap && imgEl) {
        if (q.imageUrl) {
          imgEl.src = q.imageUrl;
          imgWrap.style.display = 'block';
        } else {
          imgWrap.style.display = 'none';
          imgEl.removeAttribute('src');
        }
      }

      document.getElementById('questionText').innerText = q.question;

      // Render Options
      const optList = document.getElementById('optionsList');
      optList.innerHTML = '';

      const currentAnswer = activeSession.userAnswers[q.id];

      if (q.type === 'category' && Array.isArray(q.statements) && q.statements.length > 0) {
        // Category / Statement Evaluation Matrix
        const catBox = document.createElement('div');
        catBox.style.cssText = 'display:flex; flex-direction:column; gap:12px; width:100%;';
        const userCat = (typeof currentAnswer === 'object' && currentAnswer !== null) ? currentAnswer : {};

        q.statements.forEach((stmt, sIdx) => {
          const sKey = stmt.id !== undefined ? String(stmt.id) : String(sIdx);
          const chosen = userCat[sKey];

          const row = document.createElement('div');
          row.style.cssText = 'background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-md); padding:14px; display:flex; flex-direction:column; gap:10px;';
          row.innerHTML = \`
            <div style="font-size:0.95rem; line-height:1.5; color:#f8fafc;"><b style="color:#38bdf8;">\${sIdx + 1}.</b> \${stmt.text}</div>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn \${chosen === 'Benar' ? 'btn-primary' : 'btn-secondary'}" style="flex:1; padding:8px 12px; font-weight:700;" id="btn_stmt_\${sKey}_benar">✓ Benar</button>
              <button type="button" class="btn \${chosen === 'Salah' ? 'btn-danger' : 'btn-secondary'}" style="flex:1; padding:8px 12px; font-weight:700;" id="btn_stmt_\${sKey}_salah">✗ Salah</button>
            </div>
          \`;

          row.querySelector('#btn_stmt_' + sKey + '_benar').onclick = () => {
            userCat[sKey] = 'Benar';
            selectOption(q.id, { ...userCat });
          };
          row.querySelector('#btn_stmt_' + sKey + '_salah').onclick = () => {
            userCat[sKey] = 'Salah';
            selectOption(q.id, { ...userCat });
          };

          catBox.appendChild(row);
        });
        optList.appendChild(catBox);
      } else if (q.type === 'complex') {
        // Complex Choice (Multi-select)
        const userComp = Array.isArray(currentAnswer) ? currentAnswer : (typeof currentAnswer === 'string' ? currentAnswer.split('') : []);
        (q.options || []).forEach(opt => {
          const isSelected = userComp.includes(opt.id);
          const optEl = document.createElement('div');
          optEl.className = 'option-item ' + (isSelected ? 'selected' : '');
          optEl.innerHTML = \`
            <div class="option-circle" style="border-radius:6px; font-size:1rem;">\${isSelected ? '☑' : opt.id}</div>
            <div class="option-content">\${opt.text}</div>
          \`;
          optEl.onclick = () => {
            let nextAns = [...userComp];
            if (nextAns.includes(opt.id)) {
              nextAns = nextAns.filter(x => x !== opt.id);
            } else {
              nextAns.push(opt.id);
              nextAns.sort();
            }
            selectOption(q.id, nextAns);
          };
          optList.appendChild(optEl);
        });
      } else {
        // Single Choice
        (q.options || []).forEach(opt => {
          const isSelected = currentAnswer === opt.id;
          const optEl = document.createElement('div');
          optEl.className = 'option-item ' + (isSelected ? 'selected' : '');
          optEl.innerHTML = \`
            <div class="option-circle">\${opt.id}</div>
            <div class="option-content">\${opt.text}</div>
          \`;
          optEl.onclick = () => selectOption(q.id, opt.id);
          optList.appendChild(optEl);
        });
      }

      // Update Flag button state
      const isFlagged = activeSession.flaggedQuestions.includes(String(q.id));
      document.getElementById('flagBtnText').innerText = isFlagged ? 'Hapus Ragu-ragu' : 'Tandai Ragu-ragu';

      // Update Nav buttons
      document.getElementById('btnPrevQuestion').disabled = currentQuestionIndex === 0;
      document.getElementById('btnNextQuestion').disabled = currentQuestionIndex === activeSession.clientQuestions.length - 1;

      renderPalette();
    }

    // Select Option & Sync
    async function selectOption(qId, optId) {
      activeSession.userAnswers[qId] = optId;
      renderCurrentQuestion();

      // Sync ke backend
      try {
        await fetch(\`/api/tka/session/\${activeSession.sessionId}/answer\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: CURRENT_USER,
            questionId: qId,
            selectedOption: optId
          })
        });
      } catch {}
    }

    // Toggle Flag Ragu-Ragu
    async function toggleFlagCurrentQuestion() {
      if (!activeSession) return;
      const q = activeSession.clientQuestions[currentQuestionIndex];
      if (!q) return;
      const qStr = String(q.id);
      const isCurrentlyFlagged = activeSession.flaggedQuestions.includes(qStr);
      const willBeFlagged = !isCurrentlyFlagged;

      if (isCurrentlyFlagged) {
        activeSession.flaggedQuestions = activeSession.flaggedQuestions.filter(id => id !== qStr);
      } else {
        if (!activeSession.flaggedQuestions.includes(qStr)) {
          activeSession.flaggedQuestions.push(qStr);
        }
      }

      // Update UI without full re-render to avoid flicker
      const flagBtn = document.getElementById('flagBtnText');
      if (flagBtn) flagBtn.innerText = willBeFlagged ? 'Hapus Ragu-ragu' : 'Tandai Ragu-ragu';
      renderPalette();

      try {
        await fetch(\`/api/tka/session/\${activeSession.sessionId}/answer\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: CURRENT_USER,
            questionId: q.id,
            isFlagged: willBeFlagged
          })
        });
      } catch {}
    }

    // Navigation
    function navigateQuestion(delta) {
      if (_navigating) return; // prevent double-fire
      _navigating = true;
      setTimeout(() => { _navigating = false; }, 350);

      const nextIdx = currentQuestionIndex + delta;
      if (nextIdx >= 0 && nextIdx < activeSession.clientQuestions.length) {
        currentQuestionIndex = nextIdx;
        renderCurrentQuestion();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function jumpToQuestion(idx) {
      if (idx >= 0 && idx < activeSession.clientQuestions.length) {
        currentQuestionIndex = idx;
        renderCurrentQuestion();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    // Palette Render
    function renderPalette() {
      const grid = document.getElementById('paletteGrid');
      grid.innerHTML = '';

      activeSession.clientQuestions.forEach((q, idx) => {
        const isAnswered = activeSession.userAnswers[q.id] !== undefined;
        const isFlagged = activeSession.flaggedQuestions.includes(String(q.id));
        const isCurrent = idx === currentQuestionIndex;

        let statusClass = '';
        if (isFlagged) statusClass = 'flagged';
        else if (isAnswered) statusClass = 'answered';

        const btn = document.createElement('button');
        btn.className = \`palette-btn \${statusClass} \${isCurrent ? 'current' : ''}\`;
        btn.innerText = idx + 1;
        btn.onclick = () => jumpToQuestion(idx);
        grid.appendChild(btn);
      });
    }

    // Submission Confirmation Modal
    function openSubmitConfirmModal() {
      const total = activeSession.clientQuestions.length;
      const answered = Object.keys(activeSession.userAnswers).length;
      const flagged = activeSession.flaggedQuestions.length;
      const remaining = total - answered;

      document.getElementById('modalSummaryText').innerHTML = 
        \`Ringkasan pengerjaan Anda:<br><br>\` +
        \`• <b>Total Soal</b>: \${total}<br>\` +
        \`• <b>Sudah Dijawab</b>: \${answered}<br>\` +
        \`• <b>Ragu-ragu</b>: \${flagged}<br>\` +
        \`• <b>Belum Dijawab</b>: <span style="color:#f87171;">\${remaining}</span><br><br>\` +
        \`Setelah dikumpulkan, jawaban tidak dapat diubah kembali.\`;

      document.getElementById('submitModal').classList.add('active');
    }

    function closeSubmitConfirmModal() {
      document.getElementById('submitModal').classList.remove('active');
    }

    async function confirmSubmitExam() {
      closeSubmitConfirmModal();
      await submitExamSession();
    }

    // Submit Action
    async function submitExamSession() {
      if (!activeSession) return;
      if (timerInterval) clearInterval(timerInterval);

      try {
        const res = await fetch(\`/api/tka/session/\${activeSession.sessionId}/submit\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: CURRENT_USER })
        });

        const data = await res.json();
        if (data.result) {
          localStorage.removeItem('tka_active_session_' + CURRENT_USER);
          activeSession = null;
          showResultView(data.result);
        } else {
          alert(data.error || 'Gagal mengumpulkan ujian.');
        }
      } catch (e) {
        alert('Gagal menghubungkan ke server untuk pengumpulan nilai.');
      }
    }

    // Show Result View
    function showResultView(result) {
      switchView('result');
      document.getElementById('resultScore').innerText = result.score;
      document.getElementById('resultTotalQuestions').innerText = result.totalQuestions;
      document.getElementById('resultCorrectCount').innerText = result.correctCount;
      document.getElementById('resultIncorrectCount').innerText = result.incorrectCount;
      document.getElementById('resultBlankCount').innerText = result.blankCount;

      document.getElementById('resultTitle').innerText = \`Hasil Ujian: \${result.subjectName}\`;
      document.getElementById('resultSubtitle').innerText = \`Jurusan: \${result.majorName || 'Umum'} · Waktu: \${result.timeSpentMinutes} Menit\`;

      // Render Details Review
      const listEl = document.getElementById('resultDetailsList');
      listEl.innerHTML = '';

      if (Array.isArray(result.details)) {
        result.details.forEach((d, idx) => {
          const item = document.createElement('div');
          item.className = 'question-card';
          const isCorrect = d.status === 'correct';
          const isBlank = d.status === 'blank';

          const color = isCorrect ? '#34d399' : isBlank ? '#94a3b8' : '#f87171';
          const badgeText = isCorrect ? 'BENAR (+1)' : isBlank ? 'KOSONG (0)' : 'SALAH (0)';

          item.innerHTML = \`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <span style="font-weight:800;color:var(--primary);">Nomor \${idx + 1}</span>
              <span style="background:\${color}22;color:\${color};border:1px solid \${color};padding:4px 10px;border-radius:6px;font-size:0.75rem;font-weight:700;">\${badgeText}</span>
            </div>
            <p style="font-size:0.95rem;font-weight:600;margin-bottom:14px;line-height:1.5;">\${d.questionId}</p>
            <div style="background:rgba(255,255,255,0.03);padding:12px;border-radius:8px;font-size:0.85rem;margin-bottom:10px;">
              <b>Jawaban Anda:</b> <span style="color:\${color};font-weight:700;">\${d.userAnswer}</span> | 
              <b>Kunci Jawaban:</b> <span style="color:#34d399;font-weight:700;">\${d.correctAnswer}</span>
            </div>
            <div style="font-size:0.85rem;color:var(--text-muted);line-height:1.5;">
              <b>Pembahasan:</b> \${d.explanation}
            </div>
          \`;
          listEl.appendChild(item);
        });
      }
    }

    // Load History
    async function loadHistory() {
      const container = document.getElementById('historyTableContainer');
      try {
        const res = await fetch('/api/tka/history?user=' + encodeURIComponent(CURRENT_USER));
        const data = await res.json();
        const history = data.history || [];

        if (history.length === 0) {
          container.innerHTML = \`
            <div class="empty-state">
              <div class="empty-icon">📭</div>
              <h4>Belum Ada Riwayat Ujian</h4>
              <p>Anda belum pernah menyelesaikan ujian TKA. Mulai ujian sekarang untuk mencatat pencapaian akademik Anda.</p>
              <button class="btn btn-primary" onclick="switchView('exam-select')">Mulai Ujian</button>
            </div>
          \`;
          return;
        }

        let html = \`
          <table class="history-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Mata Pelajaran</th>
                <th>Jurusan</th>
                <th>Benar/Total</th>
                <th>Nilai</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
        \`;

        history.forEach(h => {
          const dateStr = new Date(h.submittedAt).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
          });
          html += \`
            <tr>
              <td>\${dateStr}</td>
              <td style="font-weight:700;">\${h.subjectName}</td>
              <td>\${h.majorName || '-'}</td>
              <td>\${h.correctCount} / \${h.totalQuestions}</td>
              <td style="font-weight:800;color:#38bdf8;font-size:1rem;">\${h.score}</td>
              <td>
                <button class="btn btn-secondary" style="padding:6px 12px;font-size:0.75rem;" onclick="viewResultDetail('\${h.id}')">Detail</button>
              </td>
            </tr>
          \`;
        });

        html += '</tbody></table>';
        container.innerHTML = html;
      } catch {
        container.innerHTML = '<p style="color:#f87171;">Gagal memuat riwayat ujian.</p>';
      }
    }

    async function viewResultDetail(resultId) {
      try {
        const res = await fetch(\`/api/tka/result/\${resultId}?user=\${encodeURIComponent(CURRENT_USER)}\`);
        const data = await res.json();
        if (data && data.score !== undefined) {
          showResultView(data);
        } else {
          alert('Tidak dapat membuka rincian nilai ini.');
        }
      } catch {
        alert('Gagal mengambil detail ujian.');
      }
    }

    // Start
    window.addEventListener('DOMContentLoaded', initApp);
  </script>
</body>
</html>`;
}
