-- GIMC feature migration (run once in Supabase SQL Editor AFTER schema.sql).
-- Adds: staff directory (Excel import), memory/facility cards, college music tracks,
-- and widens the hero/media bucket so image, video and audio uploads work.
-- Hero slides, leader profiles (chairman/principal) and the flowchart image are stored
-- in public.site_content (keys: hero_slides, leader_chairman, leader_principal, admin_flowchart).

-- 1) Staff / committee directory --------------------------------------------------
create table if not exists public.staff_members(
 id uuid primary key default gen_random_uuid(),
 category text not null check(category in ('managing','governing','advisory','teacher','staff','flowchart')),
 full_name text not null,
 designation text not null default '',
 department text,
 qualification text,
 phone text,
 email text,
 photo_url text,
 photo_crop jsonb not null default '{}'::jsonb,
 level integer not null default 1,          -- used by flowchart nodes (row level)
 sort_order integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists staff_cat_idx on public.staff_members(category,sort_order,full_name);

-- 2) Memory album + facilities cards -----------------------------------------------
create table if not exists public.site_cards(
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('memory','facility')),
 title text not null default '',
 description text not null default '',
 image_url text,
 image_crop jsonb not null default '{}'::jsonb,
 card_date date,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists site_cards_kind_idx on public.site_cards(kind,card_date desc,created_at desc);

-- 3) College music -------------------------------------------------------------------
create table if not exists public.music_tracks(
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text not null default '',
 lyrics text not null default '',
 audio_url text,
 sort_order integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

alter table public.staff_members enable row level security;
alter table public.site_cards enable row level security;
alter table public.music_tracks enable row level security;

drop policy if exists "public staff read" on public.staff_members;
drop policy if exists "super staff manage" on public.staff_members;
create policy "public staff read" on public.staff_members for select using(true);
create policy "super staff manage" on public.staff_members for all to authenticated
 using(private.is_super_admin()) with check(private.is_super_admin());

drop policy if exists "public cards read" on public.site_cards;
drop policy if exists "super cards manage" on public.site_cards;
create policy "public cards read" on public.site_cards for select using(true);
create policy "super cards manage" on public.site_cards for all to authenticated
 using(private.is_super_admin()) with check(private.is_super_admin());

drop policy if exists "public music read" on public.music_tracks;
drop policy if exists "super music manage" on public.music_tracks;
create policy "public music read" on public.music_tracks for select using(true);
create policy "super music manage" on public.music_tracks for all to authenticated
 using(private.is_super_admin()) with check(private.is_super_admin());

-- 4) Storage: allow image + video + audio in gimc-hero (used for all CMS media).
--    file_size_limit NULL = the Supabase project/plan global limit applies.
update storage.buckets set file_size_limit=null, allowed_mime_types=null where id in ('gimc-hero','gimc-public');

-- Super Admin could already upload/update/delete in gimc-hero (see schema.sql).
-- Make sure delete exists so wrongly uploaded audio/media can be removed permanently.
drop policy if exists "super delete hero media" on storage.objects;
create policy "super delete hero media" on storage.objects for delete to authenticated
 using(bucket_id='gimc-hero' and private.is_super_admin());

-- 5) Seed: the four existing songs (only when the table is empty) ----------------------
insert into public.music_tracks(title,description,lyrics,sort_order)
select * from (values
('কলেজ সংগীত','কলেজ সংগীত সংকলন',E'গিয়াসউদ্দিন ইসলামিক মডেল কলেজ…\nসত্যের সাধনে এসেছি এখানে\nসাজানো এ কাননে জ্ঞান আহরণে\nমোদের কর কবুল…\n\nজ্ঞানের পথে দিশারী\nজ্ঞান আলো জ্বেলে\nরাঙাবো এ ধরণী\nআমাদের শিক্ষা ইহকাল পরকাল\nমঙ্গল যোগান একটাই বারে বারে…',1),
('শিক্ষার্থীদের প্রার্থনা','কলেজ সংগীত সংকলন',E'হে প্রভু—\nতুমি আমাদের জ্ঞান বাড়িয়ে দাও…\nতোমাকে চেনার, তোমাকে জানার\nতোমার আদেশ তোমার নিষেধ\nমেনে চলার হে প্রভু—\nতুমি আমাদের জ্ঞান বাড়িয়ে দাও…\n\nযে শিক্ষা চরিত্র গঠন করে\nযে শিক্ষা মানবিকগুণ বৃদ্ধি করে\nসে শিক্ষা দাও— হে প্রভু\nতুমি আমাদের জ্ঞান বাড়িয়ে দাও…',2),
('শিক্ষার্থীদের পণ','কলেজ সংগীত সংকলন',E'রোজ সকালে ঘুম থেকে উঠবো\nআল্লাহকে স্মরণ করে বলবো…\nনামাজ শেষে কোরআন হাদিস পড়বো\nকোরআন হাদিস মেনে আমি চলবো…\n\nপড়া লেখা ভালো করে শিখবো\nমাতা পিতার কথা মেনে চলবো…\nসত্য ন্যায়ের পথ ধরে চলবো\nমানুষের সেবা আমি করবো…',3),
('জাতীয় সংগীত','জাতীয় সংগীত',E'আমার সোনার বাংলা,\nআমি তোমায় ভালোবাসি।\nচিরদিন তোমার আকাশ, তোমার বাতাস,\nআমার প্রাণে বাজায় বাঁশি।\n\nও মা, ফাগুনে তোর আমের বনে\nঘ্রাণে পাগল করে,\nমরি হায়, হায় রে—\nও মা, অঘ্রাণে তোর ভরা ক্ষেতে\nআমি কী দেখেছি মধুর হাসি।\n\nকী শোভা, কী ছায়া গো,\nকী স্নেহ, কী মায়া গো—\nকী আঁচল বিছায়েছ বটের মূলে,\nনদীর কূলে কূলে।\n\nমা, তোর মুখের বাণী আমার কানে লাগে\nসুধার মতো,\nমরি হায়, হায় রে—\nমা, তোর বদনখানি মলিন হলে,\nও মা, আমি নয়নজলে ভাসি।',4)
) as v(title,description,lyrics,sort_order)
where not exists (select 1 from public.music_tracks);

-- 6) Seed: existing static memory-album / facility cards (only when none exist for that kind).
-- Dates are left empty: the prospectus does not give exact dates. Set them via Edit to use date sorting.
insert into public.site_cards(kind,title,description,image_url,image_crop)
select 'memory',v.t,v.d,v.s,'{"x":50,"y":0,"z":1}'::jsonb from (values
('শিক্ষার্থী সহায়তা ও শিক্ষা সফর','শিক্ষা সফর, স্টুডেন্ট রেকর্ড বুক, হোমওয়ার্ক ও গাইড শিক্ষক সংক্রান্ত আর্কাইভ পৃষ্ঠা — আর্কাইভ পৃষ্ঠা ৩৯ · তারিখ অনুল্লিখিত','assets/prospectus/page-39.webp'),
('সেবা শিক্ষা: ব্লাড ব্যাংক ও রিলিফ ব্যাংক','ব্লাড ব্যাংক ও রিলিফ ব্যাংকসহ সেবা শিক্ষা কার্যক্রমের ছবি — আর্কাইভ পৃষ্ঠা ৪০ · তারিখ অনুল্লিখিত','assets/prospectus/page-40.webp'),
('প্রশাসনিক স্মৃতি ও সম্মাননা','অধ্যক্ষ ও উপাধ্যক্ষের অফিস, বিজিবি কর্মকর্তাদের সঙ্গে সভা ও সম্মাননা — আর্কাইভ পৃষ্ঠা ৪১ · তারিখ অনুল্লিখিত','assets/prospectus/page-41.webp'),
('শিক্ষার্থী অনুষ্ঠান, খেলাধুলা ও বিজয় র‍্যালি','হাসান সংসদ অনুষ্ঠান, HSC বিদায় সংবর্ধনা ২০২৫, GIMC স্পোর্টস টিম ও বিজয় র‍্যালি — আর্কাইভ পৃষ্ঠা ৪২ · ক্যাপশনে ২০২৫ উল্লেখ আছে','assets/prospectus/page-42.webp'),
('ক্যারিয়ার উন্নয়ন ও সাংস্কৃতিক অনুষ্ঠান','মার্কস অলরাউন্ডার, ক্যারিয়ার বিল্ড আপ এবং নববর্ষের অনুষ্ঠান — আর্কাইভ পৃষ্ঠা ৪৩ · তারিখ অনুল্লিখিত','assets/prospectus/page-43.webp'),
('শিক্ষা সফর, বিজয় র‍্যালি ও মানবিক সহায়তা','জাতীয় সংসদ ভবন পরিদর্শন, বিজয় র‍্যালি, ত্রাণ বিতরণ ও সম্মাননা — আর্কাইভ পৃষ্ঠা ৪৪ · তারিখ অনুল্লিখিত','assets/prospectus/page-44.webp'),
('প্রশিক্ষণ, বৃক্ষরোপণ ও ক্যারিয়ার কার্যক্রম','শিক্ষক প্রশিক্ষণ, বৃক্ষরোপণ কর্মসূচি ২০২৬, ক্যারিয়ার বিল্ড আপ ও পুরস্কার — আর্কাইভ পৃষ্ঠা ৪৫ · ক্যাপশনে ২০২৬ উল্লেখ আছে','assets/prospectus/page-45.webp'),
('নবীন বরণ ও ভবন উদ্বোধন','নবীন বরণ ২০২৫, নতুন ভবন উদ্বোধন, রোভার টিম ও কৃতি শিক্ষার্থী সংবর্ধনা — আর্কাইভ পৃষ্ঠা ৪৬ · ক্যাপশনে ২০২৫ উল্লেখ আছে','assets/prospectus/page-46.webp'),
('কৃতি শিক্ষার্থী সংবর্ধনা ও অতিথি বরণ','কৃতি শিক্ষার্থী সংবর্ধনা, জেলা প্রশাসককে বরণ, বাংলাদেশ সেনাবাহিনীকে বরণ — আর্কাইভ পৃষ্ঠা ৪৭ · তারিখ অনুল্লিখিত','assets/prospectus/page-47.webp'),
('কলেজ পরিদর্শন ও জাতীয় প্রোগ্রাম','বাংলাদেশ সেনাবাহিনীর কলেজ পরিদর্শন, অতিথি বরণ ও জাতীয় প্রোগ্রামে অংশগ্রহণ — আর্কাইভ পৃষ্ঠা ৪৮ · তারিখ অনুল্লিখিত','assets/prospectus/page-48.webp'),
('মেধাবৃত্তি, রোভার দল ও অতিথি পরিদর্শন','মেধাবৃত্তি প্রদান, রোভার দল, বাংলাদেশ সেনাবাহিনীর অংশগ্রহণ ও বিশ্ববিদ্যালয় অতিথিদের কলেজ পরিদর্শন — আর্কাইভ পৃষ্ঠা ৪৯ · তারিখ অনুল্লিখিত','assets/prospectus/page-49.webp'),
('মানবিক উদ্যোগ ও রোভার কার্যক্রম','প্রতিষ্ঠাতা ও অতিথি সাক্ষাৎ, মানবিক কাজ, রোভার দল এবং কলেজ পরিদর্শন — আর্কাইভ পৃষ্ঠা ৫০ · তারিখ অনুল্লিখিত','assets/prospectus/page-50.webp'),
('বিজ্ঞান মেলা, তথ্য অলিম্পিয়াড ও ক্যারিয়ার অনুষ্ঠান','বিজ্ঞান মেলা, মানবিক সেবা, তথ্য অলিম্পিয়াড, ক্যারিয়ার কার্যক্রম ও নববর্ষ উদযাপন — আর্কাইভ পৃষ্ঠা ৫১ · ক্যাপশনে ২০২৬ উল্লেখ আছে','assets/prospectus/page-51.webp'),
('বিজ্ঞান ও প্রযুক্তি মেলা এবং রোভার সেবা','ক্যারিয়ার বিল্ডআপ, বিজ্ঞান ও প্রযুক্তি মেলা, জাতীয় দুর্যোগে রোভার টিম এবং কলেজ পরিদর্শন — আর্কাইভ পৃষ্ঠা ৫২ · ক্যাপশনে ২০২৬ উল্লেখ আছে','assets/prospectus/page-52.webp')
) as v(t,d,s)
where not exists (select 1 from public.site_cards where kind='memory');
insert into public.site_cards(kind,title,description,image_url,image_crop)
select 'facility',v.t,v.d,v.s,'{"x":50,"y":0,"z":1}'::jsonb from (values
('প্রধান ফটক ও একাডেমিক ভবন','কলেজের প্রকাশিত ৩২ নম্বর পৃষ্ঠায় কলেজের প্রধান ফটক ও একাডেমিক ভবনের ছবি — কলেজের প্রকাশিত তথ্য, পৃষ্ঠা ৩২','assets/prospectus/page-32.webp'),
('প্রশাসনিক অফিস, লাইব্রেরি ও ক্যাম্পাস সুবিধা','কলেজের প্রকাশিত তথ্যে প্রশাসনিক অফিস, স্টুডেন্টস লাইব্রেরি, ক্যাফেটেরিয়া, খেলার মাঠ ও স্বাস্থ্যসেবা — কলেজের প্রকাশিত তথ্য, পৃষ্ঠা ৩৩','assets/prospectus/page-33.webp'),
('কাউন্সেলিং, বিজ্ঞানাগার ও ডিজিটাল ক্লাসরুম','কলেজের প্রকাশিত তথ্যে স্টুডেন্টস কাউন্সেলিং, এডু স্মার্ট, বিজ্ঞানাগার ও ডিজিটাল ক্লাসরুম — কলেজের প্রকাশিত তথ্য, পৃষ্ঠা ৩৪','assets/prospectus/page-34.webp'),
('লাইব্রেরি, কলেজ পরিবহন ও শ্রেণিকক্ষ','কলেজ লাইব্রেরি, নিজস্ব কলেজ পরিবহন এবং শ্রেণিকক্ষ — কলেজের প্রকাশিত তথ্য, পৃষ্ঠা ৩৫','assets/prospectus/page-35.webp'),
('পরীক্ষা কেন্দ্র, নামাজের স্থান ও কনভেনশন সেন্টার','আধুনিক অভ্যন্তরীণ পরীক্ষা কেন্দ্র, নামাজের স্থান, কনভেনশন সেন্টার ও খেলাধুলার মাঠ — কলেজের প্রকাশিত তথ্য, পৃষ্ঠা ৩৬','assets/prospectus/page-36.webp')
) as v(t,d,s)
where not exists (select 1 from public.site_cards where kind='facility');
