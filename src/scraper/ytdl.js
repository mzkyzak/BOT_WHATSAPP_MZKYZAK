import axios from "axios";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import stream from "stream/promises";
import { exec } from "child_process";
import { promisify } from "util";
import btch from "btch-downloader";
import { ytmp3 as vredenYtmp3, ytmp4 as vredenYtmp4 } from "@vreden/youtube_scraper";
import ssyoutube from "./youtube.js";

const YOUTUBE_ID_REGEX =
  /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
const run = promisify(exec);

function extractVideoId(url) {
  return String(url || "").match(YOUTUBE_ID_REGEX)?.[1] || null;
}

let FFMPEG_BIN = "ffmpeg";
try {
  const req = (await import("module")).createRequire(import.meta.url);
  const installed = req("@ffmpeg-installer/ffmpeg");
  if (installed?.path) FFMPEG_BIN = installed.path;
} catch { }

export async function downloadMediaStreamToTemp(url, ext = "mp4", customHeaders = {}) {
  const tempDir = path.join(process.cwd(), "temp");
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  const randId = crypto.randomBytes(6).toString("hex");
  const tempFilePath = path.join(tempDir, `yt_${Date.now()}_${randId}.${ext}`);

  const headers = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    Referer: "https://id.ytmp3.mobi/",
    ...customHeaders,
  };

  const response = await axios.get(url, {
    responseType: "stream",
    headers,
    timeout: 300000, // 5 minutes for large files
    maxContentLength: 1024 * 1024 * 1024, // 1GB limit
  });

  const writeStream = fs.createWriteStream(tempFilePath);
  await stream.pipeline(response.data, writeStream);

  const stats = fs.statSync(tempFilePath);

  return {
    filePath: tempFilePath,
    size: stats.size,
    cleanup: () => {
      try {
        if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
      } catch { }
    },
  };
}

async function fallbackToMp3Buffer(url) {
  const tempDir = path.join(process.cwd(), "temp");
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  const id = crypto.randomBytes(6).toString("hex");
  const inputPath = path.join(tempDir, `ytfb_${id}.bin`);
  const outputPath = path.join(tempDir, `ytfb_${id}.mp3`);

  try {
    const { data } = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 120000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        Referer: "https://id.ytmp3.mobi/",
      },
    });

    const buffer = Buffer.from(data);
    if (!buffer.length) {
      throw new Error("Audio fallback kosong");
    }

    fs.writeFileSync(inputPath, buffer);

    await run(
      `"${FFMPEG_BIN}" -y -i "${inputPath}" -vn -map_metadata -1 -ac 2 -ar 44100 -c:a libmp3lame -b:a 192k "${outputPath}"`,
      { timeout: 180000 },
    );

    const mp3Buffer = fs.readFileSync(outputPath);
    if (!mp3Buffer.length) {
      throw new Error("Konversi fallback ke MP3 gagal");
    }

    return mp3Buffer;
  } finally {
    try {
      if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
    } catch { }
    try {
      if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    } catch { }
  }
}

async function fallbackToMp4Buffer(inputSource) {
  const tempDir = path.join(process.cwd(), "temp");
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  const id = crypto.randomBytes(6).toString("hex");
  const inputPath = path.join(tempDir, `ytv_in_${id}.mp4`);
  const outputPath = path.join(tempDir, `ytv_out_${id}.mp4`);

  try {
    if (Buffer.isBuffer(inputSource)) {
      fs.writeFileSync(inputPath, inputSource);
    } else if (typeof inputSource === "string" && /^https?:\/\//i.test(inputSource)) {
      const { data } = await axios.get(inputSource, {
        responseType: "arraybuffer",
        timeout: 180000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          Referer: "https://savetube.vip/",
        },
      });
      fs.writeFileSync(inputPath, Buffer.from(data));
    } else if (typeof inputSource === "string" && fs.existsSync(inputSource)) {
      fs.copyFileSync(inputSource, inputPath);
    } else {
      throw new Error("Invalid video source");
    }

    // Fast remux first with +faststart
    let success = false;
    try {
      await run(
        `"${FFMPEG_BIN}" -y -i "${inputPath}" -c copy -movflags +faststart "${outputPath}"`,
        { timeout: 60000 },
      );
      if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 1024) {
        success = true;
      }
    } catch { }

    // If fast remux failed, do standard WhatsApp-compatible H.264/AAC encode
    if (!success) {
      await run(
        `"${FFMPEG_BIN}" -y -i "${inputPath}" -c:v libx264 -preset veryfast -crf 23 -c:a aac -b:a 128k -pix_fmt yuv420p -movflags +faststart "${outputPath}"`,
        { timeout: 240000 },
      );
    }

    const cleanBuffer = fs.readFileSync(outputPath);
    if (!cleanBuffer.length) {
      throw new Error("Konversi video MP4 gagal");
    }

    return cleanBuffer;
  } finally {
    try {
      if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
    } catch { }
    try {
      if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    } catch { }
  }
}

async function ytdl(url, format = "mp3") {
  const isMp4 = String(format || "mp3").toLowerCase() === "mp4";

  // 1. Primary Engine: btch-downloader (ytdownloader.tech HD) - Most reliable & fast
  try {
    const btchRes = await btch.youtube(url);
    if (btchRes?.status && (btchRes?.mp4 || btchRes?.mp3)) {
      const dl = isMp4 ? (btchRes.mp4 || btchRes.mp3) : (btchRes.mp3 || btchRes.mp4);
      if (dl) {
        return {
          status: true,
          title: btchRes.title || "YouTube Media",
          dl: dl,
          thumbnail: btchRes.thumbnail || null,
          referer: "https://id.ytmp3.mobi/",
        };
      }
    }
  } catch (err) {
    console.warn("[YTDL BTCH warning]:", err.message);
  }

  // 2. Secondary Engine: Nexray API
  try {
    const ep = isMp4
      ? `https://api.nexray.web.id/downloader/ytmp4?url=${encodeURIComponent(url)}&resolusi=360`
      : `https://api.nexray.web.id/downloader/ytmp3?url=${encodeURIComponent(url)}`;
    const nexRes = await axios.get(ep, { timeout: 15000 });
    if (nexRes.data?.status && nexRes.data?.result?.url) {
      return {
        status: true,
        title: nexRes.data.result.title || "YouTube Media",
        dl: nexRes.data.result.url,
        thumbnail: null,
        referer: "https://api.nexray.web.id/",
      };
    }
  } catch (err) {
    console.warn("[YTDL Nexray warning]:", err.message);
  }

  // 3. Fallback Engine: @vreden/youtube_scraper (Savetube VIP)
  try {
    const vredenRes = isMp4 ? await vredenYtmp4(url, 360) : await vredenYtmp3(url, 128);
    if (vredenRes?.status && vredenRes?.download?.url) {
      return {
        status: true,
        title: vredenRes.metadata?.title || "YouTube Media",
        dl: vredenRes.download.url,
        thumbnail: vredenRes.metadata?.image || vredenRes.metadata?.thumbnail || null,
        referer: "https://savetube.vip/",
      };
    }
  } catch (err) {
    console.warn("[YTDL Vreden warning]:", err.message);
  }

  // 3. Third Engine: ssyoutube (SaveFrom)
  try {
    const ssRes = await ssyoutube.download(url);
    if (ssRes && !ssRes.error && Array.isArray(ssRes.downloads) && ssRes.downloads.length > 0) {
      const targetDownloads = isMp4
        ? ssRes.downloads.filter((d) => d.format === "mp4" || !d.audio)
        : ssRes.downloads.filter((d) => d.audio || d.format === "m4a" || d.format === "opus");

      const selected = targetDownloads[0] || ssRes.downloads[0];
      if (selected?.url) {
        return {
          status: true,
          title: ssRes.meta?.title || "YouTube Media",
          dl: selected.url,
          thumbnail: ssRes.meta?.thumbnail || null,
          referer: "https://ssyoutube.com/",
        };
      }
    }
  } catch (err) {
    console.warn("[YTDL SSYouTube warning]:", err.message);
  }

  // 4. Fourth Engine: ymcdn direct API
  try {
    const videoId = extractVideoId(url);
    if (videoId) {
      const normalizedFormat = isMp4 ? "mp4" : "mp3";
      const client = axios.create({
        timeout: 30000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Referer: "https://id.ytmp3.mobi/",
        },
      });

      const { data: init } = await client.get("https://d.ymcdn.org/api/v1/init", {
        params: {
          p: "y",
          23: "1llum1n471",
          _: Math.random(),
        },
      });

      if (init?.convertURL) {
        const { data: convert } = await client.get(init.convertURL, {
          params: {
            v: videoId,
            f: normalizedFormat,
            _: Math.random(),
          },
        });

        if (convert?.progressURL && convert?.downloadURL) {
          let progress = 0;
          let title = convert.title || "";
          let attempts = 0;
          const maxAttempts = 15;

          while (progress < 3 && attempts < maxAttempts) {
            const { data } = await client.get(convert.progressURL);
            if ((data?.error || 0) > 0) break;
            progress = Number(data?.progress || 0);
            title = data?.title || title;
            if (progress < 3) {
              attempts += 1;
              await new Promise((resolve) => setTimeout(resolve, 400));
            }
          }

          if (progress >= 3 && convert.downloadURL) {
            return {
              status: true,
              title,
              dl: convert.downloadURL,
              referer: "https://id.ytmp3.mobi/",
            };
          }
        }
      }
    }
  } catch (e) { }

  return {
    status: false,
    mess: "Gagal memproses link YouTube. Silakan coba link lain atau periksa koneksi.",
  };
}

class Youtube {
  constructor() {
    this.CREATED_BY = "Mzkyzak-AI";
    this.NOTE = "YouTube Downloader Scraper";
  }

  wrapResponse(data) {
    return {
      created_by: this.CREATED_BY,
      note: this.NOTE,
      results: data,
    };
  }

  async download(url, format = "audio") {
    const outputFormat = ["video", "mp4"].includes(
      String(format || "audio").toLowerCase(),
    )
      ? "mp4"
      : "mp3";
    const result = await ytdl(url, outputFormat);

    if (!result?.status || !result?.dl) {
      throw new Error(result?.mess || "Gagal mengunduh konten YouTube");
    }

    return this.wrapResponse({
      title: result.title,
      download: result.dl,
      url: result.dl,
      format: outputFormat,
      referer: result.referer || "https://savetube.vip/",
    });
  }
}

export { ytdl, Youtube, fallbackToMp3Buffer, fallbackToMp4Buffer };
export default ytdl;
