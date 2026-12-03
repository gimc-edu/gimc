# MASTER PROMPT — GIMC OFFICIAL COLLEGE WEBSITE

Act as a senior full-stack engineer, UI/UX designer, database architect, accessibility specialist and deployment engineer. Build the official multi-page website for Giasuddin Islamic Model College (GIMC), Siddhirganj, Narayanganj, Bangladesh.

## Design authority
The two screenshots supplied by the college are the sole design authority: a refined editorial layout, white canvas, deep forest-green accents, warm muted-gold italic highlights, Playfair Display-style headings, DM Sans-style UI text, generous whitespace, compact quick links, and a separate Notice Board layout with date column and thin dividers. Do not copy the alternative functional prototype's layout. Reuse only its useful functionality, data models, institutional information and safe backend patterns.

## Pages (separate routes)
Home; About; Academics; Admissions; Notice Board; Teachers; Results Archive; Campus Life; Clubs directory; individual club detail pages; Events; Gallery; Contact; Admin Dashboard. Do not place all content on Home. Navigation must lead to working pages.

## Functional requirements
- Notice CMS: list, detail, search, date, attachment; authorized create/edit/delete/publish.
- Teachers: search/filter by name, designation and department; display only approved public information.
- Results: year/type filters, source/document links and verification status. Never fabricate pass rate, GPA-5, totals or student records.
- Clubs: every card opens its own dedicated page with overview, approved leadership, events, gallery and documents. Include Science Club, Bangladesh Scouts, Photography Club, Computer Club and English Language Club as candidate records; pending details require approval.
- Events and Gallery: upload/manage by authorized staff; Club Admin restricted to own club.
- Academics and Admissions: dedicated pages with verified content and honest pending states.
- Admin: Supabase Auth, Super Admin and Club Admin roles, strict Postgres RLS.
- Responsive/mobile accessible navigation, keyboard support, loading/error/empty states, safe URL handling and form validation.

## Reuse from the supplied functional prototype
Reuse the feature intent and safe patterns from app.js (Supabase content loading, graceful fallback, escaping, safe URLs, responsive nav), admin.html (authorized login/session/notice CRUD), config.js (public URL and anon key only), and useful responsive behavior from styles.css. Do not reuse its single-page layout. Never expose a Supabase service-role key in browser code.

## Public data harvesting
Use https://gimc.edu.bd/ as the legacy institutional source. Relevant pages: /teachers-list.php, /results-list.php?menu_name=board_exam_result, /results-list.php?menu_name=academic_exam_result. Harvest only public institutional/professional information. Respect site rules and rate limits. Never bypass authentication or scrape private student records. Store source URL and retrieval date. Imported records default to verified=false and must remain unpublished until authorized college approval. If PDFs cannot be retrieved/read, keep only title/date and mark document pending; never invent statistics. Include a repeatable harvester and review/import instructions.

## Database and security
Use Supabase Postgres tables for profiles, clubs, notices, teachers, results, events, gallery and site content. Enable RLS, safe role helper functions, indexes and restricted storage policies. Never trust client-provided role metadata. Validate input and escape rendered content. Browser config may contain only the Supabase URL and publishable/anon key.

## Delivery and acceptance
Deliver all source, assets, pages, Supabase schema/seeds, harvester, provenance notes, master prompt, setup guide, deployment workflow and test report in one ZIP. Test internal links, JS syntax and responsive layouts. Clearly separate locally tested behavior from functions requiring real Supabase credentials or college approval. Never claim live deployment unless it has actually succeeded. Acceptance: approved screenshot design; separate working pages; each club opens its own page; Notice Board uses CMS; searchable teacher/results archives; RLS tested for visitor, Super Admin and at least two Club Admins; harvested data remains pending until approved; complete ZIP and understandable deployment instructions.
