/* Shared harness helpers: run the real build, load the real data.js, boot the
   real index.html in jsdom. Nothing here fabricates DOM or data. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const FIX = path.join(ROOT, 'test', 'fixtures');
const BUILD = path.join(ROOT, 'tools', 'build.py');

let tmpBase = null;
function tmpdir(label) {
  if (!tmpBase) tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'pull-list-harness-'));
  const d = path.join(tmpBase, label + '-' + Math.random().toString(36).slice(2, 8));
  fs.mkdirSync(d, { recursive: true });
  return d;
}

/* Run tools/build.py. Returns { status, stdout, stderr, out, report }. */
function build(dataset, opts) {
  opts = opts || {};
  const out = opts.out || tmpdir(opts.label || 'build');
  const reportFile = path.join(out, '.report.json');
  const args = [BUILD, dataset, '--out', out, '--report', reportFile].concat(opts.args || []);
  const r = spawnSync('python3', args, { encoding: 'utf8', cwd: ROOT });
  let report = null;
  try { report = JSON.parse(fs.readFileSync(reportFile, 'utf8')); } catch (e) { /* failed build */ }
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', out, report };
}

/* Evaluate a generated data.js the way a browser would. */
function loadData(dir) {
  const src = fs.readFileSync(path.join(dir, 'data.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: 'data.js' });
  return sandbox.window.TRACKER_DATA;
}

function readJSON(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function writeJSON(p, v) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 1)); }
function sha12(p) { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 12); }

/* Copy a fixture directory so a test can mutate it without touching the original. */
function copyFixture(name, label) {
  const dst = tmpdir(label || name);
  fs.cpSync(path.join(FIX, name), dst, { recursive: true });
  return dst;
}

/* Validate issueIds through the build's own validator (one source of truth). */
function validateIssueIds(ids) {
  const r = spawnSync('python3', [BUILD, '--validate-issue-ids'].concat(ids), { encoding: 'utf8', cwd: ROOT });
  return JSON.parse(r.stdout);
}

/* Boot the REAL index.html with the REAL app.js and a generated data.js.
   Local <script src> tags are inlined (jsdom does not fetch file URLs by
   default). opts.appSrc replaces app.js and opts.cssSrc inlines a given
   stylesheet (mutation self-tests, the stale-styles beacon).
   Returns { window, document, errors, listeners }. */
function boot(dataDir, opts) {
  opts = opts || {};
  const { JSDOM, VirtualConsole } = require('jsdom');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e && (e.detail || e.message) || e)));
  vc.on('error', m => errors.push('console.error: ' + m));
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  html = html.replace(/<script(?: defer)? src="\.\/([\w.-]+)(?:\?v=[0-9a-f]{12})?"><\/script>/g, (m, file) => {
    const p = file === 'data.js' ? path.join(dataDir, 'data.js') : path.join(ROOT, file);
    const raw = file === 'app.js' && opts.appSrc !== undefined ? opts.appSrc : fs.readFileSync(p, 'utf8');
    const src = raw.split('</scr' + 'ipt>').join('<\\/scr' + 'ipt>');
    return '<script>' + src + '</scr' + 'ipt>';
  });
  if (opts.css || opts.cssSrc) {
    const css = opts.cssSrc || fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
    html = html.replace(/<link rel="stylesheet" href="\.\/styles\.css(?:\?v=[0-9a-f]{12})?">/, () => '<style>' + css + '</style>');
  }
  const listeners = [];
  const dom = new JSDOM(html, {
    url: opts.url || 'https://tracker.local/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      const orig = w.EventTarget.prototype.addEventListener;
      w.EventTarget.prototype.addEventListener = function (type) {
        // the app's listeners only: jsdom's selector engine (nwsapi) adds its own
        // mouseover/mouseout on each document it starts, which aren't the app's
        const caller = (new Error().stack.split('\n')[2] || '');
        if (!/node_modules[\\/]/.test(caller)) listeners.push(type);
        return orig.apply(this, arguments);
      };
      w.Element.prototype.scrollIntoView = function () { w.__scrolledTo = this; };
      /* A closed section's body is inert: a person can't tap or focus anything in
         it, so neither can a test (jsdom doesn't implement inert itself). */
      const click = w.HTMLElement.prototype.click, focus = w.HTMLElement.prototype.focus;
      w.HTMLElement.prototype.click = function () { if (!this.closest('[inert]')) return click.apply(this, arguments); };
      w.HTMLElement.prototype.focus = function () { if (!this.closest('[inert]')) return focus.apply(this, arguments); };
      if (opts.now) { const fixed = opts.now; w.Date.now = () => fixed; }
      w.scrollTo = function () {};
      if (opts.storage) for (const k of Object.keys(opts.storage)) w.localStorage.setItem(k, opts.storage[k]);
      if (opts.setup) opts.setup(w);                          // stand-ins jsdom lacks (a service worker, caches), set before the app runs
    }
  });
  return { dom, window: dom.window, document: dom.window.document, errors, listeners };
}

const wait = ms => new Promise(r => setTimeout(r, ms));

/* Open collapsible sections the way a person does: tap the head of each closed
   one. g is 'f' (filter panel) or 's' (Settings); no keys means all of them. */
function openSections(app, g, keys) {
  const heads = [...app.document.querySelectorAll('.sec-head[data-g="' + g + '"]')];
  heads.filter(h => !keys || keys.includes(h.dataset.k)).forEach(h => { if (h.getAttribute('aria-expanded') !== 'true') h.click(); });
}
/* The x frame's arc cards (session 8): open every closed card inside el, so its
   rows are drawn (an open era shows its cards closed). */
function openCards(el) {
  if (el) [...el.querySelectorAll('.arc-toggle[aria-expanded="false"]')].forEach(b => b.click());
}
/* Go to Settings and open its sections (all of them unless keys are named). */
function openSettings(app, keys) {
  app.document.querySelector('#tab-settings').click();
  openSections(app, 's', keys);
}

/* Type into a search box the way a person does: set the value, fire input,
   wait out the 180 ms debounce. */
async function typeInto(app, selector, value) {
  const el = app.document.querySelector(selector);
  el.value = value;
  el.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  await wait(260);
}

/* A generated big dataset: nEras eras x perEra rows (5,000 rows by default). */
let stressCache = null;
function stress(nEras, perEra, franchise) {
  nEras = nEras || 40; perEra = perEra || 125;
  const key = nEras + 'x' + perEra + JSON.stringify(franchise || {});
  if (stressCache && stressCache.key === key) return stressCache;
  const dir = tmpdir('stress5k');
  const eras = [], arcs = [], rows = [];
  for (let e = 0; e < nEras; e++) {
    eras.push({ id: 'era-' + e, name: 'Era ' + e, rank: 5000 + 10 * e, years: String(1960 + e) });
    arcs.push({ id: 'arc-' + e, name: 'Arc ' + e, era: 'era-' + e, strands: ['Main'], type: 'MAIN', mo: 'M', tier: 'All',
                credits: { writers: ['Writer Number' + e], artists: ['Artist Number' + e] } });
    for (let n = 1; n <= perEra; n++) {
      const series = 'Series' + e;
      rows.push({ issueId: 'series' + e + '-' + (1960 + e) + '-' + n, series, vol: String(1960 + e), num: String(n),
                  title: series + ' (' + (1960 + e) + ') #' + n, era: 'era-' + e, arc: 'arc-' + e,
                  date: { cover: (1600 + e * 11 + Math.floor((n - 1) / 12)) + '-' + String(((n - 1) % 12) + 1).padStart(2, '0'), source: 'generated' } });
    }
  }
  writeJSON(path.join(dir, 'dataset.json'), {
    schemaVersion: 1, franchise: Object.assign({ key: 'big', wordmark: 'Big', title: 'Big', strapline: '', span: '', theme: '#000000' }, franchise || {}),
    eras, strands: ['Main'], types: ['MAIN'], tiers: ['All'], media: ['comic'], arcs, rows });
  const b = build(path.join(dir, 'dataset.json'), { label: 'stress5k-out' });
  stressCache = { key, out: b.out, status: b.status, stderr: b.stderr, rows: nEras * perEra, eras: nEras, perEra };
  return stressCache;
}

/* Build the basic fixture once per process. */
let basicCache = null;
function basic() {
  if (!basicCache) basicCache = build(path.join(FIX, 'basic', 'dataset.json'), { label: 'basic-shared' });
  return basicCache;
}
/* T-X1: the basic fixture as an old tracker with its own keys (format keymap-v1). Its old keys are era || title, as the
   tracker before v3 kept them: two rows share one key (a bundle split into its issues), and two arcs' keys name
   their first rows. legacy.cache names the old worker's cache. */
const KEYMAP = {
  prefix: 'fx_', cache: 'pull-list-v2',
  rows: {
    'fixture-hero-1980-0': { key: 'DAWN||Fixture Hero #0-1', arc: 'DAWN||Origins' },
    'fixture-hero-1980-1': { key: 'DAWN||Fixture Hero #0-1', arc: 'DAWN||Origins' },
    'fixture-hero-1980-2': { key: 'DAWN||Fixture Hero #2', arc: 'DAWN||Origins' },
    'fixture-hero-1980-21': { key: 'STM||Fixture Hero #21', arc: 'STM||Storm' },
    'orrin-1983-1': { key: 'RIS||Orrin #1' },
    'kestrel-1986-7': { key: 'STM||Kestrel #7' },
    'kestrel-1986-8': { key: 'STM||Kestrel #8', arc: 'STM||Quiet' },                      // listed first, read second
    'fixture-hero-quiet-storm-1986': { key: 'STM||Quiet Storm', arc: 'STM||Quiet' }     // placed after #29: read first
  }
};
function keymapFixture(label, edit) {
  const dir = copyFixture('basic', label || 'keymap'), p = path.join(dir, 'dataset.json'), ds = readJSON(p);
  ds.franchise.storage = { legacy: { prefix: KEYMAP.prefix, format: 'keymap-v1', cache: KEYMAP.cache,
                                     skins: { field: 'theme', map: { light: 'pull', dark: 'night' } } } };
  writeJSON(p, ds);
  for (const f of fs.readdirSync(path.join(dir, 'data', 'eras'))) {
    const fp = path.join(dir, 'data', 'eras', f), era = readJSON(fp);
    era.rows.forEach(r => { const lg = KEYMAP.rows[r.issueId || r.id]; if (lg) r.legacy = Object.assign({}, lg); });
    writeJSON(fp, era);
  }
  if (edit) edit(dir, readJSON(p));
  return path.join(dir, 'dataset.json');
}
let keymapCache = null;
function keymap() {
  if (!keymapCache) keymapCache = build(keymapFixture('keymap-shared'), { label: 'keymap-shared-out' });
  return keymapCache;
}
/* T-X2: the basic fixture with publicationEras, and a row of each kind that Publication order draws in another era:
   a sortDate flashback, a T6 placement and a T8 event chapter published years later, the ALT rows (Elsewhere), and a
   flashback published before any row read where it was published (it takes the first one's era). */
const PUBERA = {
  flashback: { issueId: 'fixture-hero-origins-told-1987-1', series: 'Fixture Hero: Origins Told', vol: '1987', num: '1',
               title: 'Fixture Hero: Origins Told (1987) #1', arc: 'origins', sortDate: '1980-05', flags: ['FB'],
               date: { cover: '1987-02', source: 'fixture ledger (invented)' } },
  placed: { issueId: 'fixture-hero-side-story-1988-1', series: 'Fixture Hero: Side Story', vol: '1988', num: '1',
            title: 'Fixture Hero: Side Story (1988) #1', arc: 'origins',
            place: { after: 'fixture-hero-1980-5', source: 'fixture ledger (invented): "set between #5 and #6"' },
            date: { cover: '1988-03', source: 'fixture ledger (invented)' } },
  prelude: { issueId: 'fixture-hero-prelude-1979-1', series: 'Fixture Hero: Prelude', vol: '1979', num: '1',
             title: 'Fixture Hero: Prelude (1979) #1', arc: 'storm-arc', sortDate: '1986-05', flags: ['FB'],
             date: { cover: '1979-06', source: 'fixture ledger (invented)' } },
  chapter: { issueId: 'sky-reprise-1995-1', series: 'Sky Reprise', vol: '1995', num: '1', title: 'Sky Reprise (1995) #1',
             order: 7, role: 'tie-in', date: { cover: '1995-04', source: 'fixture ledger (invented)' } },
  // where Publication order draws each, and where the story reads it
  moves: { 'Fixture Hero: Origins Told (1987) #1': ['dawn', 'storm'], 'Fixture Hero: Side Story (1988) #1': ['dawn', 'storm'],
           'Fixture Hero: Prelude (1979) #1': ['storm', 'dawn'], 'Sky Reprise (1995) #1': ['storm', 'echo'],
           'Mirror Hero (1990) #1': ['elsewhere', 'echo'], 'Mirror Hero (1990) #2': ['elsewhere', 'echo'],
           'Mirror Hero (1990) #3': ['elsewhere', 'echo'], 'Mirror Hero (1990) #4': ['elsewhere', 'echo'] }
};
function pubEraFixture(label, opts) {
  opts = opts || {};
  const dir = copyFixture('basic', label || 'pubera'), p = path.join(dir, 'dataset.json'), ds = readJSON(p);
  if (opts.on !== false) ds.franchise.publicationEras = opts.value === undefined ? true : opts.value;
  writeJSON(p, ds);
  const add = (file, row) => { const fp = path.join(dir, 'data', 'eras', file), era = readJSON(fp); era.rows.push(row); writeJSON(fp, era); };
  add('5000-dawn.json', PUBERA.flashback);
  add('5000-dawn.json', PUBERA.placed);
  add('5020-storm.json', PUBERA.prelude);
  const ep = path.join(dir, 'events', 'shattered-sky.json'), ev = readJSON(ep);
  ev.chapters.push(PUBERA.chapter);
  writeJSON(ep, ev);
  if (opts.edit) opts.edit(dir, readJSON(p));
  return p;
}
let pubEraCache = null;
function pubEra() {
  if (!pubEraCache) pubEraCache = build(pubEraFixture('pubera-shared'), { label: 'pubera-shared-out' });
  return pubEraCache;
}
let npCache = null;
function noPeriods() {
  if (!npCache) npCache = build(path.join(FIX, 'no-periods', 'dataset.json'), { label: 'np-shared' });
  return npCache;
}

/* The X-Men comparison fixture (session 8): top-level eras with X-Men's type
   names, intros, blurbs, notes, core rows and a gap note, so 45-pull compares
   like with like. Its three era colours are X-Men's first three. */
let pullRefCache = null;
function pullRef() {
  if (!pullRefCache) pullRefCache = build(path.join(FIX, 'pull-ref', 'dataset.json'), { label: 'pull-ref-shared' });
  return pullRefCache;
}

/* The mixed-format fixture (comics, a show, a timed and an untimed game). */
let mixedCache = null;
function mixed() {
  if (!mixedCache) mixedCache = build(path.join(FIX, 'mixed', 'dataset.json'), { label: 'mixed-shared' });
  return mixedCache;
}

/* The repo's own dataset. In the template it is the demo (key "starter"); in a
   tracker built from the template it is that tracker's data, and the suites
   check it as it is. A few checks only make sense in one of the two (the
   template's placeholder icons, its parity checklist); IS_TEMPLATE says which. */
const ROOT_DATASET = readJSON(path.join(ROOT, 'dataset.json'));
const IS_TEMPLATE = ROOT_DATASET.franchise.key === 'starter';

module.exports = { ROOT, FIX, BUILD, ROOT_DATASET, IS_TEMPLATE, tmpdir, build, loadData, readJSON, writeJSON, sha12, copyFixture,
                   validateIssueIds, boot, wait, openSections, openSettings, openCards, typeInto, stress, basic, noPeriods, mixed, pullRef,
                   KEYMAP, keymapFixture, keymap, PUBERA, pubEraFixture, pubEra };
