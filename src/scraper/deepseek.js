import { GPT5 } from "./gpt5.js";
import gemini from "./gemini.js";

// ==================== FALLBACK APIS ====================

/**
 * Fallback 1: DuckDuckGo AI Chat (free, no auth)
 */
async function duckDuckGoAI(prompt) {
  try {
    // Step 1: Get vqd token
    const statusRes = await fetch("https://duckduckgo.com/duckchat/v1/status", {
      headers: { "x-vqd-accept": "1" },
    });
    const vqd = statusRes.headers.get("x-vqd-4");
    if (!vqd) return null;

    // Step 2: Send chat
    const chatRes = await fetch("https://duckduckgo.com/duckchat/v1/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-vqd-4": vqd,
      },
      body: JSON.stringify({
        model: "claude-3-haiku-20240307",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!chatRes.ok) return null;

    // Parse SSE stream
    const text = await chatRes.text();
    let answer = "";
    for (const line of text.split("\n")) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") break;
      try {
        const json = JSON.parse(data);
        if (json.message) answer += json.message;
      } catch {}
    }
    return answer.trim() || null;
  } catch (e) {
    console.warn("[DuckDuckGo AI Error]", e?.message);
    return null;
  }
}

/**
 * Fallback 2: Blackbox AI
 */
async function blackboxAI(prompt) {
  try {
    const res = await fetch("https://www.blackbox.ai/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36",
      },
      body: JSON.stringify({
        messages: [{ id: "msg1", role: "user", content: prompt }],
        agentMode: {},
        trendingAgentMode: {},
        isMicMode: false,
        maxTokens: 4000,
        playgroundTopP: 0.9,
        playgroundTemperature: 0.5,
        isChromeExt: false,
        clickedAnswer2: false,
        clickedAnswer3: false,
        clickedForceWebSearch: false,
        visitFromDelta: false,
        mobileClient: true,
      }),
    });

    if (!res.ok) return null;
    const text = await res.text();
    // Blackbox sometimes prepends $@$ markers - clean them
    const cleaned = text.replace(/^\$@\$.*?\$@\$/s, "").trim();
    return cleaned || null;
  } catch (e) {
    console.warn("[Blackbox AI Error]", e?.message);
    return null;
  }
}

/**
 * Fallback 3: You.com Smart (via API)
 */
async function youComAI(prompt) {
  try {
    const encoded = encodeURIComponent(prompt);
    const res = await fetch(
      `https://api.betterapi.net/yousearch?q=${encoded}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36",
        },
      },
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json?.answer || json?.text || json?.result || null;
  } catch (e) {
    console.warn("[You.com AI Error]", e?.message);
    return null;
  }
}

// ==================== MAIN FUNCTION ====================

async function DeepSeekThinking(prompt, history = []) {
  const formattedHistory = (history || []).slice(-5).flatMap((item) => [
    { role: "user", content: item.user || "" },
    { role: "assistant", content: item.assistant || "" },
  ]);

  // ── Layer 1: Overchat deepseek-r1 ──
  try {
    console.log("[DeepSeek] Trying overchat deepseek-r1...");
    const res = await Promise.race([
      GPT5(prompt, { model: "deepseek/deepseek-r1", history: formattedHistory }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 25000)),
    ]);
    if (res && res.status === true && res.answer && res.answer.trim()) {
      console.log("[DeepSeek] ✅ overchat deepseek-r1 success");
      return parseThinking(res.answer);
    }
  } catch (e) {
    console.warn("[DeepSeek] overchat R1 failed:", e?.message);
  }

  // ── Layer 2: Overchat deepseek-chat ──
  try {
    console.log("[DeepSeek] Trying overchat deepseek-chat...");
    const res = await Promise.race([
      GPT5(prompt, { model: "deepseek/deepseek-chat", history: formattedHistory }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 25000)),
    ]);
    if (res && res.status === true && res.answer && res.answer.trim()) {
      console.log("[DeepSeek] ✅ overchat deepseek-chat success");
      return parseThinking(res.answer);
    }
  } catch (e) {
    console.warn("[DeepSeek] overchat chat failed:", e?.message);
  }

  // ── Layer 3: Overchat GPT-4.1-nano ──
  try {
    console.log("[DeepSeek] Trying overchat gpt-4.1-nano...");
    const res = await Promise.race([
      GPT5(prompt, { model: "openai/gpt-4.1-nano-2025-04-14", history: formattedHistory }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 25000)),
    ]);
    if (res && res.status === true && res.answer && res.answer.trim()) {
      console.log("[DeepSeek] ✅ overchat gpt-4.1-nano success");
      return { status: 200, success: true, answer: res.answer.trim(), reasoning: "" };
    }
  } catch (e) {
    console.warn("[DeepSeek] overchat nano failed:", e?.message);
  }

  // ── Layer 4: DuckDuckGo AI ──
  try {
    console.log("[DeepSeek] Trying DuckDuckGo AI...");
    const ans = await Promise.race([
      duckDuckGoAI(prompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
    ]);
    if (ans) {
      console.log("[DeepSeek] ✅ DuckDuckGo AI success");
      return { status: 200, success: true, answer: ans, reasoning: "" };
    }
  } catch (e) {
    console.warn("[DeepSeek] DuckDuckGo AI failed:", e?.message);
  }

  // ── Layer 5: Blackbox AI ──
  try {
    console.log("[DeepSeek] Trying Blackbox AI...");
    const ans = await Promise.race([
      blackboxAI(prompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
    ]);
    if (ans) {
      console.log("[DeepSeek] ✅ Blackbox AI success");
      return { status: 200, success: true, answer: ans, reasoning: "" };
    }
  } catch (e) {
    console.warn("[DeepSeek] Blackbox AI failed:", e?.message);
  }

  // ── Layer 6: Gemini ──
  try {
    console.log("[DeepSeek] Trying Gemini fallback...");
    const gemRes = await Promise.race([
      gemini({ message: prompt }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
    ]);
    if (gemRes && gemRes.text && gemRes.text.trim()) {
      console.log("[DeepSeek] ✅ Gemini fallback success");
      return { status: 200, success: true, answer: gemRes.text.trim(), reasoning: "" };
    }
  } catch (e) {
    console.warn("[DeepSeek] Gemini failed:", e?.message);
  }

  console.error("[DeepSeek] ❌ All 6 layers failed!");
  return {
    status: 500,
    success: false,
    answer: "",
    reasoning: "",
  };
}

/**
 * Parse <think> tags from deepseek response
 */
function parseThinking(rawAnswer) {
  let reasoning = "";
  let answer = rawAnswer;

  const thinkMatch = answer.match(/<think>([\s\S]*?)<\/think>/i);
  if (thinkMatch) {
    reasoning = thinkMatch[1].trim();
    answer = answer.replace(/<think>[\s\S]*?<\/think>/i, "").trim();
  }

  return {
    status: 200,
    success: true,
    answer: answer.trim(),
    reasoning,
  };
}

export { DeepSeekThinking };
