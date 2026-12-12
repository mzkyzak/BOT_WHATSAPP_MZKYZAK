/**
 * src/lib/tka/evaluator.js
 * Modul Penilaian Ujian TKA di Backend
 */

export function evaluateExam(userAnswers = {}, answerKeyMap = {}) {
  const questionIds = Object.keys(answerKeyMap);
  const totalQuestions = questionIds.length;

  if (totalQuestions === 0) {
    return {
      totalQuestions: 0,
      answeredCount: 0,
      correctCount: 0,
      incorrectCount: 0,
      blankCount: 0,
      score: 0,
      percentage: 0,
      details: []
    };
  }

  let correctCount = 0;
  let incorrectCount = 0;
  let blankCount = 0;
  let totalWeight = 0;
  let earnedWeight = 0;

  const details = [];

  for (const qId of questionIds) {
    const keyData = answerKeyMap[qId];
    const weight = keyData.weight || 1.0;
    totalWeight += weight;

    const rawUserAns = userAnswers[qId];
    let isAnswered = false;
    let isCorrect = false;
    let userDisplayStr = "-";
    let correctDisplayStr = keyData.correctOptionId || "";

    if (keyData.type === "category" && Array.isArray(keyData.statements)) {
      correctDisplayStr = keyData.statements.map((s, i) => `${i + 1}. ${s.correct}`).join(" | ");
      if (rawUserAns && typeof rawUserAns === "object" && Object.keys(rawUserAns).length > 0) {
        isAnswered = true;
        let catCorrect = 0;
        keyData.statements.forEach((s, idx) => {
          const uVal = rawUserAns[s.id] !== undefined ? rawUserAns[s.id] : rawUserAns[idx];
          if (uVal && String(uVal).toLowerCase() === String(s.correct).toLowerCase()) {
            catCorrect++;
          }
        });
        isCorrect = catCorrect === keyData.statements.length;
        userDisplayStr = keyData.statements.map((s, i) => `${i + 1}. ${rawUserAns[s.id] || rawUserAns[i] || '-'}`).join(" | ");
      }
    } else if (keyData.type === "complex" && Array.isArray(keyData.correctAnswers)) {
      const correctSorted = [...keyData.correctAnswers].map(x => String(x).toUpperCase()).sort().join("");
      correctDisplayStr = correctSorted;
      if (rawUserAns) {
        let uArr = Array.isArray(rawUserAns) ? rawUserAns : String(rawUserAns).toUpperCase().match(/[A-Z]/g) || [];
        const uSorted = Array.from(new Set(uArr)).sort().join("");
        if (uSorted.length > 0) {
          isAnswered = true;
          isCorrect = uSorted === correctSorted;
          userDisplayStr = uSorted;
        }
      }
    } else {
      // single_choice
      const userAnswer = rawUserAns !== undefined && rawUserAns !== null ? String(rawUserAns).trim() : null;
      isAnswered = userAnswer !== null && userAnswer !== "";
      isCorrect = isAnswered && keyData.correctOptionId && (userAnswer.toUpperCase() === keyData.correctOptionId.toUpperCase());
      userDisplayStr = userAnswer || "-";
    }

    if (!isAnswered) {
      blankCount++;
    } else if (isCorrect) {
      correctCount++;
      earnedWeight += weight;
    } else {
      incorrectCount++;
    }

    details.push({
      questionId: qId,
      userAnswer: userDisplayStr,
      correctAnswer: correctDisplayStr,
      isCorrect,
      status: !isAnswered ? "blank" : isCorrect ? "correct" : "incorrect",
      explanation: keyData.explanation || "Pembahasan belum tersedia untuk soal ini.",
      weight,
      topic: keyData.topic || "Umum"
    });
  }

  // Perhitungan skor akhir 0 - 100
  const rawScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 0;
  const finalScore = Math.round(rawScore * 10) / 10; // 1 desimal, misal 85.5

  return {
    totalQuestions,
    answeredCount: correctCount + incorrectCount,
    correctCount,
    incorrectCount,
    blankCount,
    score: finalScore,
    percentage: finalScore,
    earnedWeight,
    totalWeight,
    details
  };
}
