/**
 * cinematic.js — Professional Cinematic Tone, Shadow & Photography Multi-Frame Studio
 *
 * Mengubah foto biasa menjadi visual sinematik dramatis ala film layar lebar,
 * editorial fashion, dan pameran fotografi profesional (Multi-Frame Gallery / Contact Sheet).
 *
 * FITUR UTAMA:
 * 1. PHOTOGRAPHER MULTI-FRAME GALLERY:
 *    - 1 Foto Utama (Hero Master Shot) + 2 atau 3 Sub-Frames kecil (Macro Zoom, Focal Study, Mono Texture)
 *    - Tampilan ala pameran galeri seni (passe-partout matte board)
 *    - Lengkap dengan EXIF metadata kamera (Leica/Hasselblad style), corner crop viewfinder,
 *      5-color tonal palette swatch, film catalog barcode, & certificate stamp.
 *
 * 2. SHADOW & DARK MOOD:
 *    - shadow      : Chiaroscuro Deep Shadow (Bayangan pekat & dramatis ala Caravaggio)
 *    - noir        : Film Noir Low-Key (Detektif klasik 1950s, high contrast)
 *    - gothic      : Gothic Dark Forest (Mistik, earthy moss, kabut dingin, abyssal shadow)
 *    - monochrome  : Silver Gelatin Fine Art B&W (Monokrom artistik, velvety inky blacks)
 *
 * 3. AESTHETIC VIBES & COLOR GRADING:
 *    - classic     : Classic 35mm Hollywood (Teal & Orange seimbang film layar lebar)
 *    - teal        : Teal & Orange Blockbuster (Kontras modern sinematik agresif)
 *    - cyber       : Cyberpunk Neon Night (Neon magenta & electric indigo shadow)
 *    - kodak       : Kodak Portra 400 (Vibes analog film hangat, creamy & pastel)
 *    - fuji        : Tokyo Street Fuji Superia (Cyan emerald street photography)
 *
 * 4. RETRO FLASH & WARM GLOW:
 *    - retroflash  : Y2K Retro Direct Flash (Disposable camera party falloff)
 *    - amber       : Golden Hour Glow (Sunset hangat, honey haze & chocolate shadow)
 *    - cinestill   : CineStill 800T Flash (Tungsten night & red halation glow)
 *
 * OPSI TAMBAHAN:
 * - "frame" / "bingkai" : Mengaktifkan tata letak 3 bingkai kecil fotografi (Multi-Frame Gallery)
 * - "frame2"            : Tata letak 2 bingkai kecil
 * - "white" / "light"   : Tema galeri putih cerah (default: studio dark obsidian)
 * - "bars"              : Rasio bioskop 2.39:1 CinemaScope black bars
 */

import sharp from "sharp";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { downloadMediaMessage, getContentType } from "mzkyzak";
import te from "../../src/lib/mzkyzak-error.js";

const pluginConfig = {
  name: "cinematic",
  alias: [
    "moody",
    "darktone",
    "nighttone",
    "filterdark",
    "flashmood",
    "cinematone",
    "retrotone",
    "shadowtone",
    "vibetone",
    "photopro",
    "bingkaiphoto",
    "photogallery",
    "contactsheet",
  ],
  category: "canvas",
  description: "🎬 Cinematic Tone, Shadow Drama & Professional Multi-Frame Photography Studio",
  usage: ".cinematic [preset] [frame|bingkai|bars] (kirim/reply foto)",
  example: ".cinematic shadow frame",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 2,
  isEnabled: true,
};

// ── CINEMATIC TONE, SHADOW & VIBES PRESETS ──────────────────────────────────────
const PRESETS = {
  classic: {
    name: "Classic 35mm Hollywood",
    category: "Blockbuster",
    vibe: "Warm nostalgic cinematic blockbuster with rich balanced depth",
    desaturation: 0.45,
    contrast: 1.35,
    brightness: 0.96,
    pivot: 0.48,
    liftedBlacks: 14,
    shadowCrush: 0.15,
    shadowTint: { r: -14, g: 6, b: 20 },
    midToneTint: { r: 4, g: 0, b: -4 },
    highlightTint: { r: 18, g: 8, b: -10 },
    vignette: 0.50,
    vignetteShape: "smooth",
    grain: 12,
    grainIso: 400,
    halation: 0,
    flashBoost: 0,
    shadowDesc: "Balanced Film Shadow",
  },
  shadow: {
    name: "Chiaroscuro Deep Shadow",
    category: "Shadow Drama",
    vibe: "Intense shadow drama, inky black falloff with glowing subject depth",
    desaturation: 0.60,
    contrast: 1.68,
    brightness: 0.88,
    pivot: 0.42,
    liftedBlacks: 4,
    shadowCrush: 0.48,
    shadowTint: { r: -20, g: -12, b: 8 },
    midToneTint: { r: -2, g: -4, b: 0 },
    highlightTint: { r: 18, g: 12, b: -6 },
    vignette: 0.75,
    vignetteShape: "heavy",
    grain: 16,
    grainIso: 800,
    halation: 0,
    flashBoost: 0,
    shadowDesc: "Inky Abyssal Shadows (High Chiaroscuro)",
  },
  noir: {
    name: "Film Noir Low-Key",
    category: "Shadow Drama",
    vibe: "High contrast dark detective atmosphere, silvery highlights & deep shadows",
    desaturation: 0.95,
    contrast: 1.62,
    brightness: 0.86,
    pivot: 0.43,
    liftedBlacks: 8,
    shadowCrush: 0.38,
    shadowTint: { r: -10, g: -6, b: 10 },
    midToneTint: { r: 0, g: 0, b: 0 },
    highlightTint: { r: 8, g: 8, b: 6 },
    vignette: 0.72,
    vignetteShape: "heavy",
    grain: 20,
    grainIso: 1600,
    halation: 0,
    flashBoost: 0,
    shadowDesc: "Low-Key Crushed Noir Shadows",
  },
  amber: {
    name: "Golden Hour Glow",
    category: "Warm Vibes",
    vibe: "Magical sunset glow, honey tones, soft lifted shadows & warm haze",
    desaturation: 0.25,
    contrast: 1.22,
    brightness: 1.04,
    pivot: 0.50,
    liftedBlacks: 18,
    shadowCrush: 0.05,
    shadowTint: { r: 12, g: 4, b: -16 },
    midToneTint: { r: 16, g: 10, b: -12 },
    highlightTint: { r: 28, g: 16, b: -20 },
    vignette: 0.35,
    vignetteShape: "smooth",
    grain: 8,
    grainIso: 200,
    halation: 0.20,
    flashBoost: 0,
    shadowDesc: "Soft Warm Chocolate Shadows",
  },
  teal: {
    name: "Teal & Orange Blockbuster",
    category: "Blockbuster",
    vibe: "Bold Hollywood color contrast, deep cyan shadows & saturated orange skin tones",
    desaturation: 0.30,
    contrast: 1.42,
    brightness: 0.96,
    pivot: 0.48,
    liftedBlacks: 12,
    shadowCrush: 0.20,
    shadowTint: { r: -26, g: 14, b: 34 },
    midToneTint: { r: 6, g: -2, b: -6 },
    highlightTint: { r: 26, g: 14, b: -16 },
    vignette: 0.55,
    vignetteShape: "smooth",
    grain: 12,
    grainIso: 400,
    halation: 0,
    flashBoost: 0,
    shadowDesc: "Deep Cyber Teal Shadows",
  },
  cyber: {
    name: "Cyberpunk Neon Night",
    category: "Aesthetic Vibes",
    vibe: "Neon drenched night city, electric purple & cyan high-tech street vibe",
    desaturation: 0.20,
    contrast: 1.48,
    brightness: 0.92,
    pivot: 0.45,
    liftedBlacks: 10,
    shadowCrush: 0.30,
    shadowTint: { r: -18, g: -6, b: 36 },
    midToneTint: { r: 16, g: -12, b: 20 },
    highlightTint: { r: 28, g: -4, b: 26 },
    vignette: 0.65,
    vignetteShape: "heavy",
    grain: 14,
    grainIso: 800,
    halation: 0.18,
    flashBoost: 0,
    shadowDesc: "Electric Indigo Shadow Depth",
  },
  kodak: {
    name: "Kodak Portra 400",
    category: "Aesthetic Vibes",
    vibe: "Timeless analog film, soft pastel tones, creamy highlights & matte shadows",
    desaturation: 0.35,
    contrast: 1.20,
    brightness: 1.02,
    pivot: 0.52,
    liftedBlacks: 22,
    shadowCrush: 0.0,
    shadowTint: { r: 4, g: 6, b: -2 },
    midToneTint: { r: 10, g: 4, b: -6 },
    highlightTint: { r: 14, g: 10, b: -8 },
    vignette: 0.30,
    vignetteShape: "smooth",
    grain: 15,
    grainIso: 400,
    halation: 0.10,
    flashBoost: 0,
    shadowDesc: "Lifted Matte Film Shadows (Portra Fade)",
  },
  cinestill: {
    name: "CineStill 800T Flash",
    category: "Blockbuster",
    vibe: "Tungsten film aesthetic with warm red halation bloom around lights and night shadows",
    desaturation: 0.35,
    contrast: 1.40,
    brightness: 0.95,
    pivot: 0.47,
    liftedBlacks: 14,
    shadowCrush: 0.24,
    shadowTint: { r: -22, g: 6, b: 20 },
    midToneTint: { r: 4, g: 0, b: -2 },
    highlightTint: { r: 34, g: 6, b: -4 },
    vignette: 0.55,
    vignetteShape: "smooth",
    grain: 18,
    grainIso: 800,
    halation: 0.35,
    flashBoost: 0,
    shadowDesc: "Cold Tungsten Night Shadows",
  },
  gothic: {
    name: "Gothic Dark Forest",
    category: "Shadow Drama",
    vibe: "Moody melancholic vibes, desaturated mossy foliage, cold mist & abyssal shadows",
    desaturation: 0.65,
    contrast: 1.52,
    brightness: 0.84,
    pivot: 0.42,
    liftedBlacks: 8,
    shadowCrush: 0.40,
    shadowTint: { r: -18, g: -4, b: 8 },
    midToneTint: { r: -10, g: 8, b: -4 },
    highlightTint: { r: 6, g: 14, b: 4 },
    vignette: 0.74,
    vignetteShape: "heavy",
    grain: 16,
    grainIso: 800,
    halation: 0,
    flashBoost: 0,
    shadowDesc: "Moody Abyssal Forest Shadows",
  },
  fuji: {
    name: "Tokyo Street Fuji Superia",
    category: "Aesthetic Vibes",
    vibe: "Crisp urban street photography, clean emerald cyan & modern moody shadow pop",
    desaturation: 0.30,
    contrast: 1.36,
    brightness: 0.98,
    pivot: 0.50,
    liftedBlacks: 16,
    shadowCrush: 0.18,
    shadowTint: { r: -20, g: 14, b: 18 },
    midToneTint: { r: -4, g: 6, b: 4 },
    highlightTint: { r: 8, g: 14, b: 6 },
    vignette: 0.45,
    vignetteShape: "smooth",
    grain: 14,
    grainIso: 400,
    halation: 0,
    flashBoost: 0,
    shadowDesc: "Emerald Cyan Street Shadows",
  },
  retroflash: {
    name: "Y2K Retro Direct Flash",
    category: "Retro & Flash",
    vibe: "Late 90s disposable camera party flash, vibrant direct light with steep dark falloff",
    desaturation: 0.15,
    contrast: 1.45,
    brightness: 1.08,
    pivot: 0.46,
    liftedBlacks: 10,
    shadowCrush: 0.42,
    shadowTint: { r: -12, g: -8, b: 8 },
    midToneTint: { r: 8, g: 4, b: -2 },
    highlightTint: { r: 24, g: 18, b: 10 },
    vignette: 0.70,
    vignetteShape: "flash",
    grain: 22,
    grainIso: 1600,
    halation: 0.20,
    flashBoost: 0.35,
    shadowDesc: "Direct Flash Harsh Falloff Shadows",
  },
  monochrome: {
    name: "Silver Gelatin Fine Art B&W",
    category: "Shadow Drama",
    vibe: "Masterpiece monochrome, deep velvety shadow depth and sparkling silver midtones",
    desaturation: 1.00,
    contrast: 1.68,
    brightness: 0.90,
    pivot: 0.44,
    liftedBlacks: 6,
    shadowCrush: 0.42,
    shadowTint: { r: 0, g: 0, b: 0 },
    midToneTint: { r: 0, g: 0, b: 0 },
    highlightTint: { r: 0, g: 0, b: 0 },
    vignette: 0.65,
    vignetteShape: "smooth",
    grain: 16,
    grainIso: 400,
    halation: 0,
    flashBoost: 0,
    shadowDesc: "Velvety Inky Black Shadows",
  },
};

// ── RESOLVE PRESET, LETTERBOX & FRAME OPTIONS ──────────────────────────────────
function resolvePreset(argText, commandName = "") {
  const clean = (argText || "").trim().toLowerCase();
  const cmd = (commandName || "").toLowerCase();

  const isFrameCmd = /^(photopro|bingkaiphoto|photogallery|contactsheet)$/i.test(cmd);
  const hasFrame = isFrameCmd || /\b(frame|frame2|frame3|bingkai|gallery|multiframe|contact|photopro)\b/i.test(clean);
  const subCount = /\b(frame2|2frame|2bingkai)\b/i.test(clean) ? 2 : 3;
  const isWhiteTheme = /\b(white|light|putih|terang)\b/i.test(clean);
  const hasBars = !hasFrame && /\b(bars|blackbar|cinemascope|widescreen|2\.39|filmbar|garis)\b/i.test(clean);

  const words = clean
    .replace(/\b(bars|blackbar|cinemascope|widescreen|2\.39|filmbar|garis|frame|frame2|frame3|2frame|3frame|bingkai|gallery|multiframe|contact|photopro|white|light|putih|terang)\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const mainWord = words[0] || "";

  if (PRESETS[mainWord]) {
    return { presetKey: mainWord, hasBars, hasFrame, subCount, isWhiteTheme };
  }

  const ALIAS_MAP = {
    classic: ["classic", "standar", "default", "cinematic", "film", "movie"],
    shadow: ["shadow", "deepshadow", "bayangan", "gelap", "darkshadow", "chiaroscuro", "shadowvibes"],
    noir: ["noir", "filmnoir", "dark", "hitam", "hitamputih", "bw", "monokrom"],
    gothic: ["gothic", "darkmood", "forest", "cold", "mystic", "horror", "melancholy", "moody"],
    monochrome: ["monochrome", "bnw", "silver", "art", "fineart", "gelatin"],
    amber: ["amber", "golden", "gold", "warm", "sunset", "goldenhour", "senja"],
    retroflash: ["retroflash", "flash", "y2k", "party", "disposable", "kamera", "flashmood"],
    cinestill: ["cinestill", "800t", "halo", "halation", "tungsten", "nightvibes"],
    teal: ["teal", "cyan", "biru", "tealorange", "blockbuster"],
    cyber: ["cyber", "cyberpunk", "neon", "tokyo-neon", "synthwave", "nightcity", "vibes"],
    kodak: ["kodak", "portra", "portra400", "retro", "analog", "90s", "vintage", "filmstock"],
    fuji: ["fuji", "tokyovibes", "street", "superia", "urban", "tokyo"],
  };

  for (const [key, aliases] of Object.entries(ALIAS_MAP)) {
    if (aliases.includes(mainWord)) {
      return { presetKey: key, hasBars, hasFrame, subCount, isWhiteTheme };
    }
  }

  return { presetKey: "classic", hasBars, hasFrame, subCount, isWhiteTheme };
}

// ── COLOR PALETTE EXTRACTION ────────────────────────────────────────────────────
async function extractPalette(imageBuffer) {
  try {
    const { data } = await sharp(imageBuffer)
      .resize(40, 40, { fit: "cover" })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const samples = [];
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      samples.push({ r, g, b, lum });
    }

    samples.sort((a, b) => a.lum - b.lum);
    const step = Math.floor(samples.length / 5);
    const palette = [];
    for (let i = 0; i < 5; i++) {
      const idx = Math.min(samples.length - 1, Math.floor(i * step + step / 2));
      const s = samples[idx];
      palette.push(`rgb(${s.r}, ${s.g}, ${s.b})`);
    }
    return palette;
  } catch {
    return ["#121417", "#3b4754", "#7b8d99", "#d4a77e", "#f5eee4"];
  }
}

// ── DRAW COVER IMAGE HELPER (PROPORTIONAL CENTER CROP) ──────────────────────────
function drawCover(ctx, img, dx, dy, dw, dh, scale = 1, offsetX = 0, offsetY = 0) {
  const imgRatio = img.width / img.height;
  const boxRatio = dw / dh;
  let sw, sh, sx, sy;

  if (imgRatio > boxRatio) {
    sh = img.height / scale;
    sw = sh * boxRatio;
  } else {
    sw = img.width / scale;
    sh = sw / boxRatio;
  }

  sx = (img.width - sw) / 2 + offsetX * (img.width - sw);
  sy = (img.height - sh) / 2 + offsetY * (img.height - sh);
  sx = Math.max(0, Math.min(img.width - sw, sx));
  sy = Math.max(0, Math.min(img.height - sh, sy));

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

// ── VIEWFINDER CORNER MARKS ─────────────────────────────────────────────────────
function drawViewfinderCorners(ctx, x, y, w, h, size = 16, color = "rgba(255, 255, 255, 0.65)") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x, y + size); ctx.lineTo(x, y); ctx.lineTo(x + size, y);
  // Top-right
  ctx.moveTo(x + w - size, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + size);
  // Bottom-left
  ctx.moveTo(x, y + h - size); ctx.lineTo(x, y + h); ctx.lineTo(x + size, y + h);
  // Bottom-right
  ctx.moveTo(x + w - size, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - size);
  ctx.stroke();
  ctx.restore();
}

// ── RENDER PROFESSIONAL PHOTOGRAPHY MULTI-FRAME GALLERY ─────────────────────────
async function renderPhotographerGalleryFrame(gradedBuffer, preset, subCount = 3, isWhiteTheme = false) {
  const img = await loadImage(gradedBuffer);
  const palette = await extractPalette(gradedBuffer);

  const W = 1200;
  const H = 1660;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  const isDark = !isWhiteTheme;
  const bgColor = isDark ? "#0b0c10" : "#f5f6f8";
  const frameBorderColor = isDark ? "rgba(255, 255, 255, 0.22)" : "rgba(0, 0, 0, 0.18)";
  const primaryTextColor = isDark ? "#ffffff" : "#111418";
  const secondaryTextColor = isDark ? "#8b949e" : "#57606a";
  const badgeBg = isDark ? "rgba(11, 12, 16, 0.88)" : "rgba(255, 255, 255, 0.92)";
  const cornerColor = isDark ? "rgba(255, 255, 255, 0.65)" : "rgba(0, 0, 0, 0.65)";
  const dividerColor = isDark ? "rgba(255, 255, 255, 0.10)" : "rgba(0, 0, 0, 0.08)";

  // Canvas background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  // Outer museum passe-partout border
  ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  // ── HEADER ──
  ctx.fillStyle = primaryTextColor;
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("P H O T O G R A P H Y   S T U D I O   //   A R C H I V E", 70, 75);

  ctx.fillStyle = secondaryTextColor;
  ctx.font = "12px monospace";
  ctx.fillText("FINE ART EXHIBITION SERIES • NO. 2026-PRO", 70, 96);

  ctx.textAlign = "right";
  ctx.fillStyle = primaryTextColor;
  ctx.font = "bold 14px monospace";
  ctx.fillText("LEICA M11-P // SUMMILUX 35MM F/1.4", W - 70, 75);

  ctx.fillStyle = secondaryTextColor;
  ctx.font = "12px monospace";
  ctx.fillText(`1/500s • f/1.4 • ISO ${preset.grainIso} • 35mm • EV 0.0`, W - 70, 96);
  ctx.textAlign = "left";

  // Header separator line
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(70, 114);
  ctx.lineTo(W - 70, 114);
  ctx.stroke();

  // ── 1. MAIN HERO FRAME (Photo 1) ──
  const heroX = 70;
  const heroY = 132;
  const heroW = 1060;
  const heroH = 740;

  drawCover(ctx, img, heroX, heroY, heroW, heroH, 1, 0, 0);

  // Hero frame border & viewfinder corners
  ctx.strokeStyle = frameBorderColor;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(heroX, heroY, heroW, heroH);
  drawViewfinderCorners(ctx, heroX, heroY, heroW, heroH, 20, cornerColor);

  // Hero badge
  ctx.fillStyle = badgeBg;
  ctx.fillRect(heroX + 16, heroY + 16, 230, 26);
  ctx.fillStyle = primaryTextColor;
  ctx.font = "bold 11px monospace";
  ctx.fillText("● 01 / HERO FRAME — MASTER SHOT", heroX + 24, heroY + 33);

  // Bottom-right tag inside hero
  ctx.fillStyle = badgeBg;
  ctx.fillRect(heroX + heroW - 170, heroY + heroH - 34, 154, 22);
  ctx.fillStyle = secondaryTextColor;
  ctx.font = "10px monospace";
  ctx.fillText("35MM FULL VIEW • RAW GRADE", heroX + heroW - 162, heroY + heroH - 19);

  // ── SUB-FRAMES HEADER ──
  ctx.fillStyle = secondaryTextColor;
  ctx.font = "bold 12px monospace";
  ctx.fillText(`● MULTI-PERSPECTIVE & DETAIL CROP ANALYSIS (${subCount} FRAMES)`, 70, 915);

  // ── 2. SUB-FRAMES (2 or 3 Detail Frames) ──
  const subY = 932;
  const subH = 320;
  const gap = 20;
  const subW = (heroW - gap * (subCount - 1)) / subCount;

  for (let i = 0; i < subCount; i++) {
    const sx = heroX + i * (subW + gap);

    if (i === subCount - 1 && subCount === 3) {
      // Frame 3: Fine-Art Monochrome / Tonal Contrast Study
      const mCanvas = createCanvas(Math.round(subW), Math.round(subH));
      const mCtx = mCanvas.getContext("2d");
      drawCover(mCtx, img, 0, 0, subW, subH, 2.2, 0, 0);

      const imgData = mCtx.getImageData(0, 0, Math.round(subW), Math.round(subH));
      const d = imgData.data;
      for (let p = 0; p < d.length; p += 4) {
        const v = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
        const nv = Math.min(255, Math.max(0, (v - 128) * 1.38 + 128));
        d[p] = nv;
        d[p + 1] = nv;
        d[p + 2] = nv;
      }
      mCtx.putImageData(imgData, 0, 0);
      ctx.drawImage(mCanvas, sx, subY);
    } else {
      const zoom = i === 0 ? 2.2 : 1.75;
      const offX = i === 0 ? 0 : 0.35;
      drawCover(ctx, img, sx, subY, subW, subH, zoom, offX, 0);
    }

    // Sub-frame border & viewfinder corners
    ctx.strokeStyle = frameBorderColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx, subY, subW, subH);
    drawViewfinderCorners(ctx, sx, subY, subW, subH, 12, cornerColor);

    // Sub-frame badge
    ctx.fillStyle = badgeBg;
    ctx.fillRect(sx + 10, subY + 10, 150, 22);
    ctx.fillStyle = primaryTextColor;
    ctx.font = "bold 10px monospace";

    let tag = "● 02 / MACRO ZOOM 2.2X";
    if (i === 1) tag = "● 03 / FOCAL COMPOSITION";
    if (i === 2) tag = "● 04 / MONO TONAL STUDY";
    ctx.fillText(tag, sx + 16, subY + 25);
  }

  // ── FOOTER SEPARATOR ──
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(70, 1290);
  ctx.lineTo(W - 70, 1290);
  ctx.stroke();

  // ── 3. FOOTER & AUTHENTICATION BAR ──
  ctx.fillStyle = secondaryTextColor;
  ctx.font = "bold 11px monospace";
  ctx.fillText("TONAL PALETTE", 70, 1324);

  // 5 Color Palette Swatches
  for (let c = 0; c < palette.length; c++) {
    const cx = 195 + c * 34;
    const cy = 1320;
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fillStyle = palette[c];
    ctx.fill();
    ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.45)" : "rgba(0, 0, 0, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Barcode Graphic & Catalog Info
  const barX = W - 320;
  const barY = 1308;
  ctx.fillStyle = primaryTextColor;
  for (let b = 0; b < 28; b++) {
    const bw = b % 4 === 0 ? 4 : b % 2 === 0 ? 2 : 1;
    ctx.fillRect(barX + b * 6, barY, bw, 22);
  }
  ctx.font = "9px monospace";
  ctx.fillStyle = secondaryTextColor;
  ctx.fillText(`EXP-2026 // ${preset.name.toUpperCase()} // EMULATION`, barX, barY + 34);

  // Exhibition Footer Text
  ctx.fillStyle = secondaryTextColor;
  ctx.font = "10px monospace";
  ctx.fillText("FINE ART PHOTOGRAPHY ARCHIVE • CERTIFIED GALLERY PRINT • ALL RIGHTS RESERVED", 70, 1370);

  return canvas.toBuffer("image/jpeg");
}

// ── CORE PROFESSIONAL PROCESSING ENGINE ─────────────────────────────────────────
async function applyCinematicTone(inputBuffer, presetKey, hasBars) {
  const preset = PRESETS[presetKey] || PRESETS.classic;

  const baseImage = sharp(inputBuffer, { limitInputPixels: false })
    .rotate()
    .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
    .ensureAlpha();

  const meta = await baseImage.metadata();
  const width = meta.width;
  const height = meta.height;

  const rawPixels = await baseImage.raw().toBuffer();
  const output = Buffer.alloc(rawPixels.length);

  const centerX = width / 2;
  const centerY = height / 2;
  const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);

  for (let y = 0; y < height; y++) {
    const dy = y - centerY;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      let r = rawPixels[idx];
      let g = rawPixels[idx + 1];
      let b = rawPixels[idx + 2];
      const a = rawPixels[idx + 3];

      const dx = x - centerX;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const distNorm = dist / maxDist;

      // 1. DESATURATION
      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      const desat = preset.desaturation;
      r = r + (luminance - r) * desat;
      g = g + (luminance - g) * desat;
      b = b + (luminance - b) * desat;

      // 2. FLASH BURST (Center illumination)
      if (preset.flashBoost > 0) {
        const flashGain = Math.max(0, 1 - distNorm * 1.5) * preset.flashBoost;
        r *= 1 + flashGain;
        g *= 1 + flashGain;
        b *= 1 + flashGain;
      }

      // 3. S-CURVE CONTRAST WITH PIVOT
      const pivot = preset.pivot ?? 0.5;
      let nr = r / 255;
      let ng = g / 255;
      let nb = b / 255;
      const c = preset.contrast;
      nr = (nr - pivot) * c + pivot;
      ng = (ng - pivot) * c + pivot;
      nb = (nb - pivot) * c + pivot;
      r = nr * 255;
      g = ng * 255;
      b = nb * 255;

      // 4. BRIGHTNESS
      r *= preset.brightness;
      g *= preset.brightness;
      b *= preset.brightness;

      // 5. LIFTED BLACKS (Matte Film Fade)
      const lift = preset.liftedBlacks;
      if (lift > 0) {
        r = lift + (r * (255 - lift)) / 255;
        g = lift + (g * (255 - lift)) / 255;
        b = lift + (b * (255 - lift)) / 255;
      }

      // 6. SHADOW CRUSH (Deep Inky Blacks)
      const crush = preset.shadowCrush;
      if (crush > 0) {
        const shadowThreshold = 65;
        if (r < shadowThreshold) r *= 1 - crush * (1 - r / shadowThreshold);
        if (g < shadowThreshold) g *= 1 - crush * (1 - g / shadowThreshold);
        if (b < shadowThreshold) b *= 1 - crush * (1 - b / shadowThreshold);
      }

      // 7. 3-WAY COLOR GRADING (Shadow, Midtone, Highlight)
      const normLum = Math.max(0, Math.min(1, (0.299 * r + 0.587 * g + 0.114 * b) / 255));
      const shadowWeight = Math.pow(Math.max(0, 1 - normLum * 1.6), 1.6);
      const highlightWeight = Math.pow(Math.max(0, (normLum - 0.4) / 0.6), 1.6);
      const midtoneWeight = Math.max(0, 1 - Math.abs(normLum - 0.5) * 2.2);

      r += preset.shadowTint.r * shadowWeight + preset.midToneTint.r * midtoneWeight + preset.highlightTint.r * highlightWeight;
      g += preset.shadowTint.g * shadowWeight + preset.midToneTint.g * midtoneWeight + preset.highlightTint.g * highlightWeight;
      b += preset.shadowTint.b * shadowWeight + preset.midToneTint.b * midtoneWeight + preset.highlightTint.b * highlightWeight;

      // 8. HALATION (Warm bloom in bright lights)
      if (preset.halation > 0 && normLum > 0.70) {
        const halStrength = ((normLum - 0.70) / 0.30) * preset.halation * 26;
        r += halStrength * 1.5;
        g += halStrength * 0.4;
        b -= halStrength * 0.3;
      }

      // 9. VIGNETTE SHADOW FALLOFF
      let vigFactor = 1;
      if (preset.vignetteShape === "flash") {
        vigFactor = 1 - preset.vignette * Math.pow(distNorm, 1.4);
      } else if (preset.vignetteShape === "heavy") {
        vigFactor = 1 - preset.vignette * Math.pow(distNorm, 1.7);
      } else {
        vigFactor = 1 - preset.vignette * (distNorm * distNorm);
      }
      vigFactor = Math.max(0.04, vigFactor);
      r *= vigFactor;
      g *= vigFactor;
      b *= vigFactor;

      // 10. ANALOG 35MM FILM GRAIN
      if (preset.grain > 0) {
        const noise = (Math.random() - 0.5) * preset.grain;
        r += noise;
        g += noise;
        b += noise;
      }

      // 11. CLAMP PIXELS 0-255
      output[idx] = Math.max(0, Math.min(255, Math.round(r)));
      output[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      output[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      output[idx + 3] = a;
    }
  }

  let pipeline = sharp(output, {
    raw: { width, height, channels: 4 },
  });

  // 12. CINEMASCOPE 2.39:1 LETTERBOX BARS (Optional)
  if (hasBars) {
    const targetH = Math.round(width / 2.39);
    if (targetH < height) {
      const barHeight = Math.round((height - targetH) / 2);
      const barSvg = Buffer.from(
        `<svg width="${width}" height="${height}">` +
        `<rect x="0" y="0" width="${width}" height="${barHeight}" fill="black"/>` +
        `<rect x="0" y="${height - barHeight}" width="${width}" height="${barHeight}" fill="black"/>` +
        `</svg>`
      );
      pipeline = pipeline.composite([{ input: barSvg, top: 0, left: 0 }]);
    }
  }

  return await pipeline.jpeg({ quality: 92, mozjpeg: true }).toBuffer();
}

// ── HANDLER ─────────────────────────────────────────────────────────────────────
async function downloadImageSafe(m, sock) {
  const q = m.quoted || m;
  if (typeof q?.download === "function") {
    const b = await q.download().catch(() => null);
    if (Buffer.isBuffer(b) && b.length) return b;
  }
  if (typeof m?.download === "function" && q === m) {
    const b = await m.download().catch(() => null);
    if (Buffer.isBuffer(b) && b.length) return b;
  }
  if (sock?.downloadMediaMessage) {
    const b = await sock.downloadMediaMessage(q).catch(() => null);
    if (Buffer.isBuffer(b) && b.length) return b;
  }
  if (q?.message) {
    const b = await downloadMediaMessage(q, "buffer", {}).catch(() => null);
    if (Buffer.isBuffer(b) && b.length) return b;
  }
  return null;
}

async function handler(m, { sock, text }) {
  const { presetKey, hasBars, hasFrame, subCount, isWhiteTheme } = resolvePreset(text, m.command);

  const q = m.quoted || m;
  const qMime = q?.mimetype || q?.msg?.mimetype || q?.message?.[q?.type]?.mimetype || "";
  const isImage =
    Boolean(m.quoted ? (m.quoted.isImage || m.quoted.type === "imageMessage" || /^image\//i.test(qMime))
                     : (m.isImage || m.type === "imageMessage" || /^image\//i.test(qMime))) ||
    (q?.message && getContentType(q.message) === "imageMessage");

  if (!isImage) {
    if (m.quoted) {
      return m.reply("⚠️ Reply ke pesan *gambar/foto* ya kak!");
    }
    return m.reply(
      `🎬 *CINEMATIC TONE & PHOTOGRAPHY STUDIO*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `Transformasikan foto biasa jadi karya sinematik kelas bioskop atau bingkai galeri fotografi profesional!\n\n` +
      `📸 *Cara Pakai:*\n` +
      `Kirim/reply foto dengan perintah:\n` +
      `\`${m.prefix}${m.command} [preset] [frame|bars]\`\n\n` +
      `🖼️ *MODE BINGKAI FOTOGRAFI (MULTI-FRAME GALLERY):*\n` +
      `• \`${m.prefix}${m.command} frame\` — 1 Foto Utama + 3 Bingkai Kecil (Macro, Focal, & Mono Tone)\n` +
      `• \`${m.prefix}${m.command} shadow frame\` — Bingkai galeri dengan grading Shadow Chiaroscuro\n` +
      `• \`${m.prefix}${m.command} cyber frame\` — Bingkai galeri nuansa Cyberpunk\n` +
      `• \`${m.prefix}${m.command} frame2\` — Format 2 bingkai kecil\n` +
      `• \`${m.prefix}${m.command} frame white\` — Format bingkai tema galeri putih bersih\n\n` +
      `🌑 *PILIHAN PRESET WARNA & SHADOW:*\n` +
      `• \`shadow\` — Chiaroscuro Deep Shadow (Bayangan pekat dramatis)\n` +
      `• \`noir\` — Film Noir Low-Key (Detektif gelap 1950s)\n` +
      `• \`gothic\` — Gothic Dark Forest (Mistik, kabut dingin & lumut)\n` +
      `• \`monochrome\` — Silver Gelatin Fine Art B&W\n` +
      `• \`classic\` — Classic 35mm Hollywood\n` +
      `• \`teal\` — Teal & Orange Blockbuster\n` +
      `• \`cyber\` — Cyberpunk Neon Night\n` +
      `• \`kodak\` — Kodak Portra 400 Vintage Analog\n` +
      `• \`fuji\` — Tokyo Street Fuji Superia\n` +
      `• \`retroflash\` — Y2K Retro Direct Flash\n` +
      `• \`amber\` — Golden Hour Glow\n` +
      `• \`cinestill\` — CineStill 800T Tungsten\n\n` +
      `💡 *Tips:* Tambahkan kata \`bars\` untuk garis hitam bioskop 2.39:1, atau \`frame\` untuk layout galeri foto profesional!`
    );
  }

  await m.react("🎬");

  try {
    const media = await downloadImageSafe(m, sock);
    if (!media) {
      await m.react("❌");
      return m.reply("❌ Gagal membaca gambar, coba kirim ulang!");
    }
    // 1. Apply cinematic grading
    const gradedBuffer = await applyCinematicTone(media, presetKey, hasBars);
    const p = PRESETS[presetKey];

    // 2. Check if user requested Photographer Multi-Frame Gallery
    let finalBuffer = gradedBuffer;
    if (hasFrame) {
      finalBuffer = await renderPhotographerGalleryFrame(gradedBuffer, p, subCount, isWhiteTheme);
    }

    if (hasFrame) {
      const themeLabel = isWhiteTheme ? "Gallery Light Matte" : "Studio Dark Obsidian";
      await sock.sendMessage(
        m.chat,
        {
          image: finalBuffer,
          caption:
            `📸 *PHOTOGRAPHY EXHIBITION — MULTI-FRAME GALLERY*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `✅ *Bingkai Fotografi Profesional Berhasil Dibuat!*\n\n` +
            `🖼️ *Struktur Tata Letak:* \n` +
            `• 👑 *Hero Frame [01]:* Master Shot (35mm Full View)\n` +
            `• 🔍 *Detail Sub-Frames:* ${subCount} Bingkai Kecil (Macro Zoom 2.2x, Focal Thirds, & Mono Texture)\n` +
            `• 🎨 *Color Grade:* ${p.name} (${p.category})\n` +
            `• 🌑 *Shadow Tone:* ${p.shadowDesc}\n` +
            `• 🎨 *Tonal Palette:* 5-Color Swatch Extraction\n` +
            `• 🏛️ *Format Bingkai:* ${themeLabel} with Viewfinder Corner Crops\n\n` +
            `💬 _"${p.vibe}"_`,
        },
        { quoted: m }
      );
    } else {
      const barsTag = hasBars ? " | 🎞️ CinemaScope 2.39:1" : "";
      await sock.sendMessage(
        m.chat,
        {
          image: finalBuffer,
          caption:
            `🎬 *CINEMATIC STUDIO — ${p.name.toUpperCase()}*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `✅ *Color Grading & Shadow Vibes Berhasil Diterapkan!*\n\n` +
            `📊 *Detail Color Grade:*\n` +
            `• 🎞️ *Kategori:* ${p.category}${barsTag}\n` +
            `• 🌑 *Shadow Effect:* ${p.shadowDesc}\n` +
            `• 🎭 *Contrast S-Curve:* ${p.contrast}x (Pivot: ${p.pivot})\n` +
            `• 🎨 *Desaturasi:* ${Math.round(p.desaturation * 100)}%\n` +
            `• 🕶️ *Vignette Shadow:* ${Math.round(p.vignette * 100)}% (${p.vignetteShape})\n` +
            `• 🌾 *Film Grain:* ISO ${p.grainIso}\n` +
            (p.halation > 0 ? `• ✨ *Halation Glow:* Active\n` : "") +
            (p.flashBoost > 0 ? `• ⚡ *Direct Flash Falloff:* Active\n` : "") +
            `\n💬 _"${p.vibe}"_`,
        },
        { quoted: m }
      );
    }

    await m.react("✅");
  } catch (err) {
    console.error("[CINEMATIC ERROR]", err);
    await m.react("❌");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
