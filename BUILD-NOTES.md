# Build notes — the conventions

The rules a session must follow are in `CLAUDE.md`; this file explains how the
pieces fit, so a change lands in the right place. Field-by-field definitions
are in `schema/dataset.schema.json`.

## The master and what's generated

- `dataset.json` (plus its per-era files and `events/`) is the only thing
  you edit. `python3 tools/build.py` stitches it, derives the keys, validates
  everything and writes `data.js`, `sw.js`, `manifest.json` and `workbook.xlsx`.
  It also stamps `index.html`'s links to `styles.css`, `data.js` and `app.js`
  with the build's hash (`?v=<build>`): a new build has new addresses, so a
  reload can't reuse the last build's files from a cache. The stamp never feeds
  the hash.
- `python3 tools/build.py --check` rebuilds in memory and fails on any stale
  generated file. CI runs it; so does `test/suites/20-build.test.js`.
- Every field is read **by name**, never by position: the build, the gate's
  adapter and the harness's workbook reader (`test/lib/xlsx.js`) alike.

## Identity, order and dates

- `id` is the saved-progress key and never changes; `issueId` is the
  cross-tracker identity. A removed `id` fails the build until it is listed in
  `retiredIds`.
- **Two volumes of one series that start in the same year** (T-X14): each takes one
  letter after its year in the `issueId`, in volume order: `uncanny-avengers-2015a-1`
  and `uncanny-avengers-2015b-1`. The row's `vol` is `2015a`, and its title says
  "(2015A)". Any other volume keeps its plain year.
- Sort keys (`RRRR·YYYYMM·NNN`) and the publication-order `altKey` are derived.
  Era ranks start at 5000, spaced 10; add an earlier era with a lower rank.
- Every date names its source. "Cadence", "interpolated" or "assumed" is not a
  source; the build and the gate both refuse it.

## Two orders: story placements and the release order (T6)

John decided this for Green Lantern on 18 and 20 Nov; the design note is in Research-Repo's
Green Lantern session folder (t6-design.md).

- **The reading order is the story order. Publication order is the release order.**
- **Within a cover month,** `seq` (a hint) and an event's chapter order give the story order, as before.
- **Across months, a row's `place` says it:** `{"after": "<issueId>", "source": "…"}` or `{"before": …}`.
  - The source is required, like a date's: the note that places it, with its page and revision.
  - The build moves the row to just after (or before) its target. It takes the target's era and
    month in its key (`RRRR·YYYYMM·NNN`, renumbered) and keeps its own `date`.
  - Several rows placed on one target keep their own order, and a chain (a placed row as a target)
    follows its links.
  - Because the app has one era per row, a placed row must be in its target's era. It is read there
    in both orders, and counts there in the era bar, the banners and progress.
- **The build fails on:**
  - an unknown target, a cycle, an ALT target, or a target in another era;
  - `place` with `sortDate`, or `place` without its source;
  - a placement that puts an issue before a lower number of its own series. The numbering check runs
    on the placed order ("numbering goes backwards").

  The cases are `test/fixtures/broken/place-*/`.
- **`dataVersion` follows the order,** as with any order change: compact QR codes made earlier stop
  matching, while the full code and the backup survive. A placement the order already agrees with
  moves nothing and changes nothing.
- **The release order (`altKey`) ignores `place`:** a row stays in its cover month.
  - Within the month it sorts by release date: `date.onsale` (the date of record), else a cited
    `date.order: {"date": "YYYY-MM-DD", "source": "…"}`, such as the Grand Comics Database's. A row
    can't have both.
  - A row with neither comes last, not first. Ties go by issue number, then title.
  - `seq` (the story order) no longer decides Publication order.
  - A gap or relaunch note isn't a release. It stays just after the row it follows in the story order
    when that row shares its cover month, and otherwise opens the month.
  - `date.order`'s failures are `test/fixtures/broken/order-*/`.
  - A tracker's Publication order changes only where a month mixes dated and undated rows, or undated
    rows whose `seq` ran against their numbers; each tracker's update lists those moves.
- **`data.js`:** `placed` (`[{i, t, w, s}]`: the row, its target, "after" or "before", the source)
  appears only when the data has a placement. A tracker without one builds the same `data.js`.
- **The app (`HAS.place`):**
  - In the reading order a placed row carries a line, "Placed after Fixture Hero (1980) #29", and a
    "source" button that opens the note like any note.
  - Publication and arc order draw no line.
  - Table view, one line a row, leaves the line out (not drawn, never hidden).
  - The Reading card shows the line and its source in full.
  - Settings → About explains the line.
  - The checks are `9n-placement`, `9f-visibility`'s two rows and `10-sweep`, which checks the line at
    320 px.
- **The workbook:** Reading Order has Order date, Order date source and Placed ("after <target> — <source>").

### Publication order in the eras rows were published in (T-X2; John, 16 Dec)

John's words: "Keep eras", and "Call it publication order and story order". The design note is in Research-Repo's
X-Men session folder (t-x2-design.md).
- **Without the option, Publication order sorts inside each story era,** as above. A flashback or an ALT book stays in its
  story era in both orders.
- **`franchise.publicationEras: true`** draws Publication order in the era each row was published in.
  - **A home row is read where it was published:** no `sortDate`, no `place`, not moved by an event's order (T8), not ALT.
    It keeps its era.
  - **Every other row takes the era of the home row just before it in Publication order** (`altKey`). With none before,
    it takes the first home row after it. Nothing is hand-written.
  - **The build refuses:**
    - a value that isn't true or false;
    - the option where Publication order would be the same as the story order (no second order);
    - the option where no row is a home row.
  - **The build report** lists every row that moves (`publicationEras: [{row, from, to}]`).
- **`data.js`:** `issuePubEra` (each row's era in Publication order) only when the option is on and some row's differs.
  Without it, a tracker builds the same `data.js`, and `"publicationEras": false` builds it byte for byte.
- **The app** (`eraOf`, `eraRows`):
  - **In Publication order, everything drawn per era follows the publication era:** the era boxes and their rows (by
    `altKey`); each era's count, bar, time left and finish-by line; the era filter; the jump bar; Mark era and Mark range;
    the bookmarks' order; and the era a jump opens.
  - **An era with no rows in Publication order isn't drawn:** ALT, for X-Men.
  - **What stays the same:**
    - Story order and Arc order, exactly;
    - the header's totals and finish-by date;
    - the Reading tab, which steps as it did, its era pill the story era;
    - the reviews' era tags.
  - **The checks:** `9s-publication-eras`, `9f-visibility` (the option with no row to move offers nothing more) and
    `10-sweep` (Publication order with moved rows at 320, 360 and 390 px).

## Event chapters in the event's order (T8)

John decided this for Green Lantern on 30 Nov ("T8 template fix"); the plan is in Research-Repo's Green Lantern #2
session folder (stage5-plan.md, §5).

- **The problem:** a cover month sorts by `seq` before event order. A tracker's own rows carry `seq` and a chapter it
  lacks has none, so tie-ins read first in their month, whatever the event's order says.
- **The rule:** a chapter the tracker lacks reads right after the event's chapter before it, by `order`.
  - "Before it" may be the tracker's own row, or another chapter it lacks, so a run of tie-ins stays in the event's order.
  - The chapter takes that chapter's era, and its month in the key, as a placed row does (T6's machinery). It keeps its
    own `date`.
  - It draws no "Placed after" line: there's no cited note, because the event file is the source. `data.js`'s `placed`
    lists cited placements only, and the build report lists these under `eventOrder`.
- **The event's first chapter,** when the tracker lacks it, goes in the stated era by its date, as before.
- **Release order (`altKey`) is untouched:** a tie-in stays in its cover month, by release date.
- **The build fails on:**
  - a tie-in whose chapter before it is an ALT row, unless the event is read in the ALT order (T-X8, below);
  - a cycle through the event's order and a cited `place`, named by T6's cycle check. A cycle always needs a cited
    placement, because each of these links points to an earlier chapter of the event that added the row.
- **The checks:** `50-events`, with the fixture's event and five variants:
  - a chapter in another era;
  - chapters listed out of order in the file;
  - a T6 placement after a tie-in;
  - a cycle;
  - an ALT chapter.

### An event's own rows, and an event read in the ALT order (T-X8)

John approved this for X-Men on 17 Dec ("Approve, add to PR #25"). The design note is Research-Repo's X-Men Code #1
folder, t-x8-design.md.

- **A tracker's own row follows the event's relevance.**
  - A row the tracker has, merged into an event chapter, is Essential when that chapter is `core` or names this tracker
    in `relevant`. Otherwise it is Complete only, as a chapter from the event file would be. Before T-X8 it was always
    Essential.
  - It keeps its `id`, its `legacy` keys and every mark. Only the view changes, and the event's `essential`, `complete`
    and `adds` count it the same way.
  - X-Men's case: Thor #373–374, its own rows, are other heroes' tie-ins to Mutant Massacre (brief Q34).
- **An event read in the ALT order:** `dataset.json` `events[].alt: true`.
  - Every chapter the tracker lacks takes the `ALT` flag in this tracker. The shared event file never carries it,
    because ALT is one tracker's reading.
  - Such a chapter may read right after an ALT row.
  - The build fails when one would read after a row that isn't ALT: an ALT chapter never goes in the main order.
  - X-Men's case: Age of Apocalypse and Secret Wars (2015), read in its ALT era.
- **Nothing else changes:** Green Lantern's and Absolute's data and every fixture build byte for byte as before.
- **The checks:**
  - `50-events`:
    - an own row Complete only, keeping its `id` and its old keys;
    - a `core` own row stays Essential;
    - the counts, and T9's `first`;
    - an ALT event's lacking chapters ALT, in the event's order;
    - the two failures, and a non-boolean `alt`.
  - `9d-story-filters`: the Complete-only own row hidden in Essential view and listed in Complete view, in both frames.

## A row's own Complete only, and a row with two old keys (T-X9)

John approved this for X-Men on 18 Dec ("Approve, add to PR #25"). Until T-X9 a row could be Complete only only as an
event's tie-in. It changes the build, the row schema, these notes and the harness; the app already follows
`issueCompleteOnly` and an old key's rows, so no app code changes.

- **A row's own Complete only:** `"complete": {"source": "<citation>"}` on a tracker's own row.
  - The row reads only in the Complete view. Essential view, its era's count and the Essential totals leave it out.
  - It keeps its `id`, its place in both orders (its key and `altKey` are as before), its `legacy` keys and every mark.
  - The source says why, cited like a date: for X-Men, a tie-in from another line that the reading-order source lists
    but no X-Men event's file holds (John, 18 Dec: "All 39, Complete only").
  - One Complete-only row is enough for the Essential/Complete switch: the data gives it something to do, so the
    capability map offers it even in a tracker without events.
  - The build refuses it on a gap note, without a non-empty `source` or with anything else in it, on an own row an event
    lists (the chapter's role and relevance decide that row, T-X8), and on a chapter in an event file.
- **A row with two old keys:** a row's `legacy.key` may be a list of distinct old keys (`MIGRATING.md`, section 3).
  - Each old key reaches the row in `data.js`'s `legacy.k`. The app never overwrites a mark, so the first mark found is
    kept, and the row is bookmarked once.
  - X-Men's case: X-Men (1991) Annual 2001 was renamed New X-Men Annual 2001, and its marks carry to that row (John,
    18 Dec: "Carry to New X-Men Annual").
  - The build refuses an empty list, an empty key and a key listed twice.
- **Nothing else changes:** Green Lantern's and Absolute's data and every fixture build byte for byte as before.
- **The checks:**
  - `50-events`:
    - a Complete-only row: the view, its id, both orders unchanged, the counts, the event's figures untouched;
    - the minimal fixture (no events) with one Complete-only row offers the switch;
    - a Complete-only row keeps its old key;
    - the seven refusals.
  - `9r-legacy-keymap`: two old keys mapped to one row, the first mark kept and one bookmark, and the four refusals.
  - `10-schema`: the schema takes and refuses the same shapes as the build.

## The event note on its first chapter's arc (T9)

John decided this for Green Lantern on 3 Dec ("Fix it, T9").

- **The problem:** in Essential view an event's own arc heading says "Complete view adds N issues" and switches to
  Complete when tapped. When every chapter the tracker lacks is Complete-only, that arc has no row in Essential view, so
  nothing on the list says what Complete adds. Green Lantern's Blackest Night (47 such chapters) was the case.
- **The build:** `data.js`'s `events[].first` is the reading-order index of the event's first chapter the tracker has: its
  own row, never a chapter from the event file, and one Essential view shows (T-X8: an own row can be Complete only). It
  follows the reading order (T6 and T8 included), not the event's `order`. An event the tracker holds no such chapter
  of has no `first`.
- **The app:** the note also heads the arc holding that chapter, on the arc's first card (in the v9 frame, its first heading),
  as the event's own note does.
  - There it names the event: "Blackest Night: Complete view adds 47 issues", since the arc is one of the tracker's own
    storylines. On the event's own arc it reads as before.
  - When that chapter is in the event's own arc, there is one note, unnamed.
  - In Complete view it reads "<event>: Complete view: N issues more than Essential", as the event's own note does.
- **The checks:**
  - `50-events`: `first`'s value, that it follows the reading order (a T6 placement), and none when the tracker holds no
    chapter;
  - `9d-story-filters`: the named note, only on those two cards, tapping it, Complete view's wording; a variant where the
    event's own arc is empty in Essential view, in both frames; the first chapter in the event's own arc; no `first`;
  - `10-sweep`: both notes drawn inside their cards, their buttons 24 px or more, in every skin at 320, 360 and 390 px.

## Versions

- The header shows a readable version ("v13"); Settings → About shows it with
  the content hash in small print.
- The build counts it up by itself: it reads the previous `data.js` in the
  output folder; if the content hash changed, the version is that number + 1,
  otherwise it stays. It is stamped after the hash, so it never feeds it: the
  service-worker cache name still follows the content.
- `franchise.versionStart` sets the floor. A migrated tracker uses its old
  tracker's last build + 1 (Absolute: v8). Raising it lifts the number; it
  never lowers it.
- `--check` is deterministic: an unchanged rebuild keeps the number, so a fresh
  checkout passes.
- **After merging two branches, rebuild on `main`.** Each branch counted up
  from the same `data.js`; the number continues from `main`'s, once.
- **Version tags are automatic (John, 12 Oct).** `.github/workflows/version-tag.yml`
  runs `tools/version_tag.py` on every push to `main`:
  - when the push changes the readable version in `data.js`, it tags the pushed
    commit (the merge commit) `vN`, e.g. `v10`, and pushes that one tag;
  - a merge that leaves the version as it was (docs only) makes no tag;
  - a tag that already exists, here or on GitHub, is never moved or made
    twice, so re-running the workflow is safe;
  - it only ever creates `vN`, so rollback tags such as `v7-final` and
    `v8-final` are never touched;
  - the template itself (key `starter`) makes none.

  The workflow asks for `contents: write` for itself. If its push is refused,
  the repo's Settings → Actions → General → Workflow permissions is the place
  to look ("Read and write permissions"), and Settings → Rules for a ruleset
  that restricts tags. `python3 tools/version_tag.py --dry-run` says what it
  would do. `test/suites/26-version-tags.test.js` tests it on real git repos.

## Skins

- Four shared skins (Paper, Newsprint, Pull, Night) are token sets in
  `styles.css`: bare `:root[data-skin="…"]` blocks that set custom properties
  only. `test/suites/80-guards.test.js` refuses anything else. A skin changes how
  things look, never where they are.
- **Pull's layout exception (John, 9 Oct).** Pull alone runs its tab bar edge
  to edge and draws its era boxes as the X-Men tracker's folder tabs. The tokens
  that do it are listed in `PULL_ONLY` in `tools/build.py`:
  - `:root` holds the template's layout, and only Pull's block changes them;
  - a signature skin that sets one fails the build;
  - `test/suites/80-guards.test.js` checks the stylesheet;
  - `test/layout/60-stack.test.js` measures the tab bar in every skin, and
    `test/layout/10-sweep.test.js` checks that no era text crosses the tab's cut.
- **Two frames (John, 25 Oct).** The shared skins are drawn on the **x frame**,
  the X-Men tracker's arrangement (session 8). A signature skin may keep the
  **v9 frame**, the template's arrangement as it was up to v9, exactly:
  `"frame": "v9"` in `franchise.signature` (Absolute's own skin).
  - The root carries `data-frame`. Every rule that belongs to the x frame is
    scoped `:root[data-frame="x"]`, and the render paths split only where the
    structure differs: the header and its tools, the era head and body, the arc
    cards, the rows, Reading, Reviews and Settings' on/off rows. So the v9 frame is
    the old rules and markup, untouched. A skin change that crosses frames draws the
    page again.
  - **The page's markup is the v9 frame's.** The x frame moves the same controls
    (`app.js`, `placeChrome`), so each keeps its state and its listeners, and a move
    back restores v9's order exactly (47-frame-v9 checks a signature → Pull →
    signature round trip).
  - `test/layout/47-frame-v9.test.js` measures every visible element in five
    views at 320, 390 and 1024 px against a recorded reference
    (`test/layout/ref/frame-map.js`): the `sig-v9` fixture's in the template
    (`test/fixtures/sig-v9/frame-ref.json`), and a tracker's own frame-ref.json
    beside its `dataset.json` when its skin is on the v9 frame. Re-capture (`node test/layout/ref/capture-frame.js`) only after John
    has seen the difference. A tracker moving onto this template with its own skin
    on the v9 frame captures its reference from its old version (`MIGRATING.md` §5).
  - **The clock is pinned to the reference's day (John, 15 Nov; template T0).**
    - The page draws dates: the finish-by line.
    - So every v9-frame measurement runs with Chromium's clock fixed at noon UTC on the day the reference records as `captured`. That covers the capture itself, a `--compare`, and the guard.
    - It is set with `open()`'s `at` in `test/layout/lib.js` (Playwright's `clock.setFixedTime`).
    - Unpinned, the guard failed from 14–15 Nov, when the fixture's "finish by Jan 2027" became "Feb 2027", 0.7 px wider. No reference changed.
  - The v9 frame keeps v9's 6 px mini bar, on by default; the x frame's is 3 px and
    off by default, as the reference tracker's (John, 13, 24 and 28 Oct). The
    Display summary names the mini bar only when it isn't its frame's default.
  - Within a frame a skin still never moves a control, except a signature skin's regions map on the x frame
    (Template #6; "A signature skin's regions map", below).
- The Look settings (paper, ring colour, era colours, text size, density, button
  size, marks, the dyslexia-friendly font) own their tokens; a skin can't
  override them.
- **Skins never hide a control, with one exception (T10; John, 10 Dec: "Ring colour replaces paper for emerald skin
  only").**
  - A signature skin may switch off the Paper row in its own data: `"paper": false` in `franchise.signature`. The
    approval was for a skin whose whole look follows the ring.
  - **While that skin is active:**
    - the row isn't rendered (`paperOn()` in `app.js`, from the capability `sigPaperOff`; never hidden with CSS);
    - the root's `data-paper` is `default`, so the page takes the skin's own paper;
    - the Look summary names no paper.
  - **The saved paper is kept, never overwritten.** It is carried in backups and codes, and returns with its row and its swatch
    pressed in Paper, Newsprint, Pull and Night.
  - **The shared skins never hide a control.** The build refuses a `paper` setting on the franchise as a whole: only a signature skin may do this.
  - `paper` is written to `data.js` only when it is false, so every other tracker's data is as it was.
  - **Tests:**
    - `9p-paper-off`: the build, the row, the kept paper, the summary, the next visit and Replace;
    - `9f-visibility`: the row, with its self-test on a minimal fixture that has a signature skin;
    - `43-paper-off`: in Chromium, the skin draws the same with each of the seven papers saved, and the shared skins bring the
      saved paper back exactly;
    - `10-sweep`: the Look section at 320 px with the row off.
- `franchise.skins` lists the skins a tracker offers; with two or more (the
  signature skin counts), the skin control appears.
- **The skin choice is "last used", per tracker.** A first visit opens in the
  old tracker's pick (`storage.legacy.skins`, see `MIGRATING.md`), else the
  signature skin, else `franchise.skin`.

### The signature skin slot

One skin of the tracker's own, from `franchise.signature`:

```json
"signature": {
  "name": "Signal",
  "tokens": { "--accent-h": 176, "--font-display": "'Fixture Signal', var(--font-mono)" },
  "fonts": [{ "family": "Fixture Signal", "file": "fonts/ibm-plex-mono-500-latin.woff2", "weight": 500 }],
  "stylesheet": "signature.css",
  "frame": "x"
}
```

- `frame` is `"x"` (the default: the shared skins' layout) or `"v9"` (keep v9's
  arrangement; see "Two frames" above).
- `paper` is `true` (the default) or `false`: false switches the Paper row off while this skin is active (T10; see
  "Skins never hide a control, with one exception" above).
- `arrange` is a regions map that rearranges the x frame while this skin is active (Template #6; see "A signature
  skin's regions map", below).

- `tokens` must be input tokens from `styles.css` `:root`. Tokens a Look
  setting owns are read from `styles.css` and refused, as are the page's own
  and Pull's layout tokens (`PULL_ONLY`) and the ring colour's (`RING_TOKENS`;
  a signature reads them to follow the ring: "Ring colours", below).
- `fonts` are woff2 files in `fonts/`, so the service worker precaches them;
  each face swaps.
- `stylesheet` (relative to `dataset.json`) may only hold rules whose every
  selector starts with `:root[data-skin="signature"]`, and only look
  properties: colours drawn from tokens, background images (gradients from
  tokens, or a file in `fonts/`, `icons/` or `images/`), borders, radii,
  shadows and font settings. Position, display, inset, order, flex, grid,
  float, visibility, z-index, transform, width, height, margin, opacity,
  content and overflow are refused by name (but see decorations, below); so
  are at-rules, `!important`, literal or named colours and transitions.
- Decorations (John, 8 Oct): a rule whose every selector ends in `::before` or
  `::after` may also have `content` and may be placed absolutely.
  - `content` takes quoted text, `attr(data-n)` and `counter()`s.
  - Rows and era names carry `data-n`, their reading position, zero-padded.
  - Placement: `position: absolute`, the offsets, `width`, `height`,
    `text-align` and `white-space`.
  - Rows, era heads, band heads and arc heads are the anchors.
  - The `--row-gutter` token reserves room at a row's right end.
  - Counters (`counter-reset`, `counter-increment`, `counter-set`) may run on
    any rule.
  - The build adds `pointer-events: none` and an empty alternative
    (`content: X / ""`) to every decoration, so it never takes a tap and
    screen readers skip it.
  - Glyph marks are `font-size: 0` on `.mark` with a `.mark::after` per state.
  - Full-width bars are a `box-shadow` either side.
  - Everything that moves, hides or reorders a control stays refused on a
    pseudo-element too.
  - `test/layout/55-decor.test.js` checks every decoration in real Chromium:
    it covers no control or title, stays on screen, clears contrast and
    takes no taps.
- The build writes the checked CSS into `data.js`, and the app adds it once as
  `<style id="skin-signature">`. Measured against a linked file: a tie on
  first paint, and no extra request this way.
- It is measured with the shared skins: contrast in every paper and for 64
  eras, reachability, the sweep, the stack, motion and fonts
  (`test/layout/40-look.test.js` and friends). The demo is "Signal" in
  `test/fixtures/basic/`.

### A signature skin's regions map (Template #6)

John, 10 Dec: a signature skin may arrange the app its own way. The design note was approved with the Master Chat's two
additions: every move is tested on its own, and the pinned stack is written down and measured when the chrome reorders.

```json
"arrange": {
  "header":  { "row": ["stats"], "below": ["bar", "strapline", "badge"] },
  "eraBox":  { "side": ["count", "left"], "foot": ["bar"] },
  "arcCard": { "under": ["frac"] }
}
```

- **The map names only what moves.** Each part has a home slot, where the x frame draws it. A slot holds the parts the
  map lists for it, in the map's order, then its unlisted home parts in the x frame's order. With no map, or an empty
  one, the page is the x frame exactly.

  | Area | Slots (home first) | Parts, in the x frame's order |
  |---|---|---|
  | `chrome` | `top` (the page's top); `list` (the list's top) | top: `header`, `tabs` (the stack holding the tab bar); list: `tools` (the tools row), `pins` (the pinned bar) |
  | `header` | `below` (stacked under the title); `row` (on the title's line, at its right) | `badge` (the offline line and version), `strapline`, `bar`, `stats` (count, finish by, time left). The title stays first. |
  | `eraBox` | `top` (the name line); `foot` (the strip); `side` (a column at the right) | top: `name`, `years`; foot: `count`, `bar`, `left` |
  | `arcCard` | `head` (the title line); `under` (under the title) | `frac`, `info` |

  - The chrome's parts reorder within their own slot only. The header and the tab bar are on every tab. The tools row and
    the pinned bar act on the list, so they can't join the page's top, where they would show on every tab.
  - Band heads, rows, the Reading card and Settings don't move. Nor does the list's rows layout: its arc heads have no
    fraction or ⓘ.
- **Only on the x frame, and only while the signature skin is active.**
  - A v9-frame skin can't have a map, so Absolute's can't change.
  - The shared skins never move a control: switching to one gives the x frame, element for element.
- **The build refuses:**
  - an unknown area, slot or part;
  - a part placed twice;
  - a slot that isn't a list of names;
  - a chrome part out of its own slot;
  - any map on the v9 frame.

  It writes the map to `data.js` only when it moves something (its empty slots left out). So every other tracker's data,
  Absolute's included, builds byte for byte as before.
- **How the app applies it (`app.js`).** Whole parts move, so every control keeps its state and its listeners. No control
  is created, removed or hidden, and the capability map still decides which exist.
  - **Fixed parts** move at boot, with the x frame's own moves (`placeChrome` → `placeArranged`, `placeHeader`). Which:
    the header, the stack, the tools row, the pinned bar, the offline line and the strapline. One already in place isn't
    touched, and leaving the map puts each back in the x frame's place.
  - **Drawn parts** go straight into their slots: the header's bar and figures, the era boxes (`eraHeadArranged`) and the
    arc cards (`cardTitleParts`).
  - **After a mark, each part is redrawn where it sits, once.**
    - The header's bar and figures are redrawn in their slot, not in `#pprog`.
    - An era box is redrawn whole, not as the x frame's strip.
    - A card's fraction is updated in place.
  - **A skin change that changes the layout draws the page again.** `layoutOf` tells "x", "x with a map" and "v9" apart.
    The root carries `data-arrange` while a map is active.
  - **The template owns the slots' layout:** `styles.css`, scoped `:root[data-frame="x"][data-arrange]`. The skin's
    stylesheet stays look-only.
- **The pinned stack (the Master Chat, 10 Dec).** A sticky offset is always a stick, never a displacement or a gap (the
  v2 lesson; `60-stack`).
  - **The tab bar above the header** (`"chrome": {"top": ["tabs", "header"]}`):
    - At the top of the page, the tab bar comes first and the header sits right under it.
    - Scrolling, the tab bar sticks at 0 and the header slides up under it, never leaving a gap.
    - Pinned, the header is where it would be with the usual order. An unarranged header pins at 0, under the tab bar, as
      the x frame's. A rearranged one tucks, as below.
  - **The pinned bar above the tools row** (`"chrome": {"list": ["pins", "tools"]}`): both scroll with the list, and
    neither sticks. The stack and `--stack-h` are as without a map.
  - **A rearranged header tucks under the tab bar.**
    - Pinned, the tab bar covers the header's whole top line: the title and anything the map puts beside it.
    - When the tab bar is taller than that line, it covers the next whole parts too. Its foot always falls between two
      parts, never through one.
    - The header pins at `--head-top`, measured in `measureStack`. That value is never above 0, so it never pushes the
      header down.
    - `--stack-h` is what stays on screen, so jumps land below it.
    - The 35 % rule still decides whether the header pins at all.
- **Tests:**
  - **`9q-arrange` (harness):**
    - every refusal;
    - `data.js` unchanged without a map;
    - every move on its own (each part in each of its non-home slots, and each chrome slot reordered), plus the map that
      moves every part. Each part is drawn there and only there, every other part at home, and every control drawn exactly
      once. After a mark, each moved part is redrawn in place with its new figures;
    - the shared skins give the x frame element for element, and back again;
    - self-tests for a part drawn twice, a stale strip, a lost control and a map leaking into a shared skin.
  - **`48-arrange` (Chromium):** every move on its own, and the map that moves every part, at 320 px on every tab. Every
    control is reachable and inside every box that clips it, with no overflow.
  - **`60-stack`:** the chrome's two reorders, a rearranged header, the two together and the map that moves every part,
    at 390 × 844 and 320 × 568, on Checklist and Settings, scrolled from 0 to 700 px.
  - **`40-look`:** the map that moves every part, on every paper and ring setting, and its era boxes over 64 eras.
  - `test/lib/arrange.js` reads the areas, slots and parts from `app.js`. A part added there is tested at once, and the
    harness checks that `app.js` and the build agree.

### Era colours

- An era may have its own colour: `"colour": "#RRGGBB"` in `dataset.json`'s
  `eras`. Pull draws it exactly as given, with white text (John, 9 and 12 Oct).
  - The strip under the tab is the X-Men tracker's rule: each channel 25 darker.
  - The other skins ignore it and keep their washes from the era's index: pale on a
    light skin, dark on a dark one (by the skin's own `--scheme`; T-39, T5).
- **The build never refuses or changes a colour.** It reports the ratios of
  white text, of the 85 % years and of white text on the strip. When any is
  under 4.5:1 it warns, and gives the nearest shade of the hue where all three
  pass.
- **An era without a colour gets Pull's default palette** (John, 13 Oct): the
  X-Men tracker's eleven era colours, in its order, era i taking colour i mod 11
  (`PULL_PALETTE` in `tools/build.py`; `test/layout/ref/x-men.json` records
  them, and 20-build checks the two agree).
  - Every default passes for white text, for the 85 % years (blended at
    217/255, as browsers draw them) and for white text on its strip, each at
    4.5:1. A reference colour that doesn't is nudged darker, only as far as it
    must: OKLCH lightness is lowered 0.0005 at a time, with hue and chroma kept.
    Where the gamut runs out first (a yellow holds less chroma as it darkens),
    the chroma follows the gamut's edge, so the colour stays inside sRGB.
  - Five of the eleven are nudged. `python3 tools/build.py --pull-palette` lists
    every colour as drawn, with its nudge and ratios:

    | Reference | Pull | How | White · years · strip |
    |---|---|---|---|
    | Foundations `#A6791E` | `#8A6100` | L .606 → .524, chroma .115 → .109 (the gamut's edge) | 5.54 · 4.50 · 7.99 |
    | Utopia `#1F7A5C` | `#1A7659` | L .519 → .507 | 5.56 · 4.52 · 7.95 |
    | Bendis to IvX `#B08A1F` | `#836400` | L .652 → .522, chroma .124 → .107 (the gamut's edge) | 5.54 · 4.53 · 8.02 |
    | ResurrXion `#C0622A` | `#A94D0D` | L .599 → .531 | 5.59 · 4.50 · 7.84 |
    | Krakoa `#C21E6D` | `#C11C6C` | L .540 → .537 | 5.75 · 4.50 · 7.49 |

    The other six are drawn as they are (white text 5.65:1 or more).
  - A tracker's own colours are never nudged: they are drawn exactly as given.
- "One colour" (the Era colours setting) gives every era one colour and sets a tracker's colours aside
  (John, 19 and 24 Oct):
  - the tracker's own accent, `franchise.accent`, darkened by the palette's rule only as far as white text, the
    85 % years and the strip need for 4.5:1, its hue kept (Absolute's crimson, v7's `#E8123C`, is drawn `#C90030`;
    a dark accent like `#7A1F2B` is drawn as given);
  - without one, the palette's navy `#1C3A5E`, the X-Men tracker's accent.

  The build reports what it drew (`oneColour`: the source, the colour and the nudge), and warns if that colour reads
  under 4.5:1 as the review era tag. 20-build checks no accent, a dark one, two light ones (one at the gamut's edge)
  and malformed ones; 40-look draws three in Chromium.
- Tested in `test/suites/20-build.test.js` (the source against the recorded
  measurement, every default passing, each nudge the least that passes, 52 eras
  cycling, tracker colours untouched) and `test/layout/40-look.test.js` (in
  Chromium: 52 eras drawn in palette colour i mod 11, each strip, every text
  measured, and the other skins identical with and without colours). A
  tracker's colour under 4.5:1 is the one exception the contrast suites allow.
  It must measure exactly what the build reported (40-look, and
  `test/layout/45-root.test.js` on a tracker's own data).

### Ring colours (T5)

A tracker can offer a Ring colour row in Settings → Look (John, 8 Dec): "Skin default", then seven rings in
spectrum order. Each re-colours the accent; a signature skin can let its whole look follow it.

- **The data offers it:** `franchise.rings`.
  - `true` gives the plain colour names (Red … Violet).
  - An object gives the tracker's own labels, exactly the seven ids `red`, `orange`, `yellow`, `green`, `blue`,
    `indigo`, `violet`, each 1–16 characters with no space at either end. The build and the schema refuse anything else.
  - Without it there is no row (the `rings` capability, with its row in `9f-visibility`), and nothing changes.
- **The setting:** `settings.ring`, saved, restored, backed up and carried in codes with the other Look settings, and
  set on the root as `data-ring`. The stored value is always the colour id; labels come from the data.
  - A save with no ring in it (every save before T5, v2 codes included), an unknown ring, or a ring on a tracker
    that doesn't offer them, opens as "Skin default", with no error (`9o-rings`).
  - Each option is a button with a dot in its colour and its label. Its accessible name gives both when they differ
    ("Leaf (green)"), else the colour alone ("Red"). The Look summary names a ring that isn't the default.
  - The row wraps rather than scrolls. `42-rings` measures it at 320 px with 16-character labels, in every skin,
    with the largest text and buttons; `10-sweep` checks it with the fixture's own.
- **Tokens, the paper swatches' pattern.** `:root` holds `--hue: var(--accent-h)`, `--sat: var(--accent-s)` and two
  lightness offsets, `--ring-dl` and `--ring-dlm` (0 %). Every derived accent colour (`--accent`, `--accent-ink`,
  `--accent-wash`, `--bar-mark`, and `--gold` by default) reads `--hue` and `--sat`, at the skin's lightness plus the offset.
  - **"Skin default" sets nothing**, so every skin draws exactly as it did before T5. `42-rings` compares every `:root`
    colour token in every skin × paper of the basic (x frame) and sig-v9 (v9 frame) fixtures with a capture taken
    before T5 (`test/layout/ref/skin-colours.json`, by `node test/layout/ref/capture-skin-colours.js`). Re-capture
    only when John has seen the difference.
  - **Seven ring blocks,** token-only: red 2 / 72 %, orange 24 / 88 %, yellow 46 / 92 %, green 148 / 64 %, blue 212 / 68 %,
    indigo 238 / 52 %, violet 276 / 50 % (hue / saturation).
  - **A per-skin offset only where a ring needs one** to keep every text at 4.5:1 and every outline at 3:1 on every
    paper (`:root[data-skin="paper"][data-ring="yellow"] { --ring-dl: -13%; --ring-dlm: -6%; }`), twelve in all.
    `40-look` measures every skin × paper × ring setting on the demo, and `45-root` on a tracker's own data when it offers
    the rings (its signature included, with its era banners).
  - **The ring setting owns `--hue`, `--sat`, `--ring-dl` and `--ring-dlm`.** A skin or a signature reads them and
    never sets them: the build and `80-guards` refuse it.
- **A signature that follows the ring** draws from `var(--hue)` and `var(--sat)`: `"--bar-h": "var(--hue)"` in its
  tokens, or `hsl(var(--hue) …)` in its stylesheet. It may set its own lightness per ring with
  `:root[data-skin="signature"][data-ring="red"] { --l-accent: 66%; }`.
- **Era shades: `--ef`.** Every element that carries an era's `--ei` (its box, Reading's era chip, the review cards)
  also carries `--ef`, the fractional part of the era index × 0.381966, to six places: the golden step the shared
  skins use for hue (137.508° = 360° × 0.381966). A skin can step a shade by it the way the others step a hue, and
  neighbouring eras never share one; `--era-split` (0 under "One colour") turns it off. The shared skins don't use it.
  `42-rings` draws a signature's era boxes from `--hue` and `--ef` on 64 eras under every ring: neighbours differ, "One
  colour" is one colour, every text clears 4.5:1.
- **Pale washes go by scheme.** `40-look`'s rule is the skin's own `--scheme`, not its name: a light skin's era washes
  are pale (luminance ≥ 0.7), a dark skin's dark (≤ 0.08). Its self-test still catches a light skin with dark washes.

### Pull matches the X-Men tracker

- **The whole page, measured (session 8, John, 24 Oct).** `test/layout/ref/x-men.json`
  holds the live X-Men tracker's computed styles and geometry in eight views (the
  Checklist landing, an era open, an arc open, scrolled, Reading, Reviews, Settings, and
  a core row with a gap note) at 320, 390 and 1024 px. It records the live URL, its
  sha256 and the commit it equals, plus the folder tab's shape and the eleven era
  colours. `test/layout/ref/pull-map.js` says which template element each X-Men element
  is measured against, view by view, and how both pages are driven there.
  - **The template side** is the `pull-ref` fixture in Pull: top-level eras with
    X-Men's type names and its first six era colours.
  - **Every visible element is accounted for.** It is mapped, a wrapper that draws
    nothing, or listed in `ONLY` with the kept item that explains it. The capture
    refuses to write a reference while an X-Men element is unmapped, and 45-pull
    checks the template's side the same way.
  - **Every difference left is in `DIFFERENCES`,** tied to a kept item (the Filters
    panel, the title, per-issue reviews, the 24 px mark, the two outlines, Settings'
    sections, other v3 features), to an accessibility ruling, to an element X-Men draws
    where it never shows (`unseen`), or to John's ruling. While session 8 ran, a
    difference could also name the step that would fix it, and a step that was done
    could leave none. The session is closed (`CURRENT_STEP` is `9`), so none may.
- `test/layout/45-pull.test.js` compares all of it and keeps both lists true in both
  directions. At step 1 of session 8: 858 properties match, 966 differences are
  listed, every one tied to a step. After step 2: 1063 match and 761 are listed; after step 4b, 1317 and 480; after step 5, 1428 and 384; after step 6a, 1645 and 167; with the eras the same size, 1786 and 167; and after step 6b, 1900 and 80, none of them tied to a step.
- To re-capture (session-only, with a read-only clone):
  `node test/layout/ref/capture-x-men.js --dir ../X-men`. The live page must be
  byte-identical to the clone's `index.html`. With `X_MEN_LIVE=1` and a local copy at
  `../X-men` (or `X_MEN_DIR`), 45-pull re-captures and compares.
- Side-by-side screenshots for John: `node test/layout/ref/side-by-side.js OUTDIR`
  (X-Men live | Pull, every view, 390 px by default).
- **The reference stays the old X-Men (X-Men Code #1; John, 16 Dec: "a note is enough").**
  - X-Men moves onto v3 in place. Once its first v3 version is live, the live site is no longer the page
    this reference records.
  - So `test/layout/ref/x-men.json` is re-captured only from the `v1` tag (`663fe46`, John's rollback),
    never from the live site. Check the tag out in the read-only clone, serve that folder locally, and give
    its address:
    `node test/layout/ref/capture-x-men.js --dir ../X-men --url http://localhost:8000/`.
  - Don't use `X_MEN_LIVE=1` from then on, and don't use the side-by-side screenshots against the live
    site.

### The x frame's header (session 8, step 2)

- **One 760 px column**, centred: the header, the tabs and the page.
- **The header pins under the tabs**, as X-Men's: the header is sticky at the top
  (z-index 40) and the tab stack (41) covers its top, so its lower lines and the
  progress stay in view. It pins only while it takes at most 35 % of the screen; with
  the largest text on a 320 × 568 phone the tabs pin alone (John, 28 Oct; `10-sweep`).
  `--stack-h` is what stays pinned, so jumps land below it (`60-stack`).
- **Its lines:** the franchise name as the title (28 px, 24 px at 420 px and under in
  Pull: `--title-size-narrow`); X-Men's offline line, ending "· vN" and the offline
  mark, the ink at 64 % (`--offline-a`); the strapline in the subtitle's place.
- **The progress line:** an 8 px track (`--head-track`, `--head-fill`), then the count
  on the left and, on the right, the plan's finish-by date, the time "remaining" and
  "+N untimed" (`--stats-size`). At 320 px the right side takes a line of its own.
- **The filter bar:** no card. The search box with Next unread beside it (filled,
  `--jump-ink`), then the Filters button, Expand all and Collapse all, then "Showing X
  of Y". The bookmarks bar sits under it, as X-Men's PINNED row, its chips in the
  control outline (3:1 on every paper).
- **The tabs** share the bar equally, X-Men's padding; Pull draws no rule under its
  dark bar (`--tabs-rule`, Pull's layout).

### The x frame's era box (session 8, step 3)

- **The tab:** the name, and the years under it, as X-Men's. X-Men's ▸ chevron sits in its
  clipped corner and never shows, so Pull draws none. The tab's right padding stays
  `max(44px, 12%)`, so a long name wraps before the cut (John, 28 Oct).
- **One strip under it:** the count ("1/21 read", X-Men's form) and "filtered" on the left,
  the bar between, 10 px from each side, and the time left, "+N untimed" or ✓ on the right
  (`app.js`, `eraFootHtml`).
- **An era's finish-by date is the first line of its body** (John, 24 Oct), above the intro;
  band heads keep theirs, and an era inside a band shows none. The line is in the closed body
  too, so it is always in the page; `refreshStats` keeps it current.
- **The intro** has X-Men's padding and dashed rule.
- 45-pull measures the strip's bar by its gaps to the figures beside it
  (`relSibLeft`, `relSibRight`), so a fixture whose counts are shorter than X-Men's
  still compares.

### The x frame's arc cards (session 8, step 4a)

- **An open era shows its arcs as cards, all shut**, as X-Men's. A card is one run of an
  arc's rows in the era's order, so an arc the order splits gets "· cont." cards, as the
  headings did (`app.js`, `eraCards`).
- **The head:** the stripe, the name (a button that opens and shuts the card), the type
  badge (only when two or more types are in use) with the year and importance, the
  count of its own rows, ⓘ and the chevron. A tap anywhere on the head but ⓘ opens or
  shuts it.
- **The name (John, 12 Dec):** a shut card keeps it on one line, ending a long one with
  "…", as X-Men's does. An open card shows the whole name, wrapped, and goes back to one
  line when it shuts. Nothing else on the card moves: the head centres its count, ⓘ and
  chevron, so `app.js` (`liftCard`) counts the name's lines and lifts them back by half
  of what the name gained (`--arc-lift`), re-counted whenever the name's size changes.
  `10-sweep` checks it at 320 px with default and the largest text, and at 390 px.
- **ⓘ** (only when the arc has a blurb or credits) shows them under the head without
  opening the card.
- **An open card** draws its rows the first time: the event's note, Mark arc read and
  Mark arc unread, then the rows. Open cards are session-only, as eras are
  (`open.a`, keyed `era:arc:n`).
- **What opens them:** Expand all and Collapse all reach every card; a jump (Next
  unread, a bookmark, a review, Reading) opens the row's own card; a search or a filter
  change opens the cards it matches; an era chip opens the era with its cards shut.
- "Label on each row" keeps its rows, and the v9 frame keeps its arc headings.
- `test/suites/9l-cards.test.js` checks all of it.
- **The look (step 4b).**
  - **Type colours come from the build.** `data.js` carries `typeColours`, one entry per
    type in the data's order (`tools/build.py`, `pull_type`). Pull draws them; every other
    skin draws a wash by type index, as era washes are (`--type-h0`, `--type-step`).
    - **The stripe** is X-Men's colour for the type's name (`PULL_TYPES`, X-Men's
      TYPE_COLORS), exactly; any other name gets X-Men's fallback, `#666666`.
    - **The badge** is the same colour, darkened by the palette's rule (OKLCH lightness only,
      0.0005 a step, chroma kept) only as far as it must go. Its text then passes 4.5:1 on
      its own tint, a 13.33 % mix of the colour into the card, on **every** paper
      (`PULL_CARDS`, the seven cards Pull draws). SPIN-OFF and EVENT pass as they are.
    - **`PULL_CARDS` must equal the cards drawn.** 40-look reads Pull's card on every paper
      and fails if they differ.
  - **The tint is opaque:** `color-mix(in srgb, <badge> 13.33%, var(--card))`, so contrast
    is measured on the colour actually painted. 80-guards accepts a `color-mix` only when
    every colour and share in it is a token.
  - **Pull's measured card:** 1.45 line height, a 10.5 px year line, a 9 px badge, a 12 px
    count, a 24 × 24 ⓘ, Mark arc buttons with a 1.5 px outline, and a 1 px rule above the
    rows. The other skins keep their own sizes (`--arc-meta-size`).
  - **ⓘ and Mark arc** are outlined in `--soft-edge`, which is Pull's `#8A8577` (3:1 on every
    paper) and the control outline in every other skin.
  - **C and G pass on every paper** (John, 29 Oct). His first rulings (28 Oct)
    passed on Pull's own paper but measured 4.23–4.42:1 (badges) and 2.82–2.94:1 (outline)
    on the grey, sky, rose and lilac papers. Built: MAIN `#206381`, SOLO `#00694D`, MINI
    `#994300` (ruled `#266886`, `#0A6E51`, `#A04600`), and the outline `#8A8577` (ruled
    `#8F8A7C`). `20-build` checks each badge is the least darkening that passes.

### The x frame's rows (session 8, step 5)

- **As the reference's.** The mark, then the title with the core star after it and the note under it, then the
  quiet controls (look up ↗, ✎, ☆) with the bookmark at the row's right end (`app.js`, `xRowHtml`). The v9 frame's
  rows are drawn by `rowHtml` as before.
- **The mark** is the reference's checkbox: on the card, its outline `--mark-edge-w` (Pull 2 px) and `--mark-radius`
  (Pull 5 px); read in `--mark-on` with `--mark-on-ink` (Pull: the ink, and the paper's ✓). Its size stays with the
  Button size setting (John, 9 Oct), so the titles' column starts after it. The Box style draws the reference's
  glyphs: none while unread, ✓ read, ― skipped on a dashed outline, ◐ reading. The v9 frame keeps ☐ ✓ ⊘.
- **The title:** read, in the soft ink struck through in the line colour; skipped, in the soft ink and italic. The
  core star follows it (`--core-size`, the gold), named "core" for screen readers.
- **The note** sits under the title (`--note-size`). A flashback's or an alt's note does too, after "↺ flashback ·"
  or "alt ·", so the x frame has no note badge or popover. Tap to reveal still covers plain notes only, as its
  capability (`HAS.reveal`) says.
- **The quiet controls** have no outline and no fill, at least `--bm-box` (24 px, ruling E; 44 px with large
  buttons), in `--quiet`; a bookmark that is on is in `--gold`. In Pull these are A and B made to pass 4.5:1 on the
  card on every paper: `#6D685B` and `#836400` (A and B revised, John, 29 Oct). In the other skins, the soft ink and the accent.
- **A gap note** is one line in the titles' column, its ↷ or ⟳ inline, on `--gapnote-bg` (Pull: the inset).
- **Table view** ellipsises the title and keeps the core star after it.
- **An event's note** in a card is inset as Mark arc is, so its button's focus ring clears the card's edge, which
  clips for swipe. `10-sweep` focuses every control in every card and checks its ring.

### The x frame's Reading and Reviews (session 8, step 6a)

- **Reading** is the reference's view, not a card (`xReadingHtml`):
  - the counter, "N of M", adds the state once there is one ("· READ", "· BEATEN", "· SKIPPED");
  - the issue centred on the page: its era chip in the era's own colour (white on it in Pull; the wash and the era ink
    elsewhere), the title in the display face (28 px, 22 px at 420 px and under), "arc · TYPE" with the type as
    written and "★ CORE", the note in italics, the blurb under a dashed rule;
  - Skip and Mark Read, 15 px 700, outlined in `--mark-edge-w` and `--mark-on` (Pull: 2 px, the ink), round to
    `--rbtn-radius` (Pull 10 px); the nav row in the soft ink, a disabled step at .3 opacity;
  - the key hint, kept (v3).
- **Reviews** are the reference's cards, one per issue in reading order (John, 8 Oct): the era tag, the issue (it
  jumps there), the stars in the gold, the text, and Edit, which goes to the issue with its review open. The
  heading stays for screen readers only. Reviews kept from the previous version are listed the same way.
- **An era's colour as text.** The review era tag is the era's colour as 10 px text on the card, drawn as given
  (John, 29 Oct), as the tab is. The palette's eleven colours pass 4.5:1 as text on every paper (the lowest 4.54:1). A
  tracker's own colour may not: the build reports it on each paper (`era.colour.onCard`) and warns when the lowest is
  under 4.5:1, and its hint passes as the tag too. 40-look lets such a tag through only at exactly the reported ratio,
  and checks that Pull draws the tag in the era's colour exactly. Anything drawn in an era's colour outside the era box
  carries `.eratok` and the era's tokens (`eraStyle`), so the era colour block applies to it.

### Line height (John, 29 Oct: "make the eras the same size")

- **Pull sets every line at the reference's 1.45** (`--body-lh`, `normal` in the other skins). At `normal` (about 1.3
  for Plex Sans) each era box was 3.9 px short (86.9 px against 90.8), and any text over two or more lines read about
  11 % shorter, which is how X-Men's eras looked 10–15 % bigger.
- **Controls keep the browser's line height,** as the reference's do: a button or a field never inherits the page's
  1.45 there. The rule is at a bare element's weight (`:where()`), so every class rule's own line height still wins.
- **Buttons that are blocks of text** keep the page's line height, because the reference draws them as plain blocks:
  the era and band heads, a card's name and a review's title.
- 45-pull measures line height on every text and the height of the era box, its tab and its strip, so this can't
  drift again. After this: 1786 match and 167 listed.

### The x frame's Settings (session 8, step 6b)

- **The sections stay collapsible** (John, 24 Oct), each drawn as the reference's: a band with a rule under it, its head
  in the mono face, 11 px, upper case, in the soft ink. The icon, the summary and the chevron stay.
- **Rows** are 9 px apart, with the label and its control at either end.
- **On/off settings are switches** (`prefs` in `app.js`), one row each:
  - a group of one is a row with the group's name and the setting's words under it ("Order" / "Newest era first");
  - a larger group is a sub-heading over a row per setting;
  - a switch that is off is the line colour, exactly as the reference's (F); one that is on is in `--mark-on`;
  - its knob moves in `calc(.15s * var(--motion))`, which 20-motion now measures in `::before` and `::after` too.

  The v9 frame keeps its chips.
- **The segmented control** is one joined pill outlined in `--mark-on`. Its segments share it and wrap their own words,
  so "Issues per week" fits at 320 px with the largest text.
- **Buttons** are the reference's small ones, outlined in the control outline, 3:1 on the paper they sit on (as the
  pinned chips). **Swatches** are 24 px (E).
- 45-pull: two Settings differences are left, each ruled; no `step` entry remains anywhere. After this step: 1900 match,
  80 listed.
- **Era selects shrink to fit their row (T7, John, 22 Nov).** Mark era, Mark range and Jump to an era are `select.erasel`.
  A select is as wide as its longest option, so a long era name pushed one past its Settings section at 320 px
  ("Secret Origin to Agent Orange", Green Lantern's third sub-era). `.erasel` and the range's `.sgrp` take
  `min-width: 0; max-width: 100%`. A narrowed select shortens its own text, and the list it opens shows the names
  in full. `10-sweep` checks every control on the List and in Settings with era names long enough to wrap.

## Characters: appearances and per-character CORE (T1, T2)

- **Appearances.** A row's `presence` lists `{who, grade}`, grades `major`, `minor`
  or `cameo`. Characters → Appearances offers a chip per character (several combine
  as OR), as a browse filter.
- **What counts as an appearance (T2).** A three-way choice under the chips:
  - **Lead:** major only;
  - **Appearances:** major and minor, the default;
  - **Including cameos.**

  It is saved by name (`filters.appear`). Lead is offered only when the data uses
  both major and minor grades (`HAS.lead`), and Including cameos only with cameo data
  (`HAS.cameos`). A save from before T2 (`filters.cameos: true`) reads as Including
  cameos and is never written again.
- **Per-character CORE (T1).** A row's `coreFor` names the characters it is core
  for: "the best of Kestrel" as distinct from the tracker's overall `core`.
  - The build fails when a name isn't a character, or isn't in the row's presence
    as major or minor (a cameo can't be core): `test/fixtures/broken/corefor-unknown-character/`,
    `test/fixtures/broken/corefor-cameo-only/` and `test/fixtures/broken/corefor-not-present/`.
  - `data.js` carries `issueCoreFor`, one list of character indices per row, empty
    when no row names any.
  - In the app (`HAS.coreFor`): with no character chosen, ★ and the narrowest depth
    (Barebones, the core path) are the overall CORE, exactly as before. With
    characters chosen, both follow those characters' picks (OR). The Characters
    section says so in one line. `9m-scoped-core` covers it.
  - Only chosen characters who have picks count. If none of them has any, ★ and
    Barebones stay the overall CORE (John, 21 Nov).
  - A chosen character's pick shows at every depth, whatever its own, so the depths
    still nest: Barebones ⊆ Essential ⊆ Everything (John, 21 Nov).

## The workbook

- `tools/build_workbook.py` writes five sheets (Reading Order, Arcs, Eras,
  Creators, Events), each with named, bold, frozen, filterable headers. The
  Reading Order sheet has 33 columns, including Strands, Core for, Presence
  ("Vela (major); Orrin (minor)"), Importance (the row's own, else its arc's), and T6's
  Order date, Order date source and Placed.
  Bytes are deterministic (parts stored, fixed timestamps), so `--check` can
  cover it. Read it by header name; `--shuffle-columns` proves a reader does.
- Web-app-only trackers turn it off: `"deliverables": {"workbook": false}`. The
  build then writes none, `--check` fails if one is left over, and the next
  build removes it.

## The verify gate

- `tools/verify.py` is Research-Repo's `toolkit/verify.py`, byte for byte;
  `tools/verify.lock` records the commit and sha256, and the gate refuses any
  other bytes. Never edit it here.
- **To re-pin** after it changes in Research-Repo: copy it into `tools/`, put
  the new commit and sha256 in `tools/verify.lock`, and run
  `python3 tools/verify_gate.py` and `node test/run.js`.
- `python3 tools/verify_gate.py [dataset.json …]` runs the build's validation,
  `verify.check()` on the stitched rows (adapted by name), and the order the app
  shows (numbers rise within a series; series that ran together interleave).
- **Special numbers and flashbacks (T-X6; John, 16 Dec).** The gate reads them as the build does:
  - A row flagged `SPECIAL_NUMBERING` (#0, #-1, a point issue, a #900 one-shot) goes to `tools/verify.py` without its
    number. It neither fails nor sets the bar for the next issue, as in the build's number check and the order shown.
    Without that, a #900 read between #12 and #13 failed #13.
  - A flashback (`FB`) reads at its story time by design, so the order shown leaves it out of the interleave check,
    as it does ALT rows. Its number is still checked: a flashback series read out of order still fails.
- **An anthology read at its story times (T-X15; John, 29 Dec, from X-Men Code #1).** A row flagged `ANTHOLOGY`
  belongs to a series whose issues are set at different times, each read at its own story time by a cited place
  (X-Men Legends: one issue before X-Factor #43, the next after X-Men (1991) #39). In Story order its numbers can't
  rise, so the build's number check and the order shown pass over it there, and check it in Publication order
  (`altKey`) instead: a wrongly dated issue still fails ("numbering goes backwards in Publication order"). `ANTHOLOGY`
  is a flag, not a type: the series keeps its own type, and its rows keep `FB` where they read before their release.
- **A flashback inside its own run (T-X16; John, 31 Dec, from X-Men Code #1).** A flashback (`FB`) that reads at its
  story time inside its own series' run (New Mutants #81, set between #44 and #45) can't rise with the series in Story
  order. There the build's number check and the order shown check a flashback against its series' other flashbacks
  only, and the rest of the series without it, so a flashback series read out of order still fails (T-X6). Every
  series with a flashback is then checked whole in Publication order (`altKey`): a wrongly dated issue still fails
  ("numbering goes backwards in Publication order ... (a flashback in its run, T-X16)").
- **One or two issues can't interleave (T-X10; John, 18 Dec).** `tools/verify.py` calls two series "blocked, not
  interleaved" when, inside the window they share, every issue of one reads after every issue of the other. A series
  with only one or two issues in that window (an event chapter from another line, read at its on-sale date) is called
  blocked whenever it lands after the other's last issue there, and never when it lands before it. The gate lists that
  finding as a warning, naming the side and its count (`not a failure (T-X10: …)`), and fails every other "blocked"
  finding. It works the pairs out by `tools/verify.py`'s own steps, on the same rows in its order, so two pairs that give the
  same text are told apart. The order shown already skips such a pair by the same rule (fewer than 3 on a side).
  `tools/verify.py` itself is unchanged.
- **Published apart is not read apart (T-X11; from X-Men Code #1).** The order shown calls two series "shown as
  blocks" when, inside the window they share, they switch fewer than a quarter as often as the shorter has issues. A
  tracker that carries one hero's years in a book, then another book's (X-Men: the Beast in Avengers (1963), 1975-81,
  then the Defenders (1972), 1982-85), meets that with every row at its cover month. The gate puts the same rows in
  cover-month order (a month's own order kept) and counts their switches there: when the order shown switches no less
  often, the pair was published apart, and the finding is listed as a warning naming both counts (`not a failure
  (T-X11: …)`). Rows moved into blocks against their dates (a cited place, an event's order) still fail.
- **One after the other is not at once (T-X17; from X-Men Code #1, 2 Jan 2027).** `tools/verify.py` calls two series
  "blocked" when, inside the window they share, every issue of one reads after every issue of the other, however far
  apart their months are. A tracker's ALT era meets that with two series that simply took turns: X-Men's What The--?!
  (1988) #1-4, August to November 1988, then Power Pack (1984) #42-44, December 1988 to March 1989 (event chapters),
  three and four issues, so T-X10 doesn't apply. When the two sides share no cover month in the window, one side's all
  before the other's, the pair came out one after the other, not at once, and there was nothing to interleave: the gate
  lists the finding as a warning naming both runs (`not a failure (T-X17: …)`). A pair that shares a month still fails,
  since within a month the order is the tracker's own. `tools/verify.py` itself is unchanged.

## Testing

- `node test/run.js` (jsdom) and `npm run test:layout` (real Chromium) share
  one runner; any failure, crash or zero assertions fails. Report the count.
- Anything visual is measured in Chromium, never reasoned about.
- Every new check is proved by putting the bug back and watching it fail.
