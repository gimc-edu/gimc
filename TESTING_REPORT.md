# GIMC Website Testing Report

**Update date:** 3 December 2026

## Prospectus pages 25–52 update

- Reviewed all source pages 25–52 visually from the supplied 52-page PDF; pages 35–38 and 49–52 required separate high-resolution rendering because the first file preview omitted their page images.
- Added attendance, discipline, uniform, ID-card, classroom conduct, study guidance, practical/lab work, student support, campus transport, library, examination centre, prayer space, convention centre, sports and service-learning summaries to `index.html`.
- Added campus facility source scans for prospectus pages 32–34.
- Added the memory-album page scans for prospectus pages 39–52 with page-specific captions and no invented dates/identities.
- Added direct-jump navigation for the new About subsections and the prospectus album.
- Compressed 19 source page images to WebP; total asset footprint is checked in the release package.
- Updated `CONTENT_MIGRATION_REPORT.md` with page-by-page status and limitations.

## Automated checks

- HTML parsed successfully with BeautifulSoup.
- All local image references in `index.html` resolve to files in the project.
- JavaScript syntax checks are run for the project's local JS files (see release notes).
- ZIP integrity check is run after packaging.

## Not tested / external dependencies

- Supabase authentication, database writes, storage uploads and RLS require the college's own Supabase project and credentials; no live backend test is claimed.
- GitHub Pages deployment and live domain behavior were not tested from this local package.
- The prospectus is a low-resolution scan; uncertain small-print wording and exact individual identities were not guessed.
- Current operation of the facilities and current applicability of the prospectus rules require college confirmation.
