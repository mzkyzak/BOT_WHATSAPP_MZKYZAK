<div align="center">

# 🚀 MZKYZAK-MD (Version 50.0 / Core v3.3.0)

### WhatsApp Multi-Device Bot • Modular Plugin, Dynamic Case & AIRich Architecture

<p>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-%3E%3D22.0.0-brightgreen.svg?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"></a>
  <a href="https://github.com/WhiskeySockets/Baileys"><img src="https://img.shields.io/badge/Engine-Baileys%20v7%20%2B%20MZKYZAK%20Wrapper-blue.svg?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Baileys"></a>
  <a href="#"><img src="https://img.shields.io/badge/Version-50.0.0--LTS-orange.svg?style=for-the-badge" alt="Version"></a>
  <a href="#2-project-overview--verified-counts"><img src="https://img.shields.io/badge/Plugins-927%20Files%20%7C%2036%20Categories-red.svg?style=for-the-badge" alt="Plugins"></a>
  <a href="#10-uml-architecture-diagrams-all-20-diagrams"><img src="https://img.shields.io/badge/UML-20%20Mermaid%20Diagrams-purple.svg?style=for-the-badge" alt="UML"></a>
</p>

<p>
  <b>MZKYZAK-MD</b> adalah WhatsApp Bot Multi-Device berbasis Node.js (&gt;= 22.0.0) dengan arsitektur <b>Modular Plugin System</b>, <b>Dynamic Case Handler</b>, dan ekosistem <b>AIRich</b> (Web Games HTML5, Mini-Apps, &amp; Interactive Tables). Seluruh dokumentasi dan <b>20 diagram UML</b> di bawah ini digabungkan langsung di <code>README.md</code> berdasarkan audit source code aktual.
</p>

</div>

---

## 📑 Table of Contents

1. [Project Introduction](#1-project-introduction)
2. [Project Overview & Verified Counts](#2-project-overview--verified-counts)
3. [Features & Capabilities](#3-features--capabilities)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [Repository Directory Structure & Explanation](#6-repository-directory-structure--explanation)
7. [System Actors](#7-system-actors)
8. [Master Use Case Diagram](#8-master-use-case-diagram)
9. [Use Case Diagrams per Aktor & Subsistem](#9-use-case-diagrams-per-aktor--subsistem)
10. [UML Architecture Diagrams (Sequence, Activity, State, Component, Deployment)](#10-uml-architecture-diagrams-all-20-diagrams)
11. [AIRich Ecosystem (Web Games, Mini-Apps, Tables & Native Flow)](#11-airich-ecosystem)
12. [Core Engine (Connection, Socket, Handler, Middleware, Plugin, Case)](#12-core-engine)
13. [Database & Storage](#13-database--storage)
14. [Installation, Configuration & Deployment](#14-installation-configuration--deployment)
15. [Troubleshooting, Testing & Known Limitations](#15-troubleshooting-testing--known-limitations)
16. [Version History, Credits & License](#16-version-history-credits--license)

---

## 1. Project Introduction

**MZKYZAK-MD** (`package.json` name: `mzkyzak-md`, core `3.3.0`, release doc `v50.0.0-LTS`) adalah platform otomasi dan hiburan WhatsApp Multi-Device yang menggabungkan pemrosesan pesan asinkron, manajemen grup berlapis, sistem RPG & store, integrasi AI, serta mini-app HTML5 interaktif.

---

## 2. Project Overview & Verified Counts

Seluruh metrik di bawah **diverifikasi langsung dari source code** (mengecualikan `node_modules/`, `.git/`, dan `session/`):

| Metrik Audit | Jumlah Terverifikasi | Keterangan |
| :--- | :---: | :--- |
| **Total Direktori** | **89** | Seluruh folder aktif di workspace |
| **Total File** | **1.339** | Seluruh file kode, data JSON, & aset |
| **Kategori Plugin** | **36** | Folder kategori di `plugins/` |
| **Total File Plugin** | **927** | 926 aktif (`isEnabled !== false`), 1 non-aktif |
| **Unique Plugin Commands** | **832** | Nama command unik (`config.name`) |
| **Unique Plugin Aliases** | **2.294** | Alias unik (`config.alias`) |
| **Dynamic Case Commands** | **11** | Case di `case/mzkyzak.js` |
| **AIRich Web Games (HTML5)** | **67** | Plugin `plugins/game/` dengan `GenAIaeacdsnwHtmlPrimitive` |
| **AIRich Applications** | **3** | `kalender`, `kalkulator`, `tentangmzkyzak` (`plugins/aplikasi/`) |
| **AIRich Lainnya (AI/DL/Main/Owner/Attack)** | **16** | Plugin non-game/non-aplikasi dengan `AIRich` / `botForwardedMessage` |
| **`sendTable()` Plugins** | **3** | `ping2`, `stats`, `totalfitur` (`plugins/main/`) |
| **Event Handlers Utama** | **5** | `messageHandler`, `groupHandler`, `messageUpdateHandler`, `groupSettingsHandler`, `handleAntiRemoveFromUpsert` |

---

## 3. Features & Capabilities

- **Main & Info (`21` plugins)**: Menu interaktif (`.menu`, `.menu2`), statistik sistem (`.ping`, `.ping2`), distribusi fitur (`.totalfitur`, `.stats`).
- **AI & Transkripsi (`50` plugins)**: Google Gemini, AutoAI (`src/lib/mzkyzak-auto-ai.js`), DeepSeek, pemrosesan gambar, & Groq Whisper.
- **Games & Tebak-Tebakan (`122` plugins)**: **67** Web Game HTML5 (`2048`, `balap`, `zuma`, `warspear`, `catur`, `tetris`, `dino`, dll.) + puluhan game tebak-tebakan (`tebaktebakan`, `tebakgambar`, `tebakkata`, dll. via `src/lib/mzkyzak-games.js`).
- **RPG & Clan (`76` plugins)**: `67` plugin RPG + `9` plugin Clan War.
- **Group & Security (`101` plugins)**: AntiLink, AntiJudol, AntiPhising, AntiToxic, AntiViewOnce, AntiDelete, AntiBot, AntiTagSW.
- **Downloader & Media (`30` plugins)**: TikTok, YouTube, Instagram, Facebook, Spotify, CapCut, Pinterest, Google Drive, MediaFire.
- **Tools, Sticker, Canvas (`110` plugins)**: `63` tools (`tourl`, `ocr`, `ssweb`, `nikparser`), `23` sticker, `24` canvas.
- **Owner, Panel, VPS, Store (`190` plugins)**: `148` owner, `22` Pterodactyl panel, `6` Linode/DigitalOcean VPS, `14` store/QRIS.

---

## 4. Technology Stack

- **Runtime**: Node.js `>= 22.0.0` (ESM `"type": "module"`).
- **WhatsApp Engine**: `baileys` (`^7.0.0`) + `protococktail` + custom wrapper `src/vendor/mzkyzak-baileys/index.js` (`mzkyzak`).
- **Web & API Server**: `http` + `ws` (`src/web/server.js`) & `fastify` (`src/api/server.js`).
- **Media & Canvas**: `fluent-ffmpeg`, `ffmpeg-static`, `sharp`, `@napi-rs/canvas`, `skia-canvas`, `jimp`, `wa-sticker-formatter`.
- **Performance & Queue**: `p-queue`, `lru-cache`, `node-cache`, `rate-limiter-flexible`.

---

## 5. System Architecture

### Diagram 11: System Architecture Diagram

```mermaid
flowchart TB
    subgraph External["External Systems"]
        WA["WhatsApp Multi-Device Network"]
        APIS["Third-Party APIs<br/>(Gemini, Groq, Downloader, BMKG, Open-Meteo)"]
        PANEL["Pterodactyl / Linode / DigitalOcean APIs"]
    end

    subgraph Runtime["BOT MZKYZAK-MD Runtime (Node.js >= 22)"]
        ENTRY["index.js<br/>Bootloader & Schedulers"]
        CONN["src/connection.js<br/>startConnection()"]
        BAILEYS["src/vendor/mzkyzak-baileys/index.js<br/>makeWASocketWrapper + AIRich + sendTable"]
        HANDLER["src/handler.js<br/>messageHandler()"]
        SER["src/lib/mzkyzak-serialize.js<br/>Message Serializer & LID Resolver"]
        MID["src/lib/mzkyzak-middleware.js<br/>Permission, Mode, RateLimiter"]
        PROT["src/lib/mzkyzak-group-protection.js<br/>AntiLink, AntiToxic, AntiDelete"]
        PLUG["src/lib/mzkyzak-plugins.js<br/>Plugin Loader (927 files / 36 cats)"]
        CASE["case/mzkyzak.js<br/>Dynamic Case Handler (11 cases)"]
        GAMES["src/lib/mzkyzak-games.js<br/>Tebak-tebakan & Session Engine"]
        WEB["src/web/server.js & src/api/server.js<br/>HTTP/WS Mini-App & API Server"]
        DB["src/lib/mzkyzak-database.js<br/>JSON Database (Flush 5s)"]
    end

    WA <-->|"WebSocket / Noise Protocol"| BAILEYS
    ENTRY --> CONN
    ENTRY --> DB
    ENTRY --> PLUG
    ENTRY --> WEB
    CONN --> BAILEYS
    BAILEYS -->|"messages.upsert"| HANDLER
    HANDLER --> SER
    SER --> PROT
    PROT --> MID
    MID --> PLUG
    MID --> CASE
    MID --> GAMES
    PLUG -->|"HTTP / REST"| APIS
    PLUG -->|"Cloud / Panel API"| PANEL
    PLUG --> DB
    GAMES --> DB
    PLUG -->|"relayMessage / sendMessage"| BAILEYS
```

---

## 6. Repository Directory Structure & Explanation

```text
BOT_MZKYZAK/
├── assets/          # Audio MP3, gambar banner (mzkyzak-games.jpg, dll), video, font
├── case/            # Dynamic Case Handler (mzkyzak.js - 11 case commands)
├── config.js        # Pusat konfigurasi bot (Owner, Session, API Keys, Saluran)
├── data/            # Data pendukung statis
├── database/        # Penyimpanan utama JSON (users, groups, settings, stats, sewa)
├── index.js         # Entry point utama & inisialisasi scheduler
├── lib/             # Helper tambahan (awang-ytdlp.js, sticker.js)
├── package.json     # Dependensi & npm scripts
├── plugins/         # 927 file plugin modular dalam 36 kategori
├── session/         # Kredensial sesi Baileys (jangan dipublikasikan)
├── src/             # Core engine, api/, web/, scraper/, data/, lib/, vendor/
└── temp/            # Direktori file sementara
```

---

## 7. System Actors

| Aktor | Tipe | Peran & Hak Akses Utama |
| :--- | :--- | :--- |
| **👤 Pengguna (User)** | Human Actor | Mengakses perintah publik di PC maupun grup: game AIRich, tebak-tebakan, AI, downloader, sticker, tools, RPG, & store. |
| **👮 Admin Grup** | Human Actor | Mengelola grup: antilink, antitoxic, antiviewonce, antidelete, hidetag, tagall, kick/promote/demote, & botmode. |
| **👑 Bot Owner / Super Admin** | Human Actor | Kendali penuh sistem: `eval` (`>`), `exec` (`$`), kelola VPS/Pterodactyl panel, broadcast/JPM, & backup database. |
| **📱 WhatsApp Network (Baileys MD)** | External System | Gateway protokol WhatsApp Multi-Device (WebSocket) untuk pesan teks, media, Native Flow, & payload `AIRich`. |
| **☁️ Third-Party APIs & Scrapers** | External System | Penyedia data eksternal: Gemini, Groq Whisper, Downloader APIs, Open-Meteo, BMKG, Linode, DigitalOcean, Pterodactyl. |
| **🗄️ Host Server & Database** | Internal System | Runtime Node.js `>= 22`, FFmpeg, serta JSON Database (`database/`). |

---

## 8. Master Use Case Diagram

### Diagram 1: Master Use Case Diagram

```mermaid
flowchart LR
    User(["👤 Pengguna (User)"])
    Admin(["👮 Admin Grup"])
    Owner(["👑 Bot Owner"])

    subgraph Boundary["BOT MZKYZAK-MD System"]
        UC1(("Akses Menu & Info"))
        UC2(("Gunakan AI & Tools"))
        UC3(("Download Media"))
        UC4(("Main Game & RPG"))
        UC5(("Gunakan AIRich Apps"))
        UC6(("Kelola Proteksi Grup"))
        UC7(("Moderasi Anggota Grup"))
        UC8(("Kontrol Sistem & Eval"))
        UC9(("Kelola Panel & VPS"))
        UC10(("Broadcast & Database"))
    end

    WA(["📱 WhatsApp Network"])
    API(["☁️ Third-Party APIs"])
    DB(["🗄️ Local JSON Database"])

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5

    Admin --> UC6
    Admin --> UC7
    Admin -.->|inherits| User

    Owner --> UC8
    Owner --> UC9
    Owner --> UC10
    Owner -.->|inherits| Admin

    UC1 --> WA
    UC2 --> API
    UC3 --> API
    UC4 --> DB
    UC5 --> WA
    UC6 --> WA
    UC9 --> API
    UC10 --> DB
```

---

## 9. Use Case Diagrams per Aktor & Subsistem

### Diagram 2: User Use Case Diagram

```mermaid
flowchart LR
    User(["👤 Pengguna (User)"])

    subgraph Boundary["User Capabilities (BOT MZKYZAK-MD)"]
        U1(("Registrasi & Profil<br/>.daftar, .profile, .level"))
        U2(("Menu & Statistik<br/>.menu, .menu2, .ping2, .totalfitur"))
        U3(("AI & Transkripsi<br/>.ai, .autoai, .videotranscribe"))
        U4(("Media Downloader<br/>.tiktok, .play, .ig, .spotify"))
        U5(("Sticker & Canvas<br/>.sticker, .brat, .qc, .toimg"))
        U6(("Tools & Utilitas<br/>.tourl, .ocr, .nikparser, .ssweb"))
        U7(("Game Tebak & Mini-App<br/>.tebaktebakan, .2048, .balap"))
        U8(("RPG & Clan<br/>.mining, .fishing, .dungeon"))
        U9(("Store & Order<br/>.listproduk, .order, .qris"))
        U_LIM(("Validasi Limit & Cooldown<br/>&lt;&lt;include&gt;&gt;"))
    end

    User --> U1
    User --> U2
    User --> U3
    User --> U4
    User --> U5
    User --> U6
    User --> U7
    User --> U8
    User --> U9

    U3 -.->|"<<include>>"| U_LIM
    U4 -.->|"<<include>>"| U_LIM
    U5 -.->|"<<include>>"| U_LIM
```

### Diagram 3: Group Admin Use Case Diagram

```mermaid
flowchart LR
    Admin(["👮 Admin Grup"])

    subgraph Boundary["Group Administration (BOT MZKYZAK-MD)"]
        A1(("Moderasi Member<br/>.kick, .add, .promote, .demote"))
        A2(("Broadcast Grup<br/>.hidetag, .tagall"))
        A3(("Pengaturan Grup<br/>.setname, .setdesc, .setppgc, .linkgc"))
        A4(("Aktifkan Proteksi Link<br/>.antilink, .antilinkgc, .antilinkall"))
        A5(("Aktifkan Anti Konten<br/>.antitoxic, .antiviewonce, .antidelete"))
        A6(("Aktifkan Anti Bot & TagSW<br/>.antibot, .antitagsw"))
        A7(("Atur Mode Bot Grup<br/>.botmode"))
        A_CHK(("Verifikasi Status Admin<br/>&lt;&lt;include&gt;&gt;"))
    end

    Admin --> A1
    Admin --> A2
    Admin --> A3
    Admin --> A4
    Admin --> A5
    Admin --> A6
    Admin --> A7

    A1 -.->|"<<include>>"| A_CHK
    A3 -.->|"<<include>>"| A_CHK
    A4 -.->|"<<include>>"| A_CHK
    A5 -.->|"<<include>>"| A_CHK
```

### Diagram 4: Bot Owner Use Case Diagram

```mermaid
flowchart LR
    Owner(["👑 Bot Owner"])

    subgraph Boundary["Owner & System Control (BOT MZKYZAK-MD)"]
        O1(("Evaluasi & Eksekusi<br/>Eval JS (>) & Exec ($)"))
        O2(("Manajemen Akses<br/>.addprem, .delprem, .addowner"))
        O3(("Manajemen Plugin<br/>.getplugin, hot-reload"))
        O4(("Broadcast & Promosi<br/>.bc, .jpm, .pushkontak"))
        O5(("Panel Pterodactyl<br/>.addpanel, .createadmin, .delsrv"))
        O6(("Cloud VPS Manager<br/>.linode, .digitalocean"))
        O7(("Maintenance & Backup<br/>.clearsession, backup DB"))
        O8(("JadiBot Manager<br/>Multi-session child sockets"))
        O_AUTH(("Verifikasi Nomor Owner<br/>&lt;&lt;include&gt;&gt;"))
    end

    Owner --> O1
    Owner --> O2
    Owner --> O3
    Owner --> O4
    Owner --> O5
    Owner --> O6
    Owner --> O7
    Owner --> O8

    O1 -.->|"<<include>>"| O_AUTH
    O2 -.->|"<<include>>"| O_AUTH
    O5 -.->|"<<include>>"| O_AUTH
    O6 -.->|"<<include>>"| O_AUTH
```

### Diagram 5: AIRich Ecosystem Use Case Diagram

```mermaid
flowchart LR
    User(["👤 Pengguna"])
    WA(["📱 WhatsApp Client"])

    subgraph Boundary["AIRich Ecosystem (mzkyzak-baileys & mzkyzak-builder)"]
        E1(("Kirim Web Game HTML5<br/>GenAIaeacdsnwHtmlPrimitive"))
        E2(("Kirim Aplikasi Interaktif<br/>kalender, kalkulator, tentangmzkyzak"))
        E3(("Kirim Tabel Terstruktur<br/>GenATableUXPrimitive via sendTable()"))
        E4(("Kirim AI / Code Rich Card<br/>GenAIMarkdownText & GenAICode"))
        E5(("Normalisasi Payload Rich<br/>GenAIUnifiedResponse & botJid 0@bot"))
    end

    User --> E1
    User --> E2
    User --> E3
    User --> E4
    E1 -.->|"<<include>>"| E5
    E2 -.->|"<<include>>"| E5
    E3 -.->|"<<include>>"| E5
    E4 -.->|"<<include>>"| E5
    E5 --> WA
```

### Diagram 6: AIRich Web Game Use Case Diagram

```mermaid
flowchart LR
    User(["👤 Player"])

    subgraph Boundary["AIRich Web Games (67 Plugin HTML5)"]
        G1(("Pilih & Mulai Game<br/>.2048, .balap, .zuma, .warspear, .catur"))
        G2(("Render Canvas / DOM Game<br/>Inline HTML5 + CSS + JS"))
        G3(("Kontrol Touch / Swipe / Keyboard"))
        G4(("Hitung Skor & Game State<br/>LocalStorage / In-Memory"))
        G5(("Fallback Pesan Teks<br/>&lt;&lt;extend&gt;&gt; jika gagal kirim"))
    end

    User --> G1
    G1 --> G2
    User --> G3
    G3 --> G4
    G5 -.->|"<<extend>>"| G1
```

### Diagram 7: AIRich Applications Use Case Diagram

```mermaid
flowchart LR
    User(["👤 Pengguna"])

    subgraph Boundary["AIRich Applications (3 Mini-Apps + Menu/Ping)"]
        AP1(("Buka Kalender Interaktif<br/>.kalender"))
        AP2(("Buka Kalkulator Ilmiah<br/>.kalkulator"))
        AP3(("Buka Info Sistem & Bot<br/>.tentangmzkyzak, .ping"))
        AP4(("Buka Menu Interaktif Web<br/>.menu2"))
        AP5(("Lihat Tabel Statistik<br/>.ping2, .totalfitur, .stats"))
    end

    User --> AP1
    User --> AP2
    User --> AP3
    User --> AP4
    User --> AP5
```

### Diagram 8: Plugin Management Use Case Diagram

```mermaid
flowchart LR
    Owner(["👑 Bot Owner"])
    Sys(["⚙️ Bootloader (index.js)"])

    subgraph Boundary["Plugin Management Subsystem"]
        P1(("Scan & Load Plugins<br/>36 Kategori, 927 File"))
        P2(("Register Command & Aliases<br/>832 Commands, 2294 Aliases"))
        P3(("Hot Reload Plugin<br/>Reload saat file berubah"))
        P4(("Inspect Plugin List<br/>.lplugin / .listallplugin"))
        P5(("Validasi Export config & handler<br/>&lt;&lt;include&gt;&gt;"))
    end

    Sys --> P1
    Owner --> P3
    Owner --> P4
    P1 -.->|"<<include>>"| P2
    P1 -.->|"<<include>>"| P5
    P3 -.->|"<<include>>"| P5
```

### Diagram 9: WhatsApp Connection Use Case Diagram

```mermaid
flowchart LR
    Owner(["👑 Operator / Owner"])
    WA(["📱 WhatsApp Servers"])

    subgraph Boundary["WhatsApp Connection Subsystem"]
        C1(("Inisialisasi Socket Baileys<br/>makeWASocketWrapper()"))
        C2(("Autentikasi Pairing Code<br/>8-Digit Code"))
        C3(("Autentikasi QR Code<br/>Terminal QR"))
        C4(("Simpan Kredensial Sesi<br/>./session/"))
        C5(("Auto Reconnect & Sync LID<br/>connection.update"))
    end

    Owner --> C1
    C1 --> C2
    C1 --> C3
    C2 --> C4
    C3 --> C4
    C1 <--> WA
    C5 <--> WA
```

### Diagram 10: Database Management Use Case Diagram

```mermaid
flowchart LR
    Handler(["⚙️ Handler & Plugins"])
    Owner(["👑 Bot Owner"])

    subgraph Boundary["Database Management Subsystem"]
        D1(("Load JSON Stores<br/>users, groups, settings, stats, sewa"))
        D2(("Read / Write In-Memory Cache"))
        D3(("Auto-Flush ke Disk<br/>Interval 5000 ms"))
        D4(("Auto Backup & Daily Pruner<br/>mzkyzak-backup & data-pruner"))
        D5(("Validasi Integritas JSON<br/>validateJsonFile()"))
    end

    Handler --> D2
    Owner --> D4
    D1 -.->|"<<include>>"| D5
    D2 --> D3
    D3 -.->|"<<include>>"| D5
```

---

## 10. UML Architecture Diagrams (All 20 Diagrams)

*(Diagram 1–10 ada di bagian 8 & 9, Diagram 11 ada di bagian 5. Berikut Diagram 12–20.)*

### Diagram 12: Component Diagram

```mermaid
flowchart LR
    subgraph Core["Core Modules"]
        IDX["index.js"]
        CFG["config.js"]
        CON["src/connection.js"]
        HND["src/handler.js"]
    end

    subgraph Vendor["Baileys & Builders"]
        MB["src/vendor/mzkyzak-baileys/index.js"]
        BLD["src/lib/mzkyzak-builder.js"]
        SKT["src/lib/mzkyzak-socket.js"]
    end

    subgraph Routing["Command & Feature Routing"]
        PLG["src/lib/mzkyzak-plugins.js"]
        CAS["case/mzkyzak.js"]
        GME["src/lib/mzkyzak-games.js"]
        CTX["src/lib/mzkyzak-context.js"]
    end

    subgraph Storage["Data & Assets"]
        DBS["src/lib/mzkyzak-database.js"]
        AST["src/lib/mzkyzak-asset-manager.js"]
        SES["session/"]
    end

    subgraph Plugins["plugins/ (36 Kategori)"]
        PG["plugins/game/ (122)"]
        PA["plugins/aplikasi/ (3)"]
        PM["plugins/main/ (21)"]
        PO["plugins/owner/ (148)"]
        PGR["plugins/group/ (101)"]
        POTH["31 Kategori Lainnya (532)"]
    end

    IDX --> CON
    IDX --> HND
    IDX --> PLG
    IDX --> DBS
    IDX --> AST
    CON --> MB
    CON --> SES
    CON --> CFG
    HND --> PLG
    HND --> CAS
    HND --> GME
    HND --> SKT
    PLG --> Plugins
    PG --> MB
    PG --> BLD
    PG --> GME
    PA --> MB
    PM --> MB
    GME --> CTX
    CTX --> AST
    CTX --> MB
```

### Diagram 13: Message Processing Sequence Diagram

```mermaid
sequenceDiagram
    participant WA as WhatsApp Network
    participant Conn as src/connection.js
    participant Hnd as src/handler.js
    participant Ser as mzkyzak-serialize.js
    participant Mid as mzkyzak-middleware.js
    participant Plg as Plugin / Case / Game
    participant Soc as mzkyzak-baileys

    WA->>Conn: Event messages.upsert
    Conn->>Hnd: messageHandler(m, sock)
    Hnd->>Ser: serialize(m, sock)
    Ser-->>Hnd: m (chat, sender, command, args, isOwner)
    Hnd->>Mid: checkPermission() & RateLimiter
    alt Akses Ditolak / Cooldown
        Mid-->>Hnd: Return block reason
        Hnd-->>Soc: Reply peringatan
    else Akses Diizinkan
        Hnd->>Plg: Eksekusi plugin.handler(m, ctx) / handleCommand()
        Plg->>Soc: sock.sendMessage() / sock.relayMessage()
        Soc-->>WA: Kirim respons ke chat
    end
```

### Diagram 14: WhatsApp Connection Lifecycle Diagram

```mermaid
sequenceDiagram
    participant Boot as index.js
    participant Conn as src/connection.js
    participant Auth as ./session/
    participant WA as WhatsApp Server

    Boot->>Conn: startConnection()
    Conn->>Auth: useMultiFileAuthState('./session')
    Conn->>WA: makeWASocket(version, auth, browser)
    alt Belum Terdaftar
        WA-->>Conn: connection.update (pairing/QR)
        Conn-->>Boot: Tampilkan Pairing Code / QR
        Boot->>WA: Konfirmasi tautan perangkat di HP
    end
    WA-->>Conn: connection.update (open)
    Conn->>Auth: creds.update -> saveCreds()
    Note over Conn,WA: Bot siap menerima messages.upsert
```

### Diagram 15: Plugin Loading Sequence Diagram

```mermaid
sequenceDiagram
    participant Boot as index.js
    participant Loader as mzkyzak-plugins.js
    participant FS as plugins/ (36 Kategori)
    participant Store as pluginStore

    Boot->>Loader: loadPlugins('./plugins')
    loop Setiap Kategori & File .js/.mjs
        Loader->>FS: import(filePath)
        FS-->>Loader: { config, handler, answerHandler? }
        alt Valid (has config & handler)
            Loader->>Store: Simpan ke commands, aliases, & categories Map
        else Invalid / Error Import
            Loader-->>Boot: Log error tanpa menghentikan bot
        end
    end
    Loader-->>Boot: Total plugin & command aktif siap digunakan
```

### Diagram 16: AIRich Rendering Sequence Diagram

```mermaid
sequenceDiagram
    participant User as User WhatsApp
    participant Plugin as Plugin (2048 / balap / ping2 / kalender)
    participant Builder as AIRich (mzkyzak-baileys / mzkyzak-builder)
    participant Relay as sock.relayMessage()
    participant WA as WhatsApp Client

    User->>Plugin: Kirim command (.2048 / .ping2)
    Plugin->>Builder: addSubmessage() + addSection() / addTable()
    Builder->>Builder: build() -> botForwardedMessage + richResponseMessage
    Builder->>Relay: sock.relayMessage(jid, msg)
    Relay->>Relay: Normalisasi __typename, botMetadata, botJid: "0@bot"
    Relay->>WA: Enkripsi & kirim proto.Message
    WA-->>User: Render Rich Card / Tabel / HTML5 Mini-App
```

### Diagram 17: Database Activity Diagram

```mermaid
flowchart TD
    Init([initDatabase]) --> Migrate["Cek Migrasi dari src/database/"]
    Migrate --> Load["Load users, groups, settings, stats, sewa (.json)"]
    Load --> Validate{"JSON Valid?"}
    Validate -- Tidak --> Recover["Fallback Default / Restore Backup"]
    Validate -- Ya --> Ready["Database Ready (In-Memory)"]
    Recover --> Ready
    Ready --> Mutate["Plugin / Handler Ubah Data"]
    Mutate --> MarkDirty["Tandai Flag dirty[store] = true"]
    MarkDirty --> Timer{"Interval Flush 5s<br/>Tercapai?"}
    Timer -- Ya --> WriteDisk["Tulis Atomic ke Disk (*.json)"]
    WriteDisk --> Ready
```

### Diagram 18: Message Handling Activity Diagram

```mermaid
flowchart TD
    Start([Pesan Masuk]) --> Debounce{"Lolos Debounce &<br/>Filter Self/Ignore?"}
    Debounce -- Tidak --> Stop([Abaikan])
    Debounce -- Ya --> Serialize["Serialisasi Pesan &<br/>Resolve LID/PN"]
    Serialize --> GroupProt["Cek Proteksi Grup<br/>(AntiLink, AntiToxic, AntiBot)"]
    GroupProt --> IsSession{"Balasan ke<br/>Sesi Game Aktif?"}
    IsSession -- Ya --> GameAns["Jalankan answerHandler()"]
    GameAns --> End([Selesai])
    IsSession -- Tidak --> HasPrefix{"Cocok Prefix /<br/>Command?"}
    HasPrefix -- Tidak --> AutoAI{"AutoAI / AutoDL<br/>Aktif?"}
    AutoAI -- Ya --> RunAuto["Jalankan AutoAI / AutoDL"]
    AutoAI -- Tidak --> Stop
    HasPrefix -- Ya --> CheckPerm["Cek Mode, Role, Limit, Cooldown"]
    CheckPerm -- Gagal --> ReplyErr["Kirim Pesan Penolakan"]
    CheckPerm -- Lolos --> Lookup{"Ada di pluginStore?"}
    Lookup -- Ya --> ExecPlugin["Jalankan plugin.handler()"]
    Lookup -- Tidak --> LookupCase{"Ada di case/mzkyzak.js?"}
    LookupCase -- Ya --> ExecCase["Jalankan handleCommand()"]
    LookupCase -- Tidak --> Suggest["Kirim Saran Command Mirip"]
    ExecPlugin --> End
    ExecCase --> End
    RunAuto --> End
    ReplyErr --> End
    Suggest --> End
```

### Diagram 19: Bot State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> Booting: node index.js
    Booting --> InitializingDB: initDatabase() & preloadAssets()
    InitializingDB --> LoadingPlugins: loadPlugins() (927 files)
    LoadingPlugins --> ConnectingWA: startConnection()
    ConnectingWA --> WaitingAuth: Belum ada session/
    WaitingAuth --> ConnectingWA: Pairing Code / QR Sukses
    ConnectingWA --> Connected: connection.update = open
    Connected --> ProcessingMessages: Ready (Schedulers & Handlers aktif)
    ProcessingMessages --> Reconnecting: Koneksi terputus (non-logout)
    Reconnecting --> ConnectingWA: Auto-reconnect
    Connected --> Stopped: Logged Out / Fatal Shutdown
    Stopped --> [*]
```

### Diagram 20: Deployment Diagram

```mermaid
flowchart TB
    subgraph ClientSide["Perangkat Pengguna"]
        WA_APP["WhatsApp Mobile / Web"]
        BROWSER["Browser (untuk WebApp / TKA)"]
    end

    subgraph Host["Host Server (VPS Linux / Windows / Termux / Pterodactyl)"]
        NODE["Node.js >= 22.0.0 Runtime<br/>(index.js)"]
        FFMPEG["FFmpeg Binary<br/>(Media / Sticker / Audio)"]
        LOCAL_DB["Local Filesystem<br/>database/*.json, session/, assets/, temp/"]
        WEB_SRV["HTTP & WebSocket Server<br/>src/web/server.js & src/api/server.js"]
        TUNNEL["cloudflared.exe / Tunnel (Opsional)"]
    end

    subgraph Cloud["Layanan Eksternal"]
        WA_SRV["WhatsApp Multi-Device Servers"]
        EXT_API["Gemini, Groq, Open-Meteo, Downloader APIs"]
        CLOUD_PANEL["Pterodactyl / Linode / DigitalOcean"]
    end

    WA_APP <--> WA_SRV
    WA_SRV <-->|"Baileys WebSocket"| NODE
    NODE --> FFMPEG
    NODE --> LOCAL_DB
    NODE --> WEB_SRV
    WEB_SRV <--> TUNNEL
    TUNNEL <--> BROWSER
    NODE <--> EXT_API
    NODE <--> CLOUD_PANEL
```

---

## 11. AIRich Ecosystem

| Teknologi | Mekanisme Pengiriman | Contoh Implementasi |
| :--- | :--- | :--- |
| **Web Game (HTML5)** | `AIRich` (`botForwardedMessage -> richResponseMessage`) + `GenAIaeacdsnwHtmlPrimitive` | **67 game** di `plugins/game/` (`2048`, `balap`, `zuma`, `warspear`, `catur`, `tetris`) |
| **Mini Application** | `AIRich` + `GenAIaeacdsnwHtmlPrimitive` | `plugins/aplikasi/` (**3 apps**: `kalender`, `kalkulator`, `tentangmzkyzak`) + `menu2`, `ping` |
| **Rich Message (Text/Code)** | `AIRich` + `GenAIMarkdownTextUXPrimitive` & `GenAICodeUXPrimitive` | `plugins/ai/` (`ai`, `chatgpt`, `aijavascript`), `plugins/owner/getplugin.js` |
| **Interactive Table** | `sock.sendTable()` / `AIRich.addTable()` + `GenATableUXPrimitive` | `plugins/main/ping2.js`, `totalfitur.js`, `stats.js` |
| **Native Flow / Buttons** | `sock.sendMessage(..., { interactiveButtons })` -> `viewOnceMessage -> interactiveMessage` | `plugins/main/menu.js` dan plugin tombol `quick_reply` / `cta_url` |

---

## 12. Core Engine

- **Connection (`src/connection.js`)**: Menginisialisasi Baileys socket dengan `useMultiFileAuthState('./session')`, Pairing Code / QR, dan auto-reconnect.
- **Socket (`src/vendor/mzkyzak-baileys/index.js` & `src/lib/mzkyzak-socket.js`)**: Wrapper Baileys dengan normalisasi `botForwardedMessage`, XMPP `<biz>` node untuk Native Flow, `sendPreview`, `sendTable`, dan `AIRich` / `ORich`.
- **Message Handler (`src/handler.js`)**: Serialisasi (`mzkyzak-serialize.js`), resolusi LID (`mzkyzak-lid.js`), proteksi grup (`mzkyzak-group-protection.js`), middleware (`mzkyzak-middleware.js`), dan routing ke `plugins/`, `case/mzkyzak.js`, atau `mzkyzak-games.js`.
- **Game Tebak-Tebakan (`src/lib/mzkyzak-games.js` & `src/lib/mzkyzak-context.js`)**: `sendGamePreview()` otomatis mengirim gambar `assets/image/mzkyzak-games.jpg` untuk game teks seperti `.tebaktebakan` agar soal & petunjuk tampil dengan gambar.

---

## 13. Database & Storage

Dikelola oleh `src/lib/mzkyzak-database.js` (`class Database`) dengan 5 JSON stores in-memory (`users`, `groups`, `settings`, `stats`, `sewa`) dan auto-flush setiap `5000 ms` ke `database/`.

---

## 14. Installation, Configuration & Deployment

### Persyaratan
- **Node.js `>= 22.0.0`**, **FFmpeg**, dan **Git**.

### Instalasi Cepat
```bash
git clone https://github.com/mzkyzak/bot_mzkyzakk.git
cd bot_mzkyzakk
npm install
npm run dev   # atau: npm start
```

### Contoh Konfigurasi Aman (`config.js`)
> Jangan pernah mempublikasikan API key asli atau isi folder `session/`.

```javascript
const config = {
  owner: { name: "mzkyzak", number: ["628XXXXXXXXXX"] },
  session: { pairingNumber: "628XXXXXXXXXX", usePairingCode: true },
  bot: { name: "mzkyzak BOT", version: "50.0", developer: "mzkyzak" },
  command: { prefix: "." },
  APIkey: { lolhuman: "YOUR_KEY", groq: "YOUR_GROQ_KEY", google: "YOUR_GEMINI_KEY" },
};
```

---

## 15. Troubleshooting, Testing & Known Limitations

- **Validasi Sintaks (`acorn`)**: **1.074 file** JS/MJS di `src/`, `plugins/`, `case/`, dan `lib/` lulus parsing (**0 syntax error**).
- **Known Limitations**:
  - `plugins/game/chess.js` dan `plugins/game/tetris.js` mengimpor `src/games/` yang belum ada di repository.
  - 3 file di `plugins/game/` (`tebakjkt.js`, `togel.js`, `tts.js`) tidak memakai pola export `config` + `handler` standar.
  - `src/lib/mzkyzak-auto-ai.js` memanggil `sock.sendTableV2()`, sedangkan wrapper lokal menyediakan `sock.sendTable()`.
  - Rendering `botForwardedMessage` / `GenAIaeacdsnwHtmlPrimitive` bergantung pada dukungan klien WhatsApp penerima.

---

## 16. Version History, Credits & License

- **v50.0.0-LTS (Documentation & Audit Release / Core `3.3.0`)**: Audit menyeluruh 89 direktori & 1.339 file, sinkronisasi `AIRich` & `GenATableUXPrimitive`, gambar otomatis pada `.tebaktebakan`, serta konsolidasi 20 diagram UML ke `README.md`.
- **Author**: `mzkyzak` • **License**: `ISC` • **Engine**: `baileys` (`^7.0.0`) & `protococktail`.
