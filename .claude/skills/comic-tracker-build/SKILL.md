---
name: comic-tracker-build
description: Build, change, migrate or check a Pull List comic reading-order tracker on template v3 (dataset.json → tools/build.py → offline web app, workbook and verify gate). Use for any work on a tracker's data, skins, workbook, tests or deploy, and for moving a live tracker onto v3.
---

# Building a Pull List tracker (template v3)

## Before anything
1. Read `CLAUDE.md` (the rules, including the repo-safety rule and "stop
   cleanly") and `PROGRESS.md` (where the work stands, and where the next step
   begins). Locked decisions are never reopened.
2. Only the repo you were approved to edit may change. Every other repo is
   read from a local read-only copy. **Before the first edit to any other repo,
   stop and tell John,** and wait for his say-so (given per migration).
3. **Migrations go in place, on the tracker's own repo (John, 23 Oct)**, the
   way Absolute did, never into a fresh repo:
   - John tags the current `main` `vN-final` first (the rollback); confirm the
     tag on GitHub before the first change, and stop if it's missing;
   - the work reaches `main` only through a branch and a pull request John
     merges;
   - the in-place upgrade proof passes in real Chromium before the merge;
   - every file is verified live by hash after it (`MIGRATING.md`).
4. **Keep Master-Repo's log and archive current (John, 13 Nov).** Ask John once,
   at the start, to approve it for this session. Then, after every pushed commit, at
   least every three of his messages, and before stopping, append to the session's
   log and rebuild its word-for-word archive. Do it by script, never printing
   transcript text. The full rule is in `CLAUDE.md`, "Master-Repo log and archive".
5. `npm ci` if `node_modules/` is missing.

## The loop
```
python3 tools/build.py          # dataset.json → data.js, sw.js, manifest.json, workbook.xlsx
python3 tools/verify_gate.py    # the pinned verify.py + the order the app shows
node test/run.js                # jsdom harness — report the assertion count
npm run test:layout             # real Chromium — report the count
python3 tools/build.py --check  # generated files fresh
```
Edit only the master (`dataset.json`, its per-era files, `events/`); never
hand-edit what the build writes. Commit and push only when every run is clean.

## Where to look
- Starting a tracker: `README.md`, "Start a tracker, step by step".
- Conventions (versions, skins and the signature slot, Pull, the workbook, the
  gate): `BUILD-NOTES.md`.
- Moving a live tracker in place without losing progress: `MIGRATING.md`.
- Every data field: `schema/dataset.schema.json`; a full example:
  `test/fixtures/basic/dataset.json`.
- Parity: `FEATURE-INVENTORY.md`.

## Rules that cost real time before
- **Dates are sourced row by row.** Never interpolate, never from memory.
- **`id` never changes** (saved progress hangs on it); removed ones go in
  `retiredIds`. `issueId` follows `<series>-<volume-start-year>[-<token>…]`; two volumes of one series that start
  in the same year take `…-2015a`, `…-2015b` (T-X14).
- **Read by name, never by position** — data, workbook and gate alike.
- **Visible only when the data gives it something to do** — one capability map
  in `app.js`; a new control gets a row in `test/suites/9f-visibility.test.js`.
- **A skin changes how things look, never where they are.** Skins and the
  signature skin set tokens (and look-only rules); the build and
  `test/suites/80-guards.test.js` refuse the rest. The one exception is Pull's
  folder-tab era boxes and edge-to-edge tab bar (John, 9 Oct). Only Pull's
  block sets the tokens named in `PULL_ONLY` (`tools/build.py`).
- **Skins never hide a control, but one may switch Paper off (T10; John, 10 Dec).**
  A signature skin may set `"paper": false`, so there is no Paper row while it is
  active. The saved paper is kept for the other skins, and the build refuses the
  setting anywhere else (`BUILD-NOTES.md`, "Skins").
- **Two frames (John, 25 Oct).** The shared skins are drawn on the x frame, the
  X-Men tracker's arrangement; x-only rules are scoped `:root[data-frame="x"]`. A
  signature skin may keep the v9 frame (`franchise.signature.frame`, `"v9"`), and
  `test/layout/47-frame-v9.test.js` fails on any change to it (`MIGRATING.md` §5).
- **A signature skin on the x frame may rearrange it (Template #6; John, 10 Dec).**
  Its regions map (`franchise.signature.arrange`) names the parts it moves and their
  slots: the chrome, the header, era boxes and arc cards. Whole parts move into the
  template's slots, and no control is created, removed or hidden. The shared skins
  never move one (`BUILD-NOTES.md`, "A signature skin's regions map").
- **An era's own colour (`eras[].colour`) is drawn exactly, in Pull only.** The
  build warns when white text on it is under 4.5:1 and never changes it. Without
  one, Pull uses its default palette (the X-Men tracker's eleven, era i taking
  colour i mod 11, each nudged darker only as far as it must to pass).
- **Ring colours (T5) are offered by the data** (`franchise.rings`: `true`, or the
  tracker's own seven labels). "Skin default" changes nothing, and a save without a
  ring opens on it. The ring owns `--hue`, `--sat`, `--ring-dl` and `--ring-dlm`: a
  signature reads them to follow the ring, never sets them (`BUILD-NOTES.md`,
  "Ring colours").
- **Measure anything visual in real Chromium** (`test/layout/`). jsdom has no
  layout engine. Contrast is measured, never eyeballed.
- **Wait out the 400 ms save debounce** before reading storage in a test; seed
  a real browser's storage before load.
- **A crash or zero assertions is a failure**, and every new check is proved by
  putting the bug back.
- **Versions count up by themselves** (`franchise.versionStart` sets the
  floor). After merging branches, rebuild on `main`.
- **Web-app-only trackers** set `"deliverables": {"workbook": false}`.
- **Deploys are verified by hash**, never by HTTP 200; the first deploy uploads
  `fonts/` and `icons/` too.

## Before declaring anything done
1. `python3 tools/build.py --check` — fresh.
2. `python3 tools/verify_gate.py` — gate passed.
3. `node test/run.js` and `npm run test:layout` — 0 failed, counts reported.
4. Manifest and icons are the franchise's own.
5. `PROGRESS.md` says what was done and where the next step begins.
