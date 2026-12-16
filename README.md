<div align="center">

# 🚀 MZKYZAK-MD (Version 50.0)

### WhatsApp Multi-Device Bot • Modular Plugin & Dynamic Case Architecture

<p>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-%3E%3D22.0.0-brightgreen.svg?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"></a>
  <a href="https://github.com/WhiskeySockets/Baileys"><img src="https://img.shields.io/badge/Engine-Baileys%20%2B%20Ourin-blue.svg?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Baileys"></a>
  <a href="#"><img src="https://img.shields.io/badge/Version-50.0.0--LTS-orange.svg?style=for-the-badge" alt="Version 50.0"></a>
  <a href="https://whatsapp.com/channel/0029VbB37bgBfxoAmAlsgE0t"><img src="https://img.shields.io/badge/WhatsApp-Channel%20Resmi-25D366.svg?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp Channel"></a>
  <a href="#-daftar-fitur-lengkap-v500"><img src="https://img.shields.io/badge/Features-1300%2B%20Commands-red.svg?style=for-the-badge" alt="Features"></a>
</p>

<p>
  <b>MZKYZAK-MD v50.0</b> adalah WhatsApp Bot Multi-Device modern dengan arsitektur <b>Modular Plugin System (36 Kategori)</b> dan <b>Dynamic Case Handler</b>. Dirancang untuk kecepatan respon tinggi, stabilitas jangka panjang, serta pengalaman visual interaktif (<i>Native Flow Buttons, Carousel, AI Rich Response, Voice Note Menu, & Live Weather</i>).
</p>

[Instalasi](#-panduan-instalasi--deployment) • [Konfigurasi](#%EF%B8%8F-panduan-konfigurasi-configjs) • [Daftar Fitur](#-daftar-fitur-lengkap-v500) • [Troubleshooting](#-faq--troubleshooting)

</div>

---

## 🌟 Keunggulan Utama MZKYZAK-MD v50.0

| Fitur / Keunggulan | Deskripsi & Nilai Tambah |
| :--- | :--- |
| ⚡ **Fast & Ultra Stable** | Respon cepat dengan manajemen antrean dan cache memori efisien (`p-queue` & `lru-cache`). |
| 🧩 **Modular Plugin & Hot Reload** | Tambah atau edit file plugin di `./plugins/` — bot otomatis memuat ulang tanpa perlu restart penuh. |
| 🤖 **AI Persona & Groq Whisper** | Integrasi Google Gemini AI, AutoAI Persona (**Bella Clarissa**), serta transkripsi audio/video via Groq Whisper. |
| 🎨 **Interactive UI Engine** | Mendukung Live Weather Header (Open-Meteo), Native Flow Buttons, Carousel, Audio PTT, & Rich Table/HTML. |
| ☁️ **Automated VPS & Panel** | Kelola server Pterodactyl, Admin Panel, serta Cloud VPS (Linode & DigitalOcean) langsung dari chat WhatsApp. |
| 🛍️ **Store Bot & QRIS Dynamic** | Sistem toko otomatis lengkap dengan katalog produk, order system, QRIS dinamis, dan generator invoice gambar. |
| 🛡️ **Multi-Layer Group Defense** | AntiLink, AntiLinkGc, AntiTagSW, AntiViewOnce, AntiDelete, AntiToxic (Auto Warn/Kick), AntiBot, & AntiCall. |
| ⚔️ **Full RPG Game & Clan War** | Sistem RPG lengkap (Mining, Fishing, Dungeon, Crafting), 30+ Game Tebak-tebakan & Mini-App, serta Clan War. |
| 📱 **Lintas Platform** | Berjalan lancar di Linux VPS (Ubuntu/Debian), Windows PowerShell, Android Termux, & Pterodactyl Panel. |

---

## 📂 Struktur Direktori Proyek

```text
BOT_MZKYZAK/
├── assets/                 # Asset media (audio MP3, banner image, video GIF, font)
├── case/                   # Dynamic Case Command Handler System (mzkyzak.js)
├── config.js               # Pusat konfigurasi utama (Owner, Session, API Keys, Prompts)
├── data/                   # Data statis JSON & aset pendukung
├── database/               # Penyimpanan database utama (users, groups, settings)
├── index.js                # Entry point utama aplikasi
├── lib/                    # Helper library tambahan
├── package.json            # Daftar dependensi & script manajemen
├── plugins/                # Modular Plugin System (36 Kategori, 900+ file)
│   ├── ai/                 # Gemini, AutoAI, DeepSeek, Image Generator
│   ├── anime/              # Anime Search, Waifu, Otakudesu, Manga
│   ├── aplikasi/           # Kalender, Kalkulator, Utilitas Aplikasi
│   ├── asupan/             # Media hiburan asupan
│   ├── attack/             # Security & stress-test utilities
│   ├── canvas/             # Canvas Editor, Brat Canvas, Rank Cards
│   ├── cek/                # Cek sifat, khodam, jodoh, hoki
│   ├── clan/               # Sistem Clan RPG & Clan War
│   ├── convert/            # Converter media (Sticker, MP3, VN, Image, GIF)
│   ├── download/           # TikTok, YouTube, IG, FB, Spotify, CapCut, dll.
│   ├── downloader/         # Downloader tambahan & live stream
│   ├── ephoto/             # Ephoto360 & TextPro Logo Generator
│   ├── fun/                # Hiburan, Simi Chat, Truth or Dare
│   ├── game/               # Tebak Gambar, Tebak-tebakan, 2048, Catur, Werewolf, Slot
│   ├── group/              # Manajemen & sistem keamanan grup WA
│   ├── info/               # Bot Info, Speedtest, Latency, Runtime
│   ├── islamic/            # Al-Quran, Audio Murattal, Jadwal Sholat
│   ├── jpm/                # Jasa Promosi / Broadcast Massal
│   ├── main/               # Menu Utama, Allmenu, Ping, Totalfitur, Rules
│   ├── media/              # Audio Effects (Bass, Slow, Nightcore, Reverse)
│   ├── nsfw/               # Content Restricted (Toggleable)
│   ├── owner/              # Command khusus Owner (Eval, Exec, BC, Deploy)
│   ├── panel/              # Pterodactyl Panel Server Manager
│   ├── primbon/            # Ramalan Primbon Jawa, Zodiak, Arti Nama
│   ├── pushkontak/         # Push Kontak Grup & VCF Exporter
│   ├── random/             # Random Meme, Quotes, Facts, Cosplay
│   ├── rpg/                # Mining, Fishing, Adventure, Dungeon, Shop
│   ├── search/             # Google, Wikipedia, Pinterest, Lyrics, BMKG
│   ├── stalker/            # IG, TikTok, MLBB, & FF Stalker
│   ├── sticker/            # Sticker Maker, SWM, Telegram Sticker Importer
│   ├── store/              # Sistem Bot Toko (Products, QRIS, Invoice)
│   ├── tools/              # Tourl (15+ Host), OCR, SSWeb, TempMail, Transcribe
│   ├── tts/                # Text-To-Speech (Elon Musk, Anime, Google TTS)
│   ├── user/               # User Profile, Level, XP, Limit, Registrasi
│   ├── utility/            # Kalkulator, Translator, Timezone
│   └── vps/                # Linode & DigitalOcean VPS Management
├── session/                # Sesi autentikasi WhatsApp (Baileys Session)
├── src/                    # Core engine, Baileys wrapper, builder, & handler
└── temp/                   # Direktori temporary pemrosesan file
```

---

## 📋 Daftar Fitur Lengkap (v50.0)

Bot ini dilengkapi **1.300+ fitur & command** yang terbagi ke dalam **36 Kategori Plugin** & **Case Handler**:

<details>
<summary><b>🏠 1. Main & Info Menu</b></summary>

- `.menu` / `.help` — Menu utama dengan tampilan interaktif.
- `.allmenu` / `.fullmenu` — Menampilkan seluruh command per kategori.
- `.ping` / `.ping2` — Cek latency, CPU, RAM, Disk, & status sistem real-time.
- `.totalfitur` — Statistik jumlah fitur & distribusi per kategori.
- `.botstatus` / `.runtime` — Informasi uptime dan performa server bot.
- `.owner` / `.rules` / `.donasi` — Kontak owner, aturan, dan info dukungan.
- `.listallplugin` / `.listallcase` — Daftar seluruh plugin dan case aktif.

</details>

<details>
<summary><b>🤖 2. Artificial Intelligence (AI)</b></summary>

- `.ai <pertanyaan>` — Tanya jawab berbasis Google Gemini AI.
- `.autoai <on/off>` — Mode AI otomatis (**Bella Clarissa**).
- `.gpt4` / `.deepseek` — Model AI generatif untuk analisis & coding.
- `.remini` / `.hd` / `.removebg` — Peningkatan resolusi foto & hapus background otomatis.
- `.videotranscribe` — Transkripsi audio/video ke teks via Groq Whisper.
- `.promptgen` / `.bratai` — Generator prompt & stiker canvas AI.

</details>

<details>
<summary><b>📥 3. Downloader System</b></summary>

- `.tiktok` / `.instagram` / `.facebook` — Unduh media sosial tanpa watermark.
- `.play` / `.ytmp3` / `.ytmp4` — Cari dan unduh audio/video YouTube HD.
- `.spotify` / `.soundcloud` — Unduh musik dari Spotify & SoundCloud.
- `.mediafire` / `.gdrive` / `.capcut` / `.pinterest` / `.douyin` / `.rednote` — Unduh file & media dari berbagai platform.

</details>

<details>
<summary><b>👥 4. Group Management & Protection</b></summary>

- `.hidetag` / `.tagall` / `.linkgc` / `.revoke` — Manajemen anggota & undangan grup.
- `.kick` / `.add` / `.promote` / `.demote` / `.setname` / `.setdesc` / `.setppgc` — Kontrol admin grup.
- `.antilink` / `.antiviewonce` / `.antidelete` / `.antitoxic` / `.antibot` / `.antitagsw` — Sistem proteksi grup berlapis.
- `.botmode <md/cpanel/store/pushkontak>` — Atur mode kategori fitur di grup.

</details>

<details>
<summary><b>🎮 5. Games, Tebak-Tebakan & RPG</b></summary>

- **Tebak-Tebakan (dengan gambar)**: `.tebaktebakan`, `.tebakgambar`, `.tebakkata`, `.tebakkalimat`, `.tebaklagu`, `.tebakkimia`, `.tebakbendera`, `.tebakhewan`, `.tebakheroml`, dan 20+ game tebak lainnya.
- **Mini-Apps & Multiplayer**: `.2048`, `.balap`, `.zuma`, `.warspear`, `.catur`, `.tictactoe`, `.werewolf`, `.uno`, `.sudoku`.
- **Full RPG & Clan War**: `.adventure`, `.mining`, `.fishing`, `.hunt`, `.dungeon`, `.crafting`, `.createclan`, `.clanwar`.

</details>

<details>
<summary><b>🛠️ 6. Sticker, Tools, Store, Panel & Owner</b></summary>

- **Sticker & Canvas**: `.sticker`, `.swm`, `.toimg`, `.tovideo`, `.brat`, `.qc`, `.smeme`, `.welcomecard`.
- **Tools**: `.tourl` (15+ host), `.ocr`, `.ssweb`, `.tempmail`, `.sendngl`, `.nulis`, `.nikparser`, `.hdvid`, `.invoicemaker`.
- **Store & Panel**: `.listproduk`, `.addproduk`, `.qris`, `.order`, `.addpanel`, `.createadmin`, `.linode`, `.digitalocean`.
- **Islamic, Primbon, TTS, JPM**: `.alquran`, `.jadwalsholat`, `.cekkhodam`, `.tts`, `.jpm`, `.pushkontak`, `.savekontak`.
- **Owner**: `.addprem`, `.addowner`, `.broadcast`, `.clearsession`, `.deploy`, `>` (Eval JS), `$` (Exec Terminal).

</details>

---

## ⚙️ Persyaratan Sistem (System Requirements)

- **Node.js**: `>= 22.0.0` (Rekomendasi Node.js 22 LTS).
- **FFmpeg**: Wajib terpasang di sistem untuk pemrosesan stiker, audio, dan video.
- **Git**: Untuk cloning & update repository.
- **OS**: Linux (Ubuntu/Debian), Windows 10/11, macOS, atau Android (Termux).

---

## 🚀 Panduan Instalasi & Deployment

### 📱 1. Termux (Android)

```bash
pkg update && pkg upgrade -y
pkg install git nodejs-lts ffmpeg libwebp -y

git clone https://github.com/mzkyzak/BOT_WHATSAPP_MZKYZAK.git
cd BOT_WHATSAPP_MZKYZAK
npm install
nano config.js
npm start
```

### 🐧 2. Linux VPS (Ubuntu / Debian) + PM2

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs ffmpeg git build-essential

git clone BOT_WHATSAPP_MZKYZAK](https://github.com/mzkyzak/BOT_WHATSAPP_MZKYZAK.git)
cd BOT_WHATSAPP_MZKYZAK
npm install

sudo npm install -g pm2
pm2 start index.js --name "mzkyzak-bot"
pm2 save
pm2 startup
```

### 💻 3. Windows (PowerShell / CMD)

1. Install **Node.js v22+** dari [nodejs.org](https://nodejs.org/) dan **FFmpeg** (tambahkan folder `bin` ke **System PATH**).
2. Jalankan perintah berikut di folder project:

```powershell
npm install
npm run dev    # Mode development
npm start      # Mode production
```

### 🖥️ 4. Panel Pterodactyl

1. Upload seluruh file project ke Panel Pterodactyl.
2. Atur **Startup Command** ke `npm start` atau `node index.js` dengan **Egg Node.js 22+ & FFmpeg**.
3. Klik **Start Server** dan pantau **Console** untuk mendapatkan kode pairing.

---

## 📲 Cara Menghubungkan Bot (Pairing Code)

1. Jalankan bot (`npm start` atau `npm run dev`).
2. Console akan menampilkan **8-Digit Kode Pairing**.
3. Buka WhatsApp di HP -> **Setelan** -> **Perangkat Tertaut** -> **Tautkan Perangkat**.
4. Pilih **"Tautkan dengan nomor telepon saja"**, lalu masukkan kode 8-digit tersebut.
5. Sesi tersimpan otomatis di folder `./session/`.

---

## ⚙️ Panduan Konfigurasi (`config.js`)

Edit file `config.js` di root project sebelum menjalankan bot:

```javascript
const config = {
  owner: {
    name: "mzkyzak",
    number: ["6285810192529"],
  },
  session: {
    pairingNumber: "6285810192529",
    usePairingCode: true, // true = Pairing Code 8-Digit, false = QR Code
  },
  bot: {
    name: "mzkyzak BOT",
    version: "50.0",
    developer: "mzkyzak",
  },
  command: {
    prefix: ".",
  },
  energi: {
    enabled: true,
    default: 99999,
    premium: 99999999,
    owner: -1, // Unlimited
  },
  saluran: {
    id: "120363400911374213@newsletter",
    name: "Join Saluran Resmi mzkyzak",
    link: "https://whatsapp.com/channel/0029VbB37bgBfxoAmAlsgE0t",
  },
  APIkey: {
    lolhuman: "YOUR_LOLHUMAN_KEY",
    groq: "gsk_...",
    google: "AIzaSy...",
  },
};
```

---

## ❓ FAQ & Troubleshooting

<details>
<summary><b>Kenapa muncul Connection Closed (Error 440 / 401)?</b></summary>

Biasanya terjadi karena bentrokan sesi atau file watcher aktif saat development. Pastikan hanya ada 1 instance bot berjalan untuk nomor yang sama, atau hapus folder `./session/` lalu pairing ulang.

</details>

<details>
<summary><b>Kenapa pembuatan stiker / audio / video gagal?</b></summary>

Pastikan **FFmpeg** sudah terpasang dan terdaftar di PATH sistem. Verifikasi dengan menjalankan `ffmpeg -version` di terminal.

</details>

<details>
<summary><b>Bagaimana cara mengganti nomor akun bot?</b></summary>

Hapus folder `./session/`, ubah `session.pairingNumber` di `config.js`, lalu jalankan ulang `npm start`.

</details>

---

## 📞 Saluran & Dukungan Resmi

- 📢 **Saluran WhatsApp Resmi**: [Join Saluran MZKYZAK-MD](https://whatsapp.com/channel/0029VbDP6eW0bIdqEKgUBj2O)
- 👨‍💻 **Developer Contact**: `wa.me/6285810192529`

<div align="center">
  <br>
  <b>⭐ Berikan Star pada repository ini jika MZKYZAK-MD v50.0 bermanfaat! ⭐</b>
</div>
