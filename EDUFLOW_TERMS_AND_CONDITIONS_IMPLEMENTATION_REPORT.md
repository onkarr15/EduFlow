# EduFlow — Terms & Conditions Implementation Report

**Date**: 2026-12-29  
**Route**: `/terms-and-conditions`  
**Version**: `1.0` (`Last updated: December 29, 2026`, `Effective Date: [Set confirmed effective date]`)  
**Status**: Implemented (Draft pending owner details & Indian legal review prior to public launch)

---

## 1. Files Created and Modified
### Created
- `src/config/legal.ts` — Centralized versioning config for both Privacy Policy (`1.0`) and Terms & Conditions (`1.0`).
- `src/app/(marketing)/terms-and-conditions/page.tsx` — Public App Router page accessible to logged-in and logged-out visitors.
- `src/components/marketing/terms-content.tsx` — Full 20-section Terms & Conditions document with sticky desktop Table of Contents, `IntersectionObserver` active-section highlighting, collapsible mobile TOC, Fraunces editorial serif headings, and Inter body text.
- `EDUFLOW_TERMS_AND_CONDITIONS_IMPLEMENTATION_REPORT.md` — This implementation report.

### Modified
- `src/components/marketing/footer.tsx` — Linked `Terms and Conditions` → `/terms-and-conditions`.
- `src/components/marketing/privacy-policy-content.tsx` — Added footer cross-link to `/terms-and-conditions`.
- `src/app/(auth)/signup/page.tsx` — Added a separate, unselected, required Terms & Conditions acceptance checkbox (`termsAccepted`) alongside the separate Privacy Policy acknowledgement checkbox (`privacyAccepted`).
- `src/actions/auth.ts` — Added server-side validation for `termsAccepted === "on"` on `signUpWithEmail` and recorded append-only `terms_accepted` & `privacy_policy_acknowledged` events in `audit_logs` referencing `LEGAL_CONFIG`.
- `src/app/(auth)/login/page.tsx` — Added footer cross-link to `/terms-and-conditions`.
- `src/app/(app)/settings/page.tsx` — Added **Read Terms & Conditions (v1.0)** button inside **Privacy & Legal**.

---

## 2. Terms & Conditions Sections Implemented (20 Total)
1. Introduction and Acceptance of Terms  
2. Definitions  
3. Eligibility and User Requirements  
4. Account Registration and Security  
5. Description of EduFlow Services (Smart Planner, Focus Mode, Analytics, Notes, Resource Library, Study Circle, Notifications — no AI Assistant, no invented payment plans)  
6. Acceptable Use Policy  
7. User Responsibilities and User-Generated Content (users retain ownership; limited hosting license)  
8. Study Circle and Community Guidelines  
9. Intellectual Property Rights  
10. Third-Party Services and External Links  
11. Availability and Maintenance  
12. Educational Disclaimer  
13. Data Protection and Privacy (links to `/privacy-policy`)  
14. Suspension and Termination  
15. Limitation of Liability  
16. Indemnification  
17. Changes to Services and Terms  
18. Governing Law and Dispute Resolution (India — legal review flagged)  
19. Grievance and Contact Information (explicit placeholders)  
20. General Legal Provisions (severability, entire agreement, no waiver, assignment, force majeure, electronic communications, survival, language)

---

## 3. Indian Legal References Considered (Flagged for Legal Review)
- Indian Contract Act, 1872 (Section 3, capacity to contract)
- Information Technology Act, 2000 & applicable rules
- Consumer Protection Act, 2019 (statutory remedies preserved)
- Digital Personal Data Protection Act, 2023 & Digital Personal Data Protection Rules, 2025 (noted phased commencement provisions — no premature compliance claims made)

---

## 4. Acceptance Workflow & Policy Versioning
- **Separate checkboxes**: Users must separately accept **Terms & Conditions (v1.0)** and acknowledge **Privacy Policy (v1.0)** — neither checkbox is preselected.
- **Server-side enforcement**: `signUpWithEmail` rejects registration if either `termsAccepted` or `privacyAccepted` is missing.
- **Append-only audit records**: Stored in existing `audit_logs` (`terms_accepted` and `privacy_policy_acknowledged`) with `userId`, `version`, `type`, and ISO `acceptedAt` timestamp — zero destructive database migrations and zero modification of historical acceptance records.
- **Centralized version config**: `src/config/legal.ts`.

---

## 5. Missing Owner Details & Clauses Requiring Legal Review
1. **Legal Entity / Owner Name** (Sections 1 & 19): `[Enter verified legal name]`
2. **Official Contact Email** (Section 19): `[Enter official email]`
3. **Business Address** (Section 19): `[Enter verified address, if applicable]`
4. **Grievance Contact** (Section 19): `[Enter designated contact, if applicable]`
5. **Effective Date** (Header & Section 19): `[Set confirmed effective date]`
6. **Minimum Age & Parental Consent Workflow** (Section 3)
7. **Competent Court Jurisdiction / City** (Section 18)
8. **Legal Review Required**: Sections 3, 15, 16, 18, and 20 should be reviewed by a qualified Indian legal professional before public publication.

---

## 6. Database Changes
- **None required** (reuses existing `audit_logs` table safely).
