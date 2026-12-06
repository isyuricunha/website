# Page improvements audit

A page-by-page pass across effects, UX, accessibility, UI and copy. Every page
shares one coherent "print-process" system and carries a distinct signature
effect inside it. Existing routes, navigation, theme toggle and the back
control are preserved; no page or content was removed.

## Shared print-process system

- `ink-fill`: headings absorb ink left to right, like wet ink on uncoated paper.
- `PrintRoller`: a global riso ink line lays across the top edge as you scroll.
- `print-reveal`: the sheet is pressed into view top-down once per page load.
- `letterpress`: controls sit debossed into the sheet.
- `overprint`: hover shows a two-pass riso misregistration.
- `ink-underline`: links draw an underline like a roller pass.
- `drop-cap`: long-form pages open with a riso initial.
- Running head on every subpage: stamp mark, section label and folio number.
- `prefers-reduced-motion` disables every animation above.

## Per page

| Page | Folio | Signature effect | UX / UI / accessibility / copy |
| --- | --- | --- | --- |
| Home `/` | cover | Ink-bleed headline (SVG turbulence + displacement), grain, drift, generative seal, ghost-riso work plates | Skip link, registration marks, work plate links |
| About `/about` | F. 01 | Ink-fill heading + drop cap | Print column width, running head, letterpress back control |
| Privacy `/privacy` | F. 02 | Ink-fill heading + drop cap | Same print furniture |
| Now `/now` | F. 03 | Ink-fill heading + drop cap | Same print furniture |
| Uses `/uses` | F. 04 | Ink-fill heading + plate images restored | Restored imagery that previously 404'd |
| Contact `/contact` | F. 05 | Letterpress FAQ cards + ink-underline email | Semantic `dl`/`dt`/`dd`, overprint section heads |
| Offline `/offline` | F. 06 | Riso-dot list markers | Reload control and home link |
| Blog list `/blog` | F. 07 | Ink-underline titles + numbered index | Running head, consistent entry rhythm |
| Blog post `/blog/[slug]` | F. 07 | Ink-fill heading + drop cap | Back to blog section, reading-width column |
| Projects list `/projects` | F. 08 | Overprint names + letterpress featured cards | Numbered cards, featured emphasis |
| Project detail `/projects/[slug]` | F. 08 | Ink-fill heading + ink-underline links | Tech list, website and repository links |
| Snippets list `/snippets` and `/snippet` | F. 09 | Ink-underline titles + numbered index + letterpress tag chips | Covers both the plural route and the singular alias |
| Snippet detail `/snippet/[slug]` | F. 09 | Ink-fill heading | Back to snippets section, tag chips |
| Sitemap `/sitemap` | F. 10 | Overprint section links | Grid index, section links |
| Not found `/404` | n/a | Global ink-bleed + registration marks | Localized copy in all 7 locales |

## Verification

- `pnpm build` passes with no type or compile errors.
- Live GET checks return 200 with correct title and folio on every page above.
- Imagery and demo video referenced by MDX now resolve (200) after migrating
  the public asset directory from the previous site.
