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

## Round two: new signatures

A second page-by-page pass. Every page keeps its round-one furniture and
gains a new signature effect of its own, none repeated across the site. All
effects keep the base state visible, so no-JavaScript and reduced-motion
environments read normally.

| Page | New signature | UX / UI / accessibility / copy |
| --- | --- | --- |
| Home `/` | Split-fountain ink: the name is pulled from a live two-ink roller that churns and pans with the pointer | Home copy localized in all 7 locales (new `home` namespace); nav links no longer wrap mid-label |
| About `/about` | Blind emboss: section headings sit as a relief pressed into the sheet and take ink on hover | MDX body wrapper gains the `mdx-body` class its styles were scoped to, restoring the intended plate border on imagery |
| Privacy `/privacy` | Fine-print loupe: a lens follows the pointer over the policy and magnifies the print in place | Skipped for coarse pointers and reduced motion; the duplicated lens layer is `aria-hidden` |
| Now `/now` | Rubber-stamp press: entries stamp into the sheet as they scroll into view, settling with a dry-ink bounce | - |
| Uses `/uses` | CMYK plate separation: gear names and plates break into process-color halftone copies on hover, then snap back into register | Soft-light blend keeps the dots readable over photos in both themes |
| Contact `/contact` | Airmail envelope: the direct channel sits on an envelope card with diagonal stripes, a perforation and a return block; a dated postmark stamps over the address | Copy button with accessible live-region feedback; `contact.copy` localized in all 7 locales |
| Offline `/offline` | Perforated tear: pressing reload tears a stub off the sheet before reloading | Reduced motion reloads immediately |
| Blog list `/blog` | Sheet stack: entries enter like sheets placed on a pile and lift with a shadow on hover; the folio takes ink | - |
| Blog post `/blog/[slug]` | Page turn: the article opens like a page off the spine | - |
| Projects list `/projects` | Cyanotype: cards rest as blueprints and develop into full ink on hover or keyboard focus | - |
| Project detail `/projects/[slug]` | Sticker peel: tech chips carry a folded corner that lifts on hover | - |
| Snippets list `/snippets` and `/snippet` | Card drawer: entries sit under a drawer lip and pull out on load, lifting on hover | - |
| Snippet detail `/snippet/[slug]` | Carbon copy: code carries a faint offset ghost, like the second sheet of carbon paper, that snaps into register on hover | - |
| Sitemap `/sitemap` | Route map: a transit line draws down the page and station dots stamp in as the line reaches them | - |
| Not found `/404` | Paper shredder: the missing path lands in a strip bar and falls apart in vertical cuts | Quick links to the main sections; the path is kept in a visually hidden label |

## Verification (round two)

- `pnpm build` passes with no type or compile errors (606 static pages).
- Every page captured in the browser in both themes; interactions that
  require a live pointer (`:hover` states) are verified through computed
  styles and a pixel-level paint check of the rendered layers.
- The pointer-following loupe and the postmark run on JS events and were
  verified live in the browser; the stamp reveal and the paper shredder
  were verified through their DOM state over time.
- The unused `reload-button` component remains in the tree untouched;
  only the offline page switched to the tear reload.
