import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Save,
  XCircle,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  ActivationCodeDoc,
  InstapayConfigDoc,
  PaymentRequestDoc,
  StudentProfile,
} from '../types';
import { DEFAULT_INSTAPAY_CONFIG } from '../utils/instapay';

interface TeacherInstapayPanelProps {
  onStudentActivated: () => Promise<void>;
}

export const TeacherInstapayPanel: React.FC<TeacherInstapayPanelProps> = ({
  onStudentActivated,
}) => {
  const [instapayNumber, setInstapayNumber] = useState(DEFAULT_INSTAPAY_CONFIG.instapayNumber);
  const [instapayHandle, setInstapayHandle] = useState('');
  const [accountHolder, setAccountHolder] = useState(DEFAULT_INSTAPAY_CONFIG.accountHolder);
  const [termFeeEgp, setTermFeeEgp] = useState<number>(DEFAULT_INSTAPAY_CONFIG.termFeeEgp);
  const [instructionsAr, setInstructionsAr] = useState(DEFAULT_INSTAPAY_CONFIG.instructionsAr || '');
  const [instructionsEn, setInstructionsEn] = useState(DEFAULT_INSTAPAY_CONFIG.instructionsEn || '');
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState<string | null>(null);
  const [copiedNum, setCopiedNum] = useState(false);

  const [requests, setRequests] = useState<PaymentRequestDoc[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [loadingReqs, setLoadingReqs] = useState(true);
  const [processingUid, setProcessingUid] = useState<string | null>(null);
  const [rejectingUid, setRejectingUid] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const loadInstapayData = async () => {
    setLoadingReqs(true);
    try {
      const cfgSnap = await getDoc(doc(db, 'app_settings', 'instapay'));
      if (cfgSnap.exists()) {
        const cfg = cfgSnap.data() as InstapayConfigDoc;
        setInstapayNumber(cfg.instapayNumber);
        setInstapayHandle(cfg.instapayHandle || '');
        setAccountHolder(cfg.accountHolder);
        setTermFeeEgp(cfg.termFeeEgp);
        setInstructionsAr(cfg.instructionsAr || DEFAULT_INSTAPAY_CONFIG.instructionsAr || '');
        setInstructionsEn(cfg.instructionsEn || DEFAULT_INSTAPAY_CONFIG.instructionsEn || '');
      } else if (auth.currentUser?.uid) {
        // Initialize app_settings/instapay with ENG Mahmoud Reda's linked number 01201039497
        const initDoc: InstapayConfigDoc = {
          ...DEFAULT_INSTAPAY_CONFIG,
          updatedBy: auth.currentUser.uid,
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'app_settings', 'instapay'), initDoc);
      }

      const reqSnap = await getDocs(
        query(collection(db, 'payment_requests'), orderBy('updatedAt', 'desc'), limit(150))
      );
      setRequests(reqSnap.docs.map((d) => d.data() as PaymentRequestDoc));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'payment_requests');
    } finally {
      setLoadingReqs(false);
    }
  };

  useEffect(() => {
    loadInstapayData();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const cleanNum = instapayNumber.trim();
    if (!/^[0-9+\-\s]{6,20}$/.test(cleanNum)) return;

    setSavingConfig(true);
    setConfigMsg(null);
    try {
      const payload: InstapayConfigDoc = {
        id: 'instapay',
        instapayNumber: cleanNum,
        instapayHandle: instapayHandle.trim().slice(0, 80),
        accountHolder: accountHolder.trim().slice(0, 80) || DEFAULT_INSTAPAY_CONFIG.accountHolder,
        termFeeEgp: Math.max(0, Math.min(100000, Number(termFeeEgp) || 0)),
        instructionsAr: instructionsAr.trim().slice(0, 500),
        instructionsEn: instructionsEn.trim().slice(0, 500),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'app_settings', 'instapay'), payload);
      setConfigMsg('InstaPay settings saved and synced to student registration.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'app_settings/instapay');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleApproveRequest = async (req: PaymentRequestDoc) => {
    const teacherUid = auth.currentUser?.uid;
    if (!teacherUid) return;
    setProcessingUid(req.uid);
    try {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const seg = (len: number) =>
        Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const assignedCode = `IP-${seg(4)}-${seg(4)}`;

      const existingStudentSnap = await getDoc(doc(db, 'students', req.uid));
      const batch = writeBatch(db);

      batch.update(doc(db, 'payment_requests', req.uid), {
        status: 'approved',
        assignedCode,
        reviewedBy: teacherUid,
        reviewerNote: 'Verified on InstaPay',
        updatedAt: serverTimestamp(),
      });

      const codeDoc: ActivationCodeDoc = {
        code: assignedCode,
        note: `InstaPay ${req.amountEgp} EGP · ${req.studentName}`.slice(0, 100),
        trackHint: req.track,
        maxUses: 1,
        usedCount: 1,
        active: true,
        redeemedBy: req.uid,
        redeemedByName: req.studentName.slice(0, 80),
        createdBy: teacherUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      batch.set(doc(db, 'activation_codes', assignedCode), codeDoc);

      if (!existingStudentSnap.exists()) {
        const studentDoc: StudentProfile = {
          uid: req.uid,
          name: req.studentName.slice(0, 80),
          track: req.track,
          activated: true,
          activationCode: assignedCode,
          overallScore: 0,
          completedLessonsCount: 0,
          completedUnitsCount: 0,
          currentLevel: 'Beginner',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        batch.set(doc(db, 'students', req.uid), studentDoc);
        batch.set(doc(db, 'students', req.uid, 'private', 'pii'), {
          uid: req.uid,
          phone: req.studentPhone.slice(0, 20),
          email: req.studentEmail.slice(0, 120),
          phoneVerified: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await loadInstapayData();
      await onStudentActivated();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `payment_requests/${req.uid}`);
    } finally {
      setProcessingUid(null);
    }
  };

  const handleConfirmReject = async (req: PaymentRequestDoc) => {
    const teacherUid = auth.currentUser?.uid;
    if (!teacherUid) return;
    setProcessingUid(req.uid);
    try {
      await updateDoc(doc(db, 'payment_requests', req.uid), {
        status: 'rejected',
        reviewedBy: teacherUid,
        reviewerNote: rejectNote.trim().slice(0, 300) || 'Transfer reference not found on 01201039497',
        updatedAt: serverTimestamp(),
      });
      setRejectingUid(null);
      setRejectNote('');
      await loadInstapayData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `payment_requests/${req.uid}`);
    } finally {
      setProcessingUid(null);
    }
  };

  const filteredRequests = requests.filter((r) => statusFilter === 'all' || r.status === statusFilter);
  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const approvedCount = requests.filter((r) => r.status === 'approved').length;
  const totalConfirmedEgp = requests
    .filter((r) => r.status === 'approved')
    .reduce((sum, r) => sum + r.amountEgp, 0);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Pending InstaPay Confirmations</div>
          <div className="text-3xl font-bold text-amber-700 tabular-nums mt-1">{pendingCount}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Approved Students via InstaPay</div>
          <div className="text-3xl font-bold text-emerald-700 tabular-nums mt-1">{approvedCount}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Confirmed Total (EGP)</div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums mt-1">{totalConfirmedEgp} EGP</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Linked InstaPay Settings Card */}
        <form
          onSubmit={handleSaveConfig}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-700" />
              Linked InstaPay Account
            </h3>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(instapayNumber).catch(() => {});
                setCopiedNum(true);
                setTimeout(() => setCopiedNum(false), 2000);
              }}
              className="text-xs font-semibold text-blue-700 inline-flex items-center gap-1"
            >
              {copiedNum ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedNum ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="rounded-xl bg-slate-900 text-white p-4 space-y-1">
            <div className="text-[11px] text-blue-300">Active Receiving Mobile</div>
            <div className="text-xl font-mono font-bold tracking-wider tabular-nums">{instapayNumber}</div>
            <div className="text-xs text-slate-300">{accountHolder}</div>
          </div>

          {configMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
              {configMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">InstaPay Mobile Number</label>
            <input
              type="text"
              required
              value={instapayNumber}
              onChange={(e) => setInstapayNumber(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">IPA Handle (Optional)</label>
              <input
                type="text"
                value={instapayHandle}
                onChange={(e) => setInstapayHandle(e.target.value)}
                placeholder="name@instapay"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Term Fee (EGP)</label>
              <input
                type="number"
                min={0}
                max={100000}
                value={termFeeEgp}
                onChange={(e) => setTermFeeEgp(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Account Holder Name</label>
            <input
              type="text"
              required
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
          >
            <Save className="w-4 h-4" />
            {savingConfig ? 'Saving...' : 'Save InstaPay Settings'}
          </button>
        </form>

        {/* Right: Incoming Student InstaPay Transfers */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900">
              Student InstaPay Transfers ({filteredRequests.length})
            </h3>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                    statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {loadingReqs ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading InstaPay transfers...</div>
            ) : filteredRequests.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No InstaPay payment requests match this filter yet.
              </div>
            ) : (
              filteredRequests.map((req) => (
                <div key={req.uid} className="p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {req.studentName}
                        <span className="text-xs font-normal text-slate-500 ml-2 font-mono">
                          {req.studentPhone}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5 tabular-nums">
                        {req.track === 'arabic' ? 'عربي (Arabic)' : 'لغات (Languages)'}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {req.plan}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <strong className="text-slate-900">{req.amountEgp} EGP</strong>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        Ref: <span className="font-mono font-semibold text-slate-900">{req.referenceNumber}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        From: <span className="font-mono">{req.senderInstaPay}</span>
                      </div>
                    </div>

                    <div className="text-xs font-bold shrink-0">
                      {req.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          Approved ({req.assignedCode})
                        </span>
                      ) : req.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1 text-red-600">
                          <XCircle className="w-4 h-4" />
                          Declined
                        </span>
                      ) : (
                        <span className="text-amber-700">Pending Verification</span>
                      )}
                    </div>
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={processingUid === req.uid}
                        onClick={() => handleApproveRequest(req)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {processingUid === req.uid ? 'Activating...' : 'Approve & Activate Student'}
                      </button>

                      {rejectingUid === req.uid ? (
                        <div className="flex flex-wrap items-center gap-2 flex-1">
                          <input
                            type="text"
                            value={rejectNote}
                            onChange={(e) => setRejectNote(e.target.value)}
                            placeholder="Optional decline reason..."
                            className="flex-1 min-w-[180px] min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                          />
                          <button
                            type="button"
                            disabled={processingUid === req.uid}
                            onClick={() => handleConfirmReject(req)}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                          >
                            Confirm Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingUid(null)}
                            className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingUid(req.uid);
                            setRejectNote('');
                          }}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4" />
                          Decline
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
