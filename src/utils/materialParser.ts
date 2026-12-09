import { QuestionCategory } from '../types';

export interface ParsedMaterialEntry {
  kind: 'custom_qa' | 'custom_question';
  questionText: string;
  answerText: string;
  explanation?: string;
  questionCategory?: QuestionCategory;
  options?: string[];
  correctIndex?: number;
}

/**
 * Parses uploaded .txt / .md / .json material files into structured Q&A or MCQ items
 * when formatted with Q:/A: (or س:/ج:) or JSON arrays, while keeping raw text safe.
 */
export function parseUploadedMaterialText(rawText: string, fileName?: string): ParsedMaterialEntry[] {
  const text = rawText.trim();
  if (!text) return [];

  if (fileName?.toLowerCase().endsWith('.json') || text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : [];
      const entries: ParsedMaterialEntry[] = [];
      for (const item of arr.slice(0, 50)) {
        if (!item || typeof item !== 'object') continue;
        const q = String(item.question || item.prompt || item.questionText || '').trim();
        const a = String(item.answer || item.modelAnswer || item.answerText || '').trim();
        if (!q || !a) continue;
        const opts = Array.isArray(item.options)
          ? item.options.map((o: unknown) => String(o).trim()).filter(Boolean).slice(0, 6)
          : undefined;
        entries.push({
          kind: opts && opts.length >= 2 ? 'custom_question' : 'custom_qa',
          questionText: q.slice(0, 600),
          answerText: a.slice(0, 1000),
          explanation: item.explanation ? String(item.explanation).trim().slice(0, 800) : '',
          questionCategory: opts && opts.length >= 2 ? 'choose' : 'essay',
          options: opts,
          correctIndex: typeof item.correctIndex === 'number' ? Math.max(0, Math.min(5, item.correctIndex)) : 0,
        });
      }
      if (entries.length > 0) return entries;
    } catch {
      // Fall through to line-based parser
    }
  }

  // Line-based Q:/A: or س:/ج: parser
  const lines = text.split(/\r?\n/);
  const results: ParsedMaterialEntry[] = [];
  let currentQ = '';
  let currentA = '';
  let currentExp = '';

  const flush = () => {
    if (currentQ.trim() && currentA.trim()) {
      results.push({
        kind: 'custom_qa',
        questionText: currentQ.trim().slice(0, 600),
        answerText: currentA.trim().slice(0, 1000),
        explanation: currentExp.trim().slice(0, 800),
      });
    }
    currentQ = '';
    currentA = '';
    currentExp = '';
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (/^(Q:|Question:|س:|السؤال:)/i.test(line)) {
      if (currentQ && currentA) flush();
      currentQ = line.replace(/^(Q:|Question:|س:|السؤال:)\s*/i, '');
    } else if (/^(A:|Answer:|ج:|الإجابة:|الاجابة:)/i.test(line)) {
      currentA = line.replace(/^(A:|Answer:|ج:|الإجابة:|الاجابة:)\s*/i, '');
    } else if (/^(E:|Exp:|Explanation:|الشرح:|التفسير:)/i.test(line)) {
      currentExp = line.replace(/^(E:|Exp:|Explanation:|الشرح:|التفسير:)\s*/i, '');
    } else if (currentA) {
      currentA += ' ' + line;
    } else if (currentQ) {
      currentQ += ' ' + line;
    }
  }
  flush();

  return results.slice(0, 50);
}
