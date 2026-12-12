import fs from "fs";
import path from "path";
import crypto from "crypto";
import axios from "axios";
import FormData from "form-data";
import sharp from "sharp";
import ImgUpscaler from "../../src/scraper/imglarger.js";
import te from "../../src/lib/mzkyzak-error.js";

const config = {
  name: "hd3",
  alias: ["enhance3", "upscale3", "hd16k"],
  category: "tools",
  description: "Enhance gambar jadi Ultra HD hingga 16K dan kirim sebagai Dokumen (tanpa kompresi WA, max 2 GB)",
  usage: ".hd3 [4k|8k|16k|png] (reply gambar)",
  example: ".hd3 | .hd3 16k | .hd3 8k",
  cooldown: 20,
  energi: 2,
  isEnabled: true,
};

const SCENE = "HD";
const RATIO = 2;
const REAL_RATIO = 4;

const UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36";
const ORIGIN = "https://www.beautyplus.com";
const REFERER = "https://www.beautyplus.com/id/image-enhancer";

const api = axios.create({
  timeout: 60000,
  validateStatus: () => true,
  headers: {
    "user-agent": UA
  }
});

function randomUid() {
  return `bplus-${crypto.randomBytes(16).toString("hex")}`;
}

function guessMime(buffer) {
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { suffix: "jpg", mime: "image/jpeg" };
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return { suffix: "png", mime: "image/png" };
  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) return { suffix: "webp", mime: "image/webp" };
  return { suffix: "jpg", mime: "image/jpeg" };
}

function amzDate(d = new Date()) {
  return d.toISOString().replace(/[:-]|\.\d{3}/g, "");
}

function hmac(key, data, enc) {
  return crypto.createHmac("sha256", key).update(data).digest(enc);
}

function getSigningKey(secret, date, region) {
  const kDate = hmac(`AWS4${secret}`, date);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, "s3");
  return hmac(kService, "aws4_request");
}

function signPolicy(secret, policy, date, region) {
  return hmac(getSigningKey(secret, date, region), policy, "hex");
}

function headers(uid) {
  return {
    "accept": "application/json, text/plain, */*",
    "x-tenant": "bplus",
    "x-locale": "id",
    "x-anonymous-uid": uid,
    "origin": ORIGIN,
    "referer": REFERER,
    "user-agent": UA
  };
}

async function getPolicy(suffix) {
  const url = `https://strategy.pixocial.com/upload/policy?app=BeautyPlusWeb&suffix=${suffix}&type=tmp-photo`;

  const res = await api.get(url, {
    headers: {
      "accept": "*/*",
      "origin": ORIGIN,
      "referer": `${ORIGIN}/`,
      "user-agent": UA
    }
  });

  if (res.status !== 200 || !Array.isArray(res.data)) {
    throw new Error("policy_failed");
  }

  return res.data[0].oss;
}

async function uploadFile(buffer, suffix, mime, oss) {
  const creds = oss.credentials;
  const now = new Date();
  const xAmzDate = amzDate(now);
  const date = xAmzDate.slice(0, 8);
  const credential = `${creds.access_key}/${date}/${oss.region}/s3/aws4_request`;

  const policyObj = {
    expiration: new Date(now.getTime() + 10 * 60 * 1000).toISOString(),
    conditions: [
      { bucket: oss.bucket },
      ["starts-with", "$key", "tmp-photo/"],
      ["starts-with", "$Content-Type", "image/"],
      { success_action_status: "200" },
      { "X-Amz-Credential": credential },
      { "X-Amz-Algorithm": "AWS4-HMAC-SHA256" },
      { "X-Amz-Security-Token": creds.session_token },
      { "X-Amz-Date": xAmzDate }
    ]
  };

  const policy = Buffer.from(JSON.stringify(policyObj)).toString("base64");
  const signature = signPolicy(creds.secret_key, policy, date, oss.region);

  const form = new FormData();
  form.append("key", oss.key);
  form.append("Content-Type", mime);
  form.append("success_action_status", "200");
  form.append("X-Amz-Credential", credential);
  form.append("X-Amz-Algorithm", "AWS4-HMAC-SHA256");
  form.append("X-Amz-Security-Token", creds.session_token);
  form.append("X-Amz-Date", xAmzDate);
  form.append("Policy", policy);
  form.append("X-Amz-Signature", signature);
  form.append("file", buffer, {
    filename: `image.${suffix}`,
    contentType: mime
  });

  const res = await api.post(`https://${oss.bucket}.oss-ap-southeast-1.aliyuncs.com/`, form, {
    headers: {
      ...form.getHeaders(),
      "origin": ORIGIN,
      "referer": `${ORIGIN}/`,
      "user-agent": UA,
      "accept": "*/*"
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity
  });

  if (res.status !== 200) {
    throw new Error("upload_failed");
  }

  return oss.data;
}

async function checkQuota(uid) {
  const res = await api.get(`https://www.beautyplus.com/core-api/v1/img-enhancer/quota/info?scene=${SCENE}`, {
    headers: headers(uid)
  });

  if (res.status !== 200) {
    throw new Error("quota_failed");
  }

  if (res.data?.needUpgrade) {
    throw new Error("need_upgrade");
  }

  return res.data;
}

async function createTask(sourceUrl, uid) {
  const res = await api.post("https://www.beautyplus.com/core-api/v2/img-enhancer/task", {
    sourceUrl,
    scene: SCENE,
    ratio: RATIO,
    realRatio: REAL_RATIO,
    functionRatio: null
  }, {
    headers: {
      ...headers(uid),
      "content-type": "application/json"
    }
  });

  if (res.status !== 201 || typeof res.data !== "string") {
    throw new Error("task_failed");
  }

  return res.data;
}

async function getResult(taskId, uid) {
  const res = await api.get(`https://www.beautyplus.com/core-api/v2/img-enhancer/query-sse/${taskId}`, {
    responseType: "stream",
    timeout: 120000,
    headers: {
      ...headers(uid),
      "accept": "text/event-stream",
      "authorization": ""
    }
  });

  if (res.status !== 200) {
    throw new Error("sse_failed");
  }

  return await new Promise((resolve, reject) => {
    let raw = "";
    let finish = false;

    const timer = setTimeout(() => {
      if (!finish) {
        finish = true;
        res.data.destroy();
        reject(new Error("timeout"));
      }
    }, 120000);

    res.data.on("data", chunk => {
      raw += chunk.toString();

      for (const match of raw.matchAll(/^data:\s*(.+)$/gm)) {
        try {
          const data = JSON.parse(match[1]);

          if (data.status === "success" && data.effectUrl) {
            finish = true;
            clearTimeout(timer);
            res.data.destroy();
            resolve(data.effectUrl);
            return;
          }

          if (data.status === "failed" || data.status === "error") {
            finish = true;
            clearTimeout(timer);
            res.data.destroy();
            reject(new Error("process_failed"));
            return;
          }
        } catch {}
      }
    });

    res.data.on("end", () => {
      if (!finish) {
        finish = true;
        clearTimeout(timer);
        reject(new Error("empty_result"));
      }
    });

    res.data.on("error", err => {
      if (!finish) {
        finish = true;
        clearTimeout(timer);
        reject(err);
      }
    });
  });
}

const MAX_WA_DOC_BYTES = 2 * 1024 * 1024 * 1024; // WhatsApp hard limit: 2 GB

async function handler(m, { sock }) {
  const img = m.isImage || (m.quoted && m.quoted.type === "imageMessage");

  if (!img) {
    return m.reply(
      `*🪄 ULTRA HD ENHANCER (16K DOCUMENT)*\n> Reply gambar untuk di-HD-kan hingga 16K dan dikirim via Dokumen (tanpa kompresi WA)\n\n*Opsi:*\n• \`${m.prefix}hd3\` — Default 16K Max (15360px)\n• \`${m.prefix}hd3 8k\` — 8K (7680px)\n• \`${m.prefix}hd3 4k\` — 4K (3840px)\n• \`${m.prefix}hd3 png\` — 16K Lossless PNG`
    );
  }

  m.react("🕕");

  try {
    const argStr = (m.args || []).join(" ").toLowerCase();
    let targetPx = 15360; // Default 16K max
    let labelRes = "16K";
    if (argStr.includes("4k")) {
      targetPx = 3840;
      labelRes = "4K";
    } else if (argStr.includes("8k")) {
      targetPx = 7680;
      labelRes = "8K";
    }
    const usePng = argStr.includes("png");

    let buffer = m.quoted?.isMedia ? await m.quoted.download() : await m.download();
    if (!buffer?.length) throw new Error("Gagal mengunduh gambar.");

    // 1. Layer 1: AI HD Upscaler via ImgUpscaler (imglarger)
    let enhancedBuf = buffer;
    let aiEngine = "Sharp Ultra Lanczos3";
    const tempDir = path.join(process.cwd(), "temp");
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
    const tmpAiPath = path.join(tempDir, `hd3_in_${Date.now()}.jpg`);

    try {
      const jpgForAi = await sharp(buffer, { limitInputPixels: false })
        .jpeg({ quality: 95 })
        .toBuffer();
      fs.writeFileSync(tmpAiPath, jpgForAi);

      const upscaler = new ImgUpscaler();
      const aiRes = await upscaler.process(tmpAiPath);
      const aiUrl =
        aiRes?.result?.data?.downloadUrls?.[0] ||
        aiRes?.result?.data?.download_url ||
        aiRes?.result?.data?.img_url;

      if (aiUrl) {
        const dl = await api.get(aiUrl, { responseType: "arraybuffer", timeout: 90000 });
        if (dl.status === 200 && dl.data?.byteLength) {
          enhancedBuf = Buffer.from(dl.data);
          aiEngine = `AI Upscaler (ImgLarger) + Sharp ${labelRes}`;
        }
      }
    } catch (ai1Err) {
      console.warn("[HD3] ImgUpscaler fallback ke BeautyPlus:", ai1Err.message);
    } finally {
      try { if (fs.existsSync(tmpAiPath)) fs.unlinkSync(tmpAiPath); } catch { }
    }

    // 2. Layer 2: Backup AI Upscaler via BeautyPlus jika Layer 1 gagal
    if (aiEngine === "Sharp Ultra Lanczos3") {
      try {
        const uid = randomUid();
        const { suffix, mime } = guessMime(buffer);
        const policy = await getPolicy(suffix);
        const sourceUrl = await uploadFile(buffer, suffix, mime, policy);
        await checkQuota(uid);
        const taskId = await createTask(sourceUrl, uid);
        const resultUrl = await getResult(taskId, uid);
        if (resultUrl) {
          const dl = await api.get(resultUrl, { responseType: "arraybuffer", timeout: 90000 });
          if (dl.status === 200 && dl.data?.byteLength) {
            enhancedBuf = Buffer.from(dl.data);
            aiEngine = `BeautyPlus AI + Sharp ${labelRes}`;
          }
        }
      } catch (ai2Err) {
        console.warn("[HD3] BeautyPlus fallback ke Sharp:", ai2Err.message);
      }
    }

    // 2. Upscale hingga 16K max tanpa kompresi WhatsApp
    const origMeta = await sharp(enhancedBuf, { limitInputPixels: false }).metadata();
    const maxSide = Math.max(origMeta.width || 0, origMeta.height || 0);
    const resizeOpt =
      maxSide < targetPx
        ? {
            width: origMeta.width >= origMeta.height ? targetPx : undefined,
            height: origMeta.height > origMeta.width ? targetPx : undefined,
            fit: "inside",
            kernel: sharp.kernel.lanczos3,
          }
        : {
            width: targetPx,
            height: targetPx,
            fit: "inside",
            withoutEnlargement: true,
            kernel: sharp.kernel.lanczos3,
          };

    let pipeline = sharp(enhancedBuf, { limitInputPixels: false })
      .resize(resizeOpt)
      .sharpen({ sigma: 1.0, m1: 1.0, m2: 2.0 });

    const outBuf = usePng
      ? await pipeline.png({ compressionLevel: 6 }).toBuffer()
      : await pipeline.jpeg({ quality: 100, chromaSubsampling: "4:4:4" }).toBuffer();

    if (outBuf.length > MAX_WA_DOC_BYTES) {
      throw new Error("Ukuran hasil melebihi batas dokumen WhatsApp 2 GB.");
    }

    const outMeta = await sharp(outBuf, { limitInputPixels: false }).metadata();
    const sizeMB = (outBuf.length / 1024 / 1024).toFixed(2);
    const ext = usePng ? "png" : "jpg";
    const mime = usePng ? "image/png" : "image/jpeg";
    const fileName = `MZKYZAK_HD3_${labelRes}_${outMeta.width}x${outMeta.height}.${ext}`;

    m.react("✅");
    await sock.sendMessage(
      m.chat,
      {
        document: outBuf,
        mimetype: mime,
        fileName,
        caption:
          `✨ *ULTRA HD ${labelRes} DOCUMENT*\n` +
          `📐 *Resolusi:* ${outMeta.width} × ${outMeta.height} px\n` +
          `📦 *Ukuran:* ${sizeMB} MB (Tanpa Kompresi WA)\n` +
          `⚙️ *Engine:* ${aiEngine}`,
      },
      { quoted: m },
    );
  } catch (e) {
    console.error("[HD3]", e.message);
    m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { config, handler };
