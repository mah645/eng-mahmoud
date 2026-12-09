import { ARABIC_TERM1_CURRICULUM } from './arabicTerm1';
import { ARABIC_TERM2_CURRICULUM } from './arabicTerm2';
import { LANGUAGES_TERM1_CURRICULUM } from './languagesTerm1';
import { LANGUAGES_TERM2_CURRICULUM } from './languagesTerm2';
import { CurriculumItemDoc, ExerciseQuestion, LessonData, StudyQA, TermCurriculum, TermId, TrackType, UnitData } from '../types';

export function getBaseCurriculum(track: TrackType, termId: TermId): TermCurriculum {
  if (track === 'arabic') {
    return termId === 'term1' ? ARABIC_TERM1_CURRICULUM : ARABIC_TERM2_CURRICULUM;
  }
  return termId === 'term1' ? LANGUAGES_TERM1_CURRICULUM : LANGUAGES_TERM2_CURRICULUM;
}

export function getMergedCurriculum(
  track: TrackType,
  termId: TermId,
  overrides: CurriculumItemDoc[]
): TermCurriculum {
  const base = getBaseCurriculum(track, termId);
  const relevant = overrides.filter((item) => item.track === track && item.termId === termId);

  if (relevant.length === 0) return base;

  const renameMap = new Map<string, CurriculumItemDoc>();
  const replaceMap = new Map<string, CurriculumItemDoc>();
  relevant
    .filter((item) => item.itemKind === 'rename_meta')
    .forEach((item) => {
      const targetKey = item.lessonId ? `${item.unitId}::${item.lessonId}` : item.unitId;
      if (item.questionText === 'REPLACE_BASE_CONTENT') {
        replaceMap.set(targetKey, item);
      } else {
        renameMap.set(targetKey, item);
      }
    });

  // Term rename check
  const termRename = renameMap.get('term_meta');

  const mapCustomQuestion = (i: CurriculumItemDoc): ExerciseQuestion => ({
    id: i.id,
    category: i.questionCategory && i.questionCategory !== 'none' ? i.questionCategory : 'choose',
    difficulty: i.difficulty || 'medium',
    prompt: i.questionText || i.title,
    options: i.options && i.options.length > 0 ? i.options : undefined,
    correctIndex: i.options && i.options.length > 0 ? i.correctIndex : undefined,
    keywords: i.keywords && i.keywords.length > 0 ? i.keywords : undefined,
    acceptedTerms: i.keywords && i.keywords.length > 0 ? i.keywords : undefined,
    modelAnswer: i.answerText || '',
    explanation: i.explanation || '',
  });

  // Deep clone units so base stays immutable
  const units: UnitData[] = base.units.map((unit) => {
    const unitRename = renameMap.get(unit.id);
    let anyLessonReplaced = false;

    const lessons: LessonData[] = unit.lessons.map((lesson) => {
      const key = `${unit.id}::${lesson.id}`;
      const lessonRename = renameMap.get(key);
      const replaceMeta = replaceMap.get(key);
      const customQAs: StudyQA[] = relevant
        .filter((i) => i.itemKind === 'custom_qa' && i.unitId === unit.id && i.lessonId === lesson.id)
        .map((i) => ({
          id: i.id,
          partLabel: i.subtitle || (track === 'arabic' ? 'إضافة المعلم' : 'Teacher Addition'),
          question: i.questionText || i.title,
          answer: i.answerText || '',
          keyTakeaway: i.explanation || '',
        }));

      const customQuestions: ExerciseQuestion[] = relevant
        .filter((i) => i.itemKind === 'custom_question' && i.unitId === unit.id && i.lessonId === lesson.id)
        .map(mapCustomQuestion);

      const shouldReplace = Boolean(replaceMeta);
      if (shouldReplace && (customQAs.length > 0 || customQuestions.length > 0)) {
        anyLessonReplaced = true;
      }

      return {
        ...lesson,
        title: lessonRename?.title || replaceMeta?.title || lesson.title,
        subtitle: lessonRename?.subtitle || replaceMeta?.subtitle || lesson.subtitle,
        studyQAs: shouldReplace && customQAs.length > 0 ? customQAs : [...lesson.studyQAs, ...customQAs],
        exercises: shouldReplace && customQuestions.length > 0 ? customQuestions : [...lesson.exercises, ...customQuestions],
      };
    });

    // Custom added lessons inside this unit
    const addedLessons: LessonData[] = relevant
      .filter((i) => i.itemKind === 'custom_lesson' && i.unitId === unit.id)
      .map((i, idx) => {
        const lid = i.lessonId || i.id;
        const customQAs: StudyQA[] = relevant
          .filter((q) => q.itemKind === 'custom_qa' && q.unitId === unit.id && q.lessonId === lid)
          .map((q) => ({
            id: q.id,
            partLabel: q.subtitle || (track === 'arabic' ? 'مفهوم أساسي' : 'Core Concept'),
            question: q.questionText || q.title,
            answer: q.answerText || '',
            keyTakeaway: q.explanation || '',
          }));

        const customQuestions: ExerciseQuestion[] = relevant
          .filter((q) => q.itemKind === 'custom_question' && q.unitId === unit.id && q.lessonId === lid)
          .map(mapCustomQuestion);

        if (customQuestions.length > 0) {
          anyLessonReplaced = true;
        }

        return {
          id: lid,
          unitId: unit.id,
          termId,
          track,
          order: lessons.length + idx + 1,
          title: i.title,
          subtitle: i.subtitle || '',
          estimatedMinutes: 30,
          studyQAs: customQAs,
          exercises: customQuestions,
        };
      });

    const unitLevelCustomQuestions = relevant
      .filter((i) => i.itemKind === 'custom_question' && i.unitId === unit.id && !i.lessonId)
      .map(mapCustomQuestion);

    const allCustomUnitQuestions = relevant
      .filter((i) => i.itemKind === 'custom_question' && i.unitId === unit.id)
      .map(mapCustomQuestion);

    let nextUnitBank = unit.unitBank;
    if (anyLessonReplaced && allCustomUnitQuestions.length > 0) {
      if (allCustomUnitQuestions.length >= 100) {
        nextUnitBank = allCustomUnitQuestions.slice(0, 100);
      } else {
        const needed = 100 - allCustomUnitQuestions.length;
        nextUnitBank = [...allCustomUnitQuestions, ...unit.unitBank.slice(0, needed)];
      }
    } else if (unitLevelCustomQuestions.length > 0) {
      nextUnitBank = [...unitLevelCustomQuestions, ...unit.unitBank];
    }

    return {
      ...unit,
      title: unitRename?.title || unit.title,
      subtitle: unitRename?.subtitle || unit.subtitle,
      lessons: [...lessons, ...addedLessons],
      unitBank: nextUnitBank,
    };
  });

  return {
    ...base,
    title: termRename?.title || base.title,
    subtitle: termRename?.subtitle || base.subtitle,
    units,
  };
}
