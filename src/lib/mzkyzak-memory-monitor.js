import { logger } from "./mzkyzak-logger.js";
const RSS_LIMIT = 4096 * 1024 * 1024; // 4 GB limit
const GC_THRESHOLD = 2048 * 1024 * 1024; // Trigger GC proaktif di 2 GB
const CHECK_INTERVAL = 5 * 60 * 1000;

let monitorTimer = null;

function formatMB(bytes) {
  return (bytes / 1024 / 1024).toFixed(1) + "MB";
}

function startMemoryMonitor() {
  if (monitorTimer) return;

  monitorTimer = setInterval(() => {
    const mem = process.memoryUsage();

    if (global.gc && (mem.rss >= GC_THRESHOLD || mem.heapUsed >= GC_THRESHOLD * 0.7)) {
      global.gc();
    }

    if (mem.rss >= RSS_LIMIT) {
      logger.warn(
        "memory",
        `RSS ${formatMB(mem.rss)} tinggi (limit ${formatMB(RSS_LIMIT)}), menjalankan GC paksa`,
      );
      if (global.gc) global.gc();
    }

    logger.system(
      "memory",
      `rss ${formatMB(mem.rss)} · heap ${formatMB(mem.heapUsed)}/${formatMB(mem.heapTotal)}`,
    );
  }, CHECK_INTERVAL);

  if (monitorTimer.unref) monitorTimer.unref();
  logger.success(
    "memory",
    `monitoring active, limit ${formatMB(RSS_LIMIT)}, check every ${CHECK_INTERVAL / 60000}m`,
  );
}

function stopMemoryMonitor() {
  if (monitorTimer) {
    clearInterval(monitorTimer);
    monitorTimer = null;
  }
}

export { startMemoryMonitor, stopMemoryMonitor };
