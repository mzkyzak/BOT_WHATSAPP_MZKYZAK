import googleTTS from "google-tts-api";
import msedge from "msedge-tts";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import te from "../../src/lib/mzkyzak-error.js";

const { MsEdgeTTS, OUTPUT_FORMAT } = msedge;

const pluginConfig = {
  name: "tts",
  alias: ["say", "gtts", "ttspria", "ttscewek", "edgetts"],
  category: "tts",
  description:
    "TTS neural natural - Pria (Ardi) / Wanita (Gadis), caption mic 🎤",
  usage: ".tts <text>",
  example: ".tts halo semua",
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

const MAX_LEN = 1200;
const EDGE_TIMEOUT = 25000;

// Neural voice Microsoft Edge (natural, pengucapan rapi):
const VOICE = {
  male: "id-ID-ArdiNeural", // laki-laki
  female: "id-ID-GadisNeural", // perempuan
};

// Prosody: pelan & halus.
const PROSODY = { rate: "-15%", pitch: "+0Hz", volume: "+0%" };

const EMOJI = {
  // ===== Wajah & Ekspresi =====
  "😀": "senyum lebar", "😃": "wajah ceria", "😄": "senyum gembira", "😁": "senyum gigi", "😆": "tertawa lebar", "😅": "senyum berkeringat", "🤣": "tertawa berguling", "😂": "tertawa",
  "🙂": "tersenyum", "🙃": "wajah terbalik", "😉": "berkedip", "😊": "senyum malu", "😇": "malaikat", "🥰": "kasih sayang", "😍": "mencintai", "🤩": "takjub", "😘": "mencium",
  "😚": "mencium", "😋": "enak", "😛": "menjulurkan lidah", "😜": "lidah berkedip", "🤪": "konyol", "🤗": "memeluk", "🤭": "senyum tertutup", "🤫": "diam", "🤔": "berpikir",
  "🤐": "bermulu", "😐": "datar", "😑": "tak berdaya", "😏": "senyum miring", "😒": "merengut", "🙄": "memutar mata", "😔": "murung", "😪": "mengantuk", "😴": "tidur",
  "🤤": "ngiler", "😷": "bermasker", "🤒": "sakit", "🤕": "cedera", "🤢": "mual", "🤮": "muntah", "🥵": "kepanasan", "🥶": "kedinginan", "🥴": "mabuk",
  "😵": "pusing", "🤯": "kepala meledak", "🥳": "berpesta", "😎": "keren", "🤓": "kutu buku", "🧐": "mengintip", "😕": "bingung", "😟": "cemas", "😮": "terbuka",
  "😯": "oh", "😲": "terkejut", "😳": "malu", "🥺": "memelas", "😦": "ngeri", "😧": "angoose", "😨": "takut", "😰": "cemas keringat", "😥": "lega",
  "😢": "menangis", "😭": "sedih menangis", "😱": "menjerit", "😖": "frustrasi", "😣": "siksa", "😞": "kecewa", "😓": "keringat", "😩": "lelah", "😤": "triumf",
  "😡": "marah", "😠": "marah", "🤬": "marah", "🥲": "senyum air mata", "☺": "senyum", "😈": "iblis", "👿": "iblis kecil", "💀": "tengkorak", "☠": "tengkorak silang",
  "👻": "hantu", "👽": "alien", "👾": "monster", "🤖": "robot", "🎃": "labu", "😺": "kucing senyum", "💩": "tinja",
  // ===== Tangan & Isyarat =====
  "👋": "melambai", "🤚": "tangan terangkat", "✋": "tangan stop", "🖐": "lima jari", "👌": "oke", "🤌": "gestur italia", "🤏": "sedikit", "✌": "tanda menang",
  "🤞": "berharap", "👍": "jempol ke atas", "👎": "jempol ke bawah", "👊": "kepalan", "🤛": "kepalan kiri", "🤜": "kepalan kanan", "👏": "bertepuk tangan", "🙌": "kedua tangan ke atas",
  "👐": "kedua tangan terbuka", "🤲": "tangan berdoa", "🙏": "memohon", "✍": "menulis", "💪": "otot", "🫶": "hati tangan", "🫡": "memberi hormat", "🤙": "telepon aku",
  // ===== Hati & Simbol Cinta =====
  "❤": "hati merah", "🧡": "hati jingga", "💛": "hati kuning", "💚": "hati hijau", "💙": "hati biru", "💜": "hati ungu", "🖤": "hati hitam", "🤍": "hati putih",
  "🤎": "hati cokelat", "💔": "hati patah", "❣": "hati seru", "💕": "dua hati", "💞": "hati berputar", "💓": "hati berdenyut", "💗": "hati tumbuh", "💖": "hati berkilau",
  "💘": "panah hati", "💝": "hati pita", "💟": "ornamen hati", "💤": "tidur", "💋": "bibir", "💌": "surat cinta",
  // ===== Simbol & Peringatan =====
  "💯": "seratus poin", "✅": "centang", "☑": "kotak centang", "✔": "centang tebal", "✖": "kali", "❌": "silang", "❎": "kotak silang", "⚠": "peringatan",
  "🚫": "dilarang", "❗": "tanda seru", "❕": "seru pucat", "❓": "tanda tanya", "❔": "tanya putih", "🔥": "api", "✨": "berkilau", "🌟": "bintang menyala",
  "⭐": "bintang", "💫": "pusing berbinar", "🎵": "nada", "🎶": "nada musik", "➕": "tambah", "➖": "kurang", "➗": "bagi", "♻": "daur ulang",
  "🈲": "dilarang", "🆗": "oke", "🆕": "baru", "🆙": "naik", "🆒": "keren", "🆓": "gratis", "™": "merek dagang", "©": "hak cipta", "®": "terdaftar",
  // ===== Alam, Cuaca, Langit =====
  "🌈": "pelangi", "☀": "matahari", "🌤": "cerah berawan", "⛅": "cerah berawan", "☁": "awan", "⛈": "awan petir", "🌧": "hujan", "🌨": "salju", "❄": "keping salju",
  "⛄": "manusia salju", "🌪": "tornado", "🌊": "ombak", "💧": "tetesan", "💦": "cipratan", "🌫": "kabut", "⚡": "petir", "🌙": "bulan sabit", "🌍": "bumu eropa afrika",
  "🌎": "benua amerika", "🌏": "asia australia", "🌋": "gunung berapi", "⛰": "gunung", "🏔": "gunung bersalju", "🗻": "gunung fuji", "🏕": "berkemah", "🏖": "pantai",
  "🏜": "gurun", "🏝": "pulau", "🪨": "batu", "🌵": "kaktus",
  // ===== Hewan =====
  "🐶": "anjing", "🐱": "kucing", "🐭": "tikus", "🐹": "hamster", "🐰": "kelinci", "🦊": "rubah", "🐻": "beruang", "🐼": "panda", "🐨": "koala",
  "🐯": "harimau", "🦁": "singa", "🐮": "sapi", "🐷": "babi", "🐸": "kodok", "🐵": "monyet", "🐔": "ayam", "🐧": "penguin", "🐦": "burung",
  "🐤": "anak ayam", "🦆": "bebek", "🦅": "elang", "🦉": "burung hantu", "🦇": "kelelawar", "🐺": "serigala", "🐗": "babi hutan", "🐴": "kuda", "🦄": "kuda terbang",
  "🐝": "lebah", "🐛": "ulat", "🦋": "kupu kupu", "🐌": "siput", "🐞": "ladybug", "🐢": "kura kura", "🐍": "ular", "🦎": "cicak", "🐙": "gurita",
  "🦑": "cumi cumi", "🦀": "kepiting", "🐬": "lumba lumba", "🐳": "paus", "🦈": "hiu", "🐊": "buaya", "🐘": "gajah", "🦒": "jerapah", "🦏": "badak",
  "🐫": "unta", "🦙": "llama", "🦘": "kanguru", "🐈": "kucing rumah", "🐕": "anjing peliharaan", "🦴": "tulang", "🐾": "jejak kaki",
  // ===== Tumbuhan =====
  "🌳": "pohon", "🌲": "pohon cemara", "🌴": "pohon palem", "🌱": "tunas", "🌿": "herba", "☘": "semanggi", "🍀": "semanggi berdaun empat", "🍁": "daun maple", "🍂": "daun gugur",
  "🍃": "daun tertiup angin", "🌸": "bunga sakura", "🌹": "mawar", "🌺": "bunga hibiskus", "🌻": "bunga matahari", "🌼": "bunga", "🌷": "tulip", "💐": "buket bunga", "🍄": "jamur",
  // ===== Makanan & Minuman =====
  "🍏": "apel hijau", "🍎": "apel merah", "🍐": "pir", "🍊": "jeruk", "🍋": "lemon", "🍌": "pisang", "🍉": "semangka", "🍇": "anggur", "🍓": "stroberi",
  "🫐": "blueberry", "🍒": "ceri", "🍑": "persik", "🥭": "mango", "🍍": "nanas", "🥥": "kelapa", "🥝": "kiwi", "🍅": "tomat", "🥑": "alpukat",
  "🍔": "hamburger", "🍟": "kentang goreng", "🍕": "pizza", "🌭": "hotdog", "🥪": "sandwich", "🌮": "taco", "🌯": "burrito", "🍿": "berondong jagung", "🥨": "pretzel",
  "🍞": "roti", "🥐": "croissant", "🥖": "baguette", "🧀": "keju", "🥚": "telur", "🍳": "telur mata sapi", "🥞": "pancake", "🧇": "waffle", "🍗": "ayam goreng",
  "🍖": "daging", "🥓": "bacon", "🍤": "udang", "🍣": "sushi", "🍜": "mi", "🍝": "spageti", "🍚": "nasi", "🍛": "nasi kari", "🍱": "bento",
  "🍦": "es krim", "🍰": "kue", "🎂": "kue ulang tahun", "🧁": "cupcake", "🍪": "kukis", "🍫": "cokelat", "🍬": "permen", "🍭": "lolipop", "🍯": "madu",
  "☕": "kopi", "🍵": "teh", "🧃": "kotak minuman", "🥤": "minuman", "🧋": "boba", "🍺": "bir", "🍻": "bir bersulang", "🥂": "bersulang", "🍷": "anggur merah",
  "🍸": "koktail", "🍹": "minuman tropis", "🥃": "whisky", "🍾": "champagne", "🥄": "sendok", "🍴": "sendok garpu", "🧂": "garam",
  // ===== Olahraga & Game =====
  "⚽": "bola sepak", "🏀": "bola basket", "🏈": "bola amerika", "⚾": "bisbol", "🎾": "tenis", "🏐": "bola voli", "🏉": "rugby", "🎱": "bola biliar", "🏓": "tenis meja",
  "🏸": "bulutangkis", "🥅": "gawang", "🏹": "busur panah", "🎣": "memancing", "🎮": "permainan video", "🕹": "joystick", "🎲": "dadu", "🎯": "target", "🎳": "boling",
  "🏆": "trofi", "🥇": "medali emas", "🥈": "medali perak", "🥉": "medali perunggu", "🏅": "medali", "🎖": "medali kehormatan", "🥏": "frisbee",
  // ===== Kendaraan & Tempat =====
  "🚗": "mobil", "🚕": "taksi", "🚙": "mobil sport", "🚌": "bus", "🏎": "mobil balap", "🚓": "mobil polisi", "🚑": "ambulans", "🚒": "mobil pemadam", "🚚": "truk",
  "🛵": "skuter", "🏍": "motor", "🛴": "skuter lipat", "🚲": "sepeda", "✈": "pesawat", "🛩": "pesawat kecil", "🚀": "roket", "🛸": "piring terbang", "🚁": "helikopter",
  "⛵": "perahu layar", "🚤": "speedboat", "🛳": "kapal pesiar", "🚢": "kapal", "⚓": "sauh", "🚂": "kereta uap", "🚆": "kereta", "🚇": "metro", "🚉": "stasiun",
  "🏠": "rumah", "🏡": "rumah berkebun", "🏢": "gedung kantor", "🏬": "pusat perbelanjaan", "🏣": "kantor pos", "🏥": "rumah sakit", "🏦": "bank", "🏨": "hotel", "🏪": "minimarket",
  "🏫": "sekolah", "🏛": "gedung klasik", "🏰": "kastil", "🏯": "pur", "🗼": "menara", "🗽": "patung kebebasan", "⛪": "gereja", "🕌": "masjid", "🕍": "sinagoge",
  "🛕": "pura", "⛩": "gerbang torii", "🕋": "kaabah", "🌆": "kota saat senja", "🌃": "malam kota", "🌌": "bintang galaksi", "🗺": "peta dunia", "🪐": "planet",
  "🌠": "bintang jatuh", "🧭": "kompas", "🗿": "moai", "⛲": "air mancur", "🎡": "kincir ria", "🎢": "roller coaster", "🎪": "sirkus",
  // ===== Benda, Alat, Teknologi =====
  "💡": "bohlam", "🔦": "senter", "🕯": "lilin", "📱": "telepon genggam", "💻": "laptop", "🖥": "komputer", "⌨": "papan ketik", "🖱": "tetikus", "🖨": "printer",
  "📟": "pager", "📞": "telepon", "☎": "telepon kantor", "📺": "televisi", "📻": "radio", "🎧": "headphone", "🎙": "mikrofon studio", "🎤": "mikrofon", "🎸": "gitar",
  "🎹": "piano", "🥁": "gendang", "🎺": "terompet", "🎻": "biola", "📷": "kamera", "📸": "kamera flash", "📹": "kamera video", "🎥": "kamera film", "📽": "proyektor film",
  "🔋": "baterai", "🪫": "baterai lemah", "🔌": "colokan", "💽": "minidisc", "💾": "disket", "💿": "cd", "📀": "dvd", "📼": "kaset video",
  "⌚": "arloji", "⏰": "jam weker", "⏱": "jam henti", "⏲": "timer", "🕰": "jam perapi", "📡": "antena", "🔭": "teleskop", "🔬": "mikroskop", "🧪": "tabung reaksi",
  "🧬": "dna", "🧲": "magnet", "💊": "obat", "🩹": "perban", "🩺": "stetoskop", "🧫": "cawan petri", "🧯": "alat pemadam", "🌡": "termometer", "🔫": "pistol air",
  "💣": "bom", "🧨": "mercon", "🪓": "kapak", "🔪": "pisau dapur", "🛠": "perkakas", "⚒": "palu silang", "⚙": "gerigi", "🔧": "kunci inggris",
  "🔨": "palu", "🔩": "baut mur", "🧰": "kotak perkakas", "🪛": "obeng", "⛏": "beliung", "🧹": "sapu", "🧺": "keranjang", "🪣": "ember", "🧼": "sabun",
  // ===== Benda rumah & hadiah =====
  "🔑": "kunci", "🗝": "kunci tua", "🚪": "pintu", "🪟": "jendela", "🛏": "tempat tidur", "🛋": "sofa", "🚽": "toilet", "🚿": "pancuran", "🛁": "bak mandi",
  "🧴": "botol losion", "🧷": "penyemat", "🧵": "benang", "🪡": "jarum jahit", "🧶": "yarn", "👓": "kacamata", "🕶": "kacamata hitam", "🥽": "kacamata pelindung", "🧤": "sarung tangan",
  "🧣": "syal", "👕": "kaus", "👖": "celana jins", "🧥": "mantel", "👗": "gaun", "👔": "dasi", "👚": "blus", "👟": "sepatu kets", "👞": "sepatu pantofel",
  "👠": "sepatu hak tinggi", "🥾": "sepatu boots", "👜": "tas", "🎒": "ransel", "💼": "tas kerja", "👑": "mahkota", "💍": "cincin", "💎": "berlian", "🔮": "bola kristal",
  "🎁": "kado", "🎈": "balon", "🎉": "pesta", "🎊": "konfeti", "🎀": "pita", "🧸": "boneka beruang", "🪁": "layang layang", "🎨": "palet seni",
  // ===== Uang =====
  "💰": "kantong uang", "💴": "yen", "💵": "dolar", "💶": "euro", "💷": "pound", "💸": "sayap uang", "🪙": "koin", "💳": "kartu kredit",
};

const SYM = {
  "{": "kurung kurawal buka", "}": "kurung kurawal tutup",
  "[": "kurung siku buka", "]": "kurung siku tutup",
  "(": "kurung buka", ")": "kurung tutup",
  "<": "lebih kecil dari", ">": "lebih besar dari",
  ".": "titik", ",": "koma", ";": "titik koma", ":": "titik dua",
  "!": "seru", "?": "tanya",
  "-": "garis", "_": "garis bawah", "/": "garis miring", "\\": "garis miring terbalik",
  "*": "bintang", "#": "pagar", "@": "at", "&": "dan", "%": "persen",
  "+": "plus", "=": "sama dengan", "~": "tilde", "|": "garis vertikal",
  "$": "dollar", "^": "power", "'": "", '"': "", "`": "",
};

const ONES = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];

function conv(n) {
  n = Math.floor(n);
  if (n < 10) return ONES[n];
  if (n === 10) return "sepuluh";
  if (n === 11) return "sebelas";
  if (n < 20) return ONES[n - 10] + " belas";
  if (n < 100) { const t = Math.floor(n / 10), r = n % 10; return conv(t) + " puluh" + (r ? " " + conv(r) : ""); }
  if (n < 200) { const r = n - 100; return "seratus" + (r ? " " + conv(r) : ""); }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return conv(h) + " ratus" + (r ? " " + conv(r) : ""); }
  if (n < 2000) { const r = n - 1000; return "seribu" + (r ? " " + conv(r) : ""); }
  if (n < 1e6) { const k = Math.floor(n / 1000), r = n % 1000; return conv(k) + " ribu" + (r ? " " + conv(r) : ""); }
  if (n < 1e9) { const m = Math.floor(n / 1e6), r = n % 1e6; return conv(m) + " juta" + (r ? " " + conv(r) : ""); }
  if (n < 1e12) { const b = Math.floor(n / 1e9), r = n % 1e9; return conv(b) + " miliar" + (r ? " " + conv(r) : ""); }
  return String(n).split("").map((d) => conv(+d)).join(" ");
}

function numToken(tok) {
  if (/^0\d{3,}$/.test(tok.replace(/[^0-9]/g, "")) && /^\d{5,}$/.test(tok)) {
    return tok.split("").map((d) => (d === "." || d === "," ? "koma" : conv(+d))).join(" ");
  }
  if (tok.length >= 11) {
    return tok.split("").map((d) => (/[0-9]/.test(d) ? conv(+d) : "koma")).join(" ");
  }
  const m = tok.match(/^(\d+)(?:([.,])(\d+))?$/);
  if (!m) return tok;
  let out = conv(+m[1]);
  if (m[3] !== undefined) out += " koma " + m[3].split("").map((d) => conv(+d)).join(" ");
  return out;
}

function toSpeech(text) {
  let s = String(text);
  s = s.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, (e) => {
    const w = EMOJI[e];
    return w ? " " + w + " " : " ";
  });
  s = s.replace(/\d+(?:[.,]\d+)?/g, (t) => " " + numToken(t) + " ");
  s = s.replace(/[{}()\[\]<>.,;:!?\/\\*#@&%+=~|^$_-]/g, (c) => " " + (SYM[c] !== undefined ? SYM[c] : c) + " ");
  s = s.replace(/\s+/g, " ").trim();
  return s || String(text).trim();
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ====== Engine utama: Microsoft Edge TTS (suara natural) ======
function edgeSpeak(text, voice, prosody) {
  return new Promise((resolve, reject) => {
    const tts = new MsEdgeTTS();
    let done = false;
    const finish = (fn, arg) => {
      if (done) return;
      done = true;
      clearTimeout(to);
      try {
        tts.close();
      } catch {}
      fn(arg);
    };
    const to = setTimeout(
      () => finish(reject, new Error("edge tts timeout")),
      EDGE_TIMEOUT,
    );
    tts
      .setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
      .then(() => {
        const { audioStream } = tts.toStream(escapeXml(text), prosody || {});
        const bufs = [];
        audioStream.on("data", (d) => bufs.push(d));
        audioStream.on("error", (e) => finish(reject, e));
        audioStream.on("end", () => {
          const b = Buffer.concat(bufs);
          b.length > 0
            ? finish(resolve, b)
            : finish(reject, new Error("edge tts empty"));
        });
      })
      .catch((e) => finish(reject, e));
  });
}

// ====== Fallback: Google TTS (auto-chunk) ======
async function googleSpeak(text) {
  const chunks = await googleTTS.getAllAudioBase64(text, {
    lang: "id",
    slow: false,
  });
  const audio = Buffer.concat(
    chunks.map((c) => Buffer.from(c.base64, "base64")),
  );
  if (!audio || audio.length === 0) throw new Error("google tts kosong");
  return audio;
}

// ====== Fallback pria: geser pitch Google (cewek) biar terdengar pria ======
function tmpName(ext) {
  return path.join(
    process.cwd(),
    "temp",
    `tts_${Date.now()}_${Math.floor(Math.random() * 1e6)}${ext}`,
  );
}
function toMaleVoice(inputBuf) {
  return new Promise((resolve, reject) => {
    const inp = tmpName(".mp3");
    const out = tmpName(".mp3");
    try {
      fs.mkdirSync(path.dirname(inp), { recursive: true });
      fs.writeFileSync(inp, inputBuf);
    } catch (e) {
      return reject(e);
    }
    const factor = 0.86;
    const ff = spawn("ffmpeg", [
      "-y",
      "-i",
      inp,
      "-ar",
      "24000",
      "-ac",
      "1",
      "-af",
      `asetrate=24000*${factor},aresample=24000,atempo=${(1 / factor).toFixed(4)}`,
      "-b:a",
      "128k",
      out,
    ]);
    ff.on("error", (e) => {
      try {
        fs.existsSync(inp) && fs.unlinkSync(inp);
      } catch {}
      reject(e);
    });
    ff.on("close", (code) => {
      try {
        fs.existsSync(inp) && fs.unlinkSync(inp);
      } catch {}
      if (code === 0 && fs.existsSync(out) && fs.statSync(out).size > 500) {
        const buf = fs.readFileSync(out);
        try {
          fs.unlinkSync(out);
        } catch {}
        resolve(buf);
      } else {
        try {
          fs.existsSync(out) && fs.unlinkSync(out);
        } catch {}
        reject(new Error(`ffmpeg exit ${code}`));
      }
    });
  });
}

async function handler(m, { sock }) {
  let text = (m.text || "").trim();

  if (!text) {
    return m.reply(
      `🎤 *TTS Neural (suara natural)*\n\n` +
        `Gunakan:\n` +
        `\`${m.prefix}tts halo dunia\` → Pria 🧔 *Ardi* (default)\n` +
        `\`${m.prefix}ttscewek halo\` / awali \`wanita|cewek|female\` → Wanita 👩 *Gadis*\n\n` +
        `Bahasa *Indonesia*, suara neural Microsoft Edge (pengucapan rapi).`,
    );
  }

  // Deteksi gender: alias command atau kata pertama.
  let male = true;
  const cmd = (m.command || "").toLowerCase();
  if (cmd === "ttscewek") male = false;
  const gWord = text.match(/^(wanita|cewek|female|f|pria|cowok|male|m)\b\s*/i);
  if (gWord) {
    const w = gWord[1].toLowerCase();
    male = ["pria", "cowok", "male", "m"].includes(w);
    text = text.slice(gWord[0].length).trim();
  }

  if (!text)
    return m.reply(`🎤 Isi teksnya dong, mis: \`${m.prefix}tts halo dunia\``);
  if (text.length > MAX_LEN)
    return m.reply(`⚠️ Teks terlalu panjang (${text.length}/${MAX_LEN}). Potong dulu ya.`);

  m.react("🎤");
  const __tag = `[TTS][${m.chat}]`;
  const __t0 = Date.now();

  try {
    // Ubah angka/simbol/emoji jadi kata biar semuanya kebaca detail.
    const speech = toSpeech(text);
    let audio = null;
    let engine = "";
    // 1) Coba Edge natural dulu.
    try {
      audio = await edgeSpeak(speech, male ? VOICE.male : VOICE.female, PROSODY);
      engine = "edge";
    } catch (e) {
      console.warn(`${__tag} edge gagal, fallback google:`, e?.message || e);
    }
    // 2) Fallback Google TTS.
    if (!audio) {
      audio = await googleSpeak(speech);
      engine = "google" + (male ? "-maleP" : "-female");
      if (male) {
        try {
          audio = await toMaleVoice(audio);
        } catch (fe) {
          console.warn(`${__tag} pitch male gagal, pakai suara asli:`, fe?.message);
        }
      }
    }

    const cap = `🎤 *TTS ${male ? "Pria" : "Wanita"}*\n📝 ${text.length > 150 ? text.slice(0, 150) + "…" : text}`;

    await sock.sendMessage(
      m.chat,
      { audio, mimetype: "audio/mpeg", fileName: "tts.mp3", caption: cap },
      { quoted: m },
    );

    console.log(
      `${__tag} OK engine=${engine} gender=${male ? "male" : "female"} bytes=${audio.length} ms=${Date.now() - __t0}`,
    );
    m.react("✅");
  } catch (err) {
    console.error(`${__tag} FAILED:`, err && err.stack ? err.stack : err);
    m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
