# events/ — canonical event master

Each major crossover is defined **once** here as `events/<id>.json`
(schema: `schema/event.schema.json`) and copied into every tracker it touches.
A tracker lists it in `dataset.json` as `{"id": "<id>", "era": "<era id>"}`;
the build merges chapters the tracker already has (same `issueId`), and each of those
rows follows the chapter's role and relevance, so another hero's tie-in is Complete only
there too (T-X8). A chapter here never says `"complete"`: that is for a tracker's own row
no event lists (T-X9). `"alt": true` reads the event in the tracker's ALT order: every chapter
it lacks is ALT in that tracker only, never in this file (T-X8). Each chapter
the tracker lacks reads right after the event's chapter before it (by `order`),
in that chapter's era (T8); the event's first chapter, when the tracker lacks it,
goes in the stated era by its date. In Essential view the event's
"Complete view adds N" note heads its own arc and, naming the event, the arc of its
first chapter the tracker has (T9). Each built event
carries a hash of its file, so a copied event that drifts from this master is
detectable. See the Essential/Complete Event Standard (Master-Repo
`starter/standards/essential-complete-event-standard.md`).

## The masters held here
From Green Lantern (Green Lantern #2, 3 Dec 2026; live in that tracker as v4), byte for byte the tracker's copies:

| Event | File | Chapters |
|---|---|---:|
| Sinestro Corps War | `events/sinestro-corps-war.json` | 16 |
| Blackest Night | `events/blackest-night.json` | 77 |
| Brightest Day | `events/brightest-day.json` | 127 |
| War of the Green Lanterns | `events/war-of-the-green-lanterns.json` | 14 |
| Wrath of the First Lantern | `events/wrath-of-the-first-lantern.json` | 16 |
| Rise of the Third Army | `events/rise-of-the-third-army.json` | 23 |
| Lights Out | `events/lights-out.json` | 5 |
| Godhead | `events/godhead.json` | 20 |
| Uprising | `events/uprising.json` | 6 |

A tracker that copies one keeps it byte for byte, so its built hash equals this master's.
