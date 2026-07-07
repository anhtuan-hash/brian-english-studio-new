# Brian English Studio V1.0

Official release candidate with real Supabase Auth, teacher accounts, admin approval, AI teaching tools, classroom games, resources, and third-party classroom tool launchers.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local app at:

```text
http://localhost:5173
```

## Supabase connection

This version uses Supabase Auth for real email/password login and a `public.profiles` table for role, approval, and per-teacher permission management.

Read the full setup guide:

```text
SUPABASE_SETUP.md
```

Run this file in Supabase SQL Editor:

```text
supabase/schema.sql
```

Add these variables to Vercel:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_ADMIN_EMAILS=your-admin-email@example.com
```

Never expose the Supabase `service_role` key in this frontend app.

## First admin account

After the first admin registers, run this in Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin', approved = true
where email = 'your-admin-email@example.com';
```

Then log in again and open `#/admin`.

## Deployment

```bash
npm run build
```

Deploy to Vercel. The included `vercel.json` rewrites routes to `index.html` for SPA support.

## Pre-launch check

After deploying, open:

```text
https://your-domain/#/setup
```

Confirm that Supabase URL and anon key are detected, then test:

1. Register teacher account.
2. Confirm email if Supabase requires it.
3. Admin approves teacher.
4. Admin tests Custom permissions for a teacher.
5. Teacher logs in and only sees granted modules.
6. Password reset flow.
7. Logout/login session persistence.

## Scripts

```bash
npm run build
npm test
```

## Notes

- Teacher accounts are pending by default until approved by an admin.
- Admin can approve/disable users, change roles, and grant/deny access to individual activities, games, teaching tools, and content modules in the Admin page.
- Deleting Auth users requires Supabase Dashboard or a private backend/Edge Function using the service role key.
- AI provider keys are still BYOK and stored in the browser unless you later add a backend proxy.

## V1.0 Permission request upgrade

This build keeps locked apps visible to teachers. When a teacher does not have access to an activity/game/tool, the card is greyed out and shows a **Request access / Xin quyền** button.

Admins can review requests in `#/admin` and approve or reject them. Approving a request automatically adds that permission to the teacher when the teacher is in custom-permission mode.

If upgrading an existing Supabase project, rerun `supabase/schema.sql` in Supabase SQL Editor. The script adds the `permission_requests` table and RLS policies without deleting existing users.

## V1.0 update: English Department Workspace

This build adds a dedicated **Tổ chuyên môn / English Department Workspace** card for subject leaders.

Route:

```text
#/department
```

Main features:

- Department dashboard for plans, meetings, tasks and evidence.
- Professional plan tracker.
- Department meeting/minutes tracker.
- Task assignment tracker.
- Department records and evidence links.
- Automatic report generator with optional AI report writing.
- Locked module cards with **Request access** buttons.
- Admin permission group **Tổ chuyên môn** with granular rights:
  - `department:dashboard`
  - `department:plans`
  - `department:meetings`
  - `department:lesson-study`
  - `department:observations`
  - `department:assessment`
  - `department:tasks`
  - `department:documents`
  - `department:teacher-development`
  - `department:student-activities`
  - `department:reports`
  - `department:policies`

Department workspace data is local-first in V1 and is saved in the browser per user. Supabase is used for authentication, approval, permissions and access requests.

## V1.0 Department Workspace Cloud Sync

The **Tổ chuyên môn / English Department Workspace** is local-first and now supports a shared Supabase cloud snapshot.

- Local-first: data is saved in the browser immediately.
- Cloud snapshot: TTCM/Admin can save one shared workspace per school year to Supabase.
- Import/export JSON: backup or move the department workspace between devices.

After upgrading, run `supabase/schema.sql` again in Supabase SQL Editor. The script is safe to rerun and adds `department_workspace_snapshots` if missing.

## V1 Department Workspace upgrade: submissions + TTCM publishing

This build adds a stronger English Department workflow:

- Teachers can see the Department Workspace, submit evidence/records, and track review status.
- Admin/TTCM can approve or reject submitted evidence.
- Approved evidence is added into Department Records and can be included in reports.
- Only admin or users explicitly granted `department:publish` can save the official shared cloud snapshot.
- Teachers can still load/read the shared Supabase snapshot but cannot overwrite the official department data.

After upgrading an existing Supabase project, rerun `supabase/schema.sql` in Supabase SQL Editor.

## V1 Department Workspace completion upgrade

This build makes the Department Workspace more complete for real TTCM use:

- Structured CRUD panels for Lesson Study, Observations, Assessment, Teacher Development, Student Activities, and Policies/Templates.
- Dashboard priority alerts for overdue and pending items.
- HTML portfolio export for a clean offline evidence package.
- Report type selector for monthly, semester, meeting, evidence, and assessment reports.
- Template cards can now be inserted directly into Professional Plans.
- Teacher submissions can be filtered by status, and teachers can cancel pending submissions.
- Existing local/cloud data is normalized automatically so older Department Workspace data still opens.

No destructive database migration is required. Rerun `supabase/schema.sql` only if your current project does not yet have `department_submissions` or `department_workspace_snapshots`.


## V1 Department AI Workflow update

This package adds a more polished English Department Workspace for subject leaders:

- Modules are grouped by TTCM workflow: command center, professional cycle, quality/growth, records/policies.
- New AI Copilot module for department leaders. It can generate leader briefs, monthly/weekly plans, meeting agendas/minutes, follow-up tasks, observation forms, assessment reviews and evidence checklists.
- AI output can be saved directly into plans, meetings, tasks, assessment, records or reports.
- Dashboard now includes an operation-health card based on overdue work, open tasks, pending submissions and upcoming deadlines.
- Existing Supabase tables remain compatible; no new database table is required for this update.

## V1 Department Upload + Leader Review upgrade

This build adds a stronger English Department workflow:

- Teachers can submit evidence with either a link or a real uploaded file.
- Uploaded evidence is stored in the private Supabase Storage bucket `department-evidence`.
- Normal teachers only see their own submissions and uploaded files.
- Admin/TTCM accounts with `department:publish` can view all teacher submissions, open uploaded files, approve/reject them, and add approved items to official department records.
- The Department page now has a top notification/action bar showing pending submissions, overdue work, cloud status and quick actions.

After upgrading an existing Supabase project, run `supabase/schema.sql` again in Supabase SQL Editor so the new columns, storage bucket and RLS policies are created.

### Department gated submissions

The Department Workspace now supports leader-gated submissions: teachers can only submit reports, plans, documents or task updates after the department leader creates an open notice/request. Leaders/admins can view every teacher submission; teachers can only see their own submissions. Run `supabase/schema.sql` again after upgrading.

## Cập nhật: Kho lưu trữ hồ sơ TTCM

Bản này bổ sung Kho lưu trữ hồ sơ TTCM cho các hồ sơ/báo cáo/kế hoạch/văn bản/nhiệm vụ giáo viên nộp theo thông báo:

- Khi TTCM/Admin bấm **Duyệt & lưu kho**, hồ sơ được chuyển trạng thái `approved` và được gắn `archive_folder` để tra cứu lại sau.
- TTCM có tab/bộ lọc **Kho lưu trữ TTCM** trong phân hệ Thông báo & nộp nội dung.
- Có thể lọc theo từng thư mục lưu trữ, mở lại link minh chứng hoặc file đã tải lên từ Supabase Storage.
- Có thể **Đổi thư mục** hoặc **Bỏ lưu kho** nếu cần sắp xếp lại.

Sau khi cập nhật, chạy lại toàn bộ `supabase/schema.sql` trong Supabase SQL Editor để thêm các cột lưu trữ: `archive_folder`, `archive_note`, `archived_by`, `archived_by_email`, `archived_at`.


## System upgrade proposals

See `SYSTEM_UPGRADE_PROPOSALS.md` for the latest audit notes and recommended next upgrades.
