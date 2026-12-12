# 🎬 YouTube Live API - MZKYZAK-MD

Backend API architecture dengan **Fastify + WebSocket + YouTube API** untuk fitur `.ytlive` dengan AIRich UI seperti Sairi Dev.

## 📁 Architecture

```
WhatsApp
   ↓
plugins/downloader/ytlive.js
   ↓
AIRich UI (search input + buttons)
   ↓
GET http://localhost:3000/api/youtube/search?q=musik+tiktok
   ↓
routes/youtube.route.js
   ↓
controllers/youtube.controller.js
   ↓
services/youtube.service.js
   ↓
YouTube API (yts + ytdl-core)
   ↓
JSON Response
   ↓
AIRich update cards with thumbnail/title/duration/channel
   ↓
WebSocket (realtime updates)
```

## 🚀 Features

### ✅ REST API Endpoints

1. **Search Videos**
   ```
   GET /api/youtube/search?q=query&limit=10
   ```
   Response:
   ```json
   {
     "success": true,
     "query": "musik tiktok",
     "count": 10,
     "results": [
       {
         "id": "xxx",
         "title": "Judul Video",
         "thumbnail": "https://...",
         "duration": "03:21",
         "channel": "Channel Name",
         "url": "https://youtube.com/watch?v=xxx",
         "views": 1234567,
         "ago": "1 month ago"
       }
     ]
   }
   ```

2. **Get Video Info**
   ```
   GET /api/youtube/video/:id
   ```

3. **Get Download URL**
   ```
   GET /api/youtube/download/:id?quality=highest
   ```

### ✅ WebSocket

```javascript
ws://localhost:3000/ws
```

Real-time updates untuk:
- Search progress
- Download status
- Stream updates

## 📦 Dependencies

```json
{
  "fastify": "^5.3.0",
  "@fastify/cors": "^9.0.1",
  "@fastify/websocket": "^10.0.1",
  "yt-search": "^2.13.1",
  "ytdl-core": "^4.11.5",
  "ws": "^8.18.0"
}
```

## 🔧 Installation

1. Install dependencies:
```bash
npm install
```

2. Server will start automatically with bot:
```bash
npm start
```

API Server: `http://localhost:3000`

## 💻 Usage

### From WhatsApp

```
.ytlive musik tiktok
```

Flow:
1. Bot sends AIRich UI with search input
2. User types query or clicks button
3. Plugin calls API: `GET /api/youtube/search?q=musik+tiktok`
4. API returns JSON with video results
5. Bot displays cards with thumbnails
6. User can click download button

### From Browser/Postman

```bash
# Search
curl "http://localhost:3000/api/youtube/search?q=dj+remix&limit=5"

# Get video info
curl "http://localhost:3000/api/youtube/video/dQw4w9WgXcQ"

# Get download URL
curl "http://localhost:3000/api/youtube/download/dQw4w9WgXcQ?quality=highest"

# Health check
curl "http://localhost:3000/health"
```

## 🎨 AIRich UI Style (Sairi Dev)

```
╭━━━━━━━━━━━━━━━━━━━━╮
┃  🔎 YOUTUBE SEARCH  ┃
╰━━━━━━━━━━━━━━━━━━━━╯

Query: musik tiktok
Ditemukan: 5 video

━━━━━━━━━━━━━━━━━━━━
📹 1. DJ TikTok Viral 2024
👤 Channel: DJ Remix
⏱️ Durasi: 03:45
👁️ Views: 1,234,567
🔗 https://youtube.com/...

━━━━━━━━━━━━━━━━━━━━
📹 2. Lagu Trending TikTok
...

[⬇️ Download 1] [⬇️ Download 2] [⬇️ Download 3]
```

## 🛠️ Project Structure

```
src/api/
├── server.js              # Main Fastify server + WebSocket
├── routes/
│   └── youtube.route.js   # Route definitions
├── controllers/
│   └── youtube.controller.js  # Request handlers
└── services/
    └── youtube.service.js # Business logic + external API
```

## 🔐 Security

- CORS enabled for all origins (development)
- Error handling for all endpoints
- Input validation with query parameters
- Rate limiting (optional, dapat ditambahkan)

## 📝 Next Steps

1. ✅ Backend API created
2. ✅ YouTube service with yts + ytdl
3. ✅ WebSocket support
4. ✅ Plugin ytlive.js with AIRich UI
5. ⏳ Testing with real WhatsApp
6. ⏳ Add rate limiting
7. ⏳ Add caching for search results
8. ⏳ Add download queue management

## 🐛 Troubleshooting

**Server tidak start:**
```bash
# Check port 3000 is available
netstat -ano | findstr :3000

# Kill process if needed
taskkill /PID <PID> /F
```

**API error 500:**
- Check ytdl-core version (YouTube blocks old versions)
- Update dependencies: `npm update ytdl-core`

**WebSocket connection failed:**
- Check firewall settings
- Ensure ws:// protocol (not wss:// for localhost)

---

© 2024 MZKYZAK-MD • YouTube Live Backend
