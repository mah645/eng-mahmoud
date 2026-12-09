# Security Specification & Payload-First TDD

## 1. Data Invariants
1. A `students/{studentId}` profile can only be created by the verified authenticated user (`request.auth.uid == studentId`) redeeming an active, non-exhausted `activation_codes/{codeId}` document (`usedCount < maxUses`) in the same write batch (`getAfter`), OR by an authorized teacher (`isAdmin()`) when approving an InstaPay payment request.
2. Student PII (`phone`, `email`) is strictly isolated in `/students/{studentId}/private/pii` and is readable/writable only by the owning student or an authorized teacher (`isAdmin()`).
3. A `students/{studentId}/progress/{progressId}` record can only be written if the parent `/students/{studentId}` document exists and belongs to `request.auth.uid`.
4. Students cannot list `/activation_codes`, `/students`, or other students' `/payment_requests`; only `isAdmin()` (teacher) can list all students, activation codes, and payment requests.
5. Students cannot modify `curriculum_items`, `uploaded_materials`, `app_settings`, or `admins`; only `isAdmin()` can create, update, or delete curriculum materials, uploaded files, and InstaPay payment configuration.
6. Any `resourceUrl` on `uploaded_materials` must strictly match `^https?://.*` (never `javascript:` or `data:`), and `contentBody` is strictly bounded (`<= 100000` chars).
7. A `payment_requests/{requestId}` document is owned by `request.auth.uid == requestId`, starts with `status == 'pending'`, cannot be self-approved by students, and becomes immutable to the student once `status == 'approved'` (terminal state lock).
8. Client-supplied timestamps are rejected: `createdAt == request.time` on create, `updatedAt == request.time` on create and update, and `createdAt` is immutable.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Student Profile Create**: `request.auth == null` writing to `/students/evil1`.
2. **Identity Spoofing on Student Create**: Authenticated `uid = "userA"` creating `/students/userB` or setting `uid: "userB"`.
3. **Self-Activation Bypass (No Valid Code)**: Student creating `/students/userA` with a fabricated `activationCode: "FAKE-CODE"` without updating `/activation_codes/FAKE-CODE`.
4. **Shadow Field Injection**: Student updating `/students/userA` with an extra ghost field `{ isAdmin: true }`.
5. **Unverified Email Spoofing**: Authenticated user with `email: "mahred99@gmail.com"` and `email_verified: false` attempting `isAdmin()` write to `/activation_codes/MR-1234`.
6. **Student Self-Approving InstaPay Request**: Non-admin student creating or updating `/payment_requests/userA` with `status: "approved"`.
7. **Student Reading Another Student's PII or Payment Request**: `userA` calling `get` on `/students/userB/private/pii` or `/payment_requests/userB`.
8. **Score Tampering / Negative Score Poisoning**: Student writing `score: 150` or `score: -10` to `/students/userA/progress/l1`.
9. **Resource Poisoning / XSS Scheme on Uploaded Material**: Writing `resourceUrl: "javascript:alert(1)"` or oversized `contentBody` to `/uploaded_materials/mat1`.
10. **Code Exhaustion Replay**: Student redeeming an `activation_codes` doc where `usedCount >= maxUses` or `active == false`.
11. **Timestamp Forgery**: Creating a payment request or student doc with `updatedAt` set to a past client date instead of `request.time`.
12. **Student Tampering with InstaPay Config or Uploaded Materials**: Non-admin student writing to `/app_settings/instapay` or `/uploaded_materials/mat1`.
