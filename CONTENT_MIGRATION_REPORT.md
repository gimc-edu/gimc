# GIMC Content Migration Report

**Basis:** supplied 52-page scanned prospectus (`CamScanner 03-12-2026 14.51.pdf`), existing website ZIP, and three supplied image assets. The prospectus is image-based; ordinary PDF text extraction returned no usable page text. OCR and visual inspection were used on readable pages. OCR quality varies, so ambiguous names and figures were deliberately not published as facts.

## Migrated content

| Source | Extracted content | Website destination | Status |
|---|---|---|---|
| Prospectus p.1 | Establishment date 14 Jan 2010; classes began 1 Jul 2010; founder; location description; institutional aims | About → Overview, History, Mission, Location | Migrated; address wording summarized |
| Prospectus pp.2–3 | Founder biography, education, liberation-war participation, public service and education/social initiatives | About → History | Summarized; no current office claims inferred |
| Prospectus p.4 | Monogram meanings: Almighty Allah, globe, computer, book, sun | About → College Monogram | Migrated from original explanation |
| Prospectus p.5 | College song, student prayer, student pledge | College Music section | Four source-based entries: college song, student prayer, student pledge and national anthem; partial song text is identified as excerpts |
| Prospectus p.7 | Advisory committee and governing body names | Administration | Historical committee lists identified; not published as current appointments pending validation |
| Prospectus p.8 | Patron committee and college administrative structure diagram | Administration | Structure summarized; historic names held pending validation |
| Prospectus p.9 | Institutional characteristics and academic facilities | About → Rules; Academics | Summarized |
| Prospectus p.10 | Guardian responsibilities and student welfare guidance | About → Guardian Guidelines | Summarized |
| Prospectus p.11 | Religious/moral education, student participation and semester merit scholarship | Academics | Summarized; current scholarship terms require confirmation |
| Prospectus pp.12–17 | Founder/principal and staff portrait pages with names, qualifications and subject affiliations | Administration → Faculty | Images reviewed; OCR names are inconsistent/uncertain. No uncertain names or person-photo matches were published |
| Prospectus p.18 | Science, Humanities and Business Studies groups; subject combinations; board-governed admission process | Academics → Subjects; Admission | Migrated with scan-legibility caveat |
| Prospectus p.19 | Required documents and student undertaking/rules | Admission → Required Documents; About → Rules | Required-document list migrated; current circular takes precedence |
| Prospectus p.21 | 2012–2025 HSC comparison: candidates, pass rate, SSC GPA-5 entrants and HSC GPA-5 achievers | Results → Charts and table; `data/results.json` | 14 annual rows transcribed from the printed comparison table |
| Prospectus pp.20–24 | Guardian advice, uniform, result chart, academic assessment and semester rules | About, Academics, Results | Selected sections summarized; p.21 result table transcribed |
| Prospectus pp.25–52 | Remaining rules, student guidance, facilities, services and memory-album photographs | About, Academics and Gallery | Supplementary content and all readable image pages reviewed; details are itemized below |
| Supplied college crest | Official college monogram | Header, hero, footer | Integrated without redesign |
| Supplied Science Club logo | Science Club logo | Clubs section | Integrated |
| Supplied Photography Club logo | Photography Club logo | Clubs section | Integrated |
| Existing project / previous site data | EIIN 134189, institute code 2520, contact information and old result archive links | About, Contact, README | Carried forward with explicit verification note |

## Items intentionally not fabricated

- Current governing body, advisory committee and staff appointments.
- Teacher names/designations where OCR is ambiguous or historical status is unknown.
- Additional board-result datasets beyond the HSC comparison table on p.21: not verified. The p.21 table is the only numerical series currently visualized.
- Current admission fees, exact dates and portal URL.
- Exact GPS coordinates or a live map pin: the prospectus gives a descriptive location and a printed map, not verified coordinates.
- Official chairman/principal messages beyond the supplied prospectus text.
- Audio recordings for college music; only source-based lyric text is displayed.

## Editorial notes

- College identity uses the supplied green/gold crest palette.
- The main public site is a single scrolling `index.html` with section jump links.
- Qur'anic verses are included in relevant sections with Arabic text, Bengali meaning and surah/ayah reference.
- The footer developer-credit link opens `developer.html`; its clickable logo placeholder is intentionally visually unobtrusive until the approved developer logo is uploaded.
- Old public page URLs redirect to their corresponding main-page sections for backward compatibility.

## Supplementary migration — prospectus pages 25–52 (reviewed 3 Dec 2026)

| Prospectus page(s) | Verified content / visual material | Website destination | Status |
|---|---|---|---|
| 25–26 | Classroom and campus conduct; attendance register; mobile-phone restrictions; uniform and ID-card requirements; guardian notification; discipline and dress code | About → Attendance, Discipline & Campus Conduct | Summarized and added. The page 25–26 rules are identified as prospectus guidance, not independently verified current policy |
| 27 | Minimum 80% attendance per subject; class attendance; senior/junior conduct; student dress and grooming | About → Attendance, Discipline & Campus Conduct | Added with a note to confirm current enforcement with the college |
| 28 | Grounds for expulsion/admission cancellation; discipline and admission/board-exam eligibility guidance | About → Attendance, Discipline & Campus Conduct | Key principles summarized; no new admission fees or eligibility thresholds inferred |
| 29–30 | Subject-based study advice; note-taking; English vocabulary, reading, writing and speaking practice; practical-class preparation and laboratory reports | About → Student Study & Assessment Guidance | Summarized |
| 31 | Student responsibilities, cleanliness, subject/group change process, admission cancellation/transfer guidance and class captain duties; printed classroom activity photo | About → Student Study & Assessment Guidance | Relevant guidance summarized; embedded classroom image remains part of the scanned page only |
| 32 | Administrative, financial management and information-technology department functions; main gate and academic building photographs | About → Campus Facilities | Text summarized; source page scan added as an archive image |
| 33 | Administrative office, student library, cafeteria, open playground and health-service descriptions with photographs | About → Campus Facilities | Added as a source-page image and summarized in text |
| 34 | Student counselling/support unit, Ed Smart digital process, science laboratory and digital classroom | About → Campus Facilities | Added as a source-page image and summarized in text |
| 35 | College library, college transport service and classroom photographs/descriptions | About → Campus Facilities | Added to facility gallery; summarized |
| 36 | Internal examination centre, prayer space, 1,000-seat convention centre, playground and indoor/outdoor sports | About → Campus Facilities | Added to facility gallery; summarized |
| 37–38 | Student/guardian code of conduct: punctuality, uniform/ID, permission to leave campus, guardian contact, examinations, prayer/Quran learning, extracurricular participation, cleanliness, fee deadlines and absence penalties | About → Attendance, Discipline & Campus Conduct | Added as summarized guidance. Printed fee/penalty amounts intentionally omitted because they may be outdated |
| 39 | Student record book, homework/assignments, class attendance, guide teachers and educational tours; group photographs | About → Student Study & Assessment Guidance; Gallery → Prospectus Album | Text summarized; page image added to archive album |
| 40 | Service-learning programme; “Blood Bank” and “Relief Bank” initiatives and their stated aims | About → Service Learning & Social Activities; Gallery → Prospectus Album | Summarized; source page image added |
| 41 | Memory album: principal and vice-principal office photographs, meeting with BGB officials and recognition/award moments | Gallery → Prospectus Album | Original page scan added; identities not inferred beyond printed captions |
| 42 | Memory album: student parliament event, HSC farewell 2025, GIMC sports team, guest reception and Victory Day rally | Gallery → Prospectus Album | Original page scan added; year stated only where printed in the caption |
| 43 | Memory album: Marks Allrounder programme, Career Build Up programme, New Year celebration and college visit | Gallery → Prospectus Album | Original page scan added |
| 44 | Memory album: National Parliament Building visit, Victory rally, assistance to disadvantaged people, college visit and recognition event | Gallery → Prospectus Album | Original page scan added |
| 45 | Memory album: teacher training, tree-planting programme 2026, semester achievement awards, Career Build Up programme and recognition | Gallery → Prospectus Album | Original page scan added; 2026 retained where captioned |
| 46 | Memory album: নবীন বরণ ২০২৫, new building inauguration, Rover team activity, public-awareness activities and student recognition | Gallery → Prospectus Album | Original page scan added; 2025 retained where captioned |
| 47 | Memory album: student recognition programme, District Commissioner reception, Dhaka Education Board secretary recognition, Bangladesh Army reception | Gallery → Prospectus Album | Original page scan added |
| 48 | Memory album: Bangladesh Army college visit, National University Vice-Chancellor reception, guest reception and national programme participation | Gallery → Prospectus Album | Original page scan added |
| 49 | Merit scholarships, GIMC Rover team, Bangladesh Army participation and university/education guests visiting the college | Gallery → Prospectus Album | Original page scan added; no unprinted dates or identities inferred |
| 50 | Founder/guest meetings, humanitarian service, Rover team activities, college visits and support for students facing hardship | Gallery → Prospectus Album | Original page scan added |
| 51 | District science fair, humanitarian service with the Rover team, information olympiad, career programme and New Year event | Gallery → Prospectus Album | Original page scan added; date retained only where captioned |
| 52 | Career Build Up programme, science and technology fair, national disaster service, college visits and Rover team | Gallery → Prospectus Album | Original page scan added; date retained only where captioned |

### Added source images

Nineteen compressed WebP page images are included under `assets/prospectus/`: pages 32–36 and 39–52. These are full-page source scans, not AI-generated or independently attributed portraits. The public gallery captions identify the printed page and describe its broad subject; exact event dates are not inferred when absent. Source scans preserve original photo captions and page context.

### Editorial / verification limitations

- The scanned prospectus pages are low-resolution images. Text was checked visually; unclear personal names, dates and individual photo identities were not invented.
- Pages 35–38 and 49–52 were rendered separately at higher resolution after the initial text extraction omitted their page images; their content is now included.
- Facility descriptions reflect what the prospectus says; current operational status of each facility has not been independently verified.
- The 80% attendance statement is quoted as a prospectus rule and must be confirmed as current before treating it as an active policy.
