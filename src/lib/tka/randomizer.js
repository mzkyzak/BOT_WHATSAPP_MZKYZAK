/**
 * src/lib/tka/randomizer.js
 * Modul Pengacakan Soal dan Pilihan Jawaban TKA
 */

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Menyiapkan daftar soal yang diacak untuk sesi ujian tertentu
 * @param {Array} rawQuestions - Bank soal asli
 * @param {Object} options - { maxQuestions, shuffleQuestions, shuffleOptions }
 * @returns {Object} { clientQuestions, answerKeyMap }
 */
export function randomizeExamSession(rawQuestions, options = {}) {
  const {
    maxQuestions = 0,
    shuffleQuestions = true,
    shuffleOptions = true
  } = options;

  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    return {
      clientQuestions: [],
      answerKeyMap: {}
    };
  }

  // 1. Kloning mendalam agar bank soal asli tidak pernah termutasi
  let cloned = JSON.parse(JSON.stringify(rawQuestions));

  // 2. Acak urutan soal
  if (shuffleQuestions) {
    cloned = shuffleArray(cloned);
  }

  // 3. Batasi jumlah soal jika diminta
  if (maxQuestions > 0 && maxQuestions < cloned.length) {
    cloned = cloned.slice(0, maxQuestions);
  }

  const standardLabels = ["A", "B", "C", "D", "E", "F"];
  const clientQuestions = [];
  const answerKeyMap = {}; // Disimpan hanya di backend session

  cloned.forEach((q, index) => {
    const originalOptions = Array.isArray(q.options) ? q.options : [];
    const originalCorrectId = q.correctAnswer;

    // Temukan teks opsi yang benar
    const correctOptObj = originalOptions.find(o => o.id === originalCorrectId);
    const correctText = correctOptObj ? correctOptObj.text : null;

    let finalOptions = [...originalOptions];

    if (shuffleOptions && finalOptions.length > 1) {
      finalOptions = shuffleArray(finalOptions);
    }

    // Re-label opsi secara berurutan (A, B, C, D, ...) untuk konsistensi tampilan
    const oldIdToNewLabel = {};
    let newCorrectOptionId = originalCorrectId;
    const clientOptions = finalOptions.map((opt, optIdx) => {
      const newLabel = standardLabels[optIdx] || String.fromCharCode(65 + optIdx);
      if (opt.id) {
        oldIdToNewLabel[opt.id] = newLabel;
      }
      if (opt.id === originalCorrectId || opt.text === correctText) {
        newCorrectOptionId = newLabel;
      }
      return {
        id: newLabel,
        text: opt.text
      };
    });

    // Remap correct answers for complex questions if options were shuffled
    let finalCorrectAnswers = [newCorrectOptionId];
    if (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0) {
      finalCorrectAnswers = q.correctAnswers.map(oldId => oldIdToNewLabel[oldId] || oldId);
    } else if (typeof q.correctAnswer === 'string' && q.correctAnswer.length > 1) {
      finalCorrectAnswers = q.correctAnswer.split('').map(oldId => oldIdToNewLabel[oldId] || oldId);
    }

    // Simpan kunci jawaban dan data privat di backend map
    answerKeyMap[q.id] = {
      correctOptionId: newCorrectOptionId,
      correctAnswers: finalCorrectAnswers,
      statements: Array.isArray(q.statements) ? q.statements.map(s => ({ id: s.id, correct: s.correct })) : null,
      type: q.type || "single_choice",
      weight: Number(q.weight) || 1.0,
      explanation: q.explanation || "",
      originalQuestionId: q.id,
      topic: q.topic || "Umum"
    };

    // Objek soal untuk browser (aman, TIDAK ADA correctAnswer atau explanation)
    clientQuestions.push({
      index: index + 1,
      id: q.id,
      question: q.question,
      passage: q.passage || null,
      imageUrl: q.imageUrl || null,
      type: q.type || "single_choice",
      options: clientOptions,
      statements: Array.isArray(q.statements) ? q.statements.map(s => ({ id: s.id, text: s.text, choices: s.choices })) : null,
      weight: Number(q.weight) || 1.0,
      topic: q.topic || null
    });
  });

  return {
    clientQuestions,
    answerKeyMap
  };
}
