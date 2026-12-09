import React, { useEffect, useRef, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  FileUp,
  Link as LinkIcon,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  CurriculumItemDoc,
  TermCurriculum,
  TermId,
  TrackType,
  UnitData,
  UploadedMaterialDoc,
  UploadedMaterialType,
} from '../types';
import { sanitizeHttpUrl } from '../utils/instapay';
import { ParsedMaterialEntry, parseUploadedMaterialText } from '../utils/materialParser';

interface TeacherMaterialUploaderProps {
  mgrTrack: TrackType;
  mgrTerm: TermId;
  mergedMgrTerm: TermCurriculum;
  currentMgrUnit: UnitData | undefined;
  curriculumOverrides: CurriculumItemDoc[];
  uploadedMaterials: UploadedMaterialDoc[];
  onRefreshUploadedMaterials: () => Promise<void>;
  onRefreshCurriculum: () => Promise<void>;
}

interface BuildLessonResponse {
  extractedSummary: string;
  studyQAs: Array<{
    partLabel: string;
    question: string;
    answer: string;
    keyTakeaway: string;
  }>;
  chooseQuestions: Array<{
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    difficulty?: string;
  }>;
  situationQuestions: Array<{
    scenario: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  essayQuestions: Array<{
    prompt: string;
    keywords: string[];
    modelAnswer: string;
    explanation: string;
    difficulty?: string;
  }>;
  termQuestions: Array<{
    prompt: string;
    acceptedTerms: string[];
    modelAnswer: string;
    explanation: string;
  }>;
  error?: string;
}

const MAX_TEXT_FILE_BYTES = 250 * 1024; // 250 KB
const MAX_BINARY_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

function clampNonEmpty(raw: unknown, fallback: string, maxLen: number): string {
  const txt = typeof raw === 'string' ? raw.trim() : '';
  return (txt || fallback).slice(0, maxLen);
}

function clampStringList(raw: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, maxItemLen) : ''))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function detectMimeType(file: File): string {
  if (file.type) return file.type;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'md') return 'text/markdown';
  if (ext === 'csv') return 'text/csv';
  if (ext === 'json') return 'application/json';
  return 'text/plain';
}

export const TeacherMaterialUploader: React.FC<TeacherMaterialUploaderProps> = ({
  mgrTrack,
  mgrTerm,
  mergedMgrTerm,
  currentMgrUnit,
  curriculumOverrides,
  uploadedMaterials,
  onRefreshUploadedMaterials,
  onRefreshCurriculum,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const initialUnit = currentMgrUnit || mergedMgrTerm.units[0];
  const [unitId, setUnitId] = useState<string>(initialUnit?.id || '');
  const [lessonId, setLessonId] = useState<string>(initialUnit?.lessons[0]?.id || '');
  const [materialType, setMaterialType] = useState<UploadedMaterialType>('study_notes');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState('');
  const [selectedBinary, setSelectedBinary] = useState<{ base64: string; mimeType: string } | null>(null);
  const [contentBody, setContentBody] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [replaceLessonContent, setReplaceLessonContent] = useState(true);
  const [parsedEntries, setParsedEntries] = useState<ParsedMaterialEntry[]>([]);
  const [buildingLesson, setBuildingLesson] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [importingParsed, setImportingParsed] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const selectedUnit =
    mergedMgrTerm.units.find((u) => u.id === unitId) || currentMgrUnit || mergedMgrTerm.units[0];

  useEffect(() => {
    if (selectedUnit && lessonId && !selectedUnit.lessons.some((l) => l.id === lessonId)) {
      setLessonId(selectedUnit.lessons[0]?.id || '');
    }
  }, [selectedUnit, lessonId]);

  const handleFilePicked = async (file: File | null) => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const isBinary = ['pdf', 'png', 'jpg', 'jpeg', 'webp'].includes(ext);
    const isText = ['txt', 'md', 'csv', 'json'].includes(ext);

    if (!isBinary && !isText) {
      setErrorMsg(
        `Unsupported file "${file.name}". Upload .pdf, .png, .jpg, .webp, .txt, .md, .csv, or .json — or paste your notes directly below.`
      );
      return;
    }

    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 200));
    }

    if (isBinary) {
      if (file.size > MAX_BINARY_FILE_BYTES) {
        setErrorMsg('PDF/Image exceeds 8 MB limit. Split into smaller lesson files or attach an https:// link.');
        return;
      }
      try {
        const base64 = await readFileAsBase64(file);
        const mimeType = detectMimeType(file);
        setFileName(file.name.slice(0, 150));
        setSelectedBinary({ base64, mimeType });
        setParsedEntries([]);
        setStatusMsg(
          `Loaded "${file.name}". Click "Build Lesson & Publish from Material" to extract Q&As and 75 exercises from it.`
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to read PDF/Image file.');
      }
      return;
    }

    if (file.size > MAX_TEXT_FILE_BYTES) {
      setErrorMsg('Text file exceeds 250 KB limit. Split into smaller lesson sheets or upload as PDF.');
      return;
    }

    const text = await file.text();
    const capped = text.slice(0, 100000);
    setSelectedBinary(null);
    setFileName(file.name.slice(0, 150));
    setContentBody(capped);
    setParsedEntries(parseUploadedMaterialText(capped, file.name));
  };

  const handleContentChange = (val: string) => {
    const capped = val.slice(0, 100000);
    setContentBody(capped);
    setParsedEntries(parseUploadedMaterialText(capped, fileName));
  };

  const commitBatchOperations = async (
    ops: Array<{ type: 'set'; refPath: [string, string]; data: Record<string, unknown> } | { type: 'delete'; refPath: [string, string] }>
  ) => {
    const CHUNK = 400;
    for (let i = 0; i < ops.length; i += CHUNK) {
      const slice = ops.slice(i, i + CHUNK);
      const batch = writeBatch(db);
      for (const op of slice) {
        const ref = doc(db, op.refPath[0], op.refPath[1]);
        if (op.type === 'delete') {
          batch.delete(ref);
        } else {
          batch.set(ref, op.data);
        }
      }
      await batch.commit();
    }
  };

  const handleBuildAndPublishFromMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    const user = auth.currentUser;
    if (!user || !selectedUnit) return;

    const cleanTitle = title.trim().slice(0, 200);
    if (!cleanTitle) {
      setErrorMsg('Please provide a material title.');
      return;
    }

    const cleanUrl = resourceUrl.trim() ? sanitizeHttpUrl(resourceUrl) : '';
    if (resourceUrl.trim() && !cleanUrl) {
      setErrorMsg('Resource URL must start with https:// or http://.');
      return;
    }

    const hasExtractableSource = Boolean(selectedBinary || contentBody.trim());
    if (!hasExtractableSource && !cleanUrl) {
      setErrorMsg('Upload a PDF/Image/Text file, paste lesson notes, or provide an https:// link.');
      return;
    }

    // Link-only material without file/notes: save directly to uploaded_materials
    if (!hasExtractableSource && cleanUrl) {
      setUploading(true);
      try {
        const id = `mat_${Date.now()}`;
        const payload: UploadedMaterialDoc = {
          id,
          title: cleanTitle,
          description: description.trim().slice(0, 500),
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: lessonId || '',
          materialType,
          fileName: fileName.trim().slice(0, 150),
          contentBody: '',
          resourceUrl: cleanUrl,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'uploaded_materials', id), payload);
        await onRefreshUploadedMaterials();
        setTitle('');
        setDescription('');
        setResourceUrl('');
        setStatusMsg(`Saved external resource "${cleanTitle}" for students.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'uploaded_materials');
      } finally {
        setUploading(false);
      }
      return;
    }

    const targetLid = lessonId || selectedUnit.lessons[0]?.id;
    if (!targetLid) {
      setErrorMsg('Please select a target lesson to populate with your material.');
      return;
    }

    setBuildingLesson(true);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/materials/build-lesson', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          title: cleanTitle,
          track: mgrTrack,
          contentText: contentBody.trim(),
          fileBase64: selectedBinary?.base64 || '',
          mimeType: selectedBinary?.mimeType || '',
        }),
      });

      const data = (await response.json()) as BuildLessonResponse;
      if (!response.ok) {
        setErrorMsg(data.error || 'Could not extract lesson content from the uploaded material.');
        return;
      }

      const ops: Array<
        { type: 'set'; refPath: [string, string]; data: Record<string, unknown> } | { type: 'delete'; refPath: [string, string] }
      > = [];

      // If replacing lesson content, clear previous imported items for this exact lesson to prevent duplicates
      if (replaceLessonContent) {
        const priorImports = curriculumOverrides.filter(
          (ov) =>
            ov.track === mgrTrack &&
            ov.termId === mgrTerm &&
            ov.unitId === selectedUnit.id &&
            ov.lessonId === targetLid &&
            ov.id.startsWith('imp_')
        );
        for (const oldItem of priorImports) {
          ops.push({ type: 'delete', refPath: ['curriculum_items', oldItem.id] });
        }

        const replaceDocId = sanitizeDocId(`replace_${mgrTrack}_${mgrTerm}_${selectedUnit.id}_${targetLid}`);
        const replaceDoc: CurriculumItemDoc = {
          id: replaceDocId,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: 'rename_meta',
          title: cleanTitle,
          subtitle: description.trim().slice(0, 300) || (mgrTrack === 'arabic' ? 'محتوى مرفوع من المعلم' : 'Uploaded Teacher Lesson'),
          questionText: 'REPLACE_BASE_CONTENT',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', replaceDocId], data: replaceDoc as unknown as Record<string, unknown> });
      }

      const baseTs = Date.now();
      let idx = 0;

      for (const qa of data.studyQAs || []) {
        const id = `imp_${baseTs}_${idx++}`;
        const docItem: CurriculumItemDoc = {
          id,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: 'custom_qa',
          title: clampNonEmpty(qa.question, cleanTitle, 200),
          subtitle: clampNonEmpty(qa.partLabel, mgrTrack === 'arabic' ? 'مفهوم من المادة' : 'Material Concept', 300),
          questionText: clampNonEmpty(qa.question, cleanTitle, 600),
          answerText: clampNonEmpty(qa.answer, '-', 1000),
          explanation: clampNonEmpty(qa.keyTakeaway, '', 800),
          questionCategory: 'none',
          options: [],
          correctIndex: 0,
          keywords: [],
          difficulty: 'medium',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', id], data: docItem as unknown as Record<string, unknown> });
      }

      for (const q of data.chooseQuestions || []) {
        const opts = clampStringList(q.options, 4, 240);
        if (opts.length < 2) continue;
        const safeCorrect = Math.max(0, Math.min(Number(q.correctIndex) || 0, opts.length - 1));
        const id = `imp_${baseTs}_${idx++}`;
        const docItem: CurriculumItemDoc = {
          id,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: 'custom_question',
          title: clampNonEmpty(q.prompt, cleanTitle, 200),
          subtitle: cleanTitle.slice(0, 300),
          questionText: clampNonEmpty(q.prompt, cleanTitle, 600),
          answerText: opts[safeCorrect].slice(0, 1000),
          explanation: clampNonEmpty(q.explanation, opts[safeCorrect], 800),
          questionCategory: 'choose',
          options: opts,
          correctIndex: safeCorrect,
          keywords: [],
          difficulty: q.difficulty === 'hard' ? 'hard' : 'medium',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', id], data: docItem as unknown as Record<string, unknown> });
      }

      for (const s of data.situationQuestions || []) {
        const opts = clampStringList(s.options, 4, 240);
        if (opts.length < 2) continue;
        const safeCorrect = Math.max(0, Math.min(Number(s.correctIndex) || 0, opts.length - 1));
        const combinedPrompt = [s.scenario?.trim(), s.prompt?.trim()].filter(Boolean).join('\n\n');
        const id = `imp_${baseTs}_${idx++}`;
        const docItem: CurriculumItemDoc = {
          id,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: 'custom_question',
          title: clampNonEmpty(s.prompt || combinedPrompt, cleanTitle, 200),
          subtitle: cleanTitle.slice(0, 300),
          questionText: clampNonEmpty(combinedPrompt, cleanTitle, 600),
          answerText: opts[safeCorrect].slice(0, 1000),
          explanation: clampNonEmpty(s.explanation, opts[safeCorrect], 800),
          questionCategory: 'situation',
          options: opts,
          correctIndex: safeCorrect,
          keywords: [],
          difficulty: 'hard',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', id], data: docItem as unknown as Record<string, unknown> });
      }

      for (const eq of data.essayQuestions || []) {
        const kw = clampStringList(eq.keywords, 10, 80);
        const id = `imp_${baseTs}_${idx++}`;
        const docItem: CurriculumItemDoc = {
          id,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: 'custom_question',
          title: clampNonEmpty(eq.prompt, cleanTitle, 200),
          subtitle: cleanTitle.slice(0, 300),
          questionText: clampNonEmpty(eq.prompt, cleanTitle, 600),
          answerText: clampNonEmpty(eq.modelAnswer, '-', 1000),
          explanation: clampNonEmpty(eq.explanation, eq.modelAnswer || '', 800),
          questionCategory: 'essay',
          options: [],
          correctIndex: 0,
          keywords: kw,
          difficulty: eq.difficulty === 'hard' ? 'hard' : 'medium',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', id], data: docItem as unknown as Record<string, unknown> });
      }

      for (const tq of data.termQuestions || []) {
        const terms = clampStringList(tq.acceptedTerms, 10, 100);
        const id = `imp_${baseTs}_${idx++}`;
        const docItem: CurriculumItemDoc = {
          id,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: 'custom_question',
          title: clampNonEmpty(tq.prompt, cleanTitle, 200),
          subtitle: cleanTitle.slice(0, 300),
          questionText: clampNonEmpty(tq.prompt, cleanTitle, 600),
          answerText: clampNonEmpty(tq.modelAnswer, terms[0] || '-', 1000),
          explanation: clampNonEmpty(tq.explanation, tq.modelAnswer || '', 800),
          questionCategory: 'term',
          options: [],
          correctIndex: 0,
          keywords: terms.length > 0 ? terms : [clampNonEmpty(tq.modelAnswer, 'term', 80)],
          difficulty: 'medium',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', id], data: docItem as unknown as Record<string, unknown> });
      }

      const matId = `mat_${baseTs}`;
      const materialNotes = (data.extractedSummary || contentBody).trim().slice(0, 100000);
      const materialDoc: UploadedMaterialDoc = {
        id: matId,
        title: cleanTitle,
        description: description.trim().slice(0, 500),
        track: mgrTrack,
        termId: mgrTerm,
        unitId: selectedUnit.id,
        lessonId: targetLid,
        materialType,
        fileName: fileName.trim().slice(0, 150),
        contentBody: materialNotes,
        resourceUrl: cleanUrl,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      ops.push({ type: 'set', refPath: ['uploaded_materials', matId], data: materialDoc as unknown as Record<string, unknown> });

      await commitBatchOperations(ops);
      await Promise.all([onRefreshCurriculum(), onRefreshUploadedMaterials()]);

      const qaCount = data.studyQAs?.length || 0;
      const qCount =
        (data.chooseQuestions?.length || 0) +
        (data.situationQuestions?.length || 0) +
        (data.essayQuestions?.length || 0) +
        (data.termQuestions?.length || 0);

      setTitle('');
      setDescription('');
      setFileName('');
      setSelectedBinary(null);
      setContentBody('');
      setResourceUrl('');
      setParsedEntries([]);
      setStatusMsg(
        `Built "${cleanTitle}" strictly from your material (${qaCount} Q&A study cards + ${qCount} assessment exercises) and published to students.`
      );
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Firestore')) {
        setErrorMsg(err.message);
      } else {
        handleFirestoreError(err, OperationType.WRITE, 'curriculum_items');
      }
    } finally {
      setBuildingLesson(false);
    }
  };

  const handleSaveNotesOnly = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    const uid = auth.currentUser?.uid;
    if (!uid || !selectedUnit) return;

    const cleanTitle = title.trim().slice(0, 200);
    if (!cleanTitle) {
      setErrorMsg('Please provide a material title.');
      return;
    }

    const cleanUrl = resourceUrl.trim() ? sanitizeHttpUrl(resourceUrl) : '';
    if (resourceUrl.trim() && !cleanUrl) {
      setErrorMsg('Resource URL must start with https:// or http://.');
      return;
    }

    if (!contentBody.trim() && !cleanUrl) {
      setErrorMsg('Paste text notes or provide an https:// link to save a reference sheet without extracting exercises.');
      return;
    }

    setUploading(true);
    try {
      const id = `mat_${Date.now()}`;
      const payload: UploadedMaterialDoc = {
        id,
        title: cleanTitle,
        description: description.trim().slice(0, 500),
        track: mgrTrack,
        termId: mgrTerm,
        unitId: selectedUnit.id,
        lessonId: lessonId || '',
        materialType,
        fileName: fileName.trim().slice(0, 150),
        contentBody: contentBody.trim().slice(0, 100000),
        resourceUrl: cleanUrl,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'uploaded_materials', id), payload);
      await onRefreshUploadedMaterials();

      setTitle('');
      setDescription('');
      setFileName('');
      setSelectedBinary(null);
      setContentBody('');
      setResourceUrl('');
      setParsedEntries([]);
      setStatusMsg(`Reference sheet "${cleanTitle}" published to ${mgrTrack} · ${mgrTerm}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'uploaded_materials');
    } finally {
      setUploading(false);
    }
  };

  const handleBulkImportParsed = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid || !selectedUnit || parsedEntries.length === 0) return;

    const targetLid = lessonId || selectedUnit.lessons[0]?.id;
    if (!targetLid) {
      setErrorMsg('Please select a target lesson to import Q&A / Question items into.');
      return;
    }

    setImportingParsed(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const ops: Array<
        { type: 'set'; refPath: [string, string]; data: Record<string, unknown> } | { type: 'delete'; refPath: [string, string] }
      > = [];

      if (replaceLessonContent) {
        const replaceDocId = sanitizeDocId(`replace_${mgrTrack}_${mgrTerm}_${selectedUnit.id}_${targetLid}`);
        const replaceDoc: CurriculumItemDoc = {
          id: replaceDocId,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: 'rename_meta',
          title: (title.trim() || selectedUnit.lessons.find((l) => l.id === targetLid)?.title || 'Uploaded Lesson').slice(0, 200),
          subtitle: mgrTrack === 'arabic' ? 'مادة مرفوعة من المعلم' : 'Uploaded Teacher Material',
          questionText: 'REPLACE_BASE_CONTENT',
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', replaceDocId], data: replaceDoc as unknown as Record<string, unknown> });
      }

      const baseTs = Date.now();
      parsedEntries.slice(0, 120).forEach((entry, idx) => {
        const id = `imp_${baseTs}_${idx}`;
        const opts = clampStringList(entry.options, 4, 240);
        const safeCorrect = opts.length > 0 ? Math.max(0, Math.min(entry.correctIndex ?? 0, opts.length - 1)) : 0;
        const item: CurriculumItemDoc = {
          id,
          track: mgrTrack,
          termId: mgrTerm,
          unitId: selectedUnit.id,
          lessonId: targetLid,
          itemKind: entry.kind,
          title: clampNonEmpty(entry.questionText, 'Question', 200),
          subtitle: mgrTrack === 'arabic' ? 'مادة مرفوعة من المعلم' : 'Uploaded Teacher Material',
          questionText: clampNonEmpty(entry.questionText, 'Question', 600),
          answerText: clampNonEmpty(entry.answerText, '-', 1000),
          explanation: clampNonEmpty(entry.explanation, '', 800),
          questionCategory: entry.kind === 'custom_question' ? entry.questionCategory || 'choose' : 'none',
          options: opts,
          correctIndex: safeCorrect,
          keywords: entry.answerText
            .split(/[\s,،]+/)
            .filter((w) => w.length >= 3)
            .slice(0, 6),
          difficulty: 'medium',
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        ops.push({ type: 'set', refPath: ['curriculum_items', id], data: item as unknown as Record<string, unknown> });
      });

      await commitBatchOperations(ops);
      await onRefreshCurriculum();
      setStatusMsg(`Imported ${Math.min(parsedEntries.length, 120)} Q&A / question items directly into the selected lesson.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'curriculum_items');
    } finally {
      setImportingParsed(false);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'uploaded_materials', id));
      await onRefreshUploadedMaterials();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `uploaded_materials/${id}`);
    }
  };

  const filteredMaterials = uploadedMaterials.filter(
    (m) => m.track === mgrTrack && m.termId === mgrTerm
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-blue-700" />
            Upload &amp; Build Lessons from Your Material ({mgrTrack === 'arabic' ? 'عربي' : 'لغات'} · {mgrTerm === 'term1' ? 'Term 1' : 'Term 2'})
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Upload your PDF, image, or text notes (.pdf, .png, .jpg, .txt, .md, .csv, .json) to automatically build lesson Q&amp;A cards and 75 exercises strictly from your file.
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-500 tabular-nums">
          {filteredMaterials.length} Uploaded in View
        </span>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <form onSubmit={handleBuildAndPublishFromMaterial} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: File Dropzone + Text/Link */}
        <div className="lg:col-span-7 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0] || null;
              handleFilePicked(file);
            }}
            className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
              dragActive ? 'border-blue-600 bg-blue-50/70' : 'border-slate-300 bg-slate-50/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.csv,.json"
              onChange={(e) => handleFilePicked(e.target.files?.[0] || null)}
              className="hidden"
            />
            <FileUp className="w-7 h-7 text-blue-700 mx-auto mb-2" />
            <div className="text-sm font-semibold text-slate-900">
              {fileName ? `Selected: ${fileName}` : 'Drag & drop PDF, image, or text material — or click to browse'}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Supports .pdf, .png, .jpg, .webp (up to 8 MB) and .txt, .md, .csv, .json (up to 250 KB)
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                Choose File from Device
              </button>
              {selectedBinary && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBinary(null);
                    setFileName('');
                  }}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Clear File
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Material Text / Study Notes (Paste lesson text or supplement your PDF)
            </label>
            <textarea
              rows={6}
              value={contentBody}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Paste lesson paragraphs, explanations, or Q: ... / A: ... lines here..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 font-mono focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              External Google Drive / Video URL (Optional https:// link)
            </label>
            <div className="relative">
              <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/..."
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Right: Metadata, Rename & Publish Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Lesson / Material Title (Rename as needed)
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Lesson 1 — Variables & Data Types"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Short Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Official Term 1 sheet from ENG Mahmoud Reda"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Material Type</label>
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value as UploadedMaterialType)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
              >
                <option value="study_notes">Study Notes · مذكرة</option>
                <option value="summary_sheet">Summary Sheet · ملخص</option>
                <option value="worksheet">Worksheet · شيت تدريبات</option>
                <option value="external_link">External Resource · رابط</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Target Unit</label>
              <select
                value={selectedUnit?.id || ''}
                onChange={(e) => {
                  const nextUnit = mergedMgrTerm.units.find((u) => u.id === e.target.value);
                  setUnitId(e.target.value);
                  setLessonId(nextUnit?.lessons[0]?.id || '');
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
              >
                {mergedMgrTerm.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Target Lesson</label>
            <select
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
            >
              {selectedUnit?.lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
              <option value="">Entire Unit Reference Sheet · الوحدة كاملة</option>
            </select>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={replaceLessonContent}
              onChange={(e) => setReplaceLessonContent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900 block">
                Replace default lesson content with this material
              </span>
              Builds the lesson&apos;s Q&amp;A cards and 75 exercises exclusively from your uploaded file.
            </span>
          </label>

          {parsedEntries.length > 0 && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <Sparkles className="w-4 h-4" />
                <span>{parsedEntries.length} Structured Q&amp;A / Question Pairs Detected</span>
              </div>
              <button
                type="button"
                disabled={importingParsed || buildingLesson}
                onClick={handleBulkImportParsed}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50"
              >
                {importingParsed
                  ? 'Importing Exact Pairs...'
                  : `Import ${parsedEntries.length} Exact Q&A Pairs Directly`}
              </button>
            </div>
          )}

          <div className="space-y-2">
            <button
              type="submit"
              disabled={buildingLesson || uploading}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50"
            >
              {buildingLesson ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Extracting Q&amp;As &amp; 75 Exercises...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Build Lesson &amp; Publish from Material
                </>
              )}
            </button>

            <button
              type="button"
              disabled={uploading || buildingLesson}
              onClick={handleSaveNotesOnly}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              <FileUp className="w-4 h-4" />
              {uploading ? 'Saving Sheet...' : 'Save Notes / Link Only (Without Extracting Exercises)'}
            </button>
          </div>
        </div>
      </form>

      {/* Published Materials List */}
      <div className="border-t border-slate-100 pt-5 space-y-3">
        <h4 className="text-sm font-bold text-slate-900">
          Uploaded Materials for {mgrTrack === 'arabic' ? 'عربي' : 'لغات'} · {mgrTerm === 'term1' ? 'Term 1' : 'Term 2'} ({filteredMaterials.length})
        </h4>
        {filteredMaterials.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            No uploaded materials for this track and term yet. Upload your PDF, image, or text above.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMaterials.map((mat) => (
              <div key={mat.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-blue-700 shrink-0" />
                    <span className="truncate">{mat.title}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {mat.materialType.replace('_', ' ')}
                    {mat.fileName ? ` · ${mat.fileName}` : ''}
                    {mat.unitId ? ` · ${mat.unitId}` : ''}
                    {mat.lessonId ? ` / ${mat.lessonId}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {mat.resourceUrl && sanitizeHttpUrl(mat.resourceUrl) && (
                    <a
                      href={sanitizeHttpUrl(mat.resourceUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-blue-700 hover:bg-slate-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Link
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteMaterial(mat.id)}
                    className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
