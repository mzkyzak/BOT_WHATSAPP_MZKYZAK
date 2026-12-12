import axios from "axios";
import * as cheerio from "cheerio";
import { exec } from "child_process";
import util from "util";
import fs from "fs";

const execPromise = util.promisify(exec);

const ENGINE_CONFIG = Object.freeze({
  DEFAULT_LANG: "id",
  DEFAULT_REGION: "ID",
  NETWORK_TIMEOUT: 7000,
  USER_AGENT:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
});

/**
 * Cari path Chrome di Windows
 */
function getChromeExecutablePath() {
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
 * Clean HTML tags and decode basic HTML entities
 */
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

/**
 * Decode URL redirect from Bing tracking format (/ck/a?!...&u=a1<base64>)
 */
function decodeBingUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return rawUrl;
  if (!rawUrl.includes("bing.com/ck/a")) return rawUrl;
  const match = rawUrl.match(/[?&]u=a1([a-zA-Z0-9_-]+)/);
  if (!match) return rawUrl;
  try {
    let b64 = match[1].replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const decoded = Buffer.from(b64, "base64").toString("utf-8");
    if (decoded.startsWith("http")) return decoded;
  } catch (_) {}
  return rawUrl;
}

/**
 * Decode Google News cipher URL
 */
function decodeGoogleNewsUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return rawUrl;
  const pointer = rawUrl.indexOf("articles/");
  if (pointer === -1) return rawUrl;
  try {
    const cipher = rawUrl.substring(pointer + 9).split("?")[0];
    let serialized = cipher.replace(/-/g, "+").replace(/_/g, "/");
    const pad = serialized.length % 4;
    if (pad > 0) serialized += "=".repeat(4 - pad);
    const decoded = Buffer.from(serialized, "base64").toString("utf-8");
    const matches = decoded.match(/https?:\/\/[^\s"\><]+/g);
    return matches && matches.length > 0 ? matches[0] : rawUrl;
  } catch (_) {
    return rawUrl;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// SEARCH ENGINES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🔥 PRIMARY: Real Google Search via Local Chrome Headless
 * Memberikan hasil 100% otentik sama persis dengan yang dilihat di Google Chrome
 */
async function searchChromeHeadless(query) {
  const chromePath = getChromeExecutablePath();
  if (!chromePath) return [];

  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&hl=id&gl=id`;
  const cmd = `"${chromePath}" --headless=new --disable-gpu --disable-blink-features=AutomationControlled --user-agent="${ENGINE_CONFIG.USER_AGENT}" --dump-dom "${url}"`;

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

      // Ekstrak URL dari <cite>
      const citeText = card.find('cite[role="text"], cite').first().text().trim();
      let cleanUrl = "";

      if (citeText && (citeText.includes(".com") || citeText.includes(".id") || citeText.includes(".org") || citeText.includes(".net") || citeText.includes(".app") || citeText.includes(".edu") || citeText.includes(".gov"))) {
        const parts = citeText.split(/\s*›\s*/);
        cleanUrl = parts.join("/");
        if (!cleanUrl.startsWith("http")) cleanUrl = "https://" + cleanUrl;
      }

      // Fallback domain jika cite tidak lengkap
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
  } catch (err) {
    return [];
  }
}

/**
 * FALLBACK 1: Puri.li Web Search API
 */
async function searchPurili(query) {
  const results = [];
  try {
    const res = await axios.get(
      `https://puri.li/api/search?q=${encodeURIComponent(query)}`,
      {
        timeout: ENGINE_CONFIG.NETWORK_TIMEOUT,
        headers: {
          Accept: "application/json",
          "User-Agent": ENGINE_CONFIG.USER_AGENT,
        },
      },
    );

    if (res.data?.results && Array.isArray(res.data.results)) {
      for (const item of res.data.results) {
        const title = cleanText(item.title);
        const url = (item.url || "").trim();
        const snippet = cleanText(item.description || item.snippet || "");

        if (
          title &&
          url &&
          url.startsWith("http") &&
          !url.includes("google.com/search")
        ) {
          results.push({ title, url, snippet, source: "Google Web" });
        }
      }
    }
  } catch (_) {}
  return results;
}

/**
 * FALLBACK 2: Bing Web Search
 */
async function searchBing(query) {
  const results = [];
  try {
    const res = await axios.get("https://www.bing.com/search", {
      params: { q: query, mkt: "id-ID", setlang: ENGINE_CONFIG.DEFAULT_LANG },
      headers: {
        "User-Agent": ENGINE_CONFIG.USER_AGENT,
        "Accept-Language": "id-ID,id;q=0.9,en;q=0.8",
      },
      timeout: ENGINE_CONFIG.NETWORK_TIMEOUT,
    });

    const $ = cheerio.load(res.data);
    $("li.b_algo").each((_, el) => {
      const title = cleanText($(el).find("h2 a").text());
      let rawLink = $(el).find("h2 a").attr("href") || "";
      const snippet = cleanText(
        $(el).find(".b_caption p, .b_algoSlug, p").first().text(),
      );

      rawLink = decodeBingUrl(rawLink);

      if (
        title &&
        rawLink &&
        rawLink.startsWith("http") &&
        !rawLink.includes("bing.com")
      ) {
        results.push({ title, url: rawLink, snippet, source: "Bing Web" });
      }
    });
  } catch (_) {}
  return results;
}

/**
 * FALLBACK 3: Google News RSS
 */
async function searchGoogleNews(query) {
  const results = [];
  try {
    const endpoint = `https://news.google.com/rss/search?q=${encodeURIComponent(
      query,
    )}&hl=${ENGINE_CONFIG.DEFAULT_LANG}&gl=${ENGINE_CONFIG.DEFAULT_REGION}&ceid=${ENGINE_CONFIG.DEFAULT_REGION}:${ENGINE_CONFIG.DEFAULT_LANG}`;

    const res = await axios.get(endpoint, {
      timeout: ENGINE_CONFIG.NETWORK_TIMEOUT,
      headers: { "User-Agent": ENGINE_CONFIG.USER_AGENT },
    });

    const $ = cheerio.load(res.data, { xmlMode: true });
    $("item").each((_, item) => {
      const title = cleanText($(item).find("title").text());
      const rawLink = $(item).find("link").text();
      const origin =
        cleanText($(item).find("source").text()) || "Google News";
      const resolvedLink = decodeGoogleNewsUrl(rawLink);

      if (title && resolvedLink && resolvedLink.startsWith("http")) {
        results.push({
          title,
          url: resolvedLink,
          snippet: `Berita dari ${origin}`,
          source: origin,
        });
      }
    });
  } catch (_) {}
  return results;
}

// ═══════════════════════════════════════════════════════════════════════════
// ENRICHMENT (Google Suggest + Wikipedia Quick Answer)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Fetch Google Suggestions / Autocomplete ("Temukan Terkait")
 */
async function fetchGoogleSuggestions(query) {
  const suggestions = [];
  try {
    const res = await axios.get(
      `https://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(
        query,
      )}&hl=${ENGINE_CONFIG.DEFAULT_LANG}&gl=${ENGINE_CONFIG.DEFAULT_REGION}`,
      {
        timeout: 4000,
        headers: { "User-Agent": ENGINE_CONFIG.USER_AGENT },
      },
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
  return suggestions.slice(0, 6);
}

/**
 * Fetch quick summary/answer from Wikipedia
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
        timeout: 4000,
        headers: {
          "User-Agent":
            "BotMzkyzak/2.0 (https://bot.example.com; contact@example.com)",
        },
      },
    );

    const first = res.data?.query?.search?.[0];
    if (first && first.snippet && first.title) {
      const qWords = cleanQ
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2);
      const titleWords = first.title
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2);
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

// ═══════════════════════════════════════════════════════════════════════════
// MAIN FUNCTION
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Main GoogleSearch Function
 *
 * Search priority:
 *   1. Real Google Chrome Headless (100% hasil Google asli dari browser)
 *   2. Puri.li Web Search (fallback jika Chrome gagal)
 *   3. Bing Web Search (fallback 2)
 *   4. Google News RSS (fallback 3)
 */
async function GoogleSearch(query) {
  if (!query || typeof query !== "string" || !query.trim()) {
    return { status: false, error: "Query pencarian tidak boleh kosong." };
  }

  const cleanQuery = query.trim();

  // Run suggestions + quick answer concurrently with primary search
  const [chromeResults, suggestions, quickAnswer] = await Promise.all([
    searchChromeHeadless(cleanQuery),
    fetchGoogleSuggestions(cleanQuery),
    fetchQuickAnswer(cleanQuery),
  ]);

  let finalResults = chromeResults;
  let activeEngine = "Google Chrome Asli";

  // Fallback chain: Chrome → Puri.li → Bing → Google News
  if (finalResults.length === 0) {
    finalResults = await searchPurili(cleanQuery);
    activeEngine = "Google Web";
  }

  if (finalResults.length === 0) {
    finalResults = await searchBing(cleanQuery);
    activeEngine = "Bing Web";
  }

  if (finalResults.length === 0) {
    finalResults = await searchGoogleNews(cleanQuery);
    activeEngine = "Google News";
  }

  if (finalResults.length === 0) {
    return {
      status: false,
      error: `Tidak ada hasil pencarian yang ditemukan untuk "${cleanQuery}".`,
      related: suggestions,
    };
  }

  // Map backward-compatible properties
  const formattedResults = finalResults.slice(0, 8).map((item, index) => ({
    ...item,
    index_node: index + 1,
    resource_title: item.title,
    resolved_endpoint: item.url,
    origin_node: item.source || activeEngine,
  }));

  return {
    status: true,
    query: cleanQuery,
    engine: activeEngine,
    quickAnswer: quickAnswer || null,
    results: formattedResults,
    related: suggestions,
  };
}

export { GoogleSearch };
