import { ExerciseQuestion } from '../types';

export function normalizeText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    // Remove Arabic diacritics (tashkeel)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Normalize Arabic Alef forms
    .replace(/[أإآ]/g, 'ا')
    // Normalize Teh Marbuta and Alef Maksura
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    // Strip punctuation except alphanumeric and Arabic letters
    .replace(/[^\w\u0600-\u06FF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface GradeResult {
  isCorrect: boolean;
  matchedRatio?: number;
}

export function gradeAnswer(
  question: ExerciseQuestion,
  userResponse: { selectedIndex?: number; textResponse?: string }
): GradeResult {
  if (question.category === 'choose' || (question.category === 'situation' && question.options && question.options.length > 0)) {
    const isCorrect = userResponse.selectedIndex === question.correctIndex;
    return { isCorrect };
  }

  const rawText = userResponse.textResponse ?? '';
  const normInput = normalizeText(rawText);
  if (!normInput) return { isCorrect: false, matchedRatio: 0 };

  if (question.category === 'term') {
    const candidates = question.acceptedTerms && question.acceptedTerms.length > 0
      ? question.acceptedTerms
      : [question.modelAnswer];
    const isCorrect = candidates.some((cand) => {
      const normCand = normalizeText(cand);
      if (!normCand) return false;
      return (
        normInput === normCand ||
        normInput.includes(normCand) ||
        (normInput.length >= 4 && normCand.includes(normInput) && normInput.length / normCand.length >= 0.7)
      );
    });
    return { isCorrect };
  }

  // Essay & open-ended Compound Situation evaluation via semantic keyword rubric
  const keywords = question.keywords && question.keywords.length > 0
    ? question.keywords
    : normalizeText(question.modelAnswer)
        .split(' ')
        .filter((w) => w.length >= 4)
        .slice(0, 6);

  if (keywords.length === 0) {
    return { isCorrect: normInput.length >= 12 };
  }

  const matchedCount = keywords.filter((kw) => {
    const normKw = normalizeText(kw);
    return normKw.length > 0 && normInput.includes(normKw);
  }).length;

  const ratio = matchedCount / keywords.length;
  // Require at least 40% of key concepts AND meaningful length
  const isCorrect = ratio >= 0.4 && normInput.length >= 10;
  return { isCorrect, matchedRatio: ratio };
}
