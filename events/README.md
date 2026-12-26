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

From X-Men (X-Men Code #1, 19 Dec 2026; live in that tracker as v2, build `153c03610394`; updated 26 Dec
from its stage 4, ASIMKARD/X-men#3, where the Hellfire Gala became five events), byte for byte the tracker's
copies, in the order of their first chapter's cover date, then its on-sale date:

| Event | File | Chapters |
|---|---|---:|
| Secret Wars (1984) | `events/secret-wars-1984.json` | 20 |
| Secret Wars II | `events/secret-wars-ii.json` | 46 |
| Mutant Massacre | `events/mutant-massacre.json` | 12 |
| Fall of the Mutants | `events/fall-of-the-mutants.json` | 14 |
| Inferno (1988) | `events/inferno-1988.json` | 42 |
| X-Tinction Agenda | `events/x-tinction-agenda.json` | 9 |
| Muir Island Saga | `events/muir-island-saga.json` | 5 |
| X-Cutioner's Song | `events/x-cutioners-song.json` | 13 |
| Fatal Attractions | `events/fatal-attractions.json` | 6 |
| Age of Apocalypse | `events/age-of-apocalypse.json` | 43 |
| Phalanx Covenant | `events/phalanx-covenant.json` | 9 |
| Legion Quest | `events/legion-quest.json` | 6 |
| Onslaught | `events/onslaught.json` | 38 |
| Operation: Zero Tolerance | `events/operation-zero-tolerance.json` | 24 |
| Magneto War | `events/magneto-war.json` | 5 |
| Apocalypse: The Twelve | `events/apocalypse-the-twelve.json` | 39 |
| House of M | `events/house-of-m.json` | 63 |
| Decimation | `events/decimation.json` | 43 |
| Endangered Species | `events/endangered-species.json` | 17 |
| Messiah Complex | `events/messiah-complex.json` | 13 |
| Messiah War | `events/messiah-war.json` | 10 |
| Utopia | `events/utopia.json` | 12 |
| Necrosha | `events/necrosha.json` | 16 |
| Second Coming | `events/second-coming.json` | 22 |
| Schism | `events/schism.json` | 9 |
| Avengers vs. X-Men | `events/avengers-vs-x-men.json` | 79 |
| Battle of the Atom | `events/battle-of-the-atom.json` | 10 |
| The Trial of Jean Grey | `events/the-trial-of-jean-grey.json` | 6 |
| Secret Wars (2015) | `events/secret-wars-2015.json` | 240 |
| Inhumans vs. X-Men | `events/inhumans-vs-x-men.json` | 20 |
| A.X.E.: Judgment Day | `events/a-x-e-judgment-day.json` | 39 |
| Age of X-Man | `events/age-of-x-man.json` | 32 |
| House of X / Powers of X | `events/house-of-x-powers-of-x.json` | 12 |
| X of Swords | `events/x-of-swords.json` | 30 |
| Hellfire Gala (2021) | `events/hellfire-gala-2021.json` | 16 |
| Inferno (2021) | `events/inferno-2021.json` | 4 |
| Hellfire Gala (2022) | `events/hellfire-gala-2022.json` | 2 |
| Dark Web | `events/dark-web.json` | 24 |
| Sins of Sinister | `events/sins-of-sinister.json` | 11 |
| Hellfire Gala (2023) | `events/hellfire-gala-2023.json` | 2 |
| Fall of X | `events/fall-of-x.json` | 81 |
| Fall of the House of X | `events/fall-of-the-house-of-x.json` | 43 |
| Raid on Graymalkin | `events/raid-on-graymalkin.json` | 4 |
| X-Manhunt | `events/x-manhunt.json` | 8 |
| Hellfire Vigil (2025) | `events/hellfire-vigil-2025.json` | 1 |
| Age of Revelation | `events/age-of-revelation.json` | 55 |
| The Hellfire Murder (2026) | `events/hellfire-murder-2026.json` | 1 |

A tracker that copies one keeps it byte for byte, so its built hash equals this master's.
