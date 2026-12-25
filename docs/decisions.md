# Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-24 | The hijacked domain is never written in this repository. Docs call it "the old domain" | A search for it must return nothing |
| 2026-12-24 | Google Fonts, trackers, chat widgets and automatic map or form embeds are not used | Privacy rule in the brief |
| 2026-12-24 | Gallery photos and publication covers are not reused | Unknown origin and consent; old domain and WEF artwork on the covers |
| 2026-12-24 | A temporary logo (`src/components/TempLogo.astro`, `public/favicon.svg`) stands in for the real one | The foundation is renewing its logo and asked for a stand-in in the current colours. One component and one file to swap |
| 2026-12-24 | Posters, vision, mission and structure icons and gallery images are redrawn as our own illustrations | Approved by the foundation. The originals are low quality |
| 2026-12-24 | The structure and layouts of the old site are not kept | The foundation asked for a fresh, modern design. The brief's facts and content rules still apply |
| 2026-12-24 | `compressHTML: true` in Astro | Astro 7 removes spaces between inline elements by default, which joins Arabic words |
| 2026-12-24 | TypeScript 6, not 7 | `@astrojs/check` does not support 7 yet |
| 2026-12-24 | Cloudflare Workers static assets, not Pages | Cloudflare's own guidance recommends Workers for new projects, and an API can be added later in the same project |
| 2026-12-24 | Plain CSS with design tokens, no Tailwind | The look is custom and illustrated, RTL works through logical properties, and there is no utility layer to fight |
| 2026-12-24 | Direction 3 deals its sheets at scroll positions instead of scrubbing them | It guarantees that no heading rests half covered. Only a slight drift of the pile follows the scroll |
| 2026-12-24 | Direction 1, "ارفع الباب", is the design of the site | Chosen by the foundation. The three drafts remain in git under the tag `directions-review` |
| 2026-12-24 | No stop after the home page | The foundation asked for the whole site in one go, then a local preview |
| 2026-12-24 | Two additions to the brief: "ادعم مشروع" (`/back-a-project/`) and jobs on `/get-involved/` | Asked for by the foundation. The market shows kinds of business, clearly labelled, and "coming soon"; there is no donate button, because the licence is not confirmed |
| 2026-12-24 | Colloquial Egyptian Arabic across the site | The foundation likes it, and it is the tone of the "خطوة بيزنس" page |
| 2026-12-24 | Contact details live in `src/content/settings/site.json` | One settings file that a dashboard can edit |
| 2026-12-24 | The security policy is a real header written after the build, with a hash for each inline script | `frame-ancestors` does not work in a meta tag |
| 2026-12-25 | Scenes below the first screen are set up one at a time while the browser is idle | It cut the freeze while the home page loads by about two thirds. `content-visibility` was tried and made it worse |
| 2026-12-25 | The footer has a striped awning across the page and an orange sunset | The foundation could not tell it from the page above: both were teal. No other field uses either |
| 2026-12-25 | This look is the foundation's visual identity, kept in `design-system/` with `AGENTS.md` at the root | Asked for by the foundation, so that any later work, by a person or a model, matches |
| 2026-12-25 | The headline strip stands at the foot of the first screen, inside the hero | It is seen at once, as on television, and leaves with the camera. It is the one allowed endless loop because it has a pause button and stops by itself |
| 2026-12-25 | Nine stories to a news page, static pages for each kind | No script or server is needed, and every page has an address |
| 2026-12-25 | A story without a photo gets a drawing by its place among its kind | A choice by slug put the same drawing side by side |
| 2026-12-25 | Sample stories only in `npm run dev` and `npm run demo` | The foundation wants to see the design; nothing invented may be published. `verify.mjs` stops a public build that shows one |
| 2026-12-25 | The dashboard runs on the foundation's own computer and writes the content files | There is no hosting yet. No password, database or cost, and an online one can later write the same files |
| 2026-12-25 | An entry is published in both languages or not at all; a draft may be Arabic only | Every page has a twin. The dashboard gives a ready translation request to paste into any AI tool |
| 2026-12-25 | Photo albums and publication files stay on Google Drive or Facebook, and the site only links to them | Asked for by the foundation, to keep the site light. One picture for each entry is allowed, made small, with a consent line |
| 2026-12-25 | Six standard cover drawings in five colours for publications without a picture | Asked for by the foundation. The site picks one by kind when nobody chooses |
| 2026-12-25 | Numbered pages for publications and programmes, and the filter of the bookcase is links | Long lists stay light and need no script, as in the news |
| 2026-12-25 | The foundation's own logo is used as drawn, traced to vector, with our orange and green and a small version | The foundation preferred it to a redrawing in our style. Rules in `design-system/logo.md` |
| 2026-12-25 | Hosted on GitHub Pages from a public repository, built there by a workflow | Asked for by the foundation: free, with a public address. `SITE_URL` may have a path, so a domain of our own needs no change in the code. Pages cannot send our security headers; the file for Cloudflare stays |
| 2026-12-25 | `scripts/publish.mjs` makes the public copy, with a history of its own | The repository is public. Drafts, photos of people without confirmed consent, internal notes and the private email of the commits stay on the computer |

## Progress

- [x] Step 1: audit (`content-audit.md`, `source-content/`, `missing-content.md`)
- [x] Step 2: skills chosen, reviewed and installed (`skills.md`). They do not show up in the Skill tool, so their files are read directly
- [x] Step 3: three design directions. Direction 1 chosen
- [x] Step 4: design system (now in `../design-system/`), content model (`content-model.md`)
- [x] Step 5: home page in both languages
- [x] Step 6: inner pages
- [x] Step 7: tests, fixes, hand-over with a local preview
- [ ] After the first deployment: run Lighthouse again on the real address, and try Safari, Firefox, a real phone and a screen reader
