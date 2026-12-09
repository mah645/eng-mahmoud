import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Download, ExternalLink, FileText } from 'lucide-react';
import { TrackType, UploadedMaterialDoc } from '../types';
import { sanitizeHttpUrl } from '../utils/instapay';

interface UploadedMaterialsShelfProps {
  materials: UploadedMaterialDoc[];
  track: TrackType;
  heading?: string;
}

export const UploadedMaterialsShelf: React.FC<UploadedMaterialsShelfProps> = ({
  materials,
  track,
  heading,
}) => {
  const isAr = track === 'arabic';
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (materials.length === 0) return null;

  const handleDownloadText = (mat: UploadedMaterialDoc) => {
    if (!mat.contentBody) return;
    const blob = new Blob([mat.contentBody], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mat.fileName || `${mat.title.replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <FileText className="w-4 h-4 text-blue-700" />
          <span>
            {heading ||
              (isAr
                ? 'مذكرات وملفات مرفوعة من م. محمود رضا'
                : 'Uploaded Study Materials from ENG Mahmoud Reda')}
          </span>
        </div>
        <span className="text-xs text-slate-500 tabular-nums">{materials.length}</span>
      </div>

      <div className="space-y-2.5">
        {materials.map((mat) => {
          const isOpen = expandedId === mat.id;
          const safeUrl = sanitizeHttpUrl(mat.resourceUrl);

          return (
            <div key={mat.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{mat.title}</div>
                  {mat.description && (
                    <div className="text-xs text-slate-600">{mat.description}</div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {mat.contentBody && (
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : mat.id)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {isOpen ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'قراءة المحتوى' : 'Read Notes'}
                    </button>
                  )}

                  {mat.contentBody && (
                    <button
                      type="button"
                      onClick={() => handleDownloadText(mat)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {isAr ? 'تحميل' : 'Download'}
                    </button>
                  )}

                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {isAr ? 'فتح الرابط' : 'Open File'}
                    </a>
                  )}
                </div>
              </div>

              {isOpen && mat.contentBody && (
                <div className="pt-2 border-t border-slate-100">
                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-800 leading-relaxed max-h-[340px] overflow-y-auto bg-slate-50 rounded-lg p-3">
                    {mat.contentBody}
                  </pre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
