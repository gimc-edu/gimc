# Giasuddin Islamic Model College — GIMC Website

A minimal, responsive, single-page college website for Giasuddin Islamic Model College, Siddhirganj, Narayanganj. The public site is `index.html`; its sections are navigated through anchor links rather than many separate public pages.

## Included

- Bangla-first responsive institutional website using the supplied college crest.
- Dedicated About, Academics, Admissions, Administration, Clubs, Notices, Gallery, College Music and Contact sections with jump navigation.
- Arabic Qur'anic verses with Bengali meanings and references in relevant sections.
- Supplied Science Club and Photography Club logos.
- Prospectus-derived college history, monogram explanation, admission document list, subject groups, institutional rules and source notes.
- 2012–2025 HSC candidates, pass-rate and GPA-5 charts from prospectus page 21.
- Supabase-backed public gallery with captions, photo dates, search/year filtering and image viewer.
- Redesigned Admin Studio at `gimc-portal-9c41e7.html` (not linked in public navigation; `noindex`), with a fresh credential prompt on every visit and Super Admin-only access.
- `gallery_admin` role limited by RLS to gallery management; `super_admin` has full management permissions.
- Super Admin hero media upload (no application MIME allow-list) and notice editor.
- Supabase SQL, GitHub Pages workflow, migration report, setup guide and test report.

## Quick start

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Configure backend

See `SETUP.md` and `supabase/schema.sql`. Set only the Supabase Project URL and publishable/anon key in `js/config.js`. Never expose the service-role key. Bootstrap Super Admin using the SQL instructions in SETUP.md.

## Roles

- `super_admin`: full management access.
- `gallery_admin`: gallery upload, caption/date edit/delete only (database policies enforce the boundary).
- `club_admin`: retained in the schema for club-scoped future workflows; the current portal does not expose a club editor.
- `student`: no admin access.

## Gallery and storage

Gallery uploads accept image formats only and cap each file at 4 MB. The site reads up to 3,000 gallery records in batches. A 4 MB per-image maximum does not mean 3,000 maximum-size files fit within Supabase Free storage. Compress images; at roughly 300 KB average, 3,000 images consume about 900 MB before overhead. Confirm the current project quota before mass upload.

Hero media is uploaded to a separate bucket with no application MIME allow-list or bucket-specific size cap. Supabase project limits and browser codec support still apply.

## Content accuracy

The prospectus is a 52-page scan. Refer to `CONTENT_MIGRATION_REPORT.md` for migrated page references and items withheld pending verification. No result figures, current staff appointments, exact GPS coordinates, current fees, or official message text have been fabricated. Audio files were not provided; the Music section displays source-based lyrics only.

## Test and deployment status

See `TESTING_REPORT.md`. Static implementation and local checks are included, but no Supabase credentials or GitHub repository access were supplied. Therefore live Auth, RLS, Storage, and deployment have not been claimed as tested.


## Multi-page layout update
- The homepage is now a compact landing page; each major section opens as a separate HTML page.
- Science Club and Photography Club have dedicated detail pages.
- College crest is shown only in the About page monogram section.
- Google Maps embeds use the verified college place/address search.
- Each song card has an audio player slot; attach the approved audio file when available.
- Chairman message is shown with a collapsible full text; principal message/photo area is prepared for the approved original content.


### হোমপেজের চলমান নোটিশ বার
Super Admin পোর্টালের “হোমপেজের চলমান নোটিশ বার” অংশ থেকে শিরোনাম ও চলমান লেখা সম্পাদনা করুন। ডিফল্ট লেখা “কলেজ নোটিশ”। ডেটা `site_content` টেবিলের `home_ticker` কী-তে সংরক্ষিত হয়।

## Feature update (Dec 2026)
Hero slideshow with per-device crop, chairman/principal profile pages, Excel staff import, memory/facility cards with date sort, and managed college music. Run `supabase/features.sql` once, then see `FEATURES-GUIDE-BN.md`.


### Committee text migration
Run `supabase/committee-seed-from-pdf.sql` after `supabase/features.sql` to add the text-only advisory, governing-body and patron committee records transcribed from the supplied PDF pages 1–2. No committee photographs are imported.
