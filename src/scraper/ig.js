import axios from "axios";
import crypto from "crypto";

const UA =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36";

// =============================================
// Layer 1: btch-downloader igdl (WORKING ✅)
// =============================================
async function btchIgdl(igUrl) {
  const { igdl } = await import("btch-downloader");
  const data = await igdl(igUrl);

  if (!data?.status || !data?.result?.length) {
    throw new Error("btch-downloader: no result");
  }

  const media = data.result.map((item) => ({
    type: item.url?.includes(".jpg") || item.url?.includes("image") ? "image" : "video",
    url: item.url,
    thumbnail: item.thumbnail || null,
  }));

  return {
    username: "-",
    media,
  };
}

// =============================================
// Layer 2: btch-downloader aio (fallback)
// =============================================
async function btchAio(igUrl) {
  const { aio } = await import("btch-downloader");
  const data = await aio(igUrl);

  if (!data?.status) throw new Error("btch-aio: no status");

  const media = [];
  if (data.result?.length) {
    for (const item of data.result) {
      media.push({
        type: item.url?.includes(".jpg") ? "image" : "video",
        url: item.url || item.download,
      });
    }
  } else if (data.url) {
    media.push({ type: "video", url: typeof data.url === "string" ? data.url : data.url[0] });
  }

  if (!media.length) throw new Error("btch-aio: no media");
  return { username: "-", media };
}

// =============================================
// Layer 3: FastDL (original)
// =============================================
const FASTDL_CONFIG = {
  secretKeyHex:
    "34ac9a1aa6aaa7d69a7075611898f16a85d496b1d8f1c7aaa5640a2d93d7af80",
  appVersionTS: "1770240123231",
};

async function fastDLDownload(igUrl) {
  const isStory = igUrl.includes("/stories/");
  let cleanUrl = igUrl.split("?")[0];
  if (!cleanUrl.endsWith("/")) cleanUrl += "/";

  const PROXY = "https://cors.yardansh.com/";

  const homeRes = await axios.get(PROXY + "https://fastdl.app/id", {
    headers: { "User-Agent": UA },
    timeout: 10000,
  });
  const cookieStr = homeRes.headers["set-cookie"]
    ? homeRes.headers["set-cookie"].map((c) => c.split(";")[0]).join("; ")
    : "";

  const msecRes = await axios.get(PROXY + "https://fastdl.app/msec", {
    headers: { "User-Agent": UA, Cookie: cookieStr },
    timeout: 10000,
  });
  const serverTime = Math.floor(msecRes.data.msec * 1000);
  const ts = serverTime - 450;

  const signatureSource = isStory
    ? JSON.stringify({ url: cleanUrl }) + ts
    : cleanUrl + ts;
  const signature = crypto
    .createHmac("sha256", Buffer.from(FASTDL_CONFIG.secretKeyHex, "hex"))
    .update(signatureSource)
    .digest("hex");

  let response;
  if (isStory) {
    response = await axios.post(
      PROXY + "https://api-wh.fastdl.app/api/v1/instagram/story",
      { url: cleanUrl, ts, _ts: FASTDL_CONFIG.appVersionTS, _tsc: 0, _sv: 2, _s: signature },
      {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": UA,
          Origin: "https://fastdl.app",
          Referer: "https://fastdl.app/id/story-saver",
          Cookie: cookieStr,
        },
        timeout: 15000,
      },
    );
  } else {
    const params = new URLSearchParams();
    params.append("sf_url", cleanUrl);
    params.append("ts", ts);
    params.append("_ts", FASTDL_CONFIG.appVersionTS);
    params.append("_tsc", "0");
    params.append("_sv", "2");
    params.append("_s", signature);

    response = await axios.post(
      PROXY + "https://api-wh.fastdl.app/api/convert",
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "User-Agent": UA,
          Origin: "https://fastdl.app",
          Referer: "https://fastdl.app/id",
          Cookie: cookieStr,
        },
        timeout: 15000,
      },
    );
  }

  const data = response.data;

  // Format story result
  if (isStory) {
    const result = data.result[0];
    const media = [];
    if (result.video_versions?.length > 0)
      media.push({ type: "video", url: result.video_versions[0].url_wrapped || result.video_versions[0].url });
    if (result.image_versions2?.candidates?.length > 0)
      media.push({ type: "image", url: result.image_versions2.candidates[0].url_wrapped || result.image_versions2.candidates[0].url });
    return { username: result.user?.username || "-", media };
  }

  // Format post/reel result
  const items = Array.isArray(data) ? data : [data];
  const media = [];
  for (const item of items) {
    if (item.url?.length > 0) {
      media.push({
        type: item.url[0].type || "video",
        url: item.url[0].url || item.hd || item.sd || "-",
      });
    }
  }
  const meta = items[0]?.meta || {};
  return {
    title: meta.title || "-",
    likes: meta.like_count || "-",
    comment: meta.comment_count || "-",
    username: meta.username || "-",
    thumbnail: items[0]?.thumb || "-",
    media,
  };
}

// =============================================
// Layer 4: Savefbs AIO
// =============================================
async function savefbsDownload(igUrl) {
  const { default: cheerio } = await import("cheerio");
  const BASE_URL = "https://savefbs.com/api/v1/aio";

  const infoRes = await fetch(`${BASE_URL}/html`, {
    method: "POST",
    headers: {
      accept: "*/*",
      "content-type": "application/json",
      referer: "https://savefbs.com/all-in-one-video-downloader/",
      "user-agent": UA,
    },
    body: JSON.stringify({ vid: igUrl, prefix: "savefbs.com", ex: "", format: "" }),
    signal: AbortSignal.timeout(15000),
  });

  const html = await infoRes.text();
  const $ = cheerio.load(html);

  const token = $(".aio-format-btn").first().attr("data-loader-id");
  const formats = [];
  $(".aio-format-btn").each((_, el) => {
    const onclick = $(el).attr("onclick");
    const match = onclick?.match(/'([^']+)'/);
    if (match) formats.push(match[1]);
  });

  if (!token || !formats.length) throw new Error("Savefbs: no data");

  const VIDEO_PRIORITY = ["1080", "720", "480", "360"];
  const bestVideo = VIDEO_PRIORITY.find((f) => formats.includes(f));
  const format = bestVideo || formats[0];

  const dlRes = await fetch(`${BASE_URL}/download`, {
    method: "POST",
    headers: { accept: "*/*", "content-type": "application/json", "user-agent": UA },
    body: JSON.stringify({ token, format }),
    signal: AbortSignal.timeout(15000),
  });
  const dlData = await dlRes.json();
  const downloadUrl = dlData?.url || dlData?.download || dlData?.data?.url;
  if (!downloadUrl) throw new Error("Savefbs: no download URL");

  return { username: "-", media: [{ type: "video", url: downloadUrl }] };
}

// =============================================
// MAIN: Multi-layer Instagram Downloader
// =============================================
async function instagramDownloader(url) {
  const layers = [
    { name: "BtchDL-igdl", fn: () => btchIgdl(url) },
    { name: "BtchDL-aio", fn: () => btchAio(url) },
    { name: "FastDL", fn: () => fastDLDownload(url) },
    { name: "Savefbs", fn: () => savefbsDownload(url) },
  ];

  let lastError;
  for (const layer of layers) {
    try {
      console.log(`[IG] Trying ${layer.name}...`);
      const result = await layer.fn();
      if (result?.media?.length) {
        console.log(`[IG] ✅ ${layer.name} success (${result.media.length} media)`);
        return result;
      }
      console.warn(`[IG] ${layer.name} returned no media`);
    } catch (e) {
      console.warn(`[IG] ${layer.name} failed:`, e?.message);
      lastError = e;
    }
  }

  throw lastError || new Error("Semua server download gagal. Coba lagi nanti.");
}

export default instagramDownloader;
