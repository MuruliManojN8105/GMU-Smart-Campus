# GM University Smart Campus Management System

A beginner-friendly starter project using HTML, CSS, JavaScript and Supabase.

## Included features
- Student account registration and login
- Admin role (assigned securely by project owner)
- Attendance records
- Marks records
- Timetable / campus events
- Student feedback
- Campus FAQ chatbot (local demo answers; no AI API key needed)

## Before you start
This is a student-project prototype, not an official GM University system. Get permission before using university branding or real student information. Use test data until the university approves the project and its privacy/security arrangements.

## Step 1 — Create your Supabase project
1. Visit https://supabase.com/ and create a free account.
2. Create a new project. Save the database password somewhere safe.
3. Open **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard version).
4. Copy the Project URL and the publishable/anon public key. Never copy a `service_role` or secret key into browser code.

## Step 2 — Create the database tables
1. In Supabase, open **SQL Editor**.
2. Open `supabase/schema.sql` from this project.
3. Copy all its SQL into the SQL Editor and run it.
4. Check **Table Editor**. You should see profiles, attendance, marks, events and feedback.

The SQL enables Row Level Security (RLS). Students can read only their own attendance and marks. Admins can manage records. New sign-ups are always students by default.

## Step 3 — Connect the website
1. Open `app.js` in a text editor.
2. Replace:
   - `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE`
   - `PASTE_YOUR_SUPABASE_ANON_KEY_HERE`
3. Save the file.
4. Do not put a service-role key or any secret key in `app.js`.

## Step 4 — Test student registration
1. Open `index.html` in a browser (or publish it as described below).
2. Choose **Create student account** and register using an email you control.
3. Confirm the email if Supabase email confirmation is enabled.
4. Log in. A profile should be created automatically.

If confirmation emails do not arrive, check Supabase Authentication settings and the email provider limits. For a classroom demo, configure the project’s email settings appropriately; do not disable protections for a public production system.

## Step 5 — Give one account admin access
Only the project owner should do this. First register a separate account for the administrator and log in once so its profile is created.

1. In Supabase, open **Authentication → Users** and copy the admin account's user UUID.
2. Open **SQL Editor** and run this query, replacing the UUID:
   `update public.profiles set role = 'admin' where id = 'PASTE-ADMIN-USER-UUID-HERE';`
3. Log out and log back in to refresh the role.

Never give admin access to an account just because someone asks for it. Do not add a public admin sign-up option.

## Step 6 — Publish free on Netlify
1. Visit https://www.netlify.com/ and sign up.
2. In Netlify, choose **Add new project / Deploy manually** (dashboard wording may vary).
3. Drag the project folder contents (the files `index.html`, `style.css`, `app.js`) into the deploy area. You can also deploy using a Git repository.
4. Netlify gives you a public `*.netlify.app` URL.
5. In Supabase → Authentication → URL Configuration, add your Netlify URL to **Site URL** and **Redirect URLs**.
6. Open your live site and test student login, logout and role permissions.

## How admins add records
After admin login:
- Attendance: paste the student's profile UUID, subject, date and status.
- Marks: paste the student's profile UUID, subject and score out of 100.
- Events: add title, date, time and details.

Find a student's UUID in Supabase → Table Editor → profiles. Keep this information private.

## Current chatbot limitation
The chatbot currently uses simple local FAQ responses. It is not a generative AI model yet. To add real AI, create a server-side function (for example a Supabase Edge Function), store the AI provider key as a server secret, and call that function from the browser. Never expose an AI API key in `app.js`.

## Important production checklist
Before real campus use:
- Obtain university approval and use official data only with authorization.
- Have the university's IT/security team review the database, RLS policies and admin process.
- Add stronger admin protections such as MFA and audit logs.
- Add profile fields and student IDs only as approved.
- Configure backups, retention and account recovery.
- Use test data during development. Do not upload real marks, attendance, phone numbers or sensitive records into a demo project.
- Free hosting/database plans have usage limits and may pause inactive projects. Check current provider terms.

## File map
- `index.html` — page structure
- `style.css` — design and responsive layout
- `app.js` — login, database reads/writes and demo chatbot
- `supabase/schema.sql` — tables, trigger and Row Level Security policies
