export type UserRole = 'student' | 'teacher';
export type TrackType = 'arabic' | 'languages';
export type TermId = 'term1' | 'term2';
export type QuestionCategory = 'choose' | 'essay' | 'situation' | 'term';
export type StudentLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Master';

export interface StudyQA {
  id: string;
  partLabel: string;
  question: string;
  answer: string;
  keyTakeaway: string;
  codeSnippet?: string;
}

export interface ExerciseQuestion {
  id: string;
  category: QuestionCategory;
  difficulty: 'medium' | 'hard';
  prompt: string;
  scenario?: string;
  options?: string[];
  correctIndex?: number;
  acceptedTerms?: string[];
  keywords?: string[];
  modelAnswer: string;
  explanation: string;
}

export interface LessonData {
  id: string;
  unitId: string;
  termId: TermId;
  track: TrackType;
  order: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  studyQAs: StudyQA[];
  exercises: ExerciseQuestion[];
}

export interface UnitData {
  id: string;
  termId: TermId;
  track: TrackType;
  order: number;
  title: string;
  subtitle: string;
  lessons: LessonData[];
  unitBank: ExerciseQuestion[];
}

export interface TermCurriculum {
  termId: TermId;
  track: TrackType;
  title: string;
  subtitle: string;
  units: UnitData[];
}

export interface StudentProfile {
  uid: string;
  name: string;
  track: TrackType | 'unset';
  activated: boolean;
  activationCode: string;
  overallScore: number;
  completedLessonsCount: number;
  completedUnitsCount: number;
  currentLevel: StudentLevel;
  lastActiveLessonId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentProgressRecord {
  studentId: string;
  itemType: 'lesson_study' | 'lesson_exercise' | 'unit_bank';
  itemId: string;
  track: TrackType;
  termId: TermId;
  unitId: string;
  score: number;
  passed: boolean;
  totalQuestions: number;
  correctCount: number;
  chooseScore?: number;
  essayScore?: number;
  situationScore?: number;
  termScore?: number;
  updatedAt?: unknown;
}

export interface ActivationCodeDoc {
  code: string;
  note?: string;
  trackHint: 'any' | TrackType;
  maxUses: number;
  usedCount: number;
  active: boolean;
  redeemedBy: string;
  redeemedByName: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CurriculumItemDoc {
  id: string;
  track: TrackType;
  termId: TermId;
  unitId: string;
  lessonId?: string;
  itemKind: 'rename_meta' | 'custom_lesson' | 'custom_qa' | 'custom_question';
  title: string;
  subtitle?: string;
  questionText?: string;
  answerText?: string;
  explanation?: string;
  questionCategory?: QuestionCategory | 'none';
  options?: string[];
  correctIndex?: number;
  keywords?: string[];
  difficulty?: 'medium' | 'hard';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type UploadedMaterialType = 'study_notes' | 'worksheet' | 'summary_sheet' | 'external_link';

export interface UploadedMaterialDoc {
  id: string;
  title: string;
  description?: string;
  track: TrackType;
  termId: TermId;
  unitId: string;
  lessonId?: string;
  materialType: UploadedMaterialType;
  fileName?: string;
  contentBody?: string;
  resourceUrl?: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InstapayConfigDoc {
  id: 'instapay';
  instapayNumber: string;
  instapayHandle?: string;
  accountHolder: string;
  termFeeEgp: number;
  instructionsAr?: string;
  instructionsEn?: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export type PaymentPlan = 'term1' | 'term2' | 'full_year';
export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface PaymentRequestDoc {
  uid: string;
  studentName: string;
  studentPhone: string;
  studentEmail: string;
  track: TrackType;
  plan: PaymentPlan;
  amountEgp: number;
  senderInstaPay: string;
  referenceNumber: string;
  recipientNumber: string;
  status: PaymentStatus;
  assignedCode: string;
  reviewedBy: string;
  reviewerNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
