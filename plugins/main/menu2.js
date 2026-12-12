import { getCaseCount, getCasesByCategory } from "../../case/mzkyzak.js";
import config from "../../config.js";
import { formatUptime, getTimeGreeting } from "../../src/lib/mzkyzak-formatter.js";
import {
  getCommandsByCategory,
  getCategories,
  getPlugin,
} from "../../src/lib/mzkyzak-plugins.js";
import { getDatabase } from "../../src/lib/mzkyzak-database.js";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/* =========================================================
 * PLUGIN CONFIG
 * ========================================================= */
const pluginConfig = {
  name: "menu2",
  alias: ["allmenu2", "help2", "m2", "richmenu", "menuweb"],
  category: "main",
  description: "Menampilkan menu bot interaktif ultra modern model Web App (MZKYZAK AIRich)",
  usage: ".menu2 [kategori / all / profil]",
  example: ".menu2 downloader",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

/* =========================================================
 * CATEGORY CONFIGURATION & METADATA
 * ========================================================= */
const CATEGORY_ORDER = [
  "main",
  "ai",
  "download",
  "downloader",
  "game",
  "fun",
  "tools",
  "utility",
  "group",
  "sticker",
  "media",
  "canvas",
  "search",
  "economy",
  "user",
  "info",
  "cek",
  "religi",
  "islamic",
  "random",
  "ephoto",
  "anime",
  "asupan",
  "clan",
  "convert",
  "berita",
  "rpg",
  "nsfw",
  "linode",
  "primbon",
  "cecan",
  "stalker",
  "tts",
  "vps",
  "panel",
  "store",
  "pushkontak",
  "premium",
  "owner",
];

const CAT_META = {
  main: { icon: "house", label: "Menu Utama", desc: "Perintah inti & info sistem bot", col: ["#6366f1", "#a855f7"], hot: true },
  ai: { icon: "robot", label: "AI & Robot", desc: "Chatbot cerdas & kecerdasan buatan", col: ["#7c5cff", "#00d4ff"], hot: true },
  downloader: { icon: "download", label: "Downloader", desc: "Unduh video & musik sosmed", col: ["#0284c7", "#38bdf8"], hot: true },
  download: { icon: "download", label: "Downloader", desc: "Unduh video & musik sosmed", col: ["#0284c7", "#38bdf8"], hot: true },
  game: { icon: "gamepad", label: "Mini Games", desc: "Game interaktif seru & kuis", col: ["#f43f5e", "#fbbf24"], hot: true },
  fun: { icon: "dice", label: "Hiburan & Seru", desc: "Fitur lucu, tebak-tebakan, & seru", col: ["#fb923c", "#f43f5e"] },
  tools: { icon: "wrench", label: "Alat & Utilitas", desc: "Peralatan praktis & produktivitas", col: ["#8b5cf6", "#ec4899"], hot: true },
  utility: { icon: "wrench", label: "Utilitas", desc: "Fitur bantuan teknis", col: ["#8b5cf6", "#a855f7"] },
  group: { icon: "user-group", label: "Manajemen Grup", desc: "Pengaturan & moderasi admin grup", col: ["#10b981", "#06b6d4"] },
  sticker: { icon: "image", label: "Stiker & Media", desc: "Pembuat stiker & edit gambar", col: ["#ec4899", "#f43f5e"], hot: true },
  media: { icon: "circle-play", label: "Media Player", desc: "Pemutar & converter media", col: ["#06b6d4", "#3b82f6"] },
  canvas: { icon: "palette", label: "Canvas Editing", desc: "Desain grafis & efek visual", col: ["#d946ef", "#8b5cf6"] },
  search: { icon: "magnifying-glass", label: "Pencarian", desc: "Cari info, lirik, gambar di web", col: ["#0ea5e9", "#14b8a6"] },
  economy: { icon: "wallet", label: "Ekonomi & Bank", desc: "Dompet saldo, transfer, & daily", col: ["#eab308", "#f97316"] },
  user: { icon: "user", label: "Akun Pengguna", desc: "Profil, level, kartu player, & limit", col: ["#3b82f6", "#6366f1"] },
  info: { icon: "puzzle-piece", label: "Informasi Sistem", desc: "Statistik, server, & spesifikasi", col: ["#06b6d4", "#0284c7"] },
  cek: { icon: "ticket", label: "Cek Status", desc: "Cek kesehatan & parameter sistem", col: ["#14b8a6", "#10b981"] },
  religi: { icon: "book", label: "Religi & Islami", desc: "Jadwal sholat, Al-Qur'an & doa", col: ["#10b981", "#34d399"] },
  islamic: { icon: "book", label: "Religi & Islami", desc: "Jadwal sholat, Al-Qur'an & doa", col: ["#10b981", "#34d399"] },
  random: { icon: "dice", label: "Fitur Acak", desc: "Fakta unik, kutipan & lelucon", col: ["#a855f7", "#ec4899"] },
  ephoto: { icon: "palette", label: "Ephoto 360", desc: "Teks logo & efek 3D artistik", col: ["#f43f5e", "#fb7185"] },
  anime: { icon: "sparkles", label: "Anime & Manga", desc: "Informasi anime, wibu & wallpaper", col: ["#ec4899", "#a855f7"] },
  asupan: { icon: "play", label: "Asupan Video", desc: "Video pendek reels & tiktok", col: ["#f97316", "#ef4444"] },
  clan: { icon: "shield-halved", label: "Klan & Guild", desc: "Sistem klan antar member", col: ["#6366f1", "#4f46e5"] },
  convert: { icon: "sliders", label: "Konverter File", desc: "Ubah format audio, video, teks", col: ["#14b8a6", "#06b6d4"] },
  berita: { icon: "newspaper", label: "Berita Terkini", desc: "Kabar berita nasional & dunia", col: ["#3b82f6", "#1d4ed8"] },
  rpg: { icon: "trophy", label: "Petualangan RPG", desc: "Dungeon, monster, hunt & mining", col: ["#8b5cf6", "#6d28d9"] },
  nsfw: { icon: "ghost", label: "Konten Dewasa", desc: "Konten khusus 18+", col: ["#ef4444", "#dc2626"] },
  linode: { icon: "building-columns", label: "Linode Cloud", desc: "Manajemen cloud server VPS", col: ["#0284c7", "#0369a1"] },
  primbon: { icon: "sparkles", label: "Primbon & Zodiak", desc: "Ramalan, weton & jodoh", col: ["#a855f7", "#7e22ce"] },
  cecan: { icon: "user", label: "Foto Cantik", desc: "Koleksi foto aesthetic", col: ["#f43f5e", "#fb7185"] },
  stalker: { icon: "magnifying-glass", label: "Stalker Sosmed", desc: "Stalk profil IG, TikTok, GitHub", col: ["#0ea5e9", "#0284c7"] },
  tts: { icon: "keyboard", label: "Text To Speech", desc: "Suara AI Google & anime", col: ["#eab308", "#ca8a04"] },
  vps: { icon: "terminal", label: "Server VPS", desc: "Kontrol & monitoring server", col: ["#64748b", "#334155"] },
  panel: { icon: "sliders", label: "Panel Pterodactyl", desc: "Kelola server game & bot", col: ["#6366f1", "#4338ca"] },
  store: { icon: "wallet", label: "Toko Digital", desc: "Katalog produk & top-up", col: ["#10b981", "#059669"] },
  pushkontak: { icon: "user-group", label: "Push Kontak", desc: "Broadcast & simpan nomor grup", col: ["#06b6d4", "#0891b2"] },
  premium: { icon: "bolt", label: "Fitur Premium", desc: "Perintah eksklusif member VIP", col: ["#f59e0b", "#d97706"], hot: true },
  owner: { icon: "crown", label: "Menu Owner", desc: "Akses penuh pemilik bot", col: ["#f59e0b", "#ef4444"], hot: true },
};

function getCommandIcon(cmd, cat) {
  const c = String(cmd || "").toLowerCase();
  if (/yt|play|music|audio|song|lagu|spotify|sound/.test(c)) return "music";
  if (/ai|gpt|gemini|bot|tanya|openai|claude|chat/.test(c)) return "robot";
  if (/down|dl|tik|ig|tt|fb|mediafire|ytmp|save/.test(c)) return "download";
  if (/game|tebak|kuis|tictactoe|catur|slot|dino|bmx|balap/.test(c)) return "gamepad";
  if (/stiker|sticker|s|wm|qc|brat|ttp|attp/.test(c)) return "image";
  if (/menu|help|info|ping|speed|owner|status/.test(c)) return "house";
  if (/saldo|bank|buy|pay|transfer|coin|money|limit/.test(c)) return "wallet";
  return CAT_META[cat]?.icon || "layer-group";
}

function formatNumber(num) {
  const n = Number(num);
  if (isNaN(n)) return "0";
  return n.toLocaleString("id-ID");
}

/* =========================================================
 * SVG ICON SPRITE (Font Awesome Vector Equivalents)
 * ========================================================= */
const SVG_SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="f-angle-left" viewBox="0 0 24 24"><path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></symbol>
  <symbol id="f-chevron-right" viewBox="0 0 24 24"><path fill="currentColor" d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></symbol>
  <symbol id="f-chevron-left" viewBox="0 0 24 24"><path fill="currentColor" d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></symbol>
  <symbol id="f-magnifying-glass" viewBox="0 0 24 24"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></symbol>
  <symbol id="f-house" viewBox="0 0 24 24"><path fill="currentColor" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></symbol>
  <symbol id="f-folder-open" viewBox="0 0 24 24"><path fill="currentColor" d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/></symbol>
  <symbol id="f-book" viewBox="0 0 24 24"><path fill="currentColor" d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></symbol>
  <symbol id="f-id-card" viewBox="0 0 24 24"><path fill="currentColor" d="M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4V6h16v12zm-8-3h6v-2h-6v2zm0-4h6V9h-6v2zm-5 4h3v-2H7v2zm0-4h3V9H7v2z"/></symbol>
  <symbol id="f-fire" viewBox="0 0 24 24"><path fill="currentColor" d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/></symbol>
  <symbol id="f-dice" viewBox="0 0 24 24"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM7.5 9C6.67 9 6 8.33 6 7.5S6.67 6 7.5 6 9 6.67 9 7.5 8.33 9 7.5 9zm0 9c-.83 0-1.5-.67-1.5-1.5S6.67 15 7.5 15s1.5.67 1.5 1.5S8.33 18 7.5 18zm4.5-4.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4.5 4.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm0-9c-.83 0-1.5-.67-1.5-1.5S15.67 6 16.5 6s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></symbol>
  <symbol id="f-lightbulb" viewBox="0 0 24 24"><path fill="currentColor" d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/></symbol>
  <symbol id="f-clock" viewBox="0 0 24 24"><path fill="currentColor" d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></symbol>
  <symbol id="f-puzzle-piece" viewBox="0 0 24 24"><path fill="currentColor" d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7s2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5s-1.12-2.5-2.5-2.5z"/></symbol>
  <symbol id="f-user-group" viewBox="0 0 24 24"><path fill="currentColor" d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></symbol>
  <symbol id="f-wallet" viewBox="0 0 24 24"><path fill="currentColor" d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></symbol>
  <symbol id="f-coins" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.93V19h-2v-2.07c-1.63-.33-3-1.46-3.23-3.08l1.9-.45c.16.98 1.04 1.7 2.33 1.7 1.41 0 2-.79 2-1.44 0-1.04-.97-1.43-2.67-1.92-2.18-.63-3.33-1.66-3.33-3.14 0-1.57 1.25-2.79 3-3.13V3h2v2.06c1.39.29 2.5 1.22 2.87 2.53l-1.89.53c-.22-.76-.8-1.22-1.98-1.22-1.12 0-1.8.61-1.8 1.34 0 .8.69 1.2 2.38 1.67 2.32.65 3.62 1.61 3.62 3.39 0 1.62-1.25 2.87-3.01 3.23z"/></symbol>
  <symbol id="f-building-columns" viewBox="0 0 24 24"><path fill="currentColor" d="M4 10v7h3v-7H4zm6 0v7h3v-7h-3zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm9.5-21L2 6v2h19V6l-9.5-5z"/></symbol>
  <symbol id="f-ticket" viewBox="0 0 24 24"><path fill="currentColor" d="M20 12c0-1.1.9-2 2-2V6c0-1.1-.9-2-2-2H4c-1.1 0-1.99.9-1.99 2v4c1.1 0 1.99.9 1.99 2s-.89 2-2 2v4c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-4c-1.1 0-2-.9-2-2zm-4.5 3h-7v-2h7v2zm0-4h-7V9h7v2z"/></symbol>
  <symbol id="f-trophy" viewBox="0 0 24 24"><path fill="currentColor" d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1c1.8-.46 3.16-1.92 3.61-2.96 2.47-.31 4.39-2.39 4.39-4.94V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></symbol>
  <symbol id="f-sliders" viewBox="0 0 24 24"><path fill="currentColor" d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"/></symbol>
  <symbol id="f-terminal" viewBox="0 0 24 24"><path fill="currentColor" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8h16v10zm-12.5-3.5L11 12 7.5 9.5 8.91 8.09 13.82 13l-4.91 4.91L7.5 16.5zM12 16h6v2h-6z"/></symbol>
  <symbol id="f-palette" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19H7c.55 0 1 .45 1 1v1.65c.61.22 1.28.35 2 .35 4.97 0 9-4.03 9-9s-4.03-9-9-9zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></symbol>
  <symbol id="f-crown" viewBox="0 0 24 24"><path fill="currentColor" d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .55-.45 1-1 1H6c-.55 0-1-.45-1-1v-1h14v1z"/></symbol>
  <symbol id="f-user" viewBox="0 0 24 24"><path fill="currentColor" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></symbol>
  <symbol id="f-shield-halved" viewBox="0 0 24 24"><path fill="currentColor" d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></symbol>
  <symbol id="f-play" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z"/></symbol>
  <symbol id="f-copy" viewBox="0 0 24 24"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></symbol>
  <symbol id="f-keyboard" viewBox="0 0 24 24"><path fill="currentColor" d="M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 5H5v-2h2v2zm0-3H5v-2h2v2zm0-3H5V8h2v2zm9 8H8v-2h8v2zm1-3h-2v-2h2v2zm0-3h-2V8h2v2zm3 6h-2v-2h2v2zm0-3h-2v-2h2v2zm0-3h-2V8h2v2z"/></symbol>
  <symbol id="f-face-frown" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-3.5-9c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm7 0c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-3.5 3c-2.33 0-4.32 1.45-5.12 3.5h1.67c.69-1.19 1.97-2 3.45-2s2.75.81 3.45 2h1.67c-.8-2.05-2.79-3.5-5.12-3.5z"/></symbol>
  <symbol id="f-sparkles" viewBox="0 0 24 24"><path fill="currentColor" d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74l3.18 1.97a2.5 2.5 0 0 1-2.58 4.29L12 16.03l-2.6 1.47a2.5 2.5 0 0 1-2.58-4.29L9 11.24zM12 2l1.5 3.5L17 7l-3.5 1.5L12 12l-1.5-3.5L7 7l3.5-1.5L12 2z"/></symbol>
  <symbol id="f-layer-group" viewBox="0 0 24 24"><path fill="currentColor" d="M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z"/></symbol>
  <symbol id="f-bolt" viewBox="0 0 24 24"><path fill="currentColor" d="M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13.01 3h1l-1 7h3.51c.4 0 .62.19.4.66C13.2 16.48 11 21 11 21z"/></symbol>
  <symbol id="f-circle-play" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></symbol>
  <symbol id="f-ranking-star" viewBox="0 0 24 24"><path fill="currentColor" d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></symbol>
  <symbol id="f-ghost" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a9 9 0 0 0-9 9v11l3-2 3 2 3-2 3 2 3-2 3 2V11a9 9 0 0 0-9-9zm-3 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></symbol>
  <symbol id="f-download" viewBox="0 0 24 24"><path fill="currentColor" d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM17 13l-5 5-5-5h3V9h4v4h3z"/></symbol>
  <symbol id="f-gamepad" viewBox="0 0 24 24"><path fill="currentColor" d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H9v2H7v-2H5v-2h2V9h2v2h2v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm3-3c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></symbol>
  <symbol id="f-robot" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.38-1 1.72V7h4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3h4V5.72A2 2 0 0 1 10 4a2 2 0 0 1 2-2zM8 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-7 5v1.5h6V16H9z"/></symbol>
  <symbol id="f-music" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></symbol>
  <symbol id="f-image" viewBox="0 0 24 24"><path fill="currentColor" d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></symbol>
  <symbol id="f-wrench" viewBox="0 0 24 24"><path fill="currentColor" d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></symbol>
  <symbol id="f-newspaper" viewBox="0 0 24 24"><path fill="currentColor" d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-5 14H4v-4h11v4zm0-5H4V9h11v4zm5 5h-4V9h4v9z"/></symbol>
</svg>`;

/* =========================================================
 * CARD CSS (MZKYZAK ULTRA-MODERN & LIGHTWEIGHT)
 * ========================================================= */
const CARD_CSS = `
:root{--ink:#fff;--muted:#a3a0bd;--a:#7c5cff;--b:#00d4ff;--g3:#ff5ecb;--deep:#0a0714;--card-bg:rgba(13,10,22,0.95);--line:rgba(255,255,255,.09);--sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{background:transparent;color:var(--ink);font-family:var(--sys);-webkit-font-smoothing:antialiased}
.wrap{display:flex;justify-content:center;padding:8px}
.card{position:relative;width:100%;max-width:350px;border-radius:24px;overflow:hidden;background:var(--card-bg);box-shadow:0 24px 50px rgba(0,0,0,.7),0 0 0 1px var(--line);user-select:text;-webkit-user-select:text}
.fi{width:1em;height:1em;fill:currentColor;flex:none;vertical-align:-.14em;display:inline-block}
.card::after{content:'';position:absolute;inset:0;border-radius:24px;pointer-events:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 40px rgba(124,92,255,.04);z-index:4}
.orb{position:absolute;border-radius:50%;filter:blur(45px);pointer-events:none;animation:drift 8s ease-in-out infinite alternate}
.o1{width:200px;height:200px;right:-60px;top:-70px;background:var(--a);opacity:.5}
.o2{width:180px;height:180px;left:-70px;bottom:-60px;background:var(--b);opacity:.35;animation-delay:-3s}
.o3{width:110px;height:110px;left:45%;top:35%;background:var(--g3);opacity:.12;animation-delay:-5s}
.veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,7,20,.45) 0%,rgba(10,7,18,.82) 40%,rgba(8,5,15,.98) 100%)}
.grid{position:absolute;inset:0;pointer-events:none;opacity:.28;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:16px 16px}
.topline{position:absolute;left:0;top:0;right:0;height:3px;background:linear-gradient(90deg,var(--a),var(--b))}
.content{position:relative;z-index:2;padding:12px 13px 11px}
.brand-bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding:2px 2px}
.brand-title{font-size:11px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;background:linear-gradient(90deg,#fff,var(--b));-webkit-background-clip:text;-webkit-text-fill-color:transparent;display:flex;align-items:center;gap:6px}
.brand-tag{font-size:9px;font-weight:800;padding:2px 7px;border-radius:99px;background:rgba(124,92,255,.2);border:1px solid rgba(124,92,255,.35);color:#d1c4e9;letter-spacing:0.5px}
.live-pill{font-size:9px;font-weight:800;color:#2dd4bf;display:flex;align-items:center;gap:5px;background:rgba(45,212,191,.1);padding:2px 8px;border-radius:99px;border:1px solid rgba(45,212,191,.25)}
.live{display:inline-block;width:6px;height:6px;border-radius:50%;background:#2dd4bf;box-shadow:0 0 8px #2dd4bf;animation:bl 1.4s infinite}
@keyframes bl{50%{opacity:.25}}
.top{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.bk{width:36px;height:36px;flex:none;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}
.bk .fi{width:15px;height:15px}
.bk:active{transform:scale(.92)}
.srw{position:relative;flex:1;min-width:0}
.srw .fi{position:absolute;left:11px;top:11px;width:14px;height:14px;color:var(--muted);pointer-events:none}
.sr{width:100%;height:36px;border-radius:12px;border:1px solid rgba(255,255,255,.13);background:rgba(0,0,0,.36);color:#fff;font-size:12.5px;padding:0 12px 0 33px;outline:0;font-family:var(--sys)}
.sr:focus{border-color:var(--a);box-shadow:0 0 0 3px rgba(124,92,255,.2)}
.sr::placeholder{color:#7a758d}
.scr{display:flex;flex-direction:column;gap:10px;animation:up .35s cubic-bezier(.2,.8,.2,1) both}
.tp{cursor:pointer;-webkit-user-select:none;user-select:none;transition:transform .12s,opacity .12s}
.tp:active{opacity:.75;transform:scale(.98)}
.hb{position:relative;overflow:hidden;border-radius:18px;padding:12px 12px 10px;background:linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.15)}
.hb::before{content:'';position:absolute;right:-40px;top:-50px;width:150px;height:150px;border-radius:50%;background:var(--a);opacity:.35;filter:blur(32px)}
.hb>*{position:relative}
.pf{display:flex;align-items:center;gap:11px}
.avr{position:relative;z-index:0;padding:2.5px;border-radius:50%;background:linear-gradient(135deg,var(--a),var(--b));flex:none;box-shadow:0 0 16px rgba(124,92,255,.45)}
.avr::before{content:'';position:absolute;inset:-2px;border-radius:50%;z-index:-1;background:conic-gradient(from 0deg,var(--a),transparent 35%,var(--b),transparent 75%,var(--a));animation:spin 5s linear infinite}
.av{width:52px;height:52px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;background:linear-gradient(135deg,#1b1530,#261c47);border:2px solid var(--deep);color:#fff}
.pf .nm{font-size:16px;font-weight:800;line-height:1.2;word-break:break-word;display:flex;align-items:center;gap:6px}
.pf .sb{font-size:11px;color:var(--muted);display:flex;align-items:center;gap:4px;margin-top:2px}
.pf .sb .fi{width:12px;height:12px}
.gr{font-size:10.5px;color:#e9e3f3;letter-spacing:.02em;min-height:13px}
.gr b{color:var(--b)}
.lvp{display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:99px;font-size:9px;font-weight:800;background:linear-gradient(135deg,var(--a),var(--b));color:#0b0716;vertical-align:1px}
.chev{flex:none;padding-right:2px;color:var(--muted)}.chev .fi{width:14px;height:14px}
.pb{display:flex;flex-direction:column;gap:5px;padding:8px 0 2px}
.pb .t{display:flex;justify-content:space-between;font-size:11px;color:var(--muted)}
.pb .t b{color:#fff;font-size:11px}
.tr{height:7px;border-radius:7px;background:rgba(255,255,255,.12);overflow:hidden}
.fl{position:relative;overflow:hidden;height:100%;border-radius:7px;background:linear-gradient(90deg,var(--a),var(--b));animation:grow 1s cubic-bezier(.2,.8,.2,1) both;box-shadow:0 0 10px var(--a)}
.fl::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:shine 2.6s ease-in-out infinite 1s}
.chips{display:flex;flex-wrap:wrap;gap:5px}
.chip{display:inline-flex;align-items:center;font-size:10px;font-weight:700;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.09);border:1px solid var(--line);white-space:nowrap}
.chip .fi{width:11px;height:11px;color:var(--b);margin-right:4px}
.chip.m{font-family:var(--mono);font-weight:700}
.tiles3{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.tile.k3{position:relative;overflow:hidden;text-align:center;padding:11px 4px 8px;background:linear-gradient(165deg,rgba(255,255,255,.11),rgba(255,255,255,.03));border:1px solid var(--line);border-radius:15px}
.tile.k3::before{content:'';position:absolute;left:0;top:0;right:0;height:2.5px;background:linear-gradient(90deg,var(--a),var(--b))}
.k3 .ce{width:38px;height:38px;margin:0 auto 6px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 5px 12px rgba(0,0,0,.35);animation:fl 3.4s ease-in-out infinite}
.k3 .ce .fi{width:19px;height:19px;color:#fff;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
.tiles3 .k3:nth-child(2n) .ce{animation-delay:-1s}.tiles3 .k3:nth-child(3n) .ce{animation-delay:-2s}
.k3 .tt{font-size:10px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 3px}
.k3 .tc{font-size:9px;color:#d9d2ff;margin-top:2px}
.hot{position:absolute;right:5px;top:7px}.hot .fi{width:11px;height:11px;color:#fb923c}
.rnd{display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:15px;background:linear-gradient(90deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:1px dashed rgba(255,255,255,.22)}
.rnd .e{animation:fl 2.8s ease-in-out infinite}.rnd .e .fi{width:20px;height:20px;color:#fcd34d}
.rnd .tx{min-width:0;flex:1}
.rnd .t1{font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700}
.rnd .t2{display:flex;align-items:center;gap:5px;font-family:var(--mono);font-size:12.5px;font-weight:800;margin-top:1px}.rnd .t2 .fi{width:12px;height:12px;color:var(--b)}
.rnd .t3{font-size:10px;color:var(--muted);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dice{flex:none;width:32px;height:32px;border-radius:10px;border:0;background:rgba(255,255,255,.14);cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center}.dice .fi{width:15px;height:15px}
.dice:active{transform:rotate(180deg) scale(.9)}
.bigbtn{display:flex;align-items:center;justify-content:center;gap:7px;text-align:center;font-size:12.5px;font-weight:800;padding:11px 0;border-radius:15px;background:linear-gradient(135deg,var(--a),var(--b));color:#0b0716;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.bigbtn .fi{width:14px;height:14px}
.catrow{display:flex;align-items:center;gap:10px;padding:8px 9px;border-radius:14px;background:linear-gradient(90deg,rgba(255,255,255,.08),rgba(255,255,255,.025));border:1px solid rgba(255,255,255,.07)}
.catrow .ce{width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 4px 10px rgba(0,0,0,.3)}
.catrow .ce .fi{width:17px;height:17px;color:#fff}
.catrow .tx{min-width:0;flex:1}
.catrow .n{display:flex;align-items:center;gap:4px;font-size:12.5px;font-weight:800}.catrow .n .fi{width:11px;height:11px;color:#fb923c}
.catrow .d{font-size:10px;color:var(--muted);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.catrow .bar{height:3.5px;border-radius:4px;background:rgba(255,255,255,.11);margin-top:5px;overflow:hidden}
.catrow .bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,var(--a),var(--b));animation:grow 1s cubic-bezier(.2,.8,.2,1) both}
.catrow .cnt{flex:none;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.12)}
.cathead{position:relative;overflow:hidden;display:flex;align-items:center;gap:11px;padding:11px;border-radius:16px;background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.11)}
.cathead::before{content:'';position:absolute;right:-35px;top:-45px;width:130px;height:130px;border-radius:50%;background:var(--a);opacity:.3;filter:blur(30px)}
.cathead>*{position:relative}
.cathead .ce{width:46px;height:46px;border-radius:15px;display:flex;align-items:center;justify-content:center;flex:none;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 6px 15px rgba(0,0,0,.4);animation:pulse 3s ease-in-out infinite}
.cathead .ce .fi{width:22px;height:22px;color:#fff}
.cathead .n{font-size:15px;font-weight:800}
.cathead .d{font-size:10px;color:#d9d2e8;margin-top:2px;line-height:1.35}
.hl{background:linear-gradient(135deg,var(--a),var(--b));color:#0b0716;border-radius:3px;padding:0 2px}
.panel{background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid var(--line);border-radius:16px;padding:2px 11px;box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}
.row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.row:last-child{border-bottom:0}
.k{display:flex;align-items:center;min-width:0;font-size:11px;color:var(--muted);flex:none;max-width:52%}
.ki{display:inline-flex;align-items:center;justify-content:center;flex:none;width:21px;height:21px;margin-right:7px;border-radius:7px;background:rgba(255,255,255,.09)}
.ki .fi{width:11px;height:11px;color:var(--b)}
.v{font-size:12px;font-weight:700;text-align:right;word-break:break-word;min-width:0;font-variant-numeric:tabular-nums}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.tile{position:relative;overflow:hidden;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:1px solid var(--line);border-radius:15px;padding:9px 10px;min-width:0}
.tile .tl{display:flex;align-items:center;gap:5px;font-size:10px;color:var(--muted);font-weight:700;margin-bottom:3px}
.tile .tl .fi{width:11px;height:11px;color:var(--b)}
.tile .tv{font-size:13px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pgn{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:9px}
.pgb{min-width:38px;height:32px;border-radius:11px;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.11);color:#fff;font-size:15px;font-weight:700;cursor:pointer;padding:0 5px}
.pgb:active{transform:scale(.92);background:rgba(255,255,255,.24)}
.pgb:disabled{opacity:.25;cursor:default}
.pgi{font-size:11.5px;color:var(--muted);min-width:54px;text-align:center;font-variant-numeric:tabular-nums}
.cl{display:flex;flex-direction:column}
.ci{display:flex;gap:9px;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.ci:last-child{border-bottom:0}
.ci .e{width:29px;height:29px;border-radius:9px;background:linear-gradient(135deg,rgba(255,255,255,.15),rgba(255,255,255,.04));display:flex;align-items:center;justify-content:center;flex:none}
.ci .e .fi{width:14px;height:14px;color:var(--b)}
.ci .tx{min-width:0;flex:1}
.ci .c{font-family:var(--mono);font-size:12px;font-weight:800}
.ci .d{font-size:10px;color:var(--muted);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ci .go{flex:none;color:var(--b);opacity:.8}.ci .go .fi{width:11px;height:11px}
.sec{background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.025));border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:9px 10px}
.sech{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.sech .e{width:29px;height:29px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 4px 10px rgba(0,0,0,.3)}
.sech .e .fi{width:15px;height:15px;color:#fff}
.sech .n{font-size:12px;font-weight:800;flex:1}
.sech .c{font-size:9.5px;font-weight:800;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.12)}
.tabs{display:flex;gap:4px;margin-top:11px;padding:4px;background:rgba(0,0,0,.36);border:1px solid rgba(255,255,255,.09);border-radius:18px}
.tab{flex:1;text-align:center;padding:6px 0 5px;border-radius:14px;font-size:9px;font-weight:800;letter-spacing:.02em;color:var(--muted);cursor:pointer;transition:background .2s,color .2s}
.tab .ti{display:block;line-height:1;margin-bottom:2px}.tab .ti .fi{width:15px;height:15px}
.tab:active{transform:scale(.94)}
.tab.on{background:linear-gradient(135deg,var(--a),var(--b));color:#0b0716;box-shadow:0 5px 14px rgba(0,0,0,.35)}
.toast{position:absolute;left:12px;right:12px;bottom:72px;background:rgba(18,14,28,.97);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:9px 11px;font-size:11.5px;text-align:center;opacity:0;transform:translateY(8px);transition:.2s;pointer-events:none;z-index:5;box-shadow:0 8px 22px rgba(0,0,0,.5)}
.toast.on{opacity:1;transform:none}
.empty{text-align:center;color:var(--muted);font-size:11.5px;padding:24px 0}.empty .fi{display:block;margin:0 auto 7px;width:24px;height:24px;color:var(--b)}
.p{font-size:12px;line-height:1.45;color:#f1ecef;padding:2px 0}
.p b{font-weight:700;color:#fff}
.legal{margin-top:4px;padding:10px 12px;border-radius:15px;border:1px solid rgba(255,255,255,.11);background:rgba(0,0,0,.3);text-align:center}
.legal .lt{display:flex;align-items:center;justify-content:center;gap:6px;font-size:10.5px;font-weight:800;letter-spacing:.08em;color:var(--a)}
.legal .lt .fi{width:12px;height:12px}
.legal .lu{margin-top:4px;font-size:11.5px;font-weight:700;word-break:break-all;user-select:text;color:#cbd5e1}
.legal .lg{margin-top:5px;padding-left:8px;border-left:3px solid var(--a);text-align:left;font-size:10.5px;font-weight:700;opacity:.85}
.foot{margin-top:9px;text-align:center;font-size:10px;color:var(--muted);font-weight:700;letter-spacing:0.5px}
@keyframes up{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}
@keyframes grow{from{width:0}}
@keyframes shine{to{left:130%}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes drift{from{transform:translate(0,0) scale(1)}to{transform:translate(18px,-14px) scale(1.15)}}
@keyframes pulse{50%{transform:scale(1.05)}}
@keyframes fl{50%{transform:translateY(-3.5px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

/* =========================================================
 * CLIENT SCRIPT (RUNS INSIDE WA WEBVIEW)
 * ========================================================= */
const CLIENT_JS = `(function () {
  'use strict';
  var D = JSON.parse(new TextDecoder('utf-8').decode(Uint8Array.from(atob(window.__D), function (c) { return c.charCodeAt(0); })));
  var $ = function (i) { return document.getElementById(i); };
  function I(n) { return n ? '<svg class="fi" aria-hidden="true"><use href="#f-' + n + '"/></svg>' : ''; }
  function E(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var P = D.prefix;
  var view = D.start === 'cat' ? 'cat' : D.start === 'all' ? 'all' : D.start === 'profile' ? 'profile' : D.start === 'cats' ? 'cats' : 'home';
  var cat = D.cat || null;
  var q = '';
  var pg = 0;
  var lastN = 1;
  var t0 = Date.now();
  var toastT;
  var typed = false;
  var rndItem = null;
  var PER = 7;
  var PER_ALL = 24;

  function fmtUp(s) {
    s = Math.floor(s);
    var d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return (d ? d + 'd ' : '') + h + 'h ' + m + 'm ' + (s % 60) + 's';
  }
  function clock() {
    try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date()); } catch (e) { return new Date().toTimeString().slice(0, 8); }
  }
  function toast(m, ic) {
    var t = $('toast');
    t.innerHTML = (ic ? I(ic) + ' ' : '') + E(m);
    t.className = 'toast on';
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.className = 'toast'; }, 2500);
  }

  function act(c) {
    var sent = false;
    try { if (typeof window.sendPrompt === 'function') { window.sendPrompt(c); sent = true; } } catch (e) {}
    if (!sent && D.link) {
      try { var a = document.createElement('a'); a.href = D.link + encodeURIComponent(c); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); sent = true; } catch (e) {}
    }
    function old() {
      try { var x = document.createElement('textarea'); x.value = c; x.style.position = 'fixed'; x.style.opacity = '0'; document.body.appendChild(x); x.select(); var ok = document.execCommand('copy'); x.remove(); return ok; } catch (e) { return false; }
    }
    function done(ok) { sent ? toast('Dijalankan: ' + c, 'play') : ok ? toast('Disalin: ' + c + ' (tempel di chat)', 'copy') : toast('Ketik: ' + c, 'keyboard'); }
    if (sent) return done(false);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(function () { done(true); }, function () { done(old()); });
      else done(old());
    } catch (e) { done(old()); }
  }
  window.act = act;

  function hl(text) {
    var k = q.trim();
    var s = E(text);
    if (!k) return s;
    try {
      var safe = k.split('').map(function(ch) { return /[a-zA-Z0-9]/.test(ch) ? ch : '\\\\' + ch; }).join('');
      var re = new RegExp('(' + safe + ')', 'ig');
      return s.replace(re, '<span class=\"hl\">$1</span>');
    } catch (e) { return s; }
  }
  function item(it) {
    return '<div class="ci tp" data-c="' + E(it.c) + '"><div class="e">' + I(it.i) + '</div><div class="tx"><div class="c">' + hl(P + it.c) + '</div>' + (it.d ? '<div class="d">' + hl(it.d) + '</div>' : '') + '</div><div class="go">' + I('chevron-right') + '</div></div>';
  }
  function clamp(n) { lastN = Math.max(1, n); if (pg > lastN - 1) pg = lastN - 1; if (pg < 0) pg = 0; }
  function pager() {
    if (lastN < 2) return '';
    var f = pg < 1 ? ' disabled' : '', l = pg >= lastN - 1 ? ' disabled' : '';
    return '<div class="pgn"><button class="pgb" data-pg="first"' + f + '>«</button><button class="pgb" data-pg="-1"' + f + '>‹</button><span class="pgi">' + (pg + 1) + ' / ' + lastN + '</span><button class="pgb" data-pg="1"' + l + '>›</button><button class="pgb" data-pg="last"' + l + '>»</button></div>';
  }
  function list(arr) {
    clamp(Math.ceil(arr.length / PER));
    return '<div class="panel"><div class="cl">' + arr.slice(pg * PER, pg * PER + PER).map(item).join('') + '</div></div>' + pager();
  }
  function find() {
    var k = q.trim().toLowerCase(), o = [];
    D.cats.forEach(function (c) { c.items.forEach(function (i) { if (i.c.toLowerCase().indexOf(k) > -1 || (i.d || '').toLowerCase().indexOf(k) > -1) o.push(i); }); });
    return o.slice(0, 200);
  }
  function allItems() {
    var o = [];
    D.cats.forEach(function (c) { c.items.forEach(function (i) { o.push(i); }); });
    return o;
  }
  function pickRandom() {
    var all = allItems();
    if (!all.length) return null;
    var n = all[Math.floor(Math.random() * all.length)];
    if (rndItem && all.length > 1 && n.c === rndItem.c) return pickRandom();
    return n;
  }
  function avatar(u) {
    var init = E(String(u.name || 'M').charAt(0).toUpperCase());
    if (u.avatar) {
      return '<div class="avr">' +
        '<img class="av" src="' + E(u.avatar) + '" alt="' + E(u.name) + '" crossorigin="anonymous" onerror="this.style.display=\\'none\\';if(this.nextElementSibling)this.nextElementSibling.style.display=\\'flex\\';">' +
        '<div class="av" style="display:none">' + init + '</div>' +
        '</div>';
    }
    return '<div class="avr"><div class="av">' + init + '</div></div>';
  }
  function levelBar(u) {
    return '<div class="pb"><div class="t"><span>Level ' + u.level + '</span><span><b>' + u.pct + '%</b> · ' + E(u.exp) + ' / ' + E(u.expNeed) + ' EXP</span></div><div class="tr"><div class="fl" style="width:' + u.pct + '%"></div></div></div>';
  }
  function status(u) { return I(u.statusFa) + ' ' + E(u.status); }

  function home() {
    var u = D.user, h = '';
    h += '<div class="brand-bar"><div class="brand-title">' + I('sparkles') + E(D.info.botName) + '<span class="brand-tag">AI CORE</span></div><div class="live-pill"><i class="live"></i>ONLINE</div></div>';
    h += '<div class="hb tp" data-view="profile"><div class="pf">' + avatar(u) + '<div style="min-width:0;flex:1"><div class="gr" id="gr">' + (typed ? E(u.greeting) : '') + '</div><div class="nm">' + E(u.name) + '<span class="lvp">LV ' + u.level + '</span></div><div class="sb">' + status(u) + (u.chat ? ' · ' + E(u.chat) : '') + '</div></div><div class="chev">' + I('chevron-right') + '</div></div>' + levelBar(u) + '</div>';
    h += '<div class="chips"><span class="chip"><i class="live"></i><span id="up"></span></span><span class="chip">' + I('clock') + '<span id="clk"></span>&nbsp;WIB</span><span class="chip">' + I('puzzle-piece') + D.info.total + ' fitur</span><span class="chip">' + I('user-group') + D.info.users + ' user</span></div>';
    h += '<div class="tiles3">';
    D.cats.forEach(function (c) {
      h += '<div class="tile k3 tp" data-cat="' + E(c.id) + '" style="--a:' + c.col[0] + ';--b:' + c.col[1] + '">' + (c.hot ? '<span class="hot">' + I('fire') + '</span>' : '') + '<div class="ce">' + I(c.icon) + '</div><div class="tt">' + E(c.label) + '</div><div class="tc">' + c.items.length + ' fitur</div></div>';
    });
    h += '</div>';
    if (!rndItem) rndItem = pickRandom();
    if (rndItem) h += '<div class="rnd"><div class="e">' + I('lightbulb') + '</div><div class="tx tp" data-c="' + E(rndItem.c) + '"><div class="t1">Coba fitur ini</div><div class="t2">' + I(rndItem.i) + E(P + rndItem.c) + '</div>' + (rndItem.d ? '<div class="t3">' + E(rndItem.d) + '</div>' : '') + '</div><button class="dice" data-dice="1" aria-label="Acak">' + I('dice') + '</button></div>';
    h += '<div class="bigbtn tp" data-view="all">' + I('book') + 'Buka Semua Menu (' + D.info.total + ' Fitur)</div>';
    return h;
  }
  function cats() {
    var max = 1;
    D.cats.forEach(function (c) { if (c.items.length > max) max = c.items.length; });
    var h = '<div class="p"><b>' + D.cats.length + ' Kategori Menu</b> · ' + D.info.total + ' Fitur Tersedia:</div>';
    D.cats.forEach(function (c) {
      h += '<div class="catrow tp" data-cat="' + E(c.id) + '" style="--a:' + c.col[0] + ';--b:' + c.col[1] + '"><div class="ce">' + I(c.icon) + '</div><div class="tx"><div class="n">' + E(c.label) + (c.hot ? I('fire') : '') + '</div><div class="d">' + E(c.desc || '') + '</div><div class="bar"><i style="width:' + Math.max(6, Math.round(c.items.length / max * 100)) + '%"></i></div></div><div class="cnt">' + c.items.length + '</div></div>';
    });
    return h;
  }
  function profile() {
    var u = D.user;
    function tl(ic, t, v) { return '<div class="tile"><div class="tl">' + I(ic) + t + '</div><div class="tv">' + E(v) + '</div></div>'; }
    function rw(ic, k, v) { return '<div class="row"><div class="k"><span class="ki">' + I(ic) + '</span>' + k + '</div><div class="v">' + E(v) + '</div></div>'; }
    var h = '<div class="hb"><div class="pf">' + avatar(u) + '<div style="min-width:0;flex:1"><div class="nm">' + E(u.name) + '<span class="lvp">LV ' + u.level + '</span></div><div class="sb">' + status(u) + (u.number ? ' · ' + E(u.number) : '') + '</div></div></div>' + levelBar(u) + '</div>';
    h += '<div class="tiles">' + tl('ticket', 'Energi / Limit', u.limit) + tl('wallet', 'Saldo Dompet', u.saldo) + tl('coins', 'Koin Emas', u.koin) + tl('building-columns', 'Tabungan Bank', u.bank) + '</div>';
    h += '<div class="panel">' + rw('robot', 'System', E(D.info.botName)) + rw('crown', 'Developer', E(D.info.botDev)) + rw('sliders', 'Bot Mode', D.info.mode) + rw('terminal', 'Command Prefix', P) + rw('puzzle-piece', 'Total Fitur', D.info.total + ' Perintah') + rw('user-group', 'Total Pengguna', D.info.users + ' User') + rw('shield-halved', 'Status Akun', u.isOwner ? '👑 Full Access Owner' : u.isPremium ? '⚡ VIP Premium Member' : '✅ Verified User') + '</div>';
    return h;
  }
  function catView() {
    var c = D.cats.filter(function (x) { return x.id === cat; })[0];
    if (!c) return '<div class="empty">' + I('face-frown') + 'Kategori tidak ada</div>';
    return '<div class="cathead" style="--a:' + c.col[0] + ';--b:' + c.col[1] + '"><div class="ce">' + I(c.icon) + '</div><div style="min-width:0;flex:1"><div class="n">' + E(c.label) + '</div><div class="d">' + E(c.desc || '') + '</div></div><span class="chip">' + c.items.length + ' fitur</span></div>' + '<div style="--a:' + c.col[0] + ';--b:' + c.col[1] + '">' + list(c.items) + '</div>';
  }
  var ALLP = [];
  D.cats.forEach(function (c) {
    var n = Math.max(1, Math.ceil(c.items.length / PER_ALL));
    for (var k = 0; k < n; k++) ALLP.push({ c: c, items: c.items.slice(k * PER_ALL, (k + 1) * PER_ALL), k: k, n: n });
  });
  function allView() {
    if (!ALLP.length) return '<div class="empty">' + I('face-frown') + 'Tidak ada menu</div>';
    clamp(ALLP.length);
    var p = ALLP[pg], c = p.c, h = '<div class="sec" style="--a:' + c.col[0] + ';--b:' + c.col[1] + '"><div class="sech tp" data-cat="' + E(c.id) + '"><div class="e">' + I(c.icon) + '</div><div class="n">' + E(c.label) + (p.n > 1 ? ' · ' + (p.k + 1) + '/' + p.n : '') + '</div><div class="c">' + c.items.length + '</div></div><div class="chips">';
    p.items.forEach(function (i) { h += '<span class="chip m tp" data-c="' + E(i.c) + '">' + I(i.i) + E(P + i.c) + '</span>'; });
    return h + '</div></div>' + pager();
  }

  var TABS = [['home', 'house', 'Beranda'], ['cats', 'folder-open', 'Kategori'], ['all', 'book', 'Semua'], ['profile', 'id-card', 'Profil']];
  function tabs() {
    var cur = view === 'cat' ? 'cats' : view;
    $('tabs').innerHTML = TABS.map(function (t) { return '<div class="tab tp' + (t[0] === cur && !q.trim() ? ' on' : '') + '" data-view="' + t[0] + '"><span class="ti">' + I(t[1]) + '</span>' + t[2] + '</div>'; }).join('');
  }

  function legal() {
    var l = D.legal;
    if (!l) return '';
    return '<div class="legal"><div class="lt">' + I('shield-halved') + E(l.title) + '</div><div class="lu">' + E(l.url) + '</div>' + (l.tag ? '<div class="lg">' + E(l.tag) + '</div>' : '') + '</div>';
  }

  function render() {
    var res = q.trim() ? find() : null, h;
    if (res) h = res.length ? '<div class="p">' + I('magnifying-glass') + ' <b>' + res.length + '</b> hasil untuk “' + E(q) + '”</div>' + list(res) : '<div class="empty">' + I('face-frown') + 'Tidak ada fitur yang cocok</div>';
    else if (view === 'cat') h = catView();
    else if (view === 'cats') h = cats();
    else if (view === 'all') h = allView();
    else if (view === 'profile') h = profile();
    else h = home();
    var s = $('scr');
    s.style.animation = 'none';
    void s.offsetWidth;
    s.style.animation = '';
    s.innerHTML = h + (res ? '' : legal());
    $('bk').style.display = view === 'home' && !res ? 'none' : '';
    tabs();
    tick();
    if (view === 'home' && !res && !typed) typeGreeting();
  }
  function typeGreeting() {
    typed = true;
    var el = $('gr'), txt = D.user.greeting, i = 0;
    if (!el || !txt) return;
    var iv = setInterval(function () {
      i++;
      el = $('gr');
      if (!el) return clearInterval(iv);
      el.textContent = txt.slice(0, i);
      if (i >= txt.length) clearInterval(iv);
    }, 35);
  }
  function tick() {
    var u = $('up'), c = $('clk');
    if (u) u.textContent = fmtUp(D.info.uptime + (Date.now() - t0) / 1000);
    if (c) c.textContent = clock();
  }

  function go(v, c) {
    view = v;
    if (c) cat = c;
    q = '';
    $('sr').value = '';
    pg = 0;
    render();
  }

  $('scr').addEventListener('click', function (e) {
    var n = e.target.closest ? e.target.closest('[data-pg],[data-c],[data-cat],[data-view],[data-dice]') : null;
    if (!n) return;
    if (n.hasAttribute('data-dice')) { rndItem = pickRandom(); return render(); }
    if (n.hasAttribute('data-pg')) {
      if (n.disabled) return;
      var v = n.getAttribute('data-pg');
      pg = v === 'first' ? 0 : v === 'last' ? lastN - 1 : pg + Number(v);
      return render();
    }
    if (n.hasAttribute('data-c')) return act(P + n.getAttribute('data-c'));
    if (n.hasAttribute('data-cat')) return go('cat', n.getAttribute('data-cat'));
    if (n.hasAttribute('data-view')) return go(n.getAttribute('data-view'));
  });
  $('tabs').addEventListener('click', function (e) {
    var n = e.target.closest ? e.target.closest('[data-view]') : null;
    if (n) go(n.getAttribute('data-view'));
  });
  $('bk').addEventListener('click', function () {
    if (q) { q = ''; $('sr').value = ''; } else view = view === 'cat' ? 'cats' : 'home';
    pg = 0;
    render();
  });
  $('sr').addEventListener('input', function () { q = this.value; pg = 0; render(); });
  setInterval(tick, 1000);
  render();
})();`;

/* =========================================================
 * BUILD RICH HTML MESSAGE PAYLOAD
 * ========================================================= */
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
    })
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
              messageText: title || "✨ MZKYZAK AI • Interactive Menu",
            },
          ],
          unifiedResponse: { data },
          contextInfo: {
            forwardingScore: 1,
            isForwarded: true,
            forwardedAiBotMessageInfo: { botJid: "0@bot" },
            forwardOrigin: 4,
          },
        },
      },
    },
  };
}

/* =========================================================
 * RENDER FULL HTML DOCUMENT
 * ========================================================= */
function renderFullHtml(dataObj, botName) {
  const b64 = Buffer.from(JSON.stringify(dataObj), "utf8").toString("base64");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>${botName} System</title>
${SVG_SPRITE}
<style>${CARD_CSS}</style>
</head>
<body>
<div class="wrap">
  <div class="card app" style="--a:#7c5cff;--b:#00d4ff;--ac:#7c5cff;--g3:#ff5ecb;--deep:#0a0714">
    <div class="orb o1"></div>
    <div class="orb o2"></div>
    <div class="orb o3"></div>
    <div class="veil"></div>
    <div class="grid"></div>
    <div class="topline"></div>
    <div class="content">
      <div class="top">
        <button class="bk" id="bk" style="display:none" aria-label="Kembali">
          <svg class="fi" aria-hidden="true"><use href="#f-angle-left"/></svg>
        </button>
        <div class="srw">
          <svg class="fi" aria-hidden="true"><use href="#f-magnifying-glass"/></svg>
          <input class="sr" id="sr" placeholder="Cari perintah atau fitur..." autocomplete="off">
        </div>
      </div>
      <div class="scr" id="scr"></div>
      <div class="tabs" id="tabs"></div>
      <div class="foot">⚡ ${botName} • Ultra Fast System</div>
    </div>
    <div class="toast" id="toast"></div>
  </div>
</div>
<script>
window.__D = '${b64}';
${CLIENT_JS}
</script>
</body>
</html>`;
}

/* =========================================================
 * MAIN HANDLER
 * ========================================================= */
async function handler(m, { sock, config: botConfig, db, uptime, text, args, usedPrefix }) {
  const prefix = usedPrefix || m.prefix || botConfig?.command?.prefix || ".";
  const user = db?.getUser ? (db.getUser(m.sender) || {}) : {};
  const groupData = m.isGroup && db?.getGroup ? (db.getGroup(m.chat) || {}) : {};
  const botMode = groupData.botMode || "md";

  // Category mode restrictions
  let modeAllowedMap = {
    md: null,
    cpanel: ["main", "group", "sticker", "owner", "tools", "panel"],
    store: ["main", "group", "sticker", "owner", "store"],
    pushkontak: ["main", "group", "sticker", "owner", "pushkontak"],
  };
  let modeExcludeMap = {
    md: ["panel", "pushkontak", "store"],
    cpanel: null,
    store: null,
    pushkontak: null,
  };

  try {
    const botmodePlugin = await import("../group/botmode.js");
    if (botmodePlugin && botmodePlugin.MODES) {
      const modes = botmodePlugin.MODES;
      modeAllowedMap = {};
      modeExcludeMap = {};
      for (const [key, val] of Object.entries(modes)) {
        modeAllowedMap[key] = val.allowedCategories;
        modeExcludeMap[key] = val.excludeCategories;
      }
    }
  } catch (e) {}

  const allowedCategories = modeAllowedMap[botMode];
  const excludeCategories = modeExcludeMap[botMode] || [];

  // Get raw categories and commands
  const rawCategories = getCategories();
  const commandsByCategory = getCommandsByCategory();
  const casesByCategory = getCasesByCategory();
  const totalCases = getCaseCount();

  // Sort categories according to priority order
  const sortedCategories = [...rawCategories].sort((a, b) => {
    const indexA = CATEGORY_ORDER.indexOf(a);
    const indexB = CATEGORY_ORDER.indexOf(b);
    return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
  });

  const catList = [];
  let totalCommandCount = 0;

  for (const category of sortedCategories) {
    if (category === "owner" && !m.isOwner) continue;
    if (allowedCategories && !allowedCategories.includes(category.toLowerCase())) continue;
    if (excludeCategories && excludeCategories.includes(category.toLowerCase())) continue;

    const pluginCmds = commandsByCategory[category] || [];
    const caseCmds = casesByCategory[category] || [];
    const allCmds = [...new Set([...pluginCmds, ...caseCmds])];
    if (allCmds.length === 0) continue;

    const meta = CAT_META[category] || {
      icon: "layer-group",
      label: category.charAt(0).toUpperCase() + category.slice(1),
      desc: `Kumpulan perintah ${category}`,
      col: ["#7c5cff", "#00d4ff"],
      hot: false,
    };

    const items = [];
    for (const cmd of allCmds) {
      totalCommandCount++;
      const p = getPlugin(cmd);
      const conf = p?.config || {};
      const desc = conf.description || `Fitur ${cmd}`;

      items.push({
        c: cmd,
        i: getCommandIcon(cmd, category),
        d: desc.length > 34 ? desc.slice(0, 32) + ".." : desc,
      });
    }

    catList.push({
      id: category,
      label: meta.label,
      desc: meta.desc,
      icon: meta.icon,
      col: meta.col,
      hot: !!meta.hot,
      items,
    });
  }

  // Profile Picture Fetching with Race Timeout (Max 1500ms to stay ultra fast & lightweight)
  let userAvatar = "";
  try {
    const getPp = sock?.profilePictureUrl ? sock.profilePictureUrl(m.sender, "image") : null;
    if (getPp) {
      userAvatar = await Promise.race([
        getPp,
        new Promise((_, reject) => setTimeout(() => reject(new Error("pp-timeout")), 1500)),
      ]);
    }
  } catch {
    userAvatar = "";
  }

  // Reliable UI Avatars fallback if private or unavailable
  if (!userAvatar) {
    const displayName = (m.pushName || user.name || "MZ").replace(/[^a-zA-Z0-9 ]/g, "").trim() || "MZ";
    userAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=7c5cff&color=ffffff&bold=true&size=128&rounded=true`;
  }

  // User stats & identity
  let userRole = "Member";
  let statusFa = "user";
  if (m.isOwner) {
    userRole = "Owner";
    statusFa = "crown";
  } else if (m.isPremium || user.isPremium) {
    userRole = "VIP Premium";
    statusFa = "bolt";
  }

  const userBalance = user.saldo ?? user.balance ?? user.money ?? 0;
  const userKoin = user.koin ?? 0;
  const userBank = user.bank ?? 0;
  const userLimit = (m.isOwner || m.isPremium) ? "Unlimited" : String(user.energi ?? user.limit ?? 25);
  const userLevel = user.level || 1;
  const userExp = user.exp || 0;
  const expNeed = userLevel * 1000;
  const expPct = Math.min(100, Math.floor((userExp / expNeed) * 100)) || 10;
  const greeting = getTimeGreeting();
  const uptimeSec = Math.floor(uptime ? uptime / 1000 : process.uptime());

  const botName = botConfig?.bot?.name || config.bot?.name || "MZKYZAK AI";
  const botDev = botConfig?.bot?.developer || config.bot?.developer || "mzkyzak";
  const botModeName = (botConfig?.mode || "Public").toUpperCase();
  const totalUsers = db?.getUserCount ? db.getUserCount() : 1;

  const cleanNumber = (m.sender || "").split("@")[0].split(":")[0];
  const userPhone = cleanNumber ? `+${cleanNumber}` : "";

  // Handle command arguments (.menu2 all, .menu2 profile, .menu2 cats, .menu2 <cat>)
  const argInput = (text || args?.join(" ") || "").trim().toLowerCase();
  let startView = "home";
  let selectedCat = null;

  if (argInput === "all" || argInput === "semua" || argInput === "full") {
    startView = "all";
  } else if (argInput === "profile" || argInput === "profil" || argInput === "me") {
    startView = "profile";
  } else if (argInput === "cats" || argInput === "kategori" || argInput === "cat") {
    startView = "cats";
  } else if (argInput) {
    const found = catList.find(
      (c) => c.id.toLowerCase() === argInput || c.label.toLowerCase() === argInput
    );
    if (found) {
      startView = "cat";
      selectedCat = found.id;
    }
  }

  // Construct Data Object (D)
  const D = {
    prefix,
    start: startView,
    cat: selectedCat,
    link: null,
    info: {
      botName,
      botDev,
      total: totalCommandCount + totalCases,
      users: totalUsers,
      uptime: uptimeSec,
      mode: botModeName,
    },
    user: {
      name: m.pushName || user.name || "User",
      number: userPhone,
      avatar: userAvatar,
      status: userRole,
      statusFa,
      greeting: `${greeting}, ${m.pushName || "Kawan"}`,
      level: userLevel,
      pct: expPct,
      exp: userExp,
      expNeed,
      chat: m.isGroup ? "Group Chat" : "Private Chat",
      saldo: `Rp ${formatNumber(userBalance)}`,
      koin: `${formatNumber(userKoin)}`,
      bank: `Rp ${formatNumber(userBank)}`,
      limit: userLimit,
      rank: 1,
      rankTotal: totalUsers,
      isOwner: !!m.isOwner,
      isPremium: !!(m.isPremium || user.isPremium),
    },
    cats: catList,
    legal: {
      title: `${botName} Verified Service`,
      url: botConfig?.saluran?.link || config.saluran?.link || "https://whatsapp.com/channel/0029VbDP6eW0bIdqEKgUBj2O",
      tag: "Official MZKYZAK Bot System • Ringan, Cepat & Terpercaya",
    },
    theme: "MZKYZAK Cyber v8",
  };

  // Render Full HTML
  const fullHtml = renderFullHtml(D, botName);

  // Relay via Baileys AIRich Message
  const relay = sock?.relayMessage || sock?.sock?.relayMessage;
  let sentSuccessfully = false;

  if (relay) {
    try {
      const payload = buildRichHtmlPayload(fullHtml, `✨ ${botName} • Interactive Menu`);
      await relay.call(sock, m.chat, payload, {});
      sentSuccessfully = true;
      try {
        await sock.sendMessage(m.chat, { react: { text: "✨", key: m.key } });
      } catch {}
    } catch (relayError) {
      console.error("[menu2] relayMessage error:", relayError.message);
    }
  }

  // Text fallback if relay fails (older WhatsApp clients)
  if (!sentSuccessfully) {
    let fallback = `╭━━━〔 *${botName.toUpperCase()}* 〕━━━╮\n`;
    fallback += `┃ 👤 *Nama:* ${m.pushName || "User"}\n`;
    fallback += `┃ 👑 *Status:* ${userRole}\n`;
    fallback += `┃ 🎫 *Limit:* ${userLimit}\n`;
    fallback += `┃ 💰 *Saldo:* Rp ${formatNumber(userBalance)}\n`;
    fallback += `┃ ⚡ *Level:* Lv.${userLevel}\n`;
    fallback += `┃ ⏱️ *Uptime:* ${formatUptime(uptime)}\n`;
    fallback += `┃ 📊 *Total:* ${totalCommandCount + totalCases} fitur\n`;
    fallback += `╰━━━━━━━━━━━━━━━━━━━━╯\n\n`;
    fallback += `💡 *Kategori Menu:*\n`;
    for (const c of catList) {
      fallback += `> 📂 *${c.label}* (${c.items.length} fitur) → \`${prefix}menu2 ${c.id}\`\n`;
    }
    fallback += `\n_Catatan: Menu web interaktif membutuhkan WhatsApp versi terbaru._`;
    await m.reply(fallback);
  }

  // Audio menu execution (if enabled in database)
  const isAudioActive = db?.setting ? db.setting("audioMenu") !== false : false;
  if (isAudioActive) {
    try {
      const audioAssetPath = botConfig?.assets?.["mzkyzak-mp3"] || config.assets?.["mzkyzak-mp3"];
      if (audioAssetPath && fs.existsSync(audioAssetPath)) {
        await sock.sendMessage(
          m.chat,
          {
            audio: fs.readFileSync(audioAssetPath),
            mimetype: "audio/mpeg",
            ptt: false,
          },
          { quoted: m }
        );
      }
    } catch (audioErr) {
      console.error("[menu2] Audio menu error:", audioErr.message);
    }
  }
}

export { pluginConfig as config, handler };
export default {
  config: pluginConfig,
  handler,
};
