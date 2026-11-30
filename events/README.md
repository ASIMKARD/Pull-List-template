# events/ — canonical event master

Each major crossover is defined **once** here as `events/<id>.json`
(schema: `schema/event.schema.json`) and copied into every tracker it touches.
A tracker lists it in `dataset.json` as `{"id": "<id>", "era": "<era id>"}`;
the build merges chapters the tracker already has (same `issueId`). Each chapter
the tracker lacks reads right after the event's chapter before it (by `order`),
in that chapter's era (T8); the event's first chapter, when the tracker lacks it,
goes in the stated era by its date. Each built event
carries a hash of its file, so a copied event that drifts from this master is
detectable. See the Essential/Complete Event Standard (Master-Repo
`starter/standards/essential-complete-event-standard.md`).
