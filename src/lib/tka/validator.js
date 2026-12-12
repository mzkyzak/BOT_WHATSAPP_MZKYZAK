/**
 * src/lib/tka/validator.js
 * Validator integritas dan skema bank soal TKA
 */

export function validateQuestion(item, index = 0) {
  const errors = [];

  if (!item || typeof item !== "object") {
    return { valid: false, errors: [`Item pada indeks ${index} bukan object yang valid.`] };
  }

  if (!item.id || (typeof item.id !== "string" && typeof item.id !== "number")) {
    errors.push(`Indeks ${index}: Field 'id' wajib diisi (string/number).`);
  }

  if (!item.question || typeof item.question !== "string" || item.question.trim().length < 3) {
    errors.push(`Indeks ${index}: Field 'question' harus berupa string minimal 3 karakter.`);
  }

  const isCategory = item.type === "category" || item.type === "category_choice" || item.type === "true_false" || (Array.isArray(item.statements) && item.statements.length > 0);
  const isComplex = item.type === "complex" || item.type === "complex_choice" || (Array.isArray(item.correctAnswers) && item.correctAnswers.length > 1) || (typeof item.correctAnswer === "string" && /^[A-E]{2,}$/i.test(item.correctAnswer.trim()));

  if (isCategory) {
    if (!Array.isArray(item.statements) || item.statements.length < 2) {
      errors.push(`Indeks ${index}: Soal kategori harus memiliki array 'statements' dengan minimal 2 pernyataan.`);
    } else {
      item.statements.forEach((stmt, sIdx) => {
        if (!stmt || typeof stmt !== "object") {
          errors.push(`Indeks ${index}, Pernyataan ${sIdx}: Harus berupa object.`);
        } else {
          if (!stmt.text || typeof stmt.text !== "string" || stmt.text.trim().length === 0) {
            errors.push(`Indeks ${index}, Pernyataan ${sIdx}: Field 'text' tidak boleh kosong.`);
          }
          if (!stmt.correct || typeof stmt.correct !== "string") {
            errors.push(`Indeks ${index}, Pernyataan ${sIdx}: Field 'correct' wajib string (misal 'Benar'/'Salah').`);
          }
        }
      });
    }
  } else if (isComplex) {
    if (!Array.isArray(item.options) || item.options.length < 2) {
      errors.push(`Indeks ${index}: Field 'options' harus berupa array dengan minimal 2 pilihan.`);
    } else {
      const optionIds = new Set();
      item.options.forEach((opt, optIdx) => {
        if (!opt || typeof opt !== "object") {
          errors.push(`Indeks ${index}, Opsi ${optIdx}: Opsi harus berupa object.`);
        } else {
          if (!opt.id || typeof opt.id !== "string") {
            errors.push(`Indeks ${index}, Opsi ${optIdx}: Field 'id' opsi wajib string.`);
          } else {
            optionIds.add(opt.id.toUpperCase());
          }
          if (typeof opt.text !== "string" || opt.text.trim().length === 0) {
            errors.push(`Indeks ${index}, Opsi '${opt.id || optIdx}': Field 'text' tidak boleh kosong.`);
          }
        }
      });

      const correctList = Array.isArray(item.correctAnswers) 
        ? item.correctAnswers.map(x => String(x).toUpperCase()) 
        : (typeof item.correctAnswer === "string" ? item.correctAnswer.toUpperCase().split("") : []);

      if (correctList.length === 0) {
        errors.push(`Indeks ${index}: Soal complex wajib memiliki 'correctAnswers' atau 'correctAnswer'.`);
      } else {
        correctList.forEach(c => {
          if (!optionIds.has(c)) {
            errors.push(`Indeks ${index}: Kunci jawaban '${c}' tidak ditemukan di daftar opsi (${Array.from(optionIds).join(', ')}).`);
          }
        });
      }
    }
  } else {
    // single_choice
    if (!Array.isArray(item.options) || item.options.length < 2) {
      errors.push(`Indeks ${index}: Field 'options' harus berupa array dengan minimal 2 pilihan.`);
    } else {
      const optionIds = new Set();
      item.options.forEach((opt, optIdx) => {
        if (!opt || typeof opt !== "object") {
          errors.push(`Indeks ${index}, Opsi ${optIdx}: Opsi harus berupa object.`);
        } else {
          if (!opt.id || typeof opt.id !== "string") {
            errors.push(`Indeks ${index}, Opsi ${optIdx}: Field 'id' opsi wajib string (misal 'A').`);
          } else {
            if (optionIds.has(opt.id)) {
              errors.push(`Indeks ${index}: ID opsi ganda ditemukan ('${opt.id}').`);
            }
            optionIds.add(opt.id);
          }
          if (typeof opt.text !== "string" || opt.text.trim().length === 0) {
            errors.push(`Indeks ${index}, Opsi '${opt.id || optIdx}': Field 'text' tidak boleh kosong.`);
          }
        }
      });

      if (!item.correctAnswer || typeof item.correctAnswer !== "string") {
        errors.push(`Indeks ${index}: Field 'correctAnswer' wajib berupa string id opsi.`);
      } else if (!optionIds.has(item.correctAnswer)) {
        errors.push(`Indeks ${index}: 'correctAnswer' ('${item.correctAnswer}') tidak cocok dengan salah satu id opsi yang ada (${Array.from(optionIds).join(', ')}).`);
      }
    }
  }

  if (item.weight !== undefined && (typeof item.weight !== "number" || item.weight <= 0)) {
    errors.push(`Indeks ${index}: Field 'weight' harus berupa angka positif.`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateQuestionBank(bank) {
  if (!Array.isArray(bank)) {
    return {
      valid: false,
      totalQuestions: 0,
      errors: ["Bank soal harus berupa JSON Array."]
    };
  }

  const allErrors = [];
  const seenIds = new Set();

  bank.forEach((item, index) => {
    const res = validateQuestion(item, index);
    if (!res.valid) {
      allErrors.push(...res.errors);
    }
    if (item && item.id) {
      if (seenIds.has(item.id)) {
        allErrors.push(`ID duplikat '${item.id}' ditemukan pada indeks ${index}.`);
      }
      seenIds.add(item.id);
    }
  });

  return {
    valid: allErrors.length === 0,
    totalQuestions: bank.length,
    errors: allErrors
  };
}
