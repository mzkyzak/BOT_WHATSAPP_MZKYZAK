# 📐 Spesifikasi & Use Case Diagram: BOT MZKYZAK (WhatsApp Multi-Device)

Dokumen ini memuat analisis **Use Case Diagram profesional** berstandar UML, arsitektur framework sistem, alur sekuensial (Sequence Diagram), struktur direktori, serta panduan operasional lengkap untuk menjalankan **BOT MZKYZAK** (WhatsApp Multi-Device v3.3.0).

---

## 👥 1. Identifikasi Aktor Sistem

| Aktor | Tipe | Peran & Hak Akses Utama |
| :--- | :--- | :--- |
| **👤 Pengguna (User)** | Human Actor | Mengakses perintah publik di obrolan pribadi (PC) maupun grup: bermain game interaktif AIRich, cek NIK/KTP, asisten AI, downloader media, dan cek profil/limit. |
| **👮 Admin Grup** | Human Actor | Mengelola grup: aktivasi antilink, antivirtex, sambutan (welcome/leave), hidetag, tagall, kick member, dan buka/tutup grup. |
| **👑 Bot Owner / Super Admin** | Human Actor | Kendali penuh sistem: evaluasi kode JavaScript (`eval`), restart bot, kelola server VPS/Pterodactyl panel, broadcast massal (JPM), serta backup/reset database. |
| **📱 WhatsApp Network (Baileys MD)** | External System | Gateway protokol WhatsApp Multi-Device (WebSocket) untuk pertukaran pesan teks, media, reaksi, serta transmisi payload interaktif `GenAIaeacdsnwHtmlPrimitive` (AIRich). |
| **☁️ Third-Party APIs & Scrapers** | External System | Layanan eksternal penyedia data: parser NIK/Dukcapil, AI engine (Gemini / OpenAI), downloader API (TikTok, YouTube, IG), dan BMKG. |
| **🗄️ Host Server & Database** | Internal System | Server runtime (Node.js >= 22), SQLite/JSON Database, Local Storage file, serta API Panel Pterodactyl. |

---

## 📊 2. Master Use Case Diagram (UML Architecture)

Diagram use case berikut memetakan seluruh interaksi antar Aktor, Subsistem Inti, serta dependensi `<<include>>` dan `<<extend>>`:

```mermaid
flowchart LR
    %% Definisi Aktor Manusia
    subgraph ACTORS_HUMAN ["👤 Aktor Manusia"]
        U["👤 Pengguna (User)"]
        GA["👮 Admin Grup"]
        BO["👑 Owner Bot"]
    end

    %% Lingkup Sistem Utama
    subgraph SYSTEM ["🖥️ SISTEM UTAMA BOT MZKYZAK (v3.3.0)"]
        
        %% Subsistem Core & Keamanan
        subgraph MOD_CORE ["Core System & Security Pipeline"]
            UC_MSG(["📨 Terima & Parsing Pesan"])
            UC_AUTH(["🔒 Validasi Hak Akses & Cooldown"])
            UC_ENERGY(["⚡ Cek Energi & Limit Harian"])
            UC_LOG(["📝 Pencatatan Error (mzkyzak-error)"])
        end

        %% Subsistem Game AIRich
        subgraph MOD_GAME ["Modul Game Interaktif AIRich"]
            UC_PLAY_GAME(["🎮 Main Game Interaktif AIRich"])
            UC_GAME_MARIO(["🍄 Super Mario NES 1-1"])
            UC_GAME_GD(["📐 Geometry Dash Pro"])
            UC_GAME_STICK(["⚔️ Stickman Multiverse Portal"])
            UC_GAME_TEXT(["🧩 Game Tebak / RPG Teks"])
            UC_GAME_ECO(["🪙 Klaim Reward & Saldo Koin"])
        end

        %% Subsistem Tools & Scraper NIK
        subgraph MOD_TOOLS ["Modul Tools & Scraper"]
            UC_NIK(["🪪 Cek & Validasi NIK KTP"])
            UC_SCRAPE_NIK(["🔍 Scrape Data Daerah & Bansos"])
            UC_OCR(["📷 OCR Gambar ke Teks"])
            UC_WHOIS(["🌐 Cek IP & Info Operator"])
        end

        %% Subsistem AI & Multimedia
        subgraph MOD_AI_MEDIA ["Modul AI & Media Processing"]
            UC_AI(["🤖 Tanya Asisten AI (Gemini / GPT)"])
            UC_DL(["📥 Download Media (TikTok / YT / IG)"])
            UC_STICKER(["🖼️ Pembuat Stiker & Edit Audio"])
        end

        %% Subsistem Administrasi Grup
        subgraph MOD_GROUP ["Modul Manajemen Grup"]
            UC_ANTILINK(["🛡️ Proteksi Anti-Link & Virtex"])
            UC_HIDETAG(["📢 Hidetag & Pengumuman Grup"])
            UC_WELCOME(["👋 Sambutan Member Baru"])
            UC_KICK(["🚫 Kick / Mute Anggota"])
        end

        %% Subsistem Owner & Server
        subgraph MOD_SERVER ["Modul Server & Kontrol Owner"]
            UC_PANEL(["🖥️ Kelola Server Panel Pterodactyl"])
            UC_JPM(["📣 Broadcast Massal (JPM)"])
            UC_EVAL(["⚙️ Eksekusi Terminal / Eval Code"])
            UC_BACKUP(["💾 Backup & Sinkronisasi DB"])
        end

    end

    %% Definisi Sistem Eksternal
    subgraph ACTORS_EXT ["🌐 Sistem Eksternal & Cloud"]
        WA["📱 WhatsApp / Baileys MD Socket"]
        EXT_API["☁️ Scraper API & AI Providers"]
        VPS["🗄️ Host Server, FS & Database"]
    end

    %% Hubungan Aktor User
    U --> UC_PLAY_GAME
    U --> UC_GAME_TEXT
    U --> UC_NIK
    U --> UC_OCR
    U --> UC_WHOIS
    U --> UC_AI
    U --> UC_DL
    U --> UC_STICKER

    %% Hubungan Aktor Admin Grup
    GA --> UC_HIDETAG
    GA --> UC_ANTILINK
    GA --> UC_WELCOME
    GA --> UC_KICK

    %% Hubungan Aktor Owner
    BO --> UC_PANEL
    BO --> UC_JPM
    BO --> UC_EVAL
    BO --> UC_BACKUP

    %% Dependensi <<include>>
    UC_PLAY_GAME -.->|"<<include>>"| UC_AUTH
    UC_NIK -.->|"<<include>>"| UC_AUTH
    UC_AI -.->|"<<include>>"| UC_AUTH
    UC_DL -.->|"<<include>>"| UC_AUTH
    UC_AUTH -.->|"<<include>>"| UC_ENERGY
    UC_NIK -.->|"<<include>>"| UC_SCRAPE_NIK

    %% Relasi Generalisasi & Spesialisasi Game
    UC_PLAY_GAME --- UC_GAME_MARIO
    UC_PLAY_GAME --- UC_GAME_GD
    UC_PLAY_GAME --- UC_GAME_STICK

    %% Dependensi <<extend>>
    UC_PLAY_GAME -.->|"<<extend>>"| UC_GAME_ECO
    UC_GAME_TEXT -.->|"<<extend>>"| UC_GAME_ECO
    UC_AUTH -.->|"<<extend>>"| UC_LOG

    %% Koneksi ke Eksternal
    SYSTEM <--> WA
    UC_SCRAPE_NIK <--> EXT_API
    UC_AI <--> EXT_API
    UC_DL <--> EXT_API
    UC_PANEL <--> VPS
    UC_BACKUP <--> VPS
```

---

## 🛠️ 3. Rincian Alur Operasional (Sequence & Activity Diagram)

### A. Use Case: Bermain Game AIRich Interaktif (`.geometri`, `.supermario`, `.stickman`)

Alur eksekusi game interaktif berbasis HTML5 Canvas yang dirender langsung di WhatsApp:

```mermaid
sequenceDiagram
    autonumber
    actor Player as Pengguna (Player)
    participant WA as WhatsApp Client
    participant Bot as Core Dispatcher (index.js)
    participant GamePlugin as Plugin Game (AIRich)
    participant Engine as HTML5 Canvas & WebAudio Engine

    Player->>WA: Ketik perintah (.geometri / .mario / .stickman)
    WA->>Bot: Event 'messages.upsert' via Baileys Socket
    Bot->>Bot: Validasi Cooldown (5 dtk) & Kuota Energi
    Bot->>GamePlugin: Jalankan handler(m, { client })
    GamePlugin->>GamePlugin: Siapkan HTML Payload + WebAudio Synth + Canvas Logic
    GamePlugin->>WA: client.relayMessage(AIRich / GenAIaeacdsnwHtmlPrimitive)
    WA->>Player: Munculkan Tampilan Layar Penuh / Kartu Interaktif
    Player->>Engine: Klik tombol "MULAI MAIN" pada Layar Menu
    Engine->>Engine: Inisialisasi Audio Context & Canvas Render Loop (60 FPS)
    loop Siklus Gameplay Berlangsung
        Player->>Engine: Input Sentuhan (Lompat / Serang / Double Jump / Masuk Portal)
        Engine->>Engine: Kalkulasi Fisika, Gravitasi, Collision Hitbox & Partikel
    end
    Engine->>Player: Tampilkan Skor Akhir / Game Over / Koin Terkumpul
```

#### Keunggulan Arsitektur Game AIRich:
1. **Self-Contained Payload:** Bebas dari dependensi CDN gambar eksternal yang rawan error CORS. Seluruh sprite dikalkulasi procedural via Vector Canvas API.
2. **Web Audio Procedural Synthesis:** Menghasilkan musik 8-bit NES dan sound effects autentik (Jump, Coin, Bump, Warp, Katana Swing) secara sintesis frekuensi osilator tanpa mengunduh file MP3/WAV besar.
3. **Payload Sanitized:** Ukuran string HTML terjaga di bawah batas kritis protokol WhatsApp (~58.700 bytes) agar kartu pesan selalu terkirim mulus.

---

### B. Use Case: Validasi & Parsing Data NIK KTP (`.ceknik` / `.nikparser`)

Alur pengolahan NIK KTP 16 digit:

```mermaid
sequenceDiagram
    autonumber
    actor User as Pengguna (User)
    participant Bot as Command Router
    participant Parser as NIK Engine (lib/nik.js)
    participant PublicDB as External Scraper / Data Publik

    User->>Bot: Kirim pesan: .nikparser 3517072109020003
    Bot->>Bot: Regex Match 16 Digit Numerik
    alt Format NIK Tidak Valid (< 16 Digit / Huruf)
        Bot-->>User: Kirim pesan error format & panduan penggunaan
    else Format Valid (16 Digit Angka)
        Bot->>Parser: parseNIK(nikString)
        Parser->>Parser: Dekonstruksi struktur kode:
        Note over Parser: [2 digit: Provinsi] [2 digit: Kab/Kota] [2 digit: Kec]<br/>[6 digit: Tgl-Bln-Thn Lahir (+40 wanita)] [4 digit: No Urut]
        Parser->>PublicDB: Fetch status verifikasi data demografi & bansos
        PublicDB-->>Parser: Return data nama/wilayah publik
        Parser->>Parser: Hitung usia tepat, rentang hari ultah, dan zodiak
        Parser-->>Bot: Kembalikan payload JSON terstruktur
        Bot-->>User: Kirimkan format kartu informasi lengkap & rapi
    end
```

---

### C. Use Case: Sistem Keamanan & Moderasi Grup

Diagram keputusan sistem penjaga grup dari spam, virtex, dan link berbahaya:

```mermaid
flowchart TD
    A["Pesan Masuk di Grup WhatsApp"] --> B{"Apakah Pengirim adalah Admin / Owner?"}
    B -- Ya --> C["Izinkan Pesan & Eksekusi Perintah Admin Langsung"]
    B -- Tidak --> D{"Evaluasi Filter Keamanan Grup"}
    
    D -->|Tautan Grup WA / Undangan| E{"Fitur Antilink Aktif?"}
    E -- Ya --> F["Hapus Pesan Otomatis (Delete Message)"]
    F --> G["Keluarkan Pelanggar (Kick) / Berikan Peringatan"]
    
    D -->|Karakter Ekstrem / Virtex Crash| H["Hapus Pesan & Karantina Pengirim"]
    D -->|Tag Status / Story Spam| I["Terapkan Tindakan Anti-Tag Status"]
    D -->|Pesan Teks / Media Normal| J["Teruskan ke Command Dispatcher Biasa"]
```

---

### D. Use Case: Kontrol Server, Panel Pterodactyl & Owner Bot

```mermaid
flowchart TD
    A["Pesan Perintah Owner (.panel / .eval / .jpm)"] --> B{"Verifikasi JID: Apakah Nomor Owner?"}
    B -- Bukan Owner --> C["Kirim Notifikasi: 'Akses Ditolak: Khusus Owner'"]
    B -- Terverifikasi Owner --> D{"Pilih Tindakan Sistem"}
    
    D -->|Eval JS / Terminal| E["Eksekusi Sandbox JavaScript via Node.js VM"]
    E --> F["Format Output / Stacktrace & Kirim ke Chat"]
    
    D -->|Panel Pterodactyl| G["Kirim Permintaan ke API Server Pterodactyl"]
    G --> H["Buat Server Baru / Ambil Status Node & RAM"]
    
    D -->|Broadcast JPM| I["Ambil Daftar Target JID Grup"]
    I --> J["Kirim Pesan Siaran Massal dengan Jeda Aman Anti-Banned"]
```

---

## ⚙️ 4. Arsitektur Framework & Cara Kerja Sistem

Sistem **BOT MZKYZAK** dibangun di atas lingkungan **Node.js (ESM Module)** menggunakan arsitektur modular yang stabil dan efisien:

```mermaid
flowchart TD
    subgraph INGRESS ["1. Ingress & Socket Layer"]
        WA_NET["Jaringan WhatsApp"] <--> BAILEYS["Baileys Multi-Device Socket"]
        CLEAN["Clean Baileys Script (Cache Purge)"] --> BAILEYS
    end

    subgraph MIDDLEWARE ["2. Middleware & Message Pipeline"]
        BAILEYS --> EVT["Event: messages.upsert"]
        EVT --> SANITIZE["Sanitasi & Normalisasi Pesan"]
        SANITIZE --> AUTH["Auth Guard & Cooldown Checker"]
        SANITIZE --> G_SEC["Group Security (Antilink/Virtex)"]
    end

    subgraph DISPATCHER ["3. Plugin Command Dispatcher"]
        AUTH --> ROUTER{"Router Perintah (Prefix: . / ! / #)"}
        ROUTER -->|Kategori: Game| PLUG_GAME["plugins/game/ (AIRich Engine)"]
        ROUTER -->|Kategori: Tools| PLUG_TOOLS["plugins/tools/ (NIK / OCR)"]
        ROUTER -->|Kategori: AI| PLUG_AI["plugins/ai/ (Gemini / Claude)"]
        ROUTER -->|Kategori: Downloader| PLUG_DL["plugins/downloader/"]
        ROUTER -->|Kategori: Group| PLUG_GRP["plugins/group/"]
        ROUTER -->|Kategori: Owner| PLUG_OWN["plugins/owner/"]
    end

    subgraph OUTPUT ["4. Output & Error Handling"]
        PLUG_GAME --> RICH_MSG["AIRich (GenAIaeacdsnwHtmlPrimitive)"]
        PLUG_TOOLS --> TEXT_MSG["Pesan Teks Terformat / Media"]
        ROUTER -.->|Terjadi Kesalahan| ERR_MOD["mzkyzak-error.js (Trace Logging)"]
        RICH_MSG --> BAILEYS
        TEXT_MSG --> BAILEYS
    end
```

### 1. Ingress & Koneksi Baileys
- Mendukung koneksi multi-device melalui **Pairing Code** (tanpa perlu scan QR) atau **QR Code Terminal**.
- State autentikasi disimpan di folder `session/` dan dibersihkan dari sesi usang secara otomatis melalui `scripts/clean-baileys.js`.

### 2. Pipeline Pesan & Security Guard
- Setiap pesan yang masuk didekode dari protobuf WhatsApp.
- Diproses melalui antrean anti-spam dan cooldown per-user untuk mencegah _rate-limiting_ atau _socket freeze_.

### 3. Dynamic Plugin Loader
- Sistem menggunakan import dinamis ESM (`import()`). Plugin baru di folder `plugins/` dapat ditambahkan atau diubah tanpa harus mematikan koneksi bot.
- Tiap modul mengekspor objek konfigurasi:
  ```javascript
  export const pluginConfig = {
    name: 'nama-fitur',
    alias: ['alias1', 'alias2'],
    category: 'game / tools / ai / group / owner',
    cooldown: 5,
    isOwner: false,
    isGroup: false
  };
  export default async function handler(m, { client, text, args }) { ... }
  ```

---

## 📁 5. Struktur Direktori Proyek

```plaintext
BOT_MZKYZAK/
├── config.js                     # Konfigurasi global (Owner, Nama Bot, Prefix, API Keys)
├── index.js                      # Entry point utama & inisialisasi socket Baileys
├── package.json                  # Dependensi runtime Node.js >= 22 & scripts
├── preview.html                  # File preview layout pesan & game
├── USE_CASE_DIAGRAM_BOT_MZKYZAK.md # Dokumen Spesifikasi Use Case & Panduan Arsitektur
│
├── plugins/                      # Direktori Plugin Modular
│   ├── ai/                       # Integrasi LLM (Gemini, ChatGPT, Claude)
│   ├── downloader/               # Scraper TikTok, YouTube, Instagram
│   ├── game/                     # Game interaktif AIRich & Game Teks
│   │   ├── geometri.js           # Geometry Dash Pro (Double Jump, Gold Coins, Wide Canvas)
│   │   ├── supermario.js         # Super Mario NES 1-1 (Authentic Bricks, Goomba, Chiptune)
│   │   └── stickman.js           # Stickman Multiverse (Portal, Combo, 3 Worlds)
│   ├── group/                    # Administrasi Grup (Antilink, Hidetag, Welcome)
│   ├── owner/                    # Menu Owner, Broadcast JPM, Eval, Restart
│   └── tools/                    # Cek NIK KTP, OCR, IP Whois, Translate
│
├── lib/                          # Library pembantu (Helper & Utils)
│   ├── canvas.js                 # Manipulasi grafis Canvas
│   ├── database.js               # Handler pembacaan database lokal
│   ├── nik.js                    # Parser data NIK & algoritma demografi
│   └── serialize.js              # Parser normalisasi pesan Baileys
│
├── src/
│   └── lib/
│       └── mzkyzak-error.js      # Pusat penanganan & logging galat bot
│
├── scripts/
│   └── clean-baileys.js          # Script pembersih cache & sesi Baileys
│
├── session/                      # Penyimpanan kredensial multi-device WhatsApp
└── storage/                      # Folder penyimpanan aset lokal, cache, & database JSON
```

---

## 🚀 6. Panduan Lengkap Cara Menjalankan Proyek

### A. Prasyarat Sistem
- **Node.js**: Versi `22.0.0` atau yang lebih baru.
- **Git**: Terpasang di sistem.
- **FFmpeg**: Terinstal untuk pemrosesan stiker dan konversi audio (opsional namun disarankan).

### B. Langkah Instalasi Dependensi
Buka terminal (PowerShell atau Bash) di direktori bot:

```bash
# Masuk ke direktori bot
cd BOT_MZKYZAK

# Pasang semua pustaka yang dibutuhkan
npm install
```

### C. Konfigurasi Bot (`config.js`)
Edit file `config.js` menggunakan editor teks favorit:
1. Masukkan nomor telepon Owner bot (format internasional tanpa `+`, contoh: `628xxxxxxxxxx`).
2. Tentukan nama bot, prefix perintah (default: `.`), dan API Key layanan jika diperlukan.

### D. Menghubungkan ke WhatsApp (Pairing Code)
Jalankan perintah start:

```bash
npm start
```
1. Bot akan menjalankan `scripts/clean-baileys.js` untuk merapikan cache.
2. Pada terminal, pilih metode **Pairing Code**.
3. Masukkan nomor WhatsApp yang akan dijadikan akun bot.
4. Salin 8 digit kode pairing yang muncul di terminal.
5. Buka WhatsApp di ponsel Anda:
   - Ketuk menu **Titik Tiga (Android)** atau **Pengaturan (iOS)**
   - Pilih **Perangkat Tertaut (Linked Devices)** > **Tautkan Perangkat**
   - Pilih **Tautkan dengan nomor telepon saja**
   - Masukkan 8 digit kode pairing tersebut.
6. Tunggu hingga terminal menampilkan status **Connected / Online**.

### E. Menjalankan di Background / Server VPS (PM2)
Agar bot tetap aktif 24 jam meskipun jendela terminal ditutup:

```bash
# Pasang PM2 secara global
npm install -g pm2

# Jalankan bot dengan PM2
pm2 start index.js --name "bot-mzkyzak"

# Simpan proses agar otomatis aktif setelah server reboot
pm2 save
pm2 startup
```

Untuk memantau performa dan log bot:
```bash
pm2 logs bot-mzkyzak      # Melihat log real-time
pm2 monit                 # Memantau penggunaan RAM & CPU
pm2 restart bot-mzkyzak   # Restart bot
```

---

## 📋 7. Matriks Hak Akses & Fitur (Role-Permission Matrix)

| Kategori Modul | Fitur & Perintah Utama | Pengguna (User) | Admin Grup | Owner Bot | Dependensi Utama |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Game Engine** | `.geometri`, `.supermario`, `.stickman` | ✅ | ✅ | ✅ | Baileys AIRich, HTML5 Canvas, WebAudio |
| **Game Teks** | `.tebakgambar`, `.asahotak`, `.rpg` | ✅ | ✅ | ✅ | Database JSON / Local Storage |
| **Tools & NIK** | `.nikparser`, `.ceknik`, `.ocr`, `.whois` | ✅ | ✅ | ✅ | Scraper Kemendagri/KPU, Canvas OCR |
| **AI Assistant** | `.ai`, `.gemini`, `.claude`, `.brat` | ✅ | ✅ | ✅ | Google GenAI API / OpenRouter |
| **Downloader** | `.tiktok`, `.ytmp4`, `.ytmp3`, `.ig` | ✅ | ✅ | ✅ | Scraper Downloader / Cheerio |
| **Stiker & Media**| `.s`, `.toimg`, `.tovideo`, `.bass` | ✅ | ✅ | ✅ | Fluent-FFmpeg, File-Type |
| **Grup Publik** | `.hidetag`, `.tagall`, `.group open/close`| ❌ | ✅ | ✅ | WhatsApp Group Metadata Socket |
| **Grup Keamanan**| `.antilink`, `.antivirtex`, `.kick`, `.welcome`| ❌ | ✅ | ✅ | Middleware Filter & Auto-Delete |
| **Panel VPS** | `.panel`, `.listsrv`, `.createserver` | ❌ | ❌ | ✅ | Pterodactyl Application API |
| **Owner Utama** | `.eval`, `.jpm`, `.restart`, `.backup` | ❌ | ❌ | ✅ | Node.js VM Sandbox, Child Process |

---

*Dokumen disusun secara otomatis dan profesional untuk pengembangan, audit arsitektur, dan pemeliharaan BOT MZKYZAK.*
