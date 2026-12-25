# Type

Two families, both free (SIL Open Font License), both cover Arabic and Latin. Files are in [`fonts/`](fonts/), with a ready `fonts.css`.

| | Lalezar | Vazirmatn |
|---|---|---|
| Token | `--font-sign` | `--font-text` |
| Job | The sign painter: headings, names on signs, big numbers | Everything that is read: text, buttons, forms, captions |
| Weights | One, 400. **Never set it bold**: the browser would fake it | 500 text, 600 leads, 700 links and labels, 800 buttons |
| Smallest | 20 px (`1.25rem`) | 16 px (`1rem`) |

No third font. No italics. Never use weights 100 to 400 of Vazirmatn: on saturated paint they get lost.

## Sizes

They grow with the screen between the two ends. Values are in `tokens.css`.

| Token | Phone to wide screen | For |
|---|---|---|
| `--t-small` | 16 px | Dates, notes. Nothing is smaller |
| `--t-body` | 17 to 19 px | Text |
| `--t-lead` | 19 to 24 px | The sentence under a title |
| `--t-sign-s` | 24 to 32 px | Small signs, titles of items |
| `--t-sign-m` | 32 to 48 px | Titles of parts |
| `--t-sign-l` | 42 to 84 px | Section titles |
| `--t-sign-xl` | 50 to 128 px | The name of a page |

A painted sign may instead size its letters to its board, with container units: `font-size: min(15cqi, 13svh)` on a board with `container-type: inline-size`.

**Contrast of scale.** On a page, poster or post, the main lettering is at least four times the size of the reading text. Two sizes and one jump beat five sizes close together.

**Line height.** Arabic: signs 1.25 (`--lh-sign`), text 1.75 (`--lh-text`). English: signs 1.06, text 1.6; an English title of two or more lines on a sign may go down to 0.98. Arabic below 1.2 cuts dots and tails.

**Line length.** Leads up to about 22rem, text up to `--read` (42rem).

## Lettering on objects

- **Painted flat:** one colour on a board. The usual case.
- **Cut out, with thickness:** two or three hard steps down and to the left, in the darker step of the board or of the letter: `text-shadow: -0.022em 0.022em 0 var(--red-d), -0.044em 0.044em 0 var(--red-d)`. For one main title per page, not for text.
- A sign may tilt by 1 to 4 degrees when it hangs from something. Never type on a curve.
- Emphasis inside a title comes from the board and the size, never from colouring one word.
- `text-wrap: balance` on titles and `pretty` on text. No word alone on the last line of a sign.
- Underlines are painted: 3 px thick, 0.4em below, in orange; 6 px on hover.

## Arabic

- No `letter-spacing`, ever. It breaks the joins between the letters. No kashida stretching to fill a line.
- Never split a word into letters for an animation, and never put a colour, a mask or a box on part of a word.
- Lines start at the right. Centre only the words on a sign.
- Digits are Western (12259, 9:00).
- Phone numbers, emails and Latin words inside Arabic go in `<span class="ltr">`, so they do not flip.
- Diacritics only where the word could be misread: خبّط، يتعلّم.
- Design with the real Arabic words. If they do not fit, change the board, not the letters.

## English

- The same two families. Lines run about 20% longer, so signs must wrap or scale; try the English at 320 px.
- Sentence case everywhere: "Three doors. One is yours." No capitals for whole words.
- Curly apostrophes (’).

## In an image model or a design tool

Install the fonts from `fonts/` (convert WOFF2 to TTF, or download Lalezar and Vazirmatn from Google Fonts). Never let an image model draw the Arabic words: leave the board empty and set the text yourself.
