# GIMC Website Setup

## 1. Local preview

Run from this directory:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## 2. Supabase setup

1. Create a Supabase project.
2. In SQL Editor, run `supabase/schema.sql` as project owner.
3. In `js/config.js`, set the project URL and publishable (anon) key. Never use a service-role key in browser code.
4. Enable Email/Password authentication and configure allowed site/redirect URLs for localhost and the final GitHub Pages address.
5. Create the first admin account in Supabase Authentication.
6. As project owner, bootstrap the first Super Admin:

```sql
update public.profiles
set role='super_admin', club_id=null
where email='YOUR_ADMIN_EMAIL';
```

7. Create a separate Auth user for the gallery editor. As Super Admin, assign:

```sql
select public.set_staff_role('GALLERY_EDITOR_AUTH_UUID','gallery_admin',null);
```

The `gallery_admin` role can only manage rows in `gallery` and files in `gimc-gallery`. It cannot manage notices, site content, teacher data, administration, admissions or staff roles. Super Admin has full permissions.

## 3. Hidden admin access

The admin login is intentionally absent from public navigation and search indexing. Open the following path directly and share it only with authorized staff:

`/gimc-portal-9c41e7.html`

The obscure URL is not a security boundary. Supabase Auth and RLS enforce access. Do not rely on hiding the route as the security mechanism. The Admin Studio asks for credentials on every fresh visit and accepts only `super_admin`. Enable Supabase MFA for stronger account protection.

After running `supabase/features.sql`, run `supabase/committee-seed-from-pdf.sql` to add the text-only committee names transcribed from the supplied PDF pages 1–2.

## 4. Media rules

- Gallery: image files only, maximum 4 MB each, stored in the public `gimc-gallery` bucket. The public gallery fetches up to 3,000 rows in batches.
- Hero background: Super Admin only; no app-level MIME allow-list or bucket-specific file size cap. Supabase project/plan limits still apply, and browsers may not play every video format/codec.
- To fit approximately 3,000 photos in a free storage quota, compress images before upload. At 300 KB average, 3,000 photos require about 900 MB before overhead. The actual Supabase quota must be checked in the project dashboard.

## 5. GitHub Pages

Push the project contents to a GitHub repository and enable GitHub Actions under Settings → Pages. The included `.github/workflows/pages.yml` deploys the static project. Add the deployed URL to Supabase Auth URL configuration.

## 6. Important

- Current fees, admission dates, official staff appointments, committee membership, exact map pin and result statistics require college confirmation.
- No live Supabase credentials or GitHub repository access were supplied, so production deployment and backend tests are not claimed as complete.


### হোমপেজের চলমান নোটিশ বার
Super Admin পোর্টালের “হোমপেজের চলমান নোটিশ বার” অংশ থেকে শিরোনাম ও চলমান লেখা সম্পাদনা করুন। ডিফল্ট লেখা “কলেজ নোটিশ”। ডেটা `site_content` টেবিলের `home_ticker` কী-তে সংরক্ষিত হয়।
