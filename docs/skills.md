# Skills

Every candidate was cloned to a temporary folder and its `SKILL.md` and scripts were read before anything was installed.
The installed ones are Markdown only: no scripts, no network calls, no secrets. They live in `.claude/skills/` and are pinned in `skills-lock.json`.

## Installed for this project

| Skill | Source | Why |
|---|---|---|
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance` | `greensock/gsap-skills` (official, MIT) | Current GSAP practice: `matchMedia` for reduced motion, scroll scenes, SVG drawing, performance |
| `arabic-design` | `jamalmohafil/claude-skills` (MIT) | Short checklist for joined script, line height and mixed-direction text. Small author, but the content is correct and has no code |
| `accessibility`, `performance`, `seo` | `addyosmani/web-quality-skills` (MIT) | WCAG 2.2, Core Web Vitals and structured data checks for the hand-over stage |

## Already available

| Skill | Note |
|---|---|
| `frontend-design` | Anthropic's plugin was already active in this session, so it was not installed again |

## Looked at and skipped

| Skill | Reason |
|---|---|
| `gsap-react`, `gsap-frameworks`, `gsap-utils` | No React or Vue here |
| `astrolicious/agent-skills` (Astro) | A thin quick reference at version 0.0.1. Astro is now on version 7, so we use the live documentation |
| `almubarmij/arabic-rtl-best-practices` | A Hebrew guide with words swapped: it tests for locale `he` and suggests a Hebrew font |
| `ibadwi/arabic-rtl-fixer-ai-skill` | For Word and PowerPoint files |
| `anthropics/webapp-testing` | Needs Python Playwright. We use the Node version directly |
| `cloudflare/skills` (`web-perf`) | Needs an extra Chrome DevTools server. Lighthouse covers it |

## Loading

The skill tool did not list the project skills even after a session restart. Their `SKILL.md` files are plain text, so they are read directly from `.claude/skills/` instead.
