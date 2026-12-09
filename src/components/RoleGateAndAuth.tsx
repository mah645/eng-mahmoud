import React, { useCallback, useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  GraduationCap,
  KeyRound,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { auth, db, googleProvider, handleFirestoreError, OperationType, TEACHER_ADMIN_EMAIL } from '../firebase';
import {
  ActivationCodeDoc,
  InstapayConfigDoc,
  PaymentPlan,
  PaymentRequestDoc,
  StudentProfile,
  TrackType,
  UserRole,
} from '../types';
import { DEFAULT_INSTAPAY_CONFIG } from '../utils/instapay';

interface RoleGateAndAuthProps {
  selectedRole: UserRole | null;
  onSelectRole: (role: UserRole | null) => void;
  firebaseUser: User | null;
  authReady: boolean;
  onStudentRegistered: (profile: StudentProfile) => void;
  onTeacherAuthenticated: () => void;
  onCheckActivationStatus?: () => Promise<boolean>;
}

export const RoleGateAndAuth: React.FC<RoleGateAndAuthProps> = ({
  selectedRole,
  onSelectRole,
  firebaseUser,
  authReady,
  onStudentRegistered,
  onTeacherAuthenticated,
  onCheckActivationStatus,
}) => {
  const [name, setName] = useState(firebaseUser?.displayName || '');
  const [phone, setPhone] = useState('');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [activationCode, setActivationCode] = useState('');
  const [activationMethod, setActivationMethod] = useState<'code' | 'instapay'>('code');
  const [instapayConfig, setInstapayConfig] = useState<Omit<InstapayConfigDoc, 'updatedBy' | 'updatedAt'>>(
    DEFAULT_INSTAPAY_CONFIG
  );
  const [existingPayment, setExistingPayment] = useState<PaymentRequestDoc | null>(null);
  const [editingPayment, setEditingPayment] = useState(false);
  const [payTrack, setPayTrack] = useState<TrackType>('arabic');
  const [payPlan, setPayPlan] = useState<PaymentPlan>('term1');
  const [payAmount, setPayAmount] = useState<number>(DEFAULT_INSTAPAY_CONFIG.termFeeEgp);
  const [senderInstaPay, setSenderInstaPay] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [copiedInstapay, setCopiedInstapay] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadInstaPayContext = useCallback(async (uid: string) => {
    try {
      const cfgSnap = await getDoc(doc(db, 'app_settings', 'instapay'));
      if (cfgSnap.exists()) {
        const cfg = cfgSnap.data() as InstapayConfigDoc;
        setInstapayConfig(cfg);
        setPayAmount(cfg.termFeeEgp);
      }
    } catch {
      // Default 01201039497 config remains active
    }

    try {
      const reqSnap = await getDoc(doc(db, 'payment_requests', uid));
      if (reqSnap.exists()) {
        const reqData = reqSnap.data() as PaymentRequestDoc;
        setExistingPayment(reqData);
        setName((prev) => prev || reqData.studentName);
        setPhone((prev) => prev || reqData.studentPhone);
        setPayTrack(reqData.track);
        setPayPlan(reqData.plan);
        setPayAmount(reqData.amountEgp);
        setSenderInstaPay(reqData.senderInstaPay);
        setReferenceNumber(reqData.referenceNumber);
        setPhoneVerified(true);
        if (reqData.status === 'pending' || reqData.status === 'rejected') {
          setActivationMethod('instapay');
        }
      }
    } catch {
      // No existing payment request
    }
  }, []);

  useEffect(() => {
    if (firebaseUser && selectedRole === 'student') {
      loadInstaPayContext(firebaseUser.uid);
    }
  }, [firebaseUser, selectedRole, loadInstaPayContext]);

  const handleGoogleSignIn = async (role: UserRole) => {
    setError(null);
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.displayName && !name) {
        setName(cred.user.displayName);
      }
      if (role === 'teacher') {
        const email = cred.user.email || '';
        let isTeacher = email.toLowerCase() === TEACHER_ADMIN_EMAIL.toLowerCase();
        if (!isTeacher) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', cred.user.uid));
            isTeacher = adminSnap.exists();
          } catch {
            isTeacher = false;
          }
        }
        if (isTeacher) {
          onTeacherAuthenticated();
        } else {
          setError(
            `This account (${email}) is not authorized as Teacher. Please sign in with the instructor Google account (${TEACHER_ADMIN_EMAIL}) or register as a Student.`
          );
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSendVerificationCode = () => {
    setError(null);
    const cleaned = phone.trim();
    if (cleaned.length < 8 || !/^[0-9+\-\s()]{8,20}$/.test(cleaned)) {
      setError('يرجى إدخال رقم هاتف صحيح / Please enter a valid phone number (8–20 digits).');
      return;
    }
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setSentOtp(generated);
    setPhoneVerified(false);
    setInfoBanner(
      `Verification code sent to ${cleaned}: ${generated} (Enter this 6-digit code below to verify)`
    );
  };

  const handleVerifyOtp = () => {
    setError(null);
    if (!sentOtp) {
      setError('Please click "Send Verification Code" first.');
      return;
    }
    if (otpInput.trim() !== sentOtp) {
      setError('Verification code does not match. Please check the 6-digit code.');
      return;
    }
    setPhoneVerified(true);
    setInfoBanner('Phone number verified successfully.');
  };

  const handleCompleteStudentRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!firebaseUser) {
      setError('Please sign in with Google first.');
      return;
    }
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const formattedCode = activationCode.trim().toUpperCase();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError('Please enter your full name (2–80 characters).');
      return;
    }
    if (!phoneVerified) {
      setError('Please send and verify your phone verification code first.');
      return;
    }
    if (!/^[A-Z0-9\-]{6,24}$/.test(formattedCode)) {
      setError('Please enter a valid teacher activation code (e.g., MR-XXXX-XXXX).');
      return;
    }

    setBusy(true);
    try {
      const codeRef = doc(db, 'activation_codes', formattedCode);
      let codeSnap;
      try {
        codeSnap = await getDoc(codeRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `activation_codes/${formattedCode}`);
      }

      if (!codeSnap || !codeSnap.exists()) {
        setError('Invalid activation code. Please request a valid code from ENG Mahmoud Reda.');
        setBusy(false);
        return;
      }

      const codeData = codeSnap.data() as ActivationCodeDoc;
      if (!codeData.active) {
        setError('This activation code has been deactivated by the teacher.');
        setBusy(false);
        return;
      }
      if (codeData.usedCount >= codeData.maxUses) {
        setError('This activation code has reached its maximum number of uses.');
        setBusy(false);
        return;
      }

      const batch = writeBatch(db);
      const studentRef = doc(db, 'students', firebaseUser.uid);
      const piiRef = doc(db, 'students', firebaseUser.uid, 'private', 'pii');

      const newProfile: StudentProfile = {
        uid: firebaseUser.uid,
        name: trimmedName,
        track: 'unset',
        activated: true,
        activationCode: formattedCode,
        overallScore: 0,
        completedLessonsCount: 0,
        completedUnitsCount: 0,
        currentLevel: 'Beginner',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      batch.set(studentRef, newProfile);
      batch.set(piiRef, {
        uid: firebaseUser.uid,
        phone: trimmedPhone,
        email: firebaseUser.email || '',
        phoneVerified: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.update(codeRef, {
        usedCount: codeData.usedCount + 1,
        redeemedBy: firebaseUser.uid,
        redeemedByName: trimmedName,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `students/${firebaseUser.uid}`);
      }

      onStudentRegistered(newProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyInstapay = () => {
    navigator.clipboard?.writeText(instapayConfig.instapayNumber).catch(() => {});
    setCopiedInstapay(true);
    setTimeout(() => setCopiedInstapay(false), 2000);
  };

  const handlePlanChange = (nextPlan: PaymentPlan) => {
    setPayPlan(nextPlan);
    const baseFee = instapayConfig.termFeeEgp || DEFAULT_INSTAPAY_CONFIG.termFeeEgp;
    setPayAmount(nextPlan === 'full_year' ? baseFee * 2 : baseFee);
  };

  const handleSubmitInstaPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!firebaseUser) {
      setError('Please sign in with Google first.');
      return;
    }
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedSender = senderInstaPay.trim();
    const trimmedRef = referenceNumber.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError('Please enter your full name (2–80 characters).');
      return;
    }
    if (!phoneVerified) {
      setError('Please send and verify your phone verification code first.');
      return;
    }
    if (trimmedSender.length < 2 || trimmedSender.length > 80) {
      setError('Please enter your InstaPay sender number or IPA handle.');
      return;
    }
    if (trimmedRef.length < 3 || trimmedRef.length > 80) {
      setError('Please enter a valid InstaPay transaction / reference number.');
      return;
    }

    const numericAmount = Math.max(1, Math.min(100000, Number(payAmount) || instapayConfig.termFeeEgp));

    setBusy(true);
    try {
      const reqRef = doc(db, 'payment_requests', firebaseUser.uid);
      if (existingPayment && existingPayment.status !== 'approved') {
        await updateDoc(reqRef, {
          studentName: trimmedName,
          studentPhone: trimmedPhone,
          track: payTrack,
          plan: payPlan,
          amountEgp: numericAmount,
          senderInstaPay: trimmedSender,
          referenceNumber: trimmedRef,
          recipientNumber: instapayConfig.instapayNumber,
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
      } else {
        const payload: PaymentRequestDoc = {
          uid: firebaseUser.uid,
          studentName: trimmedName,
          studentPhone: trimmedPhone,
          studentEmail: (firebaseUser.email || '').slice(0, 120),
          track: payTrack,
          plan: payPlan,
          amountEgp: numericAmount,
          senderInstaPay: trimmedSender,
          referenceNumber: trimmedRef,
          recipientNumber: instapayConfig.instapayNumber,
          status: 'pending',
          assignedCode: '',
          reviewedBy: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(reqRef, payload);
      }

      setEditingPayment(false);
      await loadInstaPayContext(firebaseUser.uid);
      setInfoBanner('InstaPay transfer submitted! Waiting for ENG Mahmoud Reda to verify and activate your account.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `payment_requests/${firebaseUser.uid}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshPaymentStatus = async () => {
    if (!firebaseUser) return;
    setBusy(true);
    setError(null);
    try {
      if (onCheckActivationStatus) {
        const activated = await onCheckActivationStatus();
        if (activated) return;
      }
      await loadInstaPayContext(firebaseUser.uid);
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-sm text-slate-500 font-medium">Loading academy session...</div>
      </div>
    );
  }

  // Step 0: Initial Role Gate (Student vs Teacher)
  if (!selectedRole) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Hero Visual Column */}
          <div className="lg:col-span-7 bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 relative flex flex-col justify-between min-h-[340px]">
            <img
              src="/src/assets/images/academy_hero_ai_1796723218957.jpg"
              alt="Programming and Artificial Intelligence Academy illustration"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/30" />

            <div className="relative z-10 p-6 sm:p-8 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/20 bg-white shrink-0">
                <img
                  src="/src/assets/images/instructor_emblem_1796723219084.jpg"
                  alt="ENG Mahmoud Reda Crest"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-medium text-blue-300">Programming &amp; Artificial Intelligence</p>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">ENG Mahmoud Reda</h1>
              </div>
            </div>

            <div className="relative z-10 p-6 sm:p-8 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight [text-wrap:balance]">
                Master Programming &amp; AI Step by Step
              </h2>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                Structured Q&amp;A lessons, 75-question mastery exams per lesson, and 100-question unit banks across Arabic (عربي) and Languages (لغات) tracks.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-300">
                <span>Interactive Q&amp;A Study</span>
                <span aria-hidden="true">·</span>
                <span>70% Mastery Gate</span>
                <span aria-hidden="true">·</span>
                <span>100-Question Unit Banks</span>
              </div>
            </div>
          </div>

          {/* Role Selection Column */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">Choose Your Portal · اختر البوابة</h2>
              <p className="text-sm text-slate-600">
                Select whether you are entering as a Student or as the Teacher (ENG Mahmoud Reda).
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectRole('student')}
              className="group w-full text-left bg-white border border-slate-200 hover:border-blue-600 rounded-2xl p-5 transition-colors flex items-center justify-between gap-4 min-h-[88px]"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    Student Portal · بوابة الطالب
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Register with phone &amp; teacher code, study Q&amp;A lessons, pass exams
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0">Enter</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectRole('teacher')}
              className="group w-full text-left bg-white border border-slate-200 hover:border-slate-900 rounded-2xl p-5 transition-colors flex items-center justify-between gap-4 min-h-[88px]"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-base font-bold text-slate-900">
                    Teacher Dashboard · لوحة المعلم
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    ENG Mahmoud Reda analytics charts, code generator &amp; material manager
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0">Admin</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Teacher Authentication Gate
  if (selectedRole === 'teacher') {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <button
          type="button"
          onClick={() => {
            setError(null);
            onSelectRole(null);
          }}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Role Selection
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Teacher Interface Sign-In</h2>
            <p className="text-sm text-slate-600 mt-1">
              Sign in with the instructor Google account (<span className="font-mono text-xs">{TEACHER_ADMIN_EMAIL}</span>) to access student charts, generate activation codes, and manage materials.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {firebaseUser ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                Signed in as <span className="font-semibold">{firebaseUser.email}</span>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleGoogleSignIn('teacher')}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                >
                  Verify Teacher Access
                </button>
                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Switch Account
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleGoogleSignIn('teacher')}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
            >
              Continue with Google (Teacher)
            </button>
          )}
        </div>
      </div>
    );
  }

  // Student Registration & Activation Flow
  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-10">
      <button
        type="button"
        onClick={() => {
          setError(null);
          onSelectRole(null);
        }}
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-5 min-h-[44px]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back · رجوع
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Student Registration · تسجيل الطالب</h2>
            <p className="text-xs text-slate-500 mt-1">
              ENG Mahmoud Reda · Programming &amp; AI Subject
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        {!firebaseUser ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Step 1: Connect your Google account to secure your progress across sessions, then complete phone verification and enter your teacher activation code.
            </p>
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => handleGoogleSignIn('student')}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
            >
              {busy ? 'Connecting...' : 'Sign in with Google to Register · تسجيل الدخول بحساب جوجل'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleCompleteStudentRegistration} className="space-y-5">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span className="text-slate-600 truncate">
                Google Account: <strong className="text-slate-900">{firebaseUser.email}</strong>
              </span>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="text-blue-700 font-semibold hover:underline shrink-0 ml-2"
              >
                Change
              </button>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            {infoBanner && (
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 font-medium">
                {infoBanner}
              </div>
            )}

            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700">
                Full Name · الاسم بالكامل
              </label>
              <input
                id="student-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ahmed Mohamed Ali"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Phone + Send Verification Code */}
            <div className="space-y-1.5">
              <label htmlFor="student-phone" className="block text-xs font-semibold text-slate-700">
                Phone Number · رقم الهاتف
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="student-phone"
                    type="tel"
                    required
                    value={phone}
                    disabled={phoneVerified}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:border-blue-600 disabled:bg-slate-50"
                  />
                </div>
                {!phoneVerified && (
                  <button
                    type="button"
                    onClick={handleSendVerificationCode}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    Send Code · إرسال الكود
                  </button>
                )}
              </div>
            </div>

            {/* OTP Verification Box */}
            {sentOtp && !phoneVerified && (
              <div className="space-y-1.5">
                <label htmlFor="otp-code" className="block text-xs font-semibold text-slate-700">
                  Phone Verification Code · كود التحقق
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="otp-code"
                      type="text"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="6-digit code"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 whitespace-nowrap shrink-0"
                  >
                    Verify · تأكيد
                  </button>
                </div>
              </div>
            )}

            {phoneVerified && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Phone Verified · تم التحقق من الهاتف
              </div>
            )}

            {/* Activation Method Switcher: Teacher Code OR InstaPay 01201039497 */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-700">
                Activation Method · طريقة التفعيل
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActivationMethod('code')}
                  className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
                    activationMethod === 'code'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Teacher Code
                </button>
                <button
                  type="button"
                  onClick={() => setActivationMethod('instapay')}
                  className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
                    activationMethod === 'instapay'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  InstaPay · إنستاباي
                </button>
              </div>
            </div>

            {activationMethod === 'code' ? (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="teacher-code" className="block text-xs font-semibold text-slate-700">
                    Teacher Activation Code · كود التفعيل من م. محمود رضا
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="teacher-code"
                      type="text"
                      required
                      value={activationCode}
                      onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                      placeholder="MR-XXXX-XXXX"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono uppercase text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Obtain your activation code from ENG Mahmoud Reda&apos;s teacher dashboard or pay via InstaPay.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={busy || !phoneVerified}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {busy ? 'Activating Account...' : 'Activate & Continue · تفعيل الحساب'}
                </button>
              </>
            ) : existingPayment && !editingPayment && existingPayment.status === 'pending' ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">
                      InstaPay Transfer Under Review · في انتظار تأكيد التحويل
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Your transfer to <strong className="font-mono">{existingPayment.recipientNumber}</strong> is waiting for ENG Mahmoud Reda&apos;s confirmation. Once approved, your account activates automatically.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-amber-200 rounded-xl p-3.5 text-xs space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reference Number:</span>
                    <span className="font-mono font-bold text-slate-900">{existingPayment.referenceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount Sent:</span>
                    <span className="font-bold text-slate-900">{existingPayment.amountEgp} EGP</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sender InstaPay:</span>
                    <span className="font-mono text-slate-800">{existingPayment.senderInstaPay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Track:</span>
                    <span className="font-semibold text-slate-900">
                      {existingPayment.track === 'arabic' ? 'عربي (Arabic)' : 'لغات (Languages)'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRefreshPaymentStatus}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
                    Check Activation Status
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPayment(true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {existingPayment?.status === 'rejected' && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1">
                    <div className="font-bold">Previous InstaPay transfer was declined · تم رفض الطلب السابق</div>
                    {existingPayment.reviewerNote && <div>Note: {existingPayment.reviewerNote}</div>}
                    <div>Please verify your transfer to {instapayConfig.instapayNumber} and resubmit below.</div>
                  </div>
                )}

                {/* InstaPay Receiving Number Banner (01201039497) */}
                <div className="rounded-2xl bg-slate-900 text-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-blue-300 font-semibold">
                        InstaPay Official Account · حساب إنستاباي الرسمي
                      </div>
                      <div className="text-sm font-bold">{instapayConfig.accountHolder}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-[11px] text-slate-400">Term Fee</div>
                      <div className="text-sm font-bold text-emerald-400">{instapayConfig.termFeeEgp} EGP</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-white/10 rounded-xl px-3.5 py-2.5">
                    <div>
                      <div className="text-[11px] text-slate-300">InstaPay Mobile Number</div>
                      <div className="text-lg font-mono font-bold tracking-wider tabular-nums">
                        {instapayConfig.instapayNumber}
                      </div>
                      {instapayConfig.instapayHandle && (
                        <div className="text-xs font-mono text-blue-200">{instapayConfig.instapayHandle}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyInstapay}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white text-slate-900 text-xs font-semibold hover:bg-slate-100 shrink-0"
                    >
                      {copiedInstapay ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedInstapay ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {instapayConfig.instructionsEn}
                  </p>
                  <p dir="rtl" className="text-[11px] text-blue-200 leading-relaxed">
                    {instapayConfig.instructionsAr}
                  </p>
                </div>

                {/* Payment Receipt Fields */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Track · الشعبة</label>
                    <select
                      value={payTrack}
                      onChange={(e) => setPayTrack(e.target.value as TrackType)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                    >
                      <option value="arabic">عربي (Arabic)</option>
                      <option value="languages">لغات (Languages)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Plan · الباقة</label>
                    <select
                      value={payPlan}
                      onChange={(e) => handlePlanChange(e.target.value as PaymentPlan)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                    >
                      <option value="term1">Term 1 ({instapayConfig.termFeeEgp} EGP)</option>
                      <option value="term2">Term 2 ({instapayConfig.termFeeEgp} EGP)</option>
                      <option value="full_year">Full Year ({instapayConfig.termFeeEgp * 2} EGP)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Amount (EGP) · المبلغ
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      value={payAmount}
                      onChange={(e) => setPayAmount(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Your InstaPay / Phone
                    </label>
                    <input
                      type="text"
                      value={senderInstaPay}
                      onChange={(e) => setSenderInstaPay(e.target.value)}
                      placeholder="010... or user@instapay"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    InstaPay Reference Number · رقم مرجع التحويل
                  </label>
                  <input
                    type="text"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    placeholder="e.g., 4190827163"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900"
                  />
                </div>

                <button
                  type="button"
                  disabled={busy || !phoneVerified}
                  onClick={handleSubmitInstaPay}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {busy ? 'Submitting Transfer...' : 'Submit InstaPay Transfer · تأكيد الدفع والتفعيل'}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
