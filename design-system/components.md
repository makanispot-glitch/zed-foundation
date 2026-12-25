# Components

Each one is a thing from the street. The code named here is the exact source; the values below let you rebuild it elsewhere. Colours, sizes and timings are tokens from [`tokens.css`](tokens.css).

## Plate button

An enamel plate that gives when pressed. `.plate` in `src/styles/base.css`.

```css
.plate {
  display: inline-grid; place-items: center;
  min-block-size: 3rem;                /* 3.3rem from 60rem */
  padding: 0.35rem 1.25rem 0.45rem;    /* sides 1.5rem from 60rem */
  border: 0; border-radius: 0.35rem;
  background: #ff7a1a; color: #08292c;
  box-shadow: 0 5px 0 #c24f04;
  font: 800 1.0625rem/1.5 'Vazirmatn Variable';
  text-decoration: none;
  transition: transform 0.14s, box-shadow 0.14s;
}
.plate:hover  { transform: translateY(2px); box-shadow: 0 3px 0 #c24f04; }
.plate:active { transform: translateY(5px); box-shadow: 0 0 0 #c24f04; }
```

| Kind | Face / edge / words | When |
|---|---|---|
| plain | orange / orange-d / deep | The main action, once per section |
| `.pale` | white / mint-x / deep | The second action beside it |
| `.sun` | yellow / red-d / deep | On red |
| `.teal` | teal / deep-d / white | On orange, yellow or mint fields |

At most two together. No icons or arrows inside. An orange plate never lies on an orange field.

## Line link

`.line`: 700 weight, 3 px orange underline 0.4em below the words, 6 px on hover, at least 2.75rem high. For everything that is not the main action.

## Sign

Any board with words: `background` + `0 8px 0` edge + `-8px 16px 0` shadow on the wall, and often a painted line inside the edge (`inset: 7px; border: 3px solid var(--yellow); border-radius: 3px`). Square corners. It is fixed by something you can see: chains (`art/Chain.astro`), pegs, a nail with a string, screws, an iron arm.

**Enamel plate** (`home/EnamelPlate.astro`), for official facts such as the registration number and the opening hours: round corners 0.7 to 1.1rem, a painted rim, screws, one chip that shows iron and rust. The dome of its face is three hard steps, brightest at the upper right.

**Kind label** (news, publications): white on red, 700, a flat rectangle, tilted 1.5 degrees at most. It is a strip of paper, not a pill.

## Shutter

The signature. `art/Shutter.astro`, moved by `art/shutter.ts`. From top to bottom:

1. Box: 1.5 to 3.6rem high, a little wider than the opening, `linear-gradient(#2b848d 0 9%, #0c4f55 9% 70%, #083b40 70%)`, edge `0 5px 0 #041719`, two bolts at each end.
2. Slats: each has a lit shoulder (top 16%), the face, a shaded belly (58 to 84%) and a dark gap (from 84%).
3. Bottom bar with two white-d pull handles, and sometimes an open padlock hanging from one.
4. Behind it: yellow light, an orange floor, two or three goods.

`lift` runs from 0 (shut) to 1 (rolled up). Shut means "not yet", a third open means "come and look", fully open means "this is for you". A painted picture on it (`paint="sun"`) is cut by the slats and rolls up with them. The same slat works as a list row: footer links, the phone menu.

## Awning

Stripes of two paints, white with red, orange or green. Each stripe ends in a round scallop in the **darker step** of its own colour. `art/Awning.astro` and `art/MarketAwning.astro` slope from the wall; the footer has the flat one.

Only over a shop, a stall or a café. Red and white over the whole width of the page is kept for the footer.

## Header

`site/Header.astro`, placed by `layouts/Base.astro`. Give `Base` the colour of the first field as `sky`, and `dark` when that field is dark, so that the header's letters turn white. The first section needs `padding-block-start` of at least `var(--head)`. It lies on the first field without a background of its own, and comes back as a steel box when the reader scrolls up. The current page has a brush stroke under its name. On phones the menu is a shutter that rolls down out of the box, one link per slat.

**Language plate** (`site/LangPlate.astro`): a small enamel plate on a nail, painted on both sides, that opens the same place of the same page in the other language. It works because both languages have the same sections and headings in the same order. Keep it so.

**Page turn** (`site/PageTurn.astro`, in `<head>`): steel runs up between pages, the page flips like the plate between languages.

## Footer

`site/Footer.astro`, closing time. It must read as the end of the page at first sight, so three things in it appear nowhere else:

- a red and white awning across the full width;
- the only sunset of the site: hard bands `--orange-m`, `--orange`, `#ff9229`, `#ffab3d`, with a white and yellow sun;
- three shops with their shutters nearly down, each slat a link.

Then the foundation's teal wall with the contact details and a hanging hours board, the pavement and kerb, and on the asphalt the full name, the copyright line and the registration number. The section above it must not end in orange or in an awning.

## Headline strip

`home/Ticker.astro`, on the home page only: a lit board in a steel box, with a red enamel label at the reading start that leads to the news, headlines in `--glow` Lalezar on `--deep-d`, small suns between them, and a round stop button at the end. It runs along the reading direction at 55 px a second, stands still under the pointer or keyboard focus, and without motion it is a row that scrolls by hand. It disappears when there is no news.

## News

`components/news/`, copy in `src/content/pages/news/`.

- **Stand** (`FrontPage.astro`): a teal shed. The masthead hangs from a rail, the kinds of story stand as folded papers in a wooden rack (`KindRack.astro`), and the stories hang on lines below. Newest first; a `pinned` story stays ahead until it is unpinned.
- **Card** (`NewsCard.astro`): one sheet of paper on two pegs. Always in this order: picture, kind and date, title, summary. The whole sheet is the link, and a corner lifts on hover and focus. The kind chooses the paper:

| Kind | Paper | Title |
|---|---|---|
| خبر, news | white | deep |
| إعلان, announcement | yellow | deep |
| فعالية, event | mint | deep |
| حكاية, story | deep | yellow |

- **Picture:** the story's own photo, with `alt` text. Without one the site draws a cover (`art/NewsCover.astro`): three drawings for each kind in four or five paint sets, chosen so that neighbours differ.
- **Arrangement** (`layout.ts`): the first story of page 1 is the lead. The others take thirds, halves or the full width so that no number of stories leaves a hole. Never fix a number of cards by hand.
- **Pager** (`site/Pager.astro`): enamel house numbers, the current one bigger, white with red, and a yellow street sign at each end for الأحدث and الأقدم. Nine stories to a page; a tenth makes page 2 by itself. The bookcase and the programmes use the same one: set `--wall` to the field behind it.
- **Outside links** (`site/OutLinks.astro`): enamel street-name plates, dark teal with a white line, the name of the place in Lalezar and the host under it. Never a row of round icons.
- **Standard covers** (`art/covers/StandardCover.astro`): six drawings (open book, shop, crates, signpost, desk, tea chairs) in five paints. The title is real text and always ends above the drawing.
- **Sample stamp** (`SampleStamp.astro`): a tilted rubber stamp on every made-up story, with `data-sample`. The public build refuses to publish a page that has one.
- **No news:** the printing press (`PressHall.astro`) prints an empty front page.

## Form fields

There is one so far: the name tape on the apron (`get-involved/YourApron.astro`). A field is a white strip fixed to something, with its label above it in words, letters of at least 16 px, a height of at least 2.75rem and the focus rings of [colour.md](colour.md). No floating labels, and no placeholder in place of a label.

## Making a new one

1. Find the street object that does this job in real life. A pager is house numbers, a menu is a shutter.
2. Build it from these edges, shadows and paints.
3. Draw all its states: resting, hover, focus, pressed, current, empty, closed.
4. Put it in `src/components/<page>/`, with its styles inside it and its script beside it. Text comes in as props from `src/lib/content`.
5. Add it here.
