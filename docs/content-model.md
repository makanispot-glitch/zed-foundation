# Content model

Everything a visitor reads lives in `src/content/`. Schemas are in `src/content.config.ts`: a wrong or missing field stops the build and names the file.
Pages read content only through `src/lib/content/`. They never import `astro:content`.

## Fields every entry shares

| Field | Required | Notes |
|---|---|---|
| `id` | automatic | The file path, such as `ar/education` |
| `translationKey` | yes | The same value in the Arabic and English files of one entry |
| `slug` | yes | The address, in lowercase English, the same in both languages |
| `locale` | yes | `ar` or `en` |
| `status` | no | `draft` (default) or `published`. Drafts never reach the site |
| `title`, `summary` | yes | |
| body | no | Markdown under the fields |
| `category` | yes | Each collection has its own list |
| `order` | no | Lower comes first |
| `cover` | no | `src` and `alt`. Without it the site draws a cover |
| `publishDate`, `updatedDate` | news: yes | |
| `added` | no | The time the dashboard made the entry. It settles the order of entries of one day |
| `links` | no | At most 8 outside links: `kind` (file, photos, facebook, video, website, form, other), `url` and `label`. The page shows them as street-name plates |
| `seo` | no | `title` and `description`, when they should differ |

## Collections

| Collection | Where | Extra fields | Today |
|---|---|---|---|
| `news` | `news/{ar,en}/*.md` | `pinned` (stays first until it is taken off), `sample` (made up, stamped, never in the public build) | 12 samples, no real story yet |
| `publications` | `publications/{ar,en}/*.md` | `pinned`, `shortTitle`, `source`, `coverArt` and `coverPaint` (a standard cover). The site offers "request a copy" until there is a link of kind `file` | 3 |
| `programmes` | `programmes/{ar,en}/*.md` | `state` (running, done), `highlights`, `glossary`, `link` | 2 |
| `opportunities` | `opportunities/{ar,en}/*.md` | | 4 volunteer roles and partnership |
| `jobs` | `jobs/jobs.json` | `location`, `closes`, `applyUrl` | Empty. The page says there are no open jobs |
| `projects` | `projects/projects.json` | `owner`, `area`, `needs`, `stage`, `consent` | Empty. The market shows "coming soon" |
| `team`, `partners`, `impact`, `faqs` | `<name>/<name>.json` | `role`; `url`; `value`, `unit`, `source`, `asOf` | Empty, so nothing is shown |
| `home` | `home/{ar,en}.json` | Copy of the home page | |
| `pages` | `pages/<page>/{ar,en}.json` | Copy of each inner page | |

News: the categories are `news`, `announcement`, `event` and `story`. Pinned stories come first, then the newest. Nine stories make a page (`NEWS_PER_PAGE`), and the next one opens page 2 by itself: `/news/page/2/`. Each kind has its own pages too: `/news/type/event/`. The newest six run on the home page strip. Without a photo a story gets a drawing for its kind.

Publications: the first page holds 11 and the others 12. The kinds are `guide`, `reading`, `research`, `policy`, `report` and `booklet`, each with its own pages. The front of a book is its picture, or the standard cover that was chosen, or one that the site picks by its kind.

Programmes: the first page has two big rooms and nine doors, the others nine doors. The kinds are `training`, `campaign`, `project` and `support`. The home page shows five and a link to the rest.

The lists of choices and the longest lengths are in `src/lib/content/options.ts`. The site and the dashboard read the same file.

`projects` has one extra lock: an entry without `"consent": true` is never shown, whatever its status.

Contact details, social links and form links are in one file: `settings/site.json`.

## The dashboard

`npm run admin`, or a double click on `admin.cmd`. How to use it, in Arabic: `docs/dashboard.ar.md`.

- `admin/server.mjs` listens to this computer only, serves the form and runs the site beside it. It has no password for that reason: never open it to a network.
- `admin/store.mjs` checks an entry with the schemas of the site and writes both Markdown files. Deleted entries, and pictures that no page shows any more, go to `.trash/`. Pictures are made small in the browser and go to `public/media/`.
- `admin/ui/` is the form. `npm run admin:test` uses it as a person does, on a copy of the content. `npm run stress` fills the site with 130 entries and looks for anything that breaks.

It covers programmes, publications and news. The other collections are still edited as files.

## An online dashboard later

The files stay the source. Either a Git-based editor (Sveltia CMS, Decap or Keystatic) edits them and each save builds the site, or the store writes through the GitHub API behind a login. Pages and components stay as they are.
