import axios from "axios";
import * as cheerio from "cheerio";
import { exec } from "child_process";
import util from "util";
import fs from "fs";

const execPromise = util.promisify(exec);

const pluginConfig = {
  name: "google",
  alias: ["gsearch", "googleweb", "googlenews"],
  category: "search",
  description: "Pencarian Google Web resmi dan akurat via Chrome Browser",
  usage: ".google <kata kunci / pertanyaan>",
  example: ".google Taufiq ikhsan muzaky",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function cleanText(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function getChromePath() {
  const possiblePaths = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    process.env.LOCALAPPDATA + "\\Google\\Chrome\\Application\\chrome.exe",
  ];
  for (const p of possiblePaths) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

/**
 * 1. PRIMARY: Real Google Chrome Headless Scraping
 */
async function searchChrome(query) {
  const chromePath = getChromePath();
  if (!chromePath) return [];

  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&hl=id&gl=id`;
  const cmd = `"${chromePath}" --headless=new --disable-gpu --disable-blink-features=AutomationControlled --user-agent="${UA}" --dump-dom "${url}"`;

  try {
    const { stdout } = await execPromise(cmd, {
      maxBuffer: 15 * 1024 * 1024,
      timeout: 10000,
    });

    const $ = cheerio.load(stdout);
    const results = [];

    $("h3").each((_, el) => {
      const title = cleanText($(el).text());
      if (
        !title ||
        title.includes("Peta") ||
        title.includes("Tempat lainnya") ||
        title.includes("Balasan Mode AI")
      ) {
        return;
      }

      const card = $(el).closest(".MjjYud, .g, div[data-hveid]");
      const rawSiteName = card.find(".VuuXrf").first().text().trim();
      const siteName = rawSiteName.split(/\s*·\s*/)[0].trim() || "Google";

      // Ekstrak URL dari cite
      const citeText = card.find('cite[role="text"], cite').first().text().trim();
      let cleanUrl = "";

      if (citeText && (citeText.includes(".com") || citeText.includes(".id") || citeText.includes(".org") || citeText.includes(".net") || citeText.includes(".app") || citeText.includes(".edu") || citeText.includes(".gov") || citeText.includes(".io"))) {
        const parts = citeText.split(/\s*›\s*/);
        cleanUrl = parts.join("/");
        if (!cleanUrl.startsWith("http")) cleanUrl = "https://" + cleanUrl;
      }

      if (!cleanUrl && rawSiteName) {
        const domainGuess = rawSiteName.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (domainGuess) cleanUrl = `https://${domainGuess}.com`;
      }

      const snippet = cleanText(
        card.find(".VwiC3b, div[style*='-webkit-line-clamp']").first().text(),
      );

      if (title && (cleanUrl || snippet)) {
        results.push({
          title,
          url: cleanUrl || "https://www.google.com",
          snippet,
          source: siteName,
        });
      }
    });

    return results;
  } catch (_) {
    return [];
  }
}

/**
 * 2. FALLBACK: Puri Web Search
 */
async function searchPurili(query) {
  const results = [];
  try {
    const res = await axios.get(
      `https://puri.li/api/search?q=${encodeURIComponent(query)}`,
      {
        timeout: 6000,
        headers: { Accept: "application/json", "User-Agent": UA },
      },
    );

    if (res.data?.results && Array.isArray(res.data.results)) {
      for (const item of res.data.results) {
        const title = cleanText(item.title);
        const url = (item.url || "").trim();
        const snippet = cleanText(item.description || item.snippet || "");

        if (title && url && url.startsWith("http") && !url.includes("google.com/search")) {
          results.push({ title, url, snippet, source: "Web Search" });
        }
      }
    }
  } catch (_) {}
  return results;
}

/**
 * 3. Suggestion Autocomplete ("Temukan Terkait")
 */
async function fetchSuggestions(query) {
  const suggestions = [];
  try {
    const res = await axios.get(
      `https://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(
        query,
      )}&hl=id&gl=id`,
      { timeout: 3500, headers: { "User-Agent": UA } },
    );

    if (Array.isArray(res.data) && Array.isArray(res.data[1])) {
      const qLower = query.toLowerCase().trim();
      for (const item of res.data[1]) {
        if (
          typeof item === "string" &&
          item.trim() &&
          item.toLowerCase() !== qLower &&
          !suggestions.includes(item.trim())
        ) {
          suggestions.push(item.trim());
        }
      }
    }
  } catch (_) {}
  return suggestions.slice(0, 5);
}

/**
 * 4. Quick Answer / Knowledge Summary
 */
async function fetchQuickAnswer(query) {
  const definitionRegex =
    /^(apa itu|arti|makna|pengertian|definisi|siapa|apa yang dimaksud)\s+/i;
  const cleanQ = query.trim().replace(definitionRegex, "").trim();

  if (!cleanQ || cleanQ.length < 2) return "";

  try {
    const res = await axios.get(
      `https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        cleanQ,
      )}&utf8=&format=json`,
      {
        timeout: 3500,
        headers: {
          "User-Agent": "BotMzkyzak/2.0 (contact@mzkyzak.my.id)",
        },
      },
    );

    const first = res.data?.query?.search?.[0];
    if (first && first.snippet && first.title) {
      const qWords = cleanQ.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const titleWords = first.title.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const titleLower = first.title.toLowerCase();
      const cleanQLower = cleanQ.toLowerCase();

      const isRelevant =
        titleLower.includes(cleanQLower) ||
        cleanQLower.includes(titleLower) ||
        qWords.some((w) => titleWords.includes(w));

      if (!isRelevant) return "";

      const cleaned = cleanText(first.snippet);
      if (cleaned.length > 20) {
        return `*${first.title}*: ${cleaned}${cleaned.endsWith(".") ? "" : "..."}`;
      }
    }
  } catch (_) {}

  return "";
}

async function handler(m) {
  const query = m.text?.trim();

  if (!query) {
    m.react("❌");
    return m.reply(
      `🌐 *GOOGLE WEB SEARCH*\n\n` +
        `Cari informasi, definisi, artikel, atau website langsung dari Google Chrome.\n\n` +
        `*PENGGUNAAN:*\n` +
        `> *${m.prefix}google <kata kunci / pertanyaan>*\n\n` +
        `*CONTOH:*\n` +
        `> *${m.prefix}google Taufiq ikhsan muzaky*\n` +
        `> *${m.prefix}google SMKN 2 Jakarta*\n` +
        `> *${m.prefix}google nasi uduk*`,
    );
  }

  m.react("🕕");

  try {
    // Jalankan pencarian Chrome + suggestions + quick answer secara bersamaan
    const [chromeResults, suggestions, quickAnswer] = await Promise.all([
      searchChrome(query),
      fetchSuggestions(query),
      fetchQuickAnswer(query),
    ]);

    let results = chromeResults;
    let engineName = "Google Chrome Asli";

    // Fallback jika Chrome tidak menemukan hasil
    if (results.length === 0) {
      results = await searchPurili(query);
      engineName = "Google Web";
    }

    if (results.length === 0) {
      m.react("☢");
      let failTxt = `❌ Tidak ditemukan hasil pencarian untuk: *${query}*`;
      if (suggestions && suggestions.length > 0) {
        failTxt += `\n\n🔎 *Temukan Terkait:*\n`;
        suggestions.forEach((rel) => {
          failTxt += `• *${m.prefix}google ${rel}*\n`;
        });
      }
      return m.reply(failTxt.trim());
    }

    const items = results.slice(0, 7);

    let txt = `🌐 *GOOGLE SEARCH*\n\n`;
    txt += `🔎 *Pencarian:* ${query}\n`;
    txt += `📡 *Sumber:* ${engineName}\n\n`;

    if (quickAnswer) {
      txt += `💡 *Penjelasan Cepat:*\n`;
      txt += `> ${quickAnswer}\n\n`;
      txt += `─────────────────────────\n\n`;
    }

    // Tampilkan hasil secara aman (tidak akan pernah undefined)
    items.forEach((item, index) => {
      const title = item.title || item.resource_title || "Hasil Web";
      const link = item.url || item.resolved_endpoint || "https://www.google.com";
      const snippet = item.snippet || item.desc || "";
      const source = item.source || item.origin_node || "Web";

      txt += `*${index + 1}. ${title}*\n`;
      txt += `├ 🔗 ${link}\n`;
      if (snippet) {
        txt += `└ 📄 ${snippet}\n\n`;
      } else {
        txt += `└ 🌐 ${source}\n\n`;
      }
    });

    if (suggestions && suggestions.length > 0) {
      txt += `─────────────────────────\n`;
      txt += `🔎 *Temukan Terkait:*\n`;
      suggestions.forEach((rel) => {
        txt += `• *${m.prefix}google ${rel}*\n`;
      });
    }

    m.reply(txt.trim());
    m.react("✅");
  } catch (e) {
    console.error("[Google Plugin Error]:", e);
    m.react("☢");
    m.reply("❌ Gagal mencari di Google, silakan coba beberapa saat lagi.");
  }
}

export { pluginConfig as config, handler };
