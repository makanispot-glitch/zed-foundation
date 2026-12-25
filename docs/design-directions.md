# Design directions

Three different ideas for the same foundation. Each is a real, animated Arabic hero plus one section, at `/directions/1/`, `/directions/2/` and `/directions/3/`.
Drafts only: they are marked `noindex` and are removed once one is chosen.

## Rules for every direction

**Bar.** Modern, warm, confident, human. The people we serve are owners and makers. It must not look like a template or like the other two directions.

**Never:** centred hero over a gradient; rows of identical cards; glass panels; blobs; emoji; the same fade-up on everything; hands holding plants; hearts; pity; a cream background with serif type; near-black with one neon accent; small label above every heading; one coloured word inside a headline; arrows stuck on every link; one soft grey shadow on everything.

**Arabic.** Never split words into letters. Never use `letter-spacing`. Line height at least 1.25 for display and 1.7 for text. Wrap phone numbers, emails and Latin words in `<span class="ltr">`. Use Western digits. Logical CSS properties only (`inset-inline`, `margin-inline`), except inside SVG drawings.

**Motion.** Mostly `transform` and `opacity`. No scroll hijacking and no smooth-scroll library: use native `position: sticky` with GSAP ScrollTrigger scrub, not pinning. Put everything inside `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`. One orchestrated load moment, one scroll moment, and small responses to hover and focus. No endless loops, except at most one tiny ambient detail that stops off screen.

**Static truth.** The HTML and CSS without JavaScript must show the finished, composed state. JavaScript sets the "before" state, and only when motion is allowed. With reduced motion or no JavaScript, sticky scenes collapse into a normal, well laid out section with no empty scroll space.

**Quality.** Design at 360 px first, then 768, 1024, 1440, 1920. No horizontal scroll. WCAG 2.2 AA contrast (white on orange fails, use dark ink on orange). Visible focus. Targets at least 44 px. One `h1`. Decorative SVG is `aria-hidden`. All text is real HTML text, not SVG text, unless it is decorative and repeated in HTML.

**Truth.** No invented numbers, names, partners, prices, dates, testimonials or promises of money. Nothing that looks like a real government document or seal. No donate button. No stock or generated photos.

**Draft chrome.** Header with the temporary logo (`~/components/TempLogo.astro`), the short name "مؤسسة زد", nav (عن زد، بنعمل إيه، البرامج، الإصدارات، شارك معانا), an "English" link and one button "اطلب دعم". Header links point to `#main` for now, the button to `#next`. On mobile the nav becomes a real, working menu button. After the section, a short closing strip with the registration line. Leave 6rem of free space at the very bottom for the switcher bar. The switcher covers the bottom centre of the viewport (about 60 px high), so keep hero buttons clear of it at 360×740 and 1440×860.

---

## 1. ارفع الباب (Raise the shutter)

**Idea.** The site is an Egyptian street. Every opportunity is a shop whose corrugated steel shutter (باب صاج) goes up.

**World.** Flat, bold, geometric street elevation, seen straight on, like a cut-paper stage set. Real Cairo details: shutter box and side rails, ridged slats, pull handle, padlock, striped awning, hand-painted fascia sign, crates of fruit, a hanging scale, a bare bulb, a balcony with washing, an air conditioner, a cat asleep on a crate. Solid shapes with one darker shade for depth. No outlines around everything, no gradients except the light spilling from the shop.

**Palette.** Shutter teal `#0c4f55`, deep `#08292c`, sun orange `#ff7a1a`, sun yellow `#ffc533`, mint wall `#d9f0e6`, brick red `#c8371f`, white. Fields of saturated colour, not white space with accents.

**Type.** Lalezar (`@fontsource/lalezar`) for headings: it feels like hand-painted shop signs. Vazirmatn Variable for text.

**Hero.** The shopfront fills the first screen and *is* the layout. The `h1` is painted large on the fascia sign above the opening, always visible. The lead and the two buttons sit on the building or the pavement, never hidden by the shutter. On load, the shutter rattles up by about a third: light spills out and the bottom of the shop appears. Then scrolling raises it fully while we move gently in through the door, until the warm inside of the shop fills the screen and becomes the ground of the next section. That entry is the signature moment.

**Section.** Three doors on one street, for the three routes. They are three different buildings with different widths, heights and states, standing on one shared pavement: (1) a shut shutter with light under it, for someone with no idea yet; (2) an open shop whose sign hangs from one chain, for a business with a problem; (3) a home doorway and window with a sewing machine inside, for a family. Text sits on the architecture. Doors respond to scroll, hover and focus by opening a little further. On mobile, one building after another down the street, each with its own silhouette.

**Copy.**
- h1: مشروعك يستاهل باب يتفتح
- lead: بنساعدك تبدأ مشروع صغير، أو تحل مشكلة في مشروعك القايم، خطوة بخطوة لحد ما يبقى رسمي ويكبر.
- buttons: "اختار بابك" to `#next`; "كلّمنا على واتساب" to `site.whatsapp`
- h2 (id `next` on the section): تلات أبواب، وواحد منهم بابك
- intro: مش لازم تكون جاهز. اختار الحالة الأقرب ليك، ونبدأ منها.
- Route 1: **لسه معنديش فكرة**. لمين: عايز تبدأ ومش عارف منين، أو دي أول مرة تدخل السوق. وبعدين: نقابلك ونعرف مهاراتك، نقترح أفكار تناسبك وتناسب سوقك، ونجهّز معاك دراسة جدوى. Link: "ابعت طلبك" to `site.forms.support`
- Route 2: **عندي مشروع وفيه مشكلة**. لمين: مشروعك شغال، بس الإدارة أو التسويق أو الحسابات أو الورق القانوني واقفين في طريقك. وبعدين: نسمع المشكلة، ونوصّلك بمتخصص، ونشتغل معاك على حل عملي. Link: "احكيلنا المشكلة" to `site.forms.support`
- Route 3: **بيت من غير دخل**. لمين: أسرة مالهاش مصدر دخل ثابت وعايزة تعتمد على نفسها. وبعدين: ندرس ظروف الأسرة، ونقترح مشروع يناسبها، ونقولكم بوضوح إيه اللي نقدر نعمله. Link: "كلّمنا الأول" to `site.whatsapp`
- note near the form links: النموذج على Google وبيفتح في صفحة جديدة.
- strip: مؤسسة أهلية مسجلة برقم 12259 لسنة 2024

---

## 2. زِد (Add one)

**Idea.** The foundation's name is a verb. زِد means "add". Every action adds a brick, and the bricks build a business.

**World.** Pure typography and blocks. No illustration of objects until the very end, when the blocks turn out to be a shop. Think of a bold cultural poster, or a child's building blocks made by a serious type studio. Flat colour, tight joints, square corners with a few quarter-circle bricks (from the round corners of the logo's Z).

**Palette.** Signal orange `#ff6a13` as the ground, deep green-black `#062f2e` for type, white, yellow `#ffd23f`, mint `#9fd8c4`, peach `#f4b7a0`.

**Type.** Alexandria Variable only (`@fontsource-variable/alexandria`, 100 to 900). Weight carries meaning: an idea starts thin, a business ends black.

**Hero.** A giant "زِد" (about 35 to 45vw on mobile, 26 to 32vw on desktop) is the anchor at the right. Beside and around it, word bricks land and lock into a wall whose top edge climbs like steps: خطوة، مهارة، فكرة، فرصة، دخل. Each brick lands with weight: a short drop, a tiny squash, and its neighbours shift by a few pixels. The composition is asymmetric and runs off the edges. The real `h1` is one readable sentence, set as part of the composition. A visitor can press any word brick to drop another copy of it onto the wall, up to a sensible limit, with a keyboard-accessible button. It should be fun once and never required.

**Section.** "طوبة فوق طوبة": five stages in a sticky scene. As you scroll, bricks stack course by course on one side while the stage name on the other side gets heavier, from weight 200 to 900. The last move opens a door and drops an awning: the wall was a shop all along. Numbers are allowed here because it is a real sequence. On mobile the wall sits in the upper half and the text changes below it.

**Copy.**
- h1: زِد خطوة، ومشروعك يكبر
- lead: إحنا مؤسسة زد. بندرّب وننصح ونرافق أصحاب المشاريع الصغيرة في مصر، من أول فكرة لحد مشروع رسمي واقف على رجله.
- buttons: "ابدأ من هنا" to `#next`; "كلّمنا على واتساب" to `site.whatsapp`
- h2: طوبة فوق طوبة
- 1 **فكرة**: مهارة عندك، أو حاجة ناقصة في منطقتك. نسمعك ونطلّع منها فكرة تنفع.
- 2 **دراسة**: نحسب التكلفة ونبص على السوق والمخاطر، قبل ما تصرف.
- 3 **تدريب**: تتعلم اللي ناقصك: تخطيط، وإدارة وقت، وأدوات رقمية.
- 4 **ورق رسمي**: نوضّحلك الخطوات القانونية والمحاسبية عشان مشروعك يبقى رسمي.
- 5 **مشروع**: بابك اتفتح. ولو قابلتك مشكلة، ارجع لنا.
- link after the scene: "ابعت فكرتك" to `site.forms.support`, note: النموذج على Google وبيفتح في صفحة جديدة.
- strip: مؤسسة أهلية مسجلة برقم 12259 لسنة 2024

---

## 3. ورق الشغل (Paper trail)

**Idea.** A business grows through its papers: a scrap with an idea, a sum on the back of a carton, a feasibility sheet, official papers, and finally invoice number one.

**World.** A shop counter seen from directly above, in a deep green like painted wood or felt. On it, objects from an Egyptian shop: coloured carbon-copy sheets, a hand-lettered cardboard price sign on a stick, a squared copybook page, a receipt book, a glass of tea on a small tin tray, a pencil, a calculator, a rubber stamp and pad, a loop of string. Drawn as clean vector shapes with crisp hard-edged shadows, slightly turned. Papers are white, pink, sky blue and yellow. **Not cream, not vintage, not torn or aged.**

**Palette.** Counter green `#0f6b52` with a darker shade, white, carbon pink `#f7b3c2`, carbon blue `#bfe1f5`, price-card yellow `#ffd64f`, stamp ink `#2438a8`, tea `#a3401b` for the glass only.

**Type.** Marhey Variable (`@fontsource-variable/marhey`) for headings, like marker lettering on a price card. IBM Plex Sans Arabic (400, 500, 700) for forms and text.

**Hero.** A big sheet lies across the counter at an angle and carries the `h1` in marker, at poster size. Other papers tuck under and over it and run off the edges of the screen. On load the sheets are dealt onto the counter one by one, quickly, each with a small turn and a settling shadow; the tea glass is put down last. With a mouse, papers lift slightly when pointed at, and can be nudged by dragging. Nothing important depends on it.

**Section.** "رحلة ورقة": four sheets that slide over each other with `position: sticky` as you scroll, each a different paper with its own layout, size and angle. (1) a scrap with a doodle of a shop and a circled thought; (2) a squared feasibility page with headed columns, left blank with pencil strokes, no figures; (3) a neat file of forms with ticks and a paper clip, clearly generic, with no emblem; (4) invoice number 1, blank lines, where a round blue stamp comes down once and prints "مشروع قائم". The stamp is the signature moment: a fast press, a small bounce of the paper, and the ink stays.

**Copy.**
- h1: كل مشروع كبير بدأ بورقة
- lead: فكرة على قصاصة، وحسبة على ضهر كرتونة، وبعدها دراسة وورق رسمي. مؤسسة زد بتمشي معاك من ورقة للتانية.
- buttons: "ابدأ أول ورقة" to `#next`; "كلّمنا على واتساب" to `site.whatsapp`
- h2: رحلة ورقة
- 1 **القصاصة**: عندك فكرة أو حتى نص فكرة. نقعد معاك ونكمّلها سوا.
- 2 **دراسة الجدوى**: التكلفة والسوق والمخاطر على ورقة واحدة، قبل ما تصرف.
- 3 **الورق الرسمي**: نوضّحلك الخطوات القانونية والمحاسبية واحدة واحدة.
- 4 **أول فاتورة**: مشروعك بيبيع باسمه. ولو قابلتك مشكلة، ارجع لنا.
- link: "ابعت فكرتك" to `site.forms.support`, note: النموذج على Google وبيفتح في صفحة جديدة.
- strip: مؤسسة أهلية مسجلة برقم 12259 لسنة 2024
