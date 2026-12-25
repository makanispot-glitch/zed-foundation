# Logo

The foundation's own logo: a Z made of a sun, a bar, a leaf and half a gear. The foundation chose to keep its drawing as supplied, so **do not redraw it, add shading or change its proportions**. It is flat on purpose, also beside our two-tone drawings.

What was changed for the site, and nothing else: the picture became clean vector shapes, the two oranges became our one `--orange`, the green became `--green`, and a small version has seven wider rays instead of ten fine ones.

Files are in [`logo/`](logo/). Each is a square of 1024 with the mark 864 high in the middle.

| Ground | File | Body | Leaf |
|---|---|---|---|
| White, mint | `zed-mark.svg` | `#ff7a1a` | `#3f9b45` |
| Teal, deep | `zed-mark-on-dark.svg` | `#ff7a1a` | `#d9f0e6` |
| Orange | `zed-mark-on-orange.svg` | `#08292c` | `#ffffff` |
| Yellow, wood | `zed-mark-on-yellow.svg` | `#08292c` | `#2d7633` |
| Red, photos | `zed-mark-white.svg` | `#ffffff` | `#ffffff` |
| One-colour print | `zed-mark-deep.svg` | `#08292c` | `#08292c` |

- Under 64 px of height use the `zed-mark-small…` files. Not under 24 px, except the browser icon.
- Clear space on every side: the height of the Z's top bar.
- The name beside it is مؤسسة زد or Zed Foundation in Lalezar, one colour. The mark stands on the side where reading starts.
- Never mirror it, tilt it, outline it, or put orange on orange, red or yellow.
- On the site it is `src/components/site/Logo.astro`; the header picks the colours from the page's `sky`.
