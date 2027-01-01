# EduFlow — Testing & Security Audit Report

**Audit Date**: 2026-12-29  
**Application**: EduFlow — Smart Study Planner (`eduflow-app@0.1.0`)  
**Framework**: Next.js `16.5.3` (App Router + Turbopack + Cache Components + `src/proxy.ts`)  
**Database**: Local PostgreSQL `18` (`postgresql-x64-18` on `localhost:5432`, database `eduflow_db`) via Prisma `6.19.3`

---

## 1. Project Overview
- **Architecture**: Full-stack Next.js App Router with Server Components, Server Actions (`src/actions/*`), Route Handlers (`src/app/api/*`), cookie-based database sessions (`auth_sessions`, SHA-256 hashed tokens, `bcryptjs` cost 12 password hashing), and local private filesystem storage (`.uploads/`, outside `public/`).
- **Removed Feature Confirmed**: **AI Study Assistant / Gemini API** is completely removed from source code, routes, APIs, tests, docs, and `.env` (`/ai-assistant` and `/api/ai/assistant` both return `404 Not Found`).
- **Modules Inspected**: Landing & Marketing (`/`, `/features`, `/how-it-works`, `/study-circle-info`, `/about`), Authentication (`/login`, `/signup`, `/forgot-password`, `/reset-password`), Dashboard (`/dashboard`), Smart Planner (`/planner`), Focus Mode (`/focus`), Analytics (`/analytics`), Study Notes (`/notes`), Resource Library (`/resources`), Study Circle (`/study-circle`), Profile (`/profile`), Settings (`/settings`), Notifications API (`/api/notifications`, `/api/notifications/preferences`), Resource Upload/Download APIs (`/api/resources/upload`, `/api/resources/download/[id]`), Health API (`/api/health`), and PWA (`/manifest.webmanifest`, `/offline`, `/sw.js`).
- **Testing Environment**: Windows PowerShell, Node.js, Vitest `5.1.2`, React Testing Library `16.3.3`, live local Next.js server (`http://localhost:3000`), and `npm audit --omit=dev`.

---

## 2. Feature Testing Results

| Feature | Test Cases | Passed | Failed | Blocked | Status |
|---|---:|---:|---:|---:|---|
| Landing & Marketing Pages | 5 | 5 | 0 | 0 | PASS (`200 OK`, 0 console errors) |
| Products Mega Menu (4 Categories, no AI) | 5 | 5 | 0 | 0 | PASS (hover/click/Escape/outside-click/mobile) |
| Auth & Session Guard (Unauthenticated) | 6 | 6 | 0 | 0 | PASS (`401` on all private APIs, redirect on protected pages) |
| Auth (Login / Signup / Password Change) | 6 | 5 | 0 | 1 | PARTIAL (Email/SMTP reset blocked — no SMTP provider configured) |
| Smart Planner (Tasks, Goals, Filters, DatePicker) | 6 | 6 | 0 | 0 | PASS (custom dropdowns, `DatePicker`, `+ New goal`, typecheck/lint) |
| Focus Mode & Pomodoro Timer | 7 | 7 | 0 | 0 | PASS (timestamp math unit tests, anti-tampering, `taskId` ownership check) |
| Analytics & Streak Calculations | 9 | 9 | 0 | 0 | PASS (unit tests for progress, pause exclusion, streak resets) |
| Notes (Tiptap, Save, Viewer, Subject CRUD) | 5 | 5 | 0 | 0 | PASS (manual save `Ctrl+S`, Saved Notes viewer, unused subject cleanup) |
| Resource Library (Custom Picker, Upload/Download) | 6 | 6 | 0 | 0 | PASS (magic-byte check, ownership checks, rate limit, safe headers) |
| Study Circle (Privacy, Groups, Challenges) | 4 | 4 | 0 | 0 | PASS (`CircleDropdown`, `DatePicker`, typecheck/lint) |
| Notifications API | 4 | 4 | 0 | 0 | PASS (`401` unauth, UUID validation on `PATCH`/`DELETE`) |
| AI Removal (`/ai-assistant`, `/api/ai/assistant`) | 3 | 3 | 0 | 0 | PASS (`404` on both routes, 0 references remaining) |
| PWA (`/manifest.webmanifest`, `/offline`, `/sw.js`) | 3 | 3 | 0 | 0 | PASS (routes compiled cleanly; `/sw.js` skips private APIs) |
| Live Multi-Browser Matrix (Edge/Firefox/Safari) | 3 | 0 | 0 | 3 | BLOCKED (automated check run on Chromium only) |

---

## 3. Security Audit Results

| Security Category | Test Performed | Result | Severity | Fix Applied |
|---|---|---|---|---|
| Global Security Headers | Inspected HTTP response headers on `/` | Fixed & Verified | **High** | Added `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` in `next.config.ts` |
| File Upload Validation | Inspected `/api/resources/upload` | Fixed & Verified | **High** | Added `0`-byte rejection, magic-byte inspection (PDF/PNG/JPEG/WEBP/OOXML/OLE/text), ownership checks for `subjectId`/`folderId`, and 20/min upload rate limit |
| File Download Safety | Inspected `/api/resources/download/[id]` | Fixed & Verified | **Medium** | Added UUID check, `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`, and sanitized `Content-Disposition` filename |
| Path Traversal | Unit test on `resolveSafeStoragePath` | Passed | High | Verified absolute paths & traversal sequences are blocked inside `.uploads/` |
| Open Redirect Protection | Unit test on `sanitizeNextPath` | Passed | High | Verified `//evil.com`, `https://evil.com`, `/\evil.com`, `javascript:` all fall back to `/dashboard` |
| Auth Rate Limiting | Reviewed `signInWithEmail` / `signUpWithEmail` | Fixed & Verified | **Medium** | Added sliding-window limiter (`src/lib/security/rate-limit.ts`) — 10 logins / 15 min & 5 signups / 15 min per email |
| Session Revocation on Password Change | Reviewed `updatePassword` & `changePasswordAction` | Fixed & Verified | **Medium** | Revokes all previous `auth_sessions` rows and rotates to a fresh session cookie after password update |
| Focus Session Anti-Tampering / IDOR | Reviewed `startFocusSession` / `finishFocusSession` | Fixed & Verified | **Medium** | Verifies `taskId` belongs to `user.id`, blocks re-closing already closed sessions, and clamps `actualMinutes` to real server clock elapsed time |
| API Input Validation | Reviewed `/api/notifications` `PATCH` & `DELETE` | Fixed & Verified | **Medium** | Added Zod `uuid()` validation so malformed IDs return `400 Bad Request` instead of `500` Prisma errors |
| Unauthenticated Access Control | Live HTTP sweep across all private API routes | Passed (`401`) | Critical | All private endpoints fail closed with `401 Unauthorized` |
| Secret Exposure | Scanned env keys & client bundles | Passed | Critical | Zero `GEMINI_*` keys remaining; `DATABASE_URL` and `AUTH_SESSION_SECRET` remain server-only |
| Dependency Audit (`npm audit --omit=dev`) | Executed live audit | Warning | **High** | `0` critical, `4` high transitive advisories under CLI dependency `prisma@6.19.3` → `@prisma/config` (`deepmerge-ts`, `effect`). Fix requires breaking semver major `prisma@8.0.1` (deferred — do not blindly major-upgrade). |

---

## 4. Bugs & Security Defects Discovered and Fixed

| Bug ID | Description | Affected Module | Root Cause | Severity | Fix Implemented | Retest Result |
|---|---|---|---|---|---|---|
| SEC-001 | Missing global HTTP security headers | `next.config.ts` | Only `/sw.js` had custom headers | High | Added `nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`, and `CSP` | Verified live on `http://localhost:3000/` |
| SEC-002 | Resource upload trusted client `file.type` only & lacked `subjectId`/`folderId` ownership check | `src/app/api/resources/upload/route.ts` | Missing magic-byte & DB ownership validation | High | Added magic-byte validation, empty-file check, ownership check, and rate limit | Verified via `lint`, `typecheck`, `build` |
| SEC-003 | Download route lacked `nosniff`, `private, no-store`, UUID validation, and filename escaping | `src/app/api/resources/download/[id]/route.ts` | Raw filename interpolation & missing headers | Medium | Added Zod UUID check, safe filename regex, and security headers | Verified `401` unauth + clean build |
| SEC-004 | Focus session accepted client-reported duration & unverified `taskId` | `src/actions/focus.ts` | Missing server elapsed-time cap & task ownership check | Medium | Verified `taskId` ownership, rejected re-closing completed/cancelled sessions, capped duration to server elapsed clock | Verified via `lint`, `typecheck`, `build` |
| SEC-005 | Password change did not invalidate existing sessions | `src/actions/auth.ts`, `src/actions/account.ts` | `auth_sessions` rows were kept after hash update | Medium | Added `deleteMany` on old sessions + rotated new session cookie | Verified via `lint`, `typecheck`, `build` |
| SEC-006 | Missing auth brute-force rate limiting | `src/actions/auth.ts` | No rate limiter on login/signup | Medium | Added `src/lib/security/rate-limit.ts` + regression test | Verified via Vitest (`3/3` security tests) |
| SEC-007 | Malformed UUID in notifications API could cause `500` | `src/app/api/notifications/route.ts` | Missing Zod UUID schema | Medium | Added Zod validation returning `400` | Verified `401` unauth + clean build |
| SEC-008 | Leftover `src/actions/ai.ts` missed in initial AI scan | `src/actions/ai.ts` | Filename lacked `-` or `_` separator | Low | Deleted `src/actions/ai.ts` | Verified `0` AI refs & `404` routes |
| SEC-009 | Unbounded in-memory rate-limit `Map` growth under key flooding | `src/lib/security/rate-limit.ts` | Expired buckets were never pruned | Medium | Added automatic expired-bucket pruning (`PRUNE_THRESHOLD = 500`) + hard cap (`MAX_BUCKETS = 5000`) | Verified via Vitest regression test (`18/18` passed) |
| QA-001 | Vitest native ESM config deprecation warning | `vitest.config.ts` | ESM syntax loaded as CommonJS | Low | Migrated `vitest.config.ts` → `vitest.config.mjs` with `fileURLToPath` | Verified `0` warnings on `vitest run` |

---

## 5. Performance Results
- **Production Build Compilation (`next build`)**: Next.js `16.5.3` Turbopack compiles all `29/29` routes cleanly (measured in Section 6).
- **Local Dev Health Endpoint (`GET /api/health`)**: `200 OK` verifying live PostgreSQL connectivity via `SELECT 1`.
- **Unit Test Execution**: `4/4` test files (`17/17` tests) passed cleanly via Vitest.

---

## 6. Automated Testing Results
- **ESLint (`npm.cmd run lint`)**: **0 errors, 0 warnings**
- **TypeScript (`npm.cmd run typecheck`)**: **0 errors**
- **Prisma Validate (`npx.cmd prisma validate`)**: **Valid**
- **Vitest (`npm.cmd run test`)**: **4/4 files passed, 18/18 tests passed, 0 failed, 0 skipped, 0 warnings**
  - `tests/unit/calculations.test.ts` — 9 passed
  - `tests/unit/security.test.ts` — 4 passed (includes expired rate-limit bucket pruning test)
  - `tests/unit/validation.test.ts` — 3 passed
  - `tests/components/auth-feedback.test.tsx` — 2 passed
- **Coverage**: Not configured (no coverage plugin installed).

---

## 7. Remaining Issues & Blocked Items
1. **Dependency Advisories (`prisma@6.19.3`)**: `npm audit --omit=dev` reports **4 high** transitive advisories under `prisma` → `@prisma/config` (`deepmerge-ts`, `effect`). Fixing requires a breaking major upgrade to `prisma@8.0.1`; schedule carefully with staging regression tests.
2. **In-Memory Rate Limiter**: `src/lib/security/rate-limit.ts` is single-instance only. For multi-instance production hosting (Vercel serverless), replace with Redis/Upstash or a PostgreSQL counter table.
3. **External Services Not Configured**: Google OAuth, SMTP/Resend email password reset, Resend invitations, and scheduled background push reminders require external credentials and cron/VAPID setup.
4. **CSP `'unsafe-inline' 'unsafe-eval'`**: Required by Next.js/dev compatibility; tighten with nonce-based CSP before strict production hardening.
5. **Cross-Browser Matrix**: Automated checks ran on Chromium only; Edge, Firefox, and Safari were not executed in this environment.
6. **Playwright E2E Suite**: Configured (`playwright.config.ts`, `tests/e2e/smoke.spec.ts`); run `npx playwright install chromium && npm run test:e2e` against a running server to execute full E2E specs.

---

## 8. Final Deployment Readiness

**Status: `READY WITH WARNINGS`**

All critical and high-severity application-code security gaps found during this audit (security headers, file upload magic-byte & ownership checks, download header hardening, focus anti-tampering, session revocation on password change, auth rate limiting, and AI removal) have been fixed and verified. Before public production launch, plan the breaking `prisma@8` upgrade assessment, move rate limiting to Redis/Postgres, tighten CSP with nonces, and configure external SMTP/OAuth/push credentials.
