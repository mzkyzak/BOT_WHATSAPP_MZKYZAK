/**
 * src/lib/tka/fixtures.js
 * 
 * ⚠️ PERINGATAN / NOTICE:
 * File ini berisi DATA PENGUJIAN TEKNIS (FIXTURE UNIT TESTING) SAJA.
 * Ini BUKAN soal TKA resmi dan BUKAN bagian dari bank soal produksi.
 * Digunakan semata-mata untuk memverifikasi logika pengacakan, scoring,
 * dan rendering antarmuka sebelum bank soal resmi dimasukkan dari Word/PDF.
 */

export const TECHNICAL_TEST_FIXTURES = [
  {
    id: "FIX-TEST-001",
    question: "[DATA UJI 1] Manakah di bawah ini yang merupakan struktur dasar algoritma pengurutan?",
    options: [
      { id: "A", text: "Bubble Sort dan Quick Sort" },
      { id: "B", text: "Relational Database Schema" },
      { id: "C", text: "HyperText Transfer Protocol" },
      { id: "D", text: "Virtual Private Network" }
    ],
    correctAnswer: "A",
    explanation: "Bubble Sort dan Quick Sort adalah contoh algoritma pengurutan (sorting).",
    weight: 1,
    topic: "Algoritma Uji",
    difficulty: "easy",
    source: "Technical Test Fixture"
  },
  {
    id: "FIX-TEST-002",
    question: "[DATA UJI 2] Jika f(x) = 2x + 5, berapakah nilai f(4)?",
    options: [
      { id: "A", text: "11" },
      { id: "B", text: "13" },
      { id: "C", text: "15" },
      { id: "D", text: "17" }
    ],
    correctAnswer: "B",
    explanation: "f(4) = 2(4) + 5 = 8 + 5 = 13.",
    weight: 1,
    topic: "Matematika Uji",
    difficulty: "medium",
    source: "Technical Test Fixture"
  },
  {
    id: "FIX-TEST-003",
    question: "[DATA UJI 3] In English syntax, which part of speech modifies a verb or an adjective?",
    options: [
      { id: "A", text: "Noun" },
      { id: "B", text: "Pronoun" },
      { id: "C", text: "Adverb" },
      { id: "D", text: "Conjunction" }
    ],
    correctAnswer: "C",
    explanation: "An adverb describes or modifies a verb, an adjective, or another adverb.",
    weight: 1,
    topic: "Tata Bahasa Uji",
    difficulty: "medium",
    source: "Technical Test Fixture"
  },
  {
    id: "FIX-TEST-004",
    question: "[DATA UJI 4] Konsep keamanan informasi 'CIA Triad' terdiri dari Confidentiality, Integrity, dan...",
    options: [
      { id: "A", text: "Availability" },
      { id: "B", text: "Authentication" },
      { id: "C", text: "Authorization" },
      { id: "D", text: "Accounting" }
    ],
    correctAnswer: "A",
    explanation: "CIA Triad mewakili Confidentiality, Integrity, dan Availability.",
    weight: 1,
    topic: "Keamanan Uji",
    difficulty: "easy",
    source: "Technical Test Fixture"
  }
];

export function getTestFixtures() {
  return JSON.parse(JSON.stringify(TECHNICAL_TEST_FIXTURES));
}
