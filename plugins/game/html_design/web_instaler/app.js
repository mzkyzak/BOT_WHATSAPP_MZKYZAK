// app.js - APKStore Logic & Interactions

// ── STATE ──
let currentCategory = 'All';
let searchQuery = '';
let activeDownloads = {};
let currentAppId = null;
let selectedRating = 0;
let appRatings = {};         // { appId: { avg, count, dist } }
let appDownloads = {};       // { appId: downloads }
let ratingListeners = {};    // listener untuk card rating (all apps)
let modalCommentUnsub = null; // listener komentar di modal (1 app)
let showDescriptions = true;

function toggleAppDescriptions(show) {
  showDescriptions = show;
  const descs = document.querySelectorAll('.app-card-desc');
  descs.forEach(d => {
    d.style.display = show ? '-webkit-box' : 'none';
  });
}

// ── 3D BRUTAL STARS CANVAS ENGINE ──
function initBrutalStarsCanvas() {
  const canvas = document.getElementById('brutalStarsCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let width = window.innerWidth;
  let height = window.innerHeight;

  canvas.width = width;
  canvas.height = height;

  const numStars = 600;
  const stars = [];
  const colors = ['#00ff66', '#ff003c', '#00ffff', '#ffb700', '#3b82f6', '#ffffff'];

  let targetSpeedMultiplier = 1;
  let speedMultiplier = 1;

  for (let i = 0; i < numStars; i++) {
    stars.push({
      x: Math.random() * width * 2 - width,
      y: Math.random() * height * 2 - height,
      z: Math.random() * width,
      size: Math.random() * 1.3 + 0.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 6 + 1.5
    });
  }

  window.addEventListener('scroll', () => {
    targetSpeedMultiplier = 2.0;
    clearTimeout(window._scrollSpeedTimeout);
    window._scrollSpeedTimeout = setTimeout(() => {
      targetSpeedMultiplier = 1;
    }, 250);
  });

  const render = () => {
    speedMultiplier += (targetSpeedMultiplier - speedMultiplier) * 0.08;

    ctx.fillStyle = 'rgba(8, 12, 20, 0.35)';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    stars.forEach(star => {
      const prevZ = star.z;
      star.z -= star.speed * speedMultiplier * 1.1;

      if (star.z <= 0) {
        star.z = width;
        star.x = Math.random() * width * 2 - width;
        star.y = Math.random() * height * 2 - height;
      }

      const px = (star.x / star.z) * width + cx;
      const py = (star.y / star.z) * height + cy;
      const prevPx = (star.x / prevZ) * width + cx;
      const prevPy = (star.y / prevZ) * height + cy;
      const pSize = star.size * (width / star.z) * 1.1;

      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        ctx.beginPath();
        ctx.moveTo(prevPx, prevPy);
        ctx.lineTo(px, py);
        ctx.lineWidth = Math.min(pSize, 3.5);
        ctx.strokeStyle = star.color;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    });

    animationFrameId = requestAnimationFrame(render);
  };

  render();

  window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  });
}

// ── CYBER HACKER PRELOADER ENGINE (4 DETIK BERTAHAP) ──
function initHackerPreloader() {
  const preloader = document.getElementById('hackerPreloader');
  const fill = document.getElementById('preloaderFill');
  const percent = document.getElementById('preloaderPercent');
  const status = document.getElementById('preloaderStatus');

  if (!preloader) return;

  const logs = [
    "> SABAR SEDANG MEMASUKIN MZKYZAK WEB APK...",
    "> MEMUAT MODUL MALWARE & AKTIVITAS...",
    "> DEVELOPER: MZKYZAK✌️🔥🔥🔥...",
    "> MENGHUBUNGKAN FIRESTORE CLOUD DATABASE...",
    "> MEMERIKSA INTEGRITAS SERTIFIKAT DIGITAL...",
    "> SISTEM SIAP! SELAMAT DATANG DI APK STORE MZKYZAK."
  ];

  let currentPercent = 0;
  let logIdx = 0;
  const startTime = Date.now();
  const duration = 4000; // 4 Detik Persis

  const timer = setInterval(() => {
    const elapsed = Date.now() - startTime;
    currentPercent = Math.min(100, Math.floor((elapsed / duration) * 100));

    if (fill) fill.style.width = currentPercent + '%';
    if (percent) percent.textContent = currentPercent + '%';

    const logStage = Math.floor((currentPercent / 100) * (logs.length - 1));
    if (logStage > logIdx && logStage < logs.length) {
      logIdx = logStage;
      if (status) status.textContent = logs[logIdx];
    }

    if (currentPercent >= 100) {
      clearInterval(timer);
      if (status) status.textContent = "> SISTEM ONLINE. SELAMAT DATANG OPERATOR!";
      setTimeout(() => {
        preloader.classList.add('loaded');
        setTimeout(() => {
          preloader.style.display = 'none';
        }, 800);
      }, 500);
    }
  }, 40);
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  initHackerPreloader();
  initBrutalStarsCanvas();
  initSiteConfig();
  initTabs();
  renderCategories();
  renderApps();
  initSearch();
  animateCounter('stat-apps', appsData.length);
  // Mulai listen rating & unduhan real-time dari Firestore
  initRealtimeRatings();
  initRealtimeDownloads();
});

// ── SITE CONFIG ──
function initSiteConfig() {
  document.title = `${siteConfig.siteName} - ${siteConfig.tagline}`;
  const heroDesc = document.getElementById('hero-desc');
  if (heroDesc) heroDesc.textContent = siteConfig.description;
  const footerCopy = document.getElementById('footer-copy');
  if (footerCopy) {
    const year = new Date().getFullYear();
    footerCopy.innerHTML = `&copy; ${year} ${siteConfig.siteName}. All rights reserved.`;
  }
}

// ── TABS ──
function initTabs() {
  const tabs = document.querySelectorAll('.nav-btn[data-tab]');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active-tab'));
      tab.classList.add('active-tab');
      handleTabSwitch(tab.dataset.tab);
    });
  });
}

function handleTabSwitch(tab) {
  if (tab === 'apps') {
    selectCategory('All');
  } else if (tab === 'activity') {
    selectCategory('Aktivitas');
  } else if (tab === 'malware') {
    selectCategory('Malware');
  }
}

// ── COUNTER ANIMATION ──
function animateCounter(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.ceil(target / 40);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current + '+';
    if (current >= target) clearInterval(timer);
  }, 30);
}

// ── CATEGORIES ──
function renderCategories() {
  const bar = document.getElementById('categoriesBar');
  if (!bar) return;
  bar.innerHTML = '';
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'cat-btn' + (cat === currentCategory ? ' active' : '');
    btn.textContent = cat === 'All' ? '🌐 Semua' : getCatEmoji(cat) + ' ' + cat;
    btn.onclick = () => selectCategory(cat);
    bar.appendChild(btn);
  });
}

function getCatEmoji(cat) {
  const map = { Malware: '🦠', Aktivitas: '📊' };
  return map[cat] || '📦';
}

function selectCategory(cat) {
  currentCategory = cat;
  renderCategories();
  renderApps();
  const title = document.getElementById('gridTitle');
  if (title) {
    title.innerHTML = cat === 'All'
      ? 'Semua <span>Aplikasi</span>'
      : `Kategori <span>${cat}</span>`;
  }
  // Sync top nav active tab
  const tabs = document.querySelectorAll('.nav-btn[data-tab]');
  tabs.forEach(t => {
    t.classList.remove('active-tab');
    if ((cat === 'All' && t.dataset.tab === 'apps') ||
        (cat === 'Aktivitas' && t.dataset.tab === 'activity') ||
        (cat === 'Malware' && t.dataset.tab === 'malware')) {
      t.classList.add('active-tab');
    }
  });
}

// ── FILTER ──
function getFilteredApps() {
  return appsData.filter(app => {
    const matchCat = currentCategory === 'All' || app.category === currentCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch = !q
      || app.name.toLowerCase().includes(q)
      || app.developer.toLowerCase().includes(q)
      || app.category.toLowerCase().includes(q)
      || (app.tags && app.tags.some(t => t.includes(q)));
    return matchCat && matchSearch;
  });
}

// ── RENDER APPS ──
function renderApps() {
  const grid = document.getElementById('appsGrid');
  const noResults = document.getElementById('no-results');
  const countEl = document.getElementById('appCount');
  if (!grid) return;

  const apps = getFilteredApps();
  if (countEl) countEl.textContent = `${apps.length} aplikasi`;

  if (apps.length === 0) {
    grid.innerHTML = '';
    if (noResults) noResults.style.display = 'block';
    return;
  }

  if (noResults) noResults.style.display = 'none';
  grid.innerHTML = '';

  apps.forEach((app, i) => {
    const card = createAppCard(app);
    card.style.animationDelay = `${i * 50}ms`;
    card.style.animation = 'fadeUp .35s ease forwards';
    card.style.opacity = '0';
    grid.appendChild(card);
  });

  if (!document.getElementById('fadeUpStyle')) {
    const style = document.createElement('style');
    style.id = 'fadeUpStyle';
    style.textContent = '@keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }';
    document.head.appendChild(style);
  }
}

// ── CREATE CARD ──
function createAppCard(app) {
  const card = document.createElement('div');
  card.className = 'app-card';
  card.onclick = () => openModal(app);
  card.dataset.appId = app.id;

  const ratingData = getAppRatingData(app.id);
  const avg = ratingData.avg || 0;
  const count = ratingData.count || 0;

  // Rating bersih: jika rating == 0 tampilkan 'Belum ada rating', bukan bintang kosong yang ramai
  let ratingHTML = '';
  if (avg > 0 && count > 0) {
    ratingHTML = `<div class="info-item rating-active" data-rating-target="${app.id}">
      <i class="fa-solid fa-star"></i> <span class="rating-val">${avg.toFixed(1)}</span> <span class="rating-count">(${count})</span>
    </div>`;
  } else {
    ratingHTML = `<div class="info-item rating-empty" data-rating-target="${app.id}">
      <i class="fa-regular fa-star"></i> <span>Belum ada rating</span>
    </div>`;
  }

  const dlCount = getAppDownloads(app.id);
  const dlFormatted = dlCount === 0 ? '0 download' : formatNumber(dlCount) + ' download';

  const iconHTML = app.icon
    ? `<img class="app-icon" src="${app.icon}" alt="${app.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">` +
    `<div class="app-icon-fallback" style="display:none">${app.name.charAt(0)}</div>`
    : `<div class="app-icon-fallback">${app.name.charAt(0)}</div>`;

  const cardTagsHTML = app.tags && app.tags.length > 0
    ? `<div class="app-card-tags">${app.tags.map(t => `<span class="tag-pill">#${escapeHtml(t)}</span>`).join('')}</div>`
    : '';

  card.innerHTML = `
    <div class="app-card-header">
      ${iconHTML}
      <div class="app-title-wrap">
        <div class="app-name">${escapeHtml(app.name)}</div>
        <div class="app-developer">${escapeHtml(app.developer)}</div>
        <span class="app-badge">${escapeHtml(app.category)}</span>
      </div>
    </div>
    <div class="app-card-desc" style="display: ${showDescriptions ? '-webkit-box' : 'none'}">${escapeHtml(app.description)}</div>
    ${cardTagsHTML}
    <div class="app-card-meta">
      ${ratingHTML}
      <div class="info-item"><i class="fa-solid fa-download"></i> <span id="cardDownloads-${app.id}">${dlFormatted}</span></div>
      <div class="info-item"><i class="fa-solid fa-hard-drive"></i> ${app.size}</div>
    </div>
    <div class="app-card-actions">
      <button class="btn-download" id="btn-${app.id}" onclick="handleDownload(event, ${app.id})">
        <i class="fa-solid fa-download"></i> Download APK
      </button>
      <button class="btn-card-share" onclick="shareCard(event, '${escapeHtml(app.name)}', ${app.id})" title="Bagikan ${escapeHtml(app.name)}">
        <i class="fa-solid fa-share-nodes"></i>
      </button>
    </div>
    <div class="progress-wrap" id="progress-${app.id}">
      <div class="progress-bar"><div class="progress-fill" id="fill-${app.id}"></div></div>
      <div class="progress-text" id="ptext-${app.id}">0%</div>
    </div>
  `;
  return card;
}

// ── STARS HTML ──
function getStarHTML(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) html += '<i class="fa-solid fa-star"></i>';
    else if (rating >= i - 0.5) html += '<i class="fa-solid fa-star-half-stroke"></i>';
    else html += '<i class="fa-regular fa-star"></i>';
  }
  return `<span class="stars">${html}</span>`;
}

// ── RATING & DOWNLOAD HELPERS ──
function getAppRatingData(appId) {
  const data = appRatings[appId];
  if (data && typeof data.avg === 'number') return data;
  return { avg: 0, count: 0, dist: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
}

function getAppDownloads(appId) {
  return appDownloads[appId] || 0;
}

function formatNumber(num) {
  if (!num || num <= 0) return '0';
  if (num >= 1000000000) return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return num.toString();
}

// ── DEVICE ACCOUNT ID HELPER (1 AKUN / 1 PERANGKAT UNIQUE) ──
function getDeviceId() {
  let devId = localStorage.getItem('apkstore_device_account_id');
  if (!devId) {
    devId = 'acc_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
    try { localStorage.setItem('apkstore_device_account_id', devId); } catch (e) { }
  }
  return devId;
}

// ── DOWNLOAD COOLDOWN HELPERS (1 AKUN PER HARI PER APLIKASI) ──
function checkDownloadCooldown(appId) {
  const devId = getDeviceId();
  const key = `apkstore_dl_time_${devId}_${appId}`;
  const lastTime = localStorage.getItem(key) || localStorage.getItem(`apkstore_dl_time_${appId}`);
  if (!lastTime) return { allowed: true };

  const now = Date.now();
  const diff = now - parseInt(lastTime, 10);
  const oneDayMs = 24 * 60 * 60 * 1000; // 24 jam (86.400.000 ms)

  if (diff < oneDayMs) {
    const remainingMs = oneDayMs - diff;
    const hours = Math.floor(remainingMs / (1000 * 60 * 60));
    const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    const timeStr = hours > 0 ? `${hours} jam ${minutes} menit` : `${minutes} menit`;
    return {
      allowed: false,
      remainingText: timeStr
    };
  }

  return { allowed: true };
}

function recordDownloadTime(appId) {
  const devId = getDeviceId();
  const key = `apkstore_dl_time_${devId}_${appId}`;
  const nowStr = Date.now().toString();
  try {
    localStorage.setItem(key, nowStr);
    localStorage.setItem(`apkstore_dl_time_${appId}`, nowStr);
  } catch (e) { }
}

// ── DOWNLOAD ──
function handleDownload(e, appId) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (activeDownloads[appId]) return;

  const app = appsData.find(a => a.id === appId);
  if (!app) return;

  // Cek Peringatan Download 1 Hari sekali per aplikasi
  const cooldown = checkDownloadCooldown(appId);
  if (!cooldown.allowed) {
    const template = (typeof siteConfig !== 'undefined' && siteConfig.cooldownMessage)
      ? siteConfig.cooldownMessage
      : "⚠️ Peringatan: Kamu sudah mengunduh {appName}! Download hanya diizinkan 1x sehari. Kamu bisa mengunduh ulang dalam {time}.";

    const msg = template
      .replace(/\{appName\}/g, app.name)
      .replace(/\{time\}/g, cooldown.remainingText);

    showToast(msg, 'info');
    return;
  }

  // Simpan timestamp download hari ini
  recordDownloadTime(appId);

  // Increment jumlah unduhan secara REAL-TIME di Firestore Cloud DB
  if (window.db) {
    const docRef = window.db.collection('apps').doc(String(appId));
    docRef.set({
      downloads: firebase.firestore.FieldValue.increment(1)
    }, { merge: true }).then(() => {
      console.log(`✅ Firestore OK: apps/${appId} downloads +1`);
    }).catch(err => {
      console.error(`❌ Firestore GAGAL apps/${appId}:`, err.code, err.message);
      showToast(`❌ Gagal simpan ke cloud: ${err.code || err.message}`, 'info');
    });
  } else {
    console.warn('⚠️ window.db = null — Firebase tidak terhubung!');
    showToast('⚠️ Firebase tidak terhubung!', 'info');
  }

  const btn = document.getElementById(`btn-${appId}`);
  const progressWrap = document.getElementById(`progress-${appId}`);
  const fill = document.getElementById(`fill-${appId}`);
  const ptext = document.getElementById(`ptext-${appId}`);
  if (!btn || !progressWrap || !fill || !ptext) return;

  activeDownloads[appId] = true;
  btn.classList.add('downloading');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengunduh...';
  progressWrap.classList.add('show');
  showToast(`Memulai download ${app.name}...`, 'info');

  simulateDownload(fill, ptext, 0, () => {
    btn.classList.remove('downloading');
    btn.classList.add('done');
    btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Selesai!';
    progressWrap.classList.remove('show');
    activeDownloads[appId] = false;
    showToast(`${app.name} berhasil didownload!`, 'success');

    if (app.apkUrl && app.apkUrl !== '#') {
      const a = document.createElement('a');
      a.href = app.apkUrl;
      if (app.apkUrl.startsWith('http://') || app.apkUrl.startsWith('https://')) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      } else {
        a.setAttribute('download', '');
      }
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      const fileName = `${app.name.replace(/\s+/g, '_')}_v${app.version}.apk`;
      const dummyContent = `APK Installer Package for ${app.name} (v${app.version})\nDeveloper: ${app.developer}\nPackage Size: ${app.size}\nDownloaded from APKStore.`;
      const blob = new Blob([dummyContent], { type: 'application/vnd.android.package-archive' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    }

    setTimeout(() => {
      btn.classList.remove('done');
      btn.innerHTML = '<i class="fa-solid fa-download"></i> Download APK';
    }, 4000);
  });
}

function simulateDownload(fill, ptext, progress, onDone) {
  if (progress >= 100) { onDone(); return; }
  const increment = Math.random() * 8 + 4;
  progress = Math.min(progress + increment, 100);
  fill.style.width = progress + '%';
  ptext.textContent = Math.round(progress) + '%';
  setTimeout(() => simulateDownload(fill, ptext, progress, onDone), Math.random() * 120 + 60);
}

// ── MODAL ──
function openModal(app) {
  const overlay = document.getElementById('modalOverlay');
  const header = document.getElementById('modalHeader');
  const body = document.getElementById('modalBody');
  if (!overlay || !header || !body) return;

  // Unsubscribe listener komentar modal sebelumnya
  if (modalCommentUnsub) {
    try { modalCommentUnsub(); } catch (e) { }
    modalCommentUnsub = null;
  }

  const ratingData = getAppRatingData(app.id);
  const avg = ratingData.avg;
  const stars = getStarHTML(avg);
  const totalCount = ratingData.count || 0;
  const dist = ratingData.dist || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const dlCount = getAppDownloads(app.id);
  const dlFormatted = formatNumber(dlCount) + ' Unduhan';

  const iconHTML = app.icon
    ? `<img class="modal-icon" src="${app.icon}" alt="${app.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">` +
    `<div class="modal-icon-fallback" style="display:none">${app.name.charAt(0)}</div>`
    : `<div class="modal-icon-fallback">${app.name.charAt(0)}</div>`;

  const tagsHTML = app.tags
    ? app.tags.map(t => `<span class="tag-pill">#${escapeHtml(t)}</span>`).join('')
    : '';

  header.innerHTML = `
    ${iconHTML}
    <div class="modal-title-wrap">
      <div class="modal-title">${app.name}</div>
      <div class="modal-developer">${app.developer}</div>
      <div class="modal-rating" id="modalRatingHeader-${app.id}">
        ${stars}
        <span class="rating-count">${avg > 0 ? avg.toFixed(1) : '0.0'} / 5.0</span>
      </div>
    </div>
    <button class="modal-close" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
  `;

  body.innerHTML = `
    <div class="modal-stats">
      <div class="modal-stat">
        <span class="modal-stat-val">${app.size}</span>
        <span class="modal-stat-key">Ukuran</span>
      </div>
      <div class="modal-stat">
        <span class="modal-stat-val" id="modalDownloads-${app.id}">${dlFormatted}</span>
        <span class="modal-stat-key">Unduhan</span>
      </div>
      <div class="modal-stat">
        <span class="modal-stat-val">v${app.version}</span>
        <span class="modal-stat-key">Versi</span>
      </div>
    </div>

    <p class="modal-desc">${app.description}</p>

    ${tagsHTML ? `<div class="modal-tags">${tagsHTML}</div>` : ''}

    <div class="modal-details">
      <div class="modal-details-title">Informasi Aplikasi</div>
      <div class="detail-row"><span class="key">Kategori</span><span class="val">${app.category}</span></div>
      <div class="detail-row"><span class="key">Developer</span><span class="val">${app.developer}</span></div>
      <div class="detail-row"><span class="key">Versi Terbaru</span><span class="val">${app.version}</span></div>
      <div class="detail-row"><span class="key">Ukuran File</span><span class="val">${app.size}</span></div>
      <div class="detail-row"><span class="key">Min. Android</span><span class="val">Android ${app.minAndroid}+</span></div>
      <div class="detail-row"><span class="key">Diperbarui</span><span class="val">${formatDate(app.updated)}</span></div>
    </div>

    <div class="modal-btn-group">
      <button class="btn-modal-download" onclick="handleModalDownload(${app.id})">
        <i class="fa-solid fa-download"></i> Download APK
      </button>
      <button class="btn-share" onclick="shareApp('${app.name}', ${app.id})" title="Bagikan">
        <i class="fa-solid fa-share-nodes"></i>
      </button>
    </div>

    <!-- KOMENTAR SECTION -->
    <div class="comments-section">
      <div class="comments-title">
        <i class="fa-solid fa-comments"></i> Ulasan &amp; Rating Pengguna
      </div>

      <!-- Ringkasan Rating Real-Time -->
      <div class="rating-summary-container" id="ratingSummary-${app.id}">
        <div class="rating-score-box">
          <div class="rating-score-num" id="summaryScoreNum-${app.id}">${avg > 0 ? avg.toFixed(1) : '0.0'}</div>
          <div class="rating-score-max">/ 5.0</div>
          <div class="rating-score-stars" id="summaryScoreStars-${app.id}">${avg > 0 ? stars : getStarHTML(0)}</div>
          <div class="rating-total-count" id="summaryTotalCount-${app.id}">${totalCount} Ulasan</div>
        </div>
        <div class="rating-bars-list">
          ${[5, 4, 3, 2, 1].map(s => {
    const cnt = dist[s] || 0;
    const pct = totalCount > 0 ? Math.round((cnt / totalCount) * 100) : 0;
    return `
            <div class="rating-bar-row">
              <div class="rating-bar-label">${s} <i class="fa-solid fa-star"></i></div>
              <div class="rating-bar-track">
                <div class="rating-bar-fill" id="barFill-${s}-${app.id}" style="width:${pct}%"></div>
              </div>
              <div class="rating-bar-percent" id="barPct-${s}-${app.id}">${pct}%</div>
            </div>`;
  }).join('')}
        </div>
      </div>

      <!-- Form Kirim Ulasan -->
      <div class="comment-form">
        <div class="comment-inputs">
          <input type="text" id="commentName" placeholder="Nama kamu..." maxlength="32" autocomplete="off" />
        </div>
        <textarea class="comment-textarea" id="commentText" placeholder="Tulis ulasan kamu..." maxlength="400"></textarea>
        <div class="comment-form-footer">
          <div style="display:flex;flex-direction:column;gap:4px;">
            <div style="font-size:.75rem;color:var(--text3)">Pilih rating:</div>
            <div class="comment-rating-pick" id="starPicker">
              <span class="star-pick" data-v="1">★</span>
              <span class="star-pick" data-v="2">★</span>
              <span class="star-pick" data-v="3">★</span>
              <span class="star-pick" data-v="4">★</span>
              <span class="star-pick" data-v="5">★</span>
            </div>
            <div id="ratingHintText" style="font-size:.72rem;color:var(--text3);min-height:14px;"></div>
          </div>
          <button class="btn-submit-comment" id="submitComment" onclick="submitComment(${app.id})">
            <i class="fa-solid fa-paper-plane"></i> Kirim Ulasan
          </button>
        </div>
      </div>

      <!-- Daftar Komentar -->
      <div class="comments-list" id="commentsList-${app.id}">
        <div class="comments-loading"><i class="fa-solid fa-spinner fa-spin"></i> Memuat ulasan...</div>
      </div>
    </div>
  `;

  // Init star picker & state
  selectedRating = 0;
  setTimeout(() => {
    initStarPicker();
    initFormValidation();
  }, 50);

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  currentAppId = app.id;

  // Load komentar real-time (simpan unsubscribe function)
  modalCommentUnsub = loadCommentsRealtime(app.id);
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';

  // Unsubscribe listener komentar modal
  if (modalCommentUnsub) {
    try { modalCommentUnsub(); } catch (e) { }
    modalCommentUnsub = null;
  }

  // Dispatch event modalClosed untuk cleanup interval validation
  window.dispatchEvent(new CustomEvent('modalClosed'));

  currentAppId = null;
}

function closeModalOnOverlay(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}

function handleModalDownload(appId) {
  closeModal();
  setTimeout(() => {
    const app = appsData.find(a => a.id === appId);
    if (app) handleDownload({ stopPropagation: () => { } }, appId);
  }, 300);
}

// ── SHARE ──
function shareCard(e, name, appId) {
  if (e && e.stopPropagation) e.stopPropagation();
  shareApp(name, appId);
}

function shareApp(name, appId) {
  const isWebProtocol = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const origin = (isWebProtocol && window.location.origin && window.location.origin !== 'null')
    ? window.location.origin
    : 'https://apkstore.app';
  const pathname = window.location.pathname || '/';
  const shareUrl = `${origin}${pathname}#app-${appId}`;

  const title = `Download ${name} APK`;
  const text = `Yuk download aplikasi ${name} gratis dan cepat di APKStore!`;

  // PENTING: Chrome akan crash dengan error RESULT_CODE_KILLED_BAD_MESSAGE jika navigator.share dipanggil di protokol file://
  if (isWebProtocol && typeof navigator.share === 'function') {
    try {
      navigator.share({
        title: title,
        text: text,
        url: shareUrl
      }).then(() => {
        showToast('✅ Berhasil membagikan aplikasi!', 'success');
      }).catch((err) => {
        if (err && err.name !== 'AbortError') {
          copyToClipboard(shareUrl, name);
        }
      });
    } catch (err) {
      copyToClipboard(shareUrl, name);
    }
  } else {
    // Pada protokol file:// lokal atau browser tanpa Web Share API, salin link secara aman
    copyToClipboard(shareUrl, name);
  }
}

function copyToClipboard(url, name) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      showToast(`🔗 Link ${name} berhasil disalin!`, 'success');
    }).catch(() => {
      fallbackCopyText(url, name);
    });
  } else {
    fallbackCopyText(url, name);
  }
}

function fallbackCopyText(url, name) {
  const tempInput = document.createElement('input');
  tempInput.value = url;
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand('copy');
    showToast(`🔗 Link ${name} berhasil disalin!`, 'success');
  } catch (e) {
    showToast(`Salin link: ${url}`, 'info');
  }
  document.body.removeChild(tempInput);
}

// ── SEARCH ──
function initSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  let debounceTimer;
  input.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchQuery = e.target.value;
      currentCategory = 'All';
      renderCategories();
      renderApps();
      const title = document.getElementById('gridTitle');
      if (title && searchQuery.trim()) {
        title.innerHTML = `Hasil <span>"${searchQuery}"</span>`;
      } else if (title) {
        title.innerHTML = 'Semua <span>Aplikasi</span>';
      }
    }, 250);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { input.value = ''; searchQuery = ''; renderApps(); }
  });
}

// ── TOAST ──
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'fa-circle-check' : type === 'info' ? 'fa-circle-info' : 'fa-triangle-exclamation';
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut .3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ── KEYBOARD SHORTCUT ──
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    const input = document.getElementById('searchInput');
    if (input) { input.focus(); input.select(); }
  }
  if (e.key === 'Escape') closeModal();
});

// ── UTILS ──
function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatRelativeTime(date) {
  if (!date) return 'Baru saja';
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'Baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)} hari lalu`;
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── STAR PICKER ──
function initStarPicker() {
  const stars = document.querySelectorAll('.star-pick');
  if (!stars.length) return;

  // Reset rating hint text
  const hint = document.getElementById('ratingHintText');
  if (hint) hint.textContent = 'Klik bintang untuk memilih rating (WAJIB)';

  stars.forEach(star => {
    star.addEventListener('mouseover', () => {
      const val = +star.dataset.v;
      highlightStars(val);
      const labels = ['', 'Sangat Buruk', 'Buruk', 'Cukup', 'Bagus', 'Sangat Bagus!'];
      if (hint) hint.textContent = `${val} bintang: ${labels[val] || ''}`;
    });

    star.addEventListener('mouseout', () => {
      highlightStars(selectedRating);
      if (selectedRating === 0) {
        if (hint) hint.textContent = 'Klik bintang untuk memilih rating (WAJIB)';
      } else {
        const labels = ['', 'Sangat Buruk', 'Buruk', 'Cukup', 'Bagus', 'Sangat Bagus!'];
        if (hint) hint.textContent = `${selectedRating} bintang: ${labels[selectedRating] || ''}`;
      }
    });

    star.addEventListener('click', () => {
      selectedRating = +star.dataset.v;
      highlightStars(selectedRating);
      const labels = ['', 'Sangat Buruk', 'Buruk', 'Cukup', 'Bagus', 'Sangat Bagus!'];
      if (hint) hint.textContent = `${selectedRating} bintang: ${labels[selectedRating] || ''}`;
      showToast(`Rating ${selectedRating} bintang dipilih`, 'info');
    });
  });
}

// ── FORM VALIDATION ──
function initFormValidation() {
  const nameEl = document.getElementById('commentName');
  const commentEl = document.getElementById('commentText');
  const hintEl = document.getElementById('ratingHintText');

  if (!nameEl || !commentEl) return;

  // Real-time validation untuk nama
  nameEl.addEventListener('input', () => {
    const name = nameEl.value.trim();
    const charCount = name.length;
    const maxChars = 32;

    if (charCount === 0) {
      nameEl.style.borderColor = '';
      nameEl.style.boxShadow = '';
    } else if (charCount > maxChars) {
      nameEl.style.borderColor = 'var(--accent)';
      nameEl.style.boxShadow = '0 0 0 2px rgba(255, 101, 132, 0.2)';
    } else if (charCount >= 2) {
      nameEl.style.borderColor = 'var(--success)';
      nameEl.style.boxShadow = '0 0 0 2px rgba(34, 197, 94, 0.2)';
    } else {
      nameEl.style.borderColor = 'var(--warning)';
      nameEl.style.boxShadow = '0 0 0 2px rgba(245, 158, 11, 0.2)';
    }
  });

  // Real-time validation untuk komentar
  commentEl.addEventListener('input', () => {
    const comment = commentEl.value.trim();
    const charCount = comment.length;
    const minChars = 10;
    const maxChars = 400;

    if (charCount === 0) {
      commentEl.style.borderColor = '';
      commentEl.style.boxShadow = '';
    } else if (charCount > maxChars) {
      commentEl.style.borderColor = 'var(--accent)';
      commentEl.style.boxShadow = '0 0 0 2px rgba(255, 101, 132, 0.2)';
    } else if (charCount >= minChars) {
      commentEl.style.borderColor = 'var(--success)';
      commentEl.style.boxShadow = '0 0 0 2px rgba(34, 197, 94, 0.2)';
    } else {
      commentEl.style.borderColor = 'var(--warning)';
      commentEl.style.boxShadow = '0 0 0 2px rgba(245, 158, 11, 0.2)';
    }

    // Update character counter
    const charCounter = document.getElementById('charCounter');
    if (!charCounter) {
      const counter = document.createElement('div');
      counter.id = 'charCounter';
      counter.style.fontSize = '0.7rem';
      counter.style.color = 'var(--text3)';
      counter.style.textAlign = 'right';
      counter.style.marginTop = '4px';
      commentEl.parentNode.appendChild(counter);
    }
    document.getElementById('charCounter').textContent = `${charCount}/${maxChars} karakter`;
  });

  // Real-time validation untuk rating
  if (hintEl) {
    const checkRating = () => {
      if (selectedRating === 0) {
        hintEl.style.color = 'var(--text3)';
        hintEl.textContent = 'Klik bintang untuk memilih rating (WAJIB)';
      } else {
        hintEl.style.color = 'var(--success)';
        const labels = ['', 'Sangat Buruk', 'Buruk', 'Cukup', 'Bagus', 'Sangat Bagus!'];
        hintEl.textContent = `✓ Rating ${selectedRating} bintang dipilih: ${labels[selectedRating] || ''}`;
      }
    };

    // Check rating setiap 500ms
    const ratingCheckInterval = setInterval(checkRating, 500);

    // Cleanup interval saat modal ditutup
    window.addEventListener('modalClosed', () => {
      clearInterval(ratingCheckInterval);
    });
  }
}

function highlightStars(val) {
  document.querySelectorAll('.star-pick').forEach(s => {
    s.classList.toggle('active', +s.dataset.v <= val);
  });
}

// ── FIRESTORE HELPERS ──
function getReviewsRefForApp(appId) {
  if (!window.db) return null;
  return window.db.collection('reviews').where('appId', '==', String(appId));
}

// ── FIRESTORE REAL-TIME RATINGS (semua app) ──
function initRealtimeRatings() {
  if (!window.db) {
    console.warn('Firebase tidak terhubung.');
    // Tetap inisialisasi rating data agar UI tidak error
    appsData.forEach(app => {
      appRatings[app.id] = {
        avg: 0,
        count: 0,
        dist: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    });
    return;
  }

  // Cleanup semua listener lama sebelum membuat yang baru
  Object.values(ratingListeners).forEach(unsub => {
    try { unsub(); } catch (e) { }
  });
  ratingListeners = {};

  appsData.forEach(app => {
    const ref = getReviewsRefForApp(app.id);
    if (!ref) return;

    const unsubscribe = ref.onSnapshot(snapshot => {
      if (snapshot.empty) {
        // Belum ada ulasan -> Bintang dan rating mulai dari 0
        appRatings[app.id] = {
          avg: 0,
          count: 0,
          dist: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        };
      } else {
        let totalRating = 0;
        let count = 0;
        let dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

        snapshot.forEach(doc => {
          const data = doc.data();
          if (data.rating && !isNaN(Number(data.rating))) {
            const r = Math.min(5, Math.max(1, Math.round(Number(data.rating))));
            dist[r] = (dist[r] || 0) + 1;
            totalRating += Number(data.rating);
            count++;
          }
        });

        appRatings[app.id] = {
          avg: count > 0 ? totalRating / count : 0,
          count: count,
          dist: dist
        };
      }

      // Update UI card rating
      updateCardRatingUI(app.id);
      // Update UI modal jika sedang dibuka untuk app ini
      if (currentAppId === app.id) {
        updateModalRatingUI(app.id);
      }
    }, err => {
      console.error(`Rating listener error app ${app.id}:`, err);
      // Tetap tampilkan rating 0 jika error
      if (!appRatings[app.id]) {
        appRatings[app.id] = {
          avg: 0,
          count: 0,
          dist: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        };
      }
    });

    ratingListeners[app.id] = unsubscribe;
  });
}

// ── FIRESTORE REAL-TIME DOWNLOADS / UNDUHAN ──
function initRealtimeDownloads() {
  // Clear any legacy localStorage download cache
  try { localStorage.removeItem('apkstore_download_counts'); } catch (e) { }

  if (!window.db) {
    console.warn('Firestore tidak tersedia.');
    return;
  }

  // Listen 100% ke collection 'apps' di Firestore DB
  downloadsListener = window.db.collection('apps').onSnapshot(snapshot => {
    snapshot.forEach(doc => {
      const data = doc.data();
      const appId = Number(doc.id) || doc.id;
      if (data && typeof data.downloads === 'number') {
        appDownloads[appId] = data.downloads;
        updateDownloadUI(appId);
      }
    });
  }, err => {
    console.warn('Apps collection listener error:', err);
  });
}

function updateDownloadUI(appId) {
  const count = getAppDownloads(appId);
  const formatted = count === 0 ? '0 download' : formatNumber(count) + ' download';

  // Update card UI
  const cardDl = document.getElementById(`cardDownloads-${appId}`);
  if (cardDl) cardDl.textContent = formatted;

  // Update modal UI jika terbuka
  const modalDl = document.getElementById(`modalDownloads-${appId}`);
  if (modalDl) modalDl.textContent = formatted;
}

// ── UPDATE UI CARD RATING ──
function updateCardRatingUI(appId) {
  const ratingData = getAppRatingData(appId);
  const avg = ratingData.avg || 0;
  const count = ratingData.count || 0;

  const cardRating = document.querySelector(`[data-rating-target="${appId}"]`);
  if (cardRating) {
    if (avg > 0 && count > 0) {
      cardRating.className = 'info-item rating-active';
      cardRating.innerHTML = `<i class="fa-solid fa-star"></i> <span class="rating-val">${avg.toFixed(1)}</span> <span class="rating-count">(${count})</span>`;
    } else {
      cardRating.className = 'info-item rating-empty';
      cardRating.innerHTML = `<i class="fa-regular fa-star"></i> <span>Belum ada rating</span>`;
    }
  }
}

// ── UPDATE UI MODAL RATING & BARS ──
function updateModalRatingUI(appId) {
  const ratingData = getAppRatingData(appId);
  const avg = ratingData.avg;
  const stars = getStarHTML(avg);
  const totalCount = ratingData.count || 0;
  const dist = ratingData.dist || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  // Header rating
  const headerRating = document.getElementById(`modalRatingHeader-${appId}`);
  if (headerRating) {
    headerRating.innerHTML = `${stars} <span class="rating-count">${avg > 0 ? avg.toFixed(1) : '0.0'} / 5.0</span>`;
  }

  // Summary score
  const scoreNum = document.getElementById(`summaryScoreNum-${appId}`);
  if (scoreNum) scoreNum.textContent = totalCount > 0 ? avg.toFixed(1) : '0.0';

  const scoreStars = document.getElementById(`summaryScoreStars-${appId}`);
  if (scoreStars) scoreStars.innerHTML = totalCount > 0 ? stars : getStarHTML(0);

  const totalEl = document.getElementById(`summaryTotalCount-${appId}`);
  if (totalEl) totalEl.textContent = `${totalCount} Ulasan`;

  // Bars persentase
  for (let s = 1; s <= 5; s++) {
    const cnt = dist[s] || 0;
    const pct = totalCount > 0 ? Math.round((cnt / totalCount) * 100) : 0;
    const fillEl = document.getElementById(`barFill-${s}-${appId}`);
    const pctEl = document.getElementById(`barPct-${s}-${appId}`);
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
  }
}

// ── LOAD KOMENTAR REAL-TIME (modal) ── returns unsubscribe fn
function loadCommentsRealtime(appId) {
  const listEl = document.getElementById(`commentsList-${appId}`);
  if (!listEl) return null;

  if (!window.db) {
    listEl.innerHTML = `<div class="comment-empty"><i class="fa-solid fa-plug-circle-xmark"></i>Firebase belum terhubung.<br>Periksa konfigurasi Firebase.</div>`;
    return null;
  }

  const ref = window.db.collection('reviews')
    .where('appId', '==', String(appId));

  const unsubscribe = ref.onSnapshot(snapshot => {
    if (snapshot.empty) {
      listEl.innerHTML = `<div class="comment-empty"><i class="fa-regular fa-comment-dots"></i><div class="empty-title">Belum ada ulasan</div><div class="empty-sub">Jadilah yang pertama memberikan ulasan.</div></div>`;
      return;
    }
    listEl.innerHTML = '';
    const docs = [];
    snapshot.forEach(doc => docs.push(doc.data()));

    // Sort in-memory desc by createdAt agar tidak perlu index Firestore tambahan
    docs.sort((a, b) => {
      const tA = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
      const tB = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
      return tB - tA;
    });

    docs.slice(0, 30).forEach(data => {
      listEl.appendChild(buildCommentEl(data));
    });
  }, err => {
    console.error('loadCommentsRealtime error:', err);
    if (err.code === 'permission-denied') {
      listEl.innerHTML = `<div class="comment-empty" style="color:var(--accent);"><i class="fa-solid fa-lock"></i>Akses Firestore Ditolak.<br>Ubah Rules di Firebase Console menjadi allow read, write: if true;</div>`;
    } else {
      listEl.innerHTML = `<div class="comment-empty"><i class="fa-solid fa-circle-exclamation"></i>Gagal memuat ulasan. Coba lagi nanti.</div>`;
    }
  });

  return unsubscribe;
}

// ── SUBMIT KOMENTAR ──
async function submitComment(appId) {
  const nameEl = document.getElementById('commentName');
  const commentEl = document.getElementById('commentText');
  const btnEl = document.getElementById('submitComment');
  const hintEl = document.getElementById('ratingHintText');
  const starPicks = document.querySelectorAll('.star-pick');

  const name = nameEl ? nameEl.value.trim() : '';
  const comment = commentEl ? commentEl.value.trim() : '';

  let hasError = false;

  // Reset semua error styling
  if (nameEl) nameEl.style.borderColor = '';
  if (commentEl) commentEl.style.borderColor = '';
  if (hintEl) hintEl.style.color = '';
  starPicks.forEach(star => star.style.transform = '');

  // Validasi 1: Nama wajib diisi
  if (!name) {
    showToast('⚠️ Nama wajib diisi!', 'info');
    if (nameEl) {
      nameEl.focus();
      nameEl.style.borderColor = 'var(--accent)';
      nameEl.style.boxShadow = '0 0 0 2px rgba(255, 101, 132, 0.2)';
    }
    hasError = true;
  }

  // Validasi 2: Komentar wajib diisi
  if (!comment) {
    showToast('⚠️ Isi ulasan wajib diisi!', 'info');
    if (commentEl) {
      if (!hasError) commentEl.focus();
      commentEl.style.borderColor = 'var(--accent)';
      commentEl.style.boxShadow = '0 0 0 2px rgba(255, 101, 132, 0.2)';
    }
    hasError = true;
  }

  // Validasi 3: Rating wajib dipilih (1-5)
  if (selectedRating === 0 || selectedRating < 1 || selectedRating > 5) {
    showToast('⭐ Rating bintang WAJIB dipilih (1–5)!', 'info');
    if (hintEl) {
      hintEl.textContent = 'KLIK BINTANG DI ATAS UNTUK MEMILIH RATING!';
      hintEl.style.color = 'var(--accent)';
      hintEl.style.fontWeight = '700';
    }
    // Animasi shake untuk star picker
    starPicks.forEach(star => {
      star.style.transform = 'translateX(2px)';
      setTimeout(() => star.style.transform = 'translateX(-2px)', 100);
      setTimeout(() => star.style.transform = 'translateX(2px)', 200);
      setTimeout(() => star.style.transform = 'translateX(-2px)', 300);
      setTimeout(() => star.style.transform = '', 400);
    });
    hasError = true;
  }

  // Validasi 4: Panjang komentar minimal 10 karakter
  if (comment.length < 10) {
    showToast('📝 Ulasan minimal 10 karakter!', 'info');
    if (commentEl) {
      if (!hasError) commentEl.focus();
      commentEl.style.borderColor = 'var(--accent)';
      commentEl.style.boxShadow = '0 0 0 2px rgba(255, 101, 132, 0.2)';
    }
    hasError = true;
  }

  // Validasi 5: Nama maksimal 32 karakter (sesuai HTML)
  if (name.length > 32) {
    showToast('📛 Nama maksimal 32 karakter!', 'info');
    if (nameEl) {
      nameEl.focus();
      nameEl.style.borderColor = 'var(--accent)';
      nameEl.style.boxShadow = '0 0 0 2px rgba(255, 101, 132, 0.2)';
    }
    hasError = true;
  }

  if (hasError) {
    // Hapus styling error setelah 3 detik
    setTimeout(() => {
      if (nameEl) { nameEl.style.borderColor = ''; nameEl.style.boxShadow = ''; }
      if (commentEl) { commentEl.style.borderColor = ''; commentEl.style.boxShadow = ''; }
      if (hintEl) { hintEl.style.color = ''; hintEl.style.fontWeight = ''; }
    }, 3000);
    return;
  }

  if (!window.db) {
    showToast('🔌 Firestore belum terhubung! Periksa koneksi internet.', 'info');
    return;
  }

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...';
  }

  try {
    await window.db.collection('reviews').add({
      appId: String(appId),
      name: name,
      comment: comment,
      rating: selectedRating,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    // Reset form setelah sukses
    if (nameEl) nameEl.value = '';
    if (commentEl) commentEl.value = '';
    selectedRating = 0;
    highlightStars(0);
    if (hintEl) {
      hintEl.textContent = 'Rating berhasil dikirim!';
      hintEl.style.color = 'var(--success)';
      setTimeout(() => {
        hintEl.textContent = 'Klik bintang untuk memilih rating (WAJIB)';
        hintEl.style.color = '';
      }, 2000);
    }
    showToast('✅ Ulasan berhasil dikirim! Rating akan langsung terupdate.', 'success');
  } catch (err) {
    console.error('submitComment error:', err);
    if (err.code === 'permission-denied') {
      showToast('❌ Gagal: Akses Firestore Ditolak! Periksa rules Firestore di Firebase Console.', 'info');
    } else if (err.code === 'failed-precondition') {
      showToast('❌ Gagal: Struktur data tidak sesuai. Periksa field "comment" di Firestore rules.', 'info');
    } else {
      showToast('❌ Gagal mengirim ulasan: ' + (err.message || 'Coba lagi.'), 'info');
    }
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Kirim Ulasan';
    }
  }
}

// ── BUILD COMMENT ELEMENT ──
function buildCommentEl(data) {
  const div = document.createElement('div');
  div.className = 'comment-item';

  const initials = (data.name || '?').charAt(0).toUpperCase();
  const ratingNum = (data.rating && !isNaN(Number(data.rating))) ? Math.min(5, Math.max(1, Number(data.rating))) : 0;
  const ratingVal = ratingNum.toFixed(1);
  const starsHtml = getStarHTML(ratingNum);

  let dateStr = 'Baru saja';
  if (data.createdAt && data.createdAt.toDate) {
    dateStr = formatRelativeTime(data.createdAt.toDate());
  }

  div.innerHTML = `
    <div class="comment-header">
      <div class="comment-user">
        <div class="comment-avatar">${initials}</div>
        <div>
          <div class="comment-name">${escapeHtml(data.name || 'Anonim')}</div>
          <div class="comment-stars" style="margin-top:2px;">${starsHtml}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
        <span class="comment-rating-badge"><i class="fa-solid fa-star"></i> ${ratingVal} / 5.0</span>
        <div class="comment-date">${dateStr}</div>
      </div>
    </div>
    <div class="comment-text">${escapeHtml(data.comment || data.text || '')}</div>
  `;
  return div;
}

// ── CLEANUP LISTENERS ──
function cleanupAllListeners() {
  // Cleanup rating listeners
  Object.values(ratingListeners).forEach(unsub => {
    try { unsub(); } catch (e) { }
  });
  ratingListeners = {};

  // Cleanup downloads listener
  if (downloadsListener) {
    try { downloadsListener(); } catch (e) { }
    downloadsListener = null;
  }

  // Cleanup modal comment listener
  if (modalCommentUnsub) {
    try { modalCommentUnsub(); } catch (e) { }
    modalCommentUnsub = null;
  }
}

// Cleanup listeners saat halaman ditutup
window.addEventListener('beforeunload', () => {
  cleanupAllListeners();
});
