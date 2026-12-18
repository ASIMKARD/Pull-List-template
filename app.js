/* Pull List template v3 — the app.
   Rules that must keep holding (the harness enforces them):
   - every franchise string comes from window.TRACKER_DATA, never from code;
   - all markup is built with string templates through escapeHtml/escapeAttr;
   - events are delegated: the whole app stays at or under 12 listeners
     (11: click, input, change, keydown, touchstart, touchmove, touchend,
     pagehide, visibilitychange, beforeinstallprompt, and once() for one-off
     waits);
   - ONE settings store; progress is keyed on the stable row id;
   - lands collapsed; an era's rows render only when it is first opened. */
(function start() {
  'use strict';
  var D = window.TRACKER_DATA;
  var SKIN_OK = '6';            // the skin beacon (F-57): the token contract styles.css must declare (4: the era box's strip, session 7; 5: the x frame, session 8; 6: the ring colours, T5)
  if (staleShell()) return;
  var N = D.issues.length;
  var FL = D.flagBits;
  var INERT = FL.GAPNOTE | FL.RENUM;
  var CYCLE = ['unread', 'reading', 'read', 'skip'];
  /* mark styles (S-5, XM-17): box is the default; tick is the feel-reference build's tick / cross */
  var GLYPHS = { box: { unread: '☐', reading: '◐', read: '✓', skip: '⊘' },
                 dot: { unread: '○', reading: '◐', read: '●', skip: '⊘' },
                 tick: { unread: '', reading: '–', read: '✓', skip: '✗' } };
  var LABELS = {
    comic:  { unread: 'Unread', reading: 'Reading', read: 'Read', skip: 'Skipped' },
    game:   { unread: 'Not started', reading: 'Playing', read: 'Beaten', skip: 'Skipped' },
    screen: { unread: 'Unwatched', reading: 'Watching', read: 'Watched', skip: 'Skipped' }
  };
  var MEDIUM_NAME = { comic: 'Comics', game: 'Games', screen: 'Shows' };
  /* Pace (decided 2 Oct; per-format durations 1 Oct):
     - time left sums each remaining row's OWN minutes: a comic is one issue at
       the minutes-per-issue setting (presets from the feel-reference build); a
       show or game carries its own minutes (D.issueDuration, built from the row's
       duration or the dataset's per-medium default); a row with none is "untimed"
       and adds nothing, shown as "+N untimed";
     - finish-by works from reading time: weekly minutes = issues per week x
       minutes per issue (v2 presets), weeks left = minutes left / weekly minutes.
       For comics-only data that is (r*m)/(w*m), bit-identical to r/w.
     Both live in the one settings store. */
  var PACE_MINUTES = [['quick', 'Quick', 8], ['average', 'Average', 15], ['deep', 'Deep dive', 25]];
  var PACE_WEEKLY = [['light', 'Light', 5], ['steady', 'Steady', 12], ['heavy', 'Heavy', 25], ['marathon', 'Marathon', 50]];
  var DAY = 864e5;

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escapeAttr(s) { return escapeHtml(s).replace(/`/g, '&#96;'); }
  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  /* ======================================================================
     MODEL — indexes built once from data.js; counts come from here, never
     from the DOM (rows render lazily, so the DOM is never the whole truth).
     ====================================================================== */
  var ID_I = {};
  var HAY = new Array(N), CREATORS_HAY = new Array(N), W_HAY = new Array(N), A_HAY = new Array(N);
  var CREATOR_I = {};
  D.creators.forEach(function (c, ci) { CREATOR_I[c.n] = ci; });
  /* Each event's own arc (stated in dataset.json or synthesised by the build):
     its heading carries "Complete view adds N". Chapters merged into the
     tracker's own arcs keep those arcs, so they never get the note. */
  var ARC_EVENT = D.arcs.map(function () { return -1; });
  D.events.forEach(function (ev, k) { if (ev.arc >= 0 && ARC_EVENT[ev.arc] === -1) ARC_EVENT[ev.arc] = k; });
  /* T9 (John, 3 Dec): an event's note also heads the arc of its first chapter the tracker has (events[].first). Where every
     tie-in is Complete-only, the event's own arc has no row in Essential view, so without this nothing there would say
     what Complete adds. There the note names the event, since the arc is one of the tracker's own storylines. */
  var ARC_NOTES = D.arcs.map(function (_, a) { return ARC_EVENT[a] >= 0 ? [ARC_EVENT[a]] : []; });
  D.events.forEach(function (ev, k) {
    var a = typeof ev.first === 'number' && D.issues[ev.first] ? D.issues[ev.first][2] : -1;
    if (a >= 0 && ARC_NOTES[a].indexOf(k) === -1) ARC_NOTES[a].push(k);
  });
  var ERA_ROWS = D.eras.map(function () { return []; });
  /* T-X2 (John, 16 Dec): a tracker with publicationEras draws Publication order in the era each row was published in
     (data.js issuePubEra, only when some row's differs from its story era). Story order and Arc order keep the story
     eras. Its rows per era are built once, as the story's are. */
  var PUB_ERA = D.issuePubEra || null, PUB_ERA_ROWS = D.eras.map(function () { return []; });
  var BAND_OF_ERA = D.eras.map(function () { return -1; });
  D.periods.forEach(function (p, b) { p.eras.forEach(function (e) { BAND_OF_ERA[e] = b; }); });
  var HAS_ALT = false;
  var ARC_I = {}, ARC_FIRST = D.arcs.map(function () { return -1; });
  D.arcs.forEach(function (a, ai) { ARC_I[a.id] = ai; });
  for (var i0 = 0; i0 < N; i0++) {
    var r0 = D.issues[i0], arc0 = D.arcs[r0[2]];
    ID_I[D.ids[i0]] = i0;
    if (ARC_FIRST[r0[2]] === -1) ARC_FIRST[r0[2]] = i0;
    ERA_ROWS[D.issueEra[i0]].push(i0);
    if (PUB_ERA) PUB_ERA_ROWS[PUB_ERA[i0]].push(i0);
    if (r0[6] & FL.ALT) HAS_ALT = true;
    var credited = D.issueWriters[i0].concat(D.issueArtists[i0]).map(function (c) { return D.creators[c].n; }).join(' ');
    W_HAY[i0] = D.issueWriters[i0].map(function (c) { return D.creators[c].n; }).join(' ').toLowerCase();
    A_HAY[i0] = D.issueArtists[i0].map(function (c) { return D.creators[c].n; }).join(' ').toLowerCase();
    CREATORS_HAY[i0] = credited.toLowerCase();
    HAY[i0] = (r0[1] + ' ' + arc0.n + ' ' + (r0[7] || '') + ' ' + credited).toLowerCase();
  }
  var MEDIA_USED = D.media.map(function (m, mi) { return mi; }).filter(function (mi) {
    for (var i = 0; i < N; i++) if (D.issueMedium[i] === mi && !(D.issues[i][6] & INERT)) return true;
    return false;
  });
  function isInert(i) { return !!(D.issues[i][6] & INERT); }
  function mediumOf(i) { return D.media[D.issueMedium[i]] || 'comic'; }
  function labelOf(i, st) { return (LABELS[mediumOf(i)] || LABELS.comic)[st]; }

  /* ======================================================================
     CAPABILITIES — data-driven visibility (decided 4 Oct; CLAUDE.md → UI
     rules). A control or section renders only when the dataset gives it
     something to do. This map, built once from the data (never from settings
     or the skin), decides every case: a missing capability means the control
     is NOT RENDERED, never hidden with CSS. Every new conditional control reads
     it and gets a row in the 9f-visibility suite.
     ====================================================================== */
  function distinct(list) {
    var seen = {}, n = 0;
    list.forEach(function (v) { if (!seen[v]) { seen[v] = 1; n++; } });
    return n;
  }
  function buildHas() {
    var live = [], i, k, pub = false, arcOrd = false;
    for (i = 0; i < N; i++) if (!isInert(i)) live.push(i);
    /* a second order is measured, not declared: it counts only when it would
       actually reorder some era's rows */
    ERA_ROWS.forEach(function (rows) {
      for (k = 1; k < rows.length; k++) {
        if (D.issues[rows[k]][8] < D.issues[rows[k - 1]][8]) pub = true;
        if (D.issues[rows[k]][2] < D.issues[rows[k - 1]][2]) arcOrd = true;
      }
    });
    if (PUB_ERA) pub = true;                 // T-X2: some row is drawn in another era in Publication order
    var some = function (pred) { return live.some(pred); };
    return {
      media: MEDIA_USED.length > 1,          // per-format lines, format filter, progress mode, duration copy, format pill
      presence: some(function (i) { return D.issuePresence[i].length > 0; }),   // appearance chips
      strands: distinct([].concat.apply([], D.arcs.map(function (a) { return a.s; }))) > 1,
      cameos: some(function (i) { return D.issuePresence[i].some(function (p) { return p[1] === 2; }); }),
      /* "Lead" (T2) needs both grades to tell apart: some major and some minor appearances */
      lead: some(function (i) { return D.issuePresence[i].some(function (p) { return p[1] === 0; }); }) &&
            some(function (i) { return D.issuePresence[i].some(function (p) { return p[1] === 1; }); }),
      coreFor: some(function (i) { return D.issueCoreFor[i].length > 0; }),   // per-character CORE (T1)
      place: (D.placed || []).length > 0,    // story placements (T6): the "Placed after …" line
      credits: D.creators.length > 0,        // Creators section, tappable names, "creators" in the search hint
      events: D.issueCompleteOnly.some(Boolean),            // Essential / Complete changes what is in view
      alt: HAS_ALT,
      publication: pub,
      arcOrder: arcOrd,
      bands: D.periods.length > 0,
      eras: D.eras.length > 1,               // era filter, jump bar, newest era first, era pickers, Mark range
      tiers: distinct(live.map(function (i) { return D.issueTier[i]; })) > 1,
      types: distinct(live.map(function (i) { return D.issues[i][3]; })) > 1,
      mandatory: distinct(live.map(function (i) { return D.issues[i][4] ? 1 : 0; })) > 1,
      notes: some(function (i) { return !!D.issues[i][7]; }),                   // notes only, "notes" in the search hint
      reveal: some(function (i) { return !!D.issues[i][7] && !(D.issues[i][6] & (FL.FB | FL.ALT)); }),
      gapNotes: D.issues.some(function (r) { return !!(r[6] & FL.GAPNOTE); }),
      lookup: !!D.franchise.searchUrl,
      skins: (D.franchise.skins || []).length + (D.signature ? 1 : 0) > 1,       // the skin control (the signature skin counts)
      rings: !!D.rings,                      // the Ring colour row (T5): the data offers the rings (franchise.rings)
      sigPaperOff: !!(D.signature && D.signature.paper === false),   // T10: the signature skin switches the Paper row off
      legacy: !!(D.franchise.storage && D.franchise.storage.legacy)
    };
  }
  var HAS = buildHas();
  /* the characters that have core picks (T1): only they scope ★ and Barebones (John, 21 Nov) */
  var HAS_PICKS = {};
  D.issueCoreFor.forEach(function (list) { list.forEach(function (c) { HAS_PICKS[c] = true; }); });
  var ORDERS = ['reading'].concat(HAS.publication ? ['publication'] : [], HAS.arcOrder ? ['arc'] : []);
  /* Story placements (T6; John, 18 and 20 Nov): a row placed after (or before) another issue by a cited
     note. The build draws it there in the reading order, keeping its own date; Publication order keeps it
     at its cover month. In the reading order a line says where it was placed, and its source opens like
     a note. Only a dataset with placements carries D.placed. */
  var PLACED = {};
  (D.placed || []).forEach(function (p) { PLACED[p.i] = p; });
  function placedText(i) {
    var p = PLACED[i];
    return p && settings.order === 'reading' ? 'Placed ' + p.w + ' ' + D.issues[p.t][1] : '';
  }
  /* Table view draws one line per row, so a row's placement line isn't drawn there (a note line is
     hidden there too); the line holds a control, so it is left out, never hidden (50-table). */
  function placedHtml(i) {
    var text = settings.table ? '' : placedText(i);
    return text ? '<p class="placed">' + escapeHtml(text) + ' <button type="button" class="linkbtn placed-src" data-act="note" ' +
      'aria-expanded="false" aria-label="' + escapeAttr('Source: ' + text) + '" data-note="' + escapeAttr(PLACED[i].s) + '">source</button></p>' : '';
  }

  /* ======================================================================
     STORAGE — namespaced per franchise, localStorage with an in-memory
     fallback, writes debounced 400 ms and flushed on pagehide / hidden.
     ====================================================================== */
  var NS = D.franchise.key + ':v3:';
  var LS = (function () {
    try { var s = window.localStorage; s.setItem(NS + 'probe', '1'); s.removeItem(NS + 'probe'); return s; }
    catch (e) { return null; }
  })();
  var MEM = {};
  function readRaw(fullKey) { try { return LS ? LS.getItem(fullKey) : (MEM[fullKey] == null ? null : MEM[fullKey]); } catch (e) { return null; } }
  function load(k, fallback) {
    var v = readRaw(NS + k);
    if (v == null) return fallback;
    try { return JSON.parse(v); } catch (e) { return fallback; }
  }
  var pending = {}, timer = null;
  function flushNow() {
    if (timer) { clearTimeout(timer); timer = null; }
    Object.keys(pending).forEach(function (k) {
      var s = JSON.stringify(pending[k]);
      try { if (LS) LS.setItem(NS + k, s); else MEM[NS + k] = s; } catch (e) { /* quota: keep in memory */ MEM[NS + k] = s; }
      delete pending[k];
    });
  }
  function save(k, v) {
    pending[k] = v;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flushNow, 400);
  }

  function defaultFilters() {
    return { q: '', creator: '', tier: D.tiers.length - 1, unread: false, hideSkip: false, mandatory: false,
             eras: [], types: [], media: [], strands: [], alt: true, notesOnly: false,
             chars: [], appear: 'appearances', role: 'any', creatorExact: false };
  }
  var PERSISTED_FILTERS = ['tier', 'unread', 'hideSkip', 'mandatory', 'eras', 'types', 'media', 'strands', 'alt', 'notesOnly',
                           'chars', 'appear'];
  /* What counts as an appearance (T2): saved by name. "lead" is major only, "appearances" major and minor (the
     default), "cameos" all three. Builds before T2 saved a cameos: true flag, read here as "cameos" and never written. */
  var GRADE_TOP = { lead: 0, appearances: 1, cameos: 2 };
  var progress = load('progress', null) || { marks: {}, bookmarks: [] };
  progress.marks = progress.marks || {};
  progress.bookmarks = progress.bookmarks || [];
  /* Reviews, one per issue (John, 8 Oct; F-3), keyed by row id. Builds before
     8 Oct kept one per arc under 'reviews': that key is read once, by
     upgradeArcReviews() at boot, and never written again, so a rollback to such
     a build finds its reviews as it left them. */
  var REVIEWS_KEY = 'issue-reviews';
  var reviews = load(REVIEWS_KEY, null);
  var reviewsFresh = !reviews || typeof reviews !== 'object';   // no per-issue store yet: the one-time upgrade runs at boot
  if (reviewsFresh) reviews = {};
  var ERA_NAV = ['scroll', 'chips', 'dropdown'];        // era navigation style (XM-8)
  /* LOOK (session 4): the skin and the other look settings. Each one becomes
     a root attribute that styles.css answers with tokens only, so none of
     them can move or hide a control (V-5). Skins come from the data. */
  var SKIN_NAMES = { paper: 'Paper', newsprint: 'Newsprint', pull: 'Pull', night: 'Night' };
  /* the tracker's own signature skin (John, 6 Oct), from config: offered first */
  if (D.signature) SKIN_NAMES.signature = D.signature.name;
  var SKINS = (D.signature ? ['signature'] : []).concat(D.franchise.skins || ['paper']).filter(function (k) { return SKIN_NAMES[k]; });
  /* The frame a skin is drawn on (John, 25 Oct): the shared skins use "x", the
     reference tracker's arrangement; a signature skin uses its own, and "v9" keeps the template's
     arrangement as it was up to v9, exactly (a live tracker's own skin; 47-frame-v9).
     The root carries it as data-frame, and the list remembers which frame it was
     drawn for, so a skin change that crosses frames draws everything again. */
  /* The Paper row (T10; John, 10 Dec: "Ring colour replaces paper for emerald skin only"): a signature skin's data may
     switch it off. While that skin is active the row isn't drawn, the page takes the skin's own paper, and the saved paper
     is kept for the other skins. The one exception to "skins never hide a control": the shared skins never do. */
  function paperOn() { return !(HAS.sigPaperOff && settings.skin === 'signature'); }
  function frameOf(skin) { return skin === 'signature' && D.signature && D.signature.frame === 'v9' ? 'v9' : 'x'; }
  /* A signature skin's regions map (Template #6; John, 10 Dec): its data names the parts it moves and the slot each goes
     to, in order; every part it doesn't name stays in its home slot, where the x frame draws it. Only on the x frame and
     only while that skin is active, so the shared skins keep the x frame exactly. The app moves whole parts into slots
     the template owns: no control is created, removed or hidden, and the capability map still decides which exist.
     Each area's slots, home first, and each part's home slot, in the x frame's order (tools/build.py ARRANGE). */
  var ARR_HOME = {
    chrome: { slots: ['top', 'list'], home: { header: 'top', tabs: 'top', tools: 'list', pins: 'list' } },
    header: { slots: ['below', 'row'], home: { badge: 'below', strapline: 'below', bar: 'below', stats: 'below' } },
    eraBox: { slots: ['top', 'foot', 'side'], home: { name: 'top', years: 'top', count: 'foot', bar: 'foot', left: 'foot' } },
    arcCard: { slots: ['head', 'under'], home: { frac: 'head', info: 'head' } }
  };
  function arrangeOf(skin) { return skin === 'signature' && D.signature && D.signature.arrange && frameOf(skin) === 'x' ? D.signature.arrange : null; }
  /* the layout a skin is drawn in: its frame, and on the x frame whether a map rearranges it */
  function layoutOf(skin) { return arrangeOf(skin) ? 'x+' : frameOf(skin); }
  /* an area's slots under the active map, each {slot: [parts in order]}: the parts the map lists for it, then its unlisted
     home parts in the x frame's order. null when the map leaves the area alone. */
  function slotsOf(area) {
    var A = arrangeOf(settings.skin), m = A && A[area];
    if (!m) return null;
    var def = ARR_HOME[area], out = {}, placed = {};
    def.slots.forEach(function (s) { out[s] = (m[s] || []).slice(); out[s].forEach(function (p) { placed[p] = 1; }); });
    Object.keys(def.home).forEach(function (p) { if (!placed[p]) out[def.home[p]].push(p); });
    return out;
  }
  /* A first visit opens in the skin picked on the old tracker (its saved
     settings, read only, through the data's own map), else the signature
     skin, else the configured default. After that, the last one used. */
  function firstSkin() {
    var lg = D.franchise.storage && D.franchise.storage.legacy, map = lg && lg.skins, old = map ? legacySettings(lg) : null;
    var picked = old && typeof old === 'object' && Object.prototype.hasOwnProperty.call(map.map, old[map.field]) ? map.map[old[map.field]] : null;
    if (SKINS.indexOf(picked) !== -1) return picked;
    if (D.signature) return 'signature';
    return SKINS.indexOf(D.franchise.skin) === -1 ? SKINS[0] : D.franchise.skin;      // default skin from config (T-104)
  }
  /* The old tracker's saved settings, read only, by its format: v2 kept them at prefix + 'settings'; keymap-v1 (T-X1)
     at prefix + 'settings_v1', inside its "settings" object. */
  function legacySettings(lg) {
    var x = lg.format === 'keymap-v1', s = null;
    try { s = JSON.parse(readRaw(lg.prefix + (x ? 'settings_v1' : 'settings')) || 'null'); } catch (e) { s = null; }
    if (x) s = s && typeof s === 'object' ? s.settings : null;
    return s && typeof s === 'object' && !Array.isArray(s) ? s : null;
  }
  var PAPERS = [['default', 'Skin default'], ['warm', 'Warm'], ['grey', 'Grey'], ['rose', 'Rose'], ['mint', 'Mint'], ['sky', 'Sky'],
                ['lilac', 'Lilac']];
  /* RING COLOURS (T5, John, 8 Dec): "Skin default", then seven rings in spectrum order. The stored value is the colour id; the
     label is the tracker's own (franchise.rings) or the plain colour name. An option's accessible name gives both when they
     differ ("<label> (green)"). styles.css owns the colours, so a ring changes tokens only. */
  var RING_IDS = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];
  var RING_COLOUR = { red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green', blue: 'Blue', indigo: 'Indigo', violet: 'Violet' };
  function ringLabel(id) { return id === 'default' ? 'Skin default' : (D.rings && D.rings.labels && D.rings.labels[id]) || RING_COLOUR[id]; }
  function ringName(id) {
    var l = ringLabel(id);
    return id === 'default' || l.toLowerCase() === id ? l : l + ' (' + id + ')';
  }
  var LOOK = [   // [setting, root attribute, label, options, default]
    ['eraHues', 'eras', 'Era colours', [['split', 'One per era'], ['mono', 'One colour']], 'split'],
    ['textSize', 'text', 'Text size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], 'm'],
    ['density', 'density', 'Density', [['compact', 'Compact'], ['normal', 'Normal'], ['roomy', 'Roomy']], 'normal'],
    ['tap', 'tap', 'Button size', [['compact', 'Compact'], ['standard', 'Standard'], ['large', 'Large']], 'standard'],
    ['marks', 'marks', 'Marks', [['box', 'Box'], ['dot', 'Dot'], ['tick', 'Tick and cross']], 'box']
  ];
  function lookOf(k) { return LOOK.filter(function (l) { return l[0] === k; })[0]; }
  function lookOk(l, v) { return l[3].some(function (o) { return o[0] === v; }); }
  /* the x frame's Box is the reference tracker's checkbox: empty while unread, ― when skipped (its outline dashed) */
  var X_BOX = { unread: '', reading: '◐', read: '✓', skip: '―' };
  function glyph(st) {
    var g = GLYPHS[settings.marks] ? settings.marks : 'box';
    return (g === 'box' && frameOf(settings.skin) === 'x' ? X_BOX : GLYPHS[g])[st];
  }
  /* ONE settings store. Defaults are filled in here and nowhere else, so a
     restored snapshot or an imported backup gets exactly the same treatment. */
  function withDefaults(s) {
    s = s && typeof s === 'object' ? s : {};
    s.v = 3;
    s.pace = s.pace || { minutes: 15, weekly: 12 };
    s.order = s.order || 'reading';
    s.events = s.events || 'essential';
    s.panelOpen = Array.isArray(s.panelOpen) ? s.panelOpen : [];
    s.settingsOpen = Array.isArray(s.settingsOpen) ? s.settingsOpen : [];   // Settings sections: all collapsed by default
    s.tab = s.tab || 'list';
    s.progressMode = s.progressMode || 'combined';
    s.refreshEvery = s.refreshEvery || 'quarter';
    s.skin = SKINS.indexOf(s.skin) === -1 ? firstSkin() : s.skin;
    /* the mini bar: on by default on the v9 frame (v2), off on the x frame, as the reference tracker's (John, 24 Oct) */
    [['showJump', true], ['badges', true], ['combo', false], ['rev', false], ['reveal', false], ['gapNotes', true],
     ['swipe', false], ['press', false], ['mini', frameOf(s.skin) === 'v9'], ['banner', false], ['table', false]].forEach(function (d) {   // gestures off (3 Oct); banner and table off (v2)
      if (typeof s[d[0]] !== 'boolean') s[d[0]] = d[1];
    });
    s.eraNav = ERA_NAV.indexOf(s.eraNav) === -1 ? 'scroll' : s.eraNav;
    s.layout = s.layout === 'rows' ? 'rows' : 'arcs';
    // an order or view the data doesn't offer is never applied invisibly
    s.order = ORDERS.indexOf(s.order) === -1 ? 'reading' : s.order;
    s.events = s.events === 'complete' && HAS.events ? 'complete' : 'essential';
    s.presets = Array.isArray(s.presets) ? s.presets : [];
    s.paper = PAPERS.some(function (p) { return p[0] === s.paper; }) ? s.paper : 'default';
    /* a ring the data doesn't offer, or a save from before T5 with none, is "Skin default" (John, 8 Dec) */
    s.ring = HAS.rings && RING_IDS.indexOf(s.ring) !== -1 ? s.ring : 'default';
    LOOK.forEach(function (l) { if (!lookOk(l, s[l[0]])) s[l[0]] = l[4]; });
    if (typeof s.dys !== 'boolean') s.dys = false;
    return s;
  }
  var settings = withDefaults(load('settings', null));
  var F = defaultFilters();
  /* Multi-select filters are stored by id/name, never by index: a dataset
     update that inserts an era or a strand must not shift saved filters onto
     the wrong ones. Names that no longer exist are dropped. */
  var FILTER_VOCAB = {
    eras: D.eras.map(function (e) { return e.id; }), types: D.types, media: D.media, strands: D.strands, chars: D.characters,
    tier: D.tiers
  };
  function toNames(k, list) { return list.map(function (i) { return FILTER_VOCAB[k][i]; }); }
  function toIdx(k, list) {
    return (Array.isArray(list) ? list : []).map(function (n) { return FILTER_VOCAB[k].indexOf(n); })
      .filter(function (i) { return i !== -1; });
  }
  /* A saved filter whose control isn't offered (data-driven visibility) is
     ignored: nothing can filter through a control you can't see. */
  var FILTER_CAP = { tier: 'tiers', types: 'types', media: 'media', strands: 'strands', chars: 'presence',
                     alt: 'alt', mandatory: 'mandatory', notesOnly: 'notes', eras: 'eras' };
  function filtersFromSettings() {
    var saved = settings.filters || {};
    F = defaultFilters();
    PERSISTED_FILTERS.forEach(function (k) {
      if (saved[k] === undefined || (FILTER_CAP[k] && !HAS[FILTER_CAP[k]])) return;
      if (k === 'tier') { var ti = D.tiers.indexOf(saved.tier); if (ti !== -1) F.tier = ti; }
      else if (k === 'appear') { if (appearOffered(saved.appear)) F.appear = saved.appear; }
      else if (FILTER_VOCAB[k]) F[k] = toIdx(k, saved[k]);
      else F[k] = !!saved[k];
    });
    if (saved.appear === undefined && saved.cameos === true && appearOffered('cameos')) F.appear = 'cameos';   // a save from before T2
  }
  /* a saved choice for a control that isn't offered is ignored (data-driven visibility) */
  function appearOffered(v) {
    return v === 'appearances' || (v === 'lead' && HAS.presence && HAS.lead) || (v === 'cameos' && HAS.presence && HAS.cameos);
  }
  filtersFromSettings();
  function saveSettings() {
    settings.filters = {};
    PERSISTED_FILTERS.forEach(function (k) {
      settings.filters[k] = k === 'tier' ? D.tiers[F.tier] : (FILTER_VOCAB[k] ? toNames(k, F[k]) : F[k]);
    });
    save('settings', settings);
  }
  function saveProgress() { save('progress', progress); }

  function stateOf(i) { return progress.marks[D.ids[i]] || 'unread'; }
  function inView(i) { return settings.events === 'complete' || !D.issueCompleteOnly[i]; }

  /* ======================================================================
     MIGRATION — read the previous version's progress. STRICTLY READ-ONLY:
     the old keys are never written, moved or deleted (the -archive copy of
     the old site shares this origin and keeps using them). Runs once; the
     re-run (Settings, session 3) only fills gaps and never overwrites a v3
     mark, bookmark or review.
     ====================================================================== */
  var LEGACY_READERS = {
    v2: function (prefix) {
      var out = { marks: {}, bookmarks: [], reviews: {} };
      var p = null, rv = null;
      try { p = JSON.parse(readRaw(prefix + 'progress') || 'null'); } catch (e) { p = null; }
      try { rv = JSON.parse(readRaw(prefix + 'reviews') || 'null'); } catch (e) { rv = null; }
      if (p && typeof p === 'object') {
        if (p.p && typeof p.p === 'object') { out.marks = p.p; out.bookmarks = Array.isArray(p.b) ? p.b : []; }
        else if (!Array.isArray(p)) out.marks = p;              // oldest v2: a bare {key: state} map
      }
      if (rv && typeof rv === 'object') out.reviews = rv;
      return out;
    },
    /* An old tracker with its own keys (T-X1; John, 16 Dec): <prefix>progress_v1 holds {progress: {oldKey: "read" |
       "skip"}, bookmarks: {oldKey: true}}, and <prefix>reviews_v1 one review per arc, {oldArcKey: {stars, text}}. Its keys
       are its own (era || title, say); the data's legacy map (D.legacy) takes them to rows. */
    'keymap-v1': function (prefix) {
      var out = { marks: {}, bookmarks: [], reviews: {}, arcReviews: {} };
      var p = null, rv = null, obj = function (o) { return o && typeof o === 'object' && !Array.isArray(o); };
      try { p = JSON.parse(readRaw(prefix + 'progress_v1') || 'null'); } catch (e) { p = null; }
      try { rv = JSON.parse(readRaw(prefix + 'reviews_v1') || 'null'); } catch (e) { rv = null; }
      if (obj(p)) {
        if (obj(p.progress)) out.marks = p.progress;
        if (obj(p.bookmarks)) out.bookmarks = Object.keys(p.bookmarks).filter(function (k) { return p.bookmarks[k] === true; });
      }
      if (obj(rv)) Object.keys(rv).forEach(function (k) {
        var r = rv[k];
        if (obj(r)) out.arcReviews[k] = { r: Math.max(0, Math.min(5, Math.round(+r.stars) || 0)), t: String(r.text || '') };
      });
      return out;
    }
  };
  /* An old key's rows: through the data's legacy map when the format has one (one old key may sit on several rows,
     a bundle split into its issues), else the old key is the row's id. */
  function legacyRows(k) {
    if (D.legacy && D.legacy.k) return D.legacy.k[k] || [];
    var i = ID_I[String(k)];
    return i === undefined ? [] : [i];
  }
  function importLegacy() {
    var cfg = D.franchise.storage && D.franchise.storage.legacy;
    var res = { marks: 0, bookmarks: 0, reviews: 0, unmatchedMarks: 0, unmatchedReviews: 0 };
    if (!cfg || !LEGACY_READERS[cfg.format]) return res;
    var old = LEGACY_READERS[cfg.format](cfg.prefix);
    Object.keys(old.marks).forEach(function (k) {
      var st = old.marks[k], rows = legacyRows(k);
      if (CYCLE.indexOf(st) < 1) return;
      if (!rows.length) { res.unmatchedMarks++; return; }
      rows.forEach(function (i) {                              // a split bundle's mark reaches every issue in it
        var id = D.ids[i];
        if (progress.marks[id]) return;                        // never overwrite a v3 mark
        progress.marks[id] = st; res.marks++;
      });
    });
    old.bookmarks.forEach(function (k) {
      var rows = legacyRows(k), id = rows.length ? D.ids[rows[0]] : null;   // a bookmark is a place: its first row
      if (id !== null && progress.bookmarks.indexOf(id) === -1) { progress.bookmarks.push(id); res.bookmarks++; }
    });
    var unmatched = load('legacy-unmatched', null) || { reviews: {} };
    Object.keys(old.reviews).forEach(function (k) {             // per issue, exactly as the old tracker kept them
      var r = old.reviews[k] || {}, id = String(k), i = ID_I[id];
      if (!(+r.r) && !r.t) return;
      if (i === undefined || isInert(i)) {                     // kept, never silently dropped
        if (!unmatched.reviews[k]) { unmatched.reviews[k] = r; res.unmatchedReviews++; }
        return;
      }
      if (reviews[id]) return;                                 // never overwrite a v3 review
      reviews[id] = { r: +r.r || 0, t: String(r.t || '') }; res.reviews++;
    });
    Object.keys(old.arcReviews || {}).forEach(function (k) {   // one per old arc (keymap-v1): onto the arc's first row
      var r = old.arcReviews[k], i = D.legacy && D.legacy.a ? D.legacy.a[k] : undefined;
      if (!r.r && !r.t) return;
      if (i === undefined || isInert(i)) {                     // kept, never silently dropped
        if (!unmatched.reviews[k]) { unmatched.reviews[k] = r; res.unmatchedReviews++; }
        return;
      }
      if (reviews[D.ids[i]]) return;                           // never overwrite a v3 review
      reviews[D.ids[i]] = { r: r.r, t: r.t }; res.reviews++;
    });
    if (res.unmatchedReviews) save('legacy-unmatched', unmatched);
    if (res.marks || res.bookmarks) saveProgress();
    if (res.reviews) save(REVIEWS_KEY, reviews);
    return res;
  }
  /* The one-time upgrade from per-arc reviews (builds before 8 Oct), as John
     decided (8 Oct). Those builds' migration merged each old per-issue review
     into its arc (best stars, texts joined in key order). The old keys were
     never written, so that merge is computed again, step for step, and
     compared with each arc review:
     - equal: the migration made it and nobody touched it. It is replaced by
       the old per-issue originals, exactly;
     - no old reviews behind it: the person wrote it. It moves to the arc's
       first issue;
     - different: migrated, then edited. The originals are restored and the
       edited review is kept on the arc's first issue (after any original
       there, with its stars as the latest choice);
     - gone although the merge would have made one: deleted. It stays deleted.
     An arc review this list has no arc for is kept with the unmatched ones. */
  function firstRowOfArc(a) {
    for (var i = ARC_FIRST[a]; i >= 0 && i < N; i++) if (D.issues[i][2] === a && !isInert(i)) return i;
    return -1;
  }
  function putReview(id, rv, latest) {
    var r = +rv.r || 0, t = String(rv.t || ''), have = reviews[id];
    if (!have) { reviews[id] = { r: r, t: t }; return; }
    if (have.r === r && have.t === t) return;
    reviews[id] = { r: latest && r ? r : (have.r || r), t: [have.t, t].filter(Boolean).join('\n\n') };
  }
  function upgradeArcReviews() {
    var arcRv = load('reviews', null);
    if (!arcRv || typeof arcRv !== 'object' || Array.isArray(arcRv)) return null;
    var res = { restored: 0, moved: 0, edited: 0, deleted: 0, kept: 0 };
    var cfg = D.franchise.storage && D.franchise.storage.legacy;
    var old = cfg && LEGACY_READERS[cfg.format] ? LEGACY_READERS[cfg.format](cfg.prefix).reviews : {};
    var merged = {}, originals = {};
    Object.keys(old).forEach(function (k) {                     // the old migration, step for step
      var r = old[k] || {}, i = ID_I[String(k)];
      if (i === undefined) return;
      var arcId = D.arcs[D.issues[i][2]].id, cur = merged[arcId] || { r: 0, t: '' };
      cur.r = Math.max(cur.r, +r.r || 0);
      cur.t = [cur.t, r.t || ''].filter(Boolean).join('\n\n');
      merged[arcId] = cur;
      if ((+r.r || r.t) && !isInert(i)) (originals[arcId] = originals[arcId] || []).push([String(k), r]);
    });
    var unmatched = load('legacy-unmatched', null) || { reviews: {} }, unmatchedNew = 0;
    var arcs = Object.keys(arcRv).concat(Object.keys(merged).filter(function (k) { return !(k in arcRv); }));
    arcs.forEach(function (arcId) {
      var cur = arcRv[arcId], mig = merged[arcId], a = ARC_I[arcId];
      if (cur && (typeof cur !== 'object' || (!(+cur.r) && !cur.t))) cur = null;
      if (!cur) { if (mig) res.deleted++; return; }
      var first = a === undefined ? -1 : firstRowOfArc(a);
      if (first < 0) {
        if (!unmatched.reviews[arcId]) { unmatched.reviews[arcId] = cur; unmatchedNew++; }
        res.kept++; return;
      }
      var same = !!mig && (+cur.r || 0) === mig.r && String(cur.t || '') === mig.t;
      if (mig) (originals[arcId] || []).forEach(function (o) { putReview(o[0], o[1], false); res.restored++; });
      if (same) return;
      putReview(D.ids[first], cur, true);
      if (mig) res.edited++; else res.moved++;
    });
    if (unmatchedNew) save('legacy-unmatched', unmatched);
    return res;
  }
  function upgradeSummary(res) {
    if (!res) return '';
    var bits = [];
    if (res.restored) bits.push(res.restored + ' brought back exactly as they were before');
    var mv = res.moved + res.edited;
    if (mv) bits.push(mv + (mv === 1 ? ' moved to the first issue of its arc' : ' moved to the first issue of their arcs'));
    return bits.length ? 'Reviews now belong to issues: ' + bits.join(', ') + '.' : '';
  }
  function legacySummary(res) {
    var bits = [];
    if (res.marks) bits.push(res.marks + ' mark' + (res.marks === 1 ? '' : 's'));
    if (res.bookmarks) bits.push(res.bookmarks + ' bookmark' + (res.bookmarks === 1 ? '' : 's'));
    if (res.reviews) bits.push(res.reviews + ' review' + (res.reviews === 1 ? '' : 's'));
    var msg = bits.length ? 'Brought over ' + bits.join(', ') + ' from the previous version.' : '';
    if (res.unmatchedReviews) msg += ' ' + res.unmatchedReviews + ' review' + (res.unmatchedReviews === 1 ? '' : 's') +
      ' could not be matched to an arc (kept, not lost).';
    return msg.trim();
  }

  /* ======================================================================
     FILTERS
     ====================================================================== */
  /* Three kinds of filter (decided 2 Oct):
     - PLAN   (depth tier, mandatory only, hide skipped, ALT, format; Essential/Complete):
              progress, time left and finish-by ALWAYS follow these.
     - BROWSE (search, creator, era, type, character strand, appearances): while any is
              active, banners and header count only that view, marked "filtered".
     - DISPLAY-ONLY (unread only, notes only, order): never change any number.
       Notes only is the feel-reference build's "landmarks only": its landmark notes are the row note. */
  function browsing() {
    return !!(F.q || F.creator || F.eras.length || F.types.length || F.strands.length || F.chars.length);
  }
  function narrowing() {
    return !!(browsing() || F.tier < D.tiers.length - 1 || F.media.length || F.unread || F.hideSkip || F.mandatory || !F.alt ||
              F.notesOnly);
  }
  function planOk(i) {
    var r = D.issues[i];
    if (!inView(i)) return false;
    if (!F.alt && (r[6] & FL.ALT)) return false;
    if (isInert(i)) return true;
    if (!tierOk(i, F.tier)) return false;
    if (F.mandatory && !r[4]) return false;
    if (F.hideSkip && stateOf(i) === 'skip') return false;
    if (F.media.length && F.media.indexOf(D.issueMedium[i]) === -1) return false;
    return true;
  }
  function browseOk(i) {
    var r = D.issues[i];
    if (F.eras.length && F.eras.indexOf(eraOf(i)) === -1) return false;
    if (F.strands.length && !D.arcs[r[2]].s.some(function (s) { return F.strands.indexOf(s) !== -1; })) return false;
    if (isInert(i)) return true;
    if (F.q && HAY[i].indexOf(F.q.toLowerCase()) === -1) return false;
    if (F.creator && !creatorOk(i)) return false;
    if (F.types.length && F.types.indexOf(r[3]) === -1) return false;
    if (F.chars.length && !presenceOk(i)) return false;
    return true;
  }
  /* Creators (CR-7/CR-8): a picked or tapped name matches exactly through the
     build's creator index; typed text matches as a substring. The role switch
     narrows either to writers or to artists. */
  function creatorOk(i) {
    if (F.creatorExact && CREATOR_I[F.creator] !== undefined) {
      var ci = CREATOR_I[F.creator];
      return (F.role !== 'a' && D.issueWriters[i].indexOf(ci) !== -1) || (F.role !== 'w' && D.issueArtists[i].indexOf(ci) !== -1);
    }
    var hay = F.role === 'w' ? W_HAY[i] : F.role === 'a' ? A_HAY[i] : CREATORS_HAY[i];
    return hay.indexOf(F.creator.toLowerCase()) !== -1;
  }
  /* Appearances (V-11, FP-5; T2): by default major or minor; "Lead" narrows to major, "Including cameos" adds cameos. */
  function presenceOk(i) {
    var top = GRADE_TOP[F.appear];
    return D.issuePresence[i].some(function (p) { return F.chars.indexOf(p[0]) !== -1 && p[1] <= top; });
  }
  /* Per-character CORE (T1): with a character chosen, the core star and the narrowest depth (Barebones, the core
     path) follow the chosen characters' picks (several chips combine as OR). With none chosen, the overall core.
     - Only chosen characters who have picks count; if none of them has any, ★ and Barebones are the overall core,
       as with no character chosen (John, 21 Nov).
     - A chosen character's pick shows at every depth, so the depths still nest: Barebones ⊆ Essential ⊆ Everything
       (John, 21 Nov). */
  function pickChars() { return F.chars.filter(function (c) { return HAS_PICKS[c]; }); }
  function scopedCore() { return HAS.coreFor && pickChars().length > 0; }
  function coreForChosen(i) {
    var cs = pickChars();
    return D.issueCoreFor[i].some(function (c) { return cs.indexOf(c) !== -1; });
  }
  function isCore(i) { return scopedCore() ? coreForChosen(i) : !!D.issues[i][5]; }
  function tierOk(i, ti) {
    if (!scopedCore()) return D.issueTier[i] <= ti;
    if (coreForChosen(i)) return true;                          // a chosen character's pick: every depth
    return ti > 0 && D.issueTier[i] <= ti;                      // Barebones is the picks alone
  }
  /* What the list shows: plan + browse + display-only. */
  function matches(i) {
    if (!planOk(i) || !browseOk(i)) return false;
    if (isInert(i)) return !narrowing();                       // notes never count as a match
    var st = stateOf(i);
    if (F.unread && (st === 'read' || st === 'skip')) return false;
    if (F.notesOnly && !D.issues[i][7]) return false;
    return true;
  }

  /* ======================================================================
     STATS AND PACE — banners and header count the PLAN always and the
     BROWSE view while one is active; display-only filters never count.
     ====================================================================== */
  /* cl: remaining rows timed by minutes per issue (comics); fm: the fixed
     minutes of remaining shows and games; ut: remaining rows with no duration. */
  function blank() { return { total: 0, read: 0, skip: 0, cl: 0, fm: 0, ut: 0 }; }
  function computeStats() {
    var s = { all: blank(), era: D.eras.map(blank), band: D.periods.map(blank), med: D.media.map(blank) }, br = browsing();
    for (var i = 0; i < N; i++) {
      if (isInert(i) || !planOk(i) || (br && !browseOk(i))) continue;
      var st = stateOf(i), e = eraOf(i), b = BAND_OF_ERA[e], du = D.issueDuration[i];
      [s.all, s.era[e], b >= 0 ? s.band[b] : null, s.med[D.issueMedium[i]]].forEach(function (t) {
        if (!t) return;
        t.total++;
        if (st === 'read') t.read++;
        else if (st === 'skip') t.skip++;
        else if (du === 0) t.cl++;
        else if (du > 0) t.fm += du;
        else t.ut++;
      });
    }
    return s;
  }
  function remaining(t) { return t.total - t.read - t.skip; }       // unread + reading, never skipped
  function goal(t) { return t.total - t.skip; }
  function paceMinutes() { return settings.pace.minutes || 15; }
  function minutesLeft(t) { return t.cl * paceMinutes() + t.fm; }  // untimed rows add nothing
  function timeLeft(t) {
    var mins = minutesLeft(t);
    if (mins < 60) return { mins: mins, text: mins + 'm' };
    var hrs = mins / 60;
    if (hrs < 24) return { mins: mins, text: Math.round(hrs) + 'h' };
    return { mins: mins, text: (Math.round(hrs / 24 * 10) / 10) + 'd' };
  }
  /* Cumulative: "if you keep reading in order, you'll finish this band by…" —
     the minutes left in this unit plus every unit before it in reading order. */
  function finishBy(cumMinutes) {
    var weeks = cumMinutes / ((settings.pace.weekly || 12) * paceMinutes());
    var d = new Date(Date.now() + weeks * 7 * DAY);
    return { iso: d.toISOString().slice(0, 10), weeks: weeks,
             text: d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) };
  }

  /* ======================================================================
     RENDER — string templates only
     ====================================================================== */
  var open = { b: {}, e: {}, a: {} };   // session-only: never persisted (a: the x frame's arc cards, 'era:arc:n')
  var rendered = {};                     // era index -> body rendered
  var wasNarrowing = false;              // leaving a search/filter returns to the collapsed landing
  var expandMatches = false;             // only a change made during THIS visit auto-expands matches;
                                         // every boot lands collapsed, whatever filters were saved

  /* "+N untimed": remaining rows with no duration add nothing to the figures,
     so the gap is shown instead of an invented number. */
  function untimedHtml(t, cls) {
    return t.ut ? '<span class="' + cls + '" data-untimed="' + t.ut + '" title="' + t.ut + ' left with no length in the data, so not in the time left">+' +
      t.ut + ' untimed</span>' : '';
  }
  function leftHtml(t, cls, word) {
    if (remaining(t) === t.ut) return '';                            // only untimed rows left: no "0m left"
    var left = timeLeft(t);
    return '<span class="' + cls + '" data-left-min="' + left.mins + '">' + left.text + ' ' + (word || 'left') + '</span>';
  }
  function statsHtml(t, finish) {
    var g = goal(t), done = remaining(t) === 0 && t.total > 0;
    return '<span class="bstats">' +
      '<span class="bcount">' + t.read + ' / ' + g + ' read' + (t.skip ? ' · ' + t.skip + ' skipped' : '') + '</span>' +
      (browsing() ? '<span class="bfiltered">filtered</span>' : '') +
      (done ? '<span class="bdone" aria-label="complete">✓</span>'
            : leftHtml(t, 'bleft') + untimedHtml(t, 'buntimed') +
              (finish ? '<span class="bfinish" data-finish="' + finish.iso + '" data-weeks="' + finish.weeks + '">finish by ' + escapeHtml(finish.text) + '</span>' : '')) +
      '</span><progress class="bar" max="' + (g || 1) + '" value="' + t.read + '" aria-label="progress"></progress>';
  }

  /* The x frame's era strip, the reference tracker's: the count, the bar, the time
     left (or ✓). An era's finish-by date moves to the first line of its open body
     (John, 24 Oct); band heads keep theirs. */
  function eraFigs(t) {                  // the strip's three parts, each whole (a skin's map may move any of them; Template #6)
    var g = goal(t), done = remaining(t) === 0 && t.total > 0;
    return {
      count: '<span class="bstats"><span class="bcount">' + t.read + '/' + g + ' read' + (t.skip ? ' · ' + t.skip + ' skipped' : '') + '</span>' +
        (browsing() ? '<span class="bfiltered">filtered</span>' : '') + '</span>',
      bar: '<progress class="bar" max="' + (g || 1) + '" value="' + t.read + '" aria-label="progress"></progress>',
      left: '<span class="bstats bend">' + (done ? '<span class="bdone" aria-label="complete">✓</span>' : leftHtml(t, 'bleft') + untimedHtml(t, 'buntimed')) + '</span>'
    };
  }
  function eraFootHtml(t) {
    var p = eraFigs(t);
    return '<span class="bfoot">' + p.count + p.bar + p.left + '</span>';
  }
  /* An era box under a skin's map (Template #6): the name line, the column at the right and the strip, each holding its
     parts in the map's order; a slot left empty isn't drawn. Its era head redraws it whole after a mark (refreshStats). */
  function eraHeadArranged(e, t, es) {
    var era = D.eras[e], p = eraFigs(t);
    p.name = '<span class="bname" data-n="' + padN(e + 1, ERA_W) + '">' + escapeHtml(era.name) + '</span>';
    p.years = era.years ? '<span class="byears">' + escapeHtml(era.years) + '</span>' : '';
    var slot = function (s, cls) { var h = es[s].map(function (k) { return p[k]; }).join(''); return h ? '<span class="' + cls + '">' + h + '</span>' : ''; };
    return slot('top', 'bhead') + slot('side', 'bside') + slot('foot', 'bfoot');
  }
  var eraFin = {};                       // each top-level era's finish-by date (none inside bands), for its body's first line
  function eraFinishHtml(e) {
    var f = frameOf(settings.skin) === 'x' && eraFin[e];
    return f ? '<p class="bfinish efinish" data-finish="' + f.iso + '" data-weeks="' + f.weeks + '">finish by ' + escapeHtml(f.text) + '</p>' : '';
  }

  function topUnits() { return HAS.bands ? D.periods.map(function (p, b) { return b; }) : D.eras.map(function (e, i) { return i; }); }
  function finishMap(S) {
    var out = {}, cum = 0;
    topUnits().forEach(function (u) {
      var t = HAS.bands ? S.band[u] : S.era[u];
      cum += minutesLeft(t);
      out[u] = remaining(t) === 0 ? null : finishBy(cum);
    });
    return out;
  }

  function renderHeader(S) {
    var t = S.all, done = remaining(t) === 0;
    var fin = done ? null : finishBy(minutesLeft(t));
    var finHtml = done ? '' : '<span class="pfinish" data-finish="' + fin.iso + '" data-weeks="' + fin.weeks + '">finish by ' + escapeHtml(fin.text) + '</span>';
    var parts = [['pbar', '<progress class="bar pbar" max="' + (goal(t) || 1) + '" value="' + t.read + '" aria-label="Reading progress"></progress>'],
      ['pstats', '<p class="pstats"><span class="pcount">' + t.read + ' / ' + goal(t) + ' read' +
      (t.skip ? ' · ' + t.skip + ' skipped' : '') + '</span>' +
      (browsing() ? '<span class="pfiltered" title="Counting only what your search or browse filters show">filtered view</span>' : '') +
      /* the x frame (John, 24 Oct): the count on the left; on the right the plan's finish-by date, then the
         time remaining at the edge, as the reference tracker's. The v9 frame keeps its order. */
      (done ? '<span class="pdone">All caught up ✓</span>'
            : frameOf(settings.skin) === 'x' ? '<span class="pright">' + finHtml + leftHtml(t, 'pleft', 'remaining') + untimedHtml(t, 'puntimed') + '</span>'
            : leftHtml(t, 'pleft') + untimedHtml(t, 'puntimed') + finHtml) + '</p>']];
    /* a part a skin's map moved out of #pprog (Template #6) is redrawn where it sits, so it is never drawn twice; on
       the x frame nothing has moved and #pprog gets exactly what it always did */
    var home = '';
    parts.forEach(function (p) { var old = $('#phead .hslot > .' + p[0]); if (old) old.outerHTML = p[1]; else home += p[1]; });
    $('#pprog').innerHTML = home +
      (perFormat() ? '<ul class="pmedia">' + MEDIA_USED.map(function (m) {
        var x = S.med[m];
        return '<li class="pmed" data-m="' + m + '"><span class="pmed-name">' + escapeHtml(mediumLabel(m)) + '</span>' +
          '<span class="pmed-count">' + x.read + ' / ' + goal(x) + '</span>' +
          (remaining(x) === 0 ? (x.total ? '<span class="pdone">✓</span>' : '') : leftHtml(x, 'pmed-left') + untimedHtml(x, 'puntimed')) +
          '<progress class="bar" max="' + (goal(x) || 1) + '" value="' + x.read + '" aria-label="' + escapeAttr(mediumLabel(m)) + ' progress"></progress></li>';
      }).join('') + '</ul>' : '');
    if (activeTab === 'settings') { var po = $('#paceOut'); if (po) po.innerHTML = paceReadout(S); }
    renderBanner(S);
  }
  /* Under the tab bar (step 6 makes them sticky): the mini progress bar (F-17,
     on by default) and the persistent banner (F-16, off by default). The
     banner is one compact line, or one per format when progress is per format
     (which the data must offer); the same figures as the header. */
  function bannerLine(t, m) {
    var verb = m == null ? 'read' : (LABELS[D.media[m]] || LABELS.comic).read.toLowerCase();
    return '<div class="pbl"' + (m == null ? '' : ' data-m="' + m + '"') + '>' +
      (m == null ? '' : '<span class="pbl-name">' + escapeHtml(mediumLabel(m)) + '</span>') +
      '<span class="pbl-count">' + t.read + ' / ' + goal(t) + ' ' + verb + '</span>' +
      (remaining(t) === 0 ? (t.total ? '<span class="pdone">✓</span>' : '') : leftHtml(t, 'pbl-left') + untimedHtml(t, 'puntimed')) +
      '<progress class="bar" max="' + (goal(t) || 1) + '" value="' + t.read + '" aria-label="' + escapeAttr((m == null ? 'Overall' : mediumLabel(m)) + ' progress') + '"></progress></div>';
  }
  function renderBanner(S) {
    var t = S.all;
    $('#mini').hidden = !settings.mini;
    $('#miniBar').max = goal(t) || 1;
    $('#miniBar').value = t.read;
    $('#pbanner').hidden = !settings.banner;
    $('#pbannerIn').innerHTML = !settings.banner ? '' : perFormat()
      ? MEDIA_USED.map(function (m) { return bannerLine(S.med[m], m); }).join('')
      : bannerLine(t, null);
  }
  /* Progress mode (S-19): one combined line, or one line per format as well.
     Offered only when the data really mixes formats. */
  function perFormat() { return settings.progressMode === 'medium' && HAS.media; }

  /* The era a row is drawn in, and an era's rows, in the order shown: in Publication order with issuePubEra (T-X2),
     the era it was published in; otherwise its story era. The list, its counts and filters, the bulk marks and the
     jumps go by these. The Reading tab, the reviews and the Reading card's era keep the story era. */
  function pubEras() { return !!PUB_ERA && settings.order === 'publication'; }
  function eraOf(i) { return pubEras() ? PUB_ERA[i] : D.issueEra[i]; }
  function eraRows(e) { return pubEras() ? PUB_ERA_ROWS[e] : ERA_ROWS[e]; }
  function orderedEraRows(e, story) {
    var rows = (story ? ERA_ROWS[e] : eraRows(e)).slice();
    if (settings.order === 'publication') rows.sort(function (a, b) { return D.issues[a][8] - D.issues[b][8]; });
    else if (settings.order === 'arc') rows.sort(function (a, b) { return (D.issues[a][2] - D.issues[b][2]) || (a - b); });
    return rows;
  }

  /* Credits on arc heads: every name is a button that filters to that
     creator's work, matched exactly through the creator index (CR-8). */
  function creditsHtml(i) {
    var nameBtn = function (c) {
      var n = D.creators[c].n;
      return '<button type="button" class="cname" data-act="creator" data-n="' + escapeAttr(n) + '" aria-label="Show work by ' + escapeAttr(n) + '">' +
        escapeHtml(n) + '</button>';
    };
    var w = D.issueWriters[i], a = D.issueArtists[i], bits = [];
    if (w.length) bits.push('Writer' + (w.length > 1 ? 's' : '') + ': ' + w.map(nameBtn).join(', '));
    if (a.length) bits.push('Art: ' + a.map(nameBtn).join(', '));
    return bits.join(' · ');
  }
  /* Essential / Complete (V-10): in Essential view an event's heading says
     what the Complete view would add, and switches to it when tapped. */
  function eventNote(a) {
    return ARC_NOTES[a].map(function (k) {
      var ev = D.events[k];
      if (!ev.adds) return '';
      var n = ev.adds + ' issue' + (ev.adds === 1 ? '' : 's'), who = ev.arc === a ? '' : escapeHtml(ev.name) + ': ';
      return settings.events === 'essential'
        ? '<p class="evnote"><button type="button" class="linkbtn" data-act="f" data-k="events" data-v="complete">' + who + 'Complete view adds ' + n + '</button></p>'
        : '<p class="evnote">' + who + 'Complete view: ' + n + ' more than Essential</p>';
    }).join('');
  }

  /* reading positions for a skin's decorations (content: attr(data-n)), zero-padded
     so a monospace column lines up: rows to the list's width, eras to two digits */
  var ROW_W = Math.max(2, String(N).length), ERA_W = Math.max(2, String(D.eras.length).length);
  function padN(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }
  function rowHtml(i) {
    if (frameOf(settings.skin) === 'x') return xRowHtml(i);
    var r = D.issues[i], flags = r[6], id = D.ids[i];
    if (flags & INERT) {
      return '<div class="row inert" data-i="' + i + '" data-n="' + padN(i + 1, ROW_W) + '" data-id="' + escapeAttr(id) + '">' +
        '<span class="mark-inert" aria-hidden="true">' + (flags & FL.RENUM ? '⟳' : '↷') + '</span>' +
        '<span class="title">' + escapeHtml(r[1]) + '</span>' +
        (r[7] ? '<p class="subnote">' + escapeHtml(r[7]) + '</p>' : '') + '</div>';
    }
    var st = stateOf(i), bm = progress.bookmarks.indexOf(id) !== -1;
    var badges = '';
    if (isCore(i)) badges += '<span class="b core">★<span class="b-t"> core</span></span>';
    if (flags & FL.FB) badges += '<button type="button" class="b note" data-act="note" aria-expanded="false" aria-label="Flashback note" data-note="' +
      escapeAttr(r[7] || 'Published later than it reads: this story fills in earlier events.') + '">↺<span class="b-t"> flashback</span></button>';
    if (flags & FL.ALT) badges += '<button type="button" class="b note" data-act="note" aria-expanded="false" data-note="' +
      escapeAttr(r[7] || 'A separate continuity from the main line.') + '">alt</button>';
    badges += '<button type="button" class="b bm" data-act="bm" aria-pressed="' + bm + '" aria-label="Bookmark ' +
      escapeAttr(r[1]) + '">' + (bm ? '★' : '☆') + '</button>' + rvButton(i);
    if (HAS.lookup) badges += '<a class="b mu" href="' + escapeAttr(D.franchise.searchUrl +
      encodeURIComponent(r[1])) + '" target="_blank" rel="noopener" aria-label="' + escapeAttr('Look up ' + r[1]) + '"><span class="b-t">look up </span>↗</a>';
    var hasSub = r[7] && !(flags & (FL.FB | FL.ALT));
    /* tap to reveal (S-16; the feel-reference build's landmark notes): the note waits behind a button */
    if (hasSub && settings.reveal) badges += '<button type="button" class="b reveal" data-act="reveal" aria-expanded="false">note</button>';
    var sub = hasSub ? '<p class="subnote"' + (settings.reveal ? ' hidden' : '') + '>' + escapeHtml(r[7]) + '</p>' : '';
    var label = settings.layout === 'rows' ? '<span class="arclabel">' + escapeHtml(D.arcs[r[2]].n) + '</span>' : '';
    return '<div class="row" data-i="' + i + '" data-n="' + padN(i + 1, ROW_W) + '" data-id="' + escapeAttr(id) + '" data-s="' + st + '">' +
      '<button type="button" class="mark" data-act="mark" aria-label="' + escapeAttr(r[1] + ' — ' + labelOf(i, st)) + '">' +
      glyph(st) + '</button><span class="title">' + escapeHtml(r[1]) + label + '</span>' +
      '<span class="badges">' + badges + '</span>' + sub + placedHtml(i) + '</div>';
  }
  /* The x frame's row (John, 24 Oct; the reference tracker's): the mark, then the
     title with the core star after it and the note under it, then look up, ✎ and
     the bookmark at the row's right end. A flashback's or an alt's note sits under
     the title too (tap to reveal still covers plain notes only, as HAS.reveal
     says); a gap note is one line in the titles' column. */
  function xRowHtml(i) {
    var r = D.issues[i], flags = r[6], id = D.ids[i];
    var attrs = ' data-i="' + i + '" data-n="' + padN(i + 1, ROW_W) + '" data-id="' + escapeAttr(id) + '"';
    if (flags & INERT) {
      return '<div class="row inert"' + attrs + '><div class="rbody"><span class="title"><span class="inert-glyph" aria-hidden="true">' +
        (flags & FL.RENUM ? '⟳' : '↷') + '</span>' + escapeHtml(r[1]) + '</span>' +
        (r[7] ? '<p class="subnote">' + escapeHtml(r[7]) + '</p>' : '') + '</div></div>';
    }
    var st = stateOf(i), bm = progress.bookmarks.indexOf(id) !== -1;
    var kind = flags & FL.FB ? '↺ flashback' : flags & FL.ALT ? 'alt' : '';
    var note = kind ? r[7] || (flags & FL.FB ? 'Published later than it reads: this story fills in earlier events.' : 'A separate continuity from the main line.') : r[7];
    var hide = !kind && note && settings.reveal;
    var acts = (hide ? '<button type="button" class="b reveal" data-act="reveal" aria-expanded="false">note</button>' : '') +
      (HAS.lookup ? '<a class="b mu" href="' + escapeAttr(D.franchise.searchUrl + encodeURIComponent(r[1])) +
        '" target="_blank" rel="noopener" aria-label="' + escapeAttr('Look up ' + r[1]) + '"><span class="b-t">look up </span>↗</a>' : '') +
      rvButton(i) +
      '<button type="button" class="b bm" data-act="bm" aria-pressed="' + bm + '" aria-label="Bookmark ' + escapeAttr(r[1]) + '">' + (bm ? '★' : '☆') + '</button>';
    return '<div class="row"' + attrs + ' data-s="' + st + '">' +
      '<button type="button" class="mark" data-act="mark" aria-label="' + escapeAttr(r[1] + ' — ' + labelOf(i, st)) + '">' + glyph(st) + '</button>' +
      '<div class="rbody"><span class="title">' + escapeHtml(r[1]) + '</span>' +
      (isCore(i) ? '<span class="core-star" role="img" aria-label="core">★</span>' : '') +
      (settings.layout === 'rows' ? '<span class="arclabel">' + escapeHtml(D.arcs[r[2]].n) + '</span>' : '') +
      (note ? '<p class="subnote"' + (hide ? ' hidden' : '') + '>' + (kind ? '<span class="subkind">' + kind + '</span> · ' : '') + escapeHtml(note) + '</p>' : '') +
      placedHtml(i) + '</div><span class="badges">' + acts + '</span></div>';
  }

  /* The x frame's arc cards (John, 24 Oct; the reference tracker's): an open era
     shows its arcs as collapsed cards, and a card draws its rows when it first
     opens. A card is one run of an arc's rows in the era's order, so an arc the
     order splits gets "· cont." cards, as the headings did. Its head toggles it;
     ⓘ shows the blurb and the credits. "Label on each row" keeps its rows. */
  var CARDS = {}, CARD_ROWS = {};        // era -> its cards as last drawn; card key -> its rows
  function eraCards(e) {
    var filt = narrowing(), out = [], cur = null, seen = {};
    orderedEraRows(e).forEach(function (i) {
      if (filt ? !matches(i) : !inView(i)) return;
      if (!settings.gapNotes && (D.issues[i][6] & FL.GAPNOTE)) return;   // gap notes off (XM-10)
      var a = D.issues[i][2];
      if (!cur || cur.a !== a) {
        seen[a] = (seen[a] || 0) + 1;
        cur = { k: e + ':' + a + ':' + (seen[a] - 1), a: a, n: seen[a] - 1, rows: [] };
        out.push(cur);
      }
      cur.rows.push(i);
    });
    return out;
  }
  function cardFrac(rows) {
    var read = 0, total = 0, skip = 0;
    rows.forEach(function (i) { if (!counted(i)) return; total++; var st = stateOf(i); if (st === 'read') read++; else if (st === 'skip') skip++; });
    return read + '/' + (total - skip);
  }
  function cardId(k) { return 'arc-' + k.replace(/:/g, '-'); }
  /* A card's type colour for the stylesheet, as tokens (like eraStyle): its type's
     index, for the other skins' hue, and in Pull the stripe and the badge data.js
     gives the type (the reference tracker's colours, the badge nudged to pass). */
  function typeStyle(t) {
    var c = D.typeColours && D.typeColours[t], num = function (v) { return typeof v === 'number' && isFinite(v); };
    var s = '--ti:' + t;
    if (c && Array.isArray(c.stripe) && Array.isArray(c.badge) && c.stripe.concat(c.badge).every(num)) {
      s += ';--tc:1;--ts-l:' + c.stripe[0] + ';--ts-c:' + c.stripe[1] + ';--ts-h:' + c.stripe[2] +
           ';--tb-l:' + c.badge[0] + ';--tb-c:' + c.badge[1] + ';--tb-h:' + c.badge[2];
    }
    return s;
  }
  function cardHtml(e, c, isOpen) {
    var arc = D.arcs[c.a], again = c.n > 0, id = cardId(c.k);
    var meta = [arc.y, arc.i ? 'importance ' + arc.i + '/5' : ''].filter(Boolean).join(' · ');   // V-12
    var cred = again ? '' : creditsHtml(c.rows[0]);
    var blurb = arc.b && !again && arc.b !== D.eras[e].intro ? arc.b : '';
    var type = HAS.types && D.types[arc.t] ? '<span class="type-badge" data-t="' + arc.t + '">' + escapeHtml(D.types[arc.t]) + '</span>' : '';
    return '<div class="arc card' + (isOpen ? ' open' : '') + '" data-a="' + c.a + '" data-k="' + c.k + '" style="' + typeStyle(arc.t) + '"><div class="arc-head"><span class="arc-tab" aria-hidden="true"></span>' +
      cardTitleParts('<h3><button type="button" class="arc-toggle" data-act="arc" aria-expanded="' + isOpen + '" aria-controls="' + id + '-body">' +
      '<span class="arc-name">' + escapeHtml(arc.n) + (again ? ' · cont.' : '') + '</span>' +
      (type || meta ? '<span class="arc-sub">' + type + (meta ? '<span class="arc-meta">' + escapeHtml(meta) + '</span>' : '') + '</span>' : '') +
      '</button></h3>', arc, id, cardFrac(c.rows), blurb || cred) +
      '<span class="arc-chev" aria-hidden="true">▸</span></div>' +
      (blurb || cred ? '<div class="arc-info" id="' + id + '-info" hidden>' + (blurb ? '<p class="blurb">' + escapeHtml(blurb) + '</p>' : '') +
        (cred ? '<p class="credits">' + cred + '</p>' : '') + '</div>' : '') +
      '<div class="arc-body" id="' + id + '-body"' + (isOpen ? '' : ' hidden') + '>' + (isOpen ? cardBodyHtml(c) : '') + '</div></div>';
  }
  /* A card's title, then its fraction and its info button (the x frame), or as a skin's map puts them (Template #6): the
     ones under the title go on a line under it, the title and that line in a column of their own. */
  function cardTitleParts(title, arc, id, frac, info) {
    var p = { frac: '<span class="arc-frac">' + frac + '</span>',
              info: info ? '<button type="button" class="info-btn" data-act="arc-info" aria-expanded="false" aria-controls="' + id + '-info" aria-label="' +
                escapeAttr('About ' + arc.n) + '">i</button>' : '' };
    var cs = slotsOf('arcCard'), join = function (list) { return list.map(function (k) { return p[k]; }).join(''); };
    if (!cs) return title + p.frac + p.info;
    var under = join(cs.under);
    return (under ? '<div class="arc-tcol">' + title + '<div class="arc-under">' + under + '</div></div>' : title) + join(cs.head);
  }
  function cardBodyHtml(c) {
    return (c.n ? '' : eventNote(c.a)) + '<div class="arc-acts">' +
      '<button type="button" class="b" data-act="arc-mark" data-a="' + c.a + '" data-st="read">Mark arc read</button>' +
      '<button type="button" class="b" data-act="arc-mark" data-a="' + c.a + '" data-st="unread">Mark arc unread</button></div>' +
      '<div class="arc-rows">' + c.rows.map(rowHtml).join('') + '</div>';     // the reference's issue list, under its rule
  }
  function setCardOpen(k, on) {
    open.a[k] = on;
    var card = $('.arc[data-k="' + k + '"]');
    if (!card) return;
    var body = card.querySelector('.arc-body');
    if (on && !body.firstChild && CARD_ROWS[k]) body.innerHTML = cardBodyHtml({ k: k, a: +card.dataset.a, n: +k.split(':')[2], rows: CARD_ROWS[k] });
    body.hidden = !on;
    card.classList.toggle('open', on);
    card.querySelector('.arc-toggle').setAttribute('aria-expanded', on ? 'true' : 'false');
    watchCard(card, on);
  }
  /* An open card shows its whole name (John, 12 Dec): it wraps (styles.css), and closed it goes back to one line with "…".
     Nothing else on the card moves. The head centres its count, info button and chevron, so each line the name gains would
     drop them by half its height: --arc-lift lifts them back by exactly that. The name's lines are counted from its text's
     line boxes, all one height, and re-counted whenever its size changes (a new width, text size or font). */
  function liftCard(card) {
    var n = card && card.querySelector('.arc-name'), lift = 0;
    if (!n) return;
    if (card.classList.contains('open')) {
      var r = document.createRange(), tops = {}, lines = 0;
      r.selectNodeContents(n);
      [].forEach.call(r.getClientRects(), function (q) { var t = Math.round(q.top); if (q.width && !tops[t]) { tops[t] = 1; lines++; } });
      if (lines > 1) lift = n.getBoundingClientRect().height * (lines - 1) / lines / 2;
    }
    if (lift) card.style.setProperty('--arc-lift', lift.toFixed(2) + 'px');
    else if (card.style.getPropertyValue('--arc-lift')) card.style.removeProperty('--arc-lift');
  }
  var liftObs = window.ResizeObserver ? new window.ResizeObserver(function (es) {
    es.forEach(function (x) { liftCard(x.target.closest('.card')); });
  }) : null;
  function watchCard(card, on) {
    var n = card.querySelector('.arc-name');
    if (!liftObs || !n) return;
    if (on) liftObs.observe(n);              // its first report sets the lift
    else { liftObs.unobserve(n); liftCard(card); }
  }
  function watchOpenCards(root, fresh) {
    if (!liftObs) return;
    if (fresh) liftObs.disconnect();         // a whole new list: the cards drawn before are gone
    [].forEach.call(root.querySelectorAll('.arc.card.open'), function (c) { watchCard(c, true); });
  }
  function cardsOn() { return frameOf(settings.skin) === 'x' && settings.layout !== 'rows'; }

  function eraBodyHtml(e) {
    var filt = narrowing(), html = '', curArc = -1, seen = {};
    if (settings.layout === 'rows') {                         // layout C (X-1): per-row arc labels, no arc heads
      orderedEraRows(e).forEach(function (i) {
        if ((filt ? !matches(i) : !inView(i)) || (!settings.gapNotes && (D.issues[i][6] & FL.GAPNOTE))) return;
        html += rowHtml(i);
      });
      return eraFinishHtml(e) + (D.eras[e].intro ? '<p class="era-intro">' + escapeHtml(D.eras[e].intro) + '</p>' : '') + '<div class="arc rows">' + html + '</div>';
    }
    if (cardsOn()) {                                          // the x frame: collapsed cards; a search or filter change opens the ones it matches
      var auto = filt && expandMatches;
      CARDS[e] = eraCards(e);
      html = CARDS[e].map(function (c) {
        CARD_ROWS[c.k] = c.rows;
        if (auto) open.a[c.k] = true;
        return cardHtml(e, c, !!open.a[c.k]);
      }).join('');
      return eraFinishHtml(e) + (D.eras[e].intro ? '<p class="era-intro">' + escapeHtml(D.eras[e].intro) + '</p>' : '') + html;
    }
    orderedEraRows(e).forEach(function (i) {
      if (filt ? !matches(i) : !inView(i)) return;
      if (!settings.gapNotes && (D.issues[i][6] & FL.GAPNOTE)) return;   // gap notes off (XM-10)
      var a = D.issues[i][2];
      if (a !== curArc) {
        if (curArc !== -1) html += '</div>';
        var arc = D.arcs[a], again = !!seen[a];
        seen[a] = 1; curArc = a;
        var meta = [arc.y, arc.i ? 'importance ' + arc.i + '/5' : ''].filter(Boolean).join(' · ');   // V-12
        var cred = again ? '' : creditsHtml(i);
        html += '<div class="arc" data-a="' + a + '"><div class="arc-head"><h3>' + escapeHtml(arc.n) +
          (again ? ' · cont.' : '') + '</h3>' + (meta ? '<span class="arc-meta">' + escapeHtml(meta) + '</span>' : '') +
          (cred ? '<p class="credits">' + cred + '</p>' : '') + (again ? '' : eventNote(a)) +
          (arc.b && !again && arc.b !== D.eras[e].intro ? '<p class="blurb">' + escapeHtml(arc.b) + '</p>' : '') +
          '<div class="arc-acts">' +
          '<button type="button" class="b" data-act="arc-mark" data-a="' + a + '" data-st="read">Mark arc read</button>' +
          '<button type="button" class="b" data-act="arc-mark" data-a="' + a + '" data-st="unread">Mark arc unread</button></div></div>';
      }
      html += rowHtml(i);
    });
    if (curArc !== -1) html += '</div>';
    var intro = D.eras[e].intro ? '<p class="era-intro">' + escapeHtml(D.eras[e].intro) + '</p>' : '';
    return eraFinishHtml(e) + intro + html;
  }

  /* An era's numbers for the stylesheet, as tokens: its index (for a pale
     wash's hue), and in Pull the colour it is drawn in (--ec…: a tracker's own,
     else the default palette's) and the one "One colour" draws (--em…), tab and
     strip each, as OKLCH numbers from data.js (session 7). Only numbers. */
  function eraStyle(e) {
    var num = function (v) { return typeof v === 'number' && isFinite(v); };
    var ok = function (c) { return c && Array.isArray(c.tab) && Array.isArray(c.strip) && c.tab.concat(c.strip).every(num); };
    var toks = function (p, c) {
      return ';--' + p + '-l:' + c.tab[0] + ';--' + p + '-c:' + c.tab[1] + ';--' + p + '-h:' + c.tab[2] +
             ';--' + p + '-sl:' + c.strip[0] + ';--' + p + '-sc:' + c.strip[1] + ';--' + p + '-sh:' + c.strip[2];
    };
    /* --ef (T5): the era's step, the fractional part of its index x 0.381966, the golden step the hue ramp takes
       (137.508 = 360 x 0.381966), so a skin can step a shade the way the others step a hue; nothing in the template uses it */
    var era = D.eras[e], s = '--ei:' + e + ';--ef:' + +((e * 0.381966) % 1).toFixed(6);
    if (ok(era.pull) && ok(D.pullMono)) s += ';--ec:1' + toks('ec', era.pull) + toks('em', D.pullMono);
    return s;
  }

  function eraHtml(e, S, fin, hidden) {
    var era = D.eras[e], isOpen = !!open.e[e], es = slotsOf('eraBox');
    return '<section class="era" data-e="' + e + '" style="' + eraStyle(e) + '"' + (hidden ? ' hidden' : '') + '>' +
      (es ? '<button type="button" class="era-head' + (es.side.length ? ' has-side' : '') + '" data-act="era" aria-expanded="' + isOpen + '" aria-controls="era-body-' + e + '">' +
        eraHeadArranged(e, S.era[e], es) + '</button>' :
      '<button type="button" class="era-head" data-act="era" aria-expanded="' + isOpen + '" aria-controls="era-body-' + e + '">' +
      '<span class="bhead"><span class="bname" data-n="' + padN(e + 1, ERA_W) + '">' + escapeHtml(era.name) + '</span>' +
      (era.years ? '<span class="byears">' + escapeHtml(era.years) + '</span>' : '') + '</span>' +
      (frameOf(settings.skin) === 'v9' ? statsHtml(S.era[e], fin) :              // the v9 frame: v9's era head, exactly
        eraFootHtml(S.era[e])) + '</button>') +                                   // the x frame: the strip under the tab
      '<div class="era-body" id="era-body-' + e + '"' + (isOpen ? '' : ' hidden') + '>' +
      (isOpen ? eraBodyHtml(e) : eraFinishHtml(e)) + '</div></section>';
  }

  function renderList() {
    var S = computeStats(), fins = finishMap(S), filt = narrowing();
    rendered = {}; CARDS = {}; CARD_ROWS = {};
    eraFin = HAS.bands ? {} : fins;
    $('#app').setAttribute('data-frame', frameOf(settings.skin));      // the frame this list was drawn for
    if (!filt && wasNarrowing) open = { b: {}, e: {}, a: {} };
    wasNarrowing = filt;
    /* an era with no rows in the order shown isn't drawn (T-X2: Publication order with issuePubEra) */
    var visEra = D.eras.map(function (era, e) { return !filt && !(pubEras() && !PUB_ERA_ROWS[e].length); }), any = false;
    if (filt) {
      for (var i = 0; i < N; i++) if (matches(i)) { visEra[eraOf(i)] = true; any = true; }
      if (expandMatches) {
        open = { b: {}, e: {}, a: {} };
        visEra.forEach(function (v, e) { if (v) { open.e[e] = true; if (BAND_OF_ERA[e] >= 0) open.b[BAND_OF_ERA[e]] = true; } });
      }
    }
    /* newest era first (S-13) reverses bands and eras, never the rows inside
       an era; finish-by stays cumulative in READING order (fins by unit). */
    var html = '', rev = function (list) { return settings.rev ? list.slice().reverse() : list; };
    if (HAS.bands) {
      rev(D.periods.map(function (p, b) { return b; })).forEach(function (b) {
        var p = D.periods[b], shown = p.eras.some(function (e) { return visEra[e]; }), isOpen = !!open.b[b];
        html += '<section class="band" data-b="' + b + '"' + (shown ? '' : ' hidden') + '>' +
          '<button type="button" class="band-head" data-act="band" aria-expanded="' + isOpen + '" aria-controls="band-body-' + b + '">' +
          '<span class="bhead"><span class="bname">' + escapeHtml(p.name) + '</span>' +
          (p.label ? '<span class="byears">' + escapeHtml(p.label) + '</span>' : '') + '</span>' +
          statsHtml(S.band[b], fins[b]) + '</button>' +
          '<div class="band-body" id="band-body-' + b + '"' + (isOpen ? '' : ' hidden') + '>' +
          (p.blurb ? '<p class="band-intro">' + escapeHtml(p.blurb) + '</p>' : '') +
          rev(p.eras).map(function (e) { return eraHtml(e, S, null, !visEra[e]); }).join('') + '</div></section>';
      });
    } else {
      rev(D.eras.map(function (era, e) { return e; })).forEach(function (e) { html += eraHtml(e, S, fins[e], !visEra[e]); });
    }
    if (filt && !any) html += '<p class="empty">Nothing matches these filters.</p>';
    var app = $('#app');
    app.innerHTML = html;
    watchOpenCards(app, true);
    app.setAttribute('aria-busy', 'false');
    D.eras.forEach(function (e, idx) { if (open.e[idx]) rendered[idx] = true; });
    renderHeader(S);
    renderPinbar();                       // sorted as displayed, so it follows the order setting
    renderEraNav(visEra);
  }

  /* Repaint numbers only (after a mark): banners and header, no list rebuild. */
  function refreshStats() {
    var S = computeStats(), fins = finishMap(S), x = frameOf(settings.skin) === 'x';
    eraFin = HAS.bands ? {} : fins;
    D.eras.forEach(function (era, e) {
      var head = $('.era[data-e="' + e + '"] > .era-head');
      if (!head) return;
      var tmp = document.createElement('div');
      if (x) {                                              // the strip, the finish-by line at the top of the body, and the cards' counts
        (CARDS[e] || []).forEach(function (c) { var f = $('.arc[data-k="' + c.k + '"] .arc-frac'); if (f) f.textContent = cardFrac(c.rows); });
        var es = slotsOf('eraBox');
        if (es) head.innerHTML = eraHeadArranged(e, S.era[e], es);   // under a skin's map: each part redrawn in its slot, once
        else {
          tmp.innerHTML = eraFootHtml(S.era[e]);
          head.querySelector('.bfoot').replaceWith(tmp.firstChild);
        }
        var body = head.nextElementSibling, line = body.firstElementChild && body.firstElementChild.classList.contains('efinish') ? body.firstElementChild : null;
        tmp.innerHTML = eraFinishHtml(e);
        if (line && tmp.firstChild) line.replaceWith(tmp.firstChild);
        else if (line) line.remove();
        else if (tmp.firstChild) body.insertBefore(tmp.firstChild, body.firstChild);
        return;
      }
      var old = head.querySelector('.bstats'), bar = head.querySelector('progress');
      tmp.innerHTML = statsHtml(S.era[e], HAS.bands ? null : fins[e]);
      old.replaceWith(tmp.firstChild); bar.replaceWith(tmp.lastChild);
    });
    D.periods.forEach(function (p, b) {
      var head = $('.band[data-b="' + b + '"] > .band-head');
      if (!head) return;
      var tmp = document.createElement('div');
      tmp.innerHTML = statsHtml(S.band[b], fins[b]);
      head.querySelector('.bstats').replaceWith(tmp.firstChild);
      head.querySelector('progress').replaceWith(tmp.lastChild);
    });
    renderHeader(S);
  }

  /* ======================================================================
     ONE COLLAPSIBLE SECTION — shared by the filter panel and Settings
     (decided 4 Oct): icon, name, a live one-line summary and a chevron on the
     head; all collapsed by default; the open ones remembered in the one store
     (panelOpen, settingsOpen). The body stays in the DOM so it can animate
     open (FP-11) and is inert while closed, so the keyboard and screen readers
     skip it. Toggling changes the section in place, so the transition runs.
     ====================================================================== */
  var OPEN_KEY = { f: 'panelOpen', s: 'settingsOpen' };
  function secOpen(g, k) { return settings[OPEN_KEY[g]].indexOf(k) !== -1; }
  function secHtml(g, k, icon, name, sum, muted, body) {
    var on = secOpen(g, k), id = (g === 's' ? 'set-' : 'fsec-') + k, nid = 'secn-' + g + '-' + k;
    var head = '<button type="button" class="sec-head" data-act="sec" data-g="' + g + '" data-k="' + k + '" aria-expanded="' + on +
      '" aria-controls="' + id + '"><span class="sec-ico" aria-hidden="true">' + icon + '</span><span class="sec-t"><span class="sec-name" id="' +
      nid + '">' + escapeHtml(name) + '</span><span class="sec-sum' + (muted ? ' muted' : '') + '">' + escapeHtml(sum) + '</span></span>' +
      '<span class="sec-chev" aria-hidden="true">▾</span></button>';
    var inner = '<div class="sec-body" id="' + id + '"' + (on ? '' : ' inert') + '><div class="sec-in"><div class="sec-pad">' + body + '</div></div></div>';
    return g === 's'
      ? '<section class="sec sset' + (on ? ' open' : '') + '" data-k="' + k + '" aria-labelledby="' + nid + '"><h2 class="seth">' + head + '</h2>' + inner + '</section>'
      : '<div class="sec fsec' + (on ? ' open' : '') + '" data-k="' + k + '">' + head + inner + '</div>';
  }
  function setSecOpen(g, k, on) {
    var list = settings[OPEN_KEY[g]], at = list.indexOf(k);
    if (on && at === -1) list.push(k);
    if (!on && at !== -1) list.splice(at, 1);
    var head = $('.sec-head[data-g="' + g + '"][data-k="' + k + '"]');
    if (head) {
      var sec = head.closest('.sec'), body = sec.querySelector('.sec-body');
      sec.classList.toggle('open', on);
      head.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on) body.removeAttribute('inert'); else body.setAttribute('inert', '');
    }
    saveSettings();
  }

  /* ======================================================================
     FILTER PANEL — five collapsible sections (approved mockup, 1 Oct)
     ====================================================================== */
  var SECTIONS = [['reading', '☰', 'Reading'], ['story', '⧗', 'Story'], ['chars', '☺', 'Characters'],
                  ['creators', '✎', 'Creators'], ['order', '⇅', 'Order and display']];
  /* A section is offered only when the data gives at least one of its controls
     something to do (Reading always has Unread only and Hide skipped). */
  var SECTION_OFFERED = {
    reading: true,
    story: HAS.events || HAS.eras || HAS.media || HAS.types || HAS.alt,
    chars: HAS.presence || HAS.strands,
    creators: HAS.credits,
    order: ORDERS.length > 1
  };
  function orderLabel(o) {
    var d = D.franchise.dualOrder;
    if (o === 'reading') return d ? d.a : 'Reading order';
    if (o === 'publication') return d ? d.b : 'Publication order';
    return 'Arc order';
  }
  function mediumLabel(m) { var n = D.media[m]; return MEDIUM_NAME[n] || (n.charAt(0).toUpperCase() + n.slice(1)); }
  function names(list, of) { return list.map(of).join(', '); }
  function summary(k) {
    var bits = [];
    if (k === 'reading') {
      if (F.tier < D.tiers.length - 1) bits.push(D.tiers[F.tier] + ' tier');
      if (F.unread) bits.push('unread only');
      if (F.notesOnly) bits.push('notes only');
      if (F.hideSkip) bits.push('skipped hidden');
      if (F.mandatory) bits.push('mandatory only');
      return bits.length ? bits.join(' · ') : '';
    }
    if (k === 'story') {
      if (settings.events === 'complete' && HAS.events) bits.push('complete events');
      if (F.eras.length) bits.push(F.eras.length === 1 ? D.eras[F.eras[0]].name : F.eras.length + ' eras');
      if (F.types.length) bits.push(names(F.types, function (t) { return D.types[t].toLowerCase(); }));
      if (F.media.length) bits.push(names(F.media, mediumLabel));
      if (!F.alt) bits.push('alternate stories hidden');
      return bits.join(' · ');
    }
    if (k === 'chars') {
      if (F.strands.length) bits.push(names(F.strands, function (s) { return D.strands[s]; }));
      if (F.chars.length) bits.push(names(F.chars, function (c) { return D.characters[c]; }) + APPEAR_SUM[F.appear]);
      return bits.join(' · ');
    }
    if (k === 'creators') return F.creator ? '“' + F.creator + '”' + ROLE_NOTE[F.role] : (F.role !== 'any' ? ROLE_LABEL[F.role].toLowerCase() + ' only' : '');
    return orderLabel(settings.order);
  }
  var SUMMARY_DEFAULT = { reading: 'All issues', story: 'Everything', chars: 'All characters', creators: 'All creators' };
  var APPEAR_SUM = { lead: ' as lead', appearances: '', cameos: ' incl. cameos' };
  var APPEAR_CHIP = { lead: ' (lead)', appearances: '', cameos: ' (incl. cameos)' };
  var ROLE_LABEL = { any: 'Writers and artists', w: 'Writers', a: 'Artists' };
  var ROLE_NOTE = { any: '', w: ' as writer', a: ' as artist' };

  function activeChips() {
    var c = [];
    if (F.q) c.push(['q', '', 'Search: “' + F.q + '”']);
    if (F.creator) c.push(['creator', '', 'Creator: “' + F.creator + '”' + ROLE_NOTE[F.role]]);
    if (settings.events === 'complete' && HAS.events) c.push(['events', 'essential', 'Complete events']);
    if (F.tier < D.tiers.length - 1) c.push(['tier', '', D.tiers[F.tier] + ' tier']);
    if (F.unread) c.push(['unread', '', 'Unread only']);
    if (F.notesOnly) c.push(['notesOnly', '', 'Notes only']);
    if (F.hideSkip) c.push(['hideSkip', '', 'Skipped hidden']);
    if (F.mandatory) c.push(['mandatory', '', 'Mandatory only']);
    F.eras.forEach(function (e) { c.push(['eras', e, D.eras[e].name]); });
    F.types.forEach(function (t) { c.push(['types', t, D.types[t].toLowerCase()]); });
    F.media.forEach(function (m) { c.push(['media', m, mediumLabel(m)]); });
    F.strands.forEach(function (s) { c.push(['strands', s, D.strands[s]]); });
    F.chars.forEach(function (ch) { c.push(['chars', ch, D.characters[ch] + APPEAR_CHIP[F.appear]]); });
    if (!F.alt) c.push(['alt', '', 'No alternate stories']);
    return c;
  }

  function chip(k, v, label, on) {
    return '<button type="button" class="chip" data-act="f" data-k="' + k + '" data-v="' + escapeAttr(v) + '" aria-pressed="' +
      !!on + '">' + escapeHtml(label) + '</button>';
  }
  /* A depth chip: name and count. When the row is narrow the chips shrink
     together and each count drops under its name, so the row never wraps
     (T-95) and nothing is cut off. The " · " is read out, not drawn. */
  function tierChip(ti, name, n) {
    return '<button type="button" class="chip" data-act="f" data-k="tier" data-v="' + ti + '" aria-pressed="' + (F.tier === ti) + '">' +
      '<span>' + escapeHtml(name) + '</span><span class="vh"> · </span><span class="tcount">' + n + '</span></button>';
  }
  function countWhere(pred) {
    var n = 0;
    for (var i = 0; i < N; i++) if (!isInert(i) && inView(i) && pred(i)) n++;
    return n;
  }
  function sectionBody(k) {
    var h = '';
    if (k === 'reading') {
      if (HAS.tiers) {
        h += '<div class="flabel">Depth</div><div class="depthrow">';    // one row that never wraps (T-95)
        D.tiers.forEach(function (t, ti) {
          h += tierChip(ti, t, countWhere(function (i) { return tierOk(i, ti); }));
        });
        h += '</div>';
      }
      h += '<div class="flabel">Status</div>' + chip('unread', '', 'Unread only', F.unread) +
        (HAS.notes ? chip('notesOnly', '', 'Notes only', F.notesOnly) : '') + chip('hideSkip', '', 'Hide skipped', F.hideSkip) +
        (HAS.mandatory ? chip('mandatory', '', 'Mandatory only', F.mandatory) : '');
    } else if (k === 'story') {
      if (HAS.events) {                                        // Essential / Complete (V-10, FP-4): a plan setting
        h += '<div class="flabel">Events</div>' + chip('events', 'essential', 'Essential', settings.events === 'essential') +
          chip('events', 'complete', 'Complete', settings.events === 'complete');
      }
      if (HAS.eras) {
        h += '<div class="flabel">Era</div>';
        D.eras.forEach(function (e, ei) { h += chip('eras', ei, e.name, F.eras.indexOf(ei) !== -1); });
      }
      if (HAS.media) {
        h += '<div class="flabel">Format</div>';
        MEDIA_USED.forEach(function (mi) { h += chip('media', mi, mediumLabel(mi), F.media.indexOf(mi) !== -1); });
      }
      if (HAS.types) {
        h += '<div class="flabel">Type</div>';
        D.types.forEach(function (t, ti) { h += chip('types', ti, t.toLowerCase(), F.types.indexOf(ti) !== -1); });
      }
      if (HAS.alt) h += '<div class="flabel">Alternate stories</div>' + chip('alt', '', 'Show alternate stories', F.alt);
    } else if (k === 'chars') {
      if (HAS.strands) {
        h += '<div class="flabel">Strands</div>';
        D.strands.forEach(function (s, si) { h += chip('strands', si, s, F.strands.indexOf(si) !== -1); });
      }
      if (HAS.presence) {
        h += '<div class="flabel">Appearances</div>';
        D.characters.forEach(function (c, ci) { h += chip('chars', ci, c, F.chars.indexOf(ci) !== -1); });
        if (HAS.coreFor) h += '<p class="muted corehint">With a character chosen, ★ core and the ' + escapeHtml(D.tiers[0]) +
          ' depth show that character’s core picks.</p>';                                          // per-character CORE (T1)
      }
      if (HAS.presence && (HAS.lead || HAS.cameos)) {             // T2: offered choices only (Lead needs both grades)
        h += '<div class="flabel">Counts as an appearance</div>' +
          (HAS.lead ? chip('appear', 'lead', 'Lead', F.appear === 'lead') : '') +
          chip('appear', 'appearances', 'Appearances', F.appear === 'appearances') +
          (HAS.cameos ? chip('appear', 'cameos', 'Including cameos', F.appear === 'cameos') : '');
      }
    } else if (k === 'creators') {
      h += '<input class="search" id="cq" type="search" placeholder="Search writers and artists" aria-label="Search writers and artists" value="' +
        escapeAttr(F.creator) + '" autocomplete="off">';
      h += '<div class="flabel">Credited as</div>';
      ['any', 'w', 'a'].forEach(function (r) { h += chip('role', r, ROLE_LABEL[r], F.role === r); });
      h += creatorPicker();
    } else {
      ORDERS.forEach(function (o) { h += chip('order', o, orderLabel(o), settings.order === o); });
    }
    return h;
  }

  function renderPanel() {
    var chips = activeChips();
    $('#fcount').textContent = chips.length ? '· ' + chips.length + ' active' : '';
    $('#fchips').innerHTML = chips.length ? chips.map(function (c) {
      return '<button type="button" class="chip on" data-act="unset" data-k="' + c[0] + '" data-v="' + escapeAttr(c[1]) +
        '" aria-label="Remove filter: ' + escapeAttr(c[2]) + '">' + escapeHtml(c[2]) + ' <span aria-hidden="true">×</span></button>';
    }).join('') : '<span class="muted">None</span>';
    var focusCq = document.activeElement && document.activeElement.id === 'cq';
    $('#fsecs').innerHTML = SECTIONS.filter(function (s) { return SECTION_OFFERED[s[0]]; }).map(function (s) {
      var sum = summary(s[0]);
      return secHtml('f', s[0], s[1], s[2], sum || SUMMARY_DEFAULT[s[0]], !sum, sectionBody(s[0]));
    }).join('');
    if (focusCq && $('#cq')) { var c = $('#cq'); c.focus(); c.setSelectionRange(c.value.length, c.value.length); }
    $('#fpresets').innerHTML = presetsHtml();
    var shown = countWhere(matches), total = countWhere(function () { return true; });
    $('#fshow').textContent = 'Showing ' + shown.toLocaleString('en-GB') + ' of ' + total.toLocaleString('en-GB') + ' issues';
  }

  /* Creator picker (CR-7): the creator index filtered by what is typed,
     counted by the chosen role, most-credited first. */
  function creatorCount(c) { return F.role === 'w' ? c.w : F.role === 'a' ? c.a : c.w + c.a; }
  function creatorPicker() {
    var q = F.creator.toLowerCase();
    var list = D.creators.filter(function (c) { return creatorCount(c) > 0 && (!q || c.n.toLowerCase().indexOf(q) !== -1); })
      .sort(function (x, y) { return creatorCount(y) - creatorCount(x) || (x.n < y.n ? -1 : 1); });
    if (!list.length) return '<p class="muted cpick-none">No one matches.</p>';
    return '<div class="cpick">' + list.slice(0, 12).map(function (c) {
      return '<button type="button" class="chip" data-act="creator" data-n="' + escapeAttr(c.n) + '" aria-pressed="' +
        (F.creatorExact && F.creator === c.n) + '">' + escapeHtml(c.n) + ' <span class="cnt">' + creatorCount(c) + '</span></button>';
    }).join('') + (list.length > 12 ? '<p class="muted">' + (list.length - 12) + ' more: keep typing</p>' : '') + '</div>';
  }
  function pickCreator(n) {
    if (CREATOR_I[n] === undefined) return;
    if (F.creatorExact && F.creator === n) { F.creator = ''; F.creatorExact = false; }   // tapping the picked name again clears it
    else { F.creator = n; F.creatorExact = true; }
    var inp = $('#cq'); if (inp) inp.value = F.creator;
    if (activeTab !== 'list') showTab('list');
    refilter();
  }

  /* Presets (F-22, FP-9): the persisted filters (stored by name, like the
     saved filters themselves), plus order and Essential/Complete. */
  var presetForm = false;
  function presetsHtml() {
    var h = '<div class="flabel">Presets</div><div class="presetrow">' + (settings.presets.length ? settings.presets.map(function (p) {
      return '<span class="preset"><button type="button" class="chip" data-act="preset-apply" data-n="' + escapeAttr(p.name) + '">' + escapeHtml(p.name) +
        '</button><button type="button" class="linkbtn" data-act="preset-del" data-n="' + escapeAttr(p.name) + '" aria-label="Delete preset ' +
        escapeAttr(p.name) + '">×</button></span>';
    }).join('') : '<span class="muted">None saved yet.</span>') + '</div>';
    return h + (presetForm
      ? '<div class="preset-form"><input class="search" id="presetName" maxlength="40" placeholder="Name these filters" aria-label="Preset name" autocomplete="off">' +
        '<button type="button" class="tool" data-act="preset-save">Save</button><button type="button" class="tool" data-act="preset-cancel">Cancel</button></div>'
      : '<button type="button" class="tool" data-act="preset-new">Save as preset</button>');
  }
  function presetIndex(name) {
    for (var k = 0; k < settings.presets.length; k++) if (settings.presets[k].name === name) return k;
    return -1;
  }
  function savePreset() {
    var name = ($('#presetName') ? $('#presetName').value : '').trim().slice(0, 40);
    if (!name) { toast('Give the preset a name first.'); return; }
    saveSettings();                                            // settings.filters now mirrors F, by name
    var p = { name: name, filters: JSON.parse(JSON.stringify(settings.filters)), order: settings.order, events: settings.events };
    var at = presetIndex(name);
    if (at === -1) settings.presets.push(p); else settings.presets[at] = p;
    presetForm = false;
    saveSettings(); renderPanel();
    toast((at === -1 ? 'Saved' : 'Updated') + ' preset “' + name + '”.');
  }
  function applyPreset(name) {
    var p = settings.presets[presetIndex(name)];
    if (!p) return;
    var keep = { q: F.q, creator: F.creator, creatorExact: F.creatorExact, role: F.role };   // search stays session-only
    settings.filters = JSON.parse(JSON.stringify(p.filters));
    filtersFromSettings();
    Object.keys(keep).forEach(function (k) { F[k] = keep[k]; });
    settings.order = ORDERS.indexOf(p.order) === -1 ? settings.order : p.order;
    settings.events = p.events === 'complete' && HAS.events ? 'complete' : 'essential';
    refilter();
    toast('Applied preset “' + name + '”.');
  }
  function deletePreset(name) {
    var at = presetIndex(name);
    if (at === -1) return;
    var gone = settings.presets.splice(at, 1)[0];
    saveSettings(); renderPanel();
    toast('Deleted preset “' + name + '”.', 'Undo', function () { settings.presets.splice(at, 0, gone); saveSettings(); renderPanel(); });
  }

  function refilter() { expandMatches = true; saveSettings(); renderPanel(); renderList(); }

  function setFilter(k, v, on) {
    if (k === 'tier') F.tier = v === '' ? D.tiers.length - 1 : +v;
    else if (k === 'order') settings.order = ORDERS.indexOf(v) === -1 ? 'reading' : v;
    else if (k === 'q' || k === 'creator') {
      F[k] = '';
      if (k === 'creator') F.creatorExact = false;
      var inp = $(k === 'q' ? '#q' : '#cq'); if (inp) inp.value = '';
    }
    else if (k === 'events') settings.events = v === 'complete' ? 'complete' : 'essential';
    else if (k === 'role') F.role = ROLE_LABEL[v] ? v : 'any';
    else if (k === 'appear') F.appear = appearOffered(v) ? v : 'appearances';
    else if (['eras', 'types', 'media', 'strands', 'chars'].indexOf(k) !== -1) {
      var n = +v, at = F[k].indexOf(n);
      if (on === undefined) on = at === -1;
      if (on && at === -1) F[k].push(n);
      if (!on && at !== -1) F[k].splice(at, 1);
    } else if (k === 'alt') F.alt = on === undefined ? !F.alt : on;
    else F[k] = on === undefined ? !F[k] : on;
    refilter();
  }
  function clearFilters() {
    var keepOrder = settings.order;
    F = defaultFilters();
    settings.order = keepOrder;
    settings.events = 'essential';                            // shown as an active chip, so Clear all clears it
    $('#q').value = '';
    open = { b: {}, e: {}, a: {} };
    refilter();
  }

  /* ======================================================================
     MARKS — ONE path for every surface (Checklist now; Reading tab, swipe and
     bulk marking in session 3 call the same function)
     ====================================================================== */
  /* applyMark changes one row's state and its rendered row; every mark goes
     through it. setMark is one mark + one refresh; bulkMark is many marks +
     ONE save and ONE refresh. */
  /* Every rendered row, by index, in one query. A bulk action passes this to
     applyMark: a selector per row is a full-document query each time, and
     5,000 of them made one bulk mark quadratic. */
  function renderedRows() {
    var map = {};
    $$('.row[data-i]').forEach(function (row) { (map[row.dataset.i] = map[row.dataset.i] || []).push(row); });
    return map;
  }
  function applyMark(i, st, rendered) {
    var id = D.ids[i];
    if (st === 'unread') delete progress.marks[id]; else progress.marks[id] = st;
    (rendered ? rendered[i] || [] : $$('.row[data-i="' + i + '"]')).forEach(function (row) {
      row.dataset.s = st;
      var m = row.querySelector('.mark');
      m.textContent = glyph(st);
      m.setAttribute('aria-label', D.issues[i][1] + ' — ' + labelOf(i, st));
    });
  }
  function afterMarks() {
    saveProgress();
    refreshStats();
    if (narrowing()) renderPanel();
  }
  function setMark(i, st) {
    applyMark(i, st);
    afterMarks();
  }
  /* Bulk marking (F-23, XM-11, long-press): the rows the current view counts —
     the same rows a banner counts, so "mark this era read" turns its banner ✓.
     Every touched row's PREVIOUS state is snapshotted, so Undo restores a
     "reading" row as "reading", not "unread" (B-2, V-27). */
  function counted(i) { return !isInert(i) && planOk(i) && (!browsing() || browseOk(i)); }
  function rowsWhere(pred) { var out = []; for (var i = 0; i < N; i++) if (counted(i) && pred(i)) out.push(i); return out; }
  function bulkMark(list, st, what) {
    var prev = {}, changed = 0, rendered = renderedRows();
    list.forEach(function (i) {
      var before = stateOf(i);
      if (before === st) return;
      prev[D.ids[i]] = before;
      applyMark(i, st, rendered);
      changed++;
    });
    var verb = st === 'unread' ? 'cleared' : 'marked ' + st;
    if (!changed) { toast('Nothing to change in ' + what + '.'); return 0; }
    afterMarks();
    if (activeTab === 'reading') renderReading();
    toast(changed.toLocaleString('en-GB') + ' ' + verb + ' in ' + what + '.', 'Undo', function () {
      var now = renderedRows();                     // the rows rendered by the time Undo is tapped
      Object.keys(prev).forEach(function (id) { if (ID_I[id] !== undefined) applyMark(ID_I[id], prev[id], now); });
      afterMarks();
      if (activeTab === 'reading') renderReading();
      toast('Undone: ' + changed.toLocaleString('en-GB') + ' restored.');
    });
    return changed;
  }
  function bulkEra(lo, hi, st) {
    var a = Math.min(lo, hi), b = Math.max(lo, hi);
    return bulkMark(rowsWhere(function (i) { return eraOf(i) >= a && eraOf(i) <= b; }), st,
      a === b ? D.eras[a].name : D.eras[a].name + ' – ' + D.eras[b].name);
  }
  function bulkArc(a, st) { return bulkMark(rowsWhere(function (i) { return D.issues[i][2] === a; }), st, D.arcs[a].n); }
  function bulkBand(b, st) { return bulkMark(rowsWhere(function (i) { return BAND_OF_ERA[eraOf(i)] === b; }), st, D.periods[b].name); }
  function toggleBookmark(i, btn) {
    var id = D.ids[i], at = progress.bookmarks.indexOf(id);
    if (at === -1) progress.bookmarks.push(id); else progress.bookmarks.splice(at, 1);
    btn.setAttribute('aria-pressed', at === -1 ? 'true' : 'false');
    btn.textContent = at === -1 ? '★' : '☆';
    drawBookmark(i);                          // any other place the row is drawn
    saveProgress();
    renderPinbar();
  }

  /* ======================================================================
     OPEN / CLOSE, NAVIGATION
     ====================================================================== */
  function setEraOpen(e, on) {
    open.e[e] = on;
    var sec = $('.era[data-e="' + e + '"]');
    if (!sec) return;
    var body = sec.querySelector('.era-body');
    if (on && !rendered[e]) { body.innerHTML = eraBodyHtml(e); rendered[e] = true; watchOpenCards(body); }
    body.hidden = !on;
    sec.querySelector('.era-head').setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function setBandOpen(b, on) {
    open.b[b] = on;
    var sec = $('.band[data-b="' + b + '"]');
    if (!sec) return;
    sec.querySelector('.band-body').hidden = !on;
    sec.querySelector('.band-head').setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function setAll(on) {
    D.periods.forEach(function (p, b) { if (!$('.band[data-b="' + b + '"]').hidden) setBandOpen(b, on); });
    D.eras.forEach(function (era, e) {
      var s = $('.era[data-e="' + e + '"]');
      if (!s || s.hidden) return;
      setEraOpen(e, on);
      if (cardsOn()) (CARDS[e] || []).forEach(function (c) { setCardOpen(c.k, on); });   // and every arc card in it
    });
  }

  function jumpToIssue(id) {
    var i = ID_I[id];
    if (i === undefined) return false;
    if (activeTab !== 'list') showTab('list');
    if (narrowing() && !matches(i)) {
      toast('That issue is hidden by your filters.', 'Clear filters', function () { clearFilters(); jumpToIssue(id); });
      return false;
    }
    var e = eraOf(i);                                         // the era it is drawn in, in the order shown
    if (BAND_OF_ERA[e] >= 0) setBandOpen(BAND_OF_ERA[e], true);
    setEraOpen(e, true);
    if (cardsOn()) (CARDS[e] || []).forEach(function (c) { if (c.rows.indexOf(i) !== -1) setCardOpen(c.k, true); });   // the card it sits in
    var row = $('.row[data-i="' + i + '"]');
    if (!row) return false;
    row.scrollIntoView({ block: 'center' });
    row.classList.add('flash');
    setTimeout(function () { row.classList.remove('flash'); }, 1200);
    var m = row.querySelector('.mark');
    if (m) m.focus({ preventScroll: true });
    return true;
  }
  function nextUnread() {
    var filt = narrowing();
    for (var i = 0; i < N; i++) {
      if (isInert(i) || !inView(i) || (filt && !matches(i))) continue;
      if (stateOf(i) === 'unread') return jumpToIssue(D.ids[i]);
    }
    toast(filt ? 'Nothing unread matches these filters.' : 'Nothing unread — all caught up.');
    return false;
  }

  /* ======================================================================
     TABS — one nav. The filter panel lives inside the Checklist pane, so it
     shows on Checklist only. The active tab is remembered (S-29); the
     checklist itself still lands collapsed.
     ====================================================================== */
  var TABS = ['list', 'reading', 'reviews', 'settings'];
  var activeTab = 'list';
  function showTab(name) {
    if (TABS.indexOf(name) === -1) name = 'list';
    activeTab = name;
    TABS.forEach(function (t) {
      var on = t === name, b = $('#tab-' + t);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      $('#pane-' + t).hidden = !on;
    });
    if (settings.tab !== name) { settings.tab = name; saveSettings(); }
    if (name === 'settings') renderSettings();
    if (name === 'reading') renderReading();
    if (name === 'reviews') renderReviews();
  }

  /* ======================================================================
     REVIEWS — one per issue (John, 8 Oct; F-3): 1–5 stars and text, keyed
     by row id. The ✎ button (.b.rv, D-4) sits on every row; the Reviews tab
     lists them in reading order.
     ====================================================================== */
  function stars(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
  function rvTag(rv) { return rv ? (rv.r ? ' ' + '★'.repeat(rv.r) : ' noted') : ''; }
  function rvLabel(i) {
    var rv = reviews[D.ids[i]];
    return 'Review ' + D.issues[i][1] + (rv ? (rv.r ? ' (' + rv.r + ' of 5 stars)' : ' (notes)') : '');
  }
  function rvInner(i) {
    var tag = rvTag(reviews[D.ids[i]]);
    return '✎' + (tag ? '<span class="b-t">' + escapeHtml(tag) + '</span>' : '');
  }
  /* A drawn row's ✎ and bookmark star, brought up to date wherever the row is drawn: after an edit, a tap, or a merge
     (John, 9 Dec: a merged bookmark or review showed only after a reload). rendered: renderedRows(), for many at once. */
  function drawReview(i, rendered) {
    (rendered ? rendered[i] || [] : $$('.row[data-i="' + i + '"]')).forEach(function (row) {
      row.querySelectorAll('.b.rv').forEach(function (b) { b.innerHTML = rvInner(i); b.setAttribute('aria-label', rvLabel(i)); });
    });
  }
  function drawBookmark(i, rendered) {
    var on = progress.bookmarks.indexOf(D.ids[i]) !== -1;
    (rendered ? rendered[i] || [] : $$('.row[data-i="' + i + '"]')).forEach(function (row) {
      row.querySelectorAll('.b.bm').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '★' : '☆'; });
    });
  }
  function rvButton(i) {
    return '<button type="button" class="b rv" data-act="rv" data-i="' + i + '" aria-expanded="false" aria-label="' +
      escapeAttr(rvLabel(i)) + '">' + rvInner(i) + '</button>';
  }
  function reviewEditorHtml(i) {
    var title = D.issues[i][1], cur = reviews[D.ids[i]] || { r: 0, t: '' }, h = '';
    for (var n = 1; n <= 5; n++) {
      h += '<button type="button" class="star" data-act="rv-star" data-i="' + i + '" data-n="' + n + '" aria-pressed="' + (n <= cur.r) +
        '" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '">★</button>';
    }
    return '<div class="review" data-i="' + i + '"><div class="stars" role="group" aria-label="Rating for ' + escapeAttr(title) + '">' + h +
      '</div><textarea class="rvtext" data-i="' + i + '" rows="3" placeholder="Notes on ' + escapeAttr(title) + '" aria-label="Notes on ' +
      escapeAttr(title) + '">' + escapeHtml(cur.t || '') + '</textarea></div>';
  }
  function toggleReview(btn) {
    var host = btn.closest('.row'), next = host.nextElementSibling;
    if (next && next.classList.contains('review')) { next.remove(); btn.setAttribute('aria-expanded', 'false'); return; }
    host.insertAdjacentHTML('afterend', reviewEditorHtml(+btn.dataset.i));
    btn.setAttribute('aria-expanded', 'true');
    host.nextElementSibling.querySelector('textarea').focus();
  }
  /* Stars or text (undefined = leave as is). Clearing both deletes the review. */
  function commitReview(i, r, t) {
    var id = D.ids[i], cur = reviews[id] || { r: 0, t: '' };
    if (r !== undefined) cur.r = r;
    if (t !== undefined) cur.t = t;
    if (!cur.r && !cur.t) delete reviews[id]; else reviews[id] = cur;
    save(REVIEWS_KEY, reviews);
    drawReview(i);
    $$('.review[data-i="' + i + '"] .star').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n <= cur.r ? 'true' : 'false'); });
  }
  /* The Reviews tab (F-3): in reading order, tap to jump. Reviews this list
     has no issue for are listed, never dropped. */
  function renderReviews() {
    var mine = function (id) { return ID_I[id] !== undefined && !isInert(ID_I[id]); };
    var known = Object.keys(reviews).filter(mine).sort(function (x, y) { return ID_I[x] - ID_I[y]; });
    var orphans = Object.keys(reviews).filter(function (id) { return !mine(id); });
    var legacy = (load('legacy-unmatched', null) || { reviews: {} }).reviews || {};
    var x = frameOf(settings.skin) === 'x';
    /* the x frame's review card (the reference tracker's): its era and arc, the issue, the stars, the text, and Edit */
    var xItem = function (i, id, rv) {
      var e = i === undefined ? -1 : D.issueEra[i];
      return '<li class="rev-item' + (e >= 0 ? ' eratok" style="' + eraStyle(e) : '') + '">' +
        (e >= 0 ? '<span class="rev-era">' + escapeHtml(D.arcs[D.issues[i][2]].n) + ' · ' + escapeHtml(D.eras[e].name) + '</span>' +
          '<button type="button" class="linkbtn rev-name" data-act="rv-jump" data-id="' + escapeAttr(id) + '">' + escapeHtml(D.issues[i][1]) + '</button>'
          : '<span class="rev-name">' + escapeHtml(id) + '</span>') +
        (rv.r ? '<span class="rev-stars" aria-label="' + rv.r + ' of 5 stars">' + stars(rv.r) + '</span>' : '') +
        (rv.t ? '<p class="rev-t">' + escapeHtml(rv.t) + '</p>' : '') +
        (e >= 0 ? '<button type="button" class="rev-edit" data-act="rv-edit" data-id="' + escapeAttr(id) + '" aria-label="' +
          escapeAttr('Edit the review of ' + D.issues[i][1]) + '">Edit</button>' : '') + '</li>';
    };
    var item = function (name, rv, extra) {
      return '<li class="rev-item"><div class="rev-top">' + name +
        (rv.r ? '<span class="rev-stars" aria-label="' + rv.r + ' of 5 stars">' + stars(rv.r) + '</span>' : '') + (extra || '') + '</div>' +
        (rv.t ? '<p class="rev-t">' + escapeHtml(rv.t) + '</p>' : '') + '</li>';
    };
    var h = '<h2 class="pane-h' + (x ? ' vh' : '') + '">Reviews' + (known.length ? ' · ' + known.length : '') + '</h2>';   // the x frame: for screen readers, as the reference shows none
    h += known.length ? '<ol class="revlist">' + known.map(function (id) {
      var i = ID_I[id];
      if (x) return xItem(i, id, reviews[id]);
      return item('<button type="button" class="linkbtn rev-name" data-act="rv-jump" data-id="' + escapeAttr(id) + '">' + escapeHtml(D.issues[i][1]) + '</button>',
        reviews[id], '<span class="rev-era">' + escapeHtml(D.arcs[D.issues[i][2]].n) + ' · ' + escapeHtml(D.eras[D.issueEra[i]].name) + '</span>');
    }).join('') + '</ol>' : '<p class="muted">No reviews yet. Tap ✎ on any issue to rate it.</p>';
    var kept = orphans.map(function (id) { return [id, reviews[id]]; })
      .concat(Object.keys(legacy).map(function (k) { return [k, legacy[k] || {}]; }));
    if (kept.length) {
      h += '<h3 class="ssub">Kept from the previous version</h3><p class="muted">These could not be matched to an issue in this list. ' +
        'They are kept, never dropped.</p><ul class="revlist kept">' + kept.map(function (k) {
          var rv = { r: +k[1].r || 0, t: k[1].t || '' };
          return x ? xItem(undefined, k[0], rv) : item('<span class="rev-name">' + escapeHtml(k[0]) + '</span>', rv);
        }).join('') + '</ul>';
    }
    $('#reviews').innerHTML = h;
  }

  /* ======================================================================
     READING TAB (F-2) — one entry at a time over the current view (plan and
     browse filters, and the display-only ones), in reading order within the
     chosen order, never reversed. It resumes at the first entry not yet done
     until the user steps; the position is session-only. Marks go through
     setMark, so every banner and the header move with them (D-1).
     ====================================================================== */
  var reader = { id: null, touched: false };
  function readerList() {
    var filt = narrowing(), out = [];
    D.eras.forEach(function (era, e) {
      orderedEraRows(e, true).forEach(function (i) {          // story eras (T-X2 leaves the Reading tab as it was)
        if (!isInert(i) && (filt ? matches(i) : inView(i))) out.push(i);
      });
    });
    return out;
  }
  function doneLabel(i) { return (LABELS[mediumOf(i)] || LABELS.comic).read; }
  function renderReading() {
    var list = readerList(), host = $('#reader');
    if (!list.length) {
      host.innerHTML = '<p class="empty">Nothing matches the current filters.</p>';
      return;
    }
    var at = reader.id == null ? -1 : list.indexOf(ID_I[reader.id]);
    if (!reader.touched || at === -1) {
      at = 0;
      for (var k = 0; k < list.length; k++) {
        var s0 = stateOf(list[k]);
        if (s0 !== 'read' && s0 !== 'skip') { at = k; break; }
      }
    }
    var i = list[at], r = D.issues[i], arc = D.arcs[r[2]], st = stateOf(i), id = D.ids[i];
    var pinned = progress.bookmarks.indexOf(id) !== -1, done = doneLabel(i);
    reader.id = id;
    if (frameOf(settings.skin) === 'x') { host.innerHTML = xReadingHtml(i, at, list.length, st, pinned, done); return; }
    host.innerHTML = '<div class="rcard" data-i="' + i + '" data-id="' + escapeAttr(id) + '" data-s="' + st + '">' +
      '<p class="rcount">' + (at + 1).toLocaleString('en-GB') + ' of ' + list.length.toLocaleString('en-GB') + '</p>' +
      '<p class="rpills"><span class="rpill">' + escapeHtml(D.eras[D.issueEra[i]].name) + '</span>' +
      (HAS.media ? '<span class="rpill rmed">' + escapeHtml(mediumLabel(D.issueMedium[i])) + '</span>' : '') + '</p>' +
      '<h2 class="rtitle">' + escapeHtml(r[1]) + '</h2>' +
      '<p class="rmeta">' + escapeHtml(arc.n + ' · ' + D.types[r[3]].toLowerCase()) + '</p>' +
      '<p class="rstate">' + escapeHtml(labelOf(i, st)) + '</p>' +
      (r[7] ? '<p class="rnote">' + escapeHtml(r[7]) + '</p>' : '') +
      (placedText(i) ? '<p class="rplaced">' + escapeHtml(placedText(i)) + '<span class="rplaced-src">' + escapeHtml(PLACED[i].s) + '</span></p>' : '') +
      (arc.b ? '<p class="rblurb">' + escapeHtml(arc.b) + '</p>' : '') +
      '<div class="racts">' +
      '<button type="button" class="rbtn ghost" data-act="rd-skip" aria-pressed="' + (st === 'skip') + '">' + (st === 'skip' ? 'Skipped' : 'Skip') + '</button>' +
      '<button type="button" class="rbtn solid" data-act="rd-done" aria-pressed="' + (st === 'read') + '">' +
      escapeHtml(st === 'read' ? done + ' ✓' : 'Mark ' + done) + '</button></div>' +
      '<div class="rnav">' +
      '<button type="button" class="linkbtn" data-act="rd-prev"' + (at === 0 ? ' disabled' : '') + '>← Previous</button>' +
      '<button type="button" class="linkbtn" data-act="rd-pin" aria-pressed="' + pinned + '">' + (pinned ? '★ Pinned' : '☆ Pin for later') + '</button>' +
      '<button type="button" class="linkbtn" data-act="rd-next"' + (at === list.length - 1 ? ' disabled' : '') + '>Next →</button>' +
      '</div><p class="muted rkeys">Keys: ← → step · R ' + escapeHtml(done.toLowerCase()) + ' · X skip · / search</p></div>';
  }
  /* The x frame's Reading tab (John, 24 Oct; the reference tracker's): the counter, with the state in it once there
     is one; then the issue centred on the page (its era in the era's own colour, the title in the display face,
     "arc · TYPE", the note and the blurb); then Skip and Mark Read, and the nav row. The key hint stays (v3). */
  function xReadingHtml(i, at, n, st, pinned, done) {
    var r = D.issues[i], arc = D.arcs[r[2]], e = D.issueEra[i], id = D.ids[i];
    return '<p class="rcount">' + (at + 1).toLocaleString('en-GB') + ' of ' + n.toLocaleString('en-GB') +
      (st !== 'unread' ? ' · ' + escapeHtml(labelOf(i, st).toUpperCase()) : '') + '</p>' +
      '<div class="rcard" data-i="' + i + '" data-id="' + escapeAttr(id) + '" data-s="' + st + '">' +
      '<p class="rpills"><span class="rpill eratok" style="' + eraStyle(e) + '">' + escapeHtml(D.eras[e].name) + '</span>' +
      (HAS.media ? '<span class="rpill rmed">' + escapeHtml(mediumLabel(D.issueMedium[i])) + '</span>' : '') + '</p>' +
      '<h2 class="rtitle">' + escapeHtml(r[1]) + '</h2>' +
      '<p class="rmeta">' + escapeHtml(arc.n + ' · ' + D.types[r[3]] + (isCore(i) ? ' · ★ CORE' : '')) + '</p>' +
      (r[7] ? '<p class="rnote">' + escapeHtml(r[7]) + '</p>' : '') +
      (placedText(i) ? '<p class="rplaced">' + escapeHtml(placedText(i)) + '<span class="rplaced-src">' + escapeHtml(PLACED[i].s) + '</span></p>' : '') +
      (arc.b ? '<p class="rblurb">' + escapeHtml(arc.b) + '</p>' : '') + '</div>' +
      '<div class="racts">' +
      '<button type="button" class="rbtn ghost" data-act="rd-skip" aria-pressed="' + (st === 'skip') + '">' + (st === 'skip' ? 'Skipped' : 'Skip') + '</button>' +
      '<button type="button" class="rbtn solid" data-act="rd-done" aria-pressed="' + (st === 'read') + '">' +
      escapeHtml(st === 'read' ? done + ' ✓' : 'Mark ' + done) + '</button></div>' +
      '<div class="rnav">' +
      '<button type="button" class="linkbtn" data-act="rd-prev"' + (at === 0 ? ' disabled' : '') + '>← Previous</button>' +
      '<button type="button" class="linkbtn" data-act="rd-pin" aria-pressed="' + pinned + '">' + (pinned ? '★ Pinned' : '☆ Pin for later') + '</button>' +
      '<button type="button" class="linkbtn" data-act="rd-next"' + (at === n - 1 ? ' disabled' : '') + '>Next →</button>' +
      '</div><p class="muted rkeys">Keys: ← → step · R ' + escapeHtml(done.toLowerCase()) + ' · X skip · / search</p>';
  }
  function readerStep(delta) {
    var list = readerList(), at = list.indexOf(ID_I[reader.id]);
    if (at === -1) return;
    var to = Math.max(0, Math.min(list.length - 1, at + delta));
    reader.touched = true;
    reader.id = D.ids[list[to]];
    renderReading();
  }
  /* Mark from the Reading tab: the same setMark every surface uses. Setting a
     state steps on to the next entry; tapping it again clears it and stays. */
  function readerMark(want) {
    var i = ID_I[reader.id];
    if (i === undefined) return;
    var list = readerList(), at = list.indexOf(i), next = stateOf(i) === want ? 'unread' : want;
    setMark(i, next);
    if (next !== 'unread' && at !== -1 && at < list.length - 1) { reader.touched = true; reader.id = D.ids[list[at + 1]]; }
    renderReading();
  }

  /* ---- bookmarks: the pinned bar (XM-4) and the Settings list (F-28),
     both sorted as the checklist displays them ---- */
  function displayOrder(a, b) {
    var ea = eraOf(a), eb = eraOf(b);
    if (ea !== eb) return settings.rev ? eb - ea : ea - eb;
    if (settings.order === 'publication') return D.issues[a][8] - D.issues[b][8];
    if (settings.order === 'arc') return (D.issues[a][2] - D.issues[b][2]) || (a - b);
    return a - b;
  }
  function bookmarked() {
    return progress.bookmarks.map(function (id) { return ID_I[id]; })
      .filter(function (i) { return i !== undefined; }).sort(displayOrder);
  }
  function renderPinbar() {
    var list = bookmarked();
    $('#pinbar').hidden = !list.length;
    $('#pinchips').innerHTML = (frameOf(settings.skin) === 'x' && list.length ? '<span class="pin-label" aria-hidden="true">PINNED</span>' : '') + list.map(function (i) {
      return '<button type="button" class="chip pin" data-act="bm-jump" data-id="' + escapeAttr(D.ids[i]) + '">★ ' +
        escapeHtml(D.issues[i][1]) + '</button>';
    }).join('');
  }
  function removeBookmark(id) {
    var at = progress.bookmarks.indexOf(id);
    if (at === -1) return;
    progress.bookmarks.splice(at, 1);
    saveProgress();
    $$('.row[data-i="' + ID_I[id] + '"] .bm').forEach(function (btn) { btn.setAttribute('aria-pressed', 'false'); btn.textContent = '☆'; });
    renderPinbar();
    if (activeTab === 'settings') renderSettings();
  }

  /* ---- pace readout (F-18): "N left · W weeks · done Mon YYYY", from the
     same minutes maths as the header, so the two never disagree ---- */
  function paceReadout(S) {
    var t = (S || computeStats()).all;
    if (remaining(t) === 0) return 'All caught up ✓';
    var fin = finishBy(minutesLeft(t)), wk = Math.ceil(fin.weeks);
    return '<b>' + remaining(t).toLocaleString('en-GB') + '</b> left · ' + wk + (wk === 1 ? ' week' : ' weeks') + ' at ' +
      settings.pace.weekly + ' a week · done <span data-finish="' + fin.iso + '">' + escapeHtml(fin.text) + '</span>' +
      (t.ut ? ' · <span class="pace-untimed" data-untimed="' + t.ut + '">+' + t.ut + ' untimed</span>' : '');
  }
  function setPace(minutes, weekly) {
    // whole numbers only: integer minutes keep the comics-only figures exact
    if (minutes) settings.pace.minutes = Math.max(1, Math.round(minutes));
    if (weekly) settings.pace.weekly = Math.max(1, Math.round(weekly));
    saveSettings(); refreshStats();
    if (activeTab === 'settings') renderSettings();
  }

  /* ---- refresh reminder (F-34): the interval is consumed at boot, not just
     stored. The first run starts the clock; Dismiss resets it. ---- */
  var REFRESH = [['month', 'Monthly', 30], ['quarter', 'Quarterly', 91], ['year', 'Yearly', 365], ['off', 'Off', 0]];
  function refreshDays() {
    for (var k = 0; k < REFRESH.length; k++) if (REFRESH[k][0] === settings.refreshEvery) return REFRESH[k][2];
    return 0;
  }
  function checkRefresh() {
    var days = refreshDays(), last = +(settings.refreshSeen || 0);
    if (!days) return false;
    if (!last) { settings.refreshSeen = Date.now(); saveSettings(); return false; }
    if (Date.now() - last <= days * DAY) return false;
    toast('This list was last checked ' + Math.round((Date.now() - last) / DAY) + ' days ago. New issues may have shipped — reload to pick them up.',
      'Dismiss', function () { settings.refreshSeen = Date.now(); saveSettings(); });
    return true;
  }

  /* ---- safety snapshot: the full state, taken before anything that wipes
     it (Clear all progress; Replace on import), restored exactly by Undo ---- */
  function takeSnapshot() { return JSON.stringify({ progress: progress, reviews: reviews, settings: settings }); }
  function restoreSnapshot(snap) {
    var s = JSON.parse(snap), q = F.q, cr = F.creator;
    progress = s.progress;
    reviews = s.reviews;
    settings = withDefaults(s.settings);
    filtersFromSettings();
    F.q = q; F.creator = cr;                                   // search text is session-only
    saveProgress(); save(REVIEWS_KEY, reviews); saveSettings();
    rerenderAll();
  }
  function rerenderAll() {
    renderPanel(); renderList(); applyPrefs();
    if (activeTab === 'settings') renderSettings();
  }
  var confirming = '';                    // which in-page confirm is open; never window.confirm
  var bulkSel = { era: 0, from: 0, to: D.eras.length - 1 };   // range defaults to the full span (T-19)
  function clearProgress() {
    var snap = takeSnapshot();
    progress.marks = {};
    confirming = '';
    saveProgress();
    rerenderAll();
    toast('All progress cleared. Reviews and bookmarks kept.', 'Undo', function () {
      restoreSnapshot(snap);
      toast('Progress restored.');
    });
  }
  function runImportLegacy() {
    var res = importLegacy();
    rerenderAll();
    toast(legacySummary(res) || 'Nothing new to bring over from the previous version.');
    return res;
  }

  /* The header and the filter bar on the frame's arrangement (session 8). The
     page's own markup is the v9 frame's. The x frame (the reference tracker's)
     moves the same controls, so each keeps its state and its listeners: the
     version and the offline mark to the end of the offline line, Next unread
     beside the search box, the Filters button with Expand all and Collapse all
     in a row under it, and the bookmarks bar under the filter bar. A move back
     restores v9's order exactly (47-frame-v9). */
  var chrome = null;
  function placeChrome() {
    var x = frameOf(settings.skin) === 'x';
    if (!chrome) {
      chrome = { x: false, a: '', tools: $('.ptools'), badge: document.createElement('p'), ver: document.createElement('span'), ftools: document.createElement('div') };
      chrome.badge.className = 'pbadge';
      chrome.badge.textContent = 'Offline Edition — progress saves in this browser only, no account needed';
      chrome.ver.className = 'pver';                       // "· vN" never wraps on its own
      chrome.badge.append(chrome.ver);
      chrome.ftools.className = 'ftools';
    }
    var a = x && arrangeOf(settings.skin) ? JSON.stringify(arrangeOf(settings.skin)) : '';   // a skin's regions map (Template #6)
    if (x === chrome.x && a === chrome.a) return;
    if (x !== chrome.x) placeFrame(x);
    chrome.a = a;
    if (x) placeArranged();
    measureStack();
  }
  function placeFrame(x) {
    chrome.x = x;
    var tag = $('#buildtag'), net = $('#netState'), sep = tag.previousSibling, next = $('[data-act="next"]');
    var all = [$('[data-act="expand-all"]'), $('[data-act="collapse-all"]')], tog = $('.ftoggle'), fbar = $('.fbar'), pin = $('#pinbar');
    if (x) {
      $('.ptitle').after(chrome.badge);
      chrome.ver.append(sep, tag, net);
      chrome.tools.remove();
      fbar.append(next);
      chrome.ftools.append(tog, all[0], all[1]);
      fbar.after(chrome.ftools);
      $('#fpanel').after(pin);
    } else {
      $('.pmeta').append(sep, tag, net);
      chrome.badge.remove();
      $('#pprog').after(chrome.tools);
      chrome.tools.append(next, all[0], all[1]);
      fbar.insertBefore(tog, $('#q'));
      chrome.ftools.remove();
      $('#fpanel').before(pin);
    }
    next.classList.toggle('jump', x);
    next.innerHTML = x ? 'Next unread<span aria-hidden="true"> →</span>' : 'Next unread';
    renderPinbar();
  }
  /* The x frame's parts where the active skin's map puts them, or back in the x frame's own places (Template #6). Whole
     elements move, so every control keeps its state; one already in place isn't touched. The page's top: the header and
     the stack holding the tab bar. The list's top: the tools row and the pinned bar. The header: its parts beside the
     title or under it. Era boxes and arc cards are drawn into their slots (eraHeadArranged, cardTitleParts). */
  function putBefore(els, anchor) {
    for (var i = els.length - 1; i >= 0; i--) { if (els[i].nextElementSibling !== anchor) anchor.before(els[i]); anchor = els[i]; }
  }
  function placeArranged() {
    var cs = slotsOf('chrome') || { top: ['header', 'tabs'], list: ['tools', 'pins'] };
    var el = { header: $('#phead'), tabs: $('#stack'), tools: $('#fpanel'), pins: $('#pinbar') }, get = function (k) { return el[k]; };
    putBefore(cs.top.map(get), $('#main'));
    putBefore(cs.list.map(get), $('#eranav'));
    placeHeader(slotsOf('header'));
  }
  function placeHeader(sl) {
    var ph = $('#phead'), pp = $('#pprog'), title = $('#wordmark'), row = $('#phead > .hrow'), below = $('#phead > .hbelow');
    var part = { badge: chrome.badge, strapline: $('#phead .pmeta'), bar: $('#phead .pbar'), stats: $('#phead .pstats') };
    if (sl) {
      if (!row) {
        row = document.createElement('div'); row.className = 'hrow';
        row.innerHTML = '<div class="hslot" data-slot="row"></div>';
        below = document.createElement('div'); below.className = 'hslot hbelow'; below.setAttribute('data-slot', 'below');
        ph.prepend(row); row.prepend(title); row.after(below);
      }
      sl.row.forEach(function (k) { if (part[k]) row.lastElementChild.append(part[k]); });
      sl.below.forEach(function (k) { if (part[k]) below.append(part[k]); });
      below.after(pp);                                       // #pprog keeps what no map moves (a per-format list)
    } else if (row) {                                        // the x frame's order
      ph.prepend(title);
      title.after(part.badge); part.badge.after(part.strapline); part.strapline.after(pp);
      if (part.stats) pp.prepend(part.stats);
      if (part.bar) pp.prepend(part.bar);
      row.remove(); below.remove();
    }
  }

  /* ---- preferences: on/off settings. CSS-only ones become root flags in
     applyPrefs; the ones that change what is rendered re-render the list. ---- */
  var PREFS = { showJump: 'css', badges: 'css', combo: 'css', rev: 'list', reveal: 'list', gapNotes: 'list', swipe: 'css', press: 'css', dys: 'css',
                mini: 'stats', banner: 'stats', table: HAS.place ? 'list' : 'css' };   // table view leaves out placement lines (T6)
  function applyPrefs() {
    var root = document.documentElement;
    placeChrome();
    $('[data-act="next"]').hidden = !settings.showJump;
    root.setAttribute('data-badges', settings.badges ? '1' : '0');
    root.setAttribute('data-combo', settings.combo ? '1' : '0');
    root.setAttribute('data-reveal', settings.reveal ? '1' : '0');
    root.setAttribute('data-layout', settings.layout);
    root.setAttribute('data-skin', settings.skin);
    root.setAttribute('data-frame', frameOf(settings.skin));
    if (arrangeOf(settings.skin)) root.setAttribute('data-arrange', '1'); else root.removeAttribute('data-arrange');   // Template #6
    root.setAttribute('data-paper', paperOn() ? settings.paper : 'default');   // T10: off, the skin's own page; the saved paper kept
    root.setAttribute('data-ring', settings.ring);
    LOOK.forEach(function (l) { root.setAttribute('data-' + l[1], settings[l[0]]); });
    root.setAttribute('data-dys', settings.dys ? '1' : '0');
    root.setAttribute('data-table', settings.table ? '1' : '0');
    /* the browser's own chrome follows the skin's paper (F-39) */
    var tc = $('meta[name="theme-color"]'), bg = document.body ? getComputedStyle(document.body).backgroundColor : '';
    if (tc) tc.setAttribute('content', bg && !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(bg) ? bg : D.franchise.theme);
  }
  /* a Look setting: validated, stored in the one store, applied as a root
     attribute. Mark style also changes the glyphs, so the rows re-render. */
  function setLook(k, v) {
    var was = layoutOf(settings.skin);
    if (k === 'skin') { if (SKINS.indexOf(v) === -1) return; settings.skin = v; }
    else if (k === 'paper') { if (!paperOn() || !PAPERS.some(function (p) { return p[0] === v; })) return; settings.paper = v; }
    else if (k === 'ring') { if (!HAS.rings || (v !== 'default' && RING_IDS.indexOf(v) === -1)) return; settings.ring = v; }
    else { var l = lookOf(k); if (!l || !lookOk(l, v)) return; settings[k] = v; }
    saveSettings(); applyPrefs();
    if (layoutOf(settings.skin) !== was) { rerenderAll(); if (activeTab === 'reading') renderReading(); }   // another arrangement: draw it all again
    else if (k === 'marks') { renderList(); if (activeTab === 'reading') renderReading(); }
    if (activeTab === 'settings') renderSettings();
  }
  /* The skin beacon (F-57): styles.css declares the token contract it was
     written for (SKIN_OK, at the top); a stylesheet from an older build (a
     stale cache) is caught. */
  function pageSheets() {                                      // the stylesheets the page loaded (not the signature skin's)
    var sig = $('#skin-signature');
    return Array.prototype.filter.call(document.styleSheets, function (sh) { return !sig || sh !== sig.sheet; });
  }
  function skinBeacon() {
    var sheets = pageSheets(), v = null;
    if (!sheets.length) return null;                           // nothing loaded to check
    for (var k = 0; k < sheets.length && v === null; k++) {
      var rules = null;
      try { rules = sheets[k].cssRules; } catch (e) { rules = null; }
      for (var j = 0; rules && j < rules.length; j++) {
        if (rules[j].selectorText === ':root' && rules[j].style.getPropertyValue('--skin-ok')) { v = rules[j].style.getPropertyValue('--skin-ok').trim(); break; }
      }
    }
    return v;
  }
  function checkBeacon() {
    var v = skinBeacon();
    if (v === null && !pageSheets().length) return false;
    if (v === SKIN_OK) return false;
    toast('The page styles are out of date (' + (v ? 'version ' + v : 'missing') + '). Reload to get the current version.', 'Reload',
      function () { location.reload(); });
    return true;
  }
  /* A stale mix (the first in-place migration's upgrade proof, 8 Oct). GitHub
     Pages lets a browser keep every file for 10 minutes, and within them a
     reload takes scripts and styles from the browser's caches (its memory
     cache never even asks the service worker), so after a deploy this app.js
     can arrive with an older data.js or styles.css. Before anything reads the
     data: if it isn't the shape this app reads, or the stylesheet's beacon is
     another build's, load both again at an address no cache holds and start
     over, once. If they are still stale, say so; never loop. */
  function staleShell() {
    var beacon = '';
    try { beacon = getComputedStyle(document.documentElement).getPropertyValue('--skin-ok').trim(); } catch (e) { beacon = ''; }
    var ok = D && D.franchise && D.flagBits && D.ids && D.issues && D.eras && D.arcs && D.pullMono && D.typeColours && D.issueCoreFor &&
             typeof D.version === 'number';
    if (ok && (beacon === '' || beacon === SKIN_OK)) return false;     // '' = no stylesheet computed yet: the beacon toast covers it
    var app = document.getElementById('app'), stamp = Date.now();
    if (window.__shellRetried) {
      if (app) { app.setAttribute('aria-busy', 'false'); app.textContent = 'This page is halfway through an update. Close it and open it again in a few minutes.'; }
      return true;
    }
    window.__shellRetried = true;
    if (app) app.textContent = 'Updating to the latest version…';
    var css = document.createElement('link'), js = document.createElement('script'), left = 2;
    css.rel = 'stylesheet'; css.href = './styles.css?r=' + stamp;
    js.src = './data.js?r=' + stamp;
    var done = function () {
      if (--left) return;
      Array.prototype.forEach.call(document.querySelectorAll('link[rel="stylesheet"]'), function (l) { if (l !== css) l.remove(); });
      start();
    };
    once(css, ['load', 'error'], done);
    once(js, ['load', 'error'], done);
    document.head.appendChild(css);
    document.head.appendChild(js);
    return true;
  }
  function togglePref(k) {
    if (!PREFS[k]) return;
    settings[k] = !settings[k];
    saveSettings(); applyPrefs();
    if (PREFS[k] === 'list') renderList();
    if (PREFS[k] === 'stats') renderHeader(computeStats());
    renderSettings();
  }

  /* ---- era navigation (XM-8): a jump bar above the checklist — chips, a
     dropdown, or none (plain scroll, the default). It jumps, it never filters:
     the Story section's era chips are the filter. ---- */
  function renderEraNav(visEra) {
    var bar = $('#eranav'), eras = D.eras.map(function (e, i) { return i; }).filter(function (e) { return visEra[e]; });
    if (settings.rev) eras.reverse();
    bar.hidden = !HAS.eras || settings.eraNav === 'scroll' || !eras.length;
    if (bar.hidden) { $('#eranavIn').innerHTML = ''; return; }
    $('#eranavIn').innerHTML = settings.eraNav === 'chips'
      ? eras.map(function (e) { return '<button type="button" class="chip" data-act="era-jump" data-e="' + e + '">' + escapeHtml(D.eras[e].name) + '</button>'; }).join('')
      : '<select class="erasel" id="eraJump" aria-label="Jump to an era"><option value="">Jump to an era…</option>' +
        eras.map(function (e) { return '<option value="' + e + '">' + escapeHtml(D.eras[e].name) + '</option>'; }).join('') + '</select>';
  }
  function jumpToEra(e) {
    if (activeTab !== 'list') showTab('list');
    var sec = $('.era[data-e="' + e + '"]');
    if (!sec || sec.hidden) return false;
    if (BAND_OF_ERA[e] >= 0) setBandOpen(BAND_OF_ERA[e], true);
    setEraOpen(e, true);
    sec.scrollIntoView({ block: 'start' });
    sec.querySelector('.era-head').focus({ preventScroll: true });
    return true;
  }

  /* ======================================================================
     SYNC AND BACKUP (decided 3 Oct). Two formats, both prefixed from
     franchise.key, so one tracker never accepts another's code (D-7):
     - QR (compact): a version, the dataVersion hash, every row's mark as a
       2-bit state in the CURRENT row order (run-length or raw packing,
       whichever is smaller) and the bookmarks as positions, base64url. Only
       valid for the same list: a different dataVersion is refused. The QR
       holds it as a #sync= link, so scanning opens the tracker and merges.
     - Full (copy-code, #sync= link, backup file): id-keyed JSON with marks,
       bookmarks, reviews and settings. Tolerant: unknown ids are ignored and
       rows added since stay unread (X-3).
     Import is Merge (the default; never downgrades a read mark) or Replace
     (exact, after an in-page confirm, with a full-state snapshot and Undo).
     ====================================================================== */
  var TAG = D.franchise.key.toUpperCase().replace(/[^A-Z0-9]/g, '') + ':';
  var SBIT = { unread: 0, read: 1, reading: 2, skip: 3 }, SNAME = ['unread', 'read', 'reading', 'skip'];
  var STALE_QR = 'That QR code was made from a different version of this list, so its positions would not line up. ' +
    'Use the copy-code or a backup file instead: they survive list updates.';
  function toB64url(bin) { return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function fromB64url(str) {
    var b = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    return atob(b);
  }
  function utf8ToB64url(str) { return toB64url(unescape(encodeURIComponent(str))); }
  function b64urlToUtf8(str) { return decodeURIComponent(escape(fromB64url(str))); }
  function pushVarint(out, n) { while (n > 127) { out.push((n % 128) + 128); n = Math.floor(n / 128); } out.push(n); }
  function readVarint(bin, at) {
    var n = 0, mul = 1, c;
    do {
      if (at.i >= bin.length) throw new Error(STALE_QR);
      c = bin.charCodeAt(at.i++);
      n += (c % 128) * mul; mul *= 128;
    } while (c >= 128);
    return n;
  }
  function bytesToBin(arr) { var bin = ''; for (var k = 0; k < arr.length; k++) bin += String.fromCharCode(arr[k]); return bin; }

  /* ---- the compact QR code ---- */
  function packQR() {
    var states = [], rle = [], raw = [], body = [], i, j;
    for (i = 0; i < N; i++) states.push(isInert(i) ? 0 : SBIT[stateOf(i)]);
    for (i = 0; i < N; i = j) {                                // runs: one varint each, length x 4 + state
      for (j = i; j < N && states[j] === states[i]; j++) { /* extend the run */ }
      pushVarint(rle, (j - i) * 4 + states[i]);
    }
    for (i = 0; i < N; i += 4) raw.push(states[i] | (states[i + 1] || 0) << 2 | (states[i + 2] || 0) << 4 | (states[i + 3] || 0) << 6);
    var useRle = rle.length <= raw.length;
    body.push(useRle ? 1 : 2);
    pushVarint(body, N);
    body = body.concat(useRle ? rle : raw);
    var marks = bookmarked().slice().sort(function (a, b) { return a - b; }), prev = 0;
    pushVarint(body, marks.length);
    marks.forEach(function (p) { pushVarint(body, p - prev); prev = p; });
    return TAG + 'q3.' + D.dataVersion + '.' + toB64url(bytesToBin(body));
  }
  function unpackQR(rest) {
    var dot = rest.indexOf('.');
    if (rest.slice(0, dot) !== D.dataVersion) throw new Error(STALE_QR);
    var bin = fromB64url(rest.slice(dot + 1)), at = { i: 1 }, mode = bin.charCodeAt(0), n = readVarint(bin, at);
    if (n !== N || (mode !== 1 && mode !== 2)) throw new Error(STALE_QR);
    var states = [], i;
    if (mode === 1) {
      while (states.length < n) {
        var v = readVarint(bin, at), len = Math.floor(v / 4);
        if (!len || states.length + len > n) throw new Error(STALE_QR);
        for (i = 0; i < len; i++) states.push(v % 4);
      }
    } else {
      for (i = 0; i < n; i++) states.push((bin.charCodeAt(at.i + (i >> 2)) >> ((i & 3) * 2)) & 3);
      at.i += Math.ceil(n / 4);
    }
    var out = { marks: {}, bookmarks: [] }, nb = readVarint(bin, at), pos = 0;
    states.forEach(function (st, k) { if (st && !isInert(k)) out.marks[D.ids[k]] = SNAME[st]; });
    for (i = 0; i < nb; i++) { pos += readVarint(bin, at); if (pos < N) out.bookmarks.push(D.ids[pos]); }
    return out;
  }
  function qrText() { return location.href.split('#')[0] + '#sync=' + packQR(); }

  /* ---- the full, id-keyed format. v4 (8 Oct) keys reviews by row id; v3
     keyed them by arc, and a v3 code or backup still reads, each arc's review
     going to the arc's first issue (John, 8 Oct). ---- */
  var FULL_V = 4;
  function fullBody() {
    return { v: FULL_V, key: D.franchise.key, dataVersion: D.dataVersion, at: Date.now(),
             marks: progress.marks, bookmarks: progress.bookmarks, reviews: reviews, settings: settings };
  }
  function fullCode() { return TAG + 's4.' + utf8ToB64url(JSON.stringify(fullBody())); }
  function arcReviewsToIssues(byArc) {
    var out = {};
    Object.keys(byArc).forEach(function (arcId) {
      var r = byArc[arcId], a = ARC_I[arcId], first = a === undefined ? -1 : firstRowOfArc(a);
      if (first >= 0 && r && typeof r === 'object') out[D.ids[first]] = { r: +r.r || 0, t: String(r.t || '') };
    });
    return out;
  }
  function bodyData(body) {
    if (!body || typeof body !== 'object' || (body.v !== 3 && body.v !== 4)) {
      throw new Error(body && body.v > FULL_V ? 'That backup is from a newer version of the tracker: update this one first.'
                                               : 'That is not a backup from this version of the tracker.');
    }
    if (body.key !== D.franchise.key) throw new Error('That backup is from a different tracker.');
    var marks = {}, rv = body.reviews && typeof body.reviews === 'object' ? body.reviews : {};
    Object.keys(body.marks || {}).forEach(function (id) { if (CYCLE.indexOf(body.marks[id]) > 0) marks[id] = body.marks[id]; });
    return { marks: marks, bookmarks: (Array.isArray(body.bookmarks) ? body.bookmarks : []).map(String),
             reviews: body.v === 3 ? arcReviewsToIssues(rv) : rv, settings: body.settings || null };
  }

  /* ---- old (v2) codes: positions in v2's key order. Migrated rows keep
     their old numeric key as id; retiredIds keep their slots, so a retired
     issue cannot shift every later position (X-2). ---- */
  function legacyOrder() {
    var seen = {}, out = [];
    D.ids.concat(D.retiredIds || []).forEach(function (id) { if (/^\d+$/.test(id) && !seen[id]) { seen[id] = 1; out.push(id); } });
    return out.sort(function (a, b) { return +a - +b; });
  }
  function readV2Code(rest) {
    var body;
    try { body = JSON.parse(decodeURIComponent(escape(atob(rest)))); } catch (e) { throw new Error('That old code could not be read.'); }
    var order = legacyOrder();
    var d = order.length ? order.length + '-' + order[0] + '-' + order[order.length - 1] : '';
    if (body.d !== d) throw new Error('That old code was made from a different version of the old list, so its positions would not line up.');
    var bin = atob(body.p || ''), out = { marks: {}, bookmarks: [], reviews: {} };
    order.forEach(function (id, k) {
      var v = (bin.charCodeAt(k >> 2) >> (6 - (k & 3) * 2)) & 3;     // v2 packed the first row in the high bits
      if (v && ID_I[id] !== undefined && !isInert(ID_I[id])) out.marks[id] = SNAME[v];
    });
    (body.b || []).forEach(function (k) { if (ID_I[String(k)] !== undefined) out.bookmarks.push(String(k)); });
    Object.keys(body.r || {}).forEach(function (k) {                 // per-issue reviews, exactly
      var i = ID_I[String(k)], r = body.r[k] || {};
      if (i === undefined || isInert(i) || (!(+r.r) && !r.t)) return;
      out.reviews[String(k)] = { r: +r.r || 0, t: String(r.t || '') };
    });
    return out;
  }

  /* ---- reading any code: QR, full, a #sync= link, or an old v2 code ---- */
  function parseCode(text) {
    text = String(text || '').trim();
    var link = text.match(/#sync=(.+)$/);
    if (link) text = decodeURIComponent(link[1]);
    if (text.indexOf(TAG + 'q3.') === 0) return { kind: 'qr', data: unpackQR(text.slice(TAG.length + 3)) };
    if (text.indexOf(TAG + 's4.') === 0 || text.indexOf(TAG + 's3.') === 0) {
      var body;
      try { body = JSON.parse(b64urlToUtf8(text.slice(TAG.length + 3))); } catch (e) { throw new Error('That code is damaged: copy it again.'); }
      return { kind: 'full', data: bodyData(body) };
    }
    var leg = D.franchise.storage && D.franchise.storage.legacy;
    if (leg && leg.qrPrefix && text.indexOf(leg.qrPrefix) === 0) return { kind: 'v2', data: readV2Code(text.slice(leg.qrPrefix.length)) };
    if (/^[A-Z0-9]+[0-9]*:/.test(text)) throw new Error('That code is from a different tracker.');
    throw new Error('That is not a sync code for this tracker.');
  }
  function parseBackupFile(txt) {
    var body;
    try { body = JSON.parse(txt); } catch (e) { throw new Error('That file is not a backup.'); }
    if (!body || body.format !== 'pull-list-backup') throw new Error('That file is not a backup from this tracker.');
    return { kind: 'full', data: bodyData(body) };
  }

  /* ---- Merge: fills in, never downgrades a read mark ---- */
  function mergeIn(data) {
    var res = { marks: 0, kept: 0, unknown: 0, bookmarks: 0, reviews: 0 }, newBm = [], newRv = [];
    Object.keys(data.marks || {}).forEach(function (id) {
      var st = data.marks[id], i = ID_I[id];
      if (CYCLE.indexOf(st) < 1) return;
      if (i === undefined || isInert(i)) { res.unknown++; return; }      // rows that left the list: ignored
      var cur = stateOf(i);
      if (cur === st) return;
      if (cur === 'read') { res.kept++; return; }
      applyMark(i, st); res.marks++;
    });
    (data.bookmarks || []).forEach(function (id) {
      if (ID_I[id] !== undefined && progress.bookmarks.indexOf(id) === -1) { progress.bookmarks.push(id); res.bookmarks++; newBm.push(ID_I[id]); }
    });
    Object.keys(data.reviews || {}).forEach(function (id) {
      var r = data.reviews[id], i = ID_I[id];
      if (i === undefined || isInert(i) || reviews[id] || !r || (!r.r && !r.t)) return;
      reviews[id] = { r: +r.r || 0, t: String(r.t || '') }; res.reviews++; newRv.push(i);
    });
    if (newBm.length || newRv.length) {                 // the rows already drawn show them now, not after a reload
      var rendered = renderedRows();
      newBm.forEach(function (i) { drawBookmark(i, rendered); });
      newRv.forEach(function (i) { drawReview(i, rendered); });
    }
    afterMarks();
    save(REVIEWS_KEY, reviews);
    renderPinbar();
    if (activeTab === 'reading') renderReading();
    return res;
  }
  function mergeSummary(res) {
    var bits = [];
    if (res.marks) bits.push(res.marks + ' mark' + (res.marks === 1 ? '' : 's'));
    if (res.bookmarks) bits.push(res.bookmarks + ' bookmark' + (res.bookmarks === 1 ? '' : 's'));
    if (res.reviews) bits.push(res.reviews + ' review' + (res.reviews === 1 ? '' : 's'));
    return (bits.length ? 'Merged ' + bits.join(', ') + '.' : 'Nothing new to merge.') +
      (res.kept ? ' Kept ' + res.kept + ' read mark' + (res.kept === 1 ? '' : 's') + ' you already had.' : '') +
      (res.unknown ? ' ' + res.unknown + ' no longer in the list.' : '');
  }
  /* ---- Replace: exact, snapshotted, undoable. A QR code carries progress
     only, so it replaces progress only; a full code replaces everything. ---- */
  function replaceWith(parsed) {
    var snap = takeSnapshot(), data = parsed.data, q = F.q, cr = F.creator;
    progress = { marks: JSON.parse(JSON.stringify(data.marks)), bookmarks: data.bookmarks.slice() };
    if (parsed.kind === 'full') {
      reviews = JSON.parse(JSON.stringify(data.reviews));
      if (data.settings) { settings = withDefaults(JSON.parse(JSON.stringify(data.settings))); filtersFromSettings(); F.q = q; F.creator = cr; }
      save(REVIEWS_KEY, reviews);
    }
    saveProgress(); saveSettings();
    rerenderAll();
    toast('Replaced from the ' + (parsed.kind === 'full' ? 'backup' : 'code') + '.', 'Undo', function () { restoreSnapshot(snap); toast('Restored what you had before.'); });
  }

  /* ---- UI state (session-only) and actions ---- */
  var sync = { open: false, pending: null, error: '' };
  function readCode(text) {
    try { sync.pending = parseCode(text); sync.error = ''; }
    catch (e) { sync.pending = null; sync.error = e.message; }
    confirming = '';
    showImport();
  }
  /* a pending import (or its error) opens Backup, so it never waits inside a closed section */
  function showImport() {
    if (!secOpen('s', 'backup')) { settings.settingsOpen.push('backup'); saveSettings(); }
    if (activeTab === 'settings') renderSettings();
  }
  function readFile(file) {
    var fr = new FileReader();
    once(fr, ['load', 'error'], function (ev) {
      if (ev.type === 'error') { sync.pending = null; sync.error = 'That file could not be read.'; }
      else {
        try { sync.pending = parseBackupFile(fr.result); sync.error = ''; }
        catch (e) { sync.pending = null; sync.error = e.message; }
      }
      confirming = '';
      showImport();
    });
    fr.readAsText(file);
  }
  function exportBackup() {
    var body = fullBody(), out = { format: 'pull-list-backup' };
    Object.keys(body).forEach(function (k) { out[k] = body[k]; });
    var json = JSON.stringify(out, null, 1), name = D.franchise.key + '-backup-' + new Date(Date.now()).toISOString().slice(0, 10) + '.json';
    var a = document.createElement('a');
    a.href = window.URL && window.URL.createObjectURL && window.Blob ? window.URL.createObjectURL(new window.Blob([json], { type: 'application/json' }))
                                                                    : 'data:application/json;charset=utf-8,' + encodeURIComponent(json);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    toast('Backup saved as ' + name + '.');
    return json;
  }
  /* one registration helper for one-off events (the lazy QR script, a file
     read): keeps the listener budget honest */
  function once(target, types, fn) {
    types.forEach(function (type) { target.addEventListener(type, fn, { once: true }); });
  }
  function withQR(fn) {
    if (window.qrcode) { fn(); return; }
    var sc = $('script[data-qr]');
    if (!sc) { sc = document.createElement('script'); sc.src = './qrcode.js'; sc.setAttribute('data-qr', '1'); document.head.appendChild(sc); }
    once(sc, ['load', 'error'], fn);
  }
  function drawQR() {
    var box = $('#qrbox');
    if (!box) return;
    if (!window.qrcode) { box.innerHTML = '<p class="muted">The QR maker could not load (offline?). Use the copy-code below.</p>'; return; }
    try {
      var q = window.qrcode(0, 'L');
      q.addData(qrText());
      q.make();
      box.innerHTML = q.createSvgTag({ scalable: true, alt: 'Sync QR code' });
      box.setAttribute('data-version', String((q.getModuleCount() - 17) / 4));
    } catch (e) {                                              // over capacity: fall back to the copy-code, cleanly
      box.innerHTML = '<p class="muted">Too much progress for a QR code: use the copy-code below instead.</p>';
      box.setAttribute('data-version', '');
    }
  }
  function copyText(text, what) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(what + ' copied.'); }, function () { toast('Copy failed: select it and copy by hand.'); });
    } else {
      var out = $('#syncOut'); if (out) { out.focus(); out.select(); }
      toast('Selected: copy it with your device\'s Copy.');
    }
  }
  /* #sync= on open (XM-6): merge, report, and clear the link. */
  function importFromHash() {
    var m = location.hash.match(/^#sync=(.+)$/);
    if (!m) return false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* file:// */ }
    try { toast(mergeSummary(mergeIn(parseCode(decodeURIComponent(m[1])).data))); }
    catch (e) { toast(e.message); }
    return true;
  }
  function backupHtml() {
    var h = srow('Sync', '<button type="button" class="tool" data-act="sync-show" aria-expanded="' + sync.open + '">' +
      (sync.open ? 'Hide sync code' : 'Show sync code') + '</button>');
    if (sync.open) {
      h += '<div class="syncbox"><div class="qrbox" id="qrbox" aria-label="QR code: scan it on your other device"><p class="muted">Making the QR code…</p></div>' +
        '<p class="muted shelp">Scan it on your other device, or copy the code. The QR holds marks and bookmarks; the code also carries reviews and settings.</p>' +
        '<textarea class="synctext" id="syncOut" readonly rows="3" aria-label="Your sync code">' + escapeHtml(fullCode()) + '</textarea>' +
        '<button type="button" class="tool" data-act="sync-copy">Copy code</button><button type="button" class="tool" data-act="sync-link">Copy link</button></div>';
    }
    h += '<h3 class="ssub">Bring data in</h3><textarea class="synctext" id="syncIn" rows="2" placeholder="Paste a sync code or link" aria-label="Paste a sync code"></textarea>' +
      '<button type="button" class="tool" data-act="sync-read">Read code</button>';
    if (sync.error) h += '<p class="syncerr" role="alert">' + escapeHtml(sync.error) + '</p>';
    if (sync.pending) {
      var d = sync.pending.data, nm = Object.keys(d.marks).length, nb = d.bookmarks.length, nr = Object.keys(d.reviews || {}).length;
      h += '<div class="confirm syncpend"><p>' + (sync.pending.kind === 'v2' ? 'A code from the previous version: ' : sync.pending.kind === 'qr' ? 'A QR code: ' : 'A backup: ') +
        nm + ' mark' + (nm === 1 ? '' : 's') + ', ' + nb + ' bookmark' + (nb === 1 ? '' : 's') + (nr ? ', ' + nr + ' review' + (nr === 1 ? '' : 's') : '') + '.</p>' +
        (confirming === 'replace'
          ? '<p>Replace everything here with it? What you have now is kept for Undo.</p><button type="button" class="tool danger" data-act="sync-replace-yes">Replace everything</button>' +
            '<button type="button" class="tool" data-act="sync-replace-no">Cancel</button>'
          : '<button type="button" class="tool" data-act="sync-merge">Merge (keeps what you have read)</button>' +
            '<button type="button" class="tool" data-act="sync-replace-ask">Replace…</button>') + '</div>';
    }
    h += '<h3 class="ssub">Backup file</h3><button type="button" class="tool" data-act="backup-export">Export backup</button>' +
      '<label class="tool filelabel">Import from file<input class="vh" type="file" id="importFile" accept=".json,application/json"></label>';
    return h;
  }

  /* ======================================================================
     SETTINGS — sectioned (F-4); string templates like everything else
     ====================================================================== */
  function seg(act, label, opts, cur) {
    return '<div class="seg" role="group" aria-label="' + escapeAttr(label) + '">' + opts.map(function (o) {
      return '<button type="button" class="segbtn" data-act="' + act + '" data-v="' + escapeAttr(o[0]) + '" aria-pressed="' +
        (String(o[0]) === String(cur)) + '">' + escapeHtml(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  /* A label and its controls. The controls move as one block: beside the
     label when they all fit on its line, otherwise on their own line under
     it, never split between the two (John's phone, 5 Oct). */
  function srow(label, control) {
    return '<div class="srow"><span class="slabel">' + escapeHtml(label) + '</span><div class="sctl">' + control + '</div></div>';
  }
  /* Settings sections collapse like the filter panel (decided 4 Oct), each
     head carrying an icon and a live one-line summary of what is set. */
  var SETTINGS_SECTIONS = { reading: ['◷', 'Reading behaviour'], look: ['◐', 'Look'], display: ['◧', 'Display'], touch: ['☝', 'Touch'],
                            bulk: ['☑', 'Bulk actions'], data: ['▤', 'Data'], backup: ['⇄', 'Backup'], offline: ['⇣', 'Offline'] };
  function presetLabel(list, v) {
    for (var k = 0; k < list.length; k++) if (list[k][2] === v) return list[k][1] + ' ';
    return '';
  }
  function settingsSummary(k) {
    var bits = [];
    if (k === 'reading') {
      bits.push(presetLabel(PACE_MINUTES, settings.pace.minutes) + settings.pace.minutes + ' min',
                presetLabel(PACE_WEEKLY, settings.pace.weekly) + settings.pace.weekly + ' a week');
      if (perFormat()) bits.push('per format');
      if (HAS.events && settings.events === 'complete') bits.push('Complete events');
      if (!settings.showJump) bits.push('no Next unread');
    } else if (k === 'look') {
      bits.push(SKIN_NAMES[settings.skin] + ' skin');
      if (paperOn() && settings.paper !== 'default') bits.push(PAPERS.filter(function (p) { return p[0] === settings.paper; })[0][1] + ' paper');
      if (HAS.rings && settings.ring !== 'default') bits.push(ringLabel(settings.ring) + ' ring');
      LOOK.forEach(function (l) {
        if (settings[l[0]] === l[4] || (l[0] === 'eraHues' && !HAS.eras)) return;
        var o = l[3].filter(function (x) { return x[0] === settings[l[0]]; })[0];
        bits.push({ eraHues: 'one era colour', textSize: o[1].toLowerCase() + ' text', density: o[1].toLowerCase(), tap: o[1].toLowerCase() + ' buttons',
                    marks: o[1].toLowerCase() + ' marks' }[l[0]]);
      });
      if (settings.dys) bits.push('dyslexia-friendly font');
    } else if (k === 'display') {
      bits.push(settings.badges ? 'Badges' : 'No badges', settings.layout === 'rows' ? 'Labels on rows' : 'Headings');
      if (HAS.eras) bits.push({ scroll: 'Plain scroll', chips: 'Era chips', dropdown: 'Era dropdown' }[settings.eraNav]);
      if (settings.combo) bits.push('combo badge');
      if (HAS.reveal && settings.reveal) bits.push('tap to reveal');
      if (HAS.gapNotes && !settings.gapNotes) bits.push('no gap notes');
      if (HAS.eras && settings.rev) bits.push('newest era first');
      if (settings.table) bits.push('table view');
      if (settings.banner) bits.push('banner');
      if (settings.mini !== (frameOf(settings.skin) === 'v9')) bits.push(settings.mini ? 'mini bar' : 'no mini bar');   // only when it isn't the frame's default
    } else if (k === 'touch') {
      bits.push(settings.swipe && settings.press ? 'Swipe and long-press on' : settings.swipe ? 'Swipe on' : settings.press ? 'Long-press on' : 'Gestures off');
    } else if (k === 'bulk') {
      bits.push('Expand, collapse, mark ' + (HAS.eras ? 'eras and ranges' : 'everything'));
    } else if (k === 'data') {
      var r = REFRESH.filter(function (x) { return x[0] === settings.refreshEvery; })[0], nb = bookmarked().length;
      bits.push(r && r[2] ? r[1] + ' reminder' : 'No reminder', nb + ' bookmark' + (nb === 1 ? '' : 's'));
    } else if (k === 'backup') {
      bits.push(sync.pending ? 'An import is waiting' : 'Sync code and backup file');
    } else if (k === 'offline') {
      bits.push(offlineState().short);
      if (pwa.update) bits.push('update ready');
      if (pwa.online === false) bits.push('offline now');
    }
    return bits.join(' · ');
  }
  function sset(id, body) {
    return secHtml('s', id, SETTINGS_SECTIONS[id][0], SETTINGS_SECTIONS[id][1], settingsSummary(id), false, body);
  }
  function pref(k, label) {
    return '<button type="button" class="chip" data-act="pref" data-k="' + k + '" aria-pressed="' + !!settings[k] + '">' + escapeHtml(label) + '</button>';
  }
  /* On/off settings, a group of them under one name. The v9 frame shows them as chips in one row; the x frame as the
     reference tracker's switches (John, 24 Oct), one row each: a group of one is a row with the group's name and the
     setting's words under it, a larger group a sub-heading over a row per setting. */
  function prefs(group, list) {
    list = list.filter(Boolean);
    if (frameOf(settings.skin) !== 'x') return srow(group, list.map(function (p) { return pref(p[0], p[1]); }).join(''));
    var row = function (k, label, desc) {
      return '<div class="srow trow"><span class="slabel">' + escapeHtml(label) + (desc ? '<span class="sdesc">' + escapeHtml(desc) + '</span>' : '') + '</span>' +
        '<div class="sctl"><button type="button" class="tog" data-act="pref" data-k="' + k + '" aria-pressed="' + !!settings[k] + '" aria-label="' +
        escapeAttr(desc ? group + ': ' + desc : label) + '"></button></div></div>';
    };
    if (list.length === 1) return row(list[0][0], group, list[0][1]);
    return '<h3 class="ssub">' + escapeHtml(group) + '</h3>' + list.map(function (p) { return row(p[0], p[1]); }).join('');
  }
  function bookmarksHtml() {
    var list = bookmarked();
    if (!list.length) return '<p class="muted">No bookmarks yet. Tap ☆ on any row.</p>';
    return '<ol class="bmlist">' + list.map(function (i) {
      var id = escapeAttr(D.ids[i]), title = D.issues[i][1];
      return '<li><button type="button" class="linkbtn" data-act="bm-jump" data-id="' + id + '">' + escapeHtml(title) + '</button>' +
        '<button type="button" class="linkbtn" data-act="bm-remove" data-id="' + id + '" aria-label="Remove bookmark: ' + escapeAttr(title) + '">Remove</button></li>';
    }).join('') + '</ol>';
  }
  function clearHtml() {
    if (confirming !== 'clear') return srow('Progress', '<button type="button" class="tool" data-act="clear-ask">Clear all progress…</button>');
    return '<div class="confirm" role="group" aria-labelledby="clear-q"><p id="clear-q">Clear every mark? Reviews and bookmarks stay, ' +
      'and you can undo straight after.</p><button type="button" class="tool danger" data-act="clear-yes">Clear all progress</button>' +
      '<button type="button" class="tool" data-act="clear-no">Cancel</button></div>';
  }
  function aboutHtml() {
    var c = D.counts;
    return '<h3 class="ssub">About this list</h3><p class="about">' + escapeHtml(D.franchise.title) + ' · ' +
      c.total.toLocaleString('en-GB') + ' entries · ' + c.core + ' core · ' + c.mandatory + ' mandatory · Version ' + D.version +
      ' <small class="buildhash">build ' + escapeHtml(D.build) + '</small></p>' +
      (D.legend.length ? '<dl class="legend">' + D.legend.map(function (l) {
        return '<dt>' + escapeHtml(l.term) + '</dt><dd>' + escapeHtml(l.meaning) + '</dd>';
      }).join('') + '</dl>' : '') +
      (D.maintenance.length ? '<ul class="maint">' + D.maintenance.map(function (m) { return '<li>' + escapeHtml(m) + '</li>'; }).join('') + '</ul>' : '') +
      (HAS.place ? '<p class="muted shelp placed-help">“Placed after …”: in the reading order, a cited story note puts an issue just after ' +
        '(or before) another. It keeps its own date' + (HAS.publication ? ', and ' + escapeHtml(orderLabel('publication')) + ' keeps it in its cover month' : '') +
        '. Tap “source” for the note.</p>' : '');
  }
  function renderSettings() {
    var S = computeStats(), ae = document.activeElement, keep = ae && ae.dataset ? [ae.dataset.act, ae.dataset.v, ae.dataset.k] : null;
    var h = sset('reading',
      srow('Minutes per issue', seg('pace-min', 'Minutes per issue', PACE_MINUTES.map(function (p) { return [p[2], p[1] + ' · ' + p[2] + ' min']; }), settings.pace.minutes)) +
      srow('Issues per week', seg('pace-week', 'Issues per week', PACE_WEEKLY.map(function (p) { return [p[2], p[1] + ' · ' + p[2]]; }), settings.pace.weekly)) +
      '<p class="pace" id="paceOut" aria-live="polite">' + paceReadout(S) + '</p>' +
      (HAS.media ? '<p class="muted shelp pace-dur">Comics are timed at your minutes per issue; shows and games count their own length.</p>' +
        srow('Progress', seg('pmode', 'Progress', [['combined', 'Combined'], ['medium', 'Per format']], settings.progressMode)) : '') +
      (HAS.events ? srow('Events', seg('events-view', 'Events', [['essential', 'Essential'], ['complete', 'Complete']], settings.events)) : '') +
      prefs('Next unread button', [['showJump', 'Show it']]));
    var lookSeg = function (k, label, opts, cur) {
      return '<div class="seg" role="group" aria-label="' + escapeAttr(label) + '">' + opts.map(function (o) {
        return '<button type="button" class="segbtn" data-act="look" data-k="' + k + '" data-v="' + escapeAttr(o[0]) + '" aria-pressed="' +
          (o[0] === cur) + '">' + escapeHtml(o[1]) + '</button>';
      }).join('') + '</div>';
    };
    h += sset('look',
      (HAS.skins ? srow('Skin', lookSeg('skin', 'Skin', SKINS.map(function (k) { return [k, SKIN_NAMES[k]]; }), settings.skin)) : '') +
      (paperOn() ? srow('Paper', '<div class="swatches" role="group" aria-label="Paper">' + PAPERS.map(function (p) {
        return '<button type="button" class="swatch" data-act="look" data-k="paper" data-v="' + p[0] + '" aria-pressed="' + (settings.paper === p[0]) +
          '" aria-label="' + escapeAttr(p[1] + ' paper') + '" title="' + escapeAttr(p[1]) + '"></button>';
      }).join('') + '</div>') : '') +
      (HAS.rings ? srow('Ring colour', '<div class="rings" role="group" aria-label="Ring colour">' + ['default'].concat(RING_IDS).map(function (id) {
        return '<button type="button" class="chip ring-opt" data-act="look" data-k="ring" data-v="' + id + '" aria-pressed="' + (settings.ring === id) +
          '" aria-label="' + escapeAttr(ringName(id)) + '"><span class="ring-dot" aria-hidden="true"></span><span class="ring-name">' +
          escapeHtml(ringLabel(id)) + '</span></button>';
      }).join('') + '</div>') : '') +
      LOOK.filter(function (l) { return l[0] !== 'eraHues' || HAS.eras; }).map(function (l) {
        return srow(l[2], lookSeg(l[0], l[2], l[3], settings[l[0]]));
      }).join('') +
      prefs('Reading aid', [['dys', 'Dyslexia-friendly font']]));
    h += sset('display',
      prefs('Rows', [['badges', 'Badges'], ['combo', 'Combo badge'], HAS.reveal && ['reveal', 'Tap to reveal notes'],
        HAS.gapNotes && ['gapNotes', 'Gap notes'], ['table', 'Table view']]) +
      prefs('Progress', [['mini', 'Mini progress bar'], ['banner', 'Persistent banner']]) +
      (HAS.eras ? prefs('Order', [['rev', 'Newest era first']]) : '') +
      srow('Arc headings', seg('layout', 'Arc headings', [['arcs', 'Headings'], ['rows', 'Label on each row']], settings.layout)) +
      (HAS.eras ? srow('Era navigation', seg('eranav', 'Era navigation', [['scroll', 'Plain scroll'], ['chips', 'Chips'], ['dropdown', 'Dropdown']], settings.eraNav)) : ''));
    h += sset('touch',
      prefs('Gestures', [['swipe', 'Swipe to mark'], ['press', 'Long-press to mark all read']]) +
      '<p class="muted shelp">Swipe a row right to mark it read, left to skip it. Hold ' + (HAS.bands ? 'a band, era' : 'an era') +
      ' or arc heading to mark everything in it read; Undo puts every row back.</p>');
    var eraOpts = function (cur) {
      return D.eras.map(function (e, ei) { return '<option value="' + ei + '"' + (ei === cur ? ' selected' : '') + '>' + escapeHtml(e.name) + '</option>'; }).join('');
    };
    h += sset('bulk',
      srow('Sections', '<button type="button" class="tool" data-act="expand-all">Expand all</button>' +
        '<button type="button" class="tool" data-act="collapse-all">Collapse all</button>') +
      srow('Mark era', (HAS.eras ? '<select class="erasel" id="bulkEra" aria-label="Era to mark">' + eraOpts(bulkSel.era) + '</select>' : '') +
        '<button type="button" class="tool" data-act="bulk-era" data-st="read">Mark read</button>' +
        '<button type="button" class="tool" data-act="bulk-era" data-st="unread">Mark unread</button>') +
      (HAS.eras ? srow('Mark range', '<select class="erasel" id="bulkFrom" aria-label="Range start">' + eraOpts(bulkSel.from) + '</select>' +
        '<span class="sgrp"><span class="muted">through</span><select class="erasel" id="bulkTo" aria-label="Range end">' + eraOpts(bulkSel.to) + '</select></span>' +
        '<button type="button" class="tool" data-act="bulk-range">Mark read</button>') : ''));
    h += sset('data',
      srow('Refresh reminder', seg('refresh', 'Refresh reminder', REFRESH.map(function (r) { return [r[0], r[1]]; }), settings.refreshEvery)) +
      '<h3 class="ssub">Bookmarks</h3>' + bookmarksHtml() +
      (HAS.legacy
        ? srow('Previous version', '<button type="button" class="tool" data-act="import-legacy">Import from previous version</button>') : '') +
      clearHtml() + aboutHtml());
    h += sset('backup', backupHtml());
    h += sset('offline', offlineHtml());
    $('#settings').innerHTML = h;
    if (sync.open) withQR(drawQR);
    if (keep && keep[0]) {                                     // keep keyboard focus across the re-render
      var again = $$('#settings [data-act="' + keep[0] + '"]').filter(function (el) {
        return el.dataset.v === keep[1] && el.dataset.k === keep[2];
      })[0];
      if (again) again.focus();
    }
  }

  /* ======================================================================
     OFFLINE AND UPDATES (F-35…F-38, F-59, XM-7). The service worker is
     network-first for the shell and cache-first for fonts and icons
     (tools/templates/sw.js). No online/offline listeners (decided 2 Oct): the
     connection is read at boot, when the page is shown again, and on every
     tap. Updates are looked for at boot, when the page is shown again and on
     "Check for updates"; one-off waits go through once().
     ====================================================================== */
  var pwa = { supported: false, reg: null, hadController: false, cached: 0, total: (D.precache || []).length, online: null,
              install: null, update: false, checking: false };
  function offlineState() {
    if (!pwa.supported) return { short: 'Not available here', long: 'Offline use isn\'t available in this browser: it needs service workers, over https.' };
    if (pwa.total && pwa.cached >= pwa.total) return { short: 'Ready offline', long: 'Ready offline · ' + pwa.cached + ' of ' + pwa.total + ' files saved on this device.' };
    return { short: 'Not ready yet', long: 'Not ready yet · ' + pwa.cached + ' of ' + pwa.total + ' files saved. Keep this page open while online.' };
  }
  function offlineHtml() {
    var st = offlineState();
    return '<p class="offstate" id="offState" data-ready="' + (st.short === 'Ready offline' ? '1' : '0') + '">' + escapeHtml(st.long) + '</p>' +
      srow('Connection', '<span id="netLine">' + (pwa.online === false ? 'Offline: everything still works, and changes stay on this device.' : 'Online') + '</span>') +
      srow('Version', '<span>v' + D.version + (pwa.update ? ' · a new version is ready' : '') + '</span>') +
      (pwa.supported ? srow('Updates', '<button type="button" class="tool" data-act="sw-check"' + (pwa.checking ? ' disabled' : '') + '>' +
        (pwa.checking ? 'Checking…' : 'Check for updates') + '</button>' +
        (pwa.update ? '<button type="button" class="tool" data-act="sw-reload">Reload now</button>' : '')) : '') +
      (pwa.install ? srow('App', '<button type="button" class="tool" data-act="install">Install as an app</button>') : '') +
      '<p class="muted shelp">On iPhone or iPad: Share → Add to Home Screen, then open it once while online so it can work offline.</p>';
  }
  /* Readiness, the connection and updates change at any moment (a promise
     resolving, a tap), so only the Offline section is redrawn: re-rendering all
     of Settings then would wipe a half-typed sync code and cut short a section
     opening at that instant (caught as a flaky AbortError in 20-motion). */
  function offlineChanged() {
    if (!window.document) return;                              // the page has gone (a promise outlived it)
    var pad = $('#set-offline .sec-pad'), sum = $('.sset[data-k="offline"] .sec-sum');
    if (pad) pad.innerHTML = offlineHtml();
    if (sum) sum.textContent = settingsSummary('offline');
  }
  /* the connection, read when needed: a change shows on the page and in a toast */
  function checkOnline() {
    var on = navigator.onLine !== false;
    if (on === pwa.online) return on;
    var first = pwa.online === null;
    pwa.online = on;
    document.body.classList.toggle('offline', !on);
    $('#netState').hidden = on;
    if (!first) { toast(on ? 'Back online.' : 'You\'re offline. Everything still works, and changes stay on this device.'); offlineChanged(); }
    return on;
  }
  /* how many of this build's files are in its cache (Settings → Offline) */
  function readiness() {
    if (!window.caches || !D.cache) return;
    window.caches.has(D.cache).then(function (has) {
      if (!has) return [];
      return window.caches.open(D.cache).then(function (c) { return Promise.all(D.precache.map(function (u) { return c.match(u); })); });
    }).then(function (hits) {
      pwa.cached = hits.filter(Boolean).length;
      offlineChanged();
    }, function () { /* no caches here: stays "not ready" */ });
  }
  function updateReady() {
    if (pwa.update) return;
    pwa.update = true;
    toast('A new version is ready.', 'Reload', function () { location.reload(); });
    offlineChanged();
  }
  /* follow a new worker to "activated": an update when an older one ran this page */
  function follow(w) {
    if (!w || w.state === 'redundant') return;
    if (w.state === 'activated') { if (pwa.hadController) updateReady(); readiness(); return; }
    once(w, ['statechange'], function () { follow(w); });
  }
  function lookForUpdate(report) {
    var reg = pwa.reg;
    if (!reg) return;
    pwa.checking = !!report;
    if (report) offlineChanged();
    reg.update().then(function () {
      pwa.checking = false;
      var w = reg.installing || reg.waiting;
      if (w) { if (report) toast('Downloading the new version…'); follow(w); }
      else if (report) toast('You have the latest version (v' + D.version + ').');
      offlineChanged();
    }, function () {
      pwa.checking = false;
      if (report) toast('Couldn\'t check for updates just now.');
      offlineChanged();
    });
  }
  function checkForUpdates() {
    if (!checkOnline()) { toast('You\'re offline: check again when you\'re connected.'); return; }
    if (!pwa.reg) { toast('Updates aren\'t available in this browser.'); return; }
    lookForUpdate(true);
  }
  function registerSW() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    pwa.supported = true;
    pwa.hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      pwa.reg = reg;
      if (reg.waiting && pwa.hadController) updateReady();
      follow(reg.installing || reg.waiting);
      readiness();
    }, function () { pwa.supported = false; offlineChanged(); });
  }
  /* the install prompt (F-37): offered once in a toast, and in Settings → Offline */
  function onInstallPrompt(ev) {
    ev.preventDefault();
    var first = !pwa.install;
    pwa.install = ev;
    if (first && $('#toast').hidden) toast('Install this tracker as an app on this device?', 'Install', promptInstall);
    offlineChanged();
  }
  function promptInstall() {
    var p = pwa.install;
    if (!p) return;
    pwa.install = null;
    p.prompt();
    Promise.resolve(p.userChoice).then(function (c) {
      toast(c && c.outcome === 'accepted' ? 'Installed.' : 'Not installed. You can install it later from Settings → Offline.');
      offlineChanged();
    });
    offlineChanged();
  }

  /* ======================================================================
     TOAST
     ====================================================================== */
  var toastAction = null, toastTimer = null;
  function toast(msg, actLabel, fn) {
    var t = $('#toast'), a = $('#toastAct');
    $('#toastMsg').textContent = msg;
    a.hidden = !actLabel;
    a.textContent = actLabel || '';
    toastAction = fn || null;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, actLabel ? 8000 : 4000);
  }

  /* ======================================================================
     EVENTS — one delegated click handler and one input handler for the app
     ====================================================================== */
  function rowIndex(el) { var row = el.closest('.row'); return row ? +row.dataset.i : -1; }
  function onClick(ev) {
    checkOnline();
    if (swallowClick) { swallowClick = false; if (ev.target.closest('.band-head, .era-head, .arc-head')) return; }
    var cardHead = !ev.target.closest('button, a') && ev.target.closest('.arc[data-k] > .arc-head');   // a card's stripe, count, chevron or empty space
    if (cardHead) { setCardOpen(cardHead.parentNode.dataset.k, cardHead.querySelector('.arc-toggle').getAttribute('aria-expanded') !== 'true'); return; }
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act, i;
    switch (act) {
      case 'mark':
        i = rowIndex(b);
        setMark(i, CYCLE[(CYCLE.indexOf(stateOf(i)) + 1) % CYCLE.length]);
        break;
      case 'bm': toggleBookmark(rowIndex(b), b); break;
      case 'note': {
        var row = b.closest('.row'), isOpen = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        var pop = row.nextElementSibling && row.nextElementSibling.classList.contains('notepop') ? row.nextElementSibling : null;
        if (isOpen) { if (pop) pop.remove(); }
        else if (!pop) row.insertAdjacentHTML('afterend', '<p class="notepop">' + escapeHtml(b.dataset.note) + '</p>');
        break;
      }
      case 'era': { var e = +b.closest('.era').dataset.e; setEraOpen(e, !open.e[e]); break; }
      case 'arc': setCardOpen(b.closest('.arc').dataset.k, b.getAttribute('aria-expanded') !== 'true'); break;
      case 'arc-info': {
        var info = document.getElementById(b.getAttribute('aria-controls')), showInfo = info.hidden;
        info.hidden = !showInfo;
        b.setAttribute('aria-expanded', showInfo ? 'true' : 'false');
        break;
      }
      case 'band': { var bd = +b.closest('.band').dataset.b; setBandOpen(bd, !open.b[bd]); break; }
      case 'panel': {
        var body = $('#fbody'), show = body.hidden;
        body.hidden = !show;
        b.setAttribute('aria-expanded', show ? 'true' : 'false');
        break;
      }
      case 'sec': if (OPEN_KEY[b.dataset.g]) setSecOpen(b.dataset.g, b.dataset.k, !secOpen(b.dataset.g, b.dataset.k)); break;
      case 'f': setFilter(b.dataset.k, b.dataset.v); break;
      case 'unset': setFilter(b.dataset.k, b.dataset.v, b.dataset.k === 'alt'); break;
      case 'clear': clearFilters(); break;
      case 'next': nextUnread(); break;
      case 'expand-all': setAll(true); break;
      case 'collapse-all': setAll(false); break;
      case 'toast-act': { $('#toast').hidden = true; var fn = toastAction; toastAction = null; if (fn) fn(); break; }
      case 'tab': showTab(b.dataset.tab); break;
      case 'pace-min': setPace(+b.dataset.v, 0); break;
      case 'pace-week': setPace(0, +b.dataset.v); break;
      case 'pmode': settings.progressMode = b.dataset.v === 'medium' ? 'medium' : 'combined'; saveSettings(); refreshStats(); renderSettings(); break;
      case 'refresh':
        settings.refreshEvery = b.dataset.v; settings.refreshSeen = Date.now();   // a new interval restarts the clock
        saveSettings(); renderSettings();
        break;
      case 'pref': togglePref(b.dataset.k); break;
      case 'look': setLook(b.dataset.k, b.dataset.v); break;
      case 'layout': settings.layout = b.dataset.v === 'rows' ? 'rows' : 'arcs'; saveSettings(); applyPrefs(); renderList(); renderSettings(); break;
      case 'eranav':
        settings.eraNav = ERA_NAV.indexOf(b.dataset.v) === -1 ? 'scroll' : b.dataset.v;
        saveSettings(); renderList(); renderSettings();
        break;
      case 'era-jump': jumpToEra(+b.dataset.e); break;
      case 'rv': toggleReview(b); break;
      case 'creator': pickCreator(b.dataset.n); break;
      case 'events-view': setFilter('events', b.dataset.v); renderSettings(); break;
      case 'preset-new': presetForm = true; renderPanel(); if ($('#presetName')) $('#presetName').focus(); break;
      case 'preset-cancel': presetForm = false; renderPanel(); break;
      case 'preset-save': savePreset(); break;
      case 'preset-apply': applyPreset(b.dataset.n); break;
      case 'preset-del': deletePreset(b.dataset.n); break;
      case 'arc-mark': bulkArc(+b.dataset.a, b.dataset.st === 'unread' ? 'unread' : 'read'); break;
      case 'bulk-era': bulkEra(bulkSel.era, bulkSel.era, b.dataset.st === 'unread' ? 'unread' : 'read'); break;
      case 'bulk-range': bulkEra(bulkSel.from, bulkSel.to, 'read'); break;
      case 'rv-star': {
        var ri = +b.dataset.i, rn = +b.dataset.n, rcur = reviews[D.ids[ri]];
        commitReview(ri, rcur && rcur.r === rn ? 0 : rn);
        break;
      }
      case 'rv-jump': jumpToIssue(b.dataset.id); break;
      case 'rv-edit': {      // the x frame's Edit: to the issue, its review open
        jumpToIssue(b.dataset.id);
        var rvb = ID_I[b.dataset.id] === undefined ? null : $('.row[data-i="' + ID_I[b.dataset.id] + '"] .b.rv');
        if (rvb && rvb.getAttribute('aria-expanded') !== 'true') toggleReview(rvb);
        break;
      }
      case 'rd-done': readerMark('read'); break;
      case 'rd-skip': readerMark('skip'); break;
      case 'rd-prev': readerStep(-1); break;
      case 'rd-next': readerStep(1); break;
      case 'rd-pin': {
        var ri = ID_I[reader.id], rb = $('.row[data-i="' + ri + '"] .bm');
        if (rb) toggleBookmark(ri, rb);
        else {
          var pat = progress.bookmarks.indexOf(reader.id);
          if (pat === -1) progress.bookmarks.push(reader.id); else progress.bookmarks.splice(pat, 1);
          saveProgress(); renderPinbar();
        }
        renderReading();
        break;
      }
      case 'reveal': {
        var note = b.closest('.row').querySelector('.subnote'), shown = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', shown ? 'false' : 'true');
        if (note) note.hidden = shown;
        break;
      }
      case 'bm-jump': jumpToIssue(b.dataset.id); break;
      case 'bm-remove': removeBookmark(b.dataset.id); break;
      case 'clear-ask': confirming = 'clear'; renderSettings(); break;
      case 'clear-no': confirming = ''; renderSettings(); break;
      case 'clear-yes': clearProgress(); break;
      case 'import-legacy': runImportLegacy(); break;
      case 'sync-show': sync.open = !sync.open; renderSettings(); break;
      case 'sync-copy': copyText(fullCode(), 'Code'); break;
      case 'sync-link': copyText(location.href.split('#')[0] + '#sync=' + fullCode(), 'Link'); break;
      case 'sync-read': readCode($('#syncIn') ? $('#syncIn').value : ''); break;
      case 'sync-merge': {
        var mres = mergeIn(sync.pending.data);
        sync.pending = null; renderSettings(); toast(mergeSummary(mres));
        break;
      }
      case 'sync-replace-ask': confirming = 'replace'; renderSettings(); break;
      case 'sync-replace-no': confirming = ''; renderSettings(); break;
      case 'sync-replace-yes': { var pend = sync.pending; sync.pending = null; confirming = ''; replaceWith(pend); break; }
      case 'backup-export': exportBackup(); break;
      case 'sw-check': checkForUpdates(); break;
      case 'sw-reload': location.reload(); break;
      case 'install': promptInstall(); break;
    }
  }
  /* change: the one listener for <select> controls (era dropdown now; bulk
     ranges and file import later). */
  var BULK_SELECTS = { bulkEra: 'era', bulkFrom: 'from', bulkTo: 'to' };
  function onChange(ev) {
    var id = ev.target.id;
    if (id === 'eraJump' && ev.target.value !== '') { jumpToEra(+ev.target.value); ev.target.value = ''; }
    if (BULK_SELECTS[id]) bulkSel[BULK_SELECTS[id]] = +ev.target.value;   // kept across Settings re-renders
    if (id === 'importFile' && ev.target.files && ev.target.files[0]) readFile(ev.target.files[0]);
  }

  /* ======================================================================
     TOUCH (opt-in, both off by default): swipe a row right = read, left =
     skip, with the row sliding over a coloured backing (XM-12); long-press a
     band / era / arc head to mark it all read, with Undo. Three passive,
     delegated listeners. No haptics: navigator.vibrate is never called
     (declined; a guard enforces it).
     ====================================================================== */
  var SWIPE = 60, PRESS_MS = 600;
  var touch = null, pressTimer = null, swallowClick = false;
  function onTouchStart(ev) {
    var p = ev.touches && ev.touches[0];
    if (!p) return;
    touch = { x: p.clientX, y: p.clientY, row: settings.swipe ? ev.target.closest('.row:not(.inert)') : null };
    var head = settings.press ? ev.target.closest('.band-head, .era-head, .arc-head') : null;
    clearTimeout(pressTimer);
    if (head) pressTimer = setTimeout(function () {
      pressTimer = null;
      swallowClick = true;                                     // the lift that follows must not also toggle the head
      if (head.classList.contains('band-head')) bulkBand(+head.closest('.band').dataset.b, 'read');
      else if (head.classList.contains('era-head')) bulkEra(+head.closest('.era').dataset.e, +head.closest('.era').dataset.e, 'read');
      else bulkArc(+head.closest('.arc').dataset.a, 'read');
    }, PRESS_MS);
  }
  function onTouchMove(ev) {
    var p = ev.touches && ev.touches[0];
    if (!p || !touch) return;
    var dx = p.clientX - touch.x, dy = p.clientY - touch.y;
    if (pressTimer && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) { clearTimeout(pressTimer); pressTimer = null; }
    if (touch.row) touch.row.dataset.swipe = Math.abs(dy) > 40 || Math.abs(dx) < 16 ? '' :
      (dx > 0 ? 'read' : 'skip') + (Math.abs(dx) >= SWIPE ? '-go' : '');
  }
  function onTouchEnd(ev) {
    if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
    var p = ev.changedTouches && ev.changedTouches[0], t = touch;
    touch = null;
    if (!t || !t.row || !p) return;
    t.row.dataset.swipe = '';
    var dx = p.clientX - t.x, dy = p.clientY - t.y;
    if (Math.abs(dx) < SWIPE || Math.abs(dy) > 40) return;
    setMark(+t.row.dataset.i, dx > 0 ? 'read' : 'skip');
  }
  /* KEYBOARD (V-7, XM-3): on the Reading tab ← / → step, R reads and X skips;
     "/" goes to search. When a tab has focus, the arrow keys, Home and End move
     between tabs (the ARIA tabs pattern). Nothing fires while typing, or with
     a modifier key held. */
  var KEYS_READING = { ArrowRight: function () { readerStep(1); }, ArrowLeft: function () { readerStep(-1); },
                       r: function () { readerMark('read'); }, x: function () { readerMark('skip'); } };
  function onKey(ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var el = ev.target, tag = el && el.tagName, k = ev.key;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el && el.isContentEditable)) return;
    if (el && el.getAttribute && el.getAttribute('role') === 'tab' && /^(ArrowLeft|ArrowRight|Home|End)$/.test(k)) {
      var at = TABS.indexOf(el.dataset.tab), n = TABS.length;
      var to = k === 'Home' ? 0 : k === 'End' ? n - 1 : (at + (k === 'ArrowRight' ? 1 : n - 1)) % n;
      showTab(TABS[to]);
      $('#tab-' + TABS[to]).focus();
      ev.preventDefault();
      return;
    }
    if (k === '/') { if (activeTab !== 'list') showTab('list'); $('#q').focus(); ev.preventDefault(); return; }
    var fn = activeTab === 'reading' && KEYS_READING[k.length === 1 ? k.toLowerCase() : k];
    if (!fn) return;
    fn();
    ev.preventDefault();
  }
  var inputTimer = null;
  function onInput(ev) {
    var id = ev.target.id;
    if (ev.target.classList.contains('rvtext')) { commitReview(+ev.target.dataset.i, undefined, ev.target.value); return; }
    if (id !== 'q' && id !== 'cq') return;
    clearTimeout(inputTimer);
    inputTimer = setTimeout(function () {
      F[id === 'q' ? 'q' : 'creator'] = ev.target.value.trim();
      if (id === 'cq') F.creatorExact = false;                // typed text is a search, not a pick
      refilter();
    }, 180);
  }

  /* ======================================================================
     BOOT
     ====================================================================== */
  /* The signature skin's CSS comes with the data, already checked by the build
     (scoped to it, look-only). It applies only once the skin attribute is set,
     which happens at boot anyway, so it never waits for a stylesheet request. */
  function applySignature() {
    if (!D.signature || $('#skin-signature')) return;
    var st = document.createElement('style');
    st.id = 'skin-signature';
    st.textContent = D.signature.css;
    document.head.appendChild(st);
  }
  function applyFranchise() {
    var f = D.franchise;
    document.title = f.title;
    $('#wordmark').textContent = f.wordmark;
    $('#strapline').textContent = f.strapline;
    $('#buildtag').textContent = 'v' + D.version;                 // readable; the hash is in Settings → About
    var tc = $('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', f.theme);
    var at = $('meta[name="apple-mobile-web-app-title"]');
    if (at) at.setAttribute('content', f.wordmark);
    var icons = f.icons || {};                                 // icons from config (D-13)
    $$('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(function (l) { if (icons['192']) l.setAttribute('href', icons['192']); });
    /* the search hint names only what the data has to search */
    var what = ['titles', 'arcs'].concat(HAS.notes ? ['notes'] : [], HAS.credits ? ['creators'] : []);
    $('#q').placeholder = 'Search ' + what.join(', ') + '…';
    $('#q').setAttribute('aria-label', 'Search ' + what.slice(0, -1).join(', ') + ' and ' + what[what.length - 1]);
  }

  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKey);
  document.addEventListener('touchstart', onTouchStart, { passive: true });
  document.addEventListener('touchmove', onTouchMove, { passive: true });
  document.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('pagehide', flushNow);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flushNow();
    else { checkOnline(); lookForUpdate(false); }
  });
  window.addEventListener('beforeinstallprompt', onInstallPrompt);

  /* The sticky stack's height (F-58), measured whenever it changes (the
     banner turning on, a wrap at a new width, a font landing). A
     ResizeObserver is not an event listener, so the budget is unchanged. */
  /* On the x frame the header pins too, under the tabs (z-index), so what stays on
     screen is the taller of the two (the reference tracker's pinning; John, 24 Oct).
     It pins only while it takes at most 35 % of the screen: with the largest text on
     a small phone the tabs pin alone (John, 28 Oct; 10-sweep). */
  function measureStack() {
    var st = $('#stack'), h = st ? st.offsetHeight : 0, root = document.documentElement;
    if (frameOf(settings.skin) === 'x') {
      var head = $('#phead'), ph = head.offsetHeight, pin = ph <= window.innerHeight * 0.35, row = $('#phead > .hrow');
      root.setAttribute('data-headpin', pin ? '1' : '0');
      if (pin && row) {
        /* under a skin's header map (Template #6) the tab bar covers the header's whole top line, the title and anything
           beside it, and never part of one: the header pins that far up under it (--head-top), and the rest stays in view.
           When the tab bar is taller than that line it covers the next whole parts too, so the offset is never above 0:
           a sticky offset that pushed the header down would be a displacement (the v2 lesson, 60-stack). */
        var top = head.getBoundingClientRect().top, cut = ph, parts = [row].concat([].slice.call($('#phead > .hbelow').children), [$('#pprog')]);
        for (var k = 0; k < parts.length; k++) {
          var r = parts[k].getBoundingClientRect(), b = r.bottom - top;
          if (r.height && b >= h) { cut = b; break; }
        }
        root.style.setProperty('--head-top', (h - cut) + 'px');
        h = Math.max(h, h - cut + ph);
      } else {
        if (root.style.getPropertyValue('--head-top')) root.style.removeProperty('--head-top');
        if (pin) h = Math.max(h, ph);
      }
    }
    root.style.setProperty('--stack-h', h + 'px');
  }
  if (window.ResizeObserver) { var stackObs = new window.ResizeObserver(measureStack); stackObs.observe($('#stack')); stackObs.observe($('#phead')); }

  applySignature();
  applyFranchise();
  checkOnline();
  registerSW();
  var migration = null, reviewUpgrade = null;
  if (D.franchise.storage && D.franchise.storage.legacy && !settings.migrated) {
    migration = importLegacy();
    settings.migrated = { format: D.franchise.storage.legacy.format, at: Date.now(), result: migration };
  }
  if (reviewsFresh) {                                         // once: per-arc reviews of an earlier build become per-issue
    reviewUpgrade = upgradeArcReviews();
    if (reviewUpgrade) settings.reviewsUpgraded = { at: Date.now(), result: reviewUpgrade };
    save(REVIEWS_KEY, reviews);
  }
  saveSettings();
  renderPanel();
  renderList();
  applyPrefs();
  showTab(settings.tab);
  var synced = importFromHash();
  if (checkBeacon()) { /* the stale-styles warning outranks the other boot toasts */ }
  else if (migration && legacySummary(migration)) toast(legacySummary(migration));
  else if (upgradeSummary(reviewUpgrade)) toast(upgradeSummary(reviewUpgrade));
  else if (!synced) checkRefresh();

  /* Small public surface for session 3's Settings actions (and the harness). */
  window.PullList = {
    importLegacy: runImportLegacy,
    jumpToIssue: jumpToIssue,
    showTab: showTab,
    pacePresets: { minutes: PACE_MINUTES, weekly: PACE_WEEKLY },
    has: Object.freeze(JSON.parse(JSON.stringify(HAS))),     // read-only copy of the capability map
    setPace: setPace,
    syncCodes: function () { return { qr: packQR(), qrText: qrText(), full: fullCode() }; },
    readCode: function (text) { return parseCode(text); },
    backupText: function () { var body = fullBody(), out = { format: 'pull-list-backup' }; Object.keys(body).forEach(function (k) { out[k] = body[k]; }); return JSON.stringify(out); }
  };
})();
