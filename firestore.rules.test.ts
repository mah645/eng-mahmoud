/**
 * Firestore Security Rules Test Specification (Dirty Dozen)
 * Verifies Identity, Integrity, and State invariants for ENG Mahmoud Reda Academy.
 */
export const DIRTY_DOZEN_PAYLOADS = [
  {
    name: '1. Unauthenticated student profile create',
    path: '/students/evil_user',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Identity spoofing on student create',
    path: '/students/victim_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Self-activation without valid code batch',
    path: '/students/student_a',
    auth: { uid: 'student_a', email_verified: true },
    payload: { activationCode: 'FAKE-9999', activated: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Shadow field injection on student update',
    path: '/students/student_a',
    auth: { uid: 'student_a', email_verified: true },
    payload: { isAdmin: true, track: 'arabic' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Unverified admin email spoofing',
    path: '/activation_codes/MR-SPOOF1',
    auth: { uid: 'spoofer', email: 'mahred99@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Student self-approving InstaPay payment request',
    path: '/payment_requests/student_a',
    auth: { uid: 'student_a', email_verified: true },
    payload: { status: 'approved', assignedCode: 'MR-FREE' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Student reading another student PII or InstaPay receipt',
    path: '/payment_requests/student_b',
    operation: 'get',
    auth: { uid: 'student_a', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Score tampering (>100 or negative) on progress',
    path: '/students/student_a/progress/l1',
    auth: { uid: 'student_a', email_verified: true },
    payload: { score: 150 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Unsafe javascript: URL in uploaded_materials',
    path: '/uploaded_materials/mat_1',
    auth: { uid: 'teacher_uid', email: 'mahred99@gmail.com', email_verified: true },
    payload: { resourceUrl: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Exhausted code replay',
    path: '/activation_codes/MR-USEDUP',
    auth: { uid: 'student_c', email_verified: true },
    existing: { active: true, usedCount: 1, maxUses: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Client timestamp forgery on payment_requests create',
    path: '/payment_requests/student_a',
    auth: { uid: 'student_a', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Student tampering with InstaPay number or uploaded_materials',
    path: '/app_settings/instapay',
    auth: { uid: 'student_a', email_verified: true },
    payload: { instapayNumber: '01000000000' },
    expected: 'PERMISSION_DENIED',
  },
];
