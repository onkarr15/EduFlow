# EduFlow — Database Cleanup Review

**Inspection Date**: 2027-01-01  
**Database**: Local PostgreSQL 18 (`eduflow_db` on `localhost:5432`)  
**Mode**: Read-only inspection (no records modified or deleted)

---

## 1. Current Table Record Counts

| Table | Total Records | Demo / Seeded Records | Status |
|---|---:|---:|---|
| `users` | 1 | 0 confirmed seeded (1 manual test account below) | Review Required |
| `subjects` | 0 | 0 | Clean |
| `goals` | 0 | 0 | Clean |
| `tasks` | 0 | 0 | Clean |
| `focus_sessions` | 1 | 0 confirmed seeded (linked to user below) | Review Required |
| `notes` | 0 | 0 | Clean |
| `resources` | 0 | 0 | Clean |
| `study_groups` | 0 | 0 | Clean |
| `notifications` | 0 | 0 | Clean |
| `audit_logs` | 0 | 0 | Clean |

---

## 2. Records Flagged for Explicit Administrator Approval

| Table | Record ID | Summary | Reason for Classification | Related Records | Proposed Action | Approval Required |
|---|---|---|---|---|---|---|
| `users` | `ea7d0038-0ea5-4ee9-96b3-7aae7de01dce` | `alexcarey15@gmail.com` (`Alex Carey`, `@alex15`, created `2026-12-28T16:16:54.348Z`) | Active local user account created during interactive testing | `1` focus session, `user_profiles`, `user_preferences`, `auth_sessions` | **Keep** if you use it, or explicitly approve deletion prior to production launch | **YES** |
| `focus_sessions` | *(linked to `ea7d0038-...`)* | `1` recorded focus session | Created during interactive Focus Mode testing | Linked to user `ea7d0038-0ea5-4ee9-96b3-7aae7de01dce` | Cascades automatically if parent user is deleted | **YES** |

---

## 3. Database Safety Confirmation
- No Prisma seed scripts exist in `prisma/`.
- No automated destructive SQL commands or resets were executed.
- All schema migrations (`20261228160910_init_eduflow` and `20261228162319_add_remaining_modules`) remain intact.
- If you want to delete the `alexcarey15@gmail.com` testing account later, use **Profile → Delete Account** in the UI or explicitly request deletion of ID `ea7d0038-0ea5-4ee9-96b3-7aae7de01dce` after backing up `eduflow_db`.
