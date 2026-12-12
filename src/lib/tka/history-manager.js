/**
 * src/lib/tka/history-manager.js
 * Manajemen Penyimpanan Riwayat dan Hasil Ujian TKA
 */

import fs from "fs";
import path from "path";

const RESULTS_FILE = path.resolve("src/data/tka/results.json");

function ensureResultsFile() {
  const dir = path.dirname(RESULTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(RESULTS_FILE)) {
    fs.writeFileSync(RESULTS_FILE, JSON.stringify({ results: [] }, null, 2), "utf8");
  }
}

export function getAllResults() {
  ensureResultsFile();
  try {
    const raw = fs.readFileSync(RESULTS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.results) ? parsed.results : [];
  } catch {
    return [];
  }
}

export function saveExamResult(resultRecord) {
  ensureResultsFile();
  const all = getAllResults();
  all.unshift(resultRecord); // Tambahkan yang terbaru di awal
  fs.writeFileSync(RESULTS_FILE, JSON.stringify({ results: all }, null, 2), "utf8");
  return resultRecord;
}

export function getUserHistory(userId) {
  if (!userId) return [];
  const normalizedUser = String(userId).trim().toLowerCase();
  const all = getAllResults();
  return all.filter(r => String(r.userId).trim().toLowerCase() === normalizedUser);
}

export function getUserResultById(resultId, userId = null) {
  const all = getAllResults();
  const item = all.find(r => r.id === resultId || r.sessionId === resultId);
  if (!item) return null;

  // Validasi kepemilikan jika userId disertakan
  if (userId) {
    const normalizedUser = String(userId).trim().toLowerCase();
    if (String(item.userId).trim().toLowerCase() !== normalizedUser) {
      return { forbidden: true };
    }
  }

  return item;
}

export function getUserStats(userId) {
  const history = getUserHistory(userId);
  if (history.length === 0) {
    return {
      totalExams: 0,
      highestScore: 0,
      latestScore: 0,
      averageScore: 0,
      history: []
    };
  }

  const scores = history.map(h => Number(h.score) || 0);
  const highestScore = Math.max(...scores);
  const latestScore = scores[0];
  const averageScore = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;

  return {
    totalExams: history.length,
    highestScore,
    latestScore,
    averageScore,
    history
  };
}
