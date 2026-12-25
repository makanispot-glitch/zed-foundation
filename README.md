# Zed Foundation website

The bilingual website (Arabic first, English) of مؤسسة زد. Built with [Astro](https://astro.build), TypeScript and GSAP. The result is plain static files.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

```sh
npm install
npm run dev
```

Open <http://localhost:4321/ar/>. The page updates when you save a file.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site while you edit |
| `npm run build` | Checks types, builds into `dist/`, writes the sitemap and security headers, then checks links and content |
| `npm run admin` | The dashboard for programmes, publications and news, at <http://localhost:4330>. `admin.cmd` does the same with a double click |
| `npm run publish:site` | Builds, checks and sends the site to GitHub |
| `npm run admin:test` | Tries the dashboard on a copy of the content |
| `npm run stress` | Fills a copy of the site with 130 entries and looks for anything that breaks, at five widths |
| `npm run preview` | Serves the finished build at <http://localhost:4322/ar/>, the way the real host will |
| `npm run demo` | The site with its sample stories, stamped "Sample", at the same address. For looking at only |
| `npm run og` | Redraws the share images from the home page, while the site is running |
| `npm run design` | Renews the colours, drawings and screenshots in `design-system/`, while the site is running |

## Change the content

Programmes, publications and news are added in the dashboard. The guide, in Arabic: [`docs/dashboard.ar.md`](docs/dashboard.ar.md). The rest is edited in files.

All text is in `src/content/`. Each entry has an Arabic and an English file.

| I want to change | File |
|---|---|
| Phone, email, address, hours, social and form links | `settings/site.json` |
| The home page | `home/ar.json` and `home/en.json` |
| Another page | `pages/<page>/ar.json` and `en.json` |
| A programme or a publication | `programmes/` or `publications/` |

### Add a news story by hand

1. Create `src/content/news/ar/my-story.md` and `src/content/news/en/my-story.md`.
2. Fill in the fields, then write the story below them:

```md
---
translationKey: my-story
slug: my-story
locale: ar
status: published
title: العنوان
summary: سطر أو سطرين
category: announcement
publishDate: 2027-01-15
---

نص الخبر.
```

3. Leave `status: draft` while you are still writing. Drafts never appear on the site.

The newest story comes first, and page 2 appears by itself after nine stories. Add `pinned: true` to keep one story ahead of the others. Stories with `sample: true` are made up to show the design: they appear in `npm run dev` and `npm run demo` only, never in the public build.

The allowed categories and every other field are listed in [`docs/content-model.md`](docs/content-model.md) and `src/content.config.ts`. If something is wrong the build stops and tells you which file.

### Show a project on the market page

Add it to `src/content/projects/projects.json`, once for `ar` and once for `en`. It appears only with `"status": "published"` **and** `"consent": true`. Get the owner's written consent first.

## Design system

The look of the site is the foundation's visual identity. Its rules, colours, fonts, drawings and the brief for the new logo are in [`design-system/`](design-system/README.md). For the foundation's team, in Arabic: [`design-system/START-HERE.ar.md`](design-system/START-HERE.ar.md). AI coding tools are sent there by [`AGENTS.md`](AGENTS.md).

## Publish on GitHub Pages

The button "ارفع على الإنترنت" in the dashboard, or `npm run publish:site`. It sends a copy to the `main` branch of `origin`, and `.github/workflows/pages.yml` builds the site there. Nobody commits to that branch by hand.

The repository is public, so the copy leaves out drafts, `docs/source-content/`, `docs/content-audit.md` and `docs/missing-content.md`: see `scripts/publish.mjs`. A link here to one of those files works on the foundation's computer only.

For a domain of your own: repository **Settings > Pages > Custom domain**. Nothing changes in the code.

## Publish on Cloudflare instead

The setup for Cloudflare Workers static assets is in `wrangler.jsonc`.

1. Put the code on GitHub.
2. In the Cloudflare dashboard open **Workers & Pages**, create a Worker and connect the repository.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
4. Add the build variable `SITE_URL` with the final address, such as `https://example.org`.
5. Add your domain under the Worker's **Domains** settings.

`SITE_URL` is the only place where the address is set.

## More

- [`docs/missing-content.md`](docs/missing-content.md): what the site still needs from the foundation
- [`docs/content-model.md`](docs/content-model.md): fields, and how the dashboard works
- [`docs/decisions.md`](docs/decisions.md): what was decided and why
