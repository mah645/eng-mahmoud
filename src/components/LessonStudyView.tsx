import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Eye, EyeOff, PlayCircle } from 'lucide-react';
import { LessonData, TrackType, UploadedMaterialDoc } from '../types';
import { UploadedMaterialsShelf } from './UploadedMaterialsShelf';

interface LessonStudyViewProps {
  lesson: LessonData;
  track: TrackType;
  isAlreadyStudied: boolean;
  uploadedMaterials?: UploadedMaterialDoc[];
  onBack: () => void;
  onFinishStudyAndStartExercises: () => void;
}

export const LessonStudyView: React.FC<LessonStudyViewProps> = ({
  lesson,
  track,
  uploadedMaterials = [],
  onBack,
  onFinishStudyAndStartExercises,
}) => {
  const isAr = track === 'arabic';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [masteredMap, setMasteredMap] = useState<Record<string, boolean>>({});

  const qaList = lesson.studyQAs;
  const activeQA = qaList[currentIndex];
  const isRevealed = activeQA ? !!revealedMap[activeQA.id] : false;
  const isMastered = activeQA ? !!masteredMap[activeQA.id] : false;
  const masteredCount = Object.values(masteredMap).filter(Boolean).length;
  const progressPct = qaList.length > 0 ? Math.round(((currentIndex + 1) / qaList.length) * 100) : 100;

  const toggleReveal = () => {
    if (!activeQA) return;
    setRevealedMap((prev) => ({ ...prev, [activeQA.id]: !prev[activeQA.id] }));
  };

  const markMasteredAndNext = () => {
    if (!activeQA) return;
    setRevealedMap((prev) => ({ ...prev, [activeQA.id]: true }));
    setMasteredMap((prev) => ({ ...prev, [activeQA.id]: true }));
    if (currentIndex < qaList.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">
      {/* Top Context Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[44px]"
        >
          {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {isAr ? 'العودة للدروس' : 'Back to Lessons'}
        </button>
        <div className="text-xs text-slate-500 tabular-nums">
          {isAr ? `بطاقة ${currentIndex + 1} من ${qaList.length}` : `Card ${currentIndex + 1} of ${qaList.length}`}
          <span className="mx-2" aria-hidden="true">·</span>
          {isAr ? `تم إتقان ${masteredCount}/${qaList.length}` : `Mastered ${masteredCount}/${qaList.length}`}
        </div>
      </div>

      {/* Lesson Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs text-blue-700 font-semibold">
          <BookOpen className="w-4 h-4" />
          <span>{isAr ? 'مذاكرة الدرس بأسلوب سؤال وجواب' : 'Interactive Q&A Study Mode'}</span>
        </div>
        <h1 className="text-lg sm:text-xl font-bold text-slate-900">{lesson.title}</h1>
        <p className="text-sm text-slate-600">{lesson.subtitle}</p>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-700 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Part Stepper Pills (Interactive Selector Tabs) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {qaList.map((item, idx) => {
          const active = idx === currentIndex;
          const done = !!masteredMap[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                active
                  ? 'bg-blue-700 text-white border-blue-700'
                  : done
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isAr ? `الجزء ${idx + 1}` : `Part ${idx + 1}`}
            </button>
          );
        })}
      </div>

      {/* Active Study Q&A Card */}
      {activeQA ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-medium text-blue-700">{activeQA.partLabel}</span>
            {isMastered && (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                {isAr ? 'مفهوم' : 'Mastered'}
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
            {activeQA.question}
          </h2>

          <button
            type="button"
            onClick={toggleReveal}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors"
          >
            {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {isRevealed
              ? isAr
                ? 'إخفاء الإجابة'
                : 'Hide Answer'
              : isAr
              ? 'إظهار الإجابة والشرح'
              : 'Reveal Answer & Key Point'}
          </button>

          {isRevealed && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                {activeQA.answer}
              </p>

              {activeQA.codeSnippet && (
                <pre
                  dir="ltr"
                  className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs sm:text-sm font-mono overflow-x-auto"
                >
                  <code>{activeQA.codeSnippet}</code>
                </pre>
              )}

              {activeQA.keyTakeaway && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs sm:text-sm text-blue-950">
                  <strong className="font-semibold">
                    {isAr ? 'الخلاصة الذهبية: ' : 'Key Takeaway: '}
                  </strong>
                  {activeQA.keyTakeaway}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              {isAr ? 'السابق' : 'Previous'}
            </button>

            <div className="flex items-center gap-3">
              {currentIndex < qaList.length - 1 ? (
                <button
                  type="button"
                  onClick={markMasteredAndNext}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors"
                >
                  {isAr ? 'فهمت · الجزء التالي' : 'Got It · Next Part'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onFinishStudyAndStartExercises}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <PlayCircle className="w-4 h-4" />
                  {isAr
                    ? `ابدأ تدريبات الدرس (${lesson.exercises.length} سؤال)`
                    : `Start Lesson Exercises (${lesson.exercises.length} Questions)`}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Teacher Uploaded Materials for this Lesson */}
      <UploadedMaterialsShelf materials={uploadedMaterials} track={track} />

      {/* Direct CTA to Exercises anytime after reviewing */}
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs sm:text-sm text-slate-700">
          {isAr
            ? 'عند الانتهاء من دراسة أجزاء الدرس، انتقل للتدريبات (30 اختيار + 10 مقالي + مواقف مركبة + 30 مصطلح علمي) وتخطَّ 70% للانتقال للدرس التالي.'
            : 'Once you finish studying all parts, complete the exercises (30 Choose, 10 Essay, Compound Situations, 30 Scientific Terms) and exceed 70% to unlock the next lesson.'}
        </div>
        <button
          type="button"
          onClick={onFinishStudyAndStartExercises}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          {isAr ? 'الانتقال للتدريبات' : 'Go to Exercises'}
        </button>
      </div>
    </div>
  );
};
