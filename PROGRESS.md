# PROGRESS — template v3

Updated at the end of every step. The next session starts by reading this file,
`CLAUDE.md`, and Master-Repo `starter/v3/V3-SPEC.md`.

**Harness:** 2230 assertions, 0 failed, 44 suites (T-X17, 2 Jan 2027: +2 in 23-verify-gate; T-X16, 31 Dec: +2 in 23-verify-gate; T-X15, 29 Dec: +2 in 23-verify-gate; T-X14, 28 Dec: +4 in 30-identity, +1 in 10-schema; the Hellfire Gala in five, 26 Dec: +4 in 10-schema; T-X11, 23 Dec: +4 in 23-verify-gate; X-Men's event masters, 19 Dec: +43 in 10-schema; T-X10, 18 Dec: +5 in 23-verify-gate; T-X9, 18 Dec: +21 in 50-events, +10 in 9r-legacy-keymap, +3 in 10-schema; T-X8, 17 Dec: +21 in 50-events, +7 in 9d-story-filters; T-X6, 16 Dec: +5 in 23-verify-gate; T-X1 and T-X2, 16 Dec: +45 in the new 9r-legacy-keymap, +27 in the new 9s-publication-eras, +7 in 9f-visibility; Template #6, 10 Dec: +49 in the new 9q-arrange). **Layout suite (real Chromium, in CI too):** 768 checks, 0 failed, 15 suites (T-X13, 26 Dec: +1 in 45-root, the list one era at a time checks every control; T-X1 and T-X2, 16 Dec: +55 in 10-sweep, two Publication-order sets; +4 in 70-pwa, the old cache handed over; 12 Dec: +109 in 10-sweep, the text check and open arc cards' whole names; Template #6, 10 Dec: +20 in the new 48-arrange, +3 in 60-stack, +2 in 40-look).
Session 1 ended at 307, session 2 at 617, session 3 at 1105, session 4 at 1298 (+ 153 layout checks), session 5 at 1472 (+ 267 layout checks), session 6 at 1547 (+ 353), session 7 at 1645 (+ 409) and session 8's template work at 1720 (+ 468).

---

## 2 Jan 2027 — T-X17: one after the other is not at once (from X-Men Code #1; not merged yet)

X-Men's stage 14 (the ALT era) adds What The--?! (1988), Marvel's parody book. Its #1-4 came out August to November
1988; X-Men already carries Power Pack (1984) #42-44, December 1988 to March 1989, as event chapters (Inferno). In the
window the two share (August 1988 to March 1989) every Power Pack issue is dated after every What The--?! issue, and
`tools/verify.py` calls that "blocked, not interleaved: Power Pack vs What The--?! (1988-1989)", a failure: each side
has three issues or more, so T-X10 doesn't list it. Both books are at their cited dates; they simply took turns.

- **`tools/verify_gate.py`:** `lone_blocks()` also lists a "blocked" pair whose two sides share no cover month in the
  window (one side's issues all dated before the other's) as a warning, naming both runs (`not a failure (T-X17: …)`);
  every reason now names its rule, so T-X10's text is unchanged. A pair that shares a month still fails. `verify.py`
  stays pinned and unchanged.
- **Tests:** `23-verify-gate`, two cases after T-X10's: Iota #1-4 then Kappa #4-6, no month shared, passes with the
  warning; the same with Kappa #4 in Iota #4's month still fails. The first fails with the change taken out. Harness
  2230 (was 2228).
- **Docs:** `BUILD-NOTES.md` ("The verify gate") and the gate's own header.
- `--check` fresh (the demo's data doesn't change).

## 2 Jan 2027 — the event masters: X-Men's stage 14 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 14 (the ALT era) goes on. No code changes.
- **Changed, byte for byte X-Men's stage 14 copies** (X-Men's branch `claude/x-men-code-1`, build `258c794ab750`):
  `age-of-apocalypse` and `secret-wars-2015`. Only `seq` moves (6 and 7 chapters), where the ALT era's new rows sit
  around the chapters X-Men lacks in the same months. No chapter, date or credit changes.
- **Each file's sha256 starts with the hash X-Men's stage 14 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2228, unchanged (`10-schema` validates every master); `--check` fresh.

---

## 31 Dec 2026 — T-X16: a flashback inside its own run (John, from X-Men Code #1)

John, 31 Dec (X-Men's stage 12): "place these 4 at their story time, citing each note: New Mutants #81 (between New
Mutants #44 and #45)". Read there, #81 comes before #45 in Story order, and the build refuses it: "numbering goes
backwards: New Mutants #45 shown after New Mutants #81" (T-X6: a flashback's number is still checked). T-X15 let an
anthology read at its story times; a lone flashback inside a run that isn't one needs the same, without undoing T-X6:
a flashback series read out of order must still fail.

- **`tools/build.py`:** the per-series number check, in the order shown (Story order), checks a flashback (`FB`) against
  its series' other flashbacks only, and the rest of the series without it. A second walk checks every series with a
  flashback whole in Publication order (`altKey`), with T-X15's ANTHOLOGY rows: "numbering goes backwards in Publication
  order: … (a flashback in its run, T-X16)".
- **`tools/verify_gate.py`:** `check_shown()` does the same on the order shown and in Publication order.
- **Tests:** `23-verify-gate`, two cases beside T-X15's: Gamma #6, a flashback read between #2 and #3, passes; the same
  issue dated before #1 fails in Publication order. T-X6's case (a flashback series read #1, #3, #2) still fails.
  Harness 2228 (was 2226).
- **Docs:** `BUILD-NOTES.md` ("The verify gate") and `CLAUDE.md` ("Two orders").
- `--check` fresh (the demo's data doesn't change).

---

## 30 Dec 2026 — the event masters: X-Men's stage 11 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 11 (From the Ashes) goes on. No code changes.
- **Changed, byte for byte X-Men's stage 11 copies** (X-Men's branch `claude/x-men-code-1`, build `6c5afc8a9b24`): `age-of-apocalypse`, `apocalypse-the-twelve`, `avengers-vs-x-men`, `decimation`, `fall-of-the-house-of-x`, `fall-of-the-mutants`, `house-of-m`, `inferno-1988`, `messiah-war`, `mutant-massacre`, `onslaught`, `operation-zero-tolerance`, `secret-wars-1984`, `secret-wars-2015`, `secret-wars-ii`, `utopia`, `x-manhunt`.
  - Each chapter's citation names the reason for its on-sale date under John's new rule (30 Dec: where Marvel Database
    and GCD disagree, "take the one that falls 0-4 months before the cover month"), and `seq` moves where the era's new
    rows and the corrected dates sit around them. One credit changes: X-Manhunt Omega's "Enid Balam" reads "Enid
    Balám", by John's accent rule (S7-D6), now that a new row spells it so. No chapter or date value changes.
- **Each file's sha256 starts with the hash X-Men's stage 11 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2226, unchanged (`10-schema` validates every master); `--check` fresh.

---

## 29 Dec 2026 — the event masters: X-Men's stage 10 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 10 (the Krakoa era) goes on. No code changes.
- **Changed, byte for byte X-Men's stage 10 copies** (X-Men's branch `claude/x-men-code-1`, build `af19a28842e7`):
  - `sins-of-sinister`: the order rule (John, 26 Dec): Storm and the Brotherhood of Mutants #1 and Nightcrawlers #1 now
    read before Immoral X-Men #1, and Immoral X-Men #3 before both #3s. Comic Book Reading Orders, Comic Book Treasury,
    Marvel Guides and How To Love Comics agree, and no source disagrees. The same 11 chapters, listed in that order.
  - `secret-wars-2015`: Armor Wars #½ cites a second source for its date (John's issue audit, 29 Dec); the date stays.
  - `a-x-e-judgment-day`, `dark-web`, `fall-of-x`, `fall-of-the-house-of-x` and `hellfire-gala-2021`: `seq` only, as the
    era's new rows sit around them (X-Corp #3, now a row of its own, keeps no chapter `seq`). Updated after John's 29 Dec
    answers: Giant-Size X-Men: Tribute to Wein & Cockrum stays out (S10-D5), so three of them move again, by `seq`.
- **Each file's sha256 starts with the hash X-Men's stage 10 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2226 with `main` merged in (T-X15's two tests; `10-schema` validates every master); `--check`
  fresh.

---

## 29 Dec 2026 — T-X15: an anthology read at its story times (John, from X-Men Code #1)

John, 29 Dec (X-Men's stage 10): stories set in the past read at their story time, each by a cited place (his 18 Dec
rule). X-Men Legends (2021) is an anthology whose issues are set at different times (#12 and #11 in 1988-89, #3-4 in
1989, #1-2 after X-Men (1991) #39), so in Story order its numbers can't rise, and the build and the gate refused it
(T-X6: a flashback's number is still checked). John approved T-X15 ("A, with two conditions"):
1. "ANTHOLOGY is a flag, not a type, so X-Men Legends stays SPIN-OFF."
2. "The skip covers Story order only. Publication order still checks every ANTHOLOGY series' numbers, so a wrongly
   dated issue is still caught."

- **`schema/dataset.schema.json`:** `ANTHOLOGY` joins the row flags.
- **`tools/build.py`:** `FLAG_BITS` gains `ANTHOLOGY` (64). The per-series number check passes over an ANTHOLOGY row in
  the order shown (Story order), and a second walk checks ANTHOLOGY rows in Publication order (`altKey`): "numbering goes
  backwards in Publication order: … (ANTHOLOGY, T-X15)".
- **`tools/verify_gate.py`:** `check_shown()` does the same on the order shown and in Publication order.
- **Tests:** `23-verify-gate`, two cases beside T-X6's flashbacks: an ANTHOLOGY series read #1, #3, #2, #4 in Story order
  passes, and the same series with #2 dated after #8 fails in Publication order (the build, and `verify.py`'s date
  order). Harness 2226 (was 2224).
- **Docs:** `BUILD-NOTES.md` ("The verify gate") and `CLAUDE.md` ("Two orders").
- The demo rebuilds (its `data.js` carries the flag bits); `--check` fresh.

---

## 29 Dec 2026 — the event masters: X-Men's stage 9 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 9 (ResurrXion) goes on. No code changes.
- **Changed, byte for byte X-Men's stage 9 copies** (X-Men's branch `claude/x-men-code-1`, build `6fbe886b8f6a`):
  `a-x-e-judgment-day` and `age-of-apocalypse`, one chapter's `seq` each, as their eras' new rows sit around them. The
  chapters stay the same: 1,256 in X-Men's 47 events, and no date or credit changes.
- **Each file's sha256 starts with the hash X-Men's stage 9 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2224, unchanged (`10-schema` validates every master); `--check` fresh.

---

## 28 Dec 2026 — the event masters: X-Men's stage 8 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 8 (Bendis to IVX) goes on. **It builds on T-X14 (template PR #36)**,
whose branch it starts from: Inhumans vs. X-Men's two re-lettered ids pass the schema only with it. Merge #36 first.
No code changes.
- **Changed, byte for byte X-Men's stage 8 copies** (X-Men's branch `claude/x-men-code-1`, build `acf2ee7af5f9`):
  `avengers-vs-x-men`, `inhumans-vs-x-men` and `secret-wars-2015`. The chapters stay the same: 1,256 in X-Men's 47
  events, none added or removed, and no date or credit changes.
  - **Inhumans vs. X-Men:** Deadpool & the Mercs for Money (2016) #7-8 became X-Men rows (S4-D7). Their volume starts
    in the same year as Vol 1, so their `issueId`s take T-X14's letter (`deadpool-and-the-mercs-for-money-2016b-7`,
    `-8`; X-Men keeps their live ids as the rows' `id`), they drop the `seq` a chapter X-Men lacks carries, and they
    read in X-Men's order; 5 chapters' `seq` changes with them.
  - **Secret Wars (2015)** (149 chapters) and **Avengers vs. X-Men** (1): `seq` only, as the era's new rows sit around
    them.
- **Each file's sha256 starts with the hash X-Men's stage 8 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2224, unchanged (`10-schema` validates every master); `--check` fresh.

---

## 28 Dec 2026 — T-X14: two volumes of one series that start in the same year (from X-Men Code #1, for John's OK)

X-Men's stage 8 (Bendis to IVX) has Uncanny Avengers' Vol 2 and Vol 3, which both start in 2015 (Marvel Database:
Vol 2 #1 cover March 2015, on sale 28 Jan 2015; Vol 3 #1 cover December 2015; GCD's series 86102 and 93076 both begin
in 2015). The convention `<series>-<volume-start-year>[-<token>…]` gives both `uncanny-avengers-2015-1`, and a build
can't hold two rows with one `issueId`. Opened as its own pull request, per the working method, while stage 8 goes on.
- **The change:** a volume-start-year token may carry one letter (`2015a`, `2015b`), given to each volume of a series
  that starts in the same year as another, in volume order. It follows the Spider-Man tracker's "Spider-Gwen (2015A)" and
  "(2015B)". The row's `vol` is `2015a`; its title says "(2015A)". Every other id is unchanged.
- **Files:** `tools/build.py` (`YEAR_TOKEN_RX` takes one letter after the year); `schema/dataset.schema.json` (the
  `issueId` pattern, and a row's `vol`) and `schema/event.schema.json` (a chapter's `vol`); `test/suites/30-identity`
  (two valid ids; two rejected, two letters and a letter before the year) and `10-schema` (four more cases where the
  schema and the build must agree, and every `vol` pattern); `CLAUDE.md`, `BUILD-NOTES.md` and the Skill's `SKILL.md`
  (the convention).
- **Tests:** harness 2224 (+4 in 30-identity, +1 in 10-schema), 0 failed; `--check` fresh. Master-Repo's `starter/STANDARDS.md` states
  the convention too; this session may not edit it, so it is noted for John.

---

## 28 Dec 2026 — the event masters: X-Men's stage 7 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 7 (the Utopia era) waits for his merge. No code changes.
- **Changed, byte for byte X-Men's stage 7 copies** (X-Men's branch `claude/x-men-code-1`, build `a6ef0f97fd12`, with
  John's stage 7 answers of 28 Dec): `messiah-war`, `utopia`, `necrosha`, `second-coming`, `avengers-vs-x-men` and
  `fall-of-the-house-of-x`. The chapters stay the same: 1,256 in X-Men's 47 events, none added or removed, and no date
  changes.
  - **Chapters that became X-Men rows** in stage 7 (S4-D7) drop the `seq` a chapter X-Men lacks carries: Dark Avengers
    #7-8 (Utopia), X-Factor #204-206 (Second Coming), and X-Men Legacy #266-270 and Avengers Academy #29-34 (Avengers
    vs. X-Men). 29 chapters' `seq` changes with them.
  - **Avengers vs. X-Men's order** follows X-Men's rows: the joined chapters at their own dates, and X-Men's order rule
    (John, 26 Dec; S6-D3), whose four cited places put Wolverine and the X-Men #9 before Avengers vs. X-Men #2, X-Men
    Legacy #267 before Avengers vs. X-Men #4, X-Men Legacy #270 before Wolverine and the X-Men #14, and Wolverine and
    the X-Men #16 before Avengers vs. X-Men #11 (Comic Book Reading Orders, Crushing Krisis, Comic Book Treasury and
    Marvel Guides agree, none against).
  - **Creator names** (John, 28 Dec, S7-D6, a standing rule: "when two spellings of a creator differ only by accents,
    the accented one wins, whatever the row counts"): Ramón Pérez in Avengers vs. X-Men and Necrosha, Jerome Opeña in
    Fall of the House of X.
- **Each file's sha256 starts with the hash X-Men's stage 7 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2219, unchanged (`10-schema` validates every master); `--check` fresh.

---

## 27 Dec 2026 — the event masters: X-Men's stage 6 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 6 (Morrison and the 2000s) waits for his merge. It builds on the stage
5 masters (template PR #33, which also changes `apocalypse-the-twelve`), so it shows only its own change once #33 is
merged. No code changes.
- **Changed, byte for byte X-Men's stage 6 copies** (X-Men's branch `claude/x-men-code-1`, build `cf60c2db6937`, with
  John's stage 6 answers of 27 Dec): `mutant-massacre`, `apocalypse-the-twelve`, `house-of-m`, `decimation` and
  `secret-wars-ii`. The chapters stay the same: 1,256 in X-Men's 47 events, none added or removed.
  - **Mutant Massacre** (John's order fix (1), 27 Dec): Daredevil #238 reads just before Uncanny X-Men #213, after
    Power Pack #27, Thor #374 and X-Factor #11. Power Pack #27, a chapter X-Men lacks, reads just before #212 and takes
    its `seq` from December 1986's rows.
  - **Apocalypse: The Twelve** (John's order fix (2)): Wolverine #147 just before Cable #76.
  - **House of M:** X-Men's order rule (John, 26 Dec), which keeps every order 4+ sources agree on with none against.
    10 chapters X-Men lacks move: the Spider-Man, Fantastic Four and Iron Man: House of M issues, and Mutopia X #4.
    Uncanny X-Men #462-465 became X-Men rows (S4-D7) and drop their `seq`; 30 chapters' `seq` changes.
  - **Decimation:** the four chapters that became X-Men rows drop their `seq`; 9 chapters' `seq` changes with them.
  - **Secret Wars II** (S6-D3, John, 27 Dec: "The order rule"): the order rule wins over stage 4's item 1. X-Men's rows
    Dazzler #40, The Thing #30, Thor #363 and Amazing Spider-Man #274 each read just before the row 4 sources agree they
    precede, and the event lists X-Men's own chapters in that story order.
- **Each file's sha256 starts with the hash X-Men's stage 6 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2219, unchanged (`10-schema` validates every master); `--check` fresh.

---

## 26 Dec 2026 — the event masters: X-Men's stage 5 changes (John, from X-Men Code #1)

John's rule for the event files (26 Dec, S4-D15): "The event files' master copy is the template's, so open that as its own
PR and keep working." Opened while X-Men's stage 5 (The 90s) goes on. No code changes.
- **Changed, byte for byte X-Men's stage 5 copies** (X-Men's branch `claude/x-men-code-1`, build `4bdc13faaa04`, with
  John's stage 5 answers of 27 Dec):
  `age-of-apocalypse`, `apocalypse-the-twelve`, `legion-quest`, `magneto-war`, `onslaught`, `secret-wars-2015` and
  `x-cutioners-song`. The chapters stay the same: 1,256 in X-Men's 47 events, none added or removed.
  - **Chapters that became X-Men rows** in stage 5 drop the `seq` a chapter X-Men lacks carries, and the chapters it
    lacks next to them take a new `seq` from them (T8). That's 25 chapters' `seq` in six files. After S5-D4 (John, 27
    Dec: "S5-D4 Change answer to B Kepp firestar issue"), Marvel Holiday Special 1993 left X-Men's January 1994, so X-Men
    Ashcan #1, Age of Apocalypse's first chapter, takes its `seq` from that month's rows as they are now.
  - **Onslaught:** two pairs within a cover month read the other way. X-Force #57 now reads before Avengers (1963) #401
    (August 1996), and X-Factor #126 before Amazing Spider-Man (1963) #415 (September 1996). That is stage 1's rule: an
    event lists X-Men's own chapters in its story order and each chapter it lacks by its on-sale date. X-Force #57 and
    X-Factor #126 are X-Men rows now. No pair has four sources agreeing to read it otherwise (X-Men's order rule, 26 Dec).
  - **Secret Wars (2015):** Armor Wars #½ gains `SPECIAL_NUMBERING`. A half issue is a number below 1, as #0 and #-1 are
    (Green Lantern's rule).
- **Each file's sha256 starts with the hash X-Men's stage 5 build carries for it** (47 of 47).
- **Untouched:** `events/README.md`, Green Lantern's nine masters, the code, and the demo, which has no events.
- **Tests:** harness 2219, unchanged (`10-schema` validates every master); `--check` fresh.

---

## 26 Dec 2026 — T-X13: the reachability sweep checks the list one era at a time (from X-Men Code #1, for John's approval)

Opened as its own pull request while X-Men's stage 5 goes on (John, 20 Dec: "a template change (open it as a pull request
and keep working while it waits)"). Asked as S5-D5 in X-Men's stage 5 form, with this as the default (A).
- **Why:** on X-Men's stage 5 trial build (6,109 rows), CI's layout suite took 114 to 140 of the job's 180 minutes in
  three runs, against 47 to 70 on stage 4's data (5,165 rows). 90 to 107 of them were 45-root's reachability sweep (31
  to 51 on stage 4). The same data varies by runner.
  - It hit-tests each of the open list's 35,337 controls in 4 skins at 3 sizes. On that page (127,049 elements) each hit
    test costs about 5 ms at any point, scrolled to or not, and the cost grows with the page. Stage 6 would reach or pass
    180 (X-Men's Research-Repo `proofs/ci-time-stage5.json`).
  - Tried, and not proposed: a hit test batched once per screen gave the same results on 120 fixture states with five
    kinds of cover, but no gain. Four passes at once were 1.9 times faster.
- **The change:** `test/layout/45-root.test.js`, the reachability section only.
  - After Expand all, the list is checked with each era open on its own in turn, every other era closed, in every skin
    and size. It is also checked once with every era open, in the first skin at 390 px.
  - A second check proves nothing is skipped. Each era alone shows no control of another era, and the controls in the
    era bodies, counted over the passes, equal the controls in them with every era open. It also fails if it finds no
    era bodies.
  - `lib.js` `reachability()` is unchanged. 40-look, 48-arrange and 50-table still check their fixtures with everything
    open.
- **Measured (locally, X-Men's trial build):** one pass over the open list takes 157 s; one era at a time, 24 s per skin
  and size for the same controls. 45-root as a whole took 14.9 minutes (469,773 controls checked, 144 era passes, 7 of
  7 passed), against about 39 before.
- **Tests:** harness 2219, unchanged. Layout suite 768 (+1 in 45-root). `--check` fresh.

---

## 26 Dec 2026 — the event masters: X-Men's stage 4 changes, and the Hellfire Gala in five (John, from X-Men Code #1)

- **Decided (John, 26 Dec):** "Each Hellfire Gala is its own event, read at its own point in time: Gala 2021 (with the
  2021 guide), Gala 2022 (with the 2022 guide), Gala 2023 (it also opens Fall of X), Hellfire Vigil (2025) and The
  Hellfire Murder (2026). Do it in stage 4. The event files' master copy is the template's, so open that as its own PR
  and keep working." No code changes.
- **Added to `events/`:** `hellfire-gala-2021` (16 chapters), `hellfire-gala-2022` (2), `hellfire-gala-2023` (2),
  `hellfire-vigil-2025` (1) and `hellfire-murder-2026` (1): the 22 chapters of `hellfire-gala`, each in the year
  Marvel Database's "Hellfire Gala" page (revision 11073484) files it under, or by its cover year where the page
  doesn't list it. Each chapter keeps its `issueId`. Each file's `splitFrom` names the event it came from.
- **Removed:** `events/hellfire-gala.json`. No tracker but X-Men lists it, and X-Men's stage 4 lists the five instead.
- **Changed, byte for byte X-Men's stage 4 copies** (ASIMKARD/X-men#3, merged 26 Dec): `a-x-e-judgment-day`,
  `age-of-apocalypse`, `avengers-vs-x-men`, `dark-web`, `fall-of-the-mutants`, `fall-of-x`, `inferno-1988`,
  `mutant-massacre` and `secret-wars-ii`. These carry stage 4's dates and the order check John asked for on 26 Dec,
  each moved chapter with its cited `place` in the tracker (T6). The chapters stay the same; 1,256 in X-Men's 47.
- **Each file's sha256 starts with the hash X-Men's stage 4 build carries for it** (47 of 47).
- **`events/README.md`:** the five galas in the "From X-Men" table, by their first chapter's cover date, then its on-sale
  date. X-Men keeps the same README byte for byte.
- **Untouched:** Green Lantern's nine masters, the code, the demo (which has no events, so `data.js` and the build are
  as they were).
- **Tests:** harness 2219 (+4: `10-schema` validates every master against `schema/event.schema.json`); `--check` fresh.

---

## 26 Dec 2026 — T-X12: CI's time limit, 90 → 180 minutes (John, from X-Men Code #1)

John's answer (26 Dec, S4-D16): "Raise the limit to 180".
- **Why:** X-Men's stage 4 (5,165 rows, ASIMKARD/X-men#3) passed CI in 73 of its 90 minutes, against 39 on its 3,485 rows
  of stage 3. Most of it, 54 minutes, is 45-root's reachability sweep on the tracker's own data. It scrolls to each of
  the list's 29,429 controls and hit-tests it there, in every skin and width, and on a 623,675-px page each scroll and
  hit-test costs about 5 ms. That cost grows with the page, so the time grows faster than the rows. The next era (the
  90s) would pass 90 (X-Men's Research-Repo `proofs/ci-time-stage4.json`).
- **The change:** `.github/workflows/harness.yml`, `timeout-minutes: 180`, with the reason in its comment. Nothing else.
  GitHub allows 360. A smaller tracker still takes as long as before.
- **Tests:** harness unchanged (no test reads the limit); `--check` fresh.

---

## 23 Dec 2026 — T-X11: published apart is not read apart (from X-Men Code #1, for John's approval)
Opened as its own pull request while X-Men's stage 4 goes on (John, 20 Dec: "a template change (open it as a PR and
keep working while it waits)").
- **Why:** X-Men's stage 4 (the Claremont era) passes the build and `verify.py`, and fails one finding of the order
  shown: "shown as blocks: Avengers (1963) vs Defenders (1972), 1974-1985: 6 switches over 75+35 issues". Every one of
  those rows reads at its cover month (no adjacent pair against it): X-Men carries the Beast's Avengers years (1975-81)
  and then the Defenders' (1982-85), and two Defenders issues of 1974 open the window. In cover-month order they switch
  6 times too.
- **The change, `tools/verify_gate.py` only:** `check_shown` counts, for a pair it would call blocks, the switches of the
  same rows in cover-month order (a month's own order kept). When the order shown switches no less often, the finding
  is listed as a warning naming both counts; otherwise it fails as before. `verify.py` is unchanged (still the pin).
- **Tests: `23-verify-gate` (+4).** Two series published apart pass with one warning; `verify.py` has no finding on
  them either; the same blocks shown when their dates interleave (read there by a cited place) still fail; the
  flashback case shown against its dates still fails with no warning.
  - **The bug-back proof** (Research-Repo `scripts/tx11_bugback.py`, `proofs/tx11-bugback.json`): four bugs, each caught.
- **Nothing else changes** (Research-Repo `scripts/tx11_same_data.py`, `proofs/tx11-same-data.json`): the gate's
  output on the template, its fixtures, Green Lantern, Absolute and X-Men as it is live is the same as before; on
  X-Men's stage 4 the one "shown as blocks" failure becomes the T-X11 warning.
- **Docs:** BUILD-NOTES, "The verify gate".

## 20 Dec 2026 — working through a stage without stopping (John, from X-Men Code #1)

- **John (20 Dec), word for word:** "From now on, work through each stage without stopping for my answers: 1. When a
  question comes up, take the Recommended option that follows my existing rules, note it as a default, and keep going.
  2. Collect every question and ask them all together at the end of the stage, each with the default you used. I'll
  approve or change them in one go. 3. Do the work that depends on an open default last, so a change is quick to redo.
  4. Stop early only for: something going live or being merged, a template change (open it as a PR and keep working
  while it waits), or a clash with one of my locked rules. Also add this to the template's CLAUDE.md, under "Working
  method", in your next template PR, so every future session works this way."
- **`CLAUDE.md`, "Working method":** the four points, and a line that the say-so rules still stop work (point 4) and a
  session that must end still ends at a finished step ("Stop cleanly").
- **Nothing else changes.** Tests: harness 2211, layout 767, both unchanged.

## 19 Dec 2026 — the event masters: X-Men's 43 events (John, from X-Men Code #1)

- **Decided (John, 19 Dec):** "After the stage 1 merge (Recommended)": one template PR adding X-Men's 43 event files to
  `events/` byte for byte, with a "From X-Men" table in `events/README.md`; no code changes. X-Men's stage 1 merged on
  19 Dec (X-men PR #1, `075780e`, tagged `v2`).
- **Added to `events/`:** X-Men's 43 events, from Secret Wars (1984) to Age of Revelation, 1,256 chapters in all, each
  byte for byte X-Men's copy at `075780e` (live as v2, build `153c03610394`, every live file checked by hash). Each
  file's sha256 starts with the hash X-Men's build carries for it.
- **Untouched:** Green Lantern's nine masters (X-Men's copies of them are byte for byte these; X-Men lists none of them).
- **`events/README.md`** lists the 43 under "From X-Men", by their first chapter's cover date.
- **Nothing else changes:** the demo has no events, so `data.js` and the build are as they were.
- **Tests:** harness 2211 (+43: `10-schema` validates every master against `schema/event.schema.json`).

## 18 Dec 2026 — T-X10: one or two issues can't interleave (John, from X-Men Code #1)
John's answer (18 Dec): "Approve, add to PR #25". PR #25 was merged (`e226290`, T-X1 to T-X9) before this commit reached it, so it is its own PR, #26, on the same branch started again from `main`.
- **Why:** X-Men's stage 1, rebuilt with John's 18 Dec answers, passed everything but five `verify.py` findings, all
  "blocked, not interleaved", all with one issue on a side: Amazing Spider-Man (1963) #415 (Onslaught), Excalibur
  (1988) #100 and X-Factor (2005) #204, event chapters from other lines read at their on-sale dates. `verify.py` calls
  a lone issue blocked whenever it lands after the other series' last issue in the window they share. Before, these
  were hidden only because a chapter a tracker lacks had no `seq` and sorted first in its month; X-Men's chapters now
  carry the `seq` of the place they read, which also fixed a real finding (Invincible Iron Man (2023) #10 after #11).
- **The change, `tools/verify_gate.py` only:** `lone_blocks()` works out, by `verify.py`'s own steps on the same rows
  in its order, the "blocked" pairs where a side has fewer than 3 issues in the shared window (the rule `check_shown`
  already uses). The gate lists each such finding as a warning, naming the side and its count, and fails every other.
  `verify.py` is unchanged (still the pin).
- **Tests: `23-verify-gate` (+5).** One and two issues read after the other series' last one pass, each with one
  warning naming the side and its count; three fail; a lone issue read before it gives no finding and no warning; two
  pairs with the same text are told apart (the lone one warns, the real block fails).
  - **The bug-back proof** (Research-Repo `scripts/tx10_bugback.py`, `proofs/tx10-bugback.json`).
- **Nothing else changes** (Research-Repo `scripts/tx10_same_data.py`, `proofs/tx10-same-data.json`): the gate's
  output on the template, its fixtures, Green Lantern and Absolute is the same as before.
- **Docs:** BUILD-NOTES, "The verify gate".

## 18 Dec 2026 — T-X9: a row's own Complete only, and a row with two old keys (John, from X-Men Code #1)
John's answer (18 Dec): "Approve, add to PR #25". The fifth commit on PR #25.
- **Why:** two of John's 18 Dec answers on X-Men's stage 1 need what v3 couldn't do.
  - "All 39, Complete only": 17 of the 39 tie-ins from other lines are in no X-Men event (16 on Comic Book Reading
    Orders' Krakoa-era list, Avengers Academy #22 on its Regenesis page). Until now a row could be Complete only only
    as an event's tie-in.
  - "Carry to New X-Men Annual": X-Men (1991) Annual 2001's old marks go to the New X-Men Annual 2001 row, which has
    its own old key too. A row could take only one old key.
- **The change:**
  - `tools/build.py`:
    - a tracker's own row may say `"complete": {"source": …}`: it reads only in the Complete view, keeping its id, its
      place in both orders, its old keys and marks. Refused on a gap note, without a non-empty source or with more in
      it, on an own row an event lists (T-X8 decides that one), and on a chapter in an event file;
    - a row's `legacy.key` may be a list of distinct old keys; `data.js`'s `legacy.k` maps each to the row. Refused
      empty, with an empty key, or with a key twice.
  - `schema/dataset.schema.json` (`complete`, the list), and `BUILD-NOTES.md`, `MIGRATING.md`, `events/README.md` and
    `CLAUDE.md`.
  - No app code: the app already follows `issueCompleteOnly` (its Essential/Complete switch shows for any
    Complete-only row) and never overwrites a mark, so of two old keys the first mark found is kept.
- **Tests:**
  - **`50-events` (+21):** the row's view, its id, both orders unchanged, the counts and the event's figures; the
    minimal fixture (no events) with one Complete-only row offers the switch; its old key kept; seven refusals.
  - **`9r-legacy-keymap` (+10):** two old keys mapped to one row, the first mark kept and one bookmark; four refusals.
  - **`10-schema` (+3):** the schema takes and refuses the same shapes as the build.
  - **The bug-back proof** (Research-Repo `scripts/tx9_bugback.py`, `proofs/tx9-bugback.json`): each of eleven bugs
    put back is caught (nine in the build, two in the schema); clean after, 205 of 205.
- **Nothing else changes** (Research-Repo `scripts/tx9_same_data.py`, `proofs/tx9-same-data.json`): the six fixtures,
  Green Lantern (`2b72499`) and Absolute (`a7eea3d`) build byte for byte as before.
- **Gates:** harness 2,163 assertions, 0 failed, 44 suites; layout suite 767, 0 failed, 15 suites; `--check` fresh.

## 17 Dec 2026 — T-X8: an event's own rows follow its relevance, and an event read in the ALT order (John, from X-Men Code #1)
John's answer (17 Dec): "Approve, add to PR #25" (Research-Repo `sessions/2026-12-16-x-men-1/t-x8-design.md`). The
fourth commit on PR #25.
- **Why:** X-Men's event files (its stage 1) need two things v3 couldn't do.
  - A tracker's own row merged into an event was always Essential, so X-Men's Thor #373–374, other heroes' tie-ins to
    Mutant Massacre, couldn't be Complete only as brief Q34 asks, short of dropping the rows and their saved marks.
  - An event read in the ALT era couldn't list a chapter the tracker lacks: T8 fails any tie-in after an ALT row. X-Men
    has two: Age of Apocalypse (8 chapters it lacks) and Secret Wars (2015) (218).
- **The change:**
  - `tools/build.py`:
    - an own row follows the chapter's role and relevance (Complete only when a tie-in not relevant here), keeping its
      id, old keys and marks;
    - the event's counts follow, and T9's `first` is the first chapter Essential view shows;
    - `events[].alt: true` makes each chapter the tracker lacks ALT, in this tracker only, and lets it read after an
      ALT row. After a row that isn't ALT, it fails the build.
  - `schema/dataset.schema.json` (`events[].alt`), and `BUILD-NOTES.md`, `events/README.md` and `CLAUDE.md`.
- **Tests:**
  - **`50-events` (+21):** an own row Complete only, keeping its id and its old key (a keymap-v1 variant); a `core` own
    row stays Essential; the counts; `first`; an ALT event's chapters ALT and in order; both failures; a non-boolean
    `alt`.
  - **`9d-story-filters` (+7):** the Complete-only own row hidden in Essential view and listed in Complete view, in
    both frames.
  - **The bug-back proof** (Research-Repo `scripts/tx8_bugback.py`, `proofs/tx8-bugback.json`): each of the seven
    parts undone in turn is caught (the first by 6 checks, the rest by 1 each); clean after, 137 of 137.
- **Nothing else changes** (Research-Repo `scripts/tx8_same_data.py`, `proofs/tx8-same-data.json`).
  - The six fixtures build byte for byte as before.
  - Green Lantern (`2b72499`): its own `build.py` with the change builds the same `data.js`, `sw.js`, manifest and
    `index.html` as without it. That is its committed build.
  - Absolute (`a7eea3d`, no events): the template's build before and after gives the same bytes.
- **Gates:** harness 2,129 assertions, 0 failed, 44 suites; layout suite 767, 0 failed, 15 suites; `--check` fresh.

## 16 Dec 2026 — T-X7: CI's time limit, 25 → 90 minutes (John, from X-Men Code #1)
John's answer (16 Dec): "90 minutes". The third commit on PR #25.
- **Why:** X-Men's branch (3,485 rows) passed every gate locally, and in CI the build check, the verify gate and the
  harness passed. The job was then cancelled at 25 minutes, partway through the layout suite, with nothing failed.
  - On X-Men's data the layout suite takes about 40 minutes, 19 of them in 45-root's reachability sweep: about
    272,000 controls, in 4 skins at 3 sizes.
  - The X-line expansion roughly doubles the rows.
- **The change:** `.github/workflows/harness.yml`, `timeout-minutes: 90`, with the reason in its comment. Nothing else.
  A smaller tracker still takes as long as before (Green Lantern about 13 minutes).

## 16 Dec 2026 — T-X6: the verify gate reads special numbers and flashbacks as the build does (John, from X-Men Code #1)
John's answer (16 Dec): "Approve, add to PR #25" (Research-Repo `sessions/2026-12-16-x-men-1/t-x6-design.md`).
- **Why:** X-Men's first v3 build passed `tools/build.py`, and the gate failed it on two things the build accepts.
  - `verify.py` spared a `SPECIAL_NUMBERING` row but let it set the bar, so Deadpool (2008) #17 failed after #900
    (4 failures: the #900 and #1000 one-shots of two series).
  - The order shown called a flashback series read at its story time "shown as blocks" against the series published
    alongside it (6 failures, all X-Men: The Hidden Years).
- **The change, `tools/verify_gate.py` only:**
  - `adapt()` hands `verify.py` a `SPECIAL_NUMBERING` row without its number. `verify.py` is unchanged (still the pin).
  - `check_shown()` leaves `FB` rows out of the interleave check, as it does ALT rows; their numbers are still checked.
- **Tests: `23-verify-gate` (+5).**
  - A #900 flagged between #12 and #13 passes; unflagged, it is stopped ("#13 after #900").
  - An eight-issue `FB` series placed at its story time, beside a series published with it, passes; without `FB`, it
    is stopped ("shown as blocks"); read out of order, it is still stopped.
  - **The bug-back proof** (Research-Repo `scripts/tx6_bugback.py`, `proofs/tx6-bugback.json`): with either half
    undone, its check fails (2 of 2 caught); the suite is clean after.
- **Docs:** BUILD-NOTES, "The verify gate".

## 16 Dec 2026 — T-X2: Publication order in the eras rows were published in (John, from X-Men Code #1)
John's words (16 Dec): "Release order and publication order are the same; the other one should be story order"; asked about the
era boxes, "Keep eras"; on the note, "Call it publication order and story order", then "Approve as revised" (Research-Repo
`sessions/2026-12-16-x-men-1/t-x2-design.md`). One PR with T-X1.
- **Why:** Publication order sorted inside each story era. So X-Men's flashbacks (Wolverine: The Origin, out in 2001) would
  sit in their story era in both orders, and every ALT book in the ALT era at the end.
- **The data:** `franchise.publicationEras: true` (schema; off by default).
- **The build (`tools/build.py`):**
  - **Each row's publication era:** a home row (no `sortDate`, no `place`, not moved by T8, not ALT) keeps its era. Every
    other row takes the era of the home row just before it by `altKey`, or the first one after.
  - **It refuses:**
    - a value that isn't true or false;
    - the option where Publication order would equal the story order;
    - the option with no home row.
  - **`data.js` `issuePubEra`** is written only when some row moves. The report lists the moves (`publicationEras`).
- **The app (`app.js`):**
  - `eraOf(i)` and `eraRows(e)` give the publication era in Publication order (with `issuePubEra`), and the story era
    otherwise. `PUB_ERA_ROWS` is built once, beside `ERA_ROWS`.
  - **They drive, in Publication order:** the era boxes and their rows; each era's count, bar, time left and finish-by
    line; the era filter; the jump bar; Mark era and Mark range; the bookmarks' order; and a jump's era.
  - An era with no rows in Publication order isn't drawn.
  - `HAS.publication` is on when some row moves.
- **The same as before:** Story order and Arc order; the header's totals; the Reading tab (`readerList` reads the story
  eras, as it did); the reviews' and the Reading card's era.
- **Tests:**
  - **`9s-publication-eras` (new, 27):**
    - the derivation: each kind of moved row, the row out before any home row, every home row kept;
    - the three refusals;
    - `data.js`: no `issuePubEra` without the option, and the same data.js byte for byte with `false`;
    - Story and Arc order the same as without the option;
    - in Publication order: the era counts, the empty era not drawn, the header's totals, Echo's rows by release, the era
      filter, a jump, and Mark era marking the rows shown;
    - switching back;
    - the Reading tab step for step.
  - **`9f-visibility` (+2):** the option with no row to move writes no `issuePubEra` and offers nothing more.
  - **`10-sweep` (Chromium):** two new sets, Publication order with moved rows, default and large, at 320, 360 and 390 px.
  - **The shared fixture:** `test/lib/helpers.js` `pubEra()`, the basic fixture with a flashback, a placed row, an event
    chapter and a prelude added, each drawn in another era.
- **Docs:** BUILD-NOTES, "Publication order in the eras rows were published in".

## 16 Dec 2026 — T-X1: an old tracker with its own keys, and its old worker's cache (John, from X-Men Code #1)
John approved the design note as written (16 Dec; Research-Repo `sessions/2026-12-16-x-men-1/t-x1-design.md`), and one
template PR for T-X1 and T-X2.
- **Why:** X-Men moves onto v3 in place. The tracker before v3 keeps everything under three keys of its own
  (`xmen_progress_v1`, `xmen_reviews_v1`, `xmen_settings_v1`), keyed by era and title, with one review per arc.
  v3's one legacy format (`v2`) can't read them. Its service worker's cache (`pull-list-v2`) would be left behind, because a
  v3 worker deletes only its own caches.
- **One name changed from the note: the format is `keymap-v1`, not `xmen-v1`.** The template's guard (80-guards) allows
  no franchise name in template code, and the format's name sits in `app.js`. Nothing else changed.
- **The data:**
  - `franchise.storage.legacy.format` may be `keymap-v1`, which reads `<prefix>progress_v1`, `<prefix>reviews_v1` and
    `<prefix>settings_v1`.
  - `franchise.storage.legacy.cache` (any format) names the old worker's cache.
  - A row's `legacy: {key, arc}` gives its old keys. One old key may sit on several rows (a split bundle).
- **The build (`tools/build.py`) refuses:**
  - a row's `legacy` for a format without a key map;
  - `legacy` on a gap note, in an event file, empty, or `arc` alone;
  - an unknown format;
  - an old cache name this tracker's own caches use, or one that isn't a cache name.

  It writes `data.js` `legacy: {k: {oldKey: [rows]}, a: {oldArcKey: firstRow}}` only when some row has one. `sw.js` gets
  `const OLD = [...]`.
- **The app (`app.js`):**
  - `LEGACY_READERS['keymap-v1']`;
  - `legacyRows()`: an old key reaches its rows through `D.legacy`, or is the row's id as before;
  - `importLegacy()`:
    - a mark reaches every row its key sits on;
    - a bookmark goes on the first;
    - an old arc review goes on its arc's first row in the reading order;
    - nothing overwrites a v3 mark or review;
    - an unmatched review is kept;
  - `legacySettings()`: `firstSkin()` reads the old pick by the format (for `keymap-v1`, inside `settings`).
- **The service worker (`tools/templates/sw.js`):** on activate it also deletes exactly the caches in `OLD`.
- **Tests:**
  - **`9r-legacy-keymap` (new, 44):** the data.js map; the build's ten refusals; the import (marks, the split bundle,
    bookmarks, arc reviews, the kept review, the toast); a spy proving no write to any old key; once only; the re-run fills
    gaps only; light opens Pull and dark opens Night; a missing or unknown pick opens the default.
  - **`9f-visibility` (+5):** a `keymap-v1` source offers "Import from previous version", and the button imports by old
    key.
  - **`70-pwa` (Chromium, +4):** a page under an old worker with cache `pull-list-v2`, beside `pull-list-v3` and
    `other-v5`. The new worker deletes `pull-list-v2` and leaves both of the others.
  - **The shared fixture:** `test/lib/helpers.js` `keymap()`, the basic fixture with eight rows' old keys.
- **Docs:** MIGRATING §3, "An old tracker with its own keys"; BUILD-NOTES, "Pull matches the X-Men tracker": the
  reference stays the old X-Men, re-captured only from the `v1` tag (John: "a note is enough").
- **Nothing else changes:** each of the template's root and fixtures, Green Lantern (`2b72499`) and Absolute (`a7eea3d`)
  builds the same `data.js` with main and with this branch, apart from the build stamp. Their `sw.js` gains only
  `const OLD = [];` and its check. (Research-Repo `sessions/2026-12-16-x-men-1/`, `same-data-tx1.json`.)

## 12 Dec 2026 — the cut-off legend, and open arc cards show their whole name (session "Template #6"; John, 12 Dec)
Found in Green Lantern v7, as live, while its v8 mock-ups were measured (11 Dec).
- **The fault:** in Settings → Data → About this list, the legend's text was cut off at the right on small phones.
  - Green Lantern's line "in the Absolute tracker (asimkard.github.io/Absolute/), not here" holds an address that can't break.
  - The legend's grid (`max-content 1fr`) never made its second column narrower than that word, so the legend ran past its
    section, and the section (`.sec-in`, which clips) cut it: 69 px at 320 px; with the largest text, 133 px at 320 and still
    23 px at 430.
  - A control in that section, once focused, also slid the section sideways.
  - 10-sweep checked controls, not text, so nothing caught it.
- **The fix (`styles.css`):** the legend's second column may narrow (`minmax(0, 1fr)`), and a meaning's long word wraps
  (`overflow-wrap: anywhere`).
- **The check (`test/layout/lib.js` `fit()` → `textCut`, used by `10-sweep`):**
  - Every line of text on each tab, not hidden and not inert, against every ancestor that clips it without scrolling
    (overflow hidden or clip), across and down.
  - Left out by design: the scrolling rows, visually hidden text (`.vh`), and text a box ends with "…" on purpose
    (`text-overflow: ellipsis`), which is counted apart (`fit().ellipsis`).
  - 10-sweep asserts it on every set at every width, and in its long-era-names block. A new set sweeps the basic fixture with a
    legend line holding an address that can't break, at default and large text.
- **The bug put back:** with the old legend CSS, the new check fails 4 views: that set at 320 px, and with large text at 320,
  360 and 390 px.
- **Found anywhere else** (John asked for the list before anything else is fixed): the check run on the template's fixtures in
  every skin, on Green Lantern's data in every skin and on Absolute's (live `main`, read only) found no other cut-off text. The
  only other text a reader couldn't read in full was the x frame's arc names, which it ends with "…" on purpose: on Green
  Lantern's list, 197 cards at 320 px, 32 at 390 px, and 298 at 320 px with the largest text. John's ruling follows.
- **Open arc cards show their whole name (John, 12 Dec):** "an open arc card shows its whole name. A closed card keeps the
  one-line name with "…", as now." The x frame only; the v9 frame is unchanged.
  - `styles.css`: an open card's name wraps (`white-space: normal`, `overflow-wrap: anywhere`).
  - Nothing else on the card moves. The head centres its count, ⓘ and chevron, so each line the name gains would drop them
    by half its height. `app.js` `liftCard` counts the name's lines from its text's line boxes and sets `--arc-lift` (half of
    what it gained). The three are lifted back by exactly that (`position: relative; top`). A ResizeObserver re-counts
    whenever the name's size changes (a new width, text size or font), from `setCardOpen` and wherever open cards are drawn.
    Shut, the lift is removed.
  - Measured on Green Lantern's data before the tests were written, in four skins at 320 px (default and the largest text)
    and 390 px, 30 long-named cards each: every open name whole, and the count, ⓘ and chevron 0 px from where they are with
    the name on one line.
  - `10-sweep` gains a block on the basic fixture with long arc names, in every skin at 320 px with default and the largest
    text and at 390 px. It opens each card by its head and checks:
    - a closed card is unchanged: one line, ended with "…", nothing lifted;
    - open, the whole name, never cut off or ended with "…", inside the card;
    - nothing else moves: the stripe, fraction, ⓘ and chevron where they are with the name forced onto one line;
    - shut again, back to one line with "…".
    330 cards.
  - **While a card stays open** (the Master Chat's check of #24, 12 Dec): a card with a two-line name opened at 390 px, then
    the text size switched to Large, the screen narrowed to 320 px and the skin switched to Paper, each by its own control,
    the card never shut. After each step its count, ⓘ and chevron are where a shut card has them (the card cloned and shut
    beside it; centres, as the open chevron is turned), and its name is cut off nowhere. 10-sweep 506 checks, 0 failed.
  - BUILD-NOTES, "The x frame's arc cards", says so. The v9 frame's guard (47-frame-v9) and the X-Men comparison (45-pull) pass
    unchanged; neither needed a recorded difference.
- **Each new check with its bug put back** (Research-Repo `sessions/2026-12-10-template-6/legend-fix/`): the legend's old grid,
  4 failed; an open card's name left on one line, 2; every card wrapping, closed ones too, 3; the controls not lifted, 1; the
  lift left on a shut card, 1. 5 of 5 caught; the files restored byte for byte.
  - The open-card test (the Master Chat): with no observer, the controls are 9.5 px off from the moment the card opens
    (23 px at Large); measured once when the card opens and never again, they are right at 390 px, then 13.5 px off at Large
    and 25 px at 320 px. Both caught.
- Harness 2017, 0 failed; layout 708, 0 failed.

## 10 Dec 2026 — Template #6 (session "Template #6")

- **Scope (John, 8 and 10 Dec):**
  1. **Signature skins that rearrange:** a signature skin may arrange the app its own way, beyond the x and v9 frames.
     - Design first: a short plan, design questions as multiple-choice forms with each concept explained, and mock-ups before
       any code.
     - The shared skins stay on the x frame, 47-frame-v9 stays unchanged, and Absolute must not change.
     - Every control stays reachable through the capability map.
  2. The fix to MIGRATING.md §5's reference capture.
  3. An empty `.nojekyll`.
  4. `harness.yml`: `timeout-minutes` 15 → 25 (Green Lantern's v7 go-live run took 12 min 46 s).

  Not in this session: Green Lantern's lantern layout, which is its own step after Template #6 merges. The moving
  "charging" effect is only an idea.
- **John's answers (10 Dec, the first form):**
  - the Master-Repo log and archive for "Template #6" (`template-6`): approved;
  - **the mechanism: a regions map in the skin's data.** The app moves whole controls, as the x frame already does with
    `placeChrome`. The build refuses a map that loses or doubles a control, and the stylesheet stays look-only.
  - **what may move:** the page chrome, inside the header, and era boxes and arc cards. Rows, the Reading card and Settings
    stay as they are;
  - **the "charging" effect:** mock it up only; nothing is built.
- **Step 1, the three small items (this PR):**
  - **MIGRATING.md §5:** a v9-frame reference is the old version's shell on the tracker's current data, captured in five steps:
    `git archive`, today's `dataset.json` over it, drop the keys the old version doesn't know, build with the old build, then
    capture. This is how Absolute v10's reference was made (Absolute's PROGRESS, 30 Oct).
    - When the rows change, it is re-captured the same way. For any other reason, only after John has seen the difference.
  - **`.nojekyll`:** empty, as MIGRATING.md step 8 already expects, Absolute has and Green Lantern added on 27 Nov.
  - **`harness.yml`:** `timeout-minutes: 25`, with the reason in a comment.
  - Nothing else changes. The build, the data and every suite are as they were.
- **Step 2, the design (10 Dec):**
  - **Mock-ups on the demo data** (Research-Repo `sessions/2026-12-10-template-6/`).
  - **John's second answers:** the map names only what moves; no tab bar at the screen's foot ("Skip this we don't need
    this feature"); every width; the charging effect stays a mock-up.
  - **The design note** (`design-note.md` there) was approved by John on 10 Dec, with the Master Chat's two additions:
    - test each move on its own: for every part in each of its non-home slots, every control drawn once, reachable, and
      fitting at 320 px;
    - write down, and test in 60-stack, what the pinned stack does when the chrome reorders. A sticky offset must never
      become a displacement or a gap.
- **Step 3, the build (this PR):** `franchise.signature.arrange`, a signature skin's regions map (`BUILD-NOTES.md`, "A
  signature skin's regions map").
  - **The build** (`tools/build.py` `ARRANGE`, `arrange_map`; the schema):
    - It refuses an unknown area, slot or part, a part placed twice, a slot that isn't a list of names, a chrome part out
      of its own slot, and any map on the v9 frame.
    - It writes the map only when it moves something.
  - **The app** (`app.js`):
    - `slotsOf` and `layoutOf`.
    - `placeChrome` → `placeArranged` and `placeHeader`. Whole parts move, and leaving the map puts each back.
    - The header's bar and figures are redrawn where they sit.
    - `eraHeadArranged` (an era box redrawn whole after a mark) and `cardTitleParts`.
    - `measureStack` tucks a rearranged header under the tab bar at the first whole part's boundary at or below its foot.
      `--head-top` is never above 0.
  - **The slot styles** (`styles.css`): scoped `:root[data-frame="x"][data-arrange]`.
  - **Tests:**
    - `9q-arrange` (49): the refusals; `data.js` unchanged without a map; all 18 moves on their own and the map that moves
      everything (placement, every control once, redrawn in place after a mark); the shared skins element for element;
      four self-tests.
    - `48-arrange` (20): the 18 moves and the map that moves everything, at 320 px on every tab. Every control is
      reachable and fits, 9405 reached.
    - `60-stack` (+3): the chrome's two reorders, a rearranged header, both together and the map that moves everything:
      120 views, the tuck measured in 12, and jumps below what's pinned.
    - `40-look` (+2): the map that moves everything, 896 pairs on every paper and ring setting, and 1024 era-box texts over
      64 eras.
    - `test/lib/arrange.js` reads the moves from `app.js`. `10-sweep`'s fit check moved into `test/layout/lib.js` (`fit`),
      unchanged, so 48-arrange uses the same one.
  - **Each new check, its bug put back:**
    - In 9q's self-tests: a part drawn twice, a stale strip, a lost control, a map leaking into a shared skin.
    - In Chromium, each caught and the file restored:
      - 48-arrange: a card's toggle covered, its ⓘ clipped, an era side column too wide;
      - 60-stack: a positive tuck offset (the header pushed down), no tuck, and `position: relative` on the header;
      - 40-look: a faint fraction, a faint side count.
    - Two first tries weren't bugs on this data and were replaced:
      - the header's line not wrapping (the title wraps its two words instead);
      - a card's line pulled up 30 px (it overlaps the toggle without covering its centre).
    - The record is in the Research-Repo folder, `bug-backs.md`.
  - **The first 60-stack run caught a real bug.** With the banner on, the tab bar is taller than the header's top line,
    and the first tuck gave a positive offset. That pushed the header 9.2 px down at the top of the page: the v2 trap.
    Fixed as above, and the bug, put back, is caught.
  - **Unchanged:**
    - **The shared skins' x frame:** the basic fixture with main's shell and with this one, measured by 47-frame-v9's own
      measurer in five skins × 320, 390 and 1024 px × six views. 0 differences in 7844 elements. The same comparison with
      a 2 px nudge put in shows 83.
    - **Absolute:** its data built with main's template and with this one is identical apart from the build stamp (the
      shell's hash). Its frame-ref passes with this shell: 982 elements in 15 views.
    - **47-frame-v9** passes.
- **Next:** the Master Chat's check, then John's merge. Then Green Lantern's lantern layout, its own step: copy Template #6
  into Green Lantern and draw its map.

## 10 Dec 2026 — T10: a signature skin may switch the Paper row off (John, from Green Lantern #2)

- **Decided (John, 10 Dec):** "Ring colour replaces paper for emerald skin only."
  - In Green Lantern's Lantern skin the Paper row isn't shown; Ring colour stays as it is. Every other skin keeps Paper.
  - A narrow exception to the 4 Oct rule "skins never hide a control", approved by John: a signature skin may switch off the
    Paper row in its own data. Shared skins never hide a control.
  - Its own template PR, merged before Green Lantern's v7.
- **The build (`tools/build.py`, schema):**
  - `franchise.signature.paper` is true (the default) or false, and is written to `data.js` only when false, so every other
    tracker's data is as it was.
  - A `paper` setting on the franchise as a whole is refused: only a signature skin may do this.
- **The app (`app.js`):**
  - the capability `sigPaperOff`, and `paperOn()`, which is false only while that signature skin is active;
  - then the Paper row isn't rendered, the root's `data-paper` is `default` (the skin's own page), and the Look summary names
    no paper;
  - `settings.paper` is kept, never overwritten, and returns with its row in Paper, Newsprint, Pull and Night.
- **Tests:**
  - `9p-paper-off` (new, 25): the build, the row, the page, the summary, the kept paper in all four shared skins, a paper picked
    there, the next visit, a backup and Replace, a first visit, and a signature that keeps its row;
  - `9f-visibility` (+2): the row for `sigPaperOff`. The full fixture switches Paper off in its own copy, so basic keeps its row
    and "Skin default changes nothing" still compares basic.
    - The self-test forces it on minimal given basic's signature skin, and checks first that unforced it keeps its row.
    - The "every tracker has" Paper check is narrowed to exactly this exception.
  - `43-paper-off` (new layout, 5):
    - in Chromium, the signature skin draws the same with each of the seven papers saved, on "Skin default" and under a ring:
      32 colour tokens, the page and `data-paper`;
    - on the default paper it draws exactly the pre-T5 reference;
    - switching to each shared skin brings Rose back, pressed, drawn exactly as the reference draws Rose.
  - `10-sweep` (+48): the signature skin with Paper off and a paper saved, at 320, 360 and 390 px, default and the largest text and
    buttons.
  - 47-frame-v9 and 42-rings' "Skin default changes nothing" are unchanged, and pass.
- **Each new check proved by putting the bug back** (each in its own scratch copy):

  | The bug put back | Caught by |
  |---|---|
  | the Paper row never switched off | 9p: 7 of 25; 9f: 3 of 29; 43: 2 of 5 |
  | the row off, but the saved paper still drawn | 9p: 4 of 25; 43: 1 of 5 |
  | the saved paper overwritten while the row is off | 9p: 11 of 25; 43: 1 of 5 |
  | the Look summary names the paper in that skin | 9p: 1 of 25 |
  | the row always rendered | 9p: 5 of 25; 9f: 3 of 29 |
  | the build lets a franchise-wide `paper` through | 9p: 1 of 25 |
  | `paper` written for every signature (other trackers' data changes) | 9p: 2 of 25 |
- **Docs:**
  - CLAUDE.md's UI rules record the exception in John's words;
  - BUILD-NOTES has "Skins never hide a control, with one exception" and the signature slot's `paper`;
  - the Skill.
  - 25-docs caught a first draft that named the refused setting as a dataset key.
- **Tests:** harness 1968, 0 failed, 41 suites; layout 574, 0 failed, 14 suites.

## 8 Dec 2026 — T5: ring colours (John, from Green Lantern #2)

- **Decided (John, 8 Dec):** T5's design note (Research-Repo `sessions/2026-11-26-green-lantern-2/t5-design.md`) is approved,
  with three additions: (a) settings, backups and codes with no ring in them (v2 codes included) open as "Skin default" with no
  error; (b) 47-frame-v9 unchanged, and "Skin default changes nothing" covers the sig-v9 fixture too; (c) "pale washes" by
  scheme, with a self-test that a light skin with dark era washes is still caught: "Narrow the rule; don't weaken it."
  "Start T5 now: template branch, then the PR for me to merge."
- **The setting:** Settings → Look → "Ring colour": "Skin default" and seven rings (red, orange, yellow, green, blue, indigo,
  violet), each a button with a dot in its colour. `settings.ring`, `data-ring`; saved, backed up and carried in codes with
  the other Look settings. A save without a ring, an unknown ring, or a ring where none is offered opens as "Skin default".
- **The data offers it:** `franchise.rings`: `true` (plain colour names) or the tracker's own seven labels, 1–16 characters
  (`tools/build.py` and the schema). Without it there is no row: the `rings` capability, with its 9f-visibility row.
  Accessible names give label and colour when they differ ("Leaf (green)"). The demo's labels are Ember, Amber, Sunlight,
  Leaf, Tide, Nightfalls and Heather.
- **Tokens (`styles.css`):** `--hue`, `--sat`, `--ring-dl`, `--ring-dlm` in `:root` (the accent's own hue and saturation, 0 %
  offsets); `--accent`, `--accent-ink`, `--accent-wash`, `--bar-mark` and, by default, `--gold` read them. Seven token-only ring blocks,
  and twelve per-skin offset blocks where a ring needs one for contrast. The ring owns its four tokens: a skin or a signature
  that sets one fails the build and 80-guards.
- **Era shades:** `--ef` (frac(era index × 0.381966), six places) beside every `--ei`, for a signature to step a shade the way
  the shared skins step a hue. The shared skins don't use it.
- **40-look:** contrast in every skin × paper × 8 ring settings (280 pages); the 64-era banners × both era settings × 8 ring
  settings; "pale washes" judged by the skin's own `--scheme`, with the schemes it judged by recorded, a self-test drawn in
  Chromium (a light skin with dark washes is caught, all 6 boxes; the same washes on a dark-scheme skin pass) and the rule's
  edges. The in-page colour helpers moved to `test/layout/lib.js` (`PAGE_LIB`), shared with 42-rings.
- **42-rings (new):** every `:root` colour token in all 70 skin × paper pairs of basic (x frame) and sig-v9 (v9 frame) equals the
  capture from main `42883f2` (`test/layout/ref/skin-colours.json`, `capture-skin-colours.js`), for a save with no ring and for
  "Skin default" chosen, with a self-test that a ring moves it; a signature's era boxes from `--hue` and `--ef` on 64 eras ×
  8 ring settings × both era settings (neighbours differ, one colour is one colour, text at 4.5:1); the row at 320 px with
  16-character labels in every skin, default and the largest text and buttons (nothing clipped, 24 × 24, wraps, no sideways scroll).
- **45-root, a ring axis on the tracker's own data** (added after the PR opened, 8 Dec): when the data offers the rings, its contrast
  (every skin × paper) and era banners (split and one colour) run under all 8 ring settings, so a tracker's own signature that
  follows the ring is measured in every ring before it goes live. Without `franchise.rings` (the demo, every other tracker) it is
  unchanged. Run on Green Lantern's data with T5 and its Lantern skin (a scratch copy): 280 pages, 28 pairs, worst text 4.51:1;
  1,440 era banners; 74,070 reachability checks; 0 failed.
- **A merge brings drawn rows up to date** (John, 9 Dec: "fix the bookmark bug in T5's PR (#19), not a separate PR"; found by
  Green Lantern's v6 -> v7 upgrade proof, and in v6 too).
  - **The bug:** after a sync-code merge, `mergeIn()` saved a new bookmark and redrew the pinned bar, but a row already drawn
    kept its star unpressed until a reload. A merged review was stale the same way: the drawn row's ✎ showed no stars and its
    name had no "(N of 5 stars)". Marks were already right: `applyMark` updates every drawn row.
  - **The fix (`app.js`):** `drawBookmark(i)` and `drawReview(i)` bring every drawn copy of a row up to date. `mergeIn` calls them
    for each bookmark and review it adds, through one `renderedRows()` map. A tap on a star and the review editor use the same two,
    so a row drawn twice stays in step.
  - **The test (`9e-sync`, +5):** every row drawn first, then device A's code merged. With no reload, the star is pressed, the ✎
    shows ★★★★★ and "(5 of 5 stars)", and the star still takes the bookmark off.
  - **The bug put back** (each in its own scratch copy): no redraw at all fails 2 of 75; the star alone fails 1; the ✎ alone fails 1.
  - **Green Lantern's upgrade proof** now draws every row on the second device before the merge and expects the star pressed and
    the ✎ updated: against a v7 built before the fix it fails 3 checks, and with the fix it passes 35 of 35.
- **9o-rings (new, jsdom, 42):** the build's checks, the row, labels and names, pressed state, store and reload, the summary,
  the capability, older saves (settings, a pre-T5 code, a backup file, a v2 code), and `--ef`.
- **Docs:** BUILD-NOTES "Ring colours (T5)", the signature slot and era colours; README's franchise fields; the Skill.
- **Each new check proved by putting the bug back** (`t5-bugback.py` in the session's scratchpad; each in its own copy):

  | The bug put back | Caught by |
  |---|---|
  | "Skin default" sets something (`--ring-dl: 1%` in `:root`) | 42-rings: 2 of 10 fail |
  | the seven ring blocks gone (a ring changes nothing) | 42-rings: 2 of 10 fail |
  | no `--ef` on an era (`eraStyle`) | 9o-rings: 2 of 42; 42-rings: 3 of 10 |
  | an older save keeps no ring (`withDefaults`) | 9o-rings: 6 of 42; 9g-look: 3 of 33 |
  | the build lets a signature stylesheet set a ring token | 9o-rings: 1 of 42 |
  | the row offered without `franchise.rings` | 9f-visibility: 2 of 27; 9o-rings: 1 of 42 |
  | the row scrolls sideways instead of wrapping | 42-rings: 2 of 10 |
  | Paper's yellow offset gone | 40-look: 1 of 30 (contrast) |
  | Paper's orange offset gone, on Green Lantern's data with `franchise.rings` (a scratch copy) | 45-root: 1 of 6 (3.96:1) |
  | a merge that doesn't redraw the drawn rows (both halves; each half alone) | 9e-sync: 2 of 75 (1 and 1) |

## Next
- John reviews and merges T5's PR. Green Lantern then copies T5 (stage 8) and records the template commit.

## 4 Dec 2026 — the event masters: Green Lantern's nine events (John, from Green Lantern #2)

- **Decided (John, 4 Dec):** "Open the template events PR now; it's in the approved stage 5 plan. Add the nine event files to
  the template's events/, byte for byte identical to Green Lantern's."
- **Added to `events/`:**
  - Sinestro Corps War, Blackest Night, Brightest Day, War of the Green Lanterns, Wrath of the First Lantern, Rise of the Third
    Army, Lights Out, Godhead and Uprising;
  - 304 chapters in all;
  - each byte for byte Green Lantern's copy at `6e9347d` (live as v4, build `142522a2cb6d`). Each file's sha256 starts with the
    hash Green Lantern's build carries for it.
- **`events/README.md`** lists the masters.
- **Nothing else changes:** the demo has no events, so `data.js` and the build are as they were.
- **Tests:** harness 1894 (+9: `10-schema` validates every master against `schema/event.schema.json`); layout 508, unchanged.

## 3 Dec 2026 — T9: the event note on its first chapter's arc (John, from Green Lantern #2)

- **Decided (John, 3 Dec, "Fix it, T9"):** the "Complete view adds N" note also on the heading of the arc holding the event's
  first chapter the tracker has. Its own template PR, with tests and each new check proved by putting the bug back.
- **The problem:** when every chapter a tracker lacks is Complete-only, the event's own arc has no row in Essential view, so
  its note never shows. Green Lantern's Blackest Night (47 such chapters) and Brightest Day (75) were the cases.
- **The build (`tools/build.py`):** `data.js`'s `events[].first`, the reading-order index of the event's first chapter the
  tracker has (its own row, never one from the event file), after the sort, so T6 and T8 are included. None when the
  tracker holds no chapter of the event.
- **The app (`app.js`):** the note also heads that chapter's arc, on its first card (the v9 frame: its first heading).
  - It names the event there ("Shattered Sky: Complete view adds 2 issues"); the event's own arc reads as before.
  - One note, unnamed, when that chapter is in the event's own arc.
  - Complete view: "<event>: Complete view: N issues more than Essential".
- **Docs:** BUILD-NOTES ("The event note on its first chapter's arc (T9)"), `events/README.md`, CLAUDE.md's data rule, and
  FEATURE-INVENTORY V-10.
- **Tests:**
  - harness 1885 (+22: +5 in `50-events`, +17 in `9d-story-filters`);
  - layout 508 (+18 in `10-sweep`: both notes inside their cards, buttons 24 px or more, every skin at 320, 360 and 390 px);
  - variants: Fixture Hero #30 placed before Kestrel #7 (`first` follows the reading order); the event's own arc empty in
    Essential view, in both frames; Kestrel #7 in the event's own arc; the tracker holding none of the event's chapters.
- **Proved by putting each bug back** (10 bugs, each caught; the files restored byte for byte and the suites clean after;
  Research-Repo `t9-bugback.py` and `t9-bugback.json`):

  | Bug put back | Checks that fail |
  |---|---|
  | no T9 in the build: events[].first never written | 3 (and the suite stops) |
  | "first" counts a chapter the tracker lacks (the event file's own rows) | 9 (and the suite stops) |
  | "first" takes the last chapter the tracker has, not the first | 7 |
  | "first" follows the event file's order, not the reading order | 1 |
  | no T9 in the app: the note only on the event's own arc | 3 (and the suite stops) |
  | the note on the first chapter's arc doesn't name the event | 4 |
  | the event's own card names the event too | 3 |
  | the note twice when the first chapter is in the event's own arc | 1 |
  | the note on every card of the arc, "cont." included (x frame) | 3 |
  | an event with no "first" breaks the app | 1 |

## 30 Nov 2026 — T8: event chapters keep the event's order (John, from Green Lantern #2)

- **Decided (John, 30 Nov, "T8 template fix"):** each tie-in reads right after the event chapter before it. Its own template
  PR, with tests and each new check proved by putting the bug back. The plan is in Research-Repo's Green Lantern #2 session
  folder (stage5-plan.md, §5).
- **The problem:**
  - A cover month sorted by `seq` before event order. A tracker's own rows carry `seq`, and a chapter it lacks has none.
  - So tie-ins read first in their month, whatever the event said.
  - A scratch build of Green Lantern with a test event (GLC (2006) #40, a tie-in, GL (2005) #46, all November 2009) read the
    tie-in first.
- **The build (`tools/build.py`):**
  - A chapter the tracker lacks reads right after the event's chapter before it, by `order`. That chapter is either the
    tracker's own row or another chapter it lacks, so a run of tie-ins keeps the event's order.
  - It takes that chapter's era, and its month in the key, through T6's placement machinery. It keeps its own `date`.
  - It is done before T6's checks, so a cited placement sees each row's final era.
  - The event's first chapter, when the tracker lacks it, goes in the stated era by its date, as before.
  - Release order (`altKey`) is untouched.
  - **No "Placed after" line:** `data.js`'s `placed` lists cited placements only. The report lists these under `eventOrder`.
  - **It fails on** a tie-in whose chapter before it is an ALT row.
  - **A cycle** through the event's order always includes a cited placement, so T6's cycle check finds it. Each of these
    links points to an earlier chapter of the event that added the row.
- **Fixtures:** `basic`'s event now reads Bystander #1 and Shattered Sky #2 right after Fixture Hero (1980) #30.
  - Shattered Sky #2, cover July, reads in June's story block, before Kestrel #8. It stays in July in Publication order.
  - No other fixture has an event, and no live tracker has one yet (Absolute has 0).
- **Docs:** BUILD-NOTES ("Event chapters in the event's order (T8)"), `events/README.md`, the schema's description of
  `events[].era`, CLAUDE.md's data rule, and FEATURE-INVENTORY V-25.
- **Tests:**
  - harness 1863 (+19, all in `50-events`);
  - five variants: a chapter in another era, chapters listed out of order in the file, a T6 placement after a tie-in, a
    cycle, and an ALT chapter;
  - layout 490, unchanged.
- **Proved by putting each bug back** (10 bugs, each caught; the file restored and the suites clean after; Research-Repo
  `t8-bugback.py` and `t8-bugback.json`):

  | Bug put back | Checks that fail |
  |---|---|
  | no T8: a tie-in keeps its date and seq order | 6 |
  | a tie-in reads before the chapter before it | 4 |
  | a tie-in keeps the stated era (not its neighbour's) | 1 |
  | the event's first chapter is moved too | 1 |
  | the chapters go by file order, not "order" | 1 |
  | the tracker's own chapters are moved too | 4 |
  | a tie-in after an ALT chapter is allowed | 1 |
  | the event's order draws a "Placed after" line | 2 |
  | the build report doesn't list the event's order | 1 |
  | Publication order follows the event's order | 1 |

## 26 Nov 2026 — T6: story placements across months, and a clean release order (John, from Green Lantern #2)

- **Decided (John, 18 and 20 Nov):** the reading order is the story order; Publication order is the release order.
  - The design note is in Research-Repo's Green Lantern session folder (t6-design.md). John approved it on 20 Nov with four choices:
    1. "between A and B" lands nearest the row's own date;
    2. the release date is `date.order` with a citation;
    3. "before the epilogue of" means before the whole issue;
    4. the reader sees a "Placed after …" line.
  - Its own template PR, after Green Lantern's stage-2 sub-eras, merged before that tracker's go-live v1 (22 Nov).
- **Data (`schema/dataset.schema.json`):**
  - `rows[].place`: `{after|before: <issueId>, source}`;
  - `date.order`: `{date: YYYY-MM-DD, source}`, a cited release date for a row without `date.onsale`.
- **The build (`tools/build.py`):**
  - Each placed row moves to just after (or before) its target, taking the target's era and month in its key, renumbered. Several rows on one target keep their own order, and chains follow their links.
  - The numbering check runs on the placed order.
  - It fails on an unknown target, a cycle, an ALT target, a target in another era, `place` with `sortDate`, `place` or `date.order` without a source, a malformed `date.order`, and `date.order` beside `date.onsale` (11 new `broken/` cases).
  - `altKey` ignores `place`. A cover month sorts by `date.onsale`, else `date.order`; a row with neither comes last; ties go by issue number, then title. `seq` no longer decides it.
  - `data.js` gains `placed` only when the data has a placement. The report lists them.
- **The app (`HAS.place`):**
  - in the reading order, a "Placed after …" line on the row with a "source" button that opens the note (both frames);
  - none in Publication or arc order, and none in Table view;
  - the line and its source on the Reading card;
  - help copy in Settings → About.
- **The workbook:** Order date, Order date source and Placed columns (33 in all).
- **Beyond the design, for John's check:**
  1. **A placed row must be in its target's era.** The app has one era per row and draws Publication order era by era, so the row is in the target's era in both orders. The build fails otherwise, naming the era to give it.
  2. **Gap and relaunch notes in the release order:** a note isn't a release. It stays just after the row it follows in the story order when that row shares its cover month, and otherwise opens the month. This keeps every fixture's notes where they were, and puts Green Lantern's Absolute note after Green Lantern (2023) #22 in both orders.
  3. **Table view leaves the line out.** Table view draws one line a row and hides note lines with CSS. The placement line holds a control, which must never be hidden (`50-table` caught it), so it isn't drawn. With placements in the data, toggling Table view redraws the list.
  4. **Order date in the workbook, and the About copy.** The cited ordering date gets its own two columns. The help copy is the capability's tracker-wide control, so `9f-visibility`'s self-test can force it, and it is visible even where a placement moves nothing.
  5. **`date.order` beside `date.onsale` fails,** since the date of record already orders the row.
- **Fixtures:**
  - `basic`: Fixture Hero: Quiet Storm is placed after Fixture Hero (1980) #29, a placement the order already agrees with. Nothing moves, `dataVersion` is unchanged, and the line shows (`sig-v9` and `no-periods` share the rows).
  - The real moves are built in `20-build` and `9n-placement`.
- **Publication order in the fixtures:** `basic`'s undated same-month rows now go by issue number (9 rows move). The template's own data, `mixed` and `pull-ref` keep theirs. Every reading-order key is unchanged without a placement.
- **Tests:**
  - harness 1844 (+79): `20-build` +28, `60-validation` +11, `10-schema` +11, `24-workbook` +2, the new `9n-placement` 27;
  - layout 490 (+18, `10-sweep`: the line at 320, 360 and 390 px in every skin and with large text and buttons);
  - `47-frame-v9` unchanged.
- **Proved by putting each bug back** (32 bugs, each caught; every file restored and the suites clean after):

  | Bug put back | Checks that fail |
  |---|---|
  | the placed row isn't moved | 6 |
  | the placed row keeps its own month (not the target's) | 11 |
  | several rows on one target in reverse order | 2 |
  | the numbering check reads the order before placement | 1 |
  | a placement is emitted as data even when there is none | 2 |
  | an unknown target is ignored | 1 |
  | an ALT target is allowed | 1 |
  | a target in another era is allowed | 1 |
  | a cycle isn't reported | 1 |
  | place with sortDate is allowed | 1 |
  | place without a source is allowed | 1 |
  | date.order without a source is allowed | 1 |
  | date.order with date.onsale is allowed | 1 |
  | date.order's date isn't checked | 1 |
  | Publication order follows the placement | 5 |
  | a blank sorts first (as before T6) | 3 |
  | the cited ordering date is ignored | 1 |
  | seq still decides Publication order | 1 |
  | ties ignore the issue number | 2 |
  | a gap note sorts like an undated issue | 1 |
  | the line isn't drawn | 8 |
  | the line shows in every order | 2 |
  | Table view draws the line | 1 |
  | "source" doesn't open the note | 4 |
  | the Reading card has no line | 1 |
  | the v9 frame's row has no line | 1 |
  | the capability is always on | 3 |
  | the About help is missing | 3 |
  | the Placed column is empty | 2 |
  | the order date columns are empty | 1 |
  | Table view hides the line with CSS (the guard) | 1 |
  | the line's source button is too small (10-sweep) | 18 |
- **On Green Lantern's data** (a scratch copy at its `8e55264`, with the two placements John approved and the GCD dates stage 1 used):
  - only Hal Jordan and the GLC: Rebirth #1 and Green Lantern (2021) Annual #1 move;
  - 381 of 381 rows have a release date (22 DC Database, 358 GCD, 1 DC.com);
  - Publication order goes from 3 neighbouring pairs against their release dates to 0, with 12 rows moved;
  - the gate passes.
- **Trackers:** each picks this up when it next copies the template. A tracker without `place` builds the same reading order and `dataVersion`. Its Publication order changes only where a month mixes dated and undated rows, or undated rows whose `seq` ran against their numbers.

---

## 22 Nov 2026 — T7: era selects shrink to fit their row (John, from Green Lantern #1)

- **Found by Green Lantern's stage 2:** its third sub-era is "Secret Origin to Agent Orange".
  - With it, `10-sweep` found Settings → Mark range's end select cut off by its section: 9 px at 320 px, and 46 px with large text.
  - A select is as wide as its longest option, and `.erasel` had no `max-width`.
  - The template's own data has short era names, so the bug was latent here.
- **Decided (John, 22 Nov):** fix it as template change T7, in its own template PR. Green Lantern's sub-era 3 waits for it.
- **The fix (`styles.css`):** `.erasel` (Mark era, Mark range, Jump to an era) and the range's `.sgrp` take `min-width: 0; max-width: 100%`.
- **The test (`10-sweep`):**
  - The long-era-names check (the basic fixture's eras renamed) now also checks every control on the List and in Settings, with the era selects counted (60).
  - Written first: on the old CSS it fails, Mark era and Mark range cut off by 108–167 px. With the fix it passes.
- **Checks:**
  - Green Lantern's sub-eras 1–3 with this `styles.css`: `10-sweep` passes (313 checks).
  - Harness 1765 (unchanged), layout 472 (+2), 0 failed. `47-frame-v9` unchanged.
- **Trackers:** each picks this up when it next copies the template; Green Lantern copies it once John merges.

## 21 Nov 2026 — T1 + T2: per-character CORE, "Lead" appearances, the workbook's new columns (John, from Green Lantern #1)

- **Decided (John, 14 and 15 Nov):** T1 done from Green Lantern before its stage 2, as its own template PR, with T2 ("Lead only") added; pasted to John before he merges it. The design note is Research-Repo `sessions/2026-11-14-green-lantern/t1-design.md`.
- **T1, data:** `rows[].coreFor`, a unique list of character ids (`schema/dataset.schema.json`). `tools/build.py` fails a name that isn't a character or isn't in the row's presence as major or minor, and emits `issueCoreFor`.
- **T1, app:**
  - `HAS.coreFor`.
  - With characters chosen, ★ (badge, x-frame star, Reading card) and the narrowest depth (`tierOk`) follow their `coreFor` picks, OR across chips. With none, the overall CORE.
  - The depth chip counts follow too.
  - A one-line hint under the character chips.
  - The stale-mix check now also needs `issueCoreFor`.
- **T2:**
  - "Counts as an appearance" is Lead / Appearances / Including cameos (`filters.appear`, saved by name). It replaces the Include cameos chip.
  - Lead needs both major and minor grades in the data (`HAS.lead`).
  - An old `cameos: true` reads as Including cameos.
- **The workbook:** the Reading Order sheet gains Strands, Core for, Presence and Importance (30 columns). `24-workbook` names columns past Z properly (AA, AB …).
- **Tests:**
  - `20`/`60`: three broken cases, `corefor-unknown-character`, `corefor-cameo-only`, `corefor-not-present`.
  - New `9m-scoped-core` (19 checks).
  - `9d-story-filters`: the three choices.
  - `92-filters`: saved by name, the old flag read, an unknown value ignored.
  - `9f-visibility`: rows for `lead` and `coreFor`.
  - `24-workbook`: the four columns.
  - The `basic` fixture gains `coreFor` on five rows.
- **Proved by putting each bug back:**

  | Bug put back | Checks that fail |
  |---|---|
  | ★ ignores the chosen characters | 3 |
  | Barebones ignores them | 6 |
  | Lead counts minor too | 2 |
  | the old save not read | 2 |
  | the build doesn't check `coreFor` | 3 |
  | the Core for column left empty | 1 |

  Every file is restored.
- **John's review of #13 (21 Nov), two changes before the merge:**
  1. **A bug: with a character chosen, the depths stopped nesting.** Vela's pick Vela and Orrin (1984) #1, whose own depth is Everything, showed at Barebones and Everything but not at Essential. Now a chosen character's pick passes `tierOk` at every depth. A new 9m check asserts Barebones ⊆ Essential ⊆ Everything row by row; with the bug put back, 2 checks fail.
  2. **His decision:** if none of the chosen characters has any picks, ★ and Barebones fall back to the overall core; with several chosen, only those with picks count (`pickChars`). The fixture's Kestrel now has none: her two picks moved, and Orrin gained one on a row where he is minor. With the bug put back, 3 checks fail.

  `9m-scoped-core` now has 32 checks.
- **Trackers:** each picks this up when it next copies the template. A tracker without `coreFor` draws the same page. Its `data.js` gains an empty `issueCoreFor`, and "Include cameos" becomes "Including cameos", next to "Appearances" and, where both grades are used, "Lead".

---
## 15 Nov 2026 — T0: the v9-frame guard's clock is pinned (John, from Green Lantern #1)

- **Found by Green Lantern #1:** `test/layout/47-frame-v9` began failing on 14 or 15 Nov, with no change to any file.
  - The sig-v9 fixture's finish-by line is worked out from today's date.
  - When the reference was recorded on 28 Oct, the line read "finish by Jan 2027", 107 px wide.
  - It now reads "Feb 2027", 107.7 px wide (measured in Chromium with the clock pinned to each date).
  - CI was green on 13 Nov (`f7ae723`), and the next push anywhere would have failed.
- **Decided (John, 15 Nov):** pin the test's clock to the date its reference was recorded, and change no recorded reference. It goes in as its own template PR, before T1.
- **Built:**
  - `test/layout/lib.js`: `open()` takes `at`, which calls Playwright's `clock.setFixedTime`, so Date reads it and timers still run.
  - `test/layout/ref/capture-frame.js`: `measureAll(url, D, day)` measures at noon UTC on `day`. A capture records today and measures at it, and `--compare` measures at the compared reference's day.
  - `test/layout/47-frame-v9.test.js`:
    - the fixture, the round-trip page and a tracker's own reference are each measured at the reference's `captured` day;
    - two new checks: each reference records its day, and the page's clock reads it.
  - `BUILD-NOTES.md`, "Two frames": the pinned clock.
- **Proved by putting the bug back:** with the pin removed, the guard fails 3 times, the original 2 and the new clock check. With it, it passes. No `frame-ref.json` changed.
- **Trackers:** each picks this up when it next copies the template. Absolute's own CI runs the same guard, so it fails on its next push until then. Its shell files change only with John's say-so.

---

## 13 Nov 2026 — Master-Repo log and archive (John, via the Master Chat)

- **Decided (John, 13 Nov):** every Pull List session keeps Master-Repo current without being asked. It appends to its own log in Master-Repo `log/` and rebuilds its word-for-word archive in `archive/code/`, after every pushed commit, at least every three of John's messages, and before stopping. It asks John once per session for approval before the first update. Master-Repo merges a pull request automatically when it only touches `log/` and `archive/` (never `archive/INDEX.md`); anything else waits for John.
- **Written into:** `CLAUDE.md` ("Master-Repo log and archive", the read-only rule's one exception, and the closing checklist) and the Skill ("Before anything", step 4). No code changed.
- **Session names (John, 13 Nov):** a chat's name is its title, numbered per project: Template #1 to #5 so far, Green Lantern #1 next. Trackers that also have older claude.ai chats add "Code": Archie Sonic Code #1, IDW Sonic Code #1 and so on.

---

## Transfer checkpoint — end of session 1 (scaffold), 2 Oct 2026

### Done
| Step | What | Status |
|---|---|---|
| 0 | `main` created with a README stub and confirmed as the default branch; session branch `claude/keen-euler-6qyl31` cut from it. `CLAUDE.md` holds the read-only rule, John's standing rule (Repo safety), the working method, the data rules, and every v2 trap tagged "applies" or "superseded" | done |
| 1 | `FEATURE-INVENTORY.md`, the parity gate. It lists 60 features (F), 31 settings (S), all 123 v2 `test.js` assertions (T), all 9 `layout-check.py` assertions (L), 13 defects (D), 28 spec additions (V), 10 creator-credit lines (CR), 12 filter-panel lines (FP), 20 X-Men extras (XM), 3 extra lines (X) and 6 v2 bugs found while inventorying (B). 39 lines are already `present`, each naming the suite that proves it | done |
| 2 | Repo layout. `qrcode.js` (byte-identical), 12 fonts and 3 icons vendored from v2. App shell stubs (`index.html`, `app.js`, `styles.css`), a service-worker template, `package.json` + lockfile (jsdom, ajv), and a `.claude/settings.json` SessionStart hook that runs `npm ci` | done |
| 3 | `schema/` (dataset, era-file and event schemas, JSON Schema 2020-12) and `tools/build.py` (stdlib only). The build stitches per-era files, merges events on `issueId`, derives 13-digit keys `RRRR·YYYYMM·NNN` and the 9-digit `altKey`, validates everything, resolves credits and builds the creator index, checks id stability, stamps `data.js` / `sw.js` / `manifest.json` with one content hash, and offers `--check` for staleness | done |
| 4 | Fixtures: `basic` (an invented franchise, 61 rows covering every edge case), `no-periods`, and `broken/*` (20 one-error cases plus a valid base) | done |
| 5 | Harness `test/run.js` plus 9 suites: runner gate, schema, build, identity, credits, events, validation, shell, guards. Each guard was checked by breaking the code on purpose | done |
| 6 | `.github/workflows/harness.yml` runs on every push and PR. It fails on any failure, any crash, or zero assertions. CI is green at 307 assertions. Actions bumped to their Node-24 majors (`checkout@v5`, `setup-node@v5`, `setup-python@v6`) after run #1 warned that Node 20 is deprecated | done |
| 7 | This checkpoint | done |

### How to run
```
npm ci                         # once per container (the SessionStart hook does it)
python3 tools/build.py         # rebuild data.js, sw.js, manifest.json from dataset.json
python3 tools/build.py --check # are the committed generated files fresh?
node test/run.js               # the harness — report the count
node test/run.js identity      # one suite
```

### Decisions locked in session 1 (do not reopen)
- **Sort key** is `RRRR·YYYYMM·NNN` (13 digits).
  - Ranks run 1000–9999. New builds start at 5000, spaced 10, so earlier eras slot in below.
  - Keys are **derived** by the build from the era rank, the month of `sortDate` (or `date.cover`), and `NNN`.
  - `NNN` is assigned within each era and month, ordered by date, then the `seq` hint, then event order, then source order.
- **altKey** is publication order, `YYYYMM·NNN` (9 digits, no era rank). That is the same shape as legacy keys, so `verify.py`'s `check_built` reads v3's `data.js` unchanged.
- **`id` vs `issueId`.**
  - `id` is the progress key and never changes. Migrated trackers keep their old sort key; new rows default to `issueId`.
  - `issueId` is `<series>-<volume-start-year>[-<token>…]`. The number part is optional and can be any slug token, so graphic novels, games and TV episodes fit.
  - Rows also carry `series` / `vol` / `num`, and the build checks they agree with `issueId`.
- **Removing an id fails the build** unless it is listed in `retiredIds`.
- **Events.**
  - The master copy lives in this repo's `events/`. Trackers copy the files, and each built event carries its file's hash so drift is detectable.
  - `dataset.json` lists `events: [{id, era, arc?}]`.
  - Chapters merge with the tracker's rows on `issueId`. Unmatched chapters are placed inside the stated era by date, then event order; the era is never guessed.
- **Credits.**
  - Writers and artists per arc. `creditSplits` start at a `fromId`; per-row overrides replace only the roles they name.
  - Names must be full canonical names; single words are allowed only through `creatorMononyms`. Conflicting spellings fail the build.
  - Missing credits give a warning with a coverage %. `strictCredits` makes them fail: on for new builds, off for migrations.
- **Per-series ordering** (taken from `verify.py`): in the order the app shows, issue numbers within one series, volume and subseries never go backwards. ALT and `SPECIAL_NUMBERING` rows are exempt.
- **Content hash** stamps the build tag, the SW cache name (`<key>-<hash>`) and `data.js`. Nothing is bumped by hand.
- **Storage namespace** is `<franchise.key>:v3:`. Old trackers' keys come in through `franchise.storage.legacy` ({prefix, format}).
- **Tooling:** the app is served from the repo root; the build is Python (stdlib only); the harness is Node 22 + jsdom; ajv validates fixtures against `schema/`.
- **`data.js` layout.** Issue rows keep v2's first nine positions (`key, title, arc, type, mandatory, core, flags, note, altKey`). Everything else lives in index-aligned parallel arrays: `ids`, `issueIds`, `issueEra`, `issuePeriod`, `issueMedium`, `issueTier`, `issueImportance`, `issueEvent`, `issueCompleteOnly`, `issuePresence`, `issueWriters`, `issueArtists`.

### Open items carried forward
- **content-visibility (session 4).** Proposed resolution: render an era's rows only when it is first expanded. v3 lands collapsed, so the guard isn't needed and v2's iOS bugs can't occur. Recorded in CLAUDE.md and FEATURE-INVENTORY V-15.
- **Pace model — DECIDED 2 Oct (John).** Both:
  - *Minutes per issue* drives a **time left** figure on every banner. Presets are X-Men's: Quick 8, Average 15 (default), Deep dive 25.
  - *Issues per week* drives a **finish-by** date. Presets are v2's: light 5, steady 12 (default), heavy 25, marathon 50.
  - Both are settable in Settings. The finish-by date appears in the progress header and on each top-level banner (period bands, or eras when there are no bands); era banners inside a band show time left only.
- **Franchise-string guard scope.** It covers the shipped template code: `index.html`, `app.js`, `styles.css` and the SW template. `tools/build.py` docstrings quote real `issueId` examples by design.
- **Absolute pilot (session 5).** It goes into a **fresh repo John creates first**. Stop and ask before any edit outside this repo.
- **Research-Repo** was attached read-only this session to read `toolkit/verify.py`. Nothing was written to it or to any repo other than this one.
- **Merge before session 2.** Review the diff, create the PR and merge `claude/keen-euler-6qyl31` into `main`, per KICKOFF.md.

### Session 2 starts with: the core app
Read every S2 line in `FEATURE-INVENTORY.md`, then replace the `app.js` stub:
1. **Rendering.** String templates through `escapeHtml` / `escapeAttr` (V-2): period bands → era goal banners → arcs → rows. An era's rows render only when it is first expanded (V-15, XM-15).
2. **Collapsed landing** (V-3) with goal banners showing name, years, read count, progress bar and time left (V-6, XM-1). Each band has its own identity (V-4); expand state is session-only.
3. **Whole-app delegation** (V-1). One click handler covers marks, bookmarks, notes, banners and the filter panel. Stay at or under 12 listeners; the guard already enforces it.
4. **Marks.** Four states through **one** mark function for every surface (F-5, D-1, B-3), medium-aware labels (F-6), inert rows (F-7), and badges including `.b.rv` (F-8, D-4).
5. **Filter panel structure** (FP-1…FP-10): five collapsible sections with summaries, removable chips, "Showing N of M", and the open state remembered. Plus filters and search including creator names (F-19, CR-9), the order chips (F-20, F-21), and empty-band hiding (F-13).
6. **Storage.** The shim and save-flush are in place. Add the progress model keyed on `id`, settings in ONE store, and the `storage.legacy` migration hook (V-16).
7. **Navigation:** `jumpToIssue` and next-unread (F-27, F-29, D-10).
8. **Tests.** Port the S2 `T-*` assertions into new suites as each feature lands, and report the count after every change.

---

## Session 2 plan (agreed 2 Oct 2026): the core app

Work continues on `claude/keen-euler-6qyl31`, which already holds session 1.

1. **Model** (no DOM).
   - Indexes by era, arc and band.
   - Counts computed from the model, never the DOM.
   - Pace maths: time left from minutes per issue; finish-by from issues per week.
2. **Storage.**
   - One store: `<key>:v3:progress` (keyed on `id`), `:settings` (filters, pace and the filter panel's open sections included), and `:reviews`.
   - Legacy hook: v2-format progress is read from `franchise.storage.legacy` ({prefix, format}) on first boot, matched to `id`, and the count reported in a toast.
3. **Rendering**, all string templates through `escapeHtml` / `escapeAttr`.
   - Progress header: bar, n/N, time left, finish-by, next unread.
   - Goal banners: name, years, read count, bar, time left, ✓ when complete, finish-by on top-level banners.
   - Lands collapsed; expand state is session-only.
   - An era's arcs and rows render on first expand only.
   - Arc heads: name, year and title, blurb, credits as text.
   - Rows: four-state mark, medium labels, subnote, badges (core, flashback/ALT note popover, bookmark, lookup link); inert rows carry no mark.
4. **Delegation.** Listener budget per change 4 below (the whole app ends at 10). A single `setMark(id, state)` path serves every surface (closes D-1 and B-3).
5. **Filter panel**, per the approved mockup.
   - A Filters bar at the top of the checklist, opening inline.
   - Five collapsible sections with summaries:
     - Reading: tier, unread, hide skipped, mandatory.
     - Story: era, type, ALT.
     - Characters: strands.
     - Creators: name search.
     - Order and display: reading/publication (labelled from `dualOrder`) and arc order.
   - Removable chips, active count, Clear all, "Showing N of M", open state remembered.
   - Search covers title, arc, note and creators.
   - Empty bands hide.
6. **Navigation.** `jumpToIssue` opens collapsed ancestors and scrolls; next unread; a toast replaces `alert()`.
7. **Tests.** Suites 90-render, 91-marks, 92-filters, 93-storage, 94-navigation and 95-pace, plus a 5,000-row stress check (landing renders zero rows). All S2 `T-*` lines get ported. Inventory and PROGRESS are updated after each step.

**Changes from John's approval (2 Oct):**
1. **Search and filters open their matches.** While a search or any narrowing filter is active, the bands, eras and arcs with visible matches render and expand automatically, and everything else stays hidden. Clearing returns to the collapsed landing. Still lazy: only eras with matches render.
2. **Safe migration.**
   - The format is declared as `storage.legacy: {prefix, format}`; `"v2"` is implemented now.
   - The reader is strictly read-only: it never deletes or modifies old keys, because the `-archive` site shares this origin.
   - It copies marks, bookmarks and reviews. Reviews are mapped to arcs; unmatched ones are reported and kept, never dropped.
   - It runs once, recorded by a flag in the v3 store, and reports counts in a toast.
   - Session 3 adds a Settings "Import from previous version" action that re-runs it, filling gaps without overwriting newer v3 marks.
3. **Cumulative finish-by.** A top-level banner's date counts the unread (non-skipped) issues in that band plus every band before it in reading order, divided by issues per week. The header covers the whole tracker; completed bands show ✓.
4. **No online/offline listeners.** `navigator.onLine` is checked when needed. Budget: S2 click, input, pagehide, visibilitychange (4); S3 touch ×3 + change (8); S4 keydown + install prompt (10). That leaves headroom under 12.

**Moved to S3:**
- The review button (T-53 / D-4), with the review editor, so no control ships that does nothing.
- Presence grades, the creator picker and the Essential/Complete toggle.

---

## Transfer checkpoint — end of session 2 (core app), 2 Oct 2026

### Done
- **`app.js`** rewritten as the real core app; string templates only, 4 listeners (click, input, pagehide, visibilitychange).
  - **Model:** indexes and counts come from data, never the DOM.
  - **Lands collapsed.** Goal banners show name, years, read count, bar and time left; the header and top-level banners also show the **cumulative** finish-by (✓ when a band is complete).
  - **Lazy:** an era's rows render only on first open.
  - **One `setMark` path** updates the row, every banner and the header.
  - Bookmarks and note popovers; four states with medium-aware labels; inert rows.
- **Filter panel** per the approved mockup: five collapsible sections with summaries, removable chips, active count, Clear all and "Showing N of M"; open sections remembered.
  - Search (title, arc, note, creators) and every narrowing filter **open the bands and eras with matches and hide the rest**; clearing returns to the collapsed landing. Still lazy: on 5,000 rows only matching eras render.
  - Saved filters are stored **by name**, never by index.
- **Storage:** one namespaced store (`progress`, `settings`, `reviews`).
  - Read-only legacy migration via `storage.legacy: {prefix, format:"v2"}` copies marks, bookmarks and reviews (mapped to arcs; unmatched kept under `legacy-unmatched`).
  - It runs once (`settings.migrated`) and toasts the counts.
  - `window.PullList.importLegacy()` is the session 3 re-run; it fills gaps and never overwrites.
- **Navigation:** `jumpToIssue` (opens collapsed ancestors, scrolls, flashes, focuses), next unread, and a toast with an action (no `alert()`).
- **Schema:** `storage.legacy {prefix, format, qrPrefix?}` replaces `legacyPrefix`.
- **Harness:** 7 new suites (90-render, 91-marks, 92-filters, 93-storage, 94-navigation, 95-pace, 96-figures).
  - Two new guards: no variable may share a function's name, and every `[hidden]` element must compute to `display:none` against the real stylesheet.
  - Both were checked by breaking the code on purpose.

### Bugs found and fixed this session
- Clearing the last filter left auto-opened eras open (now returns to the collapsed landing).
- `var names` silently replaced `function names()` (the "later one wins" trap, variable form). Now guarded.
- The idle toast showed as a black bar: `.toast{display:flex}` beat `[hidden]`, which only real-browser screenshots revealed. Fixed by moving layout to an inner wrapper; the jsdom cascade check now catches it.
- Creator-name normalisation dropped digits ("Writer 1" = "Writer 2"). Now keeps them.

### Decisions recorded this session
- Pace: both models (see Open items above).
- The review button moves to session 3 with its editor.
- **Always land collapsed (closing fix 1).** Saved filters persist, but every boot lands collapsed. Matches auto-expand only after a search or filter change made during the current visit.
- **Banner maths: plan always, browsing when active (closing fix 2).** Filters come in three kinds:
  - **Plan** (depth tier, mandatory only, hide skipped, ALT, **format**; later Essential/Complete): progress, time left and finish-by always follow them. Format moved here from browse: **decided by John, 2 Oct**.
  - **Browse** (search, creator, era, type, character): while any is active, banners and header count only that view, with a "filtered" marker, and revert when it is cleared.
  - **Display-only** (unread only, order): never change a number.
  - Finish-by stays cumulative in reading order in every case. "Showing N of M" counts the list against the whole view.
  - Tested in `96-figures`; each rule was checked by putting the old behaviour back (16 / 2 / 3 failures).
- Filter persistence is by name; search text is session-only.

### Session 3 starts with: features
Work through every S3 line in `FEATURE-INVENTORY.md`:
- **Tabs:** Checklist / Reading (stepper + bookmarks) / Reviews / Settings.
- **Settings sections**, including:
  - pace controls (presets via `PullList.pacePresets`);
  - "Import from previous version" (calls `PullList.importLegacy()`);
  - Essential/Complete toggle;
  - refresh reminder;
  - per-medium progress.
- **Presets** (Save as preset in the panel).
- **Bulk mark** by band and range with undo that restores prior states (B-2).
- **Touch:** swipe and long-press, through `setMark`.
- **Reviews:** per arc (the migration already maps them), plus the review button `.b.rv` (T-53, D-4).
- **QR sync and backup**, keyed on ids, versioned and tolerant of rows added since (X-3).
- **Presence filters** with the cameo toggle (FP-5), the creator picker with counts (CR-7), and tappable creator names (CR-8).
- **Listener budget:** touch ×3 + change brings the total to 8.
- **Essential/Complete** joins the PLAN filters: `inView()` already feeds `planOk()`.

---

## Session 3 plan (agreed 3 Oct 2026): features + per-format durations

Branch `claude/compassionate-galileo-6g2vnh`, cut from `main` at `3e480f3` (sessions 1 and 2 merged).
The full plan, with tests per step, was agreed in plan mode. The steps, in order:

1. **Per-format durations** (John's addition, 1 Oct) — done, see the checkpoint below.
2. **Tabs and the Settings shell.**
   - Checklist / Reading / Reviews / Settings, with the active tab persisted; the filter panel shows
     on Checklist only.
   - Settings sections: Display, Reading behaviour, Touch, Bulk actions, Data, Backup.
   - Pace controls, plus the F-18 readout "N left · W weeks · done Mon YYYY".
   - Progress mode, combined or per medium.
   - Refresh reminder (consumed at boot), About & legend, Clear all progress (snapshot + undo
     toast), Import from previous version.
   - Bookmarks list and the pinned bookmark bar; show/hide the jump button.
   - Listeners: + `change` = 5.
3. **Display options** (display-only):
   - badges, combo badge, newest era first, notes only, tap to reveal;
   - gap notes, era navigation style, layout C.
4. **Reading tab** stepper. It resumes at the first unread, and marks go through `setMark` (D-1).
5. **Reviews** per arc. The `.b.rv` ✎ sits on the arc head; the Reviews tab lists them and jumps;
   `legacy-unmatched` reviews are listed, never dropped.
6. **Bulk marking and touch.**
   - `applyMark` + one refresh, so there is still one mark path.
   - Era, range and arc bulk marks, with an undo that restores the previous states.
   - Swipe and long-press (opt-in).
   - Listeners: + 3 touch = 8.
7. **Story, character and creator filters; presets.**
   - Essential/Complete (a plan filter, with "Complete view adds N issues").
   - Presence + cameos (browse).
   - Creator picker with counts, tappable names, and chips.
   - Presets by name.
   - Importance on arc heads.
8. **Sync and backup** (two formats; see the decisions below).
9. **Close-out.** Inventory statuses, this checkpoint, and a real Chromium check with screenshots.

New suites: `97-durations`, `98-tabs-settings`, `99-display`, `9a-reading`, `9b-reviews`, `9c-bulk-touch`,
`9d-story-filters`, `9e-sync`.

**Session length rule (John, 3 Oct):** never start a step that can't be finished. If the session
runs long, stop at the end of a completed step and record here exactly where step N+1 begins.
Then push, and tell John.

### Decisions recorded 3 Oct (do not re-ask)
- **Per-format durations** (asked 1 Oct; settled 3 Oct):
  - **Every comic counts as one issue**, timed by the minutes-per-issue setting. There are no comic
    durations and no length multipliers, so `duration` on a comic row or `durations.comic` fails
    the build.
  - **Shows** use the dataset default `durations: {screen: N}`; a row's `duration` overrides it.
  - **Games** each carry their own `duration`. **One unit everywhere: whole minutes.**
  - A missing duration warns with a coverage % (like credits). It never fails; there is no
    strict flag.
  - **An untimed row adds nothing** to time left or finish-by. Banners and the header show
    "+N untimed"; when a unit's only remaining rows are untimed, the marker shows and there is no
    "0m left".
  - **Finish-by** = minutes left ÷ (issues per week × minutes per issue). For comics-only data
    the result is bit-identical to session 2.
- **S-17 "Jump to first unread on load" is re-expressed.** The landing stays collapsed with no
  exceptions, and the Reading tab resumes at the first unread instead.
- **Swipe and long-press stay off by default (opt-in).**
- **No haptics.** XM-13 is dropped, and a guard (step 6) asserts `navigator.vibrate` is never
  called.
- **XM-9 landmarks fold into notes only / tap to reveal.** X-Men's "landmark notes" are the row's
  short `note`, so no new data field is needed.
- **Reviews are per arc.** The ✎ button sits on the arc head.
- **Two sync formats:**
  - **QR (compact).** It holds a version, the franchise prefix, a dataVersion hash (sha256 of ids
    in row order, emitted by the build), the marks as 2-bit states in the current row order, and
    the bookmarks as positions. Reviews, settings and filters stay out.
    - It is **compressed**: RLE of the marks plus delta-varint bookmarks, keeping RLE or raw 2-bit
      packing, whichever is smaller, then base64url.
    - If the code would exceed QR capacity, the app shows a message and the copy-code instead.
    - On import, a matching dataVersion is decoded by position. A different one is refused, with a
      pointer to the copy-code or the file.
  - **Copy-code, `#sync=` links and the backup file** carry the full id-keyed, change-tolerant JSON
    with everything.
- **Import is Merge or Replace.**
  - Merge is the default and never downgrades a read mark.
  - Replace restores the backup exactly, after an in-page confirm (never `window.confirm`).
  - Before a Replace and before "Clear all progress", the full state is snapshotted, and an undo
    toast restores it.
- **Old (v2) QR codes.** The old position order is rebuilt from every legacy-style id **plus
  `retiredIds`**, sorted by old key, so a retired issue can't shift every later position.

---

## Session 3 checkpoint — step 1 done (per-format durations), 3 Oct 2026

### Done
- **Schema:**
  - `durations` (top level, minutes ≥1; `comic` refused by `propertyNames`);
  - row `duration`;
  - event chapter `duration`;
  - a shared `$defs/minutes`.
- **`tools/build.py`:**
  - Resolution, read by name: row `duration` → `durations[medium]` → comic: 0 (use the setting)
    → missing: -1. Inert rows are 0.
  - Rules: comic `duration` and `durations.comic` fail; a non-integer or a value <1 fails; an
    unknown medium in `durations` fails.
  - A per-medium coverage warning, plus `counts.durationsCoverage`, the report field, and the
    build summary line.
  - Chapters carry `duration` into placed rows.
  - `data.js` gains the index-aligned `issueDuration` array.
- **`app.js`:**
  - Stats accumulate `cl` (comics), `fm` (fixed minutes) and `ut` (untimed) over remaining rows.
  - `minutesLeft = cl × minutes + fm`.
  - Finish-by is cumulative **minutes** ÷ (weekly × minutes), and finish spans carry the
    full-precision `data-weeks` (it feeds step 2's "W weeks" readout).
  - "+N untimed" markers (`.buntimed` / `.puntimed`, `data-untimed`).
  - `setPace` rounds to whole numbers.
- **Fixtures:**
  - `basic` is now fully timed: its game has `duration: 1200`, plus `durations: {screen: 22}`.
  - New **`mixed`** fixture: 2 bands, comics, 3 episodes (22 default, 44 override), a timed game
    (1500) and an untimed game, an ALT row and a gap note.
  - New broken cases: `duration-on-comic`, `durations-comic-default`, `duration-not-integer`.
- **Tests:**
  - **`97-durations`** (107 assertions): build values, coverage warning and summary; the event
    chapter duration; time left honouring each duration (reading still counts; read −1500;
    skip −22); pace changes only the comics part; finish-by from minutes; the untimed marker,
    including the only-untimed case; format-as-plan totals (Games / Shows / Comics / cleared);
    comics-only exactness.
  - **Comics-only exactness** is proved two ways. First, exhaustive arithmetic (r 0…5000 × all 12
    preset pairs). Second, the real DOM against the session-2 formula kept verbatim as the oracle,
    on 4 comics-only datasets (basic without its game and show, the no-periods equivalent, the
    5,000-row stress set and the root starter) × 12 pace pairs, with read / skip / reading marks.
    `data-weeks` is compared as the full double, so the match is bit-identical, not just the same
    day.
  - Mutation checks, each with the old behaviour put back:
    - count-based time left → fails;
    - untimed counted as a comic → fails;
    - dividing twice (`/ w / m`, a sub-day rounding change) → 12 failures, once `data-weeks` was
      compared.
  - `95-pace` and `96-figures` now use an own-minutes oracle. `20-build` checks `issueDuration`
    alignment and the comic/non-comic values on 4 datasets, including `mixed`. `10-schema`
    validates `mixed`.
- **Docs:**
  - CLAUDE.md data rules gain the durations rule.
  - The inventory adds V-29 (present) and updates XM-2. XM-13 is dropped (no haptics) and S-17 is
    re-expressed.

## Session 3 checkpoint — step 2 done (tabs and the Settings shell), 3 Oct 2026

### Done
- **Shell:**
  - One `#tabs` nav with Checklist and Settings. Reading and Reviews get their tabs in steps 4
    and 5, with their content, so no tab ships empty.
  - Panes inside `<main>`. `#app` is now a `div` in the Checklist pane, next to the filter panel,
    so the panel shows on Checklist only.
  - A pinned bookmark bar sits atop the checklist.
- **`app.js`:**
  - `withDefaults()` is the one place settings defaults are filled (boot, snapshot restore,
    later imports). `filtersFromSettings()` re-reads saved filters by name.
  - `showTab()` uses aria-selected and a roving tabindex. The active tab persists (S-29), and the
    checklist still lands collapsed.
  - **Settings, Reading behaviour section:**
    - pace pills from the presets;
    - the F-18 readout "N left · W weeks at P a week · done Mon YYYY", using the same minutes
      maths and date as the header;
    - progress mode, Combined or Per format. Each format's own count, time left and "+N untimed"
      shows in the header. The control is offered only when the data mixes formats;
    - Next unread button show/hide.
  - **Settings, Data section:**
    - the refresh reminder (Monthly / Quarterly / Yearly / Off), consumed at boot. The first run
      starts the clock, and Dismiss or a new interval resets it;
    - the bookmarks list (sorted as displayed, Jump, Remove);
    - Import from previous version (only when the data declares one);
    - Clear all progress, with an in-page confirm and a **full-state snapshot + Undo**
      (`takeSnapshot` / `restoreSnapshot`, reused by Replace in step 8);
    - About & legend.
  - `jumpToIssue` switches to the Checklist first. Settings re-renders keep keyboard focus.
  - No new listeners: still 4 in app code (jsdom adds its own `mouseover`, `mouseout` and `load`
    at boot).
- **Tests:** `98-tabs-settings` (77 assertions). Mutation-checked:
  - a reminder that is stored but never consumed → 4 failures;
  - an Undo that does not restore → 2 failures.
- **Real Chromium** (390 px, mixed fixture): Checklist with the pinned bar and the untimed
  marker; Settings with per-format lines. No page errors and no horizontal overflow. The
  segmented controls became wrapping pills after the first screenshot showed them breaking
  awkwardly.

## Session 3 checkpoint — step 3 done (display options), 3 Oct 2026

### Done
- **A Display section in Settings**, with the `PREFS` toggles. CSS-only ones become root flags in
  `applyPrefs()` (`data-badges`, `data-combo`, `data-reveal`, `data-layout`); the others
  re-render the list. The options:
  - Badges on/off and the combo badge (read + bookmarked → filled star).
  - Tap to reveal: a "note" button opens the subnote.
  - Gap notes on/off.
  - Newest era first: bands and eras are reversed, rows keep reading order, finish-by stays
    cumulative in reading order, and bookmarks sort as displayed.
  - Arc headings, "Headings" or "Label on each row" (layout C, X-1).
  - Era navigation (XM-8).
- **Notes only** is a display-only filter chip in the panel's Reading section: persisted by
  name, shown as an active chip and in the summary. X-Men's landmarks-only folds into it, and
  its inline vs tap-to-reveal folds into tap to reveal.
- **Era navigation (XM-8) — my call, open to veto.** X-Men's version is an era *filter*. v3
  already has the era filter in the Story section, so XM-8 became a **jump bar**: chips or a
  dropdown open and scroll to an era, and nothing is filtered. Plain scroll (no bar) is the
  default, because the collapsed banners already list every era.
- The depth chips sit in one row that never wraps (T-95).
- **Listeners:** `change` added for the era dropdown (5 of 12). Bulk ranges and file import will
  reuse it.
- **Tests:** `99-display` (50 assertions). Every option is checked to leave every figure
  unchanged. Mutation-checked:
  - notes only ignored → 2 failures;
  - newest-first ignored → 3 failures;
  - finish-by following display order → caught.
- **The franchise-string guard caught "X-Men" in two comments.** They now say "the
  feel-reference build", as session 2 did.
- **Real Chromium** (basic fixture, 390 px): era chips, layout C labels and the note button
  render, with no errors and no overflow.
- **Screenshot-script lesson:** writing localStorage while the page is open and then reloading
  is overwritten by the `pagehide` flush. That is the app working as designed, so seed settings
  with `addInitScript` before load.

## Session 3 checkpoint — step 4 done (Reading tab), 3 Oct 2026

### Done
- **The Reading tab** sits between Checklist and Settings. `renderReading()` is a one-entry
  stepper over the current view: plan, browse and display-only filters; reading order within the
  chosen order; **never reversed** (newest-era-first is a checklist browsing aid).
- **Resume:** it starts at the first entry that is neither read nor skipped, until the user
  steps. The stepped-to id is session-only (`reader`). This is also the re-expressed S-17.
- **Marking:** Skip / Mark <verb> go through `setMark`, with verbs following the medium (Mark
  Read / Beaten / Watched; "Beaten ✓" when done). Setting a state steps on; tapping it again
  clears it and stays. Previous / Next are disabled at the ends. Pin toggles the bookmark, and
  the pinned bar and checklist star follow.
- **Tests:** `9a-reading` (32 assertions).
  - A mutation that writes the Reading-tab mark straight to storage (v2's bug) fails the D-1
    counters and the time-left check.
  - A boot on the Reading tab resumes at the first unread while the checklist stays collapsed.
- Real Chromium screenshot of the Reading card: no errors, no overflow.

## Session 3 checkpoint — step 5 done (Reviews), 3 Oct 2026

### Done
- **Per-arc reviews** in `reviews[arcId] = {r, t}`.
  - **The ✎ button.** `.b.rv` (D-4, T-53) sits on every arc head; in layout C it goes on the
    first row of each arc run. Its label shows the rating ("✎ ★★★★", "✎ noted", "✎ review").
  - **The editor.** An inline editor has 5 star buttons (tap the same star again to clear it)
    and a notes box.
  - **Saving.** Text commits to the store on every input; the 400 ms save debounce and the
    `pagehide` flush cover it, so a review typed and closed at once is not lost. Clearing both
    the stars and the text deletes the review.
- **The Reviews tab** (between Reading and Settings):
  - It lists reviews by each arc's first key, with stars, era and text; tapping one jumps to the
    arc's first in-view row.
  - "Kept from the previous version" lists `legacy-unmatched` reviews and reviews whose arc is no
    longer in the data. They are never dropped.
- **Tests:** `9b-reviews` (24 assertions). Mutation-checked:
  - text not committed on input → 2 failures;
  - the kept list removed → 1 failure.
- **Found by real Chromium, invisible to jsdom:** the fourth tab pushed the nav past 390 px
  (horizontal overflow). The tabs now share the width (`flex: 1 0 auto`) and the nav scrolls as
  a fallback. Checked clean at 320, 360 and 390 px.
  - **Session 4:** add a Chromium overflow check at 320 px to the layout suite (L-checks).

## Session 3 checkpoint — step 6 done (bulk marking and touch), 3 Oct 2026

### Done
- **One mark path, two speeds.**
  - `applyMark(i, st)` changes a row's state and any rendered row.
  - `setMark` = one `applyMark` + `afterMarks()` (save, refresh, panel).
  - `bulkMark(list, st, what)` = many `applyMark`s + one `afterMarks()`. It snapshots every
    touched row's **previous** state, so Undo restores a `reading` row as reading and a skip as a
    skip (B-2, V-27).
- **Bulk marks the rows the current view counts** (plan filters plus active browse filters), so
  "mark this era read" turns that banner ✓. This is my call: it respects "mandatory only",
  Essential view and similar filters.
  - Era read / unread and an era range (selects default to the full span and are kept across
    Settings re-renders through the `change` listener).
  - Arc read / unread from new **Mark arc read / unread** buttons in an `.arc-acts` row on each
    arc head, next to the ✎ (XM-11).
- **Touch** (Settings → Touch, both **off by default**):
  - **Swipe:** right = read, left = skip, ≥60 px and mostly horizontal. The row slides over a
    coloured backing (`data-swipe` read / read-go / skip / skip-go).
  - **Long-press** (600 ms) on a band, era or arc head marks it all read with Undo. Moving
    cancels it, and the click that follows the lift is swallowed so the head doesn't also toggle.
  - Listeners: `touchstart`, `touchmove` and `touchend` are passive and delegated, for **8 of 12**
    in total.
- **No haptics:**
  - `80-guards` checks the template code for `vibrate` with comments stripped but strings kept;
  - `9c-bulk-touch` stubs `navigator.vibrate` and asserts zero calls across every gesture;
  - putting a haptic tick back fails both.
- **Settings** has 5 sections now (T-11). Expand all / Collapse all also sit in Bulk actions.
- **Tests:** `9c-bulk-touch` (53 assertions), including 5,000 rows marked in one action in about
  0.1 s. Mutation-checked:
  - v2's delete-all undo → 6 failures;
  - a haptic tick → 2 failures;
  - no click swallow → 1 failure.
- **Real Chromium** at 360 px: a mid-swipe row translates 28 px over the accent backing; the Bulk
  and Touch sections lay out cleanly with no overflow. During a swipe the row pokes past the card
  edge; **session 4** may clip that with `overflow: hidden` on `.arc` if focus rings allow.

## Session 3 checkpoint — step 7 done (story, character and creator filters; presets), 3 Oct 2026

### Done
- **Essential / Complete (V-10)**, a PLAN setting kept in `settings.events`.
  - Controls: Story section chips plus a Settings seg; it shows as an active chip when Complete,
    and Clear all returns it to Essential.
  - **The build now emits each event's own `arc`** (`D.events[k].arc`). Only that heading carries
    "Complete view adds N issues" (a button that switches views), or "Complete view: N more than
    Essential" in Complete view. Chapters merged into the tracker's own arcs keep those arcs and
    get no note; mutation-checked.
- **Appearances (V-11, FP-5)**, a BROWSE filter.
  - Each character chip shows their major and minor appearances; **Include cameos** adds the
    cameo appearances.
  - `chars` and `cameos` persist by name, and unknown names are dropped.
- **Creators (CR-7/8/10)**, session-only like search.
  - The picker lists the creator index by count for the chosen role (Writers and artists /
    Writers / Artists), narrowed by typing.
  - **Picked or tapped names match exactly** through the creator index; typed text stays a
    substring search. This was proved on the stress set, where "Writer Number1" sits inside
    "…10–19" (1,375 typed vs 125 picked).
  - Credited names on arc heads are buttons (CR-8). The chip reads "Creator: “X” as artist".
- **Presets (F-22, S-24, FP-9).** "Save as preset" sits at the bottom of the panel, with an
  in-page name field.
  - What is saved: the persisted filters (by name), the order and Essential/Complete.
  - Apply keeps the session's search text. Saving a name that exists updates it, and delete has
    Undo.
- **Importance** shows on arc headings ("importance 5/5", V-12).
- **Tests:** `9d-story-filters` (52 assertions). Mutation-checked:
  - cameos always counted → fails;
  - picks matched by substring → fails;
  - the note on every arc holding a chapter → fails.
- **Real Chromium** at 360 px: the Characters, Creators and Presets areas render, with no
  overflow and no errors.

## Session 3 checkpoint — step 8 done (sync and backup), 3 Oct 2026

### Done
- **Build:** `data.js` carries `dataVersion` (sha256 of the ids in row order, 12 hex) and
  `retiredIds`.
- **Compact QR.** The prefix is `<KEY>:` (franchise key, uppercase alphanumerics), then
  `q3.<dataVersion>.<payload>`. The payload is base64url bytes:
  - a mode byte, then a varint row count;
  - the marks as RLE (one varint per run, `length × 4 + state`) or raw 2-bit, whichever is
    smaller;
  - the bookmark positions as delta varints.
  - **5,000 rows of realistic progress give a version-5 QR (88 characters, limit 15); mixed
    marks fit too (raw packing, version 30).** With RLE only, the mixed case overflows, so the
    choice of encoding matters.
- **10,000 alternating marks overflow a QR**: the app shows "Too much progress for a QR code:
  use the copy-code below instead", with the copy-code ready. That branch is tested, and the
  copy-code round-trips.
- **The QR holds a `#sync=` link — my call, open to veto.** XM-6 wants a camera scan to open the
  tracker and import, so the QR's text is `<page URL>#sync=<compact code>`. The payload is still
  the compact format. `#sync=` accepts either format, merges on open, reports counts and clears
  the link.
- **`qrcode.js` loads on demand** (only when Show sync code is tapped). In real Chromium the
  rendered QR, decoded with jsQR from a screenshot (installed in the scratchpad only), gives back
  exactly the expected link.
- **The full format** (copy-code `<KEY>:s3.<base64url JSON>`, copy-link, backup file
  `<key>-backup-YYYY-MM-DD.json`) is id-keyed and carries marks, bookmarks, reviews and settings.
  Unknown ids are ignored and reported; rows added since stay unread.
- **Import** shows a preview first, then:
  - **Merge** (the default): never downgrades a read mark, adds bookmarks, fills in missing
    reviews, and reports "Kept N read marks you already had".
  - **Replace**: an in-page confirm, then an exact restore (a full code replaces settings too; a
    QR replaces progress only), with a full-state snapshot and Undo.
  - A QR from another list version, or a code from another tracker, is refused with a pointer
    and nothing changes.
- **Old v2 codes** via `storage.legacy.qrPrefix`: the order is rebuilt from legacy numeric ids
  plus `retiredIds`, and v2's `count-first-last` check is honoured. The test puts a retired id
  in the middle, and every later position lands on the right row.
- **The franchise-string guard is narrowed for one false positive.** `position: absolute` (CSS)
  matched "absolute" (the Absolute line). The CSS declaration is now ignored, and a self-test
  proves "Absolute Batman" is still caught.
- The QR's white backing is a `:root` token (`--qr-paper`).
- **Listeners:** a `once()` helper registers the lazy script's and the file reader's load/error
  events. The static count is 9 of 12; S4 plans keydown + install prompt (11).
- **Tests:** `9e-sync` (59 assertions). Mutation-checked:
  - the v2 order without `retiredIds` → fails;
  - Merge downgrading read → 4 failures;
  - always RLE → 2 failures;
  - Replace without snapshot Undo → 4 failures;
  - no dataVersion check → fails.

---

## Transfer checkpoint — end of session 3 (features), 3 Oct 2026

### Done (all 9 steps; details in the step checkpoints above)
- **All 89 S3 lines in `FEATURE-INVENTORY.md` are present (80) or re-expressed (9), each naming
  its suite.**
  - Nothing in S3 is left todo. 55 lines remain: 51 for S4, 4 for S5.
- **The harness** went from 617 to **1,105 assertions** (+488) across 8 new suites:
  `97-durations`, `98-tabs-settings`, `99-display`, `9a-reading`, `9b-reviews`, `9c-bulk-touch`,
  `9d-story-filters` and `9e-sync`.
  - Every new rule was checked by putting the old or wrong behaviour back once.
  - 22 mutations were caught in all.
- **Per-format durations** (the 1 Oct addition) shipped first. For comics-only data, the
  figures are bit-identical to session 2.
- **Listeners:** 9 of 12 in app code (click, input, change, touchstart, touchmove, touchend,
  pagehide, visibilitychange, and the `once()` helper for one-off load/error events).
- **Final real-Chromium sweep** at 320 and 390 px over Checklist (panel open, era open), Reading,
  Reviews and Settings (sync code open): no page overflow, no page errors, and all four tabs
  fully visible.
  - The sweep caught the tabs being cut off at 320 px; the tab labels now scale with
    `clamp(13px, 4.2vw, 15px)`.
- **CLAUDE.md** gains the session's lessons:
  - Chromium sweeps at 320 px;
  - seeding storage before load;
  - the guard word that is also a CSS keyword;
  - comparing maps by content;
  - one toast, one Undo;
  - `dataVersion` and `retiredIds`.

### My calls this session (1–5 accepted 4 Oct; 6–8 still open to veto)
1. **Era navigation (XM-8) is a jump bar, not a filter.** Plain scroll is the default, because
   the Story section's era chips already filter. **Accepted 4 Oct.**
2. **Bulk marks respect the view.** Era, range, arc and long-press mark the rows the banners
   count, so "mandatory only" or Essential view limits them. **Accepted 4 Oct.**
3. **The QR holds a `#sync=` link** to the compact code, so a camera scan opens the tracker and
   merges (XM-6). **Accepted 4 Oct.**
4. **The Reading stepper ignores "newest era first"** and always steps in reading order.
   **Accepted 4 Oct.**
5. **The sync prefix is the whole franchise key**, uppercase alphanumerics (`FIXTURE:`). v2 used
   the first 4 letters, which could collide between trackers. **Accepted 4 Oct.**
6. **Merge keeps settings and fills only missing reviews.** Replace (full code) restores
   settings too. A QR's Replace touches progress only.
7. **Essential/Complete shows as an active chip,** so Clear all returns it to Essential.
8. **Review ✎ and "Mark arc read / unread"** share an action row under each arc heading.

### Decided 4 Oct (John) — do not reopen
- **Session 3's calls 1–5 are accepted** as shipped:
  1. The era jump bar is off by default.
  2. Bulk marking touches only the rows the figures count.
  3. The QR holds a `#sync=` link.
  4. The Reading tab steps in reading order.
  5. The sync prefix is the full franchise key.
- **Time left keeps the X-Men style:** `45m`, `3h`, `1.2d left` (days to one decimal). This is
  `timeLeft()` as shipped, so nothing changes.
- **Two additions to session 4's scope.** They are steps 1 and 2 of the plan below.
  1. **Collapsible Settings.**
     - Settings sections collapse like the filter panel: icon, name and a one-line summary on
       each header.
     - All collapsed by default, with the open state remembered in namespaced storage.
     - Same animation and tokens as the filter panel.
  2. **Data-driven visibility (a rule, not a one-off).** A control or section only renders when
     the dataset gives it something to do. The rule is in CLAUDE.md → UI rules.
     - Tests: a comics-only, single-era, no-extras fixture where none of these controls
       appear; the full fixture where all of them do; and a mutation check that forcing one on
       is caught.

### Open items for session 4
- **A Chromium layout suite in the harness or CI.**
  - The L-1…L-9 checks, plus the session-3 sweep: every tab at 320 px, no overflow, all tabs
    fully visible.
  - That sweep lives only in this session's scratchpad. Rebuild it under `test/layout/` with
    Playwright (`executablePath: '/opt/pw-browsers/chromium'`).
- **Fonts:** `@font-face` isn't wired up yet, so every measurement this session used fallback
  fonts. Re-measure the tabs at 320 px once Plex/Anton load.
- **Swipe:** a swiped row pokes past the card edge (`translateX(28px)`). Clip it with
  `overflow: hidden` on `.arc` if focus rings survive.
- **Real-device check:** swipe and long-press on iOS (passive listeners; the lift's click is
  swallowed after a long-press).
- **Offline QR:** `sw.js` already precaches `qrcode.js`. Verify the QR draws offline once the
  service worker work lands.
- **Listener budget:** 9 used. S4 adds keydown (V-7, XM-3) and the install prompt (F-37), for 11
  of 12.
- **content-visibility (V-15)** is still the "decide in S4" item. The proposed resolution
  (render an era only on first open) is what v3 already does.

### Session 4 starts with: look and PWA (spec §7.4)
Work through every S4 line in `FEATURE-INVENTORY.md` (51):
1. **The token system and skins** (V-5, F-52…F-54, F-51, S-2…S-5, S-9, S-20, T-40, T-45, T-54…T-57,
   T-98, T-103, XM-17, XM-18):
   - one `:root` token block;
   - skins as pure CSS that never move or hide a control;
   - the reachability guard;
   - density, text size, mark style, button size, dyslexia font, the paper swatches and the
     skin beacon.
2. **Banners and table view** (F-16, F-17, F-49, S-7, S-10, S-11, T-50, T-51, L-7, L-8).
3. **The sticky stack measured at runtime** (F-58, L-1…L-6), proved in real Chromium.
4. **PWA** (F-35…F-38, F-59, XM-7): offline readiness, the online/offline class, the install
   prompt, the update flow and "Check for updates". Remember the iOS traps in CLAUDE.md.
5. **Accessibility and performance** (V-7, XM-3, V-8, V-18, FP-11): keyboard shortcuts,
   critical CSS inline, a preloaded display font, reduced motion and smooth panel animation.
6. **The content-visibility decision** (V-15), then this file's checkpoint.

---

## Session 4 plan (proposed 4 Oct 2026, questions answered 4 Oct): look and PWA — awaiting John's OK to start

Branch `claude/keen-wozniak-w7lt6p`, cut from `main` at `d88a32d` (sessions 1–3 merged).

**Scope:**
- the 51 S4 lines in `FEATURE-INVENTORY.md`;
- John's two additions (steps 1 and 2);
- the open items above.

**Method (as in session 3):**
- Each step lands with its tests, one mutation check (the old or wrong behaviour put back once),
  updated inventory statuses and a checkpoint here.
- Anything visual is measured in real Chromium, never reasoned about.
- The session length rule holds: stop only at the end of a finished step, and record where the
  next one begins.

1. **Data-driven visibility** (John, 4 Oct; the rule is in CLAUDE.md → UI rules). This comes
   first because every later control is added through it.
   - **The capability map.**
     - One map, `HAS`, built once at boot from the data (never from settings or the skin).
     - A read-only copy is exposed as `PullList.has` for the harness.
     - Every conditional control reads it. A missing capability means the control is not
       rendered, rather than hidden with CSS.
   - **John's list:**
     - One medium: no per-format lines, format filter, progress mode, duration copy or
       "+N untimed". Verbs are that medium's own; for comics, plain "Read".
     - Characters needs presence data, or two or more strands (answer 4: with strands, the
       section shows its strand chips).
     - Creators needs credits. That also covers the tappable names and the word "creators" in
       the search hint.
     - Essential/Complete needs events.
     - The ALT toggle needs ALT rows.
     - The order switch needs a second order.
     - Bands need periods.
     - The era jump bar needs two or more eras.
   - **A second order is measured, not declared.**
     - Publication order counts only if some era's rows are out of publication order.
     - Arc order counts only if some era's arcs interleave.
     - Today `mixed` offers a publication chip that changes nothing.
   - **The same rule applied further** (my reading of "a rule, not a one-off"; accepted 4 Oct).
     Each control needs:
     - depth chips: two tiers in use;
     - type chips: two types;
     - strand chips: two strands;
     - "Include cameos": a cameo grade;
     - "Mandatory only": both mandatory and optional rows;
     - "Notes only" and tap to reveal: a note;
     - "Gap notes": a gap note;
     - the era filter, Mark range and "Newest era first": two eras;
     - the look-up link: `searchUrl`;
     - help copy that names bands: periods.
   - **Saved state:** a saved filter or setting for a control that isn't offered is ignored, so
     nothing can filter through a control you can't see.
   - **New fixture `test/fixtures/minimal`.**
     - Comics only, one era.
     - None of: periods, presence, credits, events, ALT rows, notes, `searchUrl`, or a second
       order.
     - Exactly one type, one tier and one strand.
   - **New suite `9f-visibility`.** One table pairs each control with its capability.
     - On `minimal`, none of these controls appear on any tab, with every panel and Settings
       section opened. The controls every tracker has (search, marks, bookmarks, pace, hide
       skipped, skins, backup and so on) still do.
     - On the full fixture, all of them appear. The full fixture is `basic` plus one untimed game
       added at test time, because `basic` is fully timed by design.
     - `mixed` checks the measured-order case.
   - **A permanent mutation self-test.**
     - `boot()` gains an `appSrc` option.
     - The suite forces each capability on in turn in a copy of `app.js`, and every one must be
       caught on `minimal`.

2. **Collapsible Settings, with one section component for both panels** (John, 4 Oct; FP-11).
   - **Sections collapse like the filter panel.**
     - Each header shows an icon, the name, a live one-line summary and a chevron.
     - All sections start collapsed.
     - The open ones are kept in `settings.settingsOpen`, next to `panelOpen` in the one
       namespaced store.
   - **One helper renders the section heads** of both the filter panel and Settings, so the
     two can't drift.
   - **The animation (FP-11), shared by both.**
     - Bodies stay in the DOM and collapse with `grid-template-rows: 0fr → 1fr`, so nothing is
       measured.
     - A closed body is `inert`, so the keyboard and screen readers skip it.
     - The chevron rotates. Colours come from tokens only, and nothing moves under
       `prefers-reduced-motion`.
   - **Summary examples:**
     - Reading behaviour: "Average 15 min · Steady 12 a week".
     - Display: "Badges · Headings · Plain scroll".
     - Touch: "Gestures off".
     - Data: "Quarterly reminder · 3 bookmarks".
     - Backup: "Sync code and backup file".
     - The new Look and Offline sections get theirs in steps 4 and 7.
   - **An import preview opens Backup on its own,** so a pasted code or a file never waits
     inside a closed section.
   - **Tests in `98-tabs-settings`:**
     - sections start collapsed;
     - the open state survives a reload, read after the 400 ms debounce;
     - summaries follow the settings;
     - a closed body is inert.
   - **Earlier suites** open the sections they use through one helper. No assertion is removed or
     weakened.
   - **Mutations:** an open state that isn't saved, and a summary that isn't refreshed.

3. **A Chromium layout harness**, built before the visual steps so that they are measured.
   - **Setup:** `test/layout/` with Playwright (`executablePath: '/opt/pw-browsers/chromium'`),
     served over `http://localhost`, because `cssRules` throws on `file://`.
   - **Checks:**
     - no page errors (L-9);
     - every tab at 320, 360 and 390 px, with no horizontal overflow (`scrollWidth`) and all four
       tabs fully visible;
     - a helper that asks the browser which rules match an element, for multi-line selectors.
   - **Fonts:** `@font-face` for Plex Sans, Plex Mono and Anton, with `font-display: swap`, so
     every later measurement uses the real fonts. Then re-measure the tabs at 320 px.
   - **CI (answer 3): every push.** The workflow installs Chromium and runs `test/layout/`
     after the harness. Layout, contrast, reachability and offline checks become gates like
     the harness, and a zero check count fails as well.

4. **One token system and the skins.** Inventory lines: V-5, F-39, F-52…F-57, S-1…S-6, S-9, S-20,
   S-25, T-38…T-45, T-54…T-57, T-81…T-116, T-98, T-103, XM-17, XM-18, and D-12 styling.
   - **Colour stays in the one `:root` block.**
     - Colours become formulas over a few numeric inputs: the hue, saturation and lightness of
       the paper, ink and accent.
     - A skin or a paper swatch sets only those inputs, with no colour written outside
       `:root`, so skins and swatches combine freely.
   - **Era ramps are derived from each era's index.**
     - The hue is stepped by the golden angle, so there is no cap.
     - The 64-era stress set gets styled, and era tints stay pale washes.
   - **The colour guard is narrowed, not weakened.**
     - Outside `:root`, a colour function is allowed only when every argument is a token
       (`var()` or `calc()` of tokens).
     - A self-test proves that a literal outside `:root` (`#fff`, `hsl(200 50% 50%)`) is still
       caught.
   - **Skins set `data-skin` and tokens only** (fonts, corner radius and letter case included).
     A guard asserts that no skin rule touches position, display, visibility, size or order.
   - **The reachability guard (V-5).** In every skin, every control the visibility table
     expects must be:
     - rendered and displayed;
     - inside the viewport once its section is open;
     - the topmost element at its centre (`elementFromPoint`).

     jsdom checks presence; Chromium does the hit-testing.
   - **Contrast is measured.** For every skin × paper swatch, these must clear WCAG AA in
     Chromium:
     - body text, soft text and chips;
     - era text on its tint, for eras 0–63;
     - chip borders, at the 3:1 non-text ratio (T-40).
   - **The skins (answer 1: v2's four, re-expressed as token sets):**
     - **Paper:** today's light look.
     - **Newsprint:** v2's newsprint theme.
     - **Pull:** the X-Men look, with a cream page, Anton capitals, mono metadata and a black
       tab bar.
     - **Night:** dark, designed against its surface, with contrast measured.

     A tracker picks its default in config (T-104). Each skin sets `data-skin` and nothing else
     (T-81).
   - **Settings → Look:**
     - skin: one option per configured skin, with the default from config;
     - paper: 7 swatches;
     - era hues: split or mono;
     - text size, as a scale multiplier that the title follows (XM-18, T-45);
     - density;
     - button size: compact restores the 26 px mark, standard, and large at 44 px or more;
     - mark style: box, dot or tick (XM-17);
     - dyslexia font.

     Changing skin keeps the current tab and round-trips (T-83, T-103, T-116).
   - **Skin beacon (F-57, T-98):** a `--skin-ok` token is read at boot, and a stale
     `styles.css` shows a warning.

5. **Banners and table view.** Inventory lines: F-16, F-17, F-49, S-7, S-10, S-11, T-50, T-51,
   L-7, L-8.
   - **Mini progress bar:** on by default.
   - **Persistent banner:** off by default. It is one compact line, split per format only when
     the data mixes formats (step 1's rule).
   - **Table view:** compact rows at least halve the row height, and no row is wider than the
     screen. Both are measured in Chromium.

6. **The sticky stack, measured at runtime.** Inventory lines: F-58, L-1…L-6.
   - **The stack.**
     - The tabs stick to the top.
     - The mini bar or banner sits directly under them.
     - `--stack-h` comes from a `ResizeObserver`, which is not an event listener, and never
       from a hard-coded height.
   - **Proved in Chromium after scrolling:**
     - the tabs stay pinned and the banner sits directly under them;
     - no band is shifted onto its own intro;
     - there are no more than 16 px between bands;
     - skins never change positioning (the `position: relative` trap).
   - **Swipe clip:** `overflow: hidden` on `.arc`, if focus rings survive it (open item from
     session 3).

7. **PWA.** Inventory lines: F-35…F-38, F-59, XM-7, the live install of D-2, the icons of D-13,
   and V-17.
   - **Settings → Offline.** The service worker is registered, and the section shows:
     - ready, not ready or unsupported, with "N of M files cached";
     - the build tag.
   - **Online and offline.** Per the 2 Oct decision there are no online/offline listeners.
     - `navigator.onLine` is read at boot, on `visibilitychange` and before network actions.
     - The `.offline` class and a toast follow any change.
   - **Install prompt:** `beforeinstallprompt` is listener 10. "Installed." comes from the
     prompt's result.
   - **Update flow.**
     - Two pieces: "A new version is ready → Reload", and a "Check for updates" button
       (`reg.update()`).
     - It is checked at boot, on `visibilitychange` and from the button. One-off waits go
       through `once()`.
   - **A real-Chromium offline check** over `http://localhost`.
     - Install, go offline and reload: the app boots from the cache, and the QR still draws.
     - Every fetch path ends in a real `Response`, because of the iOS trap.
   - **Icons from config.**
     - `franchise.icons` is optional, and the build checks the PNG sizes (stdlib only).
     - The build warns when a franchise other than the starter ships the template's
       placeholder icons, matched by hash.

8. **Accessibility and first paint.** Inventory lines: V-7, XM-3, V-8, V-18.
   - **Keyboard** (`keydown`, listener 11):
     - on the Reading tab, ← and → step, R reads and X skips;
     - "/" focuses search;
     - keys are ignored in inputs and with modifier keys.
   - **An aria audit in the harness:**
     - every button and input has an accessible name;
     - the tabs, the panel and the Settings sections carry `aria-expanded` and
       `aria-controls`;
     - reduced motion stops every transition.
   - **First paint (answer 2: one stylesheet plus preload).**
     - `styles.css` stays the single stylesheet: one token block in one file, served from the
       service-worker cache after the first visit.
     - Preload the display font.
     - `data.js` and `app.js` don't block the first paint.
     - V-8 is re-expressed as a measured first-paint check in Chromium, before and after.

9. **Close-out.**
   - Record the V-15 decision: lazy rendering replaces `content-visibility`, as shipped since
     session 2 (closed by John, 4 Oct).
   - Update the inventory statuses.
   - Run the full Chromium sweep: 320, 360 and 390 px × every tab × every skin.
   - Write this file's checkpoint.
   - Update CLAUDE.md's repo map with `minimal` and `test/layout/`.

**Listener budget:**
- 9 today, 11 of 12 after this session: `keydown` and `beforeinstallprompt`.
- The `ResizeObserver` and the one-off service-worker waits add none.

**New suites:**
- jsdom: `9f-visibility` (step 1), `9g-look` (step 4), `9h-pwa` (step 7) and `9i-a11y` (step 8);
- Chromium: `test/layout/` (steps 3–9).

**Answers from John (4 Oct) — do not reopen:**
1. **Skins:** v2's four, as token sets: Paper, Newsprint, Pull and Night. Each tracker's
   default comes from config.
2. **First paint (V-8):** one stylesheet plus preload. Nothing is inlined, and `index.html`
   stays hand-written. V-8 is re-expressed as a measured first-paint check.
3. **The Chromium suite runs in GitHub Actions on every push,** as a gate like the harness.
4. **Strands without presence data:** the Characters section shows when there are two or more
   strands, holding the strand chips. With one universal strand and no presence data, it is
   gone.

---

## Session 4 checkpoint — step 1 done (data-driven visibility), 5 Oct 2026

### Done
- **The capability map.**
  - `app.js` builds one map, `HAS`, from the data at boot. It has 19 capabilities: media,
    presence, strands, cameos, credits, events, alt, publication, arcOrder, bands, eras, tiers,
    types, mandatory, notes, reveal, gapNotes, lookup and legacy.
  - Every conditional control reads it, and a missing capability means the control is not
    rendered. `PullList.has` is a frozen copy for the harness.
  - The old one-off checks (`HAS_BANDS`, `MEDIA_USED.length > 1`, `D.events.length`,
    `D.characters.length`, `searchUrl`, `storage.legacy`) now go through the map.
- **Sections are offered by their contents.**
  - Story needs events, eras, formats, types or ALT. Characters needs presence data or two
    strands (John's answer 4). Creators needs credits. Order needs a second order.
  - Reading is always offered, because Unread only and Hide skipped always have work to do.
- **A second order is measured.**
  - Publication order is offered only if some era's rows are out of publication order. Arc
    order is offered only if some era's arcs interleave.
  - `mixed` loses a publication chip that changed nothing.
- **Saved state.**
  - A saved filter for a control that isn't offered is ignored (`FILTER_CAP`).
  - An order or Complete view the data doesn't offer falls back to reading and Essential: in
    `withDefaults`, in presets and in `setFilter`.
- **Copy follows the data.**
  - The search hint names notes and creators only when there are some; the static `index.html`
    hint is now "Search titles and arcs…".
  - The Touch help names bands only with periods.
  - With mixed formats, Reading behaviour gets a duration line: "Comics are timed at your minutes
    per issue; shows and games count their own length."
- **The rule applied further (accepted 4 Oct):** depth chips, type chips, strand chips, Include
  cameos, Mandatory only, Notes only, Tap to reveal, Gap notes, the era filter, the era picker,
  Mark range, Newest era first and the look-up link.
- **New fixture `test/fixtures/minimal`:**
  - 6 comics in 2 arcs and one era;
  - one type, tier and strand;
  - no periods, presence, credits, events, ALT, notes, `searchUrl`, legacy or second order.

  CI builds it too.
- **New suite `9f-visibility` (27 assertions).**
  - One table of 36 controls × 19 capabilities, plus 3 markers driven by the data itself and
    15 controls every tracker has.
  - `minimal`: none of the 36 appear, on any tab, with the panel and every section open. The
    controls every tracker has do appear, the verb is plain "Mark Read", and no other format's
    words appear.
  - Full fixture (`basic` plus one untimed game, added at test time): all of them appear.
  - `mixed` checks the measured-order case. A saved-state check ignores, among others,
    notes-only, which would otherwise hide every row.
  - **Permanent self-test.** `boot()` gains `appSrc`. Each capability is forced on in turn in a
    copy of `app.js`, and its own controls must appear on `minimal`. A capability with no row
    fails the suite.
- **Mutation checks**, each with the old or wrong behaviour put back once:
  - saved filters applied through hidden controls → 2 failures;
  - order chips not measured → 1;
  - Characters section always offered → 3;
  - a gate that bypasses the map → the self-test fails.
- **Real Chromium** (`minimal` and the root starter, 320 and 390 px, every tab): no overflow,
  no page errors. The bare tracker's panel shows only the Reading section.
- **Inventory:** V-30 added as present (9f-visibility), and V-31 (collapsible Settings) added as
  todo.

### One reading to flag (accepted 4 Oct, as call 2 of the session)
- **"+N untimed" follows the data, not the format count.** Comics never lack a length, so a
  comics-only tracker never shows it, as the rule asks.
- A single-format tracker of games with missing lengths would still show it. Hiding it there
  would print a time left that silently leaves rows out, against the 3 Oct durations decision.


## Session 4 checkpoint — step 2 done (collapsible Settings, one section component), 5 Oct 2026

### Done
- **One collapsible section component** (`secHtml`) renders both the filter panel's sections and
  the Settings sections.
  - Each head is a button with an icon, the name, a live one-line summary and a chevron. In
    Settings it sits inside an `h2`.
  - The shared classes are `.sec`, `.sec-head`, `.sec-name`, `.sec-sum`, `.sec-body` and so on.
    `fsec` and `sset` remain as the group classes, and the body ids stay `#fsec-*` and `#set-*`.
- **Settings sections collapse like the panel.**
  - Reading behaviour ◷, Display ◧, Touch ☝, Bulk actions ☑, Data ▤ and Backup ⇄.
  - All start collapsed. The open ones are kept in `settings.settingsOpen`, next to `panelOpen`
    in the one namespaced store.
  - Summaries are live: "Average 15 min · Steady 12 a week", "Badges · Headings · Plain scroll",
    "Gestures off", "Quarterly reminder · 0 bookmarks", "An import is waiting".
- **The animation (FP-11).**
  - Bodies stay in the DOM and open by animating their grid row from 0fr to 1fr, so nothing is
    measured. A closed body is `inert`.
  - Toggling changes the section in place, with no re-render, so the transition runs.
  - Reading a code or a file opens Backup, so a pending import never waits in a closed section.
- **Bug found by measuring (since session 2):** reduced motion didn't stop any transition.
  - `* { transition: none }` has no specificity, so every class rule that declares a transition
    beat it. jsdom and a CSS-text test both "passed".
  - Fixed with a `--motion` token: every duration is `calc(… * var(--motion))`, and
    `@media (prefers-reduced-motion: reduce)` sets it to 0.
  - A guard checks that every transition and animation uses it (mutation: one plain `.15s` put
    back → caught).
  - Real Chromium: a section is 262 of 402 px tall at 90 ms normally, and fully open at once
    under reduced motion.
- **Tests now honour `inert`.**
  - `boot()` makes `click()` and `focus()` do nothing inside an inert body, as for a person, since
    jsdom doesn't implement it.
  - New helpers `openSections(app, g, keys)` and `openSettings(app, keys)` tap section heads
    open. The suites that use Settings call them.
  - **Re-expressed, not weakened:** "closed bodies aren't rendered" (92-filters) became "closed
    bodies are inert".
  - Undo-after-Replace (9e-sync) now expects `settingsOpen: ['backup']` alongside `tab`, because
    the test opens Backup to paste, like a person.
  - Class-name selectors were renamed mechanically; no assertion was removed.
- **New tests in `98-tabs-settings`** (+22): sections and icons in order; collapsed and inert by
  default; summaries per section, and following pace, per-format, swipe and the reminder; one
  component (heads share their parts with the panel's); toggled in place; open state saved after
  the 400 ms debounce and restored on the next visit, separately from the panel's; the pending
  import summary; the shared animation rule; the motion guard.
- **Mutation checks:**
  - open state not recorded → 5 failures and a crash;
  - summary not refreshed → 1;
  - a toggle that rebuilds the section → 5 failures and a crash;
  - closed bodies not inert → 3;
  - a transition that ignores `--motion` → 1.
- **Real Chromium** (`mixed`, 320 and 390 px): Settings collapsed and fully open, with no
  overflow and no page errors. `visibility` also opens Settings sections in its audit now.
- **Inventory:** V-31 and FP-11 present.


## Session 4 checkpoint — step 3 done (the Chromium layout harness, fonts), 5 Oct 2026

### Done
- **`test/layout/`**, the real-Chromium suite. It is run as `npm run test:layout`, which is
  `HARNESS_SUITES=test/layout node test/run.js`.
  - It uses the same runner as the jsdom harness, so any failure, crash or zero count fails the
    run. `run.js` now resolves `HARNESS_SUITES` to an absolute path.
  - **`lib.js`:**
    - finds Chromium from `CHROMIUM_PATH`, then Playwright's default (`PLAYWRIGHT_BROWSERS_PATH`
      here, the CI install there), then `/opt/pw-browsers/chromium`. With no browser it crashes
      with a clear message, never a silent skip;
    - serves the repo over `http://localhost`, with a build's `data.js`, `sw.js` and
      `manifest.json` swapped in;
    - opens a page at a width, with storage seeded before load and page and console errors
      collected;
    - opens sections the way a person taps them;
    - has `rulesFor()`, which asks the browser which rules match an element.
  - **`10-sweep` (36 checks):** `basic`, `mixed`, `minimal` and the starter × 320, 360 and 390 px
    × every tab, with everything open: no horizontal overflow, all four tabs fully visible in the
    bar, no page or console errors (L-9).
  - **`20-motion` (8):** sections open and shut through a `grid-template-rows` transition in both
    the panel and Settings, ending at full height and at zero. Under reduced motion a section
    opens at once, and no element has any duration. Measured through `getAnimations()`, so the
    result doesn't depend on machine speed.
  - **`30-css` (10):**
    - `rulesFor` finds a grouped selector that spans lines (what grep misses) and the real `.tool,
      .linkbtn` rule;
    - all 12 `@font-face` files load;
    - the body is in IBM Plex Sans and the title in Anton;
    - every vendored font file is declared.
- **Fonts:** 12 `@font-face` rules for the vendored files (Anton 400; Plex Sans 400/500/600; Plex
  Mono 400/500; latin and latin-ext ranges), with `font-display: swap`. The service worker already
  precaches them.
- **Re-measured with the real fonts (an open item from session 3):** at 320 px the four tabs take
  287 of 288 px with the `clamp()` label size (13.4 px). It fits but is tight, and the sweep now
  guards it.
- **Dependency:** `playwright-core` 1.56.1 (exact), which matches the pre-installed Chromium 1194.
  It never downloads a browser on install.
- **CI:** after the harness, it installs Chromium (`npx playwright-core install --with-deps
  chromium`), runs the layout suite, and requires a non-zero count for both runs. `00-runner`
  checks that the workflow still does this (+3).
- **Mutation checks:**
  - something 400 px wide → 12 failures;
  - the old `* { transition: none }` → 2;
  - a font file that 404s → 12;
  - 19 px tab labels → 4, at 320 px on every dataset.
  - Putting session 3's 15 px labels back is not caught, because with the real fonts they fit
    (290 rounded vs 288 px; the true sum is under 288).
- **CLAUDE.md:** the repo map gains `test/layout/`, the "done" checklist names
  `npm run test:layout`, and the jsdom trap records the reduced-motion lesson.


## Session 4 checkpoint — step 4 done (one token system, four skins, the Look), 5 Oct 2026

### Done
- **One token block (`styles.css` `:root`).**
  - It holds numeric inputs (paper hue and saturation; lightness for paper, card, line, edge,
    track, bar, ink, soft text, accent, wash and states) and derives every colour from them.
  - New roles: `--edge` (control outlines, 3:1 on paper and card), and `--bar` /
    `--bar-ink` / `--bar-soft` / `--bar-mark` for the tab bar.
  - Type, shape and space are tokens too: `--font-meta`, the display and name case and
    weight, the tab size and fit, `--scale`, `--row-pad`, `--tap`, `--b-min`, `--mark-radius`.
  - All 43 font sizes are `calc(N px * var(--scale))`.
- **Four skins (John's answer 1): Paper (the base), Newsprint, Pull and Night.**
  - Each is a bare `:root[data-skin]` block of inputs: no colour literal and no layout.
  - **Newsprint:** newsprint paper, Georgia display, a dark tab bar, newspaper red.
  - **Pull:** the X-Men look — cream paper, Anton capitals for the title, bands and eras,
    mono metadata, a black tab bar.
  - **Night:** dark, from v2's signature palette, designed against its surface.
- **Seven paper swatches.** The same declaration colours the page and the swatch button.
  "Skin default" uses the skin's own paper.
- **Era colours.**
  - Derived per era index in OKLCH, so one lightness reads alike at every hue. The hue steps by
    the golden angle, so there is no cap.
  - "One colour" uses the skin's accent hue. Washes are pale.
  - The era index reaches CSS as `style="--ei:N"`. B-6 (no inline styles) is narrowed to allow
    custom properties only, with a self-test that `color: red` is still caught.
- **Settings → Look ◐** (the second section):
  - skin (only with two or more skins configured);
  - paper swatches;
  - era colours (only with two or more eras);
  - text size, density, button size and marks (box / dot / tick and cross);
  - a dyslexia-friendly font.

  Each is a root attribute (`data-skin`, `data-paper`, `data-eras`, `data-text`, `data-density`,
  `data-tap`, `data-marks`, `data-dys`) answered with tokens only. The summary lists what
  differs from the defaults.
- **Skins come from the data.** `franchise.skins` (default all four) and `franchise.skin` (a
  first visit's skin) are in the schema and the build. They are validated, with two new broken
  cases: `skin-unknown` and `skin-not-offered`. `minimal` declares one skin.
- **Mark styles** change the glyphs (`glyph()`); screen-reader labels still name the state.
- **The browser chrome:** the `theme-color` meta follows the skin's paper, falling back to the
  franchise colour where nothing is computed (F-39).
- **The skin beacon (F-57):** `--skin-ok: 3` in the stylesheet. A stylesheet with an older or
  missing beacon gets "The page styles are out of date … Reload", which outranks the other boot
  toasts.
- **Guards (80-guards, +9).**
  - The colour guard is narrowed, not weakened: outside `:root`, a colour function is allowed
    only when every component is a token. Self-tests prove that `hsl(200 50% 50%)`, a literal
    alpha, a partly literal `hsl`, `#fff`, `rgb(var…)` and `oklch(.9 .03 var(--h))` are still
    caught.
  - Skin, paper and Look blocks must be bare and set custom properties only.
  - The build and `app.js` know the same skins; every skin and swatch has its block; the
    beacon matches.
- **`9g-look` (29 assertions):**
  - the defaults; one option per configured skin (T-97); seven named swatches; button size has 3
    options, standard by default (T-54, T-55);
  - a skin changes no element, class, id or hidden state (T-81, V-5) and keeps the tab (T-83);
    no trace of the last skin (T-103); round trip (T-116);
  - all 25 Look options set their attribute and change nothing else;
  - the summary; mark glyphs for box, dot and tick;
  - stored in the one store and restored; unknown values fall back;
  - the skin from config (T-104); two configured skins; one skin → no control;
  - the beacon: current, older, missing.
- **`9f-visibility`:** rows for the skin control and the era-colours setting (now 38 controls
  and 20 capabilities), and a row for the Look controls every tracker has.
- **`test/layout/40-look` (12 checks, real Chromium):**
  - **Contrast:** 4 skins × 7 papers. 18 text pairs at 4.5:1 (worst 5.12) and 5 outlines
    at 3:1.
  - **Era banners:** 64 eras × 4 skins × split and one colour. All text clears AA on its wash,
    washes are pale, neighbours differ.
  - **Reachability (V-5):** 5,328 controls across 4 skins × 390/320 px × default and largest
    settings. Each is displayed, at least 24 × 24 px, in view, and is the element hit at its
    centre.
  - **Overflow:** every skin at 320 px, with default and the largest settings: no overflow and
    all four tabs in the bar.
  - **Sizes:** text size (T-45, XM-18); 26 px compact mark (T-56); 44 px large glyph buttons
    (T-57); the dyslexia font; density changes row height.
- **Found by measuring:**
  - Night's control outlines reached only 2.95:1 on the warm and mint papers; `--l-edge` went
    from 45% to 49%.
  - The event note's "Complete view adds N issues" button was 17 px tall; every `.linkbtn` now
    has a 24 px minimum.
- **Mutation checks**, each with the wrong behaviour put back:
  - Night era text not designed against its surface → caught;
  - a skin token collapsing the marks → caught, after the reachability check gained the 24 px
    target (a 1 px "has a size" check missed it);
  - theme-color not following → caught;
  - a skin block with `position` → caught;
  - a literal colour outside `:root` → 3 failures;
  - mark style changing nothing → caught;
  - the beacon never checked → 2 failures.
- **Inventory:** 49 lines present or re-expressed: V-5, F-39, F-51…F-57, S-1…S-6, S-9, S-20,
  S-25, T-38…T-45, T-54…T-57, T-81…T-116, T-93, XM-17, XM-18 and D-12 styling.
- **CLAUDE.md:** the colour trap records how v3 holds it, and the 24 px target rule.


## Session 4 checkpoint — step 5 done (the banner, the mini bar, table view), 5 Oct 2026

### Done
- **Under the tab bar, on every tab:** `#pbanner` and `#mini`. Layout lives on inner wrappers,
  so `[hidden]` wins. Step 6 makes the stack sticky.
  - **Mini progress bar (F-17, on by default):** a `<progress>` showing the header's read of
    goal.
  - **Persistent banner (F-16, off by default):** one compact line, or one line per format when
    progress is per format (which only mixed data offers).
    - Each line has the format's name and its own verb ("12 / 40 read", "1 / 2 beaten",
      "0 / 3 watched"), time left, "+N untimed" and a thin bar.
    - It draws from `renderHeader`, so a mark moves it with the header, with no re-render.
- **Table view (F-49, S-7):** one line per issue.
  - Rows lose their vertical padding, and marks and badges drop to `--tap-dense`: 24 px, or
    44 px with large buttons, so targets never shrink below 24 px.
  - Titles ellipsise. Notes, blurbs and intros fold away.
  - Badge words sit in `.b-t` spans that table view hides. The glyph stays, and the look-up link
    and flashback button now carry full `aria-label`s.
- **Display gains** Table view (Rows) and Mini progress bar / Persistent banner (Progress).
  The summary says "table view", "banner" or "no mini bar".
- **`9h-banners` (27):**
  - the defaults (T-50, T-51); placement under the bar, outside the panes;
  - the mini bar and the banner match the header, and a mark moves both; both turn off;
  - table view's flag; badge words fold but the text and names stay; kept in the one store;
  - per format: three lines in their own verbs, matching the header's per-format counts and
    untimed marker.
- **`9f-visibility`:** a row for the per-format banner lines (media).
- **`test/layout/50-table` (21, real Chromium):**
  - L-7: table view at least halves the median row height, in 4 skins × 320/390 px;
  - L-8: no table row wider than the screen (944 rows, default and largest settings);
  - every title keeps at least half its row;
  - every control in table view is reachable at 24 px (5,472 checked);
  - no page errors;
  - the banner (per format) and the mini bar show on every tab, in every skin, at 320 px.
- **Reachability** moved into `test/layout/lib.js` (`reachability()`, `eachTab()`), shared by
  40-look and 50-table.
- **Found by measuring:** the mini bar made the page 16 px wider. `progress.bar { width: 100% }`
  outranked `.mini-bar { width: auto }`, and the sweep failed everywhere. The inset now lives on
  the wrapper.
- **Mutation checks:**
  - banner and mini bar not refreshed → caught;
  - mini bar off by default → 5 failures;
  - table rows keeping their padding and full marks → L-7;
  - a title that doesn't ellipsise → L-8;
  - badge words that don't fold → caught, once the title-share check was added. Before it, rows
    still fit, with titles squeezed to 26%.
- **Inventory:** F-16, F-17, F-49, S-7, S-10, S-11, T-50, T-51, L-7 and L-8 present.
- **CI:** run 30 (step 4) is green, with both counts in the log.


## Session 4 checkpoint — step 6 done (the sticky stack), 5 Oct 2026

### Done
- **One sticky `#stack`** holds the tabs, the banner and the mini bar (`position: sticky; top: 0`).
  It is full width, so the paper behind it covers what scrolls under.
  - The banner joins the tab bar directly (no gap, no top border).
- **`--stack-h`, measured at runtime (F-58).**
  - A `ResizeObserver` on the stack writes its height. It is not an event listener, so the
    budget stays at 9.
  - The inline `--stack-h` on `<html>` is a token, which B-6 allows.
  - It drives `scroll-margin-top` on rows, arcs, eras and bands, so a jump lands below the stack.
- **Band and era banners stay non-sticky** (my call, accepted 4 Oct): they are tall goal banners, and
  pinning them would take most of a phone screen.
- **The swipe clip** (session 3's open item): `.arc` clips with `overflow: hidden`, so a row
  mid-swipe slides under the card edge. Rows keep 6 px inside the card, so focus rings aren't cut.
- **`test/layout/60-stack` (20, real Chromium):**
  - after scrolling, every skin, Checklist (390 and 320 px) and Settings: the stack holding the
    tabs is sticky and the tabs are at the top (L-1, L-2); the banner is within 2 px under the
    tabs (L-3, L-4); `--stack-h` equals the measured height;
  - turning the banner on grows the stack, and `--stack-h` follows;
  - `jumpToIssue` lands every row below the stack;
  - era chips land each era 0–16 px below the stack, except where the page ends;
  - bands at most 16 px apart and never on their intros, in every density (L-5, L-6);
  - a row mid-swipe is clipped at the card edge;
  - no page errors.
- **`9h-banners` (+1):** the stack holds the tabs, the banner and the mini bar, in order.
- **Mutation checks:**
  - `position: relative` on the stack (the CLAUDE.md trap) → L-2 and the era landing;
  - no scroll margin → era chips land under the stack;
  - measured once, never again → 3 failures;
  - no clip → the swipe check;
  - a gap between the tabs and the banner → L-4.
- **Inventory:** F-58, L-1…L-6, T-94 and T-96 present.
- **Still open from session 3:** the real-device iOS check of swipe and long-press needs a phone,
  so it stays for John.


## Session 4 checkpoint — step 7 done (offline and updates), 5 Oct 2026

### Done
- **The service worker is registered** (over http(s) where supported). The build adds `cache`
  (`<key>-<build>`) and `precache` (the worker's exact file list) to `data.js`, after hashing,
  so there's no circular dependency.
- **Settings → Offline ⇣:**
  - "Ready offline · N of N files saved", "Not ready yet · n of N … keep this page open while
    online", or "isn't available in this browser";
  - the connection, and the version (build);
  - Check for updates, and Reload now once one is ready;
  - Install as an app, while the browser offers it;
  - the iPhone and iPad hint: Add to Home Screen, then open it once online.
  - Summary: "Ready offline · update ready · offline now".
- **Online and offline (F-36), without listeners** (the 2 Oct decision): `navigator.onLine` is
  read at boot, when the page is shown again, and on every tap. A change toggles `body.offline`
  and a header mark, with a toast.
- **Updates (F-38, XM-7):**
  - looked for at boot (a waiting worker), quietly when the page is shown again, and on Check
    for updates;
  - a new worker is followed to "activated" through `once()`; then "A new version is ready" with
    Reload;
  - a first install is never called an update.
- **The install prompt (F-37):** `beforeinstallprompt` is listener 9 at boot (10 static with
  `once()`). The browser bar is held back; a toast and Settings offer Install; then "Installed."
  or a way back.
- **Icons from config (D-13):**
  - `franchise.icons` (192 / 512 / maskable) is in the schema and the build. Each is checked as a
    real PNG of its size: two new broken cases, `icon-wrong-size` and `icon-missing`.
  - The manifest and the page's icon links follow it.
  - A tracker other than the starter that still ships the template's placeholder icons gets a
    build warning (matched by hash).
- **Listener counting is now exact.** jsdom's selector engine (nwsapi) adds its own
  `mouseover` and `mouseout` on each document it starts; `boot()` now records only listeners
  registered from outside `node_modules`.
  - 70-shell: the app registers 9 at boot.
  - 9c: the 9 standing listeners, one each, and nothing else after every gesture.
- **The `.onclick =` guard is narrowed, not weakened.** It fired on `pwa.online = on` (a
  regex false positive). It now flags only real event-handler names, with a self-test that
  `el.onclick =`, `reader.onload =` and `worker.onstatechange =` are caught and a field named
  `online` isn't.
- **`9i-pwa` (37, jsdom with a stand-in worker, caches and connection):**
  - data.js names the worker's cache and file list;
  - no service worker: the status says so;
  - registration; ready / partly ready;
  - Check for updates: latest, a failure, waits offline;
  - an update followed to activated; a waiting worker at boot; a first install not announced;
    quiet checks on return;
  - offline and back online, with no online/offline listeners;
  - the install prompt, accepted and dismissed;
  - icons in the links and the manifest, a configured path, the placeholder warning.
- **`test/layout/70-pwa` (11, a real service worker in Chromium):**
  - installs and claims the page, caching every precached file, fonts and icons included;
  - Offline reports "Ready offline · N of N";
  - with the server down, a reload boots from the cache, the page is marked offline, and the QR
    draws (qrcode.js from the cache);
  - every fetch path ends in a real Response: a missing icon gives 504, a shell page with a
    query falls back to the app, a font comes from the cache;
  - online, a deploy shows on a plain reload (network-first);
  - Check for updates finds a real new worker; "A new version is ready" with Reload; the old
    cache is deleted.
- **Found by testing:** Playwright's `setOffline` doesn't reach the service worker's own fetches.
  The first "offline" run still reached the server. The test server now has `down()`, which
  drops every request, so offline means offline.
- **Mutation checks:**
  - a cache-first path with no final Response (the iOS blank page) → caught;
  - a cache-first shell (the stale-deploy trap) → 2 failures;
  - no skipWaiting → the update never arrives;
  - a first install announced as an update → caught;
  - the connection not read on a tap → caught;
  - readiness never counted → 3 failures.
- **Inventory:** F-35…F-38, F-59, XM-7, D-2 (live install), D-13 and V-17 present.


## Session 4 checkpoint — step 8 done (keyboard, accessibility, first paint), 5 Oct 2026

### Done
- **Keyboard (V-7, XM-3).** `keydown` is listener 10 at boot (11 static with `once()`), as
  planned.
  - On the Reading tab: ← / → step, R reads, X skips.
  - "/" goes to search from any tab.
  - On a tab, the arrow keys, Home and End move between tabs and show them (the ARIA tabs
    pattern).
  - Nothing fires while typing (inputs, text areas, selects) or with Ctrl, ⌘ or Alt held.
  - The Reading card shows "Keys: ← → step · R read · X skip · / search", in the medium's verb,
    on devices with a keyboard (`hover: none` hides it).
- **`9j-a11y` (25, jsdom, everything open on every tab):**
  - every control has an accessible name;
  - every `aria-controls` and `aria-labelledby` resolves; every state is `true` or `false`;
  - no id is used twice (all the ids seen across the tabs);
  - every opener says whether it is open and what it opens;
  - the page has a language, landmarks and the tabs pattern (one tablist, four tabs, panels
    labelled by their tabs, roving tabindex);
  - polite live regions; marks named with their state;
  - the keyboard: steps, R, X, Ctrl/⌘ left alone, "/", typing keeps every key (in search and in
    the sync box), arrows / Home / End / wrap between tabs.
- **First paint (V-8, John's answer 2):** one stylesheet, the scripts deferred, the display font
  preloaded.
  - **Measured before and after.** On localhost, first paint is the same: 92 vs 120 ms normally,
    44 vs 40 ms with data.js 2 s late. The shell already painted before the data arrived.
  - **Measured on a 1.6 Mbps / 150 ms link** (median of 3):
    - no preload: first paint 736 ms, Anton at 1,980 ms (the title swaps late);
    - Anton only: first paint 840 ms, Anton at 667 ms (before the paint, so no swap);
    - Anton and Plex Sans: first paint 1,104 ms.
  - **So only the display font is preloaded**, as the spec says. Preloading the body font cost
    another ~260 ms. CLAUDE.md gains "Preloading isn't free".
- **`test/layout/80-paint` (7, real Chromium):**
  - one stylesheet and deferred scripts;
  - only the display font preloaded, with `crossorigin`;
  - data.js 2 s late: the shell and "Loading the checklist…" paint at once;
  - every font 2 s late: the page still paints at once;
  - every `@font-face` swaps (read from the CSSOM, because paint timing can't see invisible
    text);
  - on a 1.6 Mbps link the display font lands by first paint, and first paint stays under 1.5 s.
- **The test server** gains `delay()` / `undelay()`.
- **Mutation checks:**
  - keys firing while typing → 2 failures (the first version of that test was too weak: it typed
    on a tab where Reading keys don't apply);
  - keys with a modifier → 2;
  - no arrow keys between tabs → 3;
  - a mark with no name → 1;
  - a section head pointing at nothing → 2;
  - no preload → 2;
  - `font-display: block` → caught by the CSSOM check (paint timing alone missed it).
- **CLAUDE.md:** "Preloading isn't free", and the service-worker lesson that Playwright's
  `setOffline` doesn't reach the worker.
- **Inventory:** V-7, XM-3, V-8 (re-expressed) and V-18 present.


---

## Transfer checkpoint — end of session 4 (look and PWA), 5 Oct 2026

### Done (all 9 steps; details in the step checkpoints above)
- **Counts:** the jsdom harness went from 1,105 to **1298 assertions**. The new real-Chromium layout suite
  has **153 checks** in 8 suites, and CI runs both.
- **New suites:**
  - jsdom: `9f-visibility`, `9g-look`, `9h-banners`, `9i-pwa`, `9j-a11y`;
  - Chromium: `test/layout/` 10-sweep, 20-motion, 30-css, 40-look, 50-table, 60-stack, 70-pwa,
    80-paint.
- **The two additions (4 Oct):**
  - data-driven visibility: one capability map, the `minimal` fixture, and a self-test that
    forces each capability on;
  - collapsible Settings: one section component for the panel and Settings, with the same
    animation.
- **One token system and four skins** (Paper, Newsprint, Pull, Night), seven paper swatches, era
  washes with no cap, and text size, density, button size, marks and a dyslexia-friendly font.
  All are token sets that can't move or hide a control. Contrast is measured in every skin ×
  paper, and for 64 eras. The sweep covers every skin at 320, 360 and 390 px.
- **The persistent banner, the mini bar and table view.** The sticky stack is measured at
  runtime.
- **Offline and updates:** a real service worker, readiness, the update flow, the install prompt
  and icons from config.
- **Keyboard, an accessibility audit, and measured first paint.**
- **Every S4 line in `FEATURE-INVENTORY.md`** is present, re-expressed or dropped with a reason.
  V-15 is decided: lazy rendering replaces `content-visibility` (CLAUDE.md trap resolved; closed by
  John 4 Oct).
  - 4 lines remain, all S5: V-21, V-22, V-23 and V-28.
  - Six session-2 story-band lines (F-47, T-28…T-32) still read "re-express (V-14)". Their
    wording should be checked in session 6.
- **About 45 mutations were put back and caught.** Where one wasn't, the test was strengthened
  and re-run; the step checkpoints record each.
- **Listener budget:** 10 at boot (click, input, change, keydown, three touch, pagehide,
  visibilitychange, beforeinstallprompt), 11 static with `once()`, of 12.

### Found by measuring, not reasoning (each fixed and now guarded)
- **Reduced motion never worked (since session 2).** `* { transition: none }` has no specificity;
  the fix is the `--motion` token.
- **Night's control outlines** were 2.95:1 on the warm and mint papers.
- **Two 17 px link buttons**, now a 24 px minimum for every control.
- **The mini bar widened the page by 16 px.**
- **Preloading both fonts cost 368 ms of first paint** on a slow link; only the display font is
  preloaded.
- **Playwright's `setOffline` doesn't reach a service worker**, so offline tests take the server
  down.
- **jsdom's selector engine registers listeners of its own**; the harness now counts only the
  app's.
- **CI runs 34 and 35 failed on a race in the QR test** (it accepted the "Making the QR code…"
  placeholder). It now waits for the final state.
- **A flaky crash in `20-motion` (1 run in 12) was a real bug.**
  - When the service worker's readiness check resolved, all of Settings was re-rendered. That cut
    short any section opening at that moment, and would have wiped a half-typed sync code.
  - Now only the Offline section is redrawn. A 9i-pwa test types half a code, lets readiness land
    and checks the code survives (putting the full redraw back fails it). 0 crashes in 15 runs
    since.
  - A closed test page with a promise still pending no longer crashes the harness.
- **The final screenshots showed "✎review" and "look up↗" run together** (since step 5). A flex
  item's edge space is trimmed; the fix is a `gap` on badges, and 50-table now measures the
  spacing.
- **Process slip:** commit `a575f13` was pushed while that crash was unexplained, because my
  close-out script committed even after its count check failed. The script now stops unless both
  runs are clean.

### My calls this session — all twelve accepted 4 Oct (John)
1. **The visibility rule applied beyond your list.** Each control needs:
   - depth, type and strand chips: two or more in use;
   - Include cameos: cameo data;
   - Mandatory only: both mandatory and optional rows;
   - Notes only and tap to reveal: notes;
   - Gap notes: a gap note;
   - the era filter, picker, Mark range, Newest era first and era colours: two eras;
   - the look-up link: `searchUrl`;
   - the skin control: two or more configured skins.
2. **"+N untimed" follows the data, not the format count.** A comics-only tracker never shows it;
   a games-only tracker with missing lengths still does.
3. **Only the stack is sticky** (tabs, banner, mini bar). Band and era banners are tall goal
   banners, so they scroll.
4. **Mark styles are box, dot, and tick and cross.** v2's "web" was one franchise's motif.
5. **Skin details:**
   - Newsprint: Georgia display and a dark tab bar;
   - Pull: Anton capitals for era names too, and mono metadata;
   - Night: from v2's signature palette.
6. **Table view hides notes, blurbs and intros**, as v2 did.
7. **The `theme-color` meta follows the skin's paper**, falling back to the franchise colour.
8. **The install offer** is a toast once per visit when the browser offers it, and a button in
   Settings → Offline.
9. **Updates are looked for quietly** whenever the page is shown again.
10. **Only the display font is preloaded** (measured above).
11. **V-15:** lazy rendering replaces `content-visibility`.
12. **The iPhone hint in Settings → Offline** shows to everyone.

### Decided 4 Oct (John) — do not reopen
- **Bulk marking stays as shipped.** It marks what the user can see: the plan filters plus any
  active search or browse filter. Session 3's call 2 is accepted with exactly this behaviour.
- **The extended visibility rule is accepted.** It now lives in CLAUDE.md → UI rules, beside the
  original list.
- **Content-visibility is closed.** Lazy rendering, where an era's rows render only when it is
  first opened, replaces it (V-15). CLAUDE.md's trap now says so.
- **All twelve of my session 4 calls above are accepted.**
- **A new permanent rule, "Stop cleanly",** is in CLAUDE.md → Working method:
  - every step ends committed, pushed and green;
  - never start a step that can't be finished;
  - if a session runs long, stop at the end of a completed step;
  - write in PROGRESS.md exactly where the next step begins (the first file, the first test, any
    half-made decisions);
  - then push and tell John.

  It makes permanent session 3's session-length rule, and it covers this session's slip, a commit
  pushed while a crash was unexplained.

### Open items for session 5
- **A real-device check on iPhone (John):**
  - swipe and long-press;
  - Add to Home Screen, open it once online, then try it offline;
  - the home-screen icon;
  - the status-bar colour per skin.
- **The Absolute pilot** goes into a fresh repo John creates first. Stop and ask before any edit
  outside this repo.
  - Its build will warn about placeholder icons until it has its own `franchise.icons`.
  - It should choose its skins (`franchise.skins` / `skin`).
- ~~Merge this branch before session 5.~~ Merged 5 Oct (ASIMKARD/Pull-List-template#3). The
  phone fix below is on the same branch, restarted from `main`.

### Session 5 starts with: workbook and pilot (spec §7.5)
1. `build_workbook.py` (V-23): the workbook generated from `dataset.json`, reading by header
   name.
2. The `verify.py` gate from Research-Repo's toolkit (V-22), read-only from a local copy.
3. Docs (V-28): README (start a tracker in steps), BUILD-NOTES, MIGRATING, and the
   `comic-tracker-build` Skill in `.claude/skills/`.
4. The Absolute pilot (V-21) in a fresh repo John creates. Stop and tell John before the first
   edit to it.

---

## Fix after session 4 — the buttons fit on the phone (John's screenshots), 5 Oct 2026

John's iPhone (393 px wide) showed two kinds of button that didn't fit. Both reproduced in real
Chromium at 390 and 393 px before anything changed.

### What was wrong
- **Settings rows split their controls.** A row was the label, then its buttons, in one wrapping
  line. The first button stayed beside the label and the rest dropped under it, starting from the
  left edge. Seen in Display → Rows and Progress, Touch → Gestures, and Bulk actions → Sections,
  Mark era and Mark range ("through" was left at the start of a line).
- **The last depth chip was cut off.** The depth row never wraps (T-95). It was 320 px of chips in
  a 301 px space, so "Everything · 5" was clipped inside a row that scrolled sideways.

### Why the layout suite missed it
The sweep checked that the *page* never got wider than the screen. A chip clipped inside its own
scrolling row doesn't widen the page, and a button under its label doesn't either. The
reachability check scrolls each control into view first, so it found the hidden chip reachable.

### Done
| Change | Where |
|---|---|
| Each Settings row is now a label and **one block of controls**. The block sits beside the label when all of it fits on that line. Otherwise the whole block takes the next line and wraps inside itself, from one left edge. "through" stays with the range's end | `app.js` `srow`, `styles.css` `.sctl`, `.sgrp` |
| The **depth chips shrink together**. When the row is narrow, each count drops under its name, so the row stays one line (T-95) and nothing is cut off. The " · " between the name and the count is still read out, but no longer drawn | `app.js` `tierChip`, `styles.css` `.depthrow` |
| On the **smallest phones** (≤ 360 px), filter-section bodies drop the 44 px indent to 12 px, and the depth chips use 6 px side padding and a 4 px gap. With large text at 320 px, that leaves 10 px spare | `styles.css` |
| **The sweep now checks fit** in every set, at every width, on every tab:<br>• no control reaches past the edge of any box that clips it (the era jump bar and the pins scroll by design);<br>• every Settings row keeps its controls together;<br>• the depth chips sit on one line, with none hidden.<br>It also gains a set with large text and large buttons | `test/layout/10-sweep` |
| jsdom: every Settings row is a label and one block of controls | `98-tabs-settings` |

All 5 mutations were caught: the old `srow`, the block flattened with `display: contents`, depth
chips that never shrink, a depth row that wraps, and a clipped block. Large text at 320 px failed
first (10 px over), and the narrow-phone padding fixed it.

**Harness:** 1299 assertions (+1), 0 failed, 29 suites. **Layout:** 231 checks (+78), 0 failed,
8 suites.

### For John to check on the phone
Settings → Display, Touch and Bulk actions, and Checklist → Filters → Reading → Depth. On a
393 px phone the depth chips stay on one line, as before. If iOS text runs a little wider, the
counts drop under the names instead of being cut off.

---

## Session 5 plan (agreed 6 Oct 2026): versions, signature skins, Pull, gate, workbook, docs, Absolute pilot

This planning session changed docs only (this file, `CLAUDE.md`, `FEATURE-INVENTORY.md`). **The
build starts in a fresh session** (John, 6 Oct).

### Decided 6 Oct (John) — do not reopen
1. **Readable version numbers come first** (decided 4 Oct).
   - The header shows "v13", not the hash. Settings → About shows the version, with the hash
     in small print for debugging.
   - The number counts up by itself. The build reads the previous `data.js`: if the content
     hash changed, the version is the previous number + 1; otherwise it stays the same.
     `--check` stays deterministic. Nobody bumps anything by hand.
   - The hash keeps its real job: the service-worker cache name still changes whenever the
     content does.
   - Migrated trackers continue their old numbering through `franchise.versionStart`, the old
     tracker's last build + 1. The template demo starts at v1.
2. **Absolute-v3 starts at v8.** The local read-only copy of ASIMKARD/Absolute is at commit
   7304f82 (17 Aug, "…(build v7)"): `index.html` shows "build v7" and `sw.js` caches as
   `absolute-v7`. The live site can't be reached from the container, so the number comes from
   the repo. John confirmed v8.
3. **Dates come from the DC Database.** John adds `dc.fandom.com` to the environment's allowed
   domains before the build session. If it still can't be reached there:
   - rows that existed at the 17 Sep audit keep v7's cover months, with source
     "DC Database via Absolute v7, audited 17 Sep";
   - only the rows added since are sourced, by web search.
4. **Research-Repo is add-only:** one new folder per session, nothing removed or changed.
   `CLAUDE.md` → Read-only rule has the details.
5. **`verify.py` runs in CI as a pinned copy.** It is copied unchanged into `tools/`, with its
   Research-Repo commit and sha256 recorded. CI runs it on every push, and a session check
   flags any drift from Research-Repo.
6. **A signature skin slot.** Each tracker can define one skin of its own in its config:
   - a name, colour and size tokens, fonts, and an optional stylesheet scoped to that skin
     (textures, banner styling, shapes);
   - it uses the same token system and passes the same contrast, every-control-reachable,
     overflow and stack tests as the shared skins;
   - a skin changes how things look, never where they are;
   - the template ships a demo signature skin in a fixture to prove the slot works.
7. **The skin choice is "last used", remembered per tracker.** On a first visit, the app uses
   the skin picked on the old tracker (from its legacy settings) if there is one, otherwise
   the tracker's signature skin. For Absolute's old `layout` value:
   - `abs` → the signature skin;
   - `pull` → Pull;
   - `tabs` → the signature skin. It was v2's default, saved even when nobody chose it, so it
     doesn't count as a pick.
8. **Pull must match X-Men exactly:** era boxes, fonts, sizes, weights, spacing and colours.
   - Serve the local read-only X-men copy in Chromium at 393 px.
   - Measure the computed styles of the header, tabs, era boxes, arc heads and rows, and build
     Pull to match.
   - Add side-by-side measured comparison tests.
   - Anything that can't match without moving a control: list the differences and ask John.
     Never break the one-layout rule.
9. **Absolute keeps its signature look.** Its signature skin recreates the live `abs` skin from
   the read-only Absolute copy.
10. **Absolute's scope stays locked** (kickoff pack). Titles launched since the spec (Cassandra
    Cain; the Sept 2026 Teen Titans, Legion and Doom Patrol wave) are flagged, not added.

### Before the build session (John)
- **Network:** add `dc.fandom.com` under Allowed domains (the environment menu → Edit →
  Network access → Custom; keep the default package-manager list). Steps:
  https://code.claude.com/docs/en/cloud-environments#network-access
- **Absolute-v3:** this session couldn't attach it. GitHub said "you don't have access to
  asimkard/absolute-v3". Install the Claude GitHub App on it from
  https://claude.ai/connect-github, then select Absolute-v3 and Research-Repo when you start
  the build session.
- **This branch** (`claude/keen-wozniak-w7lt6p`, docs only): merge it, or start the build
  session from it.
- **GitHub Pages on Absolute-v3:** only needed for 7f.

### What this session found (for the build session)
- **Absolute's saved progress is template v2's format,** which v3's importer already reads:
  - `absolute:v1:progress` holds `{p: {key: state}, b: [keys]}`;
  - `absolute:v1:reviews` is keyed by issue key;
  - `absolute:v1:settings` holds `layout` (`abs` / `tabs` / `pull`);
  - the QR prefix is `ABSO1:`, packing 2 bits per row in key order, with `d` = count-first-last.
  - v3 uses `absolute:v3:*`, so the old keys are never touched.
- **Absolute v7's data:** 123 issues, 23 month-named arcs and 2 eras.
  - Each row has a 9-digit key (cover month plus a sequence number) and no individual dates
    or credits.
  - The FCBD 2025 special is placed by the "+2" convention and flagged "Derived".
- **The verify gate's data model differs from v3's.** `verify.py` expects
  `rows: [{series, vol, num, title, cover, onsale, arc, flags, date_source}]`. The adapter
  builds those fields from v3's `issueId`, `title` and `date`.
  - `check_built` reads v2's `data.js`, so v3 needs its own equivalent for the order the app
    actually shows.
- **Research-Repo** holds only `toolkit/`. The 17 Sep cache wasn't restored, so pages are
  fetched fresh and cached in the session folder.

### Steps — each ends committed, pushed and green (harness, layout suite, CI), with a checkpoint here
1. **Readable versions** (template).
   - `tools/build.py`:
     - version = max(`versionStart`, previous + 1 if the hash changed, else previous);
     - with no previous version, it is `versionStart` (default 1);
     - the version is stamped into `data.js` after the hash, so it never feeds the hash.
   - The schema gets `franchise.versionStart` (an integer ≥ 1).
   - `app.js`:
     - the header shows "v13";
     - About shows "Version 13", with "build <hash>" in small print;
     - the Offline row and the "latest version" toast use "v13".
   - **Tests:**
     - an unchanged rebuild keeps the number;
     - a content change adds exactly 1;
     - the first build uses `versionStart`, and raising `versionStart` lifts the number;
     - `--check` is deterministic;
     - the cache name changes with the content but not with the version;
     - the header shows "v13" (a fixture built with `versionStart` 13);
     - About shows the hash;
     - mutations for each.
   - BUILD-NOTES: after merging two branches, rebuild on `main`. The number continues from
     `main`'s `data.js`.
2. **The signature skin slot** (template).
   - The schema gets `franchise.signature`: `{name, tokens, fonts?, stylesheet?}`.
   - **The build validates it:**
     - tokens must be known inputs;
     - fonts must exist, and are precached;
     - every stylesheet selector is scoped to `:root[data-skin="signature"]`;
     - only look properties are allowed: colours derived from tokens, background images,
       borders, radii, shadows and font settings. Position, display, inset, order, flex, grid,
       float, visibility, z-index, transform, width, height and margin are refused.
   - **Proposed delivery:** a generated `skin.css` linked after `styles.css`. `80-paint`
     measures it; if it costs first paint, the CSS goes inline instead.
   - A demo signature skin in the `basic` fixture. The contrast matrix, reachability, the
     sweep, the stack and motion all include it. Guard self-tests: an unscoped selector, a
     `position` and a literal colour each fail the build.
   - **Skin choice:**
     - last used, from the per-tracker settings store;
     - first visit: the legacy map (`storage.legacy.skins`: a field plus a value → skin map,
       data-driven), else the signature skin, else `franchise.skin`.
   - The skin control appears with two or more skins (the visibility rule).
3. **Pull matches X-Men** (template).
   - Clone X-men read-only and capture computed styles at 393 px into
     `test/layout/ref/x-men.json`, recording X-Men's commit. Elements: header, tabs, era
     boxes, arc heads and rows. Properties: fonts, sizes, weights, line heights, spacing,
     colours, borders and radii.
   - Build Pull through tokens, adding new tokens where needed.
   - `test/layout/45-pull` compares Pull with the reference side by side: colours, fonts and
     weights must be exact; sizes within ±0.5 px. A session-only re-capture checks the
     reference against a fresh X-Men copy.
   - Differences that would move a control are listed and asked about, never built.
4. **The `verify.py` gate.**
   - A pinned `tools/verify.py` (byte-identical) and `tools/verify.lock` (commit and sha256).
   - `tools/verify_gate.py` adapts the stitched v3 dataset, and checks the order the app shows
     (series ascend; concurrent series interleave).
   - CI runs it.
   - **Tests:**
     - the adapter on every fixture;
     - broken fixtures fail: an interpolated date, backwards numbering, a duplicate title and a
       blocked series;
     - a drift check against Research-Repo when a local copy is present.
5. **`build_workbook.py`.**
   - A stdlib-only `.xlsx` writer with deterministic bytes.
   - Sheets: Reading Order, Arcs, Eras, Creators and Events. Headers are named, frozen and
     filterable.
   - The harness reads the workbook back by header name, including with the columns shuffled,
     and matches it against the dataset.
   - Committed, so John can download it.
6. **Docs and the Skill.**
   - `README.md`: start a tracker in steps.
   - `BUILD-NOTES.md`: the conventions, including versions, skins and the signature slot.
   - `MIGRATING.md`:
     - a fresh repo;
     - the legacy prefix, format, `qrPrefix` and skin map;
     - `retiredIds` and `versionStart`;
     - the cut-over swap and checking a deploy by hash.
   - `.claude/skills/comic-tracker-build/SKILL.md`.
   - A harness check that every command and path the docs name exists.
7. **The Absolute pilot in Absolute-v3** (expected in session 6). Start it only when steps 1–6
   are done and there is room to finish 7a–7c.
   - **7a. Repo.**
     - The template copied in with fresh history, plus Absolute's own icons and name.
     - Key `absolute`, `versionStart` 8, and `storage.legacy`: prefix `absolute:v1:`, format
       `v2`, `qrPrefix` `ABSO1:` and the skin map.
     - `dataset.json` converted from `dataset.py` by a script. `id`s are the old 9-digit keys,
       and `issueId`s follow the rule.
     - The harness, the layout suite and CI are green on Absolute's data (V-21).
   - **7b. Research,** cached in Research-Repo's session folder:
     - every row's cover and on-sale dates, each with its source;
     - writer and artist per arc, by checkpoints;
     - the Absolute Wonder Woman 2026 Annual between #15 and #16;
     - Superman's and Flash's collected ranges, sourced rather than inferred;
     - the title of Absolute Batman Vol. 3;
     - existing titles brought up to date (e.g. Absolute Catwoman #3, 26 Aug 2026);
     - new titles flagged, not added.
   - **7c. Gate.**
     - `verify.py` and the build pass.
     - `id`s stay stable: removed rows go to `retiredIds`, so old QR codes still line up.
   - **7d. The signature skin.** Recreated from the old `[data-skin="abs"]` CSS and fonts, and
     measured side by side against the old copy at 393 px.
   - **7e. A migration proof in real Chromium.**
     - Mark rows, bookmarks, a review and a skin in the old copy.
     - Open Absolute-v3 on the same origin: everything carries over.
     - An old `ABSO1:` code imports.
     - The old keys are untouched.
   - **7f. Deploy.**
     - Pages on Absolute-v3, verified by hash.
     - John checks it on the phone.
     - The cut-over swap happens only when John approves.

### Half-made decisions (my proposals, settled during the build)
- How the signature CSS is delivered: a generated `skin.css` or inline. Decided by
  measurement in `80-paint`.
- Which new tokens Pull needs. The X-Men measurements decide.
- The workbook is committed. It is generated, and `--check` covers it.

### Session-length rule
Stop cleanly (`CLAUDE.md`). Expected: steps 1–6 in session 5, the pilot in session 6. The build
session starts with step 1, in `tools/build.py` and a new version test.


---

## Session 5 checkpoint — step 1 done (readable versions), 6 Oct 2026

Pre-flight (asked by John before step 1):
- **dc.fandom.com:** the MediaWiki API answers (`api.php` returned 200 with the wikitext of
  *Absolute Batman Vol 1 1*). Ordinary wiki pages return 403 with Cloudflare's "Just a
  moment…" challenge, so research must use the API, not page scraping.
- **Absolute-v3:** not attached. `list_repos` shows only ASIMKARD/Absolute, and the attempt to
  attach ASIMKARD/Absolute-v3 was refused by this session's permission check.
- This branch was fast-forwarded to the plan commit `fe0aad0` from `claude/keen-wozniak-w7lt6p`.

### Done
| Change | Where |
|---|---|
| The build stamps a readable **version** after the hash: the previous `data.js`'s number, + 1 only when the content hash changed; never below `franchise.versionStart`; `versionStart` (default 1) when there is no previous number. It never feeds the hash, so the cache name follows the content only | `tools/build.py` `next_version`, `render_outputs` |
| `franchise.versionStart` (integer ≥ 1) in the schema and validated by the build; a broken fixture | `schema/dataset.schema.json`, `test/fixtures/broken/version-start-invalid` |
| The header shows "v1"; About shows "Version 1" with "build <hash>" in small print; the Offline "Version" row and the "latest version" toast say "v1" | `app.js`, `styles.css` `.buildhash` |
| New suite: first build, unchanged rebuild, +1 on a content change, versionStart lifts but never lowers, the hash and `sw.js` ignore the number, a pre-version `data.js`, bad values, `--check` deterministic and read-only, and the app's header, About and Offline row | `test/suites/21-version` |

All 11 mutations were caught: always +1, never +1, `versionStart` ignored, no max with
`versionStart`, the version feeding the hash, no validation, the header, About, the Offline row
and the toast showing the hash, and the version not stamped. (The About one first crashed the
suite instead of failing; the test now fails cleanly.)

**For BUILD-NOTES (step 6):** after merging two branches, rebuild on `main`; the number continues
from `main`'s `data.js`.

**Harness:** 1334 assertions (+35), 0 failed, 30 suites. **Layout:** 231 checks, 0 failed, 8 suites.

---

## Session 5 checkpoint — step 2 done (the signature skin slot), 6 Oct 2026

### Done
| Change | Where |
|---|---|
| **`franchise.signature`** `{name, tokens, fonts?, stylesheet?}` in the schema and the build. The build checks it and emits its CSS: `@font-face` rules (swap), one token block scoped to `:root[data-skin="signature"]` (tokens sorted, so input order never matters), then the stylesheet's rules, normalised | `tools/build.py` `signature_skin`, `signature_rules`, `look_value_problem`; `schema/dataset.schema.json` |
| **What the build refuses.** Tokens must be inputs from `styles.css` `:root`. Every token a Look setting's block sets is read from `styles.css` and refused, as are the page's own (`--fs`, `--stack-h`, `--motion`, `--skin-ok`, `--qr-paper`). Fonts must be a `.woff2` in `fonts/` (precached). Every selector must start with the scope. Only look properties are allowed: colours from tokens, background images (gradients from tokens, or a precached file), borders, radii, shadows and font settings. Position, display, inset, order, flex, grid, float, visibility, z-index, transform, width, height, margin, opacity, content and overflow are refused by name. At-rules, `!important`, literal or named colours, `rgb()`, a literal alpha and transitions also fail | `tools/build.py` |
| **Delivery:** the CSS comes inside `data.js` and the app adds it once, as `<style id="skin-signature">`, before the first render. The skin beacon only reads the page's own stylesheet | `app.js` `applySignature`, `pageSheets` |
| **Skin choice.** The signature skin is offered first, under its own name. A first visit takes the old tracker's pick through `storage.legacy.skins` `{field, map}` (read only); an unmapped or unreadable value falls back to the signature skin, else `franchise.skin`. After that, the last skin used. The map is validated against the skins offered. The skin control counts the signature skin (visibility rule) | `app.js` `firstSkin`, `buildHas`; `tools/build.py` |
| **Demo "Signal"** in the `basic` fixture: tokens, one font face (`Fixture Signal`), a look-only stylesheet, and a legacy map (`sig` / `tabs` → signature, `pull` → Pull) | `test/fixtures/basic/` |
| Broken fixtures (the plan's guard self-tests): an unscoped selector, a `position`, a literal colour | `test/fixtures/broken/signature-*` |
| New suite: the demo's CSS, precached font, read-by-name tokens, a rich look-only stylesheet passing, 34 refusals, the app adding the CSS once, the legacy pick (mapped, unmapped, unreadable, last used wins, the old key never written), no signature, signature + one shared skin | `test/suites/22-signature` |
| **Measured in real Chromium with the shared skins:** the contrast matrix (× 7 papers) and the 64-era washes (the stress set carries the same signature), reachability at 390/320/largest, overflow, the sweep (basic now opens in it; Paper is swept explicitly), the stack, motion, and fonts. Each page checks it really is in the seeded skin | `test/layout/40-look`, `10-sweep`, `60-stack`, `20-motion`, `30-css`, `80-paint` |

### Found by measuring
- **The demo's teal accent at 28 % lightness failed AA.** Creator names reached only 4.34–4.49:1 and
  era-banner text failed too. At the same lightness, teal is brighter than blue. The demo is now at
  24 %; worst text overall is 5.12:1.
- **A signature token could override a Look setting.** The signature CSS loads after `styles.css`,
  so a token such as `--era-h0` would have beaten "one era colour". The build now reads every token
  a Look-setting block sets from `styles.css` and refuses it.

### My call (open to veto): how the signature CSS is delivered
The plan left this to measurement in `80-paint`. On the 1.6 Mbps link, injected from `data.js` gave
a median first paint of 864 ms, and a linked `skin.css` gave 868 ms (7 runs each). That's a tie, so I
chose the delivery with no extra file or request. Its CSS can't get out of step with `data.js`, and a
tracker without a signature pays nothing. The skin only applies once `app.js` sets `data-skin`
anyway, so a stylesheet link couldn't apply it any sooner. `80-paint` now asserts one stylesheet
request and the injected CSS.

Mutations: all 17 code mutations were caught. The 2 layout mutations were caught too: a 34 px
signature tab font (10-sweep: the tabs no longer fit at 320 px) and a pale ink (40-look: 2.32:1).

**Harness:** 1408 assertions (+74), 0 failed, 31 suites. **Layout:** 258 checks (+27), 0 failed, 8 suites.

---

## Session 5 checkpoint — step 3 done (Pull matches X-Men, as far as one layout allows), 6 Oct 2026

### Done
| Change | Where |
|---|---|
| X-Men cloned read-only (`/home/user/X-men`, commit `663fe46`) and served to Chromium at 393 × 852. Its computed styles for the header, tabs, era boxes, the era intro, arc heads, rows and the search box are captured into a reference, with the commit | `test/layout/ref/capture-x-men.js`, `ref/x-men.json` |
| **One map** says which X-Men element each template element is measured against, and which properties: families, sizes, weights, tracking, case, style, colours, effective backgrounds (what is really behind an element), borders, radii and three boxes. The capture and the test share it | `test/layout/ref/pull-map.js` |
| **New tokens, bases equal to today's values** (so the other skins are unchanged, and their measurements say so). Colour: per-role hue and saturation for card, line, bar, soft ink, bar text, the search field, an era-body inset (off by default) and a mark outline. Type: title size, tracking and line height, meta size, era name and era meta sizes, intro size and style, arc size and weight, row size and weight, search size | `styles.css` `:root` and the rules that read them |
| **Pull's inputs**, computed from the reference so every colour derives exactly. Card, inset and line are written relative to the paper, so the seven paper swatches still tint them | `styles.css` `:root[data-skin="pull"]` |
| `45-pull`: 71 properties exact (sizes within 0.5 px). The list of differences is kept true both ways: an unlisted difference fails, and so does a listed one that has gone. Each difference says why. A fresh capture re-checks the reference whenever a local X-Men copy is present; CI records that it has none | `test/layout/45-pull` |

### Found by measuring
- Removing Pull's narrower `--tab-fit` made four uppercase tabs scroll 5 px at 320 px with large text
  (40-look). It is back at 3.7vw, which is still 12.5 px at 393 px.
- The franchise guard caught "X-Men" in a `styles.css` comment; it now says "the reference tracker".
- The read mark's outline was first filed as an accessibility conflict. It isn't: X-Men's ink outline
  passes 3:1. The template simply drew every control outline in one colour. The mark now has its own
  outline token, and Pull matches it.

All 9 mutations were caught: title size, paper lightness, the era-body inset, the mark outline,
the search field, row weight, a difference dropped from the list, a difference listed that isn't
one, and a drifted reference.

### Questions for John (the 9 recorded differences)
Two are kept on purpose, by the measured contrast rules:
- **The selected-tab underline.** X-Men's navy is 1.52:1 on its bar. Pull uses the same hue at 44 %
  lightness, which is 3:1.
- **The search outline.** X-Men's is 1.53:1. Pull keeps the 3:1 control outline.

Seven need your say-so, because a skin may not change them:
1. **Era boxes.** X-Men's are solid, hand-picked colours per era, with white text, a folder-tab
   shape and a darker stats strip. The template's are pale washes generated from the era's index
   (the pale rule is T-39), in a card. Matching them needs a colour per era in the data, plus an
   exception to T-39 for Pull; the shape is layout. Options: (a) keep the pale washes in Pull;
   (b) add an optional `colour` per era and let Pull draw solid era heads with white text (the
   shape stays the template's); (c) both (b) and the folder-tab shape.
2. **The tab bar runs edge to edge in X-Men** (393 px wide, from 0). The template's sits inside the
   16 px page margin (361 px wide, from 16). Options: (a) keep it inset in every skin; (b) edge to
   edge in every skin (one layout); (c) a layout exception for Pull.
3. **Mark size and shape.** X-Men's mark is 22 px with a 5 px radius. The template's size belongs to
   the Button size setting (34 px standard, 26 px compact) and its shape to the Marks setting.
   Options: (a) leave both to the settings; (b) give "compact" X-Men's 22 px (that's under the 24 px
   target, so it would need an exception).

**Harness:** 1408 assertions, 0 failed, 31 suites. **Layout:** 267 checks (+9), 0 failed, 9 suites.

---

## Session 5 checkpoint — step 4 done (the verify.py gate), 6 Oct 2026

### Done
| Change | Where |
|---|---|
| **The pin.** Research-Repo's `toolkit/verify.py`, copied unchanged. The lock records its commit (`18141dd`, the last change to `verify.py`) and its sha256. The gate refuses to run on any other bytes | `tools/verify.py`, `tools/verify.lock` |
| **The gate.** It runs, in order: the pin; the build's own validation; `verify.check()` on the stitched dataset; then `check_shown()`, v3's equivalent of `check_built` (which reads v2's `data.js`). `check_shown` walks the order the app shows: numbers within a series rise (ALT, special numbering and inert rows skipped), and series that ran at the same time interleave. Exit 1 = do not ship | `tools/verify_gate.py` |
| **The adapter** builds `verify.py`'s rows by name: series, vol, num, title, cover, onsale, arc, flags, date_source, mandatory, core and seq. Inert marker rows carry `verify.py`'s own GAP marker and no date. `verify.check()` runs even when the build fails, so its own verdict always shows. `verify.py` keeps findings in module lists, so the gate clears them before each dataset | `tools/verify_gate.py` `adapt` |
| `build()` takes `keep={}` and fills it with the stitched rows, arcs and eras as soon as they are stitched | `tools/build.py` |
| **CI** runs the gate on the template and every fixture | `.github/workflows/harness.yml` |
| **Fixtures the gate stops,** each with its expected line: an interpolated date, backwards numbering (by publication date, fine in the order shown), a duplicate title, and a blocked series (two series that ran together, placed in two eras) | `test/fixtures/gate/` |
| New suite: the lock and the pin; a drift check against the local Research-Repo copy (same bytes, and its last change to `verify.py` is the pinned commit); an edited copy fails; all five datasets pass; the adapter (61 rows, fields by name, cover and on-sale dates for every row, inert rows, arcs and eras, field order never matters); the four stops; and one dataset's findings never carry into the next | `test/suites/23-verify-gate` |

### Found
- `verify.check()` sorts rows by date before its "blocked" test, so it can only catch blocking in odd
  cases. The blocked-series fixture passes it, and only the order shown (`check_shown`) catches it,
  as the original `check_built` did for v2. A test records this.
- The first adapter test compared one row with no on-sale date, so reading `onsale` as `cover` went
  unnoticed. It now compares every row of a copy where 16 rows have an on-sale date.

All 7 mutations are caught (one only after that fix): inert rows without GAP, the module lists not
cleared, `check_shown` never flagging, the wrong date field, the pin unchecked, `verify.check()`
skipped when the build fails, and the series read from the title.

**Harness:** 1430 assertions (+22), 0 failed, 32 suites. **Layout:** 267 checks, 0 failed, 9 suites.

---

## Session 5 checkpoint — step 5 done (the workbook, optional per tracker), 6 Oct 2026

### Done
| Change | Where |
|---|---|
| **`build_workbook.py`**: a stdlib-only `.xlsx` writer. Five sheets: Reading Order (26 named columns, in the order the app shows), Arcs, Eras, Creators and Events. Each has one named header row, bold, frozen and filterable (an `autoFilter` plus Excel's `_FilterDatabase` name). Bytes are deterministic: every part stored, not deflated (so no zlib version can change them), fixed timestamps, fixed order, inline strings. `--shuffle-columns SEED` writes the same data in another column order, to test readers | `tools/build_workbook.py` |
| **Every build writes `workbook.xlsx`** next to `data.js`, and `--check` covers it. The template's is committed (`workbook.xlsx`, 24 KB), so John can download it | `tools/build.py` |
| **John's addition: the workbook is optional per tracker.** `"deliverables": {"workbook": false}` (Absolute and Dark Nights are web-app-only). The build writes none and says so. `--check` fails if one is left over (e.g. the template's, copied in with the shell), and the next build removes it. `deliverables` is validated (on/off switches only) and in the schema | `tools/build.py`, `schema/dataset.schema.json` |
| A small harness reader: unzip with node's zlib, then read each sheet **by header name** | `test/lib/xlsx.js` |
| New suite: written on by default; byte-identical rebuilds; stored parts and a fixed timestamp; well-formed XML; header shape; every Reading Order field read by name and matched against the dataset (61 rows); Arcs, Eras, Creators and Events; the shuffled-column copy reads back the same; `& < > "` and on-sale dates survive; `--check` catches a hand edit. **A tracker with workbooks turned off builds without one**, passes `--check` without one, fails `--check` with a leftover, and the next build removes it. Bad `deliverables` values fail. A session-only openpyxl check opens it | `test/suites/24-workbook` |

Checked once by hand: LibreOffice (headless) opens the basic fixture's workbook and exports all five
sheets, with 61 Reading Order rows.

All 13 mutations are caught: deflated parts, no bold, no freeze, a filter one row short, a reader that
assumes a column order, the switch ignored, `--check` ignoring the workbook, a leftover not removed,
on-sale written as cover, unescaped text, credits from the wrong list, and `deliverables` not
validated. My first "positional reader" mutation was a no-op (the column letters come out in order
either way); the real one is caught.

**Harness:** 1459 assertions (+29), 0 failed, 33 suites. **Layout:** 267 checks, 0 failed, 9 suites.

---

## Session 5 checkpoint — step 6 done (docs and the Skill), 6 Oct 2026

### Done
| Change | Where |
|---|---|
| **README**: what the template is, and how to start a tracker in 8 steps (fresh repo, `npm ci`, `dataset.json`, icons, build, the gate, both suites with counts, deploy and verify by hash), plus a map of what's where | `README.md` |
| **BUILD-NOTES**: the master and what's generated; identity, order and dates; versions (including: after merging two branches, rebuild on `main`); skins, the Look's own tokens, skin choice, the signature slot (what it may hold, how it's delivered and measured), Pull and how to re-capture X-Men; the workbook and turning it off; the gate and how to re-pin `verify.py`; testing | `BUILD-NOTES.md` |
| **MIGRATING**: a fresh repo, always; copy the template; `storage.legacy` (prefix, format, `qrPrefix`, the skin map; old keys read-only); ids, `retiredIds`, `versionStart`; `deliverables` and the signature skin; dates and the gate; the proof in real Chromium; deploy, verify by hash, the cut-over swap only with John's approval | `MIGRATING.md` |
| **The Skill**, with the frontmatter a session loads it by: before anything, the loop, where to look, the rules that cost time before, done means… | `.claude/skills/comic-tracker-build/SKILL.md` |
| `CLAUDE.md`'s repo map lists the new tools, docs and fixtures; the build-tag trap now says "check the version" | `CLAUDE.md` |
| New suite: every path, command and flag, npm script and dataset key the four docs name must exist (paths 107, commands 25, keys 10), with a self-test that catches each kind of mistake | `test/suites/25-docs` |

### Found by the docs check
- On its first run, the check found 7 places where my own docs named things that don't exist:
  - the template root has no `data/eras/` folder (only the basic fixture does);
  - `events/` holds no `.json` files yet;
  - bare names like `verify.py`, `broken/` and `.woff2` don't resolve from the repo root.

  All are reworded.
- **Writing the docs found a real gap.** The signature skin may use background images from `images/`,
  but the build only precached `fonts/` and `icons/`, so such an image would have been missing
  offline. `images/` is now precached, and `22-signature` proves it with a real file.

All 5 docs mutations were caught: a renamed file, a flag the tool lacks, a renamed npm script, a
dataset key the schema lacks, and the Skill losing its name.

**Harness:** 1472 assertions (+13), 0 failed, 34 suites. **Layout:** 267 checks, 0 failed, 9 suites.

---

## Transfer checkpoint — end of session 5 (versions, skins, Pull, gate, workbook, docs), 6 Oct 2026

### Done (steps 1–6 of the agreed plan; details in the step checkpoints above)
- **Counts:** the harness went from 1,299 to **1,472 assertions** (34 suites). The layout suite went
  from 231 to **267 checks** (9 suites). CI was green for steps 1–5 (runs 47–51); step 6's run
  follows the push of this checkpoint. Run 51 also showed that the committed workbook's bytes are
  the same under CI's Python 3.12.
- **New suites:** `21-version`, `22-signature`, `23-verify-gate`, `24-workbook`, `25-docs`, and
  Chromium `45-pull`.
- **Readable versions** (X-5); **the signature skin slot** (X-6), with the skin choice from the old
  tracker's pick (X-7); **Pull matches X-Men** in 71 measured properties (X-8, with 9 recorded
  differences); **the verify gate** (V-22); **the workbook**, optional per tracker (V-23);
  **docs and the Skill** (V-28).
- **John's addition (6 Oct):** `"deliverables": {"workbook": false}` turns the workbook off.
  - The build writes none, and says so.
  - `--check` fails on a leftover workbook, and the next build removes it.
  - `24-workbook` tests that a tracker with workbooks off builds without one.
  - Absolute-v3 must set it.
- **Inventory:** every S5 line is present except V-21 (the pilot).

### Pre-flight results for the pilot (checked before step 1)
- **dc.fandom.com is reachable through its MediaWiki API.**
  - `https://dc.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=…`
    returned 200 with the full wikitext.
  - Ordinary wiki pages return 403, behind Cloudflare's "Just a moment…" check, so research must
    use the API. The plan's fallback (v7's cover months for rows audited on 17 Sep) is not needed.
- **Absolute-v3 is not attached to this session.** `list_repos` shows only ASIMKARD/Absolute.
  Attaching ASIMKARD/Absolute-v3 was refused by the session's permission check, so I couldn't tell
  whether GitHub would allow it. Before session 6, John should:
  - install the Claude GitHub App on Absolute-v3;
  - start the session with Absolute-v3 and Research-Repo selected;
  - allow `add_repo` if asked.

### Why the pilot (step 7) didn't start
The plan starts it only after steps 1–6 and with room to finish 7a–7c, and expected it in session 6.
It also needs Absolute-v3 attached, and CLAUDE.md says to stop and tell John before the first edit
to it. Nothing outside this repo was edited. X-men and Research-Repo were only cloned or read.

### Session 6 starts with: the Absolute pilot (V-21), step 7a
1. **Confirm access first.** Absolute-v3 must be attached with push access. Tell John before the
   first edit to it.
2. **First files:**
   - the template, copied into Absolute-v3 with fresh history (including `.claude/skills/`);
   - `dataset.json` (key `absolute`, `versionStart` 8, `deliverables.workbook: false`);
   - `storage.legacy`: prefix `absolute:v1:`, format `v2`, `qrPrefix` `ABSO1:`, and
     `skins: {field: "layout", map: {abs: "signature", tabs: "signature", pull: "pull"}}`;
   - a conversion script from the read-only Absolute `dataset.py`: `id`s are the old 9-digit keys,
     and `issueId`s follow the rule.
   - Absolute's icons and name. The build warns until `franchise.icons` is set.
3. **Delete the template's `workbook.xlsx` from the copy,** or let the first build remove it:
   `--check` flags it while `deliverables.workbook` is false.
4. **First test:** the harness, the layout suite and `python3 tools/verify_gate.py`, green on
   Absolute's data (V-21). Then 7b research (through the DC Database API, cached in Research-Repo
   `sessions/<date>-absolute/`), 7c the gate, 7d the signature skin recreated from the old
   `[data-skin="abs"]` CSS, 7e the migration proof, 7f deploy.
5. **Half-made for 7d:** the old `abs` skin uses grid rows, counters, `::before`/`::after` content
   and padding. The slot refuses all of those, because a skin may not move things. Recreate what is
   look-only; list the rest for John (the same way as the Pull differences).

### Questions for John
1. **Pull: era boxes** (step 3 checkpoint, question 1): (a) keep pale washes; (b) an optional colour
   per era, with solid era heads in Pull; (c) (b) plus the folder-tab shape.
2. **Pull: the tab bar edge to edge?** (a) inset everywhere, as now; (b) edge to edge everywhere;
   (c) a Pull-only exception.
3. **Pull: mark size and shape** stay with the Button size and Marks settings? (a) yes; (b) give
   compact X-Men's 22 px (below the 24 px target).
4. **My call (step 2), open to veto:** the signature CSS arrives inside `data.js` instead of a linked
   `skin.css`. Measured first paint was a tie: 864 vs 868 ms.

---

## Session 5 — step 7 (the Absolute pilot) in progress, 7 Oct 2026

John asked for all seven steps this session, with a change report and his OK before any data is
written to Absolute-v3.

### Done
- **The v7 reading is confirmed.** `index.html` reads "build v7", `sw.js` caches as `absolute-v7`, and
  commit `7304f82` (17 Aug 2026) is the head of ASIMKARD/Absolute's only branch on GitHub. The live
  site can't be reached from the container. Absolute-v3 starts at v8.
- **7b research,** in Research-Repo `sessions/2026-10-06-absolute/` (add-only; commit `ecd4857` on
  `claude/tender-albattani-hxrb3y`):
  - 142 DC Database pages were fetched through its API, each cached with its revision id;
  - cover dates come from the pages' Month and Year;
  - on-sale dates are the pages' stated release dates (Day plus the template's month, cross-checked:
    136 of 138 fall on a Wednesday);
  - writer and artist credits for every row;
  - the crossover chain that places the Wonder Woman 2026 Annual;
  - collected ranges and Absolute Batman Vol. 3 ("Devil's Workshop");
  - new titles flagged, not added.
  - Only dc.fandom.com is reachable from this environment. dc.com, League of Comic Geeks, the Grand
    Comics Database and Wikipedia are blocked, so there is no second source.
- **The change report** (`change-report.md`): 134 rows (v7: 123), 11 added, 2 re-dated, 1 moved,
  26 renumbered only, 0 removed. The draft dataset passes the build (credits strict, 100 %) and the
  verify gate.

### Waiting on John
1. **His OK on the change report.** It covers Wonder Woman #11 → November 2025 and Flash #12 → May
   2026 (with page histories), the Wonder Woman Annual before #16, the July and September blurbs,
   whether on-sale dates come from the DC Database alone, and the issueId shapes.
2. **Access to Absolute-v3.** Attaching it fails ("you don't have access to asimkard/absolute-v3"),
   and a public search finds only ASIMKARD/Absolute. Either:
   - the repo doesn't exist yet: John creates it;
   - or it is private without the Claude GitHub App: John grants the app access to it, at
     https://claude.ai/connect-github.

   Then retry attaching it here, or start a new session with Absolute-v3 selected.

### Where step 7a begins (after both)
1. Copy the template into Absolute-v3 with fresh history, keeping `.claude/skills/` and dropping
   `workbook.xlsx`.
2. Write `dataset.json` from `sessions/2026-10-06-absolute/absolute-v3.dataset.draft.json`, with John's
   answers applied.
3. Add `storage.legacy.skins` (`abs` / `tabs` → signature, `pull` → Pull) once the signature skin
   exists (7d). Add Absolute's icons and name.
4. First test: `python3 tools/verify_gate.py`, then `node test/run.js` and `npm run test:layout`, on
   Absolute's data.

### Found while closing this out: one bulk mark was quadratic
The close-out's harness run failed once: `9c-bulk-touch` marked 5,000 rows read in 1,544 ms, against a
1.5 s budget. Run alone it took 1,134–1,338 ms, which still passed, but with too little margin.
- **The profile** showed most of the time in jsdom compiling selectors. `applyMark` queried
  `.row[data-i="N"]` once per row, so 5,000 rows meant 5,000 full-document queries, each with a new
  selector, even though no rows were rendered.
- **The fix:** a bulk action now gathers the rendered rows once (`renderedRows()`), and Undo does
  the same when it's tapped. The time is now 170–208 ms. A single mark still uses its one query.
- **New checks in `9c-bulk-touch`:** every rendered row of a bulk-marked arc shows "read" and its
  glyph, and Undo puts each one back as it was. They pass on the old code (same behaviour, just
  slower) and catch a map that misses rows.

**Harness:** 1475 assertions (+3), 0 failed, 34 suites. **Layout:** 267 checks, 0 failed, 9 suites.

## Session 5 — step 7 done (the Absolute pilot): v8 live, 8 Oct 2026

**Change of plan (John, 8 Oct).** Absolute is upgraded in place on ASIMKARD/Absolute's own `main`, a
one-off exception recorded in `CLAUDE.md`; Absolute-v3 is no longer needed. The safeguards:
- `v7-final` tags v7 (`7304f82`). John created it, since this session can't push tags; it is
  confirmed on `7304f82`.
- Nothing reaches `main` until everything passes on Absolute's own data and the in-place proof
  passes.
- v8 reaches `main` through one pull request that John merges (this session can't push `main`).
- The first deploy replaces every file, and every file is verified live by hash.

John's answers (8 Oct): the change report "OK as drafted"; all four shared skins plus the
signature; the live domain allowed for checks by hash.

### Done (template)
- **The service worker leaves other trackers' caches alone.** Every tracker on one Pages site
  shares one cache storage, and v2's worker deleted everyone's. Now it deletes only `<key>-v<N>`
  and `<key>-<12 hex>` (80-guards, 70-pwa).
- **GitHub Pages' 10-minute caching**, found by the upgrade proof (`CLAUDE.md` has the trap):
  - **The precache** now goes past the HTTP cache (`cache: 'reload'`). Before, v8's worker stored
    v7's files under its own name.
  - **The shell** is always checked with the server (`cache: 'no-cache'`; a 304 when unchanged).
  - **`app.js` checks** the data's shape and the stylesheet's beacon before reading anything. On a
    mismatch it loads both again at `?r=<time>` and starts over, once; it never loops. Before,
    Chromium's memory cache handed v8's `app.js` v7's `data.js` on a reload, and it crashed.
  - **Tests:** 80-guards (vm), 9i-pwa (jsdom), and 70-pwa against a server that sends Pages'
    headers (`serve(dir, { pages: true })`). Every one was proved by putting its bug back.
  - **F-57:** an older stylesheet is now reloaded and the app starts over (9g-look). A stylesheet
    with no beacon at all still gets the toast.
- **The suites run on any tracker's data.** `ROOT_DATASET` and `IS_TEMPLATE` are in
  `test/lib/helpers.js`.
  - 21-version uses the root's own `versionStart`.
  - 25-docs allows `FEATURE-INVENTORY.md`, and `workbook.xlsx` when the workbook is off.
  - 93-storage boots the minimal fixture.
  - 9i-pwa checks a tracker's icons are its own.
  - 10-sweep sweeps the root in every skin it offers, and with large text and buttons.
  - **The new `test/layout/45-root`** measures the repo's own dataset in every skin it offers:
    contrast on every paper, its era banners, and every control's reachability. It was proved with
    v7's grey, unstyled banner text and undersized buttons.
- **`test/layout/lib.js` `poll()`.** `page.waitForFunction` returns at once on an async check, so
  two older 70-pwa waits had never waited.
- **`MIGRATING.md`** now covers the in-place path, the Pages caching and `45-root`.

### Done (Absolute, branch `claude/tender-albattani-hxrb3y`)
- **The template, copied in.** v7's own files are gone:
  - removed: `dataset.py`, `gen.py`, `test.js`, `deploy.sh`, `README.md`, `icons/favicon.png`;
  - replaced: v7's `index.html`, `styles.css`, `data.js`, `sw.js` and `manifest.json`;
  - `qrcode.js` and `fonts/` were byte-identical already.
- **Its own files:** `dataset.json` (the approved draft), `signature.css`, `README.md`,
  `CLAUDE.md`, `PROGRESS.md`, `.nojekyll`, and its own icons.
- **The signature skin "Absolute"** is v7's "absolute" look, rebuilt as tokens and look-only rules:
  - a black page, with a red rule under the header;
  - mono uppercase labels and tabs, with a red underline;
  - red era bars with black type, and Anton row titles;
  - square controls, solid red when pressed.

  Contrast is at least 4.58:1 everywhere (v7's own red on black). v7's dim grey (3.3:1) was
  lightened to pass.
- **What it couldn't carry** (each one would move something), listed for John: the big era
  numerals, the row-number gutter, the bracketed `[X]` marks, the `//` arc prefix and full-width
  era bars.
- **v8 on Absolute's data:** gate passed; harness 1483, 0 failed; layout 349, 0 failed (10 suites).
- **The in-place proof** (Research-Repo `sessions/2026-10-06-absolute/upgrade-proof/`): 42 of 42.
  - **v7, used in Chromium:** 5 marks, a bookmark, a review and the "classic" skin. The proof
    server sends Pages' own headers.
  - **One reload opens v8,** with all of them intact; the skin becomes Pull.
  - **The handover:** v8's worker is in control 2.8 s later. `absolute-v7` is deleted, the other
    trackers' caches are kept, and v8's cache holds v8's files byte for byte.
  - **Offline,** it opens as v8 with everything there. v7's keys are byte for byte unchanged.
  - **An old `ABSO1:` code** imports on a second device.
  - **v7's "absolute" skin** and a never-picked skin both open in Absolute.
  - **Reopened within 10 minutes of using v7,** the first open can still show v7, from the
    browser's cache. The next open is v8, with everything intact.

### Live (8 Oct, 12:21 UTC)
- **John merged ASIMKARD/Absolute#1.** `main` is `36fd088`, a merge commit whose files are identical
  to the tested commit `ee076da`. Pages served it within a minute.
- **Every file was verified by sha256** against `main` at https://asimkard.github.io/Absolute/:
  - 180 of 180 match, and the bare address serves `index.html`;
  - v7's 5 removed files return 404;
  - the live `data.js` is version 8, and the cache is `absolute-b0de46364a0d`.
- **Real Chromium on the live site** reads "v8" in the header, in the Absolute skin, with no errors.
- **The record** is in Research-Repo `sessions/2026-10-06-absolute/upgrade-proof/live-verify.txt`,
  with the script `verify-live.sh`.
- **Absolute's own `PROGRESS.md`** still says "after the merge: verify". Changing it needs John's
  say-so, since any change to Absolute does now.

### Open with John (non-blocking)
- **The signature-skin items** that need moving things: era numerals, the row-number gutter, `[X]`
  marks, the `//` arc prefix, full-width era bars.
- **From earlier:** the Pull era boxes; the tab bar edge to edge; the mark size; whether signature
  CSS should ship inside `data.js`.
- **The template's own pull request:** ASIMKARD/Pull-List-template#5 (this branch).

## Session 6 plan (agreed 8 Oct 2026): per-issue reviews, signature decorations, Absolute v9

John approved edits to ASIMKARD/Absolute for v9, through a branch and one pull request, as for v8.
The safeguards are the same: everything passes on Absolute's data first; an in-place v8 → v9
proof in Chromium; every file verified live by hash after the merge.

1. **Per-issue reviews (template).** The per-arc model came from a wrong assumption: the old
   trackers kept a review per issue.
   - Reviews are keyed by row id, with a ✎ on every row, and the Reviews tab lists them in
     reading order.
   - Sync and backup move to v4; v3 (per arc) and v2 (per issue) still read.
   - A one-time upgrade for trackers whose reviews were per arc.
2. **Signature decorations (template).** Pseudo-element content, counters, glyph marks,
   prefixes and full-bleed bars are allowed. Anything that moves, hides or reorders a control is
   still refused. Reachability, overflow, contrast, tap size and the stack must pass across the
   skin.
3. **Absolute v9.** v7's five touches, compared side by side with v7's screenshots, then all
   the tests on Absolute's data.
4. **The v8 → v9 proof,** one PR, and the live check by hash.

**John's decisions (8 Oct) for the upgrade from per-arc reviews:**
- a review written in v8 goes on its arc's first issue (and so does each review of an old
  v3-format code or backup);
- a migrated review that was then edited: v7's originals are restored on every issue, and the
  edited review is kept too, on the first issue;
- a migrated review that was then deleted stays deleted.

My call within the second decision: when the first issue also has a v7 original, the edited text
goes after it, and the stars are the edited review's (the latest choice).

## Session 6 checkpoint — step 1 done (per-issue reviews), 8 Oct 2026

### Done
- **The store.** Reviews live under `<key>:v3:issue-reviews`, keyed by row id. The per-arc
  `reviews` key of earlier builds is read once and never written, so a rollback to v8 finds
  v8's reviews as v8 left them.
- **The ✎ is on every row,** in both layouts, named for its issue. Arc heads no longer carry one.
  - The editor opens under the row.
  - The Reviews tab lists reviews in reading order, each with its arc and era, and tapping one
    jumps to the issue.
  - Reviews the list has no issue for are still kept and listed.
- **The legacy (v2) import is exact, per issue,** with nothing merged. Old QR and sync codes
  (`ABSO1:` and the like) import per issue too.
- **Sync and backup are v4,** with reviews keyed by row id.
  - A v3 code or backup (reviews per arc) still reads; each arc's review goes to the arc's first
    issue.
  - A newer format is refused, and says so.
- **The one-time upgrade** (`upgradeArcReviews`) runs at the first boot without the new store. It
  recomputes the old migration's merge from the untouched old keys, step for step, and applies
  John's decisions. It is recorded in `settings.reviewsUpgraded` and reported once in a toast.
- **Table view** at 320 px: with a ✎ on every row, a row can carry four 24 px targets.
  - Table view's own spacing is 2 px tighter, and the ★ core label (not a target) shrinks.
  - Every title still keeps at least half its row (50-table); every target is still 24 px or
    more.
- **Tests:**
  - 9b-reviews: the per-issue editor and the tab;
  - 93-storage: the exact v2 import, and a re-run that never overwrites an edited review;
  - 9k-review-upgrade, new: every case of the upgrade, a whole list returned exactly, a tracker
    with no old version, and a fresh tracker;
  - 9e-sync: v4 round-trips, old v3 codes and backup files, a newer format refused.

  Each new check was proved by putting its bug back:
  - every review treated as untouched;
  - no restore;
  - deleted reviews brought back;
  - v3 reviews not moved to issues.
- **The docs:** FEATURE-INVENTORY (F-3, F-8, F-30, T-53, D-4) and MIGRATING.

**Harness:** 1517 assertions (+33), 0 failed, 35 suites. **Layout:** 349 checks, 0 failed, 10 suites.

### Step 2 begins with: signature decorations
- **First file:** `tools/build.py` (`signature_rules`, `MOVES`, `LOOK_PROPS`).
- **First test:** `test/suites/22-signature.test.js`.
- **The design:**
  - Rows get `data-n` and eras get `data-n`, zero-padded reading positions for numbering;
  - rows, era heads and arc heads become `position: relative`, as anchors (only `.stack` is
    sticky);
  - a `--row-gutter` token reserves a right gutter in rows;
  - `content` is allowed only on `::before` and `::after`. The build appends `/ ""` (screen
    readers skip it, with a fallback for older Safari) and `pointer-events: none`;
  - a new Chromium check: no decoration covers a control, and every decoration's text clears
    contrast.

## Session 6 checkpoint — step 2 done (signature decorations), 9 Oct 2026

### Done
- **The build** (`signature_rules`) still refuses everything that moves, hides or reorders a
  control: display, visibility, opacity, order, flex, grid, z-index, transform, margins, and
  width, height and offsets on ordinary elements. The new allowances:
  - **Decorations:** a rule whose every selector ends in `::before` or `::after` may have
    `content` and may be placed absolutely, with offsets, width, height, `text-align` and
    `white-space`.
  - **Content** takes quoted text, `attr(data-n)` and `counter()`s. `url()`, other attributes,
    unknown counter styles and a hand-written `/` alternative are refused.
  - **Counters** (`counter-reset`, `counter-increment`, `counter-set`) may run on any rule.
  - **To every decoration the build adds** `pointer-events: none` and an empty alternative,
    `content: X / ""`. Older browsers keep the first `content` line.
- **The template:**
  - rows and era names carry `data-n`, their reading position, zero-padded;
  - rows, era heads, band heads and arc heads are anchors (`position: relative`; only `.stack` is
    sticky);
  - the new `--row-gutter` token reserves room at a row's right end.
- **The demo skin "Signal"** decorates: row numbers in a 24 px gutter (none in table view), a
  `›` arc prefix, era numerals, and `[ ] [/] [X] [-]` marks. So 10-sweep, 40-look and 60-stack
  run across decorations in the template's own CI.
- **The new `test/layout/55-decor`** runs at 320, 390 and 1024 px, with default, largest and
  table view. Every decoration must be silent to screen readers, take no taps, and clear
  contrast. One placed absolutely must be anchored, stay on screen, and cover no control or
  title. It was proved with five bugs put back:
  - no gutter (row numbers covering titles);
  - no `pointer-events: none`;
  - no screen-reader alternative;
  - rows not anchored;
  - faint row numbers (1.48:1).
- **22-signature (+22 checks):**
  - what passes;
  - 15 refusals;
  - the build's additions on every rule;
  - `data-n` on rows (inert rows too) and on era names.
- **60-validation:** the broken fixture `signature-position` now expects the more specific
  refusal.
- **Docs:** BUILD-NOTES (decorations); FEATURE-INVENTORY X-9 (per-issue reviews) and X-10
  (decorations).

**Harness:** 1539 assertions (+22), 0 failed, 35 suites. **Layout:** 351 checks (+2), 0 failed, 11 suites.

### Step 3 begins with: Absolute v9
- **First:** copy the template into ASIMKARD/Absolute's session branch, restarted from `main`.
- **Then `signature.css`:** v7's five touches:
  - the big era numbers: `.era-head .bname::before`, `attr(data-n)`, mono, 26 px;
  - the row-number gutter: `.row::after`, with `--row-gutter`;
  - the `[ ] [/] [X] [-]` marks;
  - the `//` arc prefix;
  - full-width era bars: `box-shadow` either side.
- **First tests:** `test/layout/55-decor` and `45-root` on Absolute's data, then screenshots side
  by side with v7's (Research-Repo `sessions/2026-10-06-absolute/upgrade-proof/screens/`).

## Session 6 checkpoint — step 3 done (Absolute v9 built and checked on its own data), 9 Oct 2026

### Done
- **Absolute's session branch, restarted from `main` (v8):**
  - the template's files copied in;
  - its skin given v7's five touches, as decorations;
  - its version: v9 (the build counted up from v8's `data.js`).
- **The five touches:**
  - **big era numbers:** mono 26 px, dark wine on the red bar (3.7:1, large text);
  - **the row-number gutter:** `001` to `134`, down the right edge, in a 26 px `--row-gutter`;
    none in table view;
  - **the marks:** `[ ] [/] [X] [-]`, borderless, in mono 13 px. They fit on one line at every
    tap size (26, 34 and 44 px marks);
  - **the arc prefix:** a red `//`;
  - **full-width era bars:** a `box-shadow` either side.
- **Side by side with v7** at 390 px, with the same marks: Research-Repo
  `sessions/2026-10-09-absolute-v9/screens/`. v9 keeps everything readable, where v7's read and
  skipped rows and its row numbers were near-invisible wine on black.
- **One template test refined: 45-root's "mark outline".** When a mark's outline is invisible and
  it draws a glyph, the glyph is what shows the control and its state (WCAG 1.4.11), so the glyph
  must clear 3:1. A mark with neither still fails. Proved both ways: a faint glyph (1.17:1) and no
  glyph (1.00:1).
- **On Absolute's data:** gate passed; harness 1538, 0 failed; layout 352, 0 failed (with
  55-decor and 45-root on its skin).

### Step 4 begins with: the v8 → v9 in-place proof
Research-Repo `sessions/2026-10-09-absolute-v9/upgrade-proof/proof.js`:
- **v8 is the real `main`.** It's used through its UI: marks, a bookmark and the skin, with
  reviews in every case of John's decisions, written as v8 itself made them.
- **Then v9 at the same address,** with one reload.
- **After the reload:**
  - everything is intact;
  - the reviews are restored per issue as decided;
  - v8's per-arc store is byte for byte unchanged;
  - v9's worker is in control.
- **Then:** offline, and a v8 sync code imported into v9.

## Session 6 checkpoint — step 4, template side (one reload shows a new build), 9 Oct 2026

### Found by the v8 → v9 proof
The first run passed 20 of 28. After v9 was deployed over v8, one plain reload still showed v8:
- the page itself was fresh;
- but Chromium reused v8's `app.js` and `data.js` from its memory cache (Pages' 10 minutes),
  and the worker never saw those requests;
- the data's shape hadn't changed, so the stale-shell check couldn't tell.

The next open was v9, with every review restored as decided (offline, and on a second device).
But "one reload opens v9" is what John asked for.

### Done
- **The build stamps `index.html`'s links** to `styles.css`, `data.js` and `app.js` with its hash
  (`?v=<build>`), so every build has new addresses that no cache holds:
  - the stamp never feeds the hash;
  - `--check` catches a stale stamp;
  - a build into another folder (`--out`) leaves `index.html` alone;
  - an `index.html` without one of the links fails the build.
- **The worker:** offline, it answers a stamped address from the copy it stored without one
  (`ignoreSearch`).
- **Tests:**
  - `21-version`: stamping, measured in a copy of the repo (+7);
  - `80-guards`: the worker's offline answer for a stamped `app.js` (+1);
  - `70-pwa`, in Chromium, on Pages' caching: one plain reload after a deploy opens the new
    build. The same reload without the stamps shows the old build: the check can fail (+2).
    It was 3 of 3 both ways before it went in.
- **Mutation-proved:**
  - the stamp fed into the hash: caught (rebuild not byte-identical; `--check`);
  - no `ignoreSearch`: caught by `80-guards`, and by `70-pwa`'s offline boot.
- **Docs:** the `CLAUDE.md` Pages trap (a fourth consequence) and repo map; `BUILD-NOTES`;
  `README`.

### Absolute v9: proved, and in a pull request
- **The template's files** (`3858f57`) were copied into Absolute's session branch and rebuilt
  from v8's generated files: v9, build `bd988f4e80f7`. All 81 shared files match the
  template; `index.html` differs only by its stamp.
- **On Absolute's data:** gate passed; harness 1546, 0 failed; layout 354, 0 failed; CI green.
- **The v8 → v9 in-place proof: 28 of 28, twice** (Research-Repo
  `sessions/2026-10-09-absolute-v9/upgrade-proof/`):
  - one plain reload opens v9 with everything intact;
  - the reviews come back per issue in every case John decided;
  - v8's stores and v7's keys are unchanged;
  - v9's worker takes over in 2.8 s (15 s in the first run);
  - it works offline, and on a second device.
- **The proof narrowed one trap.** Only a v2 worker's first reopen can show the old build: a v3
  worker checks the page with the server. `CLAUDE.md` says so now.
- **ASIMKARD/Absolute#2** is open into `main`, for John to merge.

## Transfer checkpoint — end of session 6: Absolute v9 is live, 9 Oct 2026

### Done (all 4 steps)
- **Template** (this branch: steps 1–4, no pull request yet):
  - per-issue reviews;
  - signature decorations;
  - the glyph-mark contrast rule;
  - one reload shows a new build.

  Harness 1547 and layout 353, both 0 failed; CI green.
- **Absolute v9 is live.** John merged ASIMKARD/Absolute#2 as `2c03d99`.
  - Pages served v9's worker about 25 s after the merge.
  - `verify-live.sh 2c03d99`: 182 files match `main` by sha256, and the bare address serves
    `index.html`. 5 dot-files are skipped, since Pages doesn't serve them.
  - v7's 5 removed files still return 404.
  - The live `data.js` is version 9, and the cache is `absolute-bd988f4e80f7`.
  - Real Chromium on the live site, with TLS verification on, reads "v9" in the header, in the
    Absolute skin, with no errors.
- **Research-Repo** `sessions/2026-10-09-absolute-v9/` (pushed on its session branch, no pull
  request yet):
  - the upgrade proof and its report;
  - the v7 vs v9 screenshots;
  - the live check.
- **Absolute's own `PROGRESS.md`** still says "after the merge: verify". Changing it needs John's
  say-so, as any change to Absolute does.

### After session 6 (John, 9 Oct)
- **Pull requests, opened at John's request:**
  - this branch into the template's `main`;
  - Research-Repo's session folder: ASIMKARD/Research-Repo#2.
- **Absolute's `PROGRESS.md` marks v9 live and verified.** This is a docs-only change John
  approved, through a pull request as before: ASIMKARD/Absolute#3.
- **Session 5's four questions are answered:** see "Session 7: decisions" below.

## Session 7: decisions (John, 9 Oct 2026) — do not reopen
These answer "Questions for John" in the transfer checkpoint at the end of session 5.
1. **Pull's era boxes** (question 1, option (c)):
   - solid colours with white text;
   - X-Men's folder-tab shape;
   - plus an optional colour per era in the data.
2. **The tab bar is edge to edge in Pull only** (question 2, option (c)). Every other skin keeps
   it inset.
3. **The read mark keeps the accessible 24 px minimum** (question 3, option (a)). It stays with
   the Button size and Marks settings, and does not take compact X-Men's 22 px.
4. **Signature-skin styles stay inside `data.js`** (question 4, my call from session 5, step 2,
   confirmed). There is no linked `skin.css`.
5. **Automatic version tags (John, 12 Oct).** A GitHub Actions workflow in the template, so every
   tracker gets it:
   - whenever a merge into `main` changes the readable version, it tags that commit `vN`
     (e.g. `v10`);
   - a docs-only merge that leaves the version unchanged creates no tag;
   - existing tags, such as `v7-final` and `v8-final`, are never moved or touched;
   - the workflow requests `contents: write` for itself;
   - tests: a version change creates exactly one tag on the merge commit; a docs-only merge
     creates none; re-running never duplicates or moves a tag;
   - documented in `BUILD-NOTES.md` and `MIGRATING.md`. Absolute picks it up at its next update.

## Session 7 checkpoint — automatic version tags (template), 11 Oct 2026

### Done
- **`tools/version_tag.py`** (stdlib), run by **`.github/workflows/version-tag.yml`** on every
  push to `main` (and by hand):
  - it reads the readable version from `data.js` at the pushed commit, and at `main` before the
    push (the push's `before`; with none, the commit's first parent);
  - when they differ, it tags the pushed commit (the merge commit) `vN`, annotated with the
    version and the build, and pushes that one tag;
  - when they are the same, it makes no tag;
  - when `vN` already exists, on GitHub or locally, it is never moved or made again: on the same
    commit it does nothing, on another it leaves it and warns;
  - it only ever creates `vN`, and never forces, deletes or moves a tag;
  - the template itself (key `starter`) makes none, since its demo's version is not a release;
  - `--dry-run` says what it would do.
- **The workflow** asks for `contents: write` for itself, checks out the full history and tags,
  and runs one at a time (`concurrency`).
- **New suite `26-version-tags`** (22 checks), on real git repos with a bare repo as the remote:
  - a version change: exactly one tag, `v9`, on the merge commit, pushed;
  - a docs-only merge: no tag, here or on the remote;
  - re-running, twice: nothing new, nothing moved; with the tag only on the remote, nothing
    made twice; another commit asking for the same version leaves it where it is;
  - no usable base (workflow_dispatch, a new branch): compared with the first parent;
  - a push of two commits at once: compared with `main` before the push;
  - `v7-final` (lightweight) and `v8-final` (annotated) unchanged, here and on the remote;
  - no readable version fails; `--dry-run`; the template makes none; the workflow file itself.
- **Mutation-proved** (each bug put back once, each caught): tagging an unchanged version; no
  check for an existing tag; ignoring the remote's tags; ignoring the push's `before`; tagging the
  template; tagging the base instead of the merge commit.
- **Docs:** `BUILD-NOTES.md` (Versions), `MIGRATING.md` (Ids, numbers and versions), the repo
  maps in `CLAUDE.md` and `README.md`, and `FEATURE-INVENTORY.md` X-11.

### Not yet proved on GitHub
The workflow runs only on `main`, so its first real run is the first merge after this branch
lands. The suite runs its logic against real git repos, but not GitHub's settings. If that run's
push is refused, `BUILD-NOTES.md` names the settings to check. This session can't read repo
settings.

### Also (John, 11 Oct)
- **`v8-final` for Absolute.** John approved making a release `v8-final` with a new tag on
  `36fd088` (v8's merge commit) through the GitHub API. This session's GitHub tools can read tags
  and releases but can't create either, so John made it.
  - **Confirmed on GitHub (12 Oct).** `v8-final` points at commit
    `36fd0884bc99cf19f8dc732a82822eb307a2c152`, with the release "v8 — before v9".
  - Absolute's rollback tags are now `v7-final` (v7) and `v8-final` (v8).
  - Master-Repo (ASIMKARD/Master-Repo#1, merged) still says "v8 rollback: commit `36fd088`". Naming
    both tags there needs another Master-Repo change, so it waits for John's say-so.

## Session 7 plan (agreed 13 Oct 2026, step 4 amended): Pull's era boxes and tab bar
The Pull changes decided 9 Oct (decisions 1 and 2 above), in the template only. No tracker deploys
this session; Absolute picks them up at its next update. X-Men is read from a local read-only clone
(`git clone https://github.com/ASIMKARD/x-men`, commit `663fe46`, the commit the reference was
captured from). Nothing is written to it.

### Decided 12 Oct (John) — do not reopen
- **A tracker's era colours are drawn exactly as given,** X-Men's shades included, in the same
  fonts and font colours. The build never refuses or changes one. The 4.5:1 rule applies to the
  colours Pull derives itself.
  - **What it means.** Three of X-Men's eleven colours put white text under WCAG AA (4.5:1):
    - Foundations `#A6791E`: 3.91:1, and 3.29:1 for its years at 85 %;
    - Bendis to IvX `#B08A1F`: 3.23:1;
    - ResurrXion `#C0622A`: 4.18:1.
  - The build reports each such era with its ratio, as a warning, never a failure. The contrast
    suites still hold every other era text to 4.5:1.
- **The other skins ignore an era's colour.** Paper, Newsprint, Night and a signature skin keep
  today's pale washes from the era's index.
- **The folder tab keeps the template's arrangement inside:**
  - the figures line (read, time left, finish by, "filtered", "+N untimed"), with the bar across
    the strip under it;
  - the years beside the name, wrapping under it when there's no room.

### Decided 13 Oct (John): the plan approved, with derived colours as vivid as each hue allows
- **A derived colour is `oklch(.48 C h)`.** C is the highest chroma inside the sRGB gamut at
  L .48 for that hue, capped at .14 so nothing turns garish, and never below .08. This replaces the
  flat `.08` in step 4.
- **Contrast at every hue:** white text at least 4.5:1, and the 85 % years at least 4.5:1. Tested
  across all hues, not a sample, and every derived colour must be inside the gamut.
- **A screenshot** of a band of derived era colours next to X-Men's, for John to judge the look.

**Measured before building (13 Oct), at every hue in 0.01° steps (36,000 hues):**
- At L .48 the gamut edge runs from chroma .082 (cyan, about 200°) to .298 (blue, about 275°). With
  the cap and the floor, 1,945 of every 3,600 tenth-degree hues land between .08 and .14, so C
  really varies.
- The tab: white text 6.10:1 or better, the 85 % years 4.88:1 or better, in gamut at every hue.
- The strip is the same colour with lightness and chroma both × 5/6 (L .40). Scaling L and C
  together scales every linear sRGB channel by (5/6)³, so the strip is in gamut whenever the tab
  is. White text on it is 8.69:1 or better, and the 85 % years 6.75:1 or better.
- CSS can't find the gamut edge itself. So the build computes each era's chroma exactly from the
  hue the stylesheet gives it (the era's index, `--era-h0` and `--era-step`, read from
  `styles.css`), and does the same for Pull's one-colour hue.

### Measured in X-Men (real Chromium, 393 px, `663fe46`)
| Part | X-Men |
|---|---|
| Era box | 369 px wide, 12 px from each edge, 14 px apart; radius 8 8 3 3; no outline; shadow `0 1px 2px` ink at 8 % plus `0 1px 1px` ink at 6 % |
| Tab | the era's colour; padding 12 44 12 16; the right edge slants from 88 % at the top to 100 % at the strip; a 14 px hatch in the corner (black at 12 %, 2 px in every 6, at 135°) |
| Text | name and years white; the years at 85 % opacity |
| Strip | the era's colour with each channel −25 (Foundations `#A6791E` → `#8D6005`); padding 6 16; mono 11 px, white; the bar 4 px, white at 25 % with a 95 % fill |
| Open body | 12 px from each edge; a 2 px line frame left, right and bottom (`#C9C4B5`); radius 0 0 8 8; paper-2 (`#DEDACF`); padding 6 |
| Tab bar | 0 to 393 px, square corners |

In OKLCH, X-Men's −25 strip is a lightness step of about −0.08 (−0.064 to −0.095 across its 11 eras).

### Steps — each ends committed, pushed and green (harness, layout suite, CI)
1. **Measure first.** The comparison grows before anything changes, so every later step removes
   differences rather than describing them.
   - `ref/pull-map.js` and `ref/capture-x-men.js` gain:
     - the era box, tab, strip and open body: margins, radii, padding, shadow, frame, backgrounds;
     - each text's effective colour (colour × opacity), so 85 % white compares equal however it's drawn;
     - the bar's track and fill;
     - the cut, read from pixels: where the slant starts and where it ends.
   - Era boxes are measured on top-level eras, as X-Men has them: the `no-periods` fixture, with
     `basic` for everything else.
   - `ref/x-men.json` is re-captured from `663fe46`, and the drift check passes.
   - `DIFFERENCES` lists each new one as "John (9 Oct): session 7 builds it", so 45-pull stays
     true both ways.
   - First file: `test/layout/ref/pull-map.js`. First test: `test/layout/45-pull`.
2. **The tab bar edge to edge, in Pull only.**
   - One layout token, `--tabs-inset`: 16 px by default, 0 in Pull, with square corners there.
   - The build refuses it in a signature skin, and 80-guards checks that only `:root` and Pull's
     block set it. Steps 4 and 5 use the same mechanism for every Pull-only layout token.
   - 60-stack measures it at 320, 390 and 1024 px:
     - Pull's bar spans the screen;
     - every other skin's stays 16 px in;
     - the stack stays pinned.
   - 40-look and 10-sweep: all four tabs still fit at 320 px.
   - This removes the two tab-bar differences.
3. **A `colour` per era in the data.**
   - Schema: `eras[].colour`, `#RRGGBB`.
   - `tools/build.py`:
     - checks the format;
     - computes the strip by X-Men's rule;
     - emits both as OKLCH numbers in `data.js` (the guard allows only token-built `oklch()` and
       `hsl()` outside `:root`), precise enough to come back to the same hex;
     - reports each colour's ratio under white. Under 4.5:1 it warns, with the nearest passing
       shade as a hint. (Built: the hint passes for the 85 % years too, so `#A6791E` → `#896100`.)
   - Fixtures:
     - X-Men's own colours on some eras, Foundations' on the first, so one is under 4.5:1;
     - the other eras derive;
     - a broken case for a malformed colour.
   - Tests: 10-schema; 20-build (the values, the hex round trip, the strip); 60-validation; the
     warning's text.
4. **Pull's solid colours.**
   - `app.js` puts an era's colour numbers on its section as tokens, beside `--ei`. No skin test
     in `app.js`.
   - `styles.css`: Pull draws the tracker's colour when there is one. Otherwise it derives one
     from the era's hue, `oklch(.48 C h)` with C as decided 13 Oct, and the strip at L .40 with
     chroma × 5/6.
     - Each switch is a 0-or-1 token, so the blend is exact, and the other skins are unchanged.
   - Every hue is tested: the build's chroma at 0.01° steps in the harness (in gamut, the highest
     within the cap and floor, both contrasts), and in Chromium a dataset whose eras' hues cover
     the circle, every drawn colour read back and checked.
   - A screenshot of a band of derived colours next to X-Men's, for John.
   - Every text in a Pull era box is white, including finish-by, "filtered" and ✓. The years are
     white at 85 %, as X-Men. The bar is white on the strip.
   - "One colour" sets the data's colours aside: every era gets Pull's one derived colour (my call).
   - 40-look:
     - every text in the box, on the tab and on the strip, at 4.5:1, for 64 derived eras, split
       and one colour;
     - the pale rule (T-39) covers every skin but Pull;
     - each data colour is drawn exactly: the pixel is the hex, the strip is X-Men's shade;
     - a colour the build flagged is the only exception, and its measured ratios must equal the
       build's;
     - the other skins look identical with and without data colours.
   - 45-root holds the same rules on a tracker's own data.
5. **The folder-tab shape, in Pull only.**
   - In every skin, the era box's figures line and bar move into one strip element. Nothing
     visible changes outside Pull (measured), and Absolute's signature selectors still match.
   - Pull-only layout tokens give the measured box: margins, radii, shadow, padding, the open
     body's frame. Their defaults are today's layout.
   - The cut and the hatch are background layers, not `clip-path`, so no text or focus ring is
     ever clipped.
   - A new Chromium check in 10-sweep, in every skin, at 320, 360, 390 and 1024 px with the
     largest text: no era text crosses the cut or sits on the transparent corner.
   - Risk: the open body's frame takes 16 px from each row at 320 px. If 50-table finds a title
     under half its row, table view's frame gets tighter (measured).
   - This removes the shape differences.
6. **Close-out.**
   - Docs:
     - BUILD-NOTES: the field and Pull's layout exception;
     - MIGRATING: X-Men's colours carry over exactly, and three warn;
     - the Skill;
     - CLAUDE.md: the data rule, and the pale-wash line names Pull's exception;
     - FEATURE-INVENTORY: T-38 and T-39 re-expressed, a new X-12.
   - X-Men and Pull side by side at 393 px, sent to John.
   - A dry run on a scratch copy of Absolute's data, with nothing written to Absolute: build, gate,
     harness and layout suite, so its next update is known to pass.

### My calls (open to veto)
- In Pull, era boxes sit 12 px from the edge and 14 px apart, as measured. The rest of the page
  keeps the template's 16 px.
- ~~Derived colours: `oklch(.48 .08 h)`.~~ Replaced by John's rule (13 Oct, above).
- "One colour" in Pull ignores the data's colours.
- Pull's banner under the tabs (off by default) stays inset under the full-width bar, and so does
  the mini progress bar (on by default).
- Eras inside bands (X-Men has none) keep the band's spacing.

### What stays as it is
- The read mark keeps 24 px (decision 3). Its three differences stay listed, now as "John (9 Oct):
  keeps the accessible 24 px minimum, with the Button size and Marks settings".
- The two accessible differences stay: the selected-tab underline and the search outline.

## Session 7 checkpoint — step 1 done (measure first), 13 Oct 2026

### Done
- **`test/layout/ref/pull-map.js` measures the whole era box** against X-Men's:
  - the box: left edge, width, the four corner radii, outline width and shadow;
  - the spacing between boxes (`gapAbove`: from one era's open body to the next box);
  - the tab's and the strip's padding;
  - the bar: track colour, height and radius;
  - the open body: left edge, width, padding, the frame's widths and colour, and its rounded foot;
  - each era text's **effective colour**: the colour's alpha times every opacity above it, so X-Men's
    years (white at opacity .85) and Pull's (white at 85 %) compare equal however they're drawn;
  - the tab bar's corners, alongside its left edge and width.
- **The folder tab's shape, read from pixels** (`shape()`): a screenshot of the first era box,
  decoded by the page's own canvas, so no image library is needed. It reads:
  - where paper begins along the tab's top, middle and bottom rows, as a fraction of the box's width
    (X-Men: .89, .94, 1);
  - the colours painted on the tab and the strip (X-Men: `#A6791E`, `#8D6005`);
  - the share of the tab's corner hatched darker (X-Men: .4).
- **Era boxes are measured on the `no-periods` fixture,** whose eras are top-level as X-Men's are;
  everything else stays on `basic`.
- **`ref/x-men.json` re-captured** from X-Men `663fe46`, and the drift check passes.
- **45-pull: 74 properties match and 44 differences are listed.** Each new one says "John (9 Oct):
  session 7 builds it" and what. The reasons now carry the date of John's decision (the check
  accepts "John (9 Oct):"). The read mark's three now say the 24 px minimum is John's decision.
- **Mutation-proved:**
  - a difference left off the list fails;
  - a shape reading that matches X-Men without the shape fails (the list is no longer true).

**Harness:** 1569 assertions, 0 failed, 36 suites. **Layout:** 354 checks (+1), 0 failed, 11 suites.

## Session 7 checkpoint — step 2 done (the tab bar edge to edge, in Pull only), 13 Oct 2026

### Done
- **`styles.css`:** `.tabs` takes its side margin from a new token, `--tabs-inset`. It is 16 px in
  `:root` (the template's layout) and 0 in Pull's block. The corners follow it, so an edge-to-edge
  bar is square.
- **`tools/build.py`:** `PULL_ONLY` names the tokens only Pull sets. A signature skin that sets
  one, as a token or in a rule, fails the build with "is Pull's layout (John, 9 Oct): every other
  skin keeps the template's". Steps 4 and 5 add their tokens to the same set.
- **Tests:**
  - 60-stack measures it in every skin at 320, 390 and 1024 px, at the top and pinned: Pull's bar
    runs 0 to the screen's edge with square corners, every other skin's stays 16 px in, and the
    page never gets wider (+1);
  - 22-signature: both refusals, for every token the build names (+3);
  - 80-guards: each Pull-only token is declared in `:root` and set in Pull's block, no other block
    sets one, and the check sees a Night block that does (+4);
  - 45-pull: the tab bar's three differences are gone (left edge, width, corners): 77 properties
    match, 41 differences listed.
- **Mutation-proved:** Pull without the token (80-guards, 60-stack); Night with it (80-guards); the
  build's refusal removed (22-signature, twice).
- **Found, not changed:** the mini progress bar under the tabs (on by default) is drawn 6 px tall
  in every skin, though `.mini-bar` asks for 3 px: `progress.bar { height: 6px }` is more specific.
  It stays 16 px in under Pull's full-width bar, as the banner does (my call, listed above).

**Harness:** 1576 assertions (+7), 0 failed, 36 suites. **Layout:** 355 checks (+1), 0 failed, 11 suites.

## Session 7 checkpoint — step 3 done (a colour per era in the data), 13 Oct 2026

### Done
- **Schema:** `eras[].colour`, optional, `#RRGGBB`.
- **`tools/build.py`, the colour maths** (stdlib: OKLab and WCAG 2 contrast):
  - a malformed colour fails the build: "era X: colour must be #RRGGBB";
  - a tracker's colour goes into `data.js` as given. Each era gets `colour: {hex, tab, strip, white,
    years}`:
    - `tab` and `strip` are OKLCH numbers (6, 6 and 4 places). 200,000 random colours all came
      back to the same 8-bit colour;
    - the strip follows the reference tracker's rule, each channel 25 darker (Foundations
      `#A6791E` → `#8D6005`);
    - `white` and `years` are the ratios of white text and of the 85 % years on it;
  - under 4.5:1 the build warns and never fails, with a hint. The text: "era dawn: white text on its
    colour #A6791E is 3.91:1 (the years at 85 %: 3.29:1), under 4.5:1 (WCAG AA). Pull draws it as
    given (John, 12 Oct). The nearest shade of its hue where both pass: #896100 (5.57:1, 4.51:1)";
  - the report counts them: `eraColours: {set, underAA}`.
- **Pull's derived chroma, per era** (John, 13 Oct):
  - each era carries `solid`: the gamut's edge at L .48 for the era's hue, rounded down to 5 places,
    capped at .14 and floored at .08;
  - the hue is the one `styles.css` gives the era: `--era-h0` + index × `--era-step`. "One colour"
    gets `solidMono`, at Pull's `--era-mono-h`. The build reads all of them, and Pull's
    `--era-solid-l` (.48), from `styles.css`;
  - `--era-solid-l` joins `PULL_ONLY`: `:root` has `var(--era-tint-l)`, Pull's block has .48;
  - `python3 tools/build.py --era-solid-sweep [STEP]` prints the build's own chroma at every hue,
    for the harness;
  - without a `styles.css` beside `tools/` (the verify gate's tests build that way), the build
    still builds. It warns, and the stylesheet's fallback (.08) applies.
- **Fixtures:** `dawn` carries the reference tracker's Foundations `#A6791E` (under 4.5:1) in
  `basic` and `no-periods`, and basic's `storm` its Claremont `#A6303C` (6.75:1). The other eras
  derive. New broken case: `era-colour-format`.
- **Tests:**
  - `test/lib/colour.js`, an independent copy of the maths for the tests;
  - 20-build: the colours as given, their OKLCH numbers back to the same hex, the strip, both
    ratios, the warning and its hint (which does pass), no warning for the colour that passes,
    the report, five malformed colours, the build without a stylesheet;
  - 20-build, **every hue from the build itself**: 36,000 hues at 0.01°. Every chroma is between
    .08 and .14, inside the gamut, and the highest under the cap (a hair more leaves the gamut).
    The worst cases: white 6.10:1 and the 85 % years 4.88:1 on the tab; 8.69:1 and 6.75:1 on the
    strip (L .40, chroma × 5/6), also inside the gamut at every hue;
  - 20-build: each era's chroma is the rule at its own hue (basic's 5 eras, 64 eras) and at Pull's
    one hue;
  - 60-validation and 10-schema: the broken case;
  - 22-signature and 80-guards cover `--era-solid-l` through `PULL_ONLY`.
- **Mutation-proved:** no cap (caught at every era and in the sweep); the hue one era out; the
  strip 20 darker instead of 25.
- **Found while testing:** the verify gate's test runs the build from `tools/` alone, which the
  first version crashed on. Caught by 23-verify-gate, fixed, and now checked in 20-build.

**Harness:** 1607 assertions (+31), 0 failed, 36 suites. **Layout:** 355 checks, 0 failed, 11 suites.

## Session 7 checkpoint — step 4 done (Pull's solid colours), 13 Oct 2026

### Done
- **`app.js` (`eraStyle`):** each era section hands the stylesheet its numbers as tokens:
  - its index (`--ei`), as before;
  - Pull's derived chroma at its hue (`--esc`) and at the one hue (`--esm`);
  - a tracker's own colour (`--eo:1` and its tab and strip OKLCH numbers).

  Only numbers are written, so an older `data.js` leaves the stylesheet's fallbacks. There is no skin
  test in `app.js`.
- **`styles.css`:**
  - **The blend:** `.era` blends each component with 0-or-1 switches, so it picks one side
    exactly:
    - a pale wash in every skin but Pull, unchanged;
    - in Pull (`--era-solid: 1`), the tracker's colour when there is one, else
      `oklch(.48 C h)`;
    - "One colour" (`--era-split: 0`) sets the tracker's colours aside.
  - **The text in Pull's boxes:** white, the years at 85 %, as the reference tracker. Finish-by,
    "filtered" and ✓ are white too, and the bar is white at 25 % with a 95 % fill. Each is a
    token that keeps the template's colour in the other skins:
    - `--era-years-ink`, `--era-stats-ink`, `--era-accent-ink`, `--era-done-ink`;
    - `--era-track`, `--era-fill`;
    - Pull points them at the new `--on-solid…` colours in `:root`.
  - `--era-solid` joins `PULL_ONLY`.
- **40-look:**
  - **Era banners:** every text in the box (✓ included, the first era seeded complete) at 4.5:1,
    as drawn: a text's alpha is now blended in before measuring, here and in 45-root;
  - **The pale rule (T-39):** covers every skin but Pull. Pull's boxes are solid instead, and all
    their text is white, the years at 85 %;
  - **Every hue, in Chromium:** 3,600 eras whose golden-angle hues leave no gap wider than 0.12°.
    Every colour drawn is the build's, inside sRGB, with white text at 6.10:1 at worst and the 85 %
    years at 4.88:1, measured. "One colour" is one colour;
  - **A tracker's colours:** each drawn exactly as given (`#A6791E`, `#A6303C`). Dawn's ratios
    measure what the build reported (3.907 and 3.293), and it is the only exception. "One colour"
    sets them aside;
  - **The other skins:** they look the same with and without the colours, split and one colour.
- **45-root:** a tracker colour under 4.5:1 is the one exception, in Pull, and must measure what
  the build reported. Proved by giving the demo's first era Foundations' colour for one run.
- **9g-look:** each era section's tokens are data.js's numbers; an older data.js gives `--ei`
  alone.
- **45-pull:** the era texts are compared by the colour you see, since the reference's years are
  white at opacity .85 and Pull's are white at 85 %. Seven differences are gone: the era name, the
  years and the stats colour, the bar's track, and the tab's fill (`#A6791E`, read from pixels).
  The reference was re-captured, and the fresh capture still matches. 82 properties match, 34
  differences are listed.
- **Mutation-proved:** Pull without `--era-solid`; "One colour" keeping the tracker's colours;
  the years at full white; `app.js` without the derived chroma.
- **For John:** `band-colours.png`, Pull's derived colours next to X-Men's eleven, on the
  template's card shape (the folder tab is step 5).

**Harness:** 1613 assertions (+6), 0 failed, 36 suites. **Layout:** 369 checks (+14), 0 failed, 11 suites.

## Session 7 checkpoint — step 5 done (the folder-tab shape, in Pull only), 13 Oct 2026

### Done
- **`app.js`:** an era box's figures line and bar sit in one strip element, `.bfoot`, in every skin
  (`refreshStats` still finds them). The skin beacon is now 4, so an older stylesheet meeting the
  new markup is loaded again (9g-look, 9i-pwa).
- **`styles.css`, the template's card by default** (each token's `:root` value is today's layout,
  so nothing moves outside Pull). Pull's block sets the reference's measurements:
  - the box: 12 px in, 14 px apart, corners 8 8 3 3, no outline, its shadow (ink at 8 % and 6 %);
  - the tab: padding 12, max(44 px, 12 %), 12, 16. Its colour, the hatched corner, and the page
    painted into the cut are three background layers, not a clip, so no text or focus ring is cut
    off. The slant runs from 88 % at the top to the strip;
  - the strip: 6 16, in the tracker colour's own shade, or else the derived colour at L .40 with
    its chroma × 5/6. The bar is 4 px with round ends;
  - an open era: a 2 px line frame left, right and bottom, a rounded foot, paper-2, 6 px inside;
  - the 19 tokens join `PULL_ONLY` (22-signature refuses each in a signature skin; 80-guards
    checks the stylesheet).
- **The build:** a tracker colour also reports white text on its strip (`stripWhite`), and warns
  when that is under 4.5:1. The reference's Bendis to IvX strip, `#977106`, is 4.49:1.
  - The 85 % years are blended at 8-bit alpha (217/255), as browsers draw them. With exactly .85,
    the build's figure for Bendis to IvX's years was 0.019 off the screen's.
  - Derived chroma keeps one step (0.00001) in hand at the gamut's edge. Chromium reports
    computed colours to 7 figures, and at the very edge that rounding put five strips outside
    sRGB, by at most 3.3e-8 in linear light (the exact values were inside). Now every tab and
    strip is inside, checked at zero tolerance.
- **Table view:** the framed body gives its sides back to the row (`:root[data-table="1"]`). At
  320 px a Pull title first had 48 % of its row (the rule is 50 %), then 50.0 % with the padding
  alone, and now 50.7 %, the same as Paper.
- **Tests:**
  - **45-pull: 111 properties match, and only 5 differences are left.** Two are the accessible
    ones (the selected-tab underline, the search outline) and three are the read mark's (24 px,
    John's decision 3). The cut (.89, .94, 1), the hatch (.4), the strip `#8D6005`, every margin,
    radius, padding and the shadow all match X-Men;
  - **10-sweep:** no era text crosses its tab's cut or leaves the tab, on every page it sweeps. A
    real build of basic with era names long enough to wrap, at 320 and 1024 px, every skin,
    default and the largest text (100 tabs);
  - **40-look:** each text is measured against what is painted behind it (an opaque background,
    or the tab's solid layer). Each strip is darker than its tab. Every hue: the strip is the same
    colour at L .40 with chroma × 5/6, inside sRGB, white on it 8.69:1 at worst. Tracker colours:
    the strip is the reference's shade exactly, and a flagged colour's strip measures the build's
    figure;
  - **45-root:** the same, proved by giving the demo's first era the reference's Foundations
    colour and, separately, its Bendis to IvX colour (strip under 4.5:1). Both pass; reverted;
  - **20-build:** the strip ratio, the warning (the hint passes all three), the 8-bit years.
- **Mutation-proved:** the tab's right padding cut short (10-sweep: text crosses the cut by
  15 px); no hatch; no cut; the strip as light as the tab (40-look).

- **Found by the full run:** 70-pwa expected the skin beacon to be 3 by name; it now reads the
  value `app.js` expects, as 80-guards does (9i-pwa likewise).

**Harness:** 1649 assertions (+36), 0 failed, 36 suites. **Layout:** 410 checks (+41: the cut check on every
page 10-sweep sweeps), 0 failed, 11 suites.

## Session 7 checkpoint — step 6 done (close-out), 13 Oct 2026

### Done
- **Docs:**
  - `BUILD-NOTES.md`: Pull's layout exception and `PULL_ONLY`; a new "Era colours" section (the
    field, the warning, the derived rule, the strip, One colour, the tests); the X-Men comparison
    as it now stands (111 match, 5 left, and `X_MEN_DIR`);
  - `MIGRATING.md`: era colours carry over exactly. Three of X-Men's will warn;
  - the Skill: the exception and the colour rule;
  - `CLAUDE.md`: the data rule, the pale-wash line names Pull, session 7's two measuring
    lessons, and `test/lib/colour.js` in the repo map;
  - `FEATURE-INVENTORY.md`: T-38, T-39 and X-8 re-expressed, and a new X-12.
- **Sent to John:** X-Men's landing next to Pull's at 393 px, and X-Men's eleven era colours next
  to Pull's derived ones in the folder tab.
- **A trial run on Absolute's data, nothing written to Absolute.** A scratch clone of Absolute's
  `main` (`27dca56`), with the template's shell, tools, schema and tests copied over (29 paths;
  Absolute's own `dataset.json`, `signature.css`, icons, README, CLAUDE.md and PROGRESS.md
  untouched):
  - the build gives v10, and the gate passes (134 rows, 0 failures, 0 warnings);
  - harness 1648, 0 failed; layout 414, 0 failed;
  - in Chromium, Absolute's signature skin is unchanged, and in Pull its two eras take the
    derived folder tabs.

  Absolute picks this up at its next update, with John's say-so.

**Harness:** 1649 assertions, 0 failed, 36 suites. **Layout:** 410 checks, 0 failed, 11 suites.

## Transfer checkpoint — end of session 7: Pull's era boxes and tab bar, 13 Oct 2026

### Done (all 6 steps, and the version tags before them)
- **Pull's tab bar runs edge to edge,** in Pull only.
- **Eras may carry their own colour,** drawn exactly in Pull, warned about under 4.5:1, ignored by
  the other skins.
- **Without one, Pull derives `oklch(.48 C h)`,** as vivid as each hue allows (.08 to .14), in
  gamut and above 4.5:1 at every hue.
- **Pull's era boxes take X-Men's folder-tab shape,** measured: 111 properties match X-Men, and 5
  differences are left, each decided.
- **Harness 1649 and layout 410,** both 0 failed; CI green on every step.
- **No tracker was deployed.**

### Open with John (non-blocking)
- **My calls, open to veto** (in the plan above):
  - era boxes 12 px in and 14 px apart, as measured;
  - "One colour" sets a tracker's colours aside;
  - the banner and the mini bar stay inset under the full-width tab bar;
  - eras inside bands keep the band's spacing;
  - in table view the framed body gives its sides back to the row.
- **Found, not changed:** the mini progress bar under the tabs is drawn 6 px tall in every skin,
  though its rule asks for 3 px (`progress.bar` is more specific). A one-line fix if John wants it.
- **Absolute's next update** can take all of this. The trial run above passes on its data.
- Master-Repo still names v8's rollback by its commit, and waits for John (from 11 Oct).

### Session 8 starts with
Whatever John asks next. No step is half-made. This branch holds session 7's work, unmerged,
for John to review.

## Changes before the PR (John, 13 Oct 2026) — do not reopen
1. **Pull's default era colours are the X-Men tracker's eleven, in order,** and replace the
   derived OKLCH rule. Era i takes colour i mod 11. Every default must pass for white text, for
   the 85 % years (blended at 217/255) and for its strip (25 darker per channel), each at 4.5:1.
   One that fails is nudged: its OKLCH lightness lowered only as much as needed, hue and chroma
   kept, inside sRGB. A tracker's own colours are still drawn exactly.
2. **The mini progress bar is 3 px,** with a test that catches it at 6 px.
3. **My four calls are accepted:**
   - era boxes 12 px in and 14 px apart, as measured;
   - "One colour" sets a tracker's colours aside;
   - the banner and the mini bar stay inset under the full-width tab bar;
   - eras inside bands keep the band's spacing.
4. **Absolute gets these template updates as v10, together with its next issue refresh.**

## Checkpoint — the changes before the PR done, 13 Oct 2026

### Done
- **The source is the recorded measurement.** `test/layout/ref/capture-x-men.js` now records every
  X-Men era box's tab and strip colour in order (`eras` in `ref/x-men.json`, re-captured from
  `663fe46`). 45-pull's drift check covers them, and 20-build checks `PULL_PALETTE` against
  them.
- **`tools/build.py`:** `PULL_PALETTE` (the eleven) and `nudge()`. Each era's `pull` is the colour
  Pull draws, its own or palette colour i mod 11, as tab and strip OKLCH numbers. `pullMono` is
  "One colour". `python3 tools/build.py --pull-palette` lists every default as drawn. Gone:
  the derived chroma, `--era-solid-l` and `--era-strip-l`, the build reading `styles.css` for
  hues, and `--era-solid-sweep`.
- **The nudges.** Five of the eleven fail, not three: Utopia's and Krakoa's 85 % years are just
  under (4.29 and 4.44).

  | Reference | Before: white · years · strip | Pull | After: white · years · strip | How |
  |---|---|---|---|---|
  | Foundations `#A6791E` | 3.91 · 3.29 · 5.51 | `#8A6100` | 5.54 · 4.50 · 7.99 | L .606 → .524, chroma .115 → .109 |
  | Utopia `#1F7A5C` | 5.25 · 4.29 · 7.50 | `#1A7659` | 5.56 · 4.52 · 7.95 | L .519 → .507 |
  | Bendis to IvX `#B08A1F` | 3.23 · 2.78 · 4.49 | `#836400` | 5.54 · 4.53 · 8.02 | L .652 → .522, chroma .124 → .107 |
  | ResurrXion `#C0622A` | 4.18 · 3.49 · 5.83 | `#A94D0D` | 5.59 · 4.50 · 7.84 | L .599 → .531 |
  | Krakoa `#C21E6D` | 5.68 · 4.44 · 7.40 | `#C11C6C` | 5.75 · 4.50 · 7.49 | L .540 → .537 |

  - Each is the least that passes: one step of 0.0005 less still fails (20-build).
  - **Foundations and Bendis to IvX couldn't keep their chroma.** They are yellows, and sRGB holds
    less chroma as a yellow darkens, so both reach the gamut's edge before they pass. Staying
    inside sRGB is kept, so from there their chroma follows the edge (Foundations from about
    L .557, Bendis to IvX from about L .607), with the hue kept. The other three keep hue and
    chroma, to the 8-bit rounding.
  - The other six are untouched: Claremont `#A6303C`, The 90s `#7B3F94`, Morrison `#2C6E8C`,
    From the Ashes `#9C4A3C`, Age of Revelation `#4A2E5C`, Shadows of Tomorrow `#1C3A5E`.
- **"One colour" in Pull** gives every era the palette's navy, `#1C3A5E`, which is also the X-Men
  tracker's accent (my call; the derived one-colour hue went with the derived rule).
- **`styles.css` and `app.js`:** each era hands the stylesheet `--ec…` (the colour it is drawn in)
  and `--em…` (One colour), tab and strip. An older `data.js` without them is now caught as a
  stale mix and loaded again (`staleShell` checks `pullMono`).
- **The mini bar:** `progress.bar.mini-bar { height: 3px }`. It is as specific as
  `progress.bar`'s 6 px, and later, so it wins. 60-stack measures 3 px in every skin, default
  and largest text. With the old rule put back once, it failed at 6 px in all ten cases.
- **Tests:**
  - 20-build: the palette against the recorded measurement; every default passing all three;
    the untouched six untouched; the five nudged ones; each nudge minimal, darker, with its hue
    kept and its chroma kept or on the gamut's edge; 52 eras cycling, with one tracker colour
    among them drawn as given; One colour the navy; tracker colours never nudged; the build
    without a stylesheet still giving Pull its palette;
  - 40-look: 52 eras in Chromium, each tab and strip exactly palette colour i mod 11. Every text
    measured as drawn: white 5.54:1, the years 4.50:1 and the strip 7.49:1 at worst;
  - 9g-look: the tokens, and the stale `data.js` caught;
  - 45-pull: the eleven recorded colours, and the fresh capture matches.
- **Mutation-proved:** no nudging; nudging two steps too far; the cycle mod 10; a tracker's
  colour nudged; the mini bar's old rule.
- **Sent to John:** the palette next to X-Men's eleven (`band-palette.png`).

**Harness:** 1645 assertions, 0 failed, 36 suites. **Layout:** 409 checks, 0 failed, 11 suites. The derived rule's
every-hue checks went with it, and the palette's and the mini bar's came in.

### Absolute
Absolute gets all of this as v10, with its next issue refresh. Its own `PROGRESS.md` is
Absolute's, so it isn't changed here. The trial run on its data (step 6) covered the folder tab
and the derived colours. Its two eras will now be Pull's first two palette colours, `#8A6100` and
`#A6303C`, and the next update re-runs everything on its data.

## Session 8 checkpoint — step 4b done (arc cards: the look), 29 Oct 2026

### Done
- **The build emits the type colours** (`typeColours` in `data.js`, one per type, in the data's order;
  `tools/build.py`, `pull_type`).
  - **Pull's stripes** are X-Men's TYPE_COLORS for the type's name, exactly (`PULL_TYPES`); any other
    name gets X-Men's fallback, `#666666`.
  - **Pull's badges** are the same colour, darkened by the palette's rule only as far as their text
    needs for 4.5:1 on their own tint, on every one of Pull's seven papers (`PULL_CARDS`). SPIN-OFF
    and EVENT are untouched.
  - **The other skins** draw washes by type index, as era washes are.
  - **`staleShell`** also requires `typeColours`, so a new `app.js` never meets an old `data.js`.
- **The tint is opaque:** a `color-mix` of the badge colour into the card, so contrast is measured on
  what is painted. 80-guards accepts a `color-mix` only when every part is a token, with self-tests
  that a literal colour or share inside one is still caught.
- **Pull's measured card:** 1.45 line height, the 10.5 px year line, the 9 px badge, the 12 px count,
  the 24 × 24 ⓘ, Mark arc's buttons, and the rule above the rows.
- **ⓘ and Mark arc** are outlined in a new `--soft-edge`: Pull's `#8A8577`; the control outline elsewhere.
- **Focus rings: none is cut, so no inset rule.** The cards keep `overflow: hidden` (for swipe). In Chromium
  each of the 189 controls in the open cards was focused from the keyboard, in Pull, Paper and Night at 320, 390
  and 1024 px. Every ring (`:focus-visible`, the browser's own) sits inside every box that clips it. The
  measure caught a ring pushed 12 px toward the card's edge (cut by 4 px), so it can see one.
- **Checks:**
  - 20-build: each stripe is X-Men's colour for its name; there are seven cards; every badge passes on
    every card, at the ratio the build reports; each darkening is the least that passes; the OKLCH
    numbers round-trip.
  - 40-look: every type badge on its tint, and the outlines, in every skin × paper. Translucent layers
    are now composited. Pull's card on every paper equals the build's `PULL_CARDS`.
  - 45-pull: the `era/arc *`, `type badge`, `info button`, `arc action*` and `issue list` entries are
    off the list; what's left of the card is tied to a kept item or to C and G.
- **Mutation-proved 8 of 8:**
  - the badges darkened against Pull's paper only;
  - a badge darkened a step too far;
  - a stripe drawn in its badge's colour;
  - the tint translucent again;
  - ⓘ and Mark arc in G's `#8F8A7C`;
  - the build's rose card drifting from the one drawn;
  - the other skins' type ink too light;
  - the card at the body's line height.
- **45-pull:** 1317 match (1240 at step 4a), 480 listed.
- **Docs:** BUILD-NOTES "The x frame's arc cards" (the look); FEATURE-INVENTORY X-17.

**Harness:** 1682 assertions, 0 failed, 37 suites. **Layout:** 425 checks, 0 failed, 12 suites.

### The case for John (step 4b): C and G on every paper — ruled
John ruled C (the type badges) and G (the ⓘ and Mark arc outlines) on Pull's own paper. Pull's card
changes with the paper swatch, and on four papers the ruled colours fall short:

| | Ruled | On grey, sky, rose, lilac | Built (every paper) | Lowest built |
|---|---|---|---|---|
| MAIN badge | `#266886` | 4.24–4.39:1 | `#206381` | 4.52:1 |
| SOLO badge | `#0A6E51` | 4.26–4.42:1 | `#00694D` | 4.54:1 |
| MINI badge | `#A04600` | 4.23–4.41:1 | `#994300` | 4.50:1 |
| ⓘ, Mark arc | `#8F8A7C` | 2.82–2.94:1 | `#8A8577` | 3.02:1 |

**Ruled (John, 29 Oct): the every-paper colours, as built.** 45-pull's reasons cite the ruling.

### Step 5 begins with
The issue rows on the x frame: `rowHtml` in `app.js` gets an x-only path (the note under the title,
the core ★ inline after it, then the quiet ☆/★ bookmark, ✎ and "look up ↗" in the right-hand
cluster; flashback and alt notes under the title). Then Pull's measured row values (`styles.css`),
then 45-pull's `arc/issue *` entries off the list. Table view and the framed body's sides
(50-table) must still hold. The rows move toward the card's clipped edges, so step 5 also adds the focus-ring measure to
`10-sweep`: no focus ring inside a card cut by a box that clips it, mutation-proved.

## Session 8 checkpoint — step 5 done (the x frame's rows), 29 Oct 2026

### Done
- **The x frame draws X-Men's rows** (`xRowHtml`). The v9 frame's `rowHtml` is untouched.
  - **In order:** the mark; the title with the core star after it and the note under it; then look up ↗, ✎ and the
    ☆ bookmark. The bookmark sits rightmost, where X-Men's sits; ✎ and look up go before it (kept: reviews and v3).
  - **Flashbacks and alts:** their note sits under the title ("↺ flashback · …"), so the x frame has no note badge or
    popover. Tap to reveal still covers plain notes only, as its capability says.
  - **A gap note** is one line in the titles' column, its glyph inline.
- **The mark** is X-Men's checkbox:
  - 2 px, 5 px round, on the card;
  - read in the ink with the paper's ✓ at 700; skipped ― on a dashed outline;
  - unread empty: the Box style's glyphs on the x frame, while the v9 frame keeps ☐ ✓ ⊘;
  - its size stays with the Button size setting (kept: mark24), so the titles' column starts at 53 px, not X-Men's 41.
- **The title:** read, struck through in the soft ink; skipped, italic. The note is 11.5 px, 1 px under it. Its line
  now takes the title's height (the strut of `.rbody`'s own font had put the note 3 px low).
- **The quiet controls:** no outline or fill, 24 × 24 px (E; 44 px with large buttons), in `--quiet`. A bookmark that
  is on, and the core star, are in `--gold`. Pull draws A and B to pass on every paper (the case below).
- **Found by the new focus-ring check:** an event's "Complete view adds N issues" sat at the card's edge, which cut
  2 px off its ring. It is now inset as Mark arc is. (The pull-ref fixture has no events, so step 4b's probe missed it.)
- **45-pull:** the unread mark is now measured as well: a map row, with X-Men re-captured after a drift check matched
  exactly (still `663fe46`). That found Pull's unread box filled with the paper (X-Men's is the card). 1428 match
  (1317 at step 4b), 384 listed.
- **Checks:**
  - 10-sweep: no focus ring inside a card cut, every set at every width;
  - 40-look: the read title, the core star, the quiet and the lit bookmark, ✎, look up, the gap note and a
    flashback's note, in every skin × paper;
  - 90-render, 91-marks, 9g-look, 9h: the parts in both frames.
- **Mutation-proved 14 of 14:**
  - the x row on the v9 frame;
  - the read title's strike leaking into v9;
  - the core star unnamed;
  - a flashback's note back behind a badge;
  - a gap note in its v9 box;
  - the bookmark before ✎;
  - the note 3 px low;
  - the star button at 22 px;
  - A as ruled;
  - B as ruled;
  - the event note at the card's edge;
  - the x frame's box with v9's glyphs, and the reverse;
  - the unread box on the paper.
- **Docs:** BUILD-NOTES "The x frame's rows"; FEATURE-INVENTORY X-18, plus F-7, F-8, S-5, T-8 and T-9.

**Harness:** 1688 assertions, 0 failed, 37 suites. **Layout:** 464 checks, 0 failed, 12 suites.

### The case for John (step 5): A and B on every paper — ruled
A (the quiet ☆) and B (the gold: the core star, a bookmark that is on) were ruled on Pull's own paper. As with C and
G (29 Oct), on four papers they fall short:

| | Ruled | On grey, sky, rose, lilac | Built (every paper) | Lowest built |
|---|---|---|---|---|
| A, the quiet ☆ | `#726D60` | 4.22–4.40:1 | `#6D685B` | 4.55:1 |
| B, the gold | `#896900` | 4.21–4.39:1 | `#836400` | 4.54:1 |

Each built colour is X-Men's (`#C9C4B5`, `#B08A1F`) darkened by the palette's rule only as far as the worst paper
needs. B's review stars follow in step 6a. **Ruled (John, 29 Oct): the every-paper colours, as built.** 45-pull's reasons cite
the ruling.

### Step 6a begins with
Reading and Reviews on the x frame. Start with `renderReading` in `app.js`: X-Men's centred card (an era chip, the
Anton title, "arc · type", the note and the blurb; Skip and Mark Read; the nav row), with the read state moved into
the counter and the key hint kept (kept: v3). Then `renderReviews`: X-Men's review cards, per issue in reading order
(kept: reviews), with the review stars in B's gold. Then 45-pull's `reading/*` and `reviews/*` entries come off the
list, and the `.rstate`, `#reviews .pane-h` and `#reviews .rev-top` ONLY entries go.

## Session 8 checkpoint — step 6a done (the x frame's Reading and Reviews), 29 Oct 2026

### Done
- **Reading is X-Men's view** (`xReadingHtml`; the v9 frame's card untouched).
  - The counter carries the state once there is one ("1 of 45 · READ", "· BEATEN", "· SKIPPED"). The separate state
    line goes.
  - The issue is centred on the page, with no card:
    - the era chip in the era's own colour;
    - the title in the display face;
    - "arc · TYPE · ★ CORE", the type as written;
    - the note in italics, and the blurb under a dashed rule.
  - Skip and Mark Read are X-Men's two large buttons, in the ink in Pull; then the nav row. The key hint stays
    (kept: v3).
- **Reviews are X-Men's cards**, per issue in reading order (kept: reviews): the era tag, the issue, the stars in the
  gold, the text, and **Edit**, which goes to the issue with its review open. The heading stays for screen readers
  only.
- **An era's text shade** (superseded the same day: John ruled the tag draws the colour as given). The build gave every colour Pull draws an era in a text shade, darkened only as far as
  4.5:1 on Pull's card on every paper needs (`pull_colour`). Anything drawn in an era's colour outside the era box
  carries `.eratok` and the era's tokens. `staleShell` now also requires the shade.
- **45-pull:** both sides now show the same issue in Reading. X-Men opens at the first issue; the template resumes
  at the first not done (kept: v3), so its driver steps back once. 1645 match (1428 at step 5), 167 listed. Reading
  matches X-Men entirely. Reviews differ in three colours, each already ruled:
  - the era tag: Pull's palette, John 13 Oct;
  - the stars: B;
  - Edit's outline: G.
- **Checks:**
  - 9a-reading: the counter and the type, both frames;
  - 9b-reviews: the card's parts, Edit, both frames;
  - 20-build: every text shade is the least that passes, as OKLCH;
  - 40-look: the Reading chip, counter, title, arc line, Skip, Mark Read and nav; the review era tag, stars, text
    and Edit; Edit's and Skip's outlines; in every skin × paper. A tracker's own colour under 4.5:1 passes on the
    chip only at exactly the ratio the build reported, as on the tab.
  - 40-look also checks **one gold**: the core star, a bookmark that is on and the review stars are one colour.
    45-pull lists the stars' colour as a difference without pinning it, so nothing had caught the stars in the
    accent.
- **Mutation-proved 12 of 12:**
  - the x Reading view on the v9 frame;
  - the state left out of the counter;
  - the type lower-cased;
  - no text shade;
  - a shade darkened past the least;
  - the era tag in the tab's colour;
  - Edit that only jumps;
  - the heading shown;
  - the chip in the accent wash;
  - the buttons at 6 px;
  - the stars in the accent;
  - Reading back on a card.

  A shade aiming for 4.51:1 instead of 4.50:1 changed nothing on these colours (an equivalent mutant), so the
  proof aims for 4.55:1.
- **Docs:** BUILD-NOTES "The x frame's Reading and Reviews"; FEATURE-INVENTORY X-19, F-2 and F-3.

**Harness:** 1698 assertions, 0 failed, 37 suites. **Layout:** 465 checks, 0 failed, 12 suites.

### The case for John (step 6a): an era's own light colour as text — ruled: as given
X-Men's review era tag is the era's colour as 10 px text on the card. Pull's palette colours pass as they are. A
tracker's own light colour does not: the basic fixture's `#A6791E` measures 3.20–3.48:1 across the papers. Built,
following the rule of 29 Oct (C, G, A and B): its text shade, `#8A6100`, 4.54:1 at the lowest. The tab keeps the
colour as given (John, 12 Oct). **Ruled (John, 29 Oct): the colour as given.** The text shade is gone (see the decisions,
29 Oct, "step 6a's case").

### Step 6b begins with
Settings on the x frame (45-pull's `settings/*.*@*`, the last step entry). Keep the collapsible sections (kept:
filters, settings), restyled as X-Men's: mono section headings, X-Men's rows and labels, and switches for on/off.
Off stays X-Men's `#C9C4B5` exactly (F). Start with `renderSettings` in `app.js`, its `srow` and `pref` helpers, then
the x-frame rules. Then the scrolled view at every width, and any `step 6` entry left.

## Session 8 checkpoint — the eras the same size (John, 29 Oct), 29 Oct 2026

### Done
- **Measured first.** At 320, 390 and 1024 px X-Men's era box was 90.8 px and Pull's 86.9, a step of 104.8 px against
  100.9. The names and years were the same face and size; all of it was line height. X-Men sets every line at 1.45,
  Pull at `normal` (about 1.3 for Plex Sans). So any text over two or more lines (intros, blurbs, notes) read about 11 %
  shorter, which is the 10–15 % John saw.
- **Pull now sets every line at 1.45** (`--body-lh`; `normal` in the other skins, the v9 frame untouched). The era box,
  its tab and its strip are X-Men's to the tenth of a pixel at every width (90.8, 62.8, 27.9; each era 104.8 px below
  the last). A closed arc card is 55.8 px against 55.6.
- **Found by measuring:**
  - X-Men's buttons and fields keep the browser's line height; they don't inherit the page's. So the x frame's
    controls do the same, at a bare element's weight, so class rules still win. Without it the tabs, search and
    Next unread grew 2–5 px.
  - The template's era and band heads, a card's name and a review's title are buttons, where X-Men's are plain
    blocks. They keep the page's 1.45.
  - The search box's own `font: inherit` needed `normal` as well.
- **45-pull** now measures line height on every text (`TEXT`), the page's line height, and the era box's, tab's and
  strip's heights. X-Men was re-captured after a drift check matched exactly (still `663fe46`). 1786 match (1648
  before), 167 listed.
- **Mutation-proved 4 of 4:** Pull back at `normal`; the controls at 1.45; the era head at `normal`; the search box at
  1.45.
- **Docs:** BUILD-NOTES "Line height"; FEATURE-INVENTORY X-20.

**Harness:** 1700 assertions, 0 failed, 37 suites. **Layout:** 466 checks, 0 failed, 12 suites.

### Next
Step 6b, as "Step 6b begins with" under step 6a's checkpoint (Settings on the x frame).

## Session 8 checkpoint — step 6b done (the x frame's Settings), 29 Oct 2026

### Done
- **Settings are drawn in X-Men's look, the sections still collapsible** (John, 24 Oct). Each section is a band with a
  rule under it, its head in the mono face; the icon, summary and chevron are kept. Rows are 9 px apart, the label
  and the control at either end.
- **Every on/off setting is a switch on its own row** (`prefs`; the v9 frame keeps its chips). A group of one carries
  the setting's words under its name ("Order" / "Newest era first"); a larger group gets a sub-heading. A switch that
  is off is the line colour exactly (F). The switch keeps `data-act="pref"`, `data-k` and `aria-pressed`, so
  `togglePref` and every test selector are unchanged.
- **The segmented control is X-Men's joined pill.** Its segments wrap their own words, so "Issues per week" fits at
  320 px with the largest text (looked at, and 10-sweep: nothing cut).
- **The small buttons** are X-Men's, outlined in the control outline. Backup's two buttons, which sit outside a row,
  are now 8 px apart (they touched). **The swatches** are 24 px (E).
- **45-pull:**
  - a new map row, `setting desc` (X-Men's `.setting-desc`), with X-Men re-captured after an exact drift check;
  - 1900 match (1786 before), 80 listed;
  - the two Settings differences left are both ruled: the buttons' outline (as the pinned chips) and the swatch size
    (E). **No `step` entry remains in the list.**
- **Checks:**
  - 98-tabs-settings: the x frame's switches, the one-setting row and the group, and the v9 frame's chips;
  - 40-look: the Settings heading, sub-heading, a setting's words, an unpressed segment, a button, the segmented and
    button outlines, and a switch that is on;
  - 20-motion: now scans `::before` and `::after`, and sees the knob.
- **Mutation-proved 9 of 9:**
  - chips back on the x frame;
  - switches on the v9 frame;
  - a one-setting row without its words;
  - the pill unjoined;
  - the buttons in `#C9C4B5`;
  - the swatches at 22 px;
  - the heading in the body face;
  - the knob moving under reduced motion;
  - an off switch not in the line colour.
- **Docs:** BUILD-NOTES "The x frame's Settings"; FEATURE-INVENTORY X-21 and F-4.

**Harness:** 1704 assertions, 0 failed, 37 suites. **Layout:** 467 checks, 0 failed, 12 suites.

### Step 7 begins with
"One colour" with the tracker's accent (B, John 19 and 24 Oct). Start with `schema/dataset.schema.json`: an optional
`franchise.accent` (`#RRGGBB`). Then `tools/build.py`: `pull_mono` takes `pull_colour` of the accent nudged by the
palette's rule (white text, the 85 % years and the strip at 4.5:1, hue kept), or the navy `#1C3A5E` without one. Then
20-build: no accent, a dark accent drawn as given, and a light accent nudged minimally. Then 40-look: all three in
Chromium with `data-eras="mono"`.

## Session 8 checkpoint — step 7 done ("One colour" in the tracker's accent), 29 Oct 2026

### Done
- **`franchise.accent`** (optional, `#RRGGBB`; schema and build) is the colour Pull's "One colour" draws every era in.
  It is darkened by the palette's rule only as far as white text, the 85 % years and the strip need for 4.5:1, its
  hue kept. Without one, "One colour" is the navy `#1C3A5E`, as before. A tracker's own era colours are untouched.
  A malformed accent fails the build.
- **The build reports what it drew** (`oneColour`: source, colour, nudge). It warns if that colour reads under
  4.5:1 as the review era tag; it doesn't for any accent tried.
- **What Absolute would get:** its crimson, v7's `#E8123C`, drawn `#C90030` (white 5.96:1, years 4.53:1, strip
  7.35:1; 127 steps). Absolute keeps the navy until John sets its accent. Its `theme`, `#0D0616`, is the browser
  chrome's colour, not an accent.
  - *Corrected 29 Oct:* this line first gave `#E8113F` → `#C90033`. That was a near-miss, never Absolute's colour.
    v7's stylesheet uses `#E8123C` 95 times; the v9 skin draws it as `hsl(348, 86%, 49%)` = `#E8113C`. Both are
    drawn `#C90030`. The tests' crimson case now uses `#E8123C`.
- **The schema's era colour text** no longer says Pull derives a colour from the era's hue. It names the default
  palette and the review era tag.
- **Checks:**
  - 20-build: no accent; a dark accent drawn as given; Absolute's crimson and a yellow at the gamut's edge, each the
    least darkening that passes, the hue within the 8-bit rounding; malformed ones fail; the eras' own colours
    untouched.
  - 40-look: the three in Chromium with "One colour" on. Every era is that colour exactly, its strip the shade, and
    every text on it 4.5:1 or more.
- **Mutation-proved 6 of 6:**
  - the accent ignored;
  - drawn unnudged (twice, in the build and in Chromium);
  - darkened past the least;
  - a malformed accent accepted;
  - the accent laid over the eras' own colours.
- **Docs:** BUILD-NOTES "Era colours"; MIGRATING (set the accent); README; FEATURE-INVENTORY X-22.
- 45-pull is unchanged, because pull-ref has no accent: 1900 match, 80 listed.

**Harness:** 1716 assertions, 0 failed, 37 suites. **Layout:** 468 checks, 0 failed, 12 suites.

### Step 8 begins with
The proof that Absolute's own skin is v9's (G), writing nothing to Absolute:
1. A scratch copy of Absolute's `main` with this template copied in, its signature block gaining `"frame": "v9"`.
2. On that copy: the gate, the harness and the layout suite, 47-frame-v9 against a `frame-ref.json` captured from v9
   (`27dca56`), 55-decor and 45-root.
3. Side-by-side screenshots and a pixel diff against v9 served as Pages serves it, at 320, 390 and 1024 px in the
   five views. **None at all** is required.

## Session 8 checkpoint — step 8 done (Absolute's own skin is v9's, G), 29 Oct 2026

### Done
**Nothing was written to Absolute.** The work used two scratch copies:
- **v9 as it is:** `git archive 27dca56` (`v9-final`).
- **The same, with this template copied in** as MIGRATING §2 copies it, and Absolute's own files kept (`dataset.json`,
  `signature.css`, `icons/`, `README.md`, `CLAUDE.md`, `PROGRESS.md`, `.nojekyll`).
  - Its signature block gained `"frame": "v9"`, the only change to its dataset.
  - One build: v10 (`9a43dd507f47`), 134 rows, 2 eras; `--check` fresh.
  - Its `app.js` and `styles.css` are this branch's byte for byte; `index.html` differs only by the build's stamps.

**The results** (John, 28 Oct: none at all may differ):
- **Inventory (47-frame-v9's measure):** v9's reference was captured from `27dca56` itself. Against it, the new copy
  has **0 differences**: 982 elements in 15 views (landing, era open, an arc's rows, scrolled, Reading × 320, 390 and
  1024 px), on the v9 frame in the signature skin.
- **Pixels:** both copies were served with Pages' headers.
  - Every differing pixel is inside the version label: "v9" → "v10", the one intended change.
  - **0 differ outside it, in all 15 views.**

  | View | 320 px | 390 px | 1024 px |
  |---|---|---|---|
  | landing | 96 | 96 | 100 |
  | era open | 96 | 96 | 100 |
  | an arc's rows | 0 | 0 | 0 |
  | scrolled | 0 | 0 | 0 |
  | Reading | 96 | 96 | 100 |

  The label is off screen in the rows and scrolled views, so nothing differs there.
- **The five touches,** found by name in both inventories and identical in every view they appear in:
  - era numbers: 12;
  - the row-number gutter: 30;
  - the `[ ] [/] [X] [-]` marks: 30, all four states;
  - the `//` arc prefix: 13;
  - the full-width era bars: 12.

**On the copy, with Absolute's data:**
- **Gate:** passed (134 rows, 0 failures, 0 warnings).
- **Harness:** 1719 assertions, 0 failed.
- **Layout:** 477 checks, 0 failed, including:
  - 47-frame-v9's root run against v9's reference (982 elements in 15 views);
  - 55-decor: 2244 decorations measured;
  - 45-root: contrast in five skins × 7 papers (worst text 4.55:1) and every control reachable (11,748 checked).

**One template test was wrong; found here and fixed.**
- **The problem:** 97-durations' root check expected the x frame's header word, "remaining". Absolute opens on the
  v9 frame, which keeps v9's "left" (G). Every figure matched; only the word differed. Without the fix, Absolute's
  CI would have failed at v10.
- **The fix:** the oracle now takes the word from the frame the page opens on, and checks that the page opens on one.
- **Mutation-proved 2 of 2:**
  - the v9 frame given "remaining": 12 failures, on Absolute's copy;
  - the x frame given "left": 56 failures, on the template.

**Absolute in Pull against X-Men** (390 px: landing, an era, an arc, Reading). This is a look, not a map, because
the data differs:
- The era box's shape is X-Men's: the cut at .89 and .94, the hatch .4.
- The box is 72.8 px against X-Men's 90.8, because Absolute's eras give no years. Each era sits 86.8 px below the
  last (X-Men's: 104.8).
- The eras take Pull's default palette: Foundations `#8A6100`, After Absolute Evil `#A6303C`.
- With "· v10" the offline line takes a second line, as ruled on 24 Oct.
- Nothing else is new.

The screenshots are sent to John: five v9 | new | difference images, and four Absolute in Pull | X-Men pairs.

**Harness (template):** 1720 assertions, 0 failed, 37 suites (+4: each dataset opens on a frame). **Layout
(template):** 468 checks, 0 failed, 12 suites.

### For E (Absolute v10), from this step
- **Absolute's `frame-ref.json`** comes from v9 itself:
  ```
  git archive 27dca56 | tar -x -C DIR
  node test/layout/ref/capture-frame.js --dir DIR --out frame-ref.json
  ```
  47-frame-v9's root run reads it from then on.
- **The copy:** every file the template tracks, except its `PROGRESS.md`, `FEATURE-INVENTORY.md`, demo
  `dataset.json`, `README.md`, `CLAUDE.md`, `icons/`, `workbook.xlsx` and the generated files.

### Step 9 begins with
The close-out:
1. Docs. MIGRATING §5 gets how a signature skin keeps the v9 frame: `"frame": "v9"`, and a `frame-ref.json`
   captured from the old version's tag. Then a pass over BUILD-NOTES, FEATURE-INVENTORY and the top of PROGRESS,
   with this session's counts.
2. `build.py --check`, the gate, both suites, push, CI.
3. Open the template PR, and wait for John to merge it.

## Session 8 checkpoint — step 9 done (close-out; the template PR), 29 Oct 2026

### Done
- **45-pull is locked.** `CURRENT_STEP` is `9`, the last step, so a difference can no longer be tied to a step.
  1900 properties match; the 80 listed are each a kept item, an accessibility ruling, unseen, or John's ruling.
- **The skin beacon is 5** (`--skin-ok`, `SKIN_OK`).
  - Session 7 raised it to 4 when the era box's markup changed, so that an older stylesheet meeting new markup is
    loaded again.
  - Session 8 changed far more markup: the x frame's header, rows, cards, Reading, Reviews and Settings. A 4 could
    not tell `main`'s stylesheet from this one. Absolute v9's (3) is caught either way.
- **Docs:**
  - BUILD-NOTES: "Two frames" names every place the render paths split, and points to MIGRATING for keeping the v9
    frame. "Pull matches the X-Men tracker" has the counts to the end, with none tied to a step.
  - MIGRATING: §5 covers a signature skin that keeps the v9 frame, with its frame-ref.json captured from the old
    version's tag. §6's suites include 47-frame-v9.
  - The Skill: the two frames.
  - CLAUDE.md's repo map: 47-frame-v9, and the `pull-ref` and `sig-v9` fixtures.
  - FEATURE-INVENTORY:
    - the legend gains S7 and S8;
    - X-8 is session 8's whole-page measure;
    - X-13 has step 8's proof;
    - X-14 to X-22 are in order.
- **Mutation-proved 2 of 2:**
  - a reason tied to step 7 fails 45-pull now, and passed under the old `6b`;
  - a stylesheet with beacon 4 fails 80-guards.
- **The template PR** opens from this commit (base `main`, `4db1ba1`; 23 commits). Nothing deploys when it merges:
  the template is not a live tracker, and its key (`starter`) makes no version tag.

**Harness:** 1720 assertions, 0 failed, 37 suites. **Layout:** 468 checks, 0 failed, 12 suites.

### E begins with (after John merges the template PR)
Absolute v10, in place (John approved edits to Absolute for v10 only):
1. **Confirm the rollback tag.** `v9-final` must point at `27dca56` on GitHub. If it doesn't, stop and tell John.
2. **Absolute's session branch from its `main`:**
   - Copy in the merged template, as step 8 did. That is every file the template tracks, except its
     `PROGRESS.md`, `FEATURE-INVENTORY.md`, demo `dataset.json`, `README.md`, `CLAUDE.md`, `icons/`,
     `workbook.xlsx` and the generated files. Absolute's own files stay.
   - Its signature block gains `"frame": "v9"`.
   - frame-ref.json beside `dataset.json`, from `git archive 27dca56` (MIGRATING §5).
   - Absolute's CLAUDE.md: the in-place route is the standard now (23 Oct), not a one-off, and the two frames.
   - Its PROGRESS.
3. **New issues since v9.**
   - List them with their DC Database dates, fetched and cached in a new Research-Repo folder,
     `sessions/<date>-absolute-v10/` (add-only).
   - John sees a change report before any go in.
4. **The checks:**
   - the build, the gate and both suites on Absolute's data, 47-frame-v9 included;
   - the v9 → v10 in-place proof in Chromium with Pages' headers. Marks, a bookmark, a review and the skin must
     survive one reload, and the old worker and its cache must hand over.
5. **Then Absolute's PR.** After John merges it:
   - every file verified live by sha256;
   - the `v10` tag appears (the workflow comes with the copy);
   - live Absolute in Pull measured against live X-Men at 390 px, with screenshots.

## Session 8 checkpoint — E done: Absolute v10 is live, 30 Oct 2026

### Done
- **The template PR** (ASIMKARD/Pull-List-template#9) was merged as `b8d9da5` (29 Oct, 14:42Z). It includes the crimson
  correction (`66864ff`).
- **The research** (Research-Repo#3, merged; `sessions/2026-10-29-absolute-v10/`):
  - 8 issues released since v9;
  - John's two calls (29 Oct): the Cassandra Cain one-shot (SOLO, optional), and DC All In Saga (EVENT, optional);
  - the change report, which John approved on 30 Oct.
- **Absolute v10** (ASIMKARD/Absolute#4, merged as `ec34fa9`, 30 Oct, 05:10Z):
  1. `a08a10b`: the template copied in, `"frame": "v9"`, `franchise.accent` `#E8123C`, and `frame-ref.json`;
  2. `6fd322b`: the 8 rows, exactly as reported, and the reference re-captured from v9's own shell on this data;
  3. `2c832ec`: the in-place proof recorded.
- **Checked before the merge, on Absolute's data:**
  - the gate: 142 rows, 0 failures;
  - harness 1719, layout 477;
  - the Absolute skin against v9's shell on the same data: 0 differences in 982 elements, and 0 differing pixels in 15
    views;
  - the v9 → v10 proof: 24 of 24 with Pull, and 24 of 24 with the Absolute skin. Served v9 as if it were v10, it fails 5.
- **Checked live:**
  - all 201 files match by sha256;
  - the `v10` tag is annotated on `ec34fa9`, from the workflow's first run in a tracker;
  - real Chromium reads v10 in the Absolute skin (v9 frame) and in Pull (x frame);
  - live Absolute in Pull has X-Men's era box shape, 18 px shorter because its eras give no years.
- **Learned:** for hours after each merge, the git proxy and the GitHub tool showed the old state. For example, #9
  read "open" after it had merged. GitHub's public API was right each time, so check merges there.

### For John (not done)
- **MIGRATING §5** says to capture a v9-frame reference "from the old version's tag". Once the data changes, that
  reference has to be the old shell built on the tracker's current data, as v10's is; otherwise new rows trip it.
  That's a one-line docs change in the template, whenever John wants it.

## Transfer checkpoint — end of session 8, 30 Oct 2026
- **The template** (`main` `b8d9da5`): the X-Men layout for the shared skins, two frames, and "One colour" in the
  tracker's accent. Harness 1720, layout 468, CI green.
- **Absolute v10 is live** (`ec34fa9`, tag `v10`). Its rollback is `v9-final` (`27dca56`).
- **Next, by the 22 Oct decision:** on a real phone, with Absolute v10, John confirms that the template's Pull
  matches X-Men. Archie Sonic's build step comes after that. That migration goes in place, on Archie Sonic's own repo,
  once John says so and has tagged its `main`.

## Session 8: decisions (John, 19–28 Oct 2026) — do not reopen

### 19 Oct: session 7's last two calls
- **Accepted:** in table view, Pull's framed era body gives its sides back to the row, so a title
  keeps half of it (`styles.css`, the table rule; 50-table).
- **"One colour" in Pull uses the tracker's own accent colour**, not X-Men's navy. The default stays
  the eleven-colour palette. The accent is darkened by the palette's rule (OKLCH lightness lowered
  only as far as needed, hue kept, inside sRGB) so white text, the 85 % years and the strip each
  pass 4.5:1. Without an accent, the navy `#1C3A5E`.
  - **The accent's source (24 Oct):** a new optional `franchise.accent` (`#RRGGBB`).
    `franchise.theme` is required, so it couldn't be the "none" case. Absolute keeps the navy until
    its accent is set.

### 22 Oct: Absolute v10 follows this work
Absolute v10 goes out as soon as this session's template work is merged, without waiting for its
next issue refresh. It is how a real phone confirms that the template's Pull matches X-Men, before
Archie Sonic's build step. Absolute keeps its own skin as the default.

### 23 Oct: repo safety — migrations go in place
Every migration goes in place on the tracker's own repo, the way Absolute did, replacing the fresh
repo and the cut-over swap: Archie Sonic, IDW Sonic, Spider-Man, Dark Nights and X-Men's fixes.
- John tags the current `main` `vN-final` first (the one-step rollback);
- the work reaches `main` only through a branch and a pull request John merges;
- the in-place upgrade proof passes in Chromium before the merge;
- every file is verified live by hash after it;
- no repo is edited without John's explicit say-so, given per migration.

`CLAUDE.md`, `MIGRATING.md` and the Skill say so (step 0).

### 24 Oct: the layout matches X-Men
Session 7 matched the era boxes' styles, but the page is arranged differently from X-Men, so Pull
still doesn't look like it. Change the template's layout, then make Pull identical to X-Men in every
visual, measured against the live X-Men tracker at 320, 390 and 1024 px, in every view (Checklist
landing, an era open, an arc open, Reading, Reviews, Settings, and the pinned header when
scrolling). Every difference left is fixed or tied to a kept item. Side-by-side screenshots of X-Men
and Pull at 390 px at every step.
1. **Arc cards.** An open era shows its arcs as collapsed cards: the type-coloured stripe, the type
   badge, the read count, ⓘ and ▸. An open card shows Mark arc read / Mark arc unread and its
   issues; issues render when their arc opens. "Label on each row" keeps opening an era straight
   to its rows, with arc labels.
2. **Era box.** The years under the name, and one strip with the read count, the bar and the time
   left. "Finish by" leaves the box: each era's date is the first line of its open body, above the
   intro, and the plan's sits beside the time remaining under the header bar. Band heads keep
   theirs.
3. **Header.** Read count on the left, time remaining on the right; Next unread as a filled button
   beside search; Expand all and Collapse all in the filter area. Both of X-Men's lines: its
   offline line on every tracker, ending "· vN" and the offline state, and the strapline in the
   subtitle's place.
4. **Issue rows.** X-Men's rounded checkbox, the note under the title, a quiet star.
5. **Everything else** in Pull identical to X-Men on every tab. In the x frame (below) the page pins
   like X-Men: the tabs at the top and the header's lines and progress under them, replacing 4 Oct's
   "only the stack is sticky" there; the mini bar goes off by default, as X-Men's is, and stays a
   setting. Settings keep their collapsible sections (tied to the kept Filters sections), restyled
   in X-Men's look.

Kept on purpose, not matched: the Filters button and its collapsible sections (1 Oct); the
franchise name as the title (24 Oct); per-issue reviews with ✎ on every row (8 Oct); the 24 px read
mark and the two accessibility outlines (9 Oct); every v3 feature X-Men lacks stays reachable.

**X-Men visuals that fail contrast or the 24 px rule** (the quiet ☆, the MINI badge, the gold ★ on
cards, the 0.6-opacity offline line, the 22 px bookmark, the 20 px review stars, and any others the
measurement finds) go to John one by one, each with X-Men's version and the passing one side by
side. Until he rules, the passing version is built and listed as awaiting him.

### 25 Oct: Absolute's own skin keeps v9's arrangement (G)
Absolute's signature skin must look and work exactly as in v9: its era boxes, arc headings (no
cards), rows, header, what pins when scrolling, and its width. The X-Men layout is for the shared
skins (Paper, Newsprint, Pull, Night); in v10 only Absolute's Pull and the other shared skins change.
No Sonic work in this session.
- **The switch (my design, approved 28 Oct):** `franchise.signature.frame`, `"x"` (default) or
  `"v9"`. Today's arrangement is the v9 frame, kept untouched; the X-Men arrangement is the x frame.
  The shared skins always use x; a signature skin uses its own frame.
- **Proved in step 8:** Absolute's skin on v9 against the new template at 320, 390 and 1024 px (the
  landing, an era open, an arc's rows, scrolled, Reading), with screenshots and the differences
  measured. **CI guards it** (`47-frame-v9`), so a later template change can't drift it.

### 28 Oct: the plan approved, with two notes
- **The mini bar in the v9 frame stays 6 px**, exactly as v9 draws it, so Absolute's own skin shows
  no differences at all in step 8. The x frame keeps 3 px (13 Oct).
- **The X-Men pinning applies to the x frame only.** The v9 frame keeps today's pinning: the tabs,
  the banner and the mini bar; the header scrolls away.

### 28 Oct: the accessibility cases, ruled one by one
Each X-Men visual that fails a check the template keeps (the table in step 1's checkpoint):
- **A.** The quiet ☆: `#726D60` (4.52:1).
- **B.** The gold (the core ★, the bookmarked ★, the review stars): `#896900` (4.51:1).
- **C.** Type badges: MAIN `#266886`, SOLO `#0A6E51`, MINI `#A04600`, each nudged only as far as it
  must to pass; the stripes keep X-Men's exact colours.
- **D.** The offline line at 62 % (4.51:1).
- **E.** The ☆ button, the review stars and the paper swatches at 24 × 24 px, glyphs unchanged.
- **F.** A switch that is off stays X-Men's `#C9C4B5`, exactly (John's choice).
- **G.** Control outlines (ⓘ, Mark arc, pinned chips): `#8F8A7C` (3.02:1).

A, B, C, D, E and G are listed in 45-pull as `accessible:` in the step that builds them. F matches
X-Men, so it needs no entry.

### 28 Oct: step 3's case, ruled
- **The era tab's right padding stays `max(44px, 12%)`.** A long name wraps before the cut at
  every width. X-Men's 44 px lets it run under the clipped corner on wide screens; Pull differs
  from X-Men only there (88 px at 1024 px).

### 28 Oct: step 2's three cases, ruled one by one
- **The offline line: 64 %** (D revised). 62 % passes on Pull's own paper (4.51:1) but falls to
  4.35:1 on the other papers and skins; every skin × paper needs 63.1 %, and 64 % keeps a step in hand.
- **The pinned chips: the control outline** (`--edge`). The PINNED row sits on the paper, where
  G's `#8F8A7C` is 2.71:1 (2.50:1 on rose); the control outline is 3:1 or more on every paper. G
  stays as ruled for ⓘ and Mark arc, which sit on a card (step 4b).
- **The pinned header: the tabs pin alone past 35 %.** The x frame's header pins under the tabs
  while it takes at most 35 % of the screen; with the largest text on a 320 × 568 phone (38 %) only
  the tabs pin.

### 29 Oct: step 4b's case, ruled
- **C and G pass on every paper** (C and G revised). Pull's card changes with the paper swatch, and
  the 28 Oct colours passed on Pull's own paper only: 4.23–4.42:1 for the badges and 2.82–2.94:1 for
  the outline on the grey, sky, rose and lilac papers. Each is now darkened only as far as the worst
  paper needs:
  - the badges: MAIN `#206381`, SOLO `#00694D` and MINI `#994300` (lowest 4.50:1); SPIN-OFF and
    EVENT unchanged; the stripes keep X-Men's exact colours;
  - the ⓘ and Mark arc outline: `#8A8577` (lowest 3.02:1).

### 29 Oct: step 5's case, ruled
- **A and B pass on every paper** (A and B revised), as C and G do. The 28 Oct colours passed on Pull's own paper
  only: 4.21–4.40:1 on the grey, sky, rose and lilac papers. Each is X-Men's own colour darkened only as far as the
  worst paper needs:
  - A, the quiet ☆: `#6D685B` (lowest 4.55:1);
  - B, the gold (the core star, a bookmark that is on, and the review stars in step 6a): `#836400` (lowest 4.54:1).

### 29 Oct: step 6a's case, ruled
- **The review era tag draws its era's colour as given,** as X-Men's does and as the tab does (12 Oct), not a darkened
  text shade. The palette's eleven pass as text on every paper as they are (lowest 4.54:1), so only a tracker's own
  light colour falls short. Then:
  - the build reports how it reads as text on each paper (`era.colour.onCard`) and warns;
  - its hint passes as the tag too;
  - 40-look lets it through only at exactly the reported ratio, and checks that Pull draws the tag in the era's colour
    exactly.

  The text shade is removed: nothing would read it.

### 29 Oct: the eras the same size
- **"Make the eras the same size (currently X-Men's seems 10–15 % bigger)."** Measured: line height, not size. Pull
  takes X-Men's 1.45 for every line; its controls keep the browser's, as X-Men's do.

### 29 Oct: Absolute v10
- **Absolute Cassandra Cain: The Shadow's Hand #1 goes in,** as SOLO, optional, under the Catwoman strand. v9 had
  flagged it when the scope was locked.
- **DC All In Saga: Darkseid vs. the World #1 goes in as optional** (EVENT), though the DC Database files it under
  Prime Earth.
- **Absolute's `franchise.accent` is its signature crimson,** so "One colour" in Pull draws it as the build darkens it:
  `#E8123C` → `#C90030`. Absolute's own skin is unaffected.
- **The change report for the new rows goes to John before they are added,** as for v8 and v9.

## Session 8 plan (approved 28 Oct 2026)
Each step ends committed, pushed and green (the harness, the layout suite and CI), with a
checkpoint here and X-Men | Pull screenshots at 390 px sent to John. Every new check is
mutation-proved.
0. **Records and docs.** These decisions; `CLAUDE.md`, `MIGRATING.md` and the Skill to the in-place
   route.
1. **Measure first.** The X-Men capture extended to the whole page (seven views × 320, 390, 1024 px)
   against the live tracker, a `pull-ref` fixture, 45-pull comparing all of it with every remaining
   difference tied to a kept item or to the step that fixes it. Ends with the accessibility cases
   put to John one by one.
1b. **The frame switch and the v9 guard**, before any layout change: `signature.frame`, root
   `data-frame`, a `sig-v9` fixture and `47-frame-v9` (five views × three widths, every visible
   element's box and look against a recorded reference). Every later layout change is x-only.
2. **Header and page frame** (x): the pinned header, the split progress line, Next unread beside
   search, Expand/Collapse in the filter area, the 760 px column.
3. **Era box** (x): years under the name, one strip, finish-by moved.
4a. **Arc cards: structure and behaviour** (x). 4b. **Arc cards: the look.**
5. **Issue rows** (x).
6a. **Reading and Reviews.** 6b. **Settings and the rest.**
7. **One colour:** `franchise.accent`, nudged; tested with an accent, without, and a light one.
8. **Absolute's skin proved unchanged from v9**, and Absolute in Pull measured against X-Men.
9. **Close-out** and the template pull request; then Absolute v10 in place after John merges it.

## Session 8 checkpoint — step 0 done (records and the in-place route), 28 Oct 2026

### Done
- The decisions of 19–28 Oct and the approved plan, above.
- **The in-place route (John, 23 Oct)** in the template's own docs:
  - `CLAUDE.md`: the repo rules ("What John approves, per piece of work"), the standing rule
    (say-so per migration), and a new "Migrations go in place" with the four safeguards and
    Absolute's three rollback tags;
  - `MIGRATING.md`: §1 is now "In place, on the tracker's own repo", §2 copies over the old files
    on a branch, §7 names Pages' headers for the proof, and §8 is "Deploy and verify" (the
    cut-over swap is gone);
  - the Skill: migrations in place, the `vN-final` tag confirmed before the first change;
  - `README.md` points a live tracker at `MIGRATING.md`; FEATURE-INVENTORY V-28 re-expressed.
- The branch was restarted from `main` (`4db1ba1`) and pushed.

**Harness:** 1645 assertions, 0 failed, 36 suites. **Layout:** 409 checks, 0 failed, 11 suites.

### Step 1 begins with
`test/layout/ref/pull-map.js`: views × widths, then `capture-x-men.js` against the live tracker,
then 45-pull. The comparison fixture is `test/fixtures/pull-ref/`.

## Session 8 checkpoint — step 1 done (measure first), 28 Oct 2026

### Done
- **`test/layout/ref/x-men.json` now holds the live X-Men tracker's whole page.**
  - Eight views: the landing, an era open, an arc open, scrolled 300 px, Reading, Reviews (one
    review written through the UI), Settings, and "extras" (a core row and a gap note).
  - Three widths: 320, 390 and 1024 px.
  - Captured from https://asimkard.github.io/X-men/, byte-identical to the read-only clone at
    `663fe46` (sha256 `fc885da7…`).
  - The folder tab's shape (at 390 px) and the eleven era colours are kept.
- **`test/layout/ref/pull-map.js`** maps every element view by view, with each page's driver.
  - New measures: positions relative to an anchor (`rel*`), the gap to the previous match,
    the pinned top and bottom, scroll, and a `<progress>`'s fill (read from its winning rule,
    since Chromium doesn't compute `::-webkit-progress-value`).
  - `ONLY` lists one-sided elements with their reason: X-Men's filter chips and per-arc reviews
    on one side; the Filters button, ✎, finish-by, the banner, the jump bar, Settings' own rows
    and the key hint on the other.
  - `WRAPPERS` lists containers that draw nothing.
  - `DIFFERENCES` ties every remaining difference to a kept item or a step; `CURRENT_STEP` is 1.
- **The capture refuses to write** while any visible X-Men element is unmapped (its first runs
  did, until the map covered everything).
- **New fixture `test/fixtures/pull-ref/`:** six top-level eras in X-Men's first six colours, 14
  arcs of X-Men's five types, notes, core rows and a gap note.
- **`45-pull` rewritten** to compare all of it, both ways:
  - every visible template element accounted for (the inventory);
  - every template-only entry still on the page;
  - every difference listed, and every listed one still a difference;
  - each reason a kept item, accessible, John's ruling or a step not yet done;
  - the reference captured with this map (a hash).
  - `PULL_REPORT=file` writes the measured differences for a report.
- **The numbers:** 858 properties match X-Men, and 966 differences are listed, every one tied to
  steps 2 to 6b.
- **`test/layout/ref/side-by-side.js`** joins X-Men | Pull screenshots per view (session-only).
- **Mutation-proved,** 7 of 7 caught:
  - a wrapper dropped;
  - a stale template-only entry;
  - a difference unlisted;
  - a listed one that no longer differs;
  - a step already done;
  - a reason in no known form;
  - an X-Men selector changed after the capture.
- **Docs:** BUILD-NOTES' "Pull matches the X-Men tracker".

**Harness:** 1645 assertions, 0 failed, 36 suites. **Layout:** 413 checks, 0 failed, 11 suites.

### The accessibility cases, put to John one by one (28 Oct)
X-Men visuals that would fail a check the template keeps. For each, the least change that passes:

| Case | X-Men | Passing |
|---|---|---|
| A. The quiet ☆ (bookmark off) | `#C9C4B5` on the card, 1.53:1 | `#726D60`, 4.52:1 (hue kept) |
| B. Gold: core ★, bookmarked ★, review stars | `#B08A1F`, 2.83:1 | `#896900`, 4.51:1 |
| C. Type badges (text on its 13 % tint) | MAIN 4.18, SOLO 3.88, MINI 3.14 | MAIN `#266886` 4.51, SOLO `#0A6E51` 4.55, MINI `#A04600` 4.50 (SPIN-OFF 5.07, EVENT 4.82 already pass) |
| D. The offline line | ink at 60 %, 4.25:1 | at 62 %, 4.51:1 |
| E. Small targets | the ☆ button 22 px, review stars 20 px, paper swatches 22 px | 24 × 24 px, glyphs unchanged |
| F. A switch that is off | `#C9C4B5` on the paper, 1.37:1 | `#878274`, 3.02:1 |
| G. Control outlines (ⓘ, Mark arc, pinned chips) | `#C9C4B5`, 1.53:1 | `#8F8A7C`, 3.02:1 |

### Step 1b begins with
`franchise.signature.frame` in `schema/dataset.schema.json` and `tools/build.py`, then root
`data-frame` in `app.js`, then the `sig-v9` fixture and `47-frame-v9`.

## Session 8 checkpoint — step 1b done (the frame switch and the v9 guard), 28 Oct 2026

### Done
- **`franchise.signature.frame`**, `"x"` (the default) or `"v9"`:
  - in the schema and `tools/build.py`; any other value fails the build
    (`test/fixtures/broken/signature-frame/`);
  - root `data-frame` on the page, from the active skin: the shared skins are always on x, and a
    signature skin is on its own frame;
  - a skin change that crosses frames draws the list again (and Reading, if it is open).
- **The v9 frame is today's arrangement, exactly.** Session 7's Pull-era work had touched shared
  rules, so they were scoped to the x frame: the era head's background layers, the years, the
  stats strip and its wrapper (`.bfoot`, now an x-only render path), finish-by and "filtered",
  the done mark, the era head's bar and the era body's frame. The v9 frame draws them as v9 itself
  did (Absolute `27dca56`, before session 7), the 6 px mini bar included (John, 28 Oct).
- **New fixture `test/fixtures/sig-v9/`:** no-periods' data (by `sources`) and a demo signature
  skin on the v9 frame that uses all five decoration types (era numbers, a row gutter, `// ` arc
  prefixes, bracket marks, full-width era bars). Its `frame-ref.json` was captured from this
  branch's v9 frame once that measured no difference from v9 itself on Absolute's data (below).
  The plan said to capture it from `main` (`4db1ba1`), but `main` already carries session 7's era
  strip and the 3 px mini bar, which v9 never had: 743 measured differences from the v9 frame on
  this fixture, all of them those two.
- **New suite `test/layout/47-frame-v9`** (8 checks): every visible element in five views (the
  landing, an era open, an arc's rows, scrolled, Reading) at 320, 390 and 1024 px, as box, look and
  `::before`/`::after`, against the reference: 1130 elements in 15 views, positions and sizes
  within 0.5 px, looks exact; the 6 px mini bar; signature → Pull → signature redraws on each
  frame; no page errors; a tracker's own `frame-ref.json` is checked when its skin is on v9.
- **`test/layout/ref/capture-frame.js`** (session-only) records or compares a reference, from a
  fixture, the repo's own dataset, or any built tracker served as it is.
- **Mutation-proved,** 6 of 6 caught:
  - an x-only rule leaking into v9 (the folder tab's layers unscoped);
  - the 3 px mini bar on every frame;
  - a skin change that doesn't redraw;
  - a 1 px shift in the v9 header;
  - the frame ignored (every skin on x);
  - v9's era head given session 7's strip wrapper.
- **Docs:** CLAUDE.md's UI rules and BUILD-NOTES' "Two frames"; FEATURE-INVENTORY X-13.

### The early check on Absolute (a scratch copy; nothing written to Absolute)
Absolute v9 (`27dca56`, served as it is) against the new template with Absolute's own data and
`"frame": "v9"`, in its signature skin:
- **the 47-frame-v9 inventory: no differences** in all 15 views (every element's box and look);
- **pixels:** 0 differ in the arc's rows and scrolled views. 93–95 differ in the landing, an era
  open and Reading, all in one place: the header's version label ("· v9" against the scratch
  build's "· v12"). The real build will read v10, so step 8 compares against that label.

### One call of mine (open to veto)
- **The mini bar's default follows the frame in step 2, not here.** Until the x frame's header pins
  (step 2), the mini bar is its only progress once scrolled, so turning it off now would leave
  nothing. Step 2 turns it off by default on the x frame with the pinned header, for visitors who
  haven't chosen; the v9 frame keeps it on.

### CI caught one more thing
The first push failed 47-frame-v9 in CI only: GitHub's runner hints text fully by default, so every
glyph rounds to whole pixels there, and text-sized boxes measured here moved by 1 or 2 px (the
header count 131.3 px here, 133 in CI). Reproduced here by forcing full hinting: the same
differences, to the tenth of a pixel. `test/layout/lib.js` now launches Chromium with
`--font-render-hinting=none` on every machine; here that changes nothing (it was already the
default), and in CI it draws text as here. CLAUDE.md has the trap.

The second push failed it in CI on the boxes that hold a symbol (★ on the pinned chips, ✎ and ↗
on the row badges): IBM Plex and Anton have none of them, so each machine drew them from its own
fonts. Reproduced here by setting this machine's fallback fonts aside (fontconfig). Every page
47-frame-v9 measures now draws its symbols from one face, `test/layout/ref/frame-symbols.woff2`
(the symbol blocks of DejaVu Sans, renamed as its licence requires; the licence beside it), added
beside each face the page declares, with its weight and style. (A first version gave it every
weight, so bold letters matched it and fell to a system font; Chromium's own font report caught
that.) The reference was captured again: the v9 frame's code is unchanged since `ed7878e`, and
measured the new way Absolute v9 (`27dca56`) against the new template on Absolute's data still
shows no difference in all 15 views. 47-frame-v9 now passes here with three different sets of
fallback fonts.

**Harness:** 1647 assertions, 0 failed, 36 suites. **Layout:** 421 checks, 0 failed, 12 suites.

### Step 2 begins with
`renderHeader` (`app.js`) on the x frame: `#phead`'s offline line and strapline, then `#pprog`'s split
line, then `.fbar` with Next unread and the new `.ftools` row, then the pinned header and
`measureStack`; then 45-pull's header entries come off the list.

## Session 8 checkpoint — step 2 done (the x frame's header and page frame), 28 Oct 2026

Every change is on the x frame (the shared skins); 47-frame-v9 holds the v9 frame exactly.

### Done
- **One 760 px column** for the header, the tabs and the page.
- **The header pins under the tabs, as X-Men's:** the header is sticky (z-index 40) and the
  tab stack (41) covers its top, so the offline line, the subtitle and the progress stay in
  view. `--stack-h` is what stays pinned, so jumps and era chips land below it.
- **The header's lines:** the franchise name as the title (kept), 28 px, 24 px at 420 px
  and under; X-Men's offline line, ending "· vN" and the offline mark; the strapline in the
  subtitle's place.
- **The progress line:** X-Men's 8 px track; the count on the left; on the right the plan's
  finish-by date beside the time remaining (now "remaining", X-Men's word), then "+N untimed".
- **The filter bar:** no card; the search box with a filled **Next unread →** beside it (at
  320 px it takes two lines, as X-Men's); then the Filters button, Expand all and Collapse all
  (kept); then "Showing X of Y". The header's tool row is gone on the x frame.
- **The bookmarks bar** sits under the filter bar as X-Men's PINNED row.
- **The tabs** share the bar equally with X-Men's padding, 12.5 px at every width.
- **The mini bar is off by default on the x frame**, as X-Men's; the v9 frame keeps it on.
  Visitors who have a saved setting keep it. The Display summary names the mini bar only
  when it isn't its frame's default.
- **How (`app.js`, `placeChrome`):** the page's markup stays the v9 frame's; the x frame moves
  the same controls, and a switch back restores v9's order exactly.
- **New checks, mutation-proved 11 of 11:**
  - 10-sweep: the header pins whenever it takes at most 35 % of the screen, and never more
    (every skin, 320 × 568 and 390 × 844, default and the largest text);
  - 45-pull: the finish-by date sits right beside the time remaining at every width;
  - 47-frame-v9: after signature → Pull → signature the landing is as recorded;
  - 40-look and 45-root: the offline line, Next unread and the pinned chips' outline in
    every skin × paper;
  - 9h: the mini bar's default on each frame; 60-stack: `--stack-h` is what stays pinned.
  - Proved by: the 35 % cap removed; the header never pinning; John's 62 %; G's outline on
    the chips; the bookmarks bar and Next unread not put back on v9; the mini bar's default
    wrong on either frame; `--stack-h` the stack alone; a 1 px header rule; the finish-by
    date split from the time remaining.
- **Tests changed on purpose:** the selectors that reached the tools through `.ptools` now
  name the controls (both frames); 95-pace and 97-durations expect "remaining" in the header;
  9h, 50-table and 60-stack seed the mini bar on where they measure it; 60-stack measures the
  tab bar across the column and the pinned area.
- **45-pull:** 1063 properties match X-Men (858 at step 1), 761 listed. In the header only
  these are left, each from a ruling:
  - the offline line's alpha (accessible: below);
  - at 390 px the offline line takes two lines, because it ends "· vN" (John, 24 Oct);
  - at 320 px the finish-by date and the time remaining take a line of their own (John, 24 Oct);
  - the selected tab's underline and the search box's outline (kept: outlines);
  - the pinned chips' outline (accessible: below).
- **Docs:** BUILD-NOTES "The x frame's header"; FEATURE-INVENTORY F-17, F-58 and X-14.

**Harness:** 1651 assertions, 0 failed, 36 suites. **Layout:** 424 checks, 0 failed, 12 suites.

### Three cases for John (ruled 28 Oct: each as built; see the decisions above)
1. **The offline line.** John ruled 62 % (D, 28 Oct): 4.51:1 on Pull's paper, as shown. On the
   other papers and skins 62 % measures down to 4.35:1 (Pull on lilac); every skin × paper needs
   63.1 %. Built: 64 %, a step in hand.
2. **The pinned chips' outline.** G (`#8F8A7C`) was measured against the card (3.02:1), but
   the pinned bar sits on the paper, where it measures 2.71:1 (2.50:1 on rose). Built: the
   control outline, 3:1 on every paper (3.29:1 on Pull's). G stays as ruled for ⓘ and Mark
   arc, which sit on a card (step 4b).
3. **The pinned header with the largest text.** On a 320 × 568 phone with the largest text the
   header would take 38 % of the screen. Built: it pins only while it takes at most 35 % (the
   plan's bound); there, the tabs pin alone.

### Step 3 begins with
`eraHtml` (`app.js`) on the x frame: the years under the name, then one strip (the count and
"filtered", the bar, the time left or ✓, "+N untimed"); then each era's finish-by date as the
first line of its open body; then 95-pace, 96 and 97 re-pointed from `.era-head .bfinish`.

## Session 8 checkpoint — step 3 done (the x frame's era box), 28 Oct 2026

### Done
- **The tab:** the years under the name, as X-Men's.
- **One strip under it**, as X-Men's:
  - the count ("1/21 read", X-Men's form) and "filtered" on the left;
  - the bar between, 10 px from each;
  - the time left, "+N untimed" or ✓ on the right.

  `eraFootHtml` draws it on the x frame; the v9 frame keeps `statsHtml`.
- **An era's finish-by date is the first line of its body**, above the intro (John, 24 Oct).
  - Band heads keep theirs, and an era inside a band shows none.
  - The line sits in a closed body too, so it is always in the page.
  - `refreshStats` keeps it current after a mark or a pace change.
- **The intro** has X-Men's padding and dashed rule.
- **X-Men's ▸ chevron never shows.** It sits in the tab's clipped corner, open or shut (read from
  pixels at 3×). So Pull draws none, and the reference lists it as `unseen`, a new reason form
  for an X-Men element that never paints.
- **45-pull** measures the strip's bar by its gaps to the figures beside it, so the fixture's
  shorter counts still compare.
  - X-Men's reference was re-captured for this map change.
  - The live site still equals the clone at `663fe46`; a drift check before the change matched
    exactly, and only the bar's two properties and the chevron changed.
  - **The numbers:** 1102 match (1063 at step 2), 695 listed.
  - **Left for the era box:** the intro under the finish-by line (John, 24 Oct), and the tab's
    padding at 1024 px (below).
- **Tests changed on purpose:**
  - 90-render: the finish-by line, and none inside bands, head or body;
  - 91-marks and 9a: the "1/N" count;
  - 97-durations: an era's date read from its section.
- **Mutation-proved, 7 of 7:**
  - the years beside the name;
  - the strip a grid;
  - no finish-by line;
  - a finish-by line inside bands;
  - the line not refreshed;
  - the count with spaces;
  - the v9 era head given the x strip.
- **Docs:** BUILD-NOTES "The x frame's era box"; FEATURE-INVENTORY X-15.

**Harness:** 1651 assertions, 0 failed, 36 suites. **Layout:** 424 checks, 0 failed, 12 suites.

### One case for John (ruled 28 Oct: as built; see the decisions above)
- **The tab's right padding at wide screens.** X-Men pads 44 px at every width. At 1024 px
  that lets a long era name run under the clipped corner, where X-Men cuts it off.
- Built: session 7's `max(44px, 12%)`, so a long name wraps before the cut (10-sweep checks
  it with long names at 320 and 1024 px). At 1024 px that is 88 px.

### Step 4a begins with
`eraBodyHtml` (`app.js`) on the x frame in "Headings" mode: an era opens to collapsed arc cards
(`div.arc > div.arc-head > span.arc-tab, h3 > button.arc-toggle, button.info-btn, span.arc-chev`),
rows rendered on a card's first open; then `setAll`, `jumpToIssue`, a search match and an era
chip opening cards; then 90-render, 92, 94, 99, 9c, 9d and 9j.

## Session 8 checkpoint — step 4a done (arc cards: structure and behaviour), 28 Oct 2026

### Done
- **An open era shows its arcs as cards, all shut**, as X-Men's.
  - A card is one run of an arc's rows in the era's order (`eraCards`), so an arc the order
    splits gets "· cont." cards, as the headings did.
  - Rows are drawn when a card first opens; reopening keeps them.
- **The head:**
  - the stripe;
  - the name, a button that opens and shuts the card;
  - the type badge (only with two or more types in use) with the year and importance;
  - the count of its own rows, which marks move;
  - ⓘ and the chevron.

  A tap anywhere on the head but ⓘ opens or shuts it.
- **ⓘ**, only when the arc has a blurb or credits, shows them without opening the card.
- **An open card** holds the event's note, Mark arc read and Mark arc unread, then the rows.
- **What reaches the cards:**
  - Expand all and Collapse all;
  - a jump (Next unread, bookmarks, reviews, Reading) opens the row's own card;
  - a search or a filter change opens the cards it matches;
  - an era chip opens the era with its cards shut.
- **Unchanged:** "Label on each row" keeps its rows, and the v9 frame keeps its arc headings.
- **The pull-ref fixture:** Team Hero #1–#6 now date April to September 1963, after Origin
  Tale's three. Each arc then reads as one run, as X-Men's first arcs do; before, the two
  interleaved month by month, so the first card held one issue.
- **New suite `9l-cards`** (22 checks), mutation-proved 11 of 11:
  - cards drawn open;
  - rows drawn into shut cards;
  - the head's parts not toggling;
  - every opening rebuilding the rows;
  - ⓘ opening the card;
  - the count not refreshed;
  - Expand all, a jump or a search leaving cards shut;
  - the cards branch winning in "Label on each row";
  - cards on the v9 frame.
- **Tests changed on purpose:** 90-render, 91, 92, 99, 9c, 9d, 9g and 9h open the cards
  (`openCards` in `test/lib/helpers.js`) where they look for rows. 90-render now says an
  open era shows shut cards and no rows. 9c and 9d find Mark arc, the event's note and the
  credits inside the card.
- **45-pull:** 1240 match (1102 at step 3), 557 listed.
- **Docs:** BUILD-NOTES "The x frame's arc cards"; FEATURE-INVENTORY X-16.

**Harness:** 1675 assertions, 0 failed, 37 suites. **Layout:** 424 checks, 0 failed, 12 suites.

### Step 4b begins with
The type colours: `tools/build.py` emits a table (X-Men's TYPE_COLORS by name in Pull,
nudged per C; washes by type index in the other skins), then the card's stripe and badge from
it, then Pull's measured card values (`styles.css`, the x frame's card rules), then 45-pull's
`era/arc *`, `type badge`, `info button`, `arc action*` and `issue list` entries off the list.

