// =====================================================================
// Реєстр предметів — підключається останнім, після всіх файлів даних.
// =====================================================================

const SUBJECTS = [
  {
    id: "history",
    title: "Історія України",
    short: "Історія",
    icon: "🏛️",
    accent: "violet",
    topics: TOPICS,
    flashcards: FLASHCARDS,
    conspects: CONSPECTS,
  },
  {
    id: "math",
    title: "Математика",
    short: "Математика",
    icon: "📐",
    accent: "blue",
    topics: MATH_TOPICS,
    flashcards: MATH_FLASHCARDS,
    conspects: MATH_CONSPECTS,
  },
  {
    id: "ukr",
    title: "Українська мова",
    short: "Укр. мова",
    icon: "✍️",
    accent: "teal",
    topics: UKR_TOPICS,
    flashcards: UKR_FLASHCARDS,
    conspects: UKR_CONSPECTS,
  },
];

if (typeof module !== "undefined") { module.exports = SUBJECTS; }
