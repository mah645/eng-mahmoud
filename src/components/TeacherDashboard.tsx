import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BarChart3,
  BookMarked,
  Check,
  Copy,
  CreditCard,
  Eye,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { getMergedCurriculum } from '../data/curriculumRegistry';
import {
  ActivationCodeDoc,
  CurriculumItemDoc,
  QuestionCategory,
  StudentProfile,
  StudentProgressRecord,
  TermId,
  TrackType,
  UploadedMaterialDoc,
} from '../types';
import { TeacherCharts } from './TeacherCharts';
import { TeacherInstapayPanel } from './TeacherInstapayPanel';
import { TeacherMaterialUploader } from './TeacherMaterialUploader';

interface TeacherDashboardProps {
  curriculumOverrides: CurriculumItemDoc[];
  uploadedMaterials: UploadedMaterialDoc[];
  onRefreshCurriculum: () => Promise<void>;
  onRefreshUploadedMaterials: () => Promise<void>;
  onPreviewStudentMode: () => void;
}

type TeacherTab = 'analytics' | 'codes' | 'curriculum' | 'instapay';

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  curriculumOverrides,
  uploadedMaterials,
  onRefreshCurriculum,
  onRefreshUploadedMaterials,
  onPreviewStudentMode,
}) => {
  const [activeTab, setActiveTab] = useState<TeacherTab>('analytics');
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [codes, setCodes] = useState<ActivationCodeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [trackFilter, setTrackFilter] = useState<'all' | 'arabic' | 'languages'>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [selectedStudentProgress, setSelectedStudentProgress] = useState<StudentProgressRecord[]>([]);
  const [selectedStudentPhone, setSelectedStudentPhone] = useState<string>('');

  // Code Generator Form
  const [codeNote, setCodeNote] = useState('');
  const [codeMaxUses, setCodeMaxUses] = useState(1);
  const [codeTrackHint, setCodeTrackHint] = useState<'any' | TrackType>('any');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [generatingCode, setGeneratingCode] = useState(false);

  // Material & Curriculum Manager State (Requirement #24)
  const [mgrTrack, setMgrTrack] = useState<TrackType>('arabic');
  const [mgrTerm, setMgrTerm] = useState<TermId>('term1');
  const [renameTargetUnitId, setRenameTargetUnitId] = useState<string>('ar_t1_u1');
  const [renameTargetLessonId, setRenameTargetLessonId] = useState<string>('');
  const [renameTitle, setRenameTitle] = useState('');
  const [renameSubtitle, setRenameSubtitle] = useState('');
  const [savingMaterial, setSavingMaterial] = useState(false);
  const [materialMsg, setMaterialMsg] = useState<string | null>(null);

  // Add Custom Lesson / Question Form
  const [newItemKind, setNewItemKind] = useState<'custom_lesson' | 'custom_qa' | 'custom_question'>('custom_qa');
  const [targetLessonForAdd, setTargetLessonForAdd] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newAnswerText, setNewAnswerText] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newCategory, setNewCategory] = useState<QuestionCategory>('choose');
  const [newOpt0, setNewOpt0] = useState('');
  const [newOpt1, setNewOpt1] = useState('');
  const [newOpt2, setNewOpt2] = useState('');
  const [newOpt3, setNewOpt3] = useState('');
  const [newCorrectIdx, setNewCorrectIdx] = useState(0);

  const loadTeacherData = async () => {
    setLoading(true);
    try {
      let stuDocs: StudentProfile[] = [];
      try {
        const stuSnap = await getDocs(query(collection(db, 'students'), orderBy('updatedAt', 'desc'), limit(200)));
        stuDocs = stuSnap.docs.map((d) => d.data() as StudentProfile);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'students');
      }

      let codeDocs: ActivationCodeDoc[] = [];
      try {
        const codeSnap = await getDocs(query(collection(db, 'activation_codes'), orderBy('createdAt', 'desc'), limit(150)));
        codeDocs = codeSnap.docs.map((d) => d.data() as ActivationCodeDoc);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'activation_codes');
      }

      setStudents(stuDocs);
      setCodes(codeDocs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeacherData();
  }, []);

  const inspectStudent = async (student: StudentProfile) => {
    setSelectedStudent(student);
    setSelectedStudentPhone('');
    setSelectedStudentProgress([]);
    try {
      const piiSnap = await getDoc(doc(db, 'students', student.uid, 'private', 'pii'));
      if (piiSnap.exists()) {
        setSelectedStudentPhone(piiSnap.data().phone || '');
      }
      const progSnap = await getDocs(
        query(collection(db, 'students', student.uid, 'progress'), limit(100))
      );
      setSelectedStudentProgress(progSnap.docs.map((d) => d.data() as StudentProgressRecord));
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `students/${student.uid}`);
    }
  };

  const generateActivationCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    setGeneratingCode(true);
    try {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const seg = (len: number) =>
        Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const newCode = `MR-${seg(4)}-${seg(4)}`;

      const payload: ActivationCodeDoc = {
        code: newCode,
        note: codeNote.trim().slice(0, 100),
        trackHint: codeTrackHint,
        maxUses: Math.max(1, Math.min(500, Number(codeMaxUses) || 1)),
        usedCount: 0,
        active: true,
        redeemedBy: '',
        redeemedByName: '',
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'activation_codes', newCode), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `activation_codes/${newCode}`);
      }

      setCodeNote('');
      await loadTeacherData();
      setCopiedCode(newCode);
      navigator.clipboard?.writeText(newCode).catch(() => {});
    } finally {
      setGeneratingCode(false);
    }
  };

  const toggleCodeActive = async (codeDoc: ActivationCodeDoc) => {
    try {
      await updateDoc(doc(db, 'activation_codes', codeDoc.code), {
        active: !codeDoc.active,
        updatedAt: serverTimestamp(),
      });
      await loadTeacherData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `activation_codes/${codeDoc.code}`);
    }
  };

  const deleteActivationCode = async (code: string) => {
    try {
      await deleteDoc(doc(db, 'activation_codes', code));
      await loadTeacherData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `activation_codes/${code}`);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Curriculum Manager Merged View
  const mergedMgrTerm = getMergedCurriculum(mgrTrack, mgrTerm, curriculumOverrides);
  const currentMgrUnit =
    mergedMgrTerm.units.find((u) => u.id === renameTargetUnitId) || mergedMgrTerm.units[0];

  const handleSaveRename = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = auth.currentUser?.uid;
    if (!uid || !renameTitle.trim()) return;
    setSavingMaterial(true);
    setMaterialMsg(null);
    try {
      const unitId = currentMgrUnit?.id || 'term_meta';
      const docId = renameTargetLessonId
        ? `rename_${mgrTrack}_${mgrTerm}_${unitId}_${renameTargetLessonId}`.replace(/[^a-zA-Z0-9_-]/g, '_')
        : `rename_${mgrTrack}_${mgrTerm}_${unitId}`.replace(/[^a-zA-Z0-9_-]/g, '_');

      const item: CurriculumItemDoc = {
        id: docId,
        track: mgrTrack,
        termId: mgrTerm,
        unitId,
        lessonId: renameTargetLessonId || '',
        itemKind: 'rename_meta',
        title: renameTitle.trim().slice(0, 200),
        subtitle: renameSubtitle.trim().slice(0, 300),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'curriculum_items', docId), item);
      await onRefreshCurriculum();
      setRenameTitle('');
      setRenameSubtitle('');
      setMaterialMsg('Material renamed and published to students.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'curriculum_items');
    } finally {
      setSavingMaterial(false);
    }
  };

  const handleAddCurriculumItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = auth.currentUser?.uid;
    if (!uid || !currentMgrUnit) return;
    setSavingMaterial(true);
    setMaterialMsg(null);
    try {
      const id = `item_${Date.now()}`;
      const lessonId =
        newItemKind === 'custom_lesson'
          ? `lesson_${Date.now()}`
          : targetLessonForAdd || currentMgrUnit.lessons[0]?.id || '';

      const options = newCategory === 'choose' ? [newOpt0, newOpt1, newOpt2, newOpt3].filter(Boolean) : [];
      const payload: CurriculumItemDoc = {
        id,
        track: mgrTrack,
        termId: mgrTerm,
        unitId: currentMgrUnit.id,
        lessonId,
        itemKind: newItemKind,
        title: (newTitle || newQuestionText).trim().slice(0, 200) || 'New Material Item',
        subtitle: newItemKind === 'custom_lesson' ? newAnswerText.trim().slice(0, 300) : 'Teacher Material',
        questionText: newQuestionText.trim().slice(0, 600),
        answerText: newAnswerText.trim().slice(0, 1000),
        explanation: newExplanation.trim().slice(0, 800),
        questionCategory: newItemKind === 'custom_question' ? newCategory : 'none',
        options,
        correctIndex: newCorrectIdx,
        keywords: newAnswerText
          .split(/[\s,،]+/)
          .filter((w) => w.length >= 3)
          .slice(0, 6),
        difficulty: 'medium',
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'curriculum_items', id), payload);
      await onRefreshCurriculum();
      setNewTitle('');
      setNewQuestionText('');
      setNewAnswerText('');
      setNewExplanation('');
      setNewOpt0('');
      setNewOpt1('');
      setNewOpt2('');
      setNewOpt3('');
      setMaterialMsg('New curriculum content added and synced.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'curriculum_items');
    } finally {
      setSavingMaterial(false);
    }
  };

  const handleDeleteOverride = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'curriculum_items', id));
      await onRefreshCurriculum();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `curriculum_items/${id}`);
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      !searchTerm.trim() ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.activationCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTrack = trackFilter === 'all' || s.track === trackFilter;
    return matchesSearch && matchesTrack;
  });

  const avgOverall = students.length
    ? Math.round(students.reduce((acc, s) => acc + s.overallScore, 0) / students.length)
    : 0;
  const totalLessonsPassed = students.reduce((acc, s) => acc + s.completedLessonsCount, 0);
  const activeCodesCount = codes.filter((c) => c.active && c.usedCount < c.maxUses).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ENG Mahmoud Reda · Teacher Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Monitor student performance charts, generate activation codes, and rename/publish curriculum materials.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={loadTeacherData}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={onPreviewStudentMode}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 whitespace-nowrap shrink-0"
          >
            <Eye className="w-4 h-4" />
            Preview Student App
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit overflow-x-auto max-w-full">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'analytics' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Student Analytics &amp; Charts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('codes')}
          className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'codes' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Activation Code Generator
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('curriculum')}
          className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'curriculum' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookMarked className="w-4 h-4" />
          Upload &amp; Manage Material
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('instapay')}
          className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'instapay' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          InstaPay · 01201039497
        </button>
      </div>

      {/* TAB 1: ANALYTICS & VISUAL CHARTS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* 4-column KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="text-xs text-slate-500">Registered Students</div>
              <div className="text-3xl font-bold text-slate-900 tabular-nums mt-1">{students.length}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="text-xs text-slate-500">Average Mastery Score</div>
              <div className="text-3xl font-bold text-blue-700 tabular-nums mt-1">{avgOverall}%</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="text-xs text-slate-500">Total Lessons Passed</div>
              <div className="text-3xl font-bold text-emerald-700 tabular-nums mt-1">{totalLessonsPassed}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="text-xs text-slate-500">Available Activation Codes</div>
              <div className="text-3xl font-bold text-slate-900 tabular-nums mt-1">{activeCodesCount}</div>
            </div>
          </div>

          {/* Visual Charts */}
          <TeacherCharts students={students} />

          {/* Students Data Table + Detail Drawer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className={`${selectedStudent ? 'lg:col-span-8' : 'lg:col-span-12'} bg-white border border-slate-200 rounded-2xl overflow-hidden`}>
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-500" />
                  <h3 className="text-base font-bold text-slate-900">Students Roster &amp; Academic Levels</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search name or code..."
                      className="min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <select
                    value={trackFilter}
                    onChange={(e) => setTrackFilter(e.target.value as 'all' | 'arabic' | 'languages')}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white"
                  >
                    <option value="all">All Tracks</option>
                    <option value="arabic">Arabic (عربي)</option>
                    <option value="languages">Languages (لغات)</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500 bg-slate-50/70">
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Track</th>
                      <th className="py-3 px-4">Level</th>
                      <th className="py-3 px-4 text-right">Score</th>
                      <th className="py-3 px-4 text-right">Lessons</th>
                      <th className="py-3 px-4 text-right">Units</th>
                      <th className="py-3 px-4">Code</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-400">
                          {loading ? 'Loading student records...' : 'No registered students match your filter yet.'}
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((stu) => (
                        <tr
                          key={stu.uid}
                          onClick={() => inspectStudent(stu)}
                          className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                            selectedStudent?.uid === stu.uid ? 'bg-blue-50/60' : ''
                          }`}
                        >
                          <td className="py-3 px-4 font-semibold text-slate-900">{stu.name}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {stu.track === 'arabic' ? 'عربي (Arabic)' : stu.track === 'languages' ? 'لغات (Languages)' : 'Unset'}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-800">{stu.currentLevel}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900">
                            {stu.overallScore}%
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                            {stu.completedLessonsCount}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                            {stu.completedUnitsCount}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-500">{stu.activationCode}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedStudent && (
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{selectedStudent.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono">
                      {selectedStudentPhone || 'Loading phone...'} · {selectedStudent.activationCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(null)}
                    className="text-xs text-slate-500 hover:text-slate-900"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
                  <div className="text-xs font-semibold text-slate-700">Completed Assessments</div>
                  {selectedStudentProgress.length === 0 ? (
                    <div className="text-xs text-slate-400 py-4">No completed exercises or unit banks yet.</div>
                  ) : (
                    selectedStudentProgress.map((p) => (
                      <div key={p.itemId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-900">
                            {p.itemType === 'unit_bank' ? '100-Q Unit Bank' : 'Lesson Exercises'} · {p.itemId}
                          </span>
                          <span className={`font-mono font-bold tabular-nums ${p.passed ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {p.score}%
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {p.correctCount}/{p.totalQuestions} correct · {p.track} · {p.termId}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ACTIVATION CODE GENERATOR */}
      {activeTab === 'codes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={generateActivationCode}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Generate Student Activation Code</h3>
            <p className="text-xs text-slate-600">
              Create single-use or group codes for students to unlock registration.
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Student / Group Note</label>
              <input
                type="text"
                value={codeNote}
                onChange={(e) => setCodeNote(e.target.value)}
                placeholder="e.g., Omar Khaled or Cairo Group B"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Max Uses</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={codeMaxUses}
                  onChange={(e) => setCodeMaxUses(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Track Hint</label>
                <select
                  value={codeTrackHint}
                  onChange={(e) => setCodeTrackHint(e.target.value as 'any' | TrackType)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                >
                  <option value="any">Any Track</option>
                  <option value="arabic">Arabic (عربي)</option>
                  <option value="languages">Languages (لغات)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={generatingCode}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {generatingCode ? 'Generating...' : 'Generate New Code'}
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Generated Activation Codes ({codes.length})</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500 bg-slate-50/70">
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Note</th>
                    <th className="py-3 px-4">Usage</th>
                    <th className="py-3 px-4">Last Redeemed By</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {codes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        No activation codes generated yet. Create one on the left.
                      </td>
                    </tr>
                  ) : (
                    codes.map((c) => (
                      <tr key={c.code} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{c.code}</td>
                        <td className="py-3 px-4 text-slate-600">{c.note || '—'}</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-800">
                          {c.usedCount} / {c.maxUses}
                        </td>
                        <td className="py-3 px-4 text-slate-700">{c.redeemedByName || 'Unused'}</td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => toggleCodeActive(c)}
                            className={`text-xs font-semibold ${
                              c.active ? 'text-emerald-700' : 'text-red-600'
                            }`}
                          >
                            {c.active ? 'Active' : 'Revoked'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => copyCode(c.code)}
                              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                              title="Copy Code"
                            >
                              {copiedCode === c.code ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteActivationCode(c.code)}
                              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 hover:bg-red-50 text-red-600"
                              title="Delete Code"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MATERIAL & CURRICULUM MANAGER (Requirement #24) */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMgrTrack('arabic');
                    setRenameTargetUnitId('ar_t1_u1');
                    setRenameTargetLessonId('');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                    mgrTrack === 'arabic' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  عربي (Arabic Track)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMgrTrack('languages');
                    setRenameTargetUnitId('en_t1_u1');
                    setRenameTargetLessonId('');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                    mgrTrack === 'languages' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  لغات (Languages Track)
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMgrTerm('term1');
                    setRenameTargetUnitId(mgrTrack === 'arabic' ? 'ar_t1_u1' : 'en_t1_u1');
                    setRenameTargetLessonId('');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                    mgrTerm === 'term1' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Term 1 · الترم الأول
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMgrTerm('term2');
                    setRenameTargetUnitId(mgrTrack === 'arabic' ? 'ar_t2_u1' : 'en_t2_u1');
                    setRenameTargetLessonId('');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                    mgrTerm === 'term2' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Term 2 · الترم الثاني
                </button>
              </div>
            </div>

            {materialMsg && (
              <div className="text-xs font-semibold text-emerald-700">{materialMsg}</div>
            )}
          </div>

          <TeacherMaterialUploader
            key={`${mgrTrack}_${mgrTerm}`}
            mgrTrack={mgrTrack}
            mgrTerm={mgrTerm}
            mergedMgrTerm={mergedMgrTerm}
            currentMgrUnit={currentMgrUnit}
            curriculumOverrides={curriculumOverrides}
            uploadedMaterials={uploadedMaterials}
            onRefreshUploadedMaterials={onRefreshUploadedMaterials}
            onRefreshCurriculum={onRefreshCurriculum}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Rename Unit or Lesson */}
            <form onSubmit={handleSaveRename} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Rename Unit or Lesson Material</h3>
              <p className="text-xs text-slate-600">
                Rename any unit or lesson to match your exact uploaded syllabus for {mgrTrack} / {mgrTerm}.
              </p>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Select Unit</label>
                <select
                  value={currentMgrUnit?.id || ''}
                  onChange={(e) => {
                    setRenameTargetUnitId(e.target.value);
                    setRenameTargetLessonId('');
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

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Target Lesson (Optional — leave blank to rename Unit)</label>
                <select
                  value={renameTargetLessonId}
                  onChange={(e) => setRenameTargetLessonId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                >
                  <option value="">Rename the Unit itself</option>
                  {currentMgrUnit?.lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">New Material Title</label>
                <input
                  type="text"
                  required
                  value={renameTitle}
                  onChange={(e) => setRenameTitle(e.target.value)}
                  placeholder="Enter exact renamed title..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">New Subtitle / Description</label>
                <input
                  type="text"
                  value={renameSubtitle}
                  onChange={(e) => setRenameSubtitle(e.target.value)}
                  placeholder="Optional updated description..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={savingMaterial}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                Save &amp; Rename Material
              </button>
            </form>

            {/* Add Custom Lesson / Q&A / Question */}
            <form onSubmit={handleAddCurriculumItem} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Add New Lesson, Study Q&amp;A, or Question</h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Content Type</label>
                  <select
                    value={newItemKind}
                    onChange={(e) => setNewItemKind(e.target.value as 'custom_lesson' | 'custom_qa' | 'custom_question')}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                  >
                    <option value="custom_qa">Study Q&amp;A Card</option>
                    <option value="custom_question">Exercise Question</option>
                    <option value="custom_lesson">New Lesson</option>
                  </select>
                </div>

                {newItemKind !== 'custom_lesson' && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Target Lesson</label>
                    <select
                      value={targetLessonForAdd || currentMgrUnit?.lessons[0]?.id || ''}
                      onChange={(e) => setTargetLessonForAdd(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                    >
                      {currentMgrUnit?.lessons.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {newItemKind === 'custom_lesson' ? (
                <>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Lesson Title"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={newAnswerText}
                    onChange={(e) => setNewAnswerText(e.target.value)}
                    placeholder="Lesson Subtitle / Topics"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </>
              ) : (
                <>
                  {newItemKind === 'custom_question' && (
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as QuestionCategory)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    >
                      <option value="choose">Multiple Choice (Choose)</option>
                      <option value="essay">Essay</option>
                      <option value="situation">Compound Situation</option>
                      <option value="term">Scientific Term</option>
                    </select>
                  )}

                  <textarea
                    rows={2}
                    required
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    placeholder="Question text..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />

                  {newItemKind === 'custom_question' && newCategory === 'choose' && (
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" value={newOpt0} onChange={(e) => setNewOpt0(e.target.value)} placeholder="Option 1" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                      <input type="text" value={newOpt1} onChange={(e) => setNewOpt1(e.target.value)} placeholder="Option 2" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                      <input type="text" value={newOpt2} onChange={(e) => setNewOpt2(e.target.value)} placeholder="Option 3" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                      <input type="text" value={newOpt3} onChange={(e) => setNewOpt3(e.target.value)} placeholder="Option 4" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                      <select
                        value={newCorrectIdx}
                        onChange={(e) => setNewCorrectIdx(Number(e.target.value))}
                        className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                      >
                        <option value={0}>Correct: Option 1</option>
                        <option value={1}>Correct: Option 2</option>
                        <option value={2}>Correct: Option 3</option>
                        <option value={3}>Correct: Option 4</option>
                      </select>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    required
                    value={newAnswerText}
                    onChange={(e) => setNewAnswerText(e.target.value)}
                    placeholder="Answer / Model Answer..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />

                  <input
                    type="text"
                    value={newExplanation}
                    onChange={(e) => setNewExplanation(e.target.value)}
                    placeholder="Explanation / Key takeaway (shown on wrong answers)"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </>
              )}

              <button
                type="submit"
                disabled={savingMaterial}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
              >
                Publish to Curriculum
              </button>
            </form>
          </div>

          {/* List of Teacher Customizations */}
          {curriculumOverrides.length > 0 && (() => {
            const individualOverrides = curriculumOverrides.filter((ov) => !ov.id.startsWith('imp_'));
            const importedCount = curriculumOverrides.length - individualOverrides.length;
            return (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-sm font-bold text-slate-900">
                    Published Material Renames &amp; Custom Additions ({individualOverrides.length})
                  </h4>
                  {importedCount > 0 && (
                    <span className="text-xs font-semibold text-blue-700 tabular-nums">
                      +{importedCount} extracted Q&amp;As &amp; exercises active
                    </span>
                  )}
                </div>
                <div className="divide-y divide-slate-100">
                  {individualOverrides.map((ov) => (
                    <div key={ov.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">{ov.title}</span>
                        <span className="text-slate-500 ml-2">
                          ({ov.track} · {ov.termId} · {ov.questionText === 'REPLACE_BASE_CONTENT' ? 'replaces lesson content' : ov.itemKind})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteOverride(ov.id)}
                        className="text-red-600 hover:underline font-medium shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 4: INSTAPAY LINKED ACCOUNT (01201039497) & PAYMENTS */}
      {activeTab === 'instapay' && (
        <TeacherInstapayPanel onStudentActivated={loadTeacherData} />
      )}
    </div>
  );
};
