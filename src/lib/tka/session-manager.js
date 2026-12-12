/**
 * src/lib/tka/session-manager.js
 * Mesin Manajemen Sesi Ujian TKA
 */

import crypto from "crypto";
import fs from "fs";
import path from "path";
import { randomizeExamSession } from "./randomizer.js";
import { evaluateExam } from "./evaluator.js";
import { saveExamResult } from "./history-manager.js";
import { getTestFixtures } from "./fixtures.js";

const DATA_DIR = path.resolve("src/data/tka");

// In-Memory active sessions store
const activeSessions = new Map();

export function getMetadata() {
  try {
    const metaPath = path.join(DATA_DIR, "metadata.json");
    if (fs.existsSync(metaPath)) {
      return JSON.parse(fs.readFileSync(metaPath, "utf8"));
    }
  } catch {}
  return { subjects: [], majors: [] };
}

export function loadQuestionBank(subjectId, majorId = null) {
  try {
    const meta = getMetadata();
    const sub = meta.subjects?.find(s => s.id === subjectId);
    if (!sub) return [];

    const filePath = path.join(DATA_DIR, sub.file || `${subjectId}.json`);
    if (!fs.existsSync(filePath)) return [];

    const raw = fs.readFileSync(filePath, "utf8");
    const questions = JSON.parse(raw);
    return Array.isArray(questions) ? questions : [];
  } catch {
    return [];
  }
}

/**
 * Membuat sesi ujian baru
 */
export function createExamSession({ userId, subjectId, majorId = null, durationMinutes = null, maxQuestions = 0, allowFixture = false }) {
  if (!userId) {
    throw new Error("userId diperlukan untuk membuat sesi.");
  }

  const meta = getMetadata();
  const subject = meta.subjects?.find(s => s.id === subjectId);
  if (!subject) {
    throw new Error(`Mata pelajaran '${subjectId}' tidak valid.`);
  }

  const major = majorId ? meta.majors?.find(m => m.id === majorId) : null;

  // Cek apakah ada sesi aktif yang belum diselesaikan oleh pengguna ini untuk mapel yang sama
  for (const [sId, sess] of activeSessions.entries()) {
    if (sess.userId === userId && sess.subjectId === subjectId && sess.status === "in_progress") {
      // Jika masih ada sesi aktif dan belum kadaluarsa, kembalikan sesi yang sudah ada (jangan acak ulang!)
      if (Date.now() < sess.expiresAt) {
        return sess;
      } else {
        sess.status = "expired";
      }
    }
  }

  // Muat bank soal
  let rawQuestions = loadQuestionBank(subjectId, majorId);

  // Jika bank soal produksi kosong:
  let isFixtureUsed = false;
  if (rawQuestions.length === 0) {
    if (allowFixture) {
      rawQuestions = getTestFixtures();
      isFixtureUsed = true;
    } else {
      return {
        isEmptyBank: true,
        message: "Bank soal belum tersedia. Silakan tambahkan soal melalui sistem pengelolaan bank soal."
      };
    }
  }

  const duration = durationMinutes || subject.defaultDurationMinutes || 45;
  const now = Date.now();
  const expiresAt = now + (duration * 60 * 1000);
  const sessionId = "tka_" + crypto.randomBytes(12).toString("hex");

  const { clientQuestions, answerKeyMap } = randomizeExamSession(rawQuestions, {
    maxQuestions: maxQuestions || subject.defaultQuestionCount || 0,
    shuffleQuestions: true,
    shuffleOptions: true
  });

  const session = {
    sessionId,
    userId,
    subjectId,
    subjectName: subject.name,
    majorId: major ? major.id : null,
    majorName: major ? major.name : null,
    status: "in_progress",
    startTime: now,
    expiresAt,
    durationMinutes: duration,
    clientQuestions,
    userAnswers: {},
    flaggedQuestions: [],
    answerKeyMap, // Tetap berada di backend memori, tidak dikirim ke klien
    isFixtureUsed,
    submittedAt: null,
    result: null
  };

  activeSessions.set(sessionId, session);
  return session;
}

export function getSession(sessionId, userId = null) {
  const session = activeSessions.get(sessionId);
  if (!session) return null;

  // Validasi kepemilikan sesi jika userId disertakan
  if (userId && String(session.userId).trim().toLowerCase() !== String(userId).trim().toLowerCase()) {
    return { forbidden: true };
  }

  // Cek apakah waktu sesi sudah kadaluarsa
  if (session.status === "in_progress" && Date.now() > session.expiresAt) {
    session.status = "expired";
  }

  return session;
}

/**
 * Menyimpan jawaban sementara atau flag soal
 */
export function saveTemporaryAnswer(sessionId, userId, questionId, selectedOption, isFlagged = null) {
  const session = getSession(sessionId, userId);
  if (!session || session.forbidden) return session;

  if (session.status !== "in_progress") {
    return { error: `Sesi tidak dapat diedit karena status: ${session.status}` };
  }

  if (selectedOption !== undefined) {
    session.userAnswers[questionId] = selectedOption;
  }

  if (typeof isFlagged === "boolean") {
    const qStr = String(questionId);
    if (isFlagged && !session.flaggedQuestions.includes(qStr)) {
      session.flaggedQuestions.push(qStr);
    } else if (!isFlagged) {
      session.flaggedQuestions = session.flaggedQuestions.filter(id => id !== qStr);
    }
  }

  return {
    success: true,
    answeredCount: Object.keys(session.userAnswers).length,
    flaggedCount: session.flaggedQuestions.length
  };
}

/**
 * Mengumpulkan (submit) ujian dan melakukan penilaian backend
 */
export function submitExam(sessionId, userId) {
  const session = getSession(sessionId, userId);
  if (!session || session.forbidden) return session;

  if (session.status === "submitted") {
    return { error: "Ujian ini sudah pernah dikumpulkan.", result: session.result };
  }

  // Lakukan evaluasi nilai di backend
  const evaluation = evaluateExam(session.userAnswers, session.answerKeyMap);

  const durationSpentMs = Math.max(0, Date.now() - session.startTime);
  const minutesSpent = Math.round(durationSpentMs / 60000);

  const resultRecord = {
    id: "res_" + crypto.randomBytes(8).toString("hex"),
    sessionId: session.sessionId,
    userId: session.userId,
    subjectId: session.subjectId,
    subjectName: session.subjectName,
    majorId: session.majorId,
    majorName: session.majorName,
    submittedAt: new Date().toISOString(),
    durationMinutes: session.durationMinutes,
    timeSpentMinutes: minutesSpent,
    score: evaluation.score,
    totalQuestions: evaluation.totalQuestions,
    correctCount: evaluation.correctCount,
    incorrectCount: evaluation.incorrectCount,
    blankCount: evaluation.blankCount,
    details: evaluation.details,
    isFixtureUsed: session.isFixtureUsed
  };

  session.status = "submitted";
  session.submittedAt = resultRecord.submittedAt;
  session.result = resultRecord;

  // Simpan permanen ke riwayat
  saveExamResult(resultRecord);

  return {
    success: true,
    result: resultRecord
  };
}

/**
 * Serializer ramah browser (membersihkan private keys dari output)
 */
export function sanitizeSessionForClient(session) {
  if (!session) return null;
  const { answerKeyMap, ...clean } = session;
  return clean;
}
