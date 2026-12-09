import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lock,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { ExerciseQuestion, QuestionCategory, TermId, TrackType } from '../types';
import { gradeAnswer } from '../utils/grading';
import { playErrorSound, playSuccessSound, playUnitCompleteSound } from '../utils/soundEffects';

export interface AssessmentResultPayload {
  itemType: 'lesson_exercise' | 'unit_bank';
  itemId: string;
  track: TrackType;
  termId: TermId;
  unitId: string;
  score: number;
  passed: boolean;
  totalQuestions: number;
  correctCount: number;
  chooseScore: number;
  essayScore: number;
  situationScore: number;
  termScore: number;
}

interface AssessmentRunnerProps {
  mode: 'lesson_exercise' | 'unit_bank';
  itemId: string;
  unitId: string;
  termId: TermId;
  track: TrackType;
  title: string;
  questions: ExerciseQuestion[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (result: AssessmentResultPayload) => Promise<void>;
  onProceedNext?: () => void;
}

interface QuestionSubmission {
  selectedIndex?: number;
  textResponse?: string;
  isCorrect: boolean;
}

export const AssessmentRunner: React.FC<AssessmentRunnerProps> = ({
  mode,
  itemId,
  unitId,
  termId,
  track,
  title,
  questions,
  soundEnabled,
  onToggleSound,
  onBack,
  onComplete,
  onProceedNext,
}) => {
  const isAr = track === 'arabic';
  const [categoryFilter, setCategoryFilter] = useState<'all' | QuestionCategory>('all');
  const [activePos, setActivePos] = useState(0);
  const [draftMcq, setDraftMcq] = useState<number | undefined>(undefined);
  const [draftText, setDraftText] = useState('');
  const [submissions, setSubmissions] = useState<Record<string, QuestionSubmission>>({});
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredQuestions = useMemo(() => {
    if (categoryFilter === 'all') return questions;
    return questions.filter((q) => q.category === categoryFilter);
  }, [questions, categoryFilter]);

  const currentQuestion = filteredQuestions[activePos] || filteredQuestions[0];
  const currentSub = currentQuestion ? submissions[currentQuestion.id] : undefined;

  const answeredCount = Object.keys(submissions).length;
  const correctTotal = Object.values(submissions).filter((s) => s.isCorrect).length;
  const totalCount = questions.length;
  const currentScorePct = totalCount > 0 ? Math.round((correctTotal / totalCount) * 100) : 0;

  // For lesson exercises, must EXCEED 70% (> 70). For 100-question unit bank, finishing all 100 unlocks next unit (we also show score & 70% benchmark).
  const passed = mode === 'lesson_exercise' ? currentScorePct > 70 : answeredCount === totalCount;

  const categoryCounts = useMemo(() => {
    return {
      choose: questions.filter((q) => q.category === 'choose').length,
      essay: questions.filter((q) => q.category === 'essay').length,
      situation: questions.filter((q) => q.category === 'situation').length,
      term: questions.filter((q) => q.category === 'term').length,
    };
  }, [questions]);

  const getCategoryScore = (cat: QuestionCategory) => {
    const qs = questions.filter((q) => q.category === cat);
    if (qs.length === 0) return 100;
    const ok = qs.filter((q) => submissions[q.id]?.isCorrect).length;
    return Math.round((ok / qs.length) * 100);
  };

  const categoryLabel = (cat: QuestionCategory) => {
    if (isAr) {
      switch (cat) {
        case 'choose':
          return 'اختيار من متعدد';
        case 'essay':
          return 'سؤال مقالي';
        case 'situation':
          return 'موقف مركب';
        case 'term':
          return 'مصطلح علمي';
      }
    }
    switch (cat) {
      case 'choose':
        return 'Multiple Choice';
      case 'essay':
        return 'Essay';
      case 'situation':
        return 'Compound Situation';
      case 'term':
        return 'Scientific Term';
    }
  };

  const handleSelectQuestionPos = (newPos: number) => {
    const clamped = Math.max(0, Math.min(filteredQuestions.length - 1, newPos));
    setActivePos(clamped);
    const targetQ = filteredQuestions[clamped];
    if (targetQ && submissions[targetQ.id]) {
      setDraftMcq(submissions[targetQ.id].selectedIndex);
      setDraftText(submissions[targetQ.id].textResponse || '');
    } else {
      setDraftMcq(undefined);
      setDraftText('');
    }
  };

  const handleFilterChange = (cat: 'all' | QuestionCategory) => {
    setCategoryFilter(cat);
    setActivePos(0);
    setDraftMcq(undefined);
    setDraftText('');
  };

  const handleSubmitAnswer = () => {
    if (!currentQuestion || currentSub) return;
    const isMcq =
      currentQuestion.category === 'choose' ||
      (currentQuestion.category === 'situation' && currentQuestion.options && currentQuestion.options.length > 0);

    if (isMcq && draftMcq === undefined) return;
    if (!isMcq && !draftText.trim()) return;

    const result = gradeAnswer(currentQuestion, {
      selectedIndex: draftMcq,
      textResponse: draftText,
    });

    if (result.isCorrect) {
      playSuccessSound(soundEnabled);
    } else {
      playErrorSound(soundEnabled);
    }

    setSubmissions((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selectedIndex: draftMcq,
        textResponse: draftText,
        isCorrect: result.isCorrect,
      },
    }));
  };

  const handleFinishAssessment = async () => {
    setSaving(true);
    try {
      const payload: AssessmentResultPayload = {
        itemType: mode,
        itemId,
        track,
        termId,
        unitId,
        score: currentScorePct,
        passed,
        totalQuestions: totalCount,
        correctCount: correctTotal,
        chooseScore: getCategoryScore('choose'),
        essayScore: getCategoryScore('essay'),
        situationScore: getCategoryScore('situation'),
        termScore: getCategoryScore('term'),
      };
      await onComplete(payload);
      if (passed) {
        playUnitCompleteSound(soundEnabled);
      } else {
        playErrorSound(soundEnabled);
      }
      setFinished(true);
    } finally {
      setSaving(false);
    }
  };

  const handleRetry = () => {
    setSubmissions({});
    setDraftMcq(undefined);
    setDraftText('');
    setActivePos(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div dir={isAr ? 'rtl' : 'ltr'} className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div
            className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
              passed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {passed ? <Award className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">
              {passed
                ? isAr
                  ? 'أحسنت! تم اجتياز التقييم بنجاح'
                  : 'Mastery Achieved!'
                : isAr
                ? 'تحتاج لتجاوز 70% للانتقال للدرس التالي'
                : 'Score Below 70% Mastery Gate'}
            </h2>
            <p className="text-sm text-slate-600">{title}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-slate-100">
            <div>
              <div className="text-xs text-slate-500">{isAr ? 'النسبة النهائية' : 'Final Score'}</div>
              <div className={`text-3xl font-bold tabular-nums mt-1 ${passed ? 'text-emerald-700' : 'text-amber-700'}`}>
                {currentScorePct}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{isAr ? 'الإجابات الصحيحة' : 'Correct Answers'}</div>
              <div className="text-3xl font-bold text-slate-900 tabular-nums mt-1">
                {correctTotal}/{totalCount}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs text-slate-500">{isAr ? 'حالة البوابة' : 'Gate Status'}</div>
              <div className={`text-sm font-bold mt-2 ${passed ? 'text-emerald-700' : 'text-red-700'}`}>
                {passed
                  ? isAr
                    ? 'مفتوح (تم التخطي)'
                    : 'Unlocked'
                  : isAr
                  ? 'مغلق (مطلوب > 70%)'
                  : 'Locked (>70% needed)'}
              </div>
            </div>
          </div>

          {/* Breakdown per Question Category */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            {(['choose', 'essay', 'situation', 'term'] as QuestionCategory[]).map((cat) => (
              <div key={cat} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="text-[11px] text-slate-500">{categoryLabel(cat)}</div>
                <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                  {getCategoryScore(cat)}%
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" />
              {isAr ? 'إعادة الاختبار' : 'Retake Assessment'}
            </button>

            {passed && onProceedNext ? (
              <button
                type="button"
                onClick={onProceedNext}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
              >
                {isAr ? 'الانتقال للمرحلة التالية' : 'Continue to Next Stage'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                {isAr ? 'العودة للوحدة' : 'Back to Unit'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isMcq =
    currentQuestion &&
    (currentQuestion.category === 'choose' ||
      (currentQuestion.category === 'situation' && currentQuestion.options && currentQuestion.options.length > 0));

  const allAnswered = answeredCount === totalCount;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-5">
      {/* Top Bar Info */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[44px]"
        >
          {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {isAr ? 'العودة' : 'Back'}
        </button>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-600 tabular-nums">
            {isAr ? `أجبت ${answeredCount} من ${totalCount}` : `Answered ${answeredCount}/${totalCount}`}
            <span className="mx-2" aria-hidden="true">·</span>
            {isAr ? `الصحيح ${correctTotal}` : `Correct ${correctTotal}`}
            <span className="mx-2" aria-hidden="true">·</span>
            <strong className="text-slate-900">{currentScorePct}%</strong>
          </span>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Assessment Title & Progress */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-base sm:text-lg font-bold text-slate-900">{title}</h1>
          <span className="text-xs font-medium text-blue-700">
            {mode === 'lesson_exercise'
              ? isAr
                ? 'الشرط: تجاوز 70% للانتقال للدرس التالي'
                : 'Requirement: Exceed 70% to unlock next lesson'
              : isAr
              ? 'بنك الوحدة الكامل (100 سؤال) لفتح الوحدة التالية'
              : 'Full 100-Question Unit Bank to unlock next unit'}
          </span>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-700 rounded-full transition-all duration-300"
            style={{ width: `${totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0}%` }}
          />
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
          <button
            type="button"
            onClick={() => handleFilterChange('all')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isAr ? `الكل (${totalCount})` : `All (${totalCount})`}
          </button>
          <button
            type="button"
            onClick={() => handleFilterChange('choose')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === 'choose' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isAr ? `اختيار (${categoryCounts.choose})` : `Choose (${categoryCounts.choose})`}
          </button>
          <button
            type="button"
            onClick={() => handleFilterChange('essay')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === 'essay' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isAr ? `مقالي (${categoryCounts.essay})` : `Essay (${categoryCounts.essay})`}
          </button>
          <button
            type="button"
            onClick={() => handleFilterChange('situation')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === 'situation' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isAr ? `مواقف مركبة (${categoryCounts.situation})` : `Situations (${categoryCounts.situation})`}
          </button>
          <button
            type="button"
            onClick={() => handleFilterChange('term')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === 'term' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isAr ? `مصطلح علمي (${categoryCounts.term})` : `Terms (${categoryCounts.term})`}
          </button>
        </div>
      </div>

      {/* Main Split: Question Card + Quick Grid Navigator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5">
          {currentQuestion && (
            <>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-blue-700">
                    {categoryLabel(currentQuestion.category)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">
                    {currentQuestion.difficulty === 'hard'
                      ? isAr
                        ? 'مستوى متقدم'
                        : 'Hard'
                      : isAr
                      ? 'مستوى متوسط'
                      : 'Medium'}
                  </span>
                </div>
                <span className="font-mono tabular-nums">
                  {activePos + 1} / {filteredQuestions.length}
                </span>
              </div>

              {currentQuestion.scenario && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  <div className="text-xs font-bold text-slate-500 mb-1">
                    {isAr ? 'سياق الموقف المركب:' : 'Compound Scenario:'}
                  </div>
                  {currentQuestion.scenario}
                </div>
              )}

              <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                {currentQuestion.prompt}
              </h2>

              {isMcq && currentQuestion.options ? (
                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = currentSub
                      ? currentSub.selectedIndex === idx
                      : draftMcq === idx;
                    const isRightOpt = currentQuestion.correctIndex === idx;

                    let cardStyle = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
                    if (currentSub) {
                      if (isRightOpt) {
                        cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                      } else if (isSelected && !currentSub.isCorrect) {
                        cardStyle = 'border-red-500 bg-red-50 text-red-950';
                      } else {
                        cardStyle = 'border-slate-200 bg-white text-slate-500 opacity-75';
                      }
                    } else if (isSelected) {
                      cardStyle = 'border-blue-700 bg-blue-50 text-blue-950 font-semibold';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!!currentSub}
                        onClick={() => setDraftMcq(idx)}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${
                          isAr ? 'text-right' : 'text-left'
                        } ${cardStyle}`}
                      >
                        <span className="leading-snug">{opt}</span>
                        {currentSub && isRightOpt && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                        {currentSub && isSelected && !isRightOpt && <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-600">
                    {currentQuestion.category === 'term'
                      ? isAr
                        ? 'اكتب المصطلح العلمي (بالعربية أو الإنجليزية):'
                        : 'Type the Scientific Term:'
                      : isAr
                      ? 'اكتب إجابتك التحليلية هنا:'
                      : 'Write your analytical answer below:'}
                  </label>
                  {currentQuestion.category === 'term' ? (
                    <input
                      type="text"
                      disabled={!!currentSub}
                      value={currentSub ? currentSub.textResponse || '' : draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder={isAr ? 'اكتب المصطلح...' : 'Enter scientific term...'}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600 disabled:bg-slate-50"
                    />
                  ) : (
                    <textarea
                      rows={4}
                      disabled={!!currentSub}
                      value={currentSub ? currentSub.textResponse || '' : draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder={
                        isAr
                          ? 'اشرح النقاط العلمية الأساسية بوضوح...'
                          : 'Explain the key technical concepts clearly...'
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600 disabled:bg-slate-50"
                    />
                  )}
                </div>
              )}

              {/* Submit / Immediate Feedback Box */}
              {!currentSub ? (
                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleSubmitAnswer}
                    disabled={isMcq ? draftMcq === undefined : !draftText.trim()}
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-40 transition-colors"
                  >
                    {isAr ? 'تحقق من الإجابة' : 'Check Answer'}
                  </button>
                </div>
              ) : (
                <div
                  className={`rounded-2xl p-4 sm:p-5 border space-y-2 ${
                    currentSub.isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-red-50 border-red-200 text-red-950'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {currentSub.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                        <span>{isAr ? 'إجابة صحيحة! أحسنت' : 'Correct! Well done'}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-red-700 shrink-0" />
                        <span>{isAr ? 'إجابة غير صحيحة — إليك الإجابة الصحيحة والشرح:' : 'Incorrect — Correct Answer & Explanation:'}</span>
                      </>
                    )}
                  </div>

                  {!currentSub.isCorrect && (
                    <div className="text-xs sm:text-sm font-semibold bg-white/80 rounded-xl p-3 border border-red-200">
                      {isAr ? 'الإجابة الصحيحة: ' : 'Correct Answer: '}
                      {currentQuestion.modelAnswer}
                    </div>
                  )}

                  <div className="text-xs sm:text-sm leading-relaxed flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 opacity-75" />
                    <span>
                      <strong>{isAr ? 'التفسير العلمي: ' : 'Explanation: '}</strong>
                      {currentQuestion.explanation}
                    </span>
                  </div>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activePos === 0}
                  onClick={() => handleSelectQuestionPos(activePos - 1)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  {isAr ? 'السابق' : 'Prev'}
                </button>

                <div className="flex items-center gap-2">
                  {activePos < filteredQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => handleSelectQuestionPos(activePos + 1)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      {isAr ? 'السؤال التالي' : 'Next Question'}
                      {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    disabled={saving || answeredCount === 0}
                    onClick={handleFinishAssessment}
                    className={`min-h-[44px] px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      allAnswered
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    {saving
                      ? isAr
                        ? 'جاري الحفظ...'
                        : 'Saving...'
                      : allAnswered
                      ? isAr
                        ? 'اعتماد النتيجة النهائية'
                        : 'Submit Final Assessment'
                      : isAr
                      ? `إنهاء وتسليم (${answeredCount}/${totalCount})`
                      : `Finish Early (${answeredCount}/${totalCount})`}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Question Map Panel */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>{isAr ? 'خريطة الأسئلة' : 'Question Navigator'}</span>
            <span className="font-mono tabular-nums">{filteredQuestions.length}</span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredQuestions.map((q, idx) => {
              const sub = submissions[q.id];
              const isCurr = idx === activePos;
              let cls = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';
              if (sub) {
                cls = sub.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                  : 'bg-red-50 border-red-300 text-red-800 font-bold';
              }
              if (isCurr) {
                cls += ' ring-2 ring-blue-700 ring-offset-1';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleSelectQuestionPos(idx)}
                  className={`min-h-[36px] rounded-lg border text-xs font-mono tabular-nums transition-colors ${cls}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
            <div>{isAr ? '• الأخضر: إجابة صحيحة (صوت تحفيزي)' : '• Green: Correct (Motivational chime)'}</div>
            <div>{isAr ? '• الأحمر: خطأ + إظهار الشرح' : '• Red: Incorrect + Explanation shown'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
