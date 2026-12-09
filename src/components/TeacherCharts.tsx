import React from 'react';
import { StudentProfile } from '../types';

interface TeacherChartsProps {
  students: StudentProfile[];
}

export const TeacherCharts: React.FC<TeacherChartsProps> = ({ students }) => {
  const total = students.length;

  // Level distribution
  const levels = [
    { key: 'Master', label: 'Master (90%+)', color: '#059669', count: students.filter((s) => s.currentLevel === 'Master').length },
    { key: 'Advanced', label: 'Advanced (80–89%)', color: '#1d4ed8', count: students.filter((s) => s.currentLevel === 'Advanced').length },
    { key: 'Intermediate', label: 'Intermediate (70–79%)', color: '#0284c7', count: students.filter((s) => s.currentLevel === 'Intermediate').length },
    { key: 'Beginner', label: 'Beginner (<70%)', color: '#64748b', count: students.filter((s) => s.currentLevel === 'Beginner').length },
  ];

  // Track breakdown
  const arabicStudents = students.filter((s) => s.track === 'arabic');
  const langStudents = students.filter((s) => s.track === 'languages');

  const avgArabic = arabicStudents.length
    ? Math.round(arabicStudents.reduce((acc, s) => acc + s.overallScore, 0) / arabicStudents.length)
    : 0;
  const avgLang = langStudents.length
    ? Math.round(langStudents.reduce((acc, s) => acc + s.overallScore, 0) / langStudents.length)
    : 0;

  // Score buckets bar chart
  const buckets = [
    { label: '0–49%', count: students.filter((s) => s.overallScore < 50).length, color: '#dc2626' },
    { label: '50–69%', count: students.filter((s) => s.overallScore >= 50 && s.overallScore < 70).length, color: '#d97706' },
    { label: '70–84%', count: students.filter((s) => s.overallScore >= 70 && s.overallScore < 85).length, color: '#0284c7' },
    { label: '85–100%', count: students.filter((s) => s.overallScore >= 85).length, color: '#059669' },
  ];
  const maxBucket = Math.max(1, ...buckets.map((b) => b.count));

  // SVG Donut calculation
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  // Top students horizontal comparison (max 6)
  const topStudents = [...students]
    .sort((a, b) => b.overallScore - a.overallScore)
    .slice(0, 6);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chart 1: Student Level Distribution (Donut) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Student Mastery Levels</h3>
          <p className="text-xs text-slate-500 mt-1">Distribution across academic proficiency tiers</p>
        </div>

        <div className="my-6 flex items-center justify-center gap-6">
          <div className="relative w-36 h-36 shrink-0">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-label="Student level distribution donut chart">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="16"
              />
              {total > 0 &&
                levels.map((lvl) => {
                  const pct = lvl.count / total;
                  const dash = pct * circumference;
                  const offset = cumulativeOffset;
                  cumulativeOffset += dash;
                  if (lvl.count === 0) return null;
                  return (
                    <circle
                      key={lvl.key}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={lvl.color}
                      strokeWidth="16"
                      strokeDasharray={`${dash} ${circumference - dash}`}
                      strokeDashoffset={-offset}
                      strokeLinecap="butt"
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">{total}</span>
              <span className="text-[11px] text-slate-500">Students</span>
            </div>
          </div>

          <div className="space-y-2.5 flex-1 min-w-0">
            {levels.map((lvl) => {
              const pct = total > 0 ? Math.round((lvl.count / total) * 100) : 0;
              return (
                <div key={lvl.key} className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: lvl.color }}
                    />
                    <span className="text-slate-700 truncate">{lvl.label}</span>
                  </div>
                  <span className="font-mono font-medium text-slate-900 tabular-nums shrink-0">
                    {lvl.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Arabic Track Avg: <strong className="text-slate-900 tabular-nums">{avgArabic}%</strong></span>
          <span>Languages Avg: <strong className="text-slate-900 tabular-nums">{avgLang}%</strong></span>
        </div>
      </div>

      {/* Chart 2: Score Brackets Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Score Distribution &amp; 70% Gate</h3>
          <p className="text-xs text-slate-500 mt-1">Students grouped by overall exercise mastery percentage</p>
        </div>

        <div className="my-6">
          <svg viewBox="0 0 320 170" className="w-full h-44" aria-label="Score distribution bar chart">
            {/* Horizontal grid lines */}
            {[0, 0.5, 1].map((t, i) => {
              const y = 135 - t * 105;
              return (
                <line
                  key={i}
                  x1="28"
                  y1={y}
                  x2="305"
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
              );
            })}
            {/* 70% passing threshold divider */}
            <line x1="168" y1="16" x2="168" y2="142" stroke="#059669" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="172" y="24" fontSize="9" fill="#059669" fontWeight="600">
              70% Pass Threshold
            </text>

            {buckets.map((b, idx) => {
              const barWidth = 44;
              const x = 42 + idx * 66;
              const barHeight = total > 0 ? Math.max(4, (b.count / maxBucket) * 100) : 4;
              const y = 135 - barHeight;
              return (
                <g key={b.label}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx="6"
                    fill={b.color}
                  />
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {b.count}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y="154"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                  >
                    {b.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Arabic Track: <strong className="text-slate-900 tabular-nums">{arabicStudents.length}</strong></span>
          <span>Languages Track: <strong className="text-slate-900 tabular-nums">{langStudents.length}</strong></span>
        </div>
      </div>

      {/* Chart 3: Top Student Mastery Progression */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Student Mastery Ranking</h3>
          <p className="text-xs text-slate-500 mt-1">Highest performing registered students</p>
        </div>

        <div className="my-5 space-y-3.5">
          {topStudents.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No student scores recorded yet.
            </div>
          ) : (
            topStudents.map((s) => (
              <div key={s.uid} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 truncate max-w-[160px]">{s.name}</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {s.overallScore}% · {s.completedLessonsCount}L
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(4, s.overallScore))}%`,
                      backgroundColor: s.overallScore >= 70 ? '#1d4ed8' : '#d97706',
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Above 70% Gate: <strong className="text-emerald-700 tabular-nums">{students.filter((s) => s.overallScore >= 70).length}</strong></span>
          <span>Units Cleared: <strong className="text-slate-900 tabular-nums">{students.reduce((acc, s) => acc + s.completedUnitsCount, 0)}</strong></span>
        </div>
      </div>
    </div>
  );
};
