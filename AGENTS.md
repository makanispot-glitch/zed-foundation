# Zed Foundation website

Bilingual (Arabic first, English) static site of مؤسسة زد, an Egyptian nonprofit that helps people start and grow small businesses. Astro 7, TypeScript, plain CSS, GSAP. No framework, no Tailwind.

## Before you change anything people can see or read

Read [`design-system/README.md`](design-system/README.md) and the files it names for your task. The client has adopted this look as the foundation's identity: new work must look as if the same hand made it. When you finish, answer `design-system/checklist.md` about your own work.

## Commands

| | |
|---|---|
| `npm run dev` | Edit at <http://localhost:4321/ar/>, sample stories included |
| `npx astro check` | Types. Must show 0 errors |
| `npm run build` | The public build into `dist/`, with every check |
| `npm run preview` | Serves `dist/` at <http://localhost:4322/ar/> |
| `npm run admin` | The dashboard at <http://localhost:4330>. It writes `src/content/{programmes,publications,news}` |
| `npm run admin:test`, `npm run stress` | Run both after changing the dashboard, a card, a list or a schema |
| `npm run publish:site` | Sends the public copy to GitHub, only when the foundation asks. Never `git push`: our own history holds private files |
| `npm run demo` | The same with the stamped sample stories, from `.demo/` |
| `npm run design` | Rebuilds the generated half of `design-system/` from the running site |

`node scripts/shots.mjs` takes screenshots and reports sideways scroll and console errors; its options are at the top of the file.

## Where things live

- `src/content/`: every word a visitor reads, once in Arabic and once in English. Fields: `docs/content-model.md`, `src/content.config.ts`.
- `admin/`: the dashboard, plain Node and a plain page, never part of the public site. See `docs/content-model.md`.
- `src/i18n/ui.ts`: short interface words.
- `src/lib/content/`: the only door to the content. Pages and components never import `astro:content`.
- `src/pages/[locale]/`: thin pages that read content and pass it down as props.
- `src/components/<page>/`, `src/components/site/` (header, footer), `src/components/art/` (drawings).
- `src/styles/tokens.css`: the only source of colours, sizes and timings.
- `docs/decisions.md`: what was decided and why. Add a line when you decide something.

## Never break these

1. No invented facts, names, numbers, partners, quotes or dates. Missing information stays out and goes on the list in `docs/missing-content.md`.
2. No donate button and no way to pay until the foundation confirms its fundraising licence.
3. The foundation's old web address was stolen. Never write it in any file, link to it or open it. `scripts/verify.mjs` checks for it.
4. Sample stories have `sample: true`, show the stamp and carry `data-sample`. They never reach the public build.
5. No visible words inside components. Every text exists in both languages, with the same sections and headings in the same order.
6. Arabic: no `letter-spacing`, no split words, logical CSS properties, `<span class="ltr">` around phones, emails and Latin words.
7. The page is complete without motion and without JavaScript. New motion goes through `scene()` in `src/scripts/motion.ts`; animate `transform` and `opacity` only.
8. WCAG 2.2 AA: contrast, 44 px targets, visible focus, keyboard, nothing on hover only. No sideways scroll at 320 px.
9. No outside services on the page: no Google Fonts, trackers, chat widgets, or maps and forms that load by themselves.
10. A person's name, photo or story only with written consent. `projects` entries need `"consent": true`.
11. No new dependencies without asking.

## Finishing

Look at your work in a browser at 360, 768 and 1440 px, in both languages, moving and with reduced motion. Then `npm run build` must finish without a problem. Comments in code are short, plain English.
