import axios from "axios";
import fs from "fs";

/**
 * Upscale gambar menggunakan aienhancer.ai
 * @param {string|Buffer} input - Path file atau Buffer gambar
 * @returns {Promise<{id?: string, output?: string, input?: string, status?: string, msg?: string}>}
 */
async function upscaler(input) {
  try {
    const imgBuf = Buffer.isBuffer(input) ? input : fs.readFileSync(input);
    const img = imgBuf.toString("base64");

    const headers = {
      "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
      "Content-Type": "application/json",
      origin: "https://aienhancer.ai",
      referer: "https://aienhancer.ai/ai-image-upscaler",
    };

    const create = await axios.post(
      "https://aienhancer.ai/api/v1/r/image-enhance/create",
      {
        model: 3,
        image: `data:image/jpeg;base64,${img}`,
        settings: "kRpBbpnRCD2nL2RxnnuoMo7MBc0zHndTDkWMl9aW+Gw=",
      },
      { headers, timeout: 25000 }
    );

    const id = create?.data?.data?.id;
    if (!id) {
      return { status: "error", msg: "Gagal membuat task upscaler" };
    }

    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 2500));

      const result = await axios.post(
        "https://aienhancer.ai/api/v1/r/image-enhance/result",
        { task_id: id },
        { headers, timeout: 20000 }
      );

      const data = result?.data?.data;
      if (data && data.output) {
        return {
          id,
          output: data.output,
          input: data.input,
        };
      }
    }

    return { status: "error", msg: "Timeout menunggu hasil upscaler" };
  } catch (e) {
    return { status: "error", msg: e.message };
  }
}

export default upscaler;
