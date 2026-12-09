import { ExerciseQuestion, LessonData } from '../types';

export type ChooseTuple = [string, [string, string, string, string], number, string, 'medium' | 'hard'];
export type EssayTuple = [string, string[], string, string, 'medium' | 'hard'];
export type SituationTuple = [string, string, [string, string, string, string], number, string, 'medium' | 'hard'];
export type TermTuple = [string, string[], string, string, 'medium' | 'hard'];

export function buildExercises(
  prefix: string,
  chooseList: ChooseTuple[],
  essayList: EssayTuple[],
  situationList: SituationTuple[],
  termList: TermTuple[]
): ExerciseQuestion[] {
  const chooseQs: ExerciseQuestion[] = chooseList.map(([prompt, options, correctIndex, explanation, difficulty], idx) => ({
    id: `${prefix}_c_${idx + 1}`,
    category: 'choose',
    difficulty,
    prompt,
    options,
    correctIndex,
    modelAnswer: options[correctIndex],
    explanation,
  }));

  const essayQs: ExerciseQuestion[] = essayList.map(([prompt, keywords, modelAnswer, explanation, difficulty], idx) => ({
    id: `${prefix}_e_${idx + 1}`,
    category: 'essay',
    difficulty,
    prompt,
    keywords,
    modelAnswer,
    explanation,
  }));

  const situationQs: ExerciseQuestion[] = situationList.map(([scenario, prompt, options, correctIndex, explanation, difficulty], idx) => ({
    id: `${prefix}_s_${idx + 1}`,
    category: 'situation',
    difficulty,
    scenario,
    prompt,
    options,
    correctIndex,
    modelAnswer: options[correctIndex],
    explanation,
  }));

  const termQs: ExerciseQuestion[] = termList.map(([prompt, acceptedTerms, modelAnswer, explanation, difficulty], idx) => ({
    id: `${prefix}_t_${idx + 1}`,
    category: 'term',
    difficulty,
    prompt,
    acceptedTerms,
    modelAnswer,
    explanation,
  }));

  return [...chooseQs, ...essayQs, ...situationQs, ...termQs];
}

export function buildUnitBank(
  prefix: string,
  lessons: LessonData[],
  extraChoose: ChooseTuple[],
  extraEssay: EssayTuple[],
  extraSituation: SituationTuple[],
  extraTerm: TermTuple[]
): ExerciseQuestion[] {
  const fromLessons = lessons.flatMap((l) => l.exercises);
  const cPool = fromLessons.filter((q) => q.category === 'choose').slice(0, 30);
  const ePool = fromLessons.filter((q) => q.category === 'essay').slice(0, 10);
  const sPool = fromLessons.filter((q) => q.category === 'situation').slice(0, 10);
  const tPool = fromLessons.filter((q) => q.category === 'term').slice(0, 20);

  const extraBuilt = buildExercises(prefix, extraChoose, extraEssay, extraSituation, extraTerm);
  const combined = [...cPool, ...ePool, ...sPool, ...tPool, ...extraBuilt];
  return combined.slice(0, 100).map((q, idx) => ({ ...q, id: `${prefix}_bank_${idx + 1}` }));
}
