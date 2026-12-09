import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Layers,
  Lock,
  LogOut,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AssessmentResultPayload, AssessmentRunner } from './components/AssessmentRunner';
import { LessonStudyView } from './components/LessonStudyView';
import { RoleGateAndAuth } from './components/RoleGateAndAuth';
import { TeacherDashboard } from './components/TeacherDashboard';
import { UploadedMaterialsShelf } from './components/UploadedMaterialsShelf';
import { getMergedCurriculum } from './data/curriculumRegistry';
import { auth, db, handleFirestoreError, OperationType, TEACHER_ADMIN_EMAIL } from './firebase';
import {
  CurriculumItemDoc,
  LessonData,
  StudentLevel,
  StudentProfile,
  StudentProgressRecord,
  TermId,
  TrackType,
  UnitData,
  UploadedMaterialDoc,
  UserRole,
} from './types';

type StudentView = 'track_select' | 'term_select' | 'roadmap' | 'lesson_study' | 'lesson_exercise' | 'unit_bank';

function computeStudentLevel(score: number): StudentLevel {
  if (score >= 90) return 'Master';
  if (score >= 80) return 'Advanced';
  if (score >= 70) return 'Intermediate';
  return 'Beginner';
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isTeacherSession, setIsTeacherSession] = useState(false);
  const [teacherPreviewStudent, setTeacherPreviewStudent] = useState(false);

  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, StudentProgressRecord>>({});
  const [curriculumOverrides, setCurriculumOverrides] = useState<CurriculumItemDoc[]>([]);
  const [uploadedMaterials, setUploadedMaterials] = useState<UploadedMaterialDoc[]>([]);

  const [studentView, setStudentView] = useState<StudentView>('track_select');
  const [previewTrack, setPreviewTrack] = useState<TrackType | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<TermId>('term1');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bootstrappingUser, setBootstrappingUser] = useState(false);

  const loadCurriculumOverrides = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const snap = await getDocs(
        query(
          collection(db, 'curriculum_items'),
          where('track', 'in', ['arabic', 'languages']),
          limit(1000)
        )
      );
      setCurriculumOverrides(snap.docs.map((d) => d.data() as CurriculumItemDoc));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'curriculum_items');
    }
  }, []);

  const loadUploadedMaterials = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const snap = await getDocs(
        query(
          collection(db, 'uploaded_materials'),
          where('track', 'in', ['arabic', 'languages']),
          limit(200)
        )
      );
      setUploadedMaterials(snap.docs.map((d) => d.data() as UploadedMaterialDoc));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'uploaded_materials');
    }
  }, []);

  const loadStudentProgress = useCallback(async (uid: string) => {
    try {
      const snap = await getDocs(
        query(
          collection(db, 'students', uid, 'progress'),
          where('studentId', '==', uid),
          limit(100)
        )
      );
      const map: Record<string, StudentProgressRecord> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as StudentProgressRecord;
        map[`${data.itemType}_${data.itemId}`] = data;
      });
      setProgressMap(map);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `students/${uid}/progress`);
    }
  }, []);

  const checkStudentActivationStatus = useCallback(async (): Promise<boolean> => {
    const user = auth.currentUser;
    if (!user) return false;
    try {
      const stuSnap = await getDoc(doc(db, 'students', user.uid));
      if (stuSnap.exists()) {
        const stu = stuSnap.data() as StudentProfile;
        if (stu.activated) {
          setStudentProfile(stu);
          setSelectedRole('student');
          await Promise.all([
            loadStudentProgress(user.uid),
            loadCurriculumOverrides(),
            loadUploadedMaterials(),
          ]);
          if (stu.track === 'arabic' || stu.track === 'languages') {
            setStudentView('term_select');
          } else {
            setStudentView('track_select');
          }
          return true;
        }
      }
    } catch {
      return false;
    }
    return false;
  }, [loadCurriculumOverrides, loadStudentProgress, loadUploadedMaterials]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setIsTeacherSession(false);
        setTeacherPreviewStudent(false);
        setStudentProfile(null);
        setProgressMap({});
        setCurriculumOverrides([]);
        setUploadedMaterials([]);
        setAuthReady(true);
        return;
      }

      setBootstrappingUser(true);
      try {
        const email = user.email || '';
        let isTeacher = email.toLowerCase() === TEACHER_ADMIN_EMAIL.toLowerCase();
        if (!isTeacher) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', user.uid));
            isTeacher = adminSnap.exists();
          } catch {
            isTeacher = false;
          }
        }

        // Load student profile if one exists
        let existingStudent: StudentProfile | null = null;
        try {
          const stuSnap = await getDoc(doc(db, 'students', user.uid));
          if (stuSnap.exists()) {
            existingStudent = stuSnap.data() as StudentProfile;
          }
        } catch {
          existingStudent = null;
        }

        await Promise.all([loadCurriculumOverrides(), loadUploadedMaterials()]);

        if (existingStudent && existingStudent.activated) {
          setStudentProfile(existingStudent);
          setSelectedRole('student');
          setIsTeacherSession(isTeacher);
          await loadStudentProgress(user.uid);
          if (existingStudent.track === 'arabic' || existingStudent.track === 'languages') {
            setStudentView('term_select');
          } else {
            setStudentView('track_select');
          }
        } else if (isTeacher) {
          setSelectedRole('teacher');
          setIsTeacherSession(true);
        }
      } finally {
        setBootstrappingUser(false);
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [loadCurriculumOverrides, loadStudentProgress, loadUploadedMaterials]);

  const activeTrack: TrackType | null = useMemo(() => {
    if (teacherPreviewStudent) return previewTrack;
    if (studentProfile && (studentProfile.track === 'arabic' || studentProfile.track === 'languages')) {
      return studentProfile.track;
    }
    return previewTrack;
  }, [teacherPreviewStudent, previewTrack, studentProfile]);

  const isAr = activeTrack === 'arabic' && studentView !== 'track_select';

  const mergedTerm = useMemo(() => {
    if (!activeTrack) return null;
    return getMergedCurriculum(activeTrack, selectedTerm, curriculumOverrides);
  }, [activeTrack, selectedTerm, curriculumOverrides]);

  const activeUnit: UnitData | undefined = useMemo(() => {
    if (!mergedTerm) return undefined;
    return mergedTerm.units.find((u) => u.id === activeUnitId) || mergedTerm.units[0];
  }, [mergedTerm, activeUnitId]);

  const activeLesson: LessonData | undefined = useMemo(() => {
    if (!mergedTerm || !activeLessonId) return undefined;
    for (const unit of mergedTerm.units) {
      const found = unit.lessons.find((l) => l.id === activeLessonId);
      if (found) return found;
    }
    return undefined;
  }, [mergedTerm, activeLessonId]);

  const handleSelectTrack = async (track: TrackType) => {
    setPreviewTrack(track);
    if (studentProfile && !teacherPreviewStudent && firebaseUser) {
      try {
        await updateDoc(doc(db, 'students', firebaseUser.uid), {
          track,
          updatedAt: serverTimestamp(),
        });
        setStudentProfile((prev) => (prev ? { ...prev, track } : prev));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `students/${firebaseUser.uid}`);
      }
    }
    setStudentView('term_select');
  };

  const handleSelectTerm = (termId: TermId) => {
    setSelectedTerm(termId);
    setStudentView('roadmap');
  };

  const handleCompleteAssessment = async (result: AssessmentResultPayload) => {
    const progressKey = `${result.itemType}_${result.itemId}`;
    const prevRecord = progressMap[progressKey];
    const mergedScore = prevRecord ? Math.max(prevRecord.score, result.score) : result.score;
    const mergedPassed = prevRecord ? prevRecord.passed || result.passed : result.passed;

    const updatedRecord: StudentProgressRecord = {
      studentId: firebaseUser?.uid || 'preview',
      itemType: result.itemType,
      itemId: result.itemId,
      track: result.track,
      termId: result.termId,
      unitId: result.unitId,
      score: mergedScore,
      passed: mergedPassed,
      totalQuestions: result.totalQuestions,
      correctCount: prevRecord && prevRecord.score > result.score ? prevRecord.correctCount : result.correctCount,
      chooseScore: result.chooseScore,
      essayScore: result.essayScore,
      situationScore: result.situationScore,
      termScore: result.termScore,
      updatedAt: serverTimestamp(),
    };

    const nextProgressMap = {
      ...progressMap,
      [progressKey]: updatedRecord,
    };
    setProgressMap(nextProgressMap);

    if (studentProfile && !teacherPreviewStudent && firebaseUser) {
      const progRef = doc(db, 'students', firebaseUser.uid, 'progress', progressKey);
      try {
        if (prevRecord) {
          await updateDoc(progRef, {
            track: updatedRecord.track,
            termId: updatedRecord.termId,
            unitId: updatedRecord.unitId,
            score: updatedRecord.score,
            passed: updatedRecord.passed,
            totalQuestions: updatedRecord.totalQuestions,
            correctCount: updatedRecord.correctCount,
            chooseScore: updatedRecord.chooseScore,
            essayScore: updatedRecord.essayScore,
            situationScore: updatedRecord.situationScore,
            termScore: updatedRecord.termScore,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(progRef, updatedRecord);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `students/${firebaseUser.uid}/progress/${progressKey}`);
      }

      // Recompute student overall profile summary
      const allRecords = Object.values(nextProgressMap);
      const passedLessons = allRecords.filter((r) => r.itemType === 'lesson_exercise' && r.passed).length;
      const passedUnits = allRecords.filter((r) => r.itemType === 'unit_bank' && r.passed).length;
      const scoredRecords = allRecords.filter((r) => r.itemType === 'lesson_exercise' || r.itemType === 'unit_bank');
      const overallScore =
        scoredRecords.length > 0
          ? Math.round(scoredRecords.reduce((sum, r) => sum + r.score, 0) / scoredRecords.length)
          : 0;
      const currentLevel = computeStudentLevel(overallScore);

      try {
        await updateDoc(doc(db, 'students', firebaseUser.uid), {
          overallScore,
          completedLessonsCount: passedLessons,
          completedUnitsCount: passedUnits,
          currentLevel,
          lastActiveLessonId: result.itemId,
          updatedAt: serverTimestamp(),
        });
        setStudentProfile((prev) =>
          prev
            ? {
                ...prev,
                overallScore,
                completedLessonsCount: passedLessons,
                completedUnitsCount: passedUnits,
                currentLevel,
                lastActiveLessonId: result.itemId,
              }
            : prev
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `students/${firebaseUser.uid}`);
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSelectedRole(null);
    setIsTeacherSession(false);
    setTeacherPreviewStudent(false);
    setStudentProfile(null);
    setProgressMap({});
    setPreviewTrack(null);
    setStudentView('track_select');
  };

  // Sequential Unlock Logic (Requirement #13 & #17)
  const isUnitUnlocked = (unitIndex: number, units: UnitData[]): boolean => {
    if (unitIndex === 0) return true;
    const prevUnit = units[unitIndex - 1];
    const bankRecord = progressMap[`unit_bank_${prevUnit.id}`];
    return !!bankRecord?.passed;
  };

  const isLessonUnlocked = (unitIndex: number, lessonIndex: number, units: UnitData[]): boolean => {
    if (!isUnitUnlocked(unitIndex, units)) return false;
    if (lessonIndex === 0) return true;
    const prevLesson = units[unitIndex].lessons[lessonIndex - 1];
    const exRecord = progressMap[`lesson_exercise_${prevLesson.id}`];
    return !!exRecord?.passed;
  };

  const isUnitBankUnlocked = (unit: UnitData): boolean => {
    return unit.lessons.length > 0 && unit.lessons.every((l) => !!progressMap[`lesson_exercise_${l.id}`]?.passed);
  };

  const showTeacherDashboard = isTeacherSession && selectedRole === 'teacher' && !teacherPreviewStudent;
  const showStudentPortal =
    (studentProfile && studentProfile.activated && selectedRole === 'student') ||
    (isTeacherSession && teacherPreviewStudent);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation Bar (Single-Row, 3-Zone Contract) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-900">
            <img
              src="/src/assets/images/instructor_emblem_1796723219084.jpg"
              alt="ENG Mahmoud Reda"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 whitespace-nowrap truncate">
            ENG Mahmoud Reda
          </span>
        </div>

        {/* Center Navigation */}
        {showStudentPortal && (
          <nav className="hidden md:flex items-center gap-1 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setStudentView('track_select')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                studentView === 'track_select' ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900'
              }`}
            >
              {activeTrack === 'arabic' ? 'المسار (عربي / لغات)' : 'Track'}
            </button>
            {activeTrack && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() => setStudentView('term_select')}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    studentView === 'term_select' ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  {activeTrack === 'arabic' ? 'الترم الدراسي' : 'Term'}
                </button>
              </>
            )}
            {activeTrack && studentView !== 'track_select' && studentView !== 'term_select' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() => setStudentView('roadmap')}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    studentView === 'roadmap' ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  {activeTrack === 'arabic'
                    ? selectedTerm === 'term1'
                      ? 'الترم الأول'
                      : 'الترم الثاني'
                    : selectedTerm === 'term1'
                    ? 'Term 1'
                    : 'Term 2'}
                </button>
              </>
            )}
          </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {showStudentPortal && (
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Mute audio feedback' : 'Unmute audio feedback'}
              className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          )}

          {teacherPreviewStudent && isTeacherSession && (
            <button
              type="button"
              onClick={() => setTeacherPreviewStudent(false)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Back to Teacher Dashboard
            </button>
          )}

          {isTeacherSession && studentProfile && !teacherPreviewStudent && selectedRole === 'student' && (
            <button
              type="button"
              onClick={() => setSelectedRole('teacher')}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Teacher View
            </button>
          )}

          {firebaseUser && (
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {bootstrappingUser ? (
          <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
            Loading your academy workspace...
          </div>
        ) : showTeacherDashboard ? (
          <TeacherDashboard
            curriculumOverrides={curriculumOverrides}
            uploadedMaterials={uploadedMaterials}
            onRefreshCurriculum={loadCurriculumOverrides}
            onRefreshUploadedMaterials={loadUploadedMaterials}
            onPreviewStudentMode={() => {
              setTeacherPreviewStudent(true);
              setStudentView(previewTrack ? 'term_select' : 'track_select');
            }}
          />
        ) : !showStudentPortal ? (
          <RoleGateAndAuth
            selectedRole={selectedRole}
            onSelectRole={setSelectedRole}
            firebaseUser={firebaseUser}
            authReady={authReady}
            onCheckActivationStatus={checkStudentActivationStatus}
            onStudentRegistered={(profile) => {
              setStudentProfile(profile);
              setSelectedRole('student');
              setStudentView('track_select');
              loadCurriculumOverrides();
              loadUploadedMaterials();
            }}
            onTeacherAuthenticated={() => {
              setIsTeacherSession(true);
              setSelectedRole('teacher');
              loadCurriculumOverrides();
              loadUploadedMaterials();
            }}
          />
        ) : (
          <>
            {/* SCREEN 2: TRACK SELECTION (عربي vs لغات) */}
            {studentView === 'track_select' && (
              <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <div className="text-xs font-semibold text-blue-700">
                    {studentProfile ? `Welcome, ${studentProfile.name}` : 'Student Preview Mode'} · ENG Mahmoud Reda
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    اختر الشعبة الدراسية · Choose Your Study Track
                  </h1>
                  <p className="text-sm text-slate-600">
                    Select <strong>عربي</strong> for full Arabic lessons, Q&amp;A, and exams, or <strong>لغات</strong> for full English Programming &amp; AI materials.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Arabic Track Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectTrack('arabic')}
                    dir="rtl"
                    className="group text-right bg-white border border-slate-200 hover:border-blue-600 rounded-3xl overflow-hidden transition-colors flex flex-col"
                  >
                    <div className="h-44 w-full bg-slate-900 relative overflow-hidden">
                      <img
                        src="/src/assets/images/track_programming_logic_1796723219697.jpg"
                        alt="منهج البرمجة والذكاء الاصطناعي باللغة العربية"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <div className="absolute bottom-3 right-4 text-white font-bold text-xl">
                        عربي
                      </div>
                    </div>
                    <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                          المسار العربي (البرمجة والذكاء الاصطناعي)
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          محتوى عربي كامل مقسم إلى ترمين، دروس سؤال وجواب ممتعة، 75 سؤالاً لكل درس، وبنك 100 سؤال لكل وحدة.
                        </p>
                      </div>
                      <div className="pt-4 flex items-center justify-between text-xs font-bold text-blue-700">
                        <span>الدخول إلى المنهج العربي</span>
                        <ArrowLeft className="w-4 h-4" />
                      </div>
                    </div>
                  </button>

                  {/* Languages Track Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectTrack('languages')}
                    dir="ltr"
                    className="group text-left bg-white border border-slate-200 hover:border-blue-600 rounded-3xl overflow-hidden transition-colors flex flex-col"
                  >
                    <div className="h-44 w-full bg-slate-900 relative overflow-hidden">
                      <img
                        src="/src/assets/images/track_ai_neural_1796723219601.jpg"
                        alt="Languages Track Programming and Artificial Intelligence"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 text-white font-bold text-xl">
                        لغات · Languages
                      </div>
                    </div>
                    <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                          Languages Track (Programming &amp; AI)
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          Complete English curriculum across Term 1 &amp; Term 2 with interactive Q&amp;A lessons, 75-question drills, and 100-question unit banks.
                        </p>
                      </div>
                      <div className="pt-4 flex items-center justify-between text-xs font-bold text-blue-700">
                        <span>Enter Languages Curriculum</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* SCREEN 3: TERM SELECTION (الترم الأول vs الترم الثاني) */}
            {studentView === 'term_select' && activeTrack && (
              <div
                dir={activeTrack === 'arabic' ? 'rtl' : 'ltr'}
                className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setStudentView('track_select')}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[44px]"
                  >
                    {activeTrack === 'arabic' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                    {activeTrack === 'arabic' ? 'تغيير المسار (عربي / لغات)' : 'Switch Track'}
                  </button>

                  {studentProfile && (
                    <div className="text-xs text-slate-600 tabular-nums">
                      {activeTrack === 'arabic' ? 'المستوى:' : 'Level:'}{' '}
                      <strong className="text-slate-900">{studentProfile.currentLevel}</strong>
                      <span className="mx-2" aria-hidden="true">·</span>
                      {activeTrack === 'arabic' ? 'المعدل:' : 'Score:'}{' '}
                      <strong className="text-blue-700">{studentProfile.overallScore}%</strong>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    {activeTrack === 'arabic' ? 'اختر الفصل الدراسي' : 'Select Academic Term'}
                  </h1>
                  <p className="text-sm text-slate-600">
                    {activeTrack === 'arabic'
                      ? 'منهج البرمجة والذكاء الاصطناعي — م. محمود رضا (شعبة عربي)'
                      : 'Programming & Artificial Intelligence — ENG Mahmoud Reda (Languages Track)'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(['term1', 'term2'] as TermId[]).map((tid) => {
                    const tData = getMergedCurriculum(activeTrack, tid, curriculumOverrides);
                    const totalLessons = tData.units.reduce((acc, u) => acc + u.lessons.length, 0);
                    const passedLessons = tData.units.reduce(
                      (acc, u) =>
                        acc + u.lessons.filter((l) => !!progressMap[`lesson_exercise_${l.id}`]?.passed).length,
                      0
                    );
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => handleSelectTerm(tid)}
                        className={`group bg-white border border-slate-200 hover:border-blue-600 rounded-3xl p-6 sm:p-7 transition-colors flex flex-col justify-between gap-5 ${
                          activeTrack === 'arabic' ? 'text-right' : 'text-left'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                            <Layers className="w-6 h-6" />
                          </div>
                          <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {tData.title}
                          </h2>
                          <p className="text-sm text-slate-600 leading-relaxed">{tData.subtitle}</p>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-600 tabular-nums">
                            {activeTrack === 'arabic'
                              ? `${tData.units.length} وحدات · ${passedLessons}/${totalLessons} دروس مكتملة`
                              : `${tData.units.length} Units · ${passedLessons}/${totalLessons} Lessons Passed`}
                          </span>
                          <span className="text-blue-700">
                            {tid === 'term1'
                              ? activeTrack === 'arabic'
                                ? 'الترم الأول'
                                : 'Term 1'
                              : activeTrack === 'arabic'
                              ? 'الترم الثاني'
                              : 'Term 2'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SCREEN 4: UNITS & LESSONS ROADMAP */}
            {studentView === 'roadmap' && activeTrack && mergedTerm && (
              <div
                dir={isAr ? 'rtl' : 'ltr'}
                className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-20 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStudentView('term_select')}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[44px]"
                  >
                    {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                    {isAr ? 'العودة لاختيار الترم' : 'Back to Term Selection'}
                  </button>

                  {studentProfile && (
                    <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
                      <span>{studentProfile.currentLevel}</span>
                      <span aria-hidden="true">·</span>
                      <strong className="text-slate-900">{studentProfile.overallScore}%</strong>
                    </div>
                  )}
                </div>

                {/* Term Banner */}
                <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-blue-300">
                      {isAr ? 'م. محمود رضا · البرمجة والذكاء الاصطناعي' : 'ENG Mahmoud Reda · Programming & AI'}
                    </div>
                    <h1 className="text-xl sm:text-2xl font-bold">{mergedTerm.title}</h1>
                    <p className="text-xs sm:text-sm text-slate-300">{mergedTerm.subtitle}</p>
                  </div>
                  <div className="bg-white/10 rounded-2xl px-4 py-3 text-xs space-y-1 shrink-0">
                    <div className="text-slate-300">{isAr ? 'قاعدة التقدم' : 'Mastery Rule'}</div>
                    <div className="font-bold text-white">
                      {isAr ? 'تجاوز 70% في كل درس + بنك 100 سؤال' : '>70% per Lesson + 100-Q Unit Bank'}
                    </div>
                  </div>
                </div>

                {/* Units List */}
                <div className="space-y-6">
                  {mergedTerm.units.map((unit, uIdx) => {
                    const unitUnlocked = isUnitUnlocked(uIdx, mergedTerm.units);
                    const bankUnlocked = isUnitBankUnlocked(unit);
                    const bankProgress = progressMap[`unit_bank_${unit.id}`];

                    return (
                      <section
                        key={unit.id}
                        className={`bg-white border rounded-3xl p-5 sm:p-7 space-y-5 ${
                          unitUnlocked ? 'border-slate-200' : 'border-slate-200 opacity-75'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                              <GraduationCap className="w-4 h-4" />
                              <span>{isAr ? `الوحدة ${unit.order}` : `Unit ${unit.order}`}</span>
                              {!unitUnlocked && (
                                <span className="inline-flex items-center gap-1 text-amber-700">
                                  <Lock className="w-3.5 h-3.5" />
                                  {isAr ? 'مغلقة حتى إنهاء بنك الوحدة السابقة' : 'Finish previous Unit Bank to unlock'}
                                </span>
                              )}
                            </div>
                            <h2 className="text-lg sm:text-xl font-bold text-slate-900">{unit.title}</h2>
                            <p className="text-xs sm:text-sm text-slate-600">{unit.subtitle}</p>
                          </div>

                          {bankProgress?.passed && (
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 tabular-nums shrink-0">
                              <Award className="w-4 h-4" />
                              {isAr ? `بنك الوحدة مكتمل (${bankProgress.score}%)` : `Unit Bank Done (${bankProgress.score}%)`}
                            </div>
                          )}
                        </div>

                        {/* Lessons inside Unit */}
                        <div className="grid grid-cols-1 gap-4">
                          {unit.lessons.map((lesson, lIdx) => {
                            const unlocked = isLessonUnlocked(uIdx, lIdx, mergedTerm.units);
                            const exProg = progressMap[`lesson_exercise_${lesson.id}`];
                            const passed = !!exProg?.passed;

                            return (
                              <div
                                key={lesson.id}
                                className={`rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                                  passed
                                    ? 'bg-emerald-50/40 border-emerald-200'
                                    : unlocked
                                    ? 'bg-slate-50/60 border-slate-200'
                                    : 'bg-slate-50 border-slate-200 opacity-70'
                                }`}
                              >
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-bold text-slate-900">
                                      {isAr ? `الدرس ${lesson.order}` : `Lesson ${lesson.order}`}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                                      <Clock className="w-3.5 h-3.5" />
                                      {lesson.estimatedMinutes} {isAr ? 'دقيقة' : 'min'}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-slate-500 tabular-nums">
                                      {lesson.studyQAs.length} {isAr ? 'سؤال وجواب' : 'Q&As'}
                                    </span>
                                    {exProg && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span
                                          className={`font-bold tabular-nums ${
                                            passed ? 'text-emerald-700' : 'text-amber-700'
                                          }`}
                                        >
                                          {isAr ? `أعلى درجة: ${exProg.score}%` : `Best: ${exProg.score}%`}
                                        </span>
                                      </>
                                    )}
                                  </div>

                                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                                    {passed ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    ) : !unlocked ? (
                                      <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                    ) : null}
                                    <span>{lesson.title}</span>
                                  </h3>
                                  <p className="text-xs sm:text-sm text-slate-600">{lesson.subtitle}</p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={!unlocked}
                                    onClick={() => {
                                      setActiveUnitId(unit.id);
                                      setActiveLessonId(lesson.id);
                                      setStudentView('lesson_study');
                                    }}
                                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed"
                                  >
                                    <BookOpen className="w-4 h-4 text-blue-700" />
                                    {isAr ? 'مذاكرة (سؤال وجواب)' : 'Study Q&A'}
                                  </button>

                                  <button
                                    type="button"
                                    disabled={!unlocked}
                                    onClick={() => {
                                      setActiveUnitId(unit.id);
                                      setActiveLessonId(lesson.id);
                                      setStudentView('lesson_exercise');
                                    }}
                                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-45 disabled:cursor-not-allowed"
                                  >
                                    <PlayCircle className="w-4 h-4" />
                                    {isAr
                                      ? `التدريبات (${lesson.exercises.length} سؤال)`
                                      : `Exercises (${lesson.exercises.length} Qs)`}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* 100-Question Unit Bank Gate */}
                        <div
                          className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            bankUnlocked
                              ? 'bg-blue-50/70 border-blue-200'
                              : 'bg-slate-50 border-slate-200 opacity-75'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-bold text-blue-800">
                              <Sparkles className="w-4 h-4" />
                              <span>
                                {isAr
                                  ? `بنك أسئلة الوحدة (${unit.unitBank.length} سؤال شامل)`
                                  : `Comprehensive Unit Question Bank (${unit.unitBank.length} Questions)`}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700">
                              {bankUnlocked
                                ? isAr
                                  ? 'مفتوح الآن! يشمل اختيار من متعدد، مقالي، مصطلح علمي، ومواقف مركبة على الوحدة كاملة.'
                                  : 'Unlocked! Mixed Choose, Essay, Scientific Terms & Compound Situations covering the entire unit.'
                                : isAr
                                ? 'يُفتح تلقائياً بعد اجتياز جميع دروس الوحدة بنسبة تتجاوز 70%.'
                                : 'Unlocks automatically after passing all unit lessons above 70%.'}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!bankUnlocked}
                            onClick={() => {
                              setActiveUnitId(unit.id);
                              setStudentView('unit_bank');
                            }}
                            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                          >
                            {bankProgress?.passed
                              ? isAr
                                ? `مراجعة بنك الوحدة (${bankProgress.score}%)`
                                : `Review Unit Bank (${bankProgress.score}%)`
                              : isAr
                              ? 'ابدأ بنك الـ 100 سؤال'
                              : 'Start 100-Q Unit Bank'}
                          </button>
                        </div>

                        {unitUnlocked && (
                          <UploadedMaterialsShelf
                            track={activeTrack}
                            materials={uploadedMaterials.filter(
                              (m) => m.track === activeTrack && m.termId === selectedTerm && m.unitId === unit.id
                            )}
                          />
                        )}
                      </section>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SCREEN 5: LESSON Q&A STUDY VIEW */}
            {studentView === 'lesson_study' && activeTrack && activeLesson && (
              <LessonStudyView
                lesson={activeLesson}
                track={activeTrack}
                isAlreadyStudied={!!progressMap[`lesson_exercise_${activeLesson.id}`]?.passed}
                uploadedMaterials={uploadedMaterials.filter(
                  (m) =>
                    m.track === activeTrack &&
                    m.termId === selectedTerm &&
                    m.unitId === activeLesson.unitId &&
                    (!m.lessonId || m.lessonId === activeLesson.id)
                )}
                onBack={() => setStudentView('roadmap')}
                onFinishStudyAndStartExercises={() => setStudentView('lesson_exercise')}
              />
            )}

            {/* SCREEN 6: LESSON 75-QUESTION EXERCISES */}
            {studentView === 'lesson_exercise' && activeTrack && activeLesson && (
              <AssessmentRunner
                key={`ex_${activeLesson.id}`}
                mode="lesson_exercise"
                itemId={activeLesson.id}
                unitId={activeLesson.unitId}
                termId={selectedTerm}
                track={activeTrack}
                title={activeLesson.title}
                questions={activeLesson.exercises}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onBack={() => setStudentView('roadmap')}
                onComplete={handleCompleteAssessment}
                onProceedNext={() => setStudentView('roadmap')}
              />
            )}

            {/* SCREEN 7: UNIT 100-QUESTION BANK */}
            {studentView === 'unit_bank' && activeTrack && activeUnit && (
              <AssessmentRunner
                key={`bank_${activeUnit.id}`}
                mode="unit_bank"
                itemId={activeUnit.id}
                unitId={activeUnit.id}
                termId={selectedTerm}
                track={activeTrack}
                title={
                  isAr
                    ? `بنك أسئلة الوحدة (${activeUnit.unitBank.length} سؤال) — ${activeUnit.title}`
                    : `Unit Question Bank (${activeUnit.unitBank.length} Qs) — ${activeUnit.title}`
                }
                questions={activeUnit.unitBank}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onBack={() => setStudentView('roadmap')}
                onComplete={handleCompleteAssessment}
                onProceedNext={() => setStudentView('roadmap')}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
