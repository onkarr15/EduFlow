# EduFlow — Privacy Policy Implementation Report

**Date**: 2026-12-29  
**Route**: `/privacy-policy`  
**Policy Version**: `1.0` (`Last updated: December 29, 2026`)  
**Status**: Implemented (Draft pending administrator placeholders prior to public launch)

---

## 1. Files Created or Modified
### Created
- `src/app/(marketing)/privacy-policy/page.tsx` — Public App Router page accessible to both logged-in and logged-out visitors.
- `src/components/marketing/privacy-policy-content.tsx` — Full 14-section structured Privacy Policy document with sticky desktop Table of Contents, collapsible mobile TOC, Fraunces editorial serif headings, Inter body typography, and semantic theme tokens.
- `EDUFLOW_PRIVACY_POLICY_IMPLEMENTATION_REPORT.md` — This implementation summary.

### Modified
- `src/components/marketing/footer.tsx` — Linked `Privacy Policy` → `/privacy-policy` and updated legal notice copy.
- `src/app/(auth)/signup/page.tsx` — Added unselected required Privacy Policy acknowledgement checkbox linking to `/privacy-policy` (Version 1.0).
- `src/actions/auth.ts` — Added server-side validation for `privacyAccepted === "on"` on `signUpWithEmail` and recorded acceptance (`policyVersion: "1.0"`, `acceptedAt`, `type: "account_creation_acknowledgement"`) in `audit_logs`.
- `src/app/(auth)/login/page.tsx` — Added footer link to `/privacy-policy`.
- `src/app/(app)/settings/page.tsx` — Added **Privacy & Legal** card linking to `/privacy-policy` and `/profile`.

---

## 2. Privacy Policy Sections Implemented
1. Introduction  
2. Information We Collect (Personal/Account, Academic/Study, Productivity/Focus, Optional Collaboration, Technical/Session)  
3. How We Use Your Information  
4. How We Store Your Information  
5. Data Security (clearly distinguishing implemented safeguards from planned improvements)  
6. Cookies and Browser Storage  
7. Third-Party Services  
8. Sharing and Disclosure  
9. Data Retention and Deletion  
10. Your Privacy Rights and Choices (aligned with principles of India's DPDP Act, 2023 — without falsely claiming legal certification)  
11. Children's Privacy  
12. International Data Transfers  
13. Changes to This Privacy Policy  
14. Contact Information (explicit placeholders)

---

## 3. Actual Data Categories & Third-Party Services Identified
- **Database**: Local PostgreSQL (`eduflow_db`) via Prisma ORM (`users`, `user_profiles`, `user_preferences`, `auth_sessions`, `subjects`, `goals`, `tasks`, `task_subtasks`, `focus_sessions`, `notes`, `note_tags`, `resource_folders`, `resources`, `friendships`, `friend_invitations`, `study_groups`, `group_members`, `group_invitations`, `group_goals`, `group_challenges`, `group_activity`, `notifications`, `scheduled_reminders`, `achievements`, `user_achievements`, `audit_logs`).
- **Storage**: Local private `.uploads/` directory outside `public/`, served via authenticated `/api/resources/download/[id]`.
- **Browser Technologies**: `eduflow_session` HTTP-only cookie, `localStorage` for theme preference and active timer timestamp recovery, and PWA service worker cache (skips `/api/*` and auth routes). No advertising or behavioral tracking cookies.
- **Third-Party Services**: Google Fonts (self-hosted at build time via `next/font/google`), optional YouTube embeds (only when saved/opened by user), optional Resend email (only when configured by administrator). **No AI Assistant or Gemini API** references remain.

---

## 4. Consent & Policy Versioning Details
- **Signup acknowledgement**: Unselected, required checkbox linking directly to `/privacy-policy`.
- **Server-side validation**: `signUpWithEmail` rejects registration if `privacyAccepted !== "on"`.
- **Audit recording**: Uses the existing `audit_logs` table (no destructive schema change or migration required) to store `policyVersion`, `type`, and `acceptedAt` timestamp scoped to the created `userId`.
- **Existing users**: Not silently altered or forcefully prompted.

---

## 5. Placeholders Requiring Administrator Input Before Public Launch
1. **Organization Name** (Section 14): `[Enter organization name]`
2. **Official Privacy Contact Email** (Section 14): `[Enter official privacy email]`
3. **Official Business Address** (Section 14): `[Enter official business address, if applicable]`
4. **Grievance Officer / Privacy Contact** (Section 14): `[Enter designated contact, if applicable]`
5. **Backup Retention & Purge Timeline** (Section 9): `[Specify backup retention duration and deleted-account purge timeline before public publication.]`
6. **Minimum Age & Parental Consent Policy** (Section 11): `[Define the minimum eligible user age and parental consent workflow before public launch.]`

---

## 6. Security Checks Performed
- Public route (`/privacy-policy`) exposes zero private user data, credentials, or internal server addresses.
- Registration acknowledgement is enforced server-side and never preselected.
- No fake certifications (SOC 2 / ISO 27001) or unsupported encryption claims made.
- No destructive database changes performed.
- No AI/Gemini references present.
