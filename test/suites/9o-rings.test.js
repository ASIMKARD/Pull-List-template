/* The ring colours (T5, John, 8 Dec): Settings → Look → "Ring colour", "Skin default" then seven rings in spectrum order,
   offered when the data asks (franchise.rings). The stored value is the colour id; the label is the tracker's own or the plain
   colour name, and an option's accessible name gives both when they differ. The ring sets tokens only (80-guards); its colours
   and contrast are measured in test/layout/40-look and 42-rings.
   - the build: franchise.rings is true or a label for each of the seven; a signature may read the ring's tokens, never set them;
   - the row: its options, labels and accessible names, pressed state, root attribute, the one store and the next visit, the Look
     summary; no row (and no ring applied) when the data doesn't offer it;
   - older saves (John, 8 Dec): settings, backups and codes with no ring in them, v2 codes included, open as "Skin default" with no
     error, and a ring the template doesn't know falls back to it;
   - --ef: every element that carries an era's --ei also carries its step, the fractional part of its index x 0.381966. */
'use strict';
const path = require('path');
const { FIX, build, boot, wait, basic, loadData, copyFixture, readJSON, writeJSON, openSettings, tmpdir } = require('../lib/helpers');

const IDS = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];

module.exports = async function (t) {
  // ------------------------------------------------ the build
  const variant = (label, edit) => {
    const dir = copyFixture('basic', label), p = path.join(dir, 'dataset.json'), ds = readJSON(p);
    edit(ds);
    writeJSON(p, ds);
    return build(p, { label: label + '-out' });
  };
  const b = basic(), D = loadData(b.out);
  t.eq('franchise.rings with a label for each ring: data.js carries the labels, in spectrum order', D.rings && Object.keys(D.rings.labels), IDS);
  const plain = variant('rings-plain', ds => { ds.franchise.rings = true; });
  t.eq('franchise.rings true: the plain colour names (no labels of its own)', [plain.status, JSON.stringify(loadData(plain.out).rings)], [0, '{"labels":{}}']);
  const none = variant('rings-none', ds => { delete ds.franchise.rings; });
  t.eq('no franchise.rings: data.js says so (null)', [none.status, loadData(none.out).rings], [0, null]);
  const bad = [
    ['a ring missing', ds => { delete ds.franchise.rings.violet; }],
    ['a ring the template doesn\'t have', ds => { ds.franchise.rings.teal = 'Teal'; }],
    ['a label of 17 characters', ds => { ds.franchise.rings.red = 'Seventeen letters'; }],
    ['an empty label', ds => { ds.franchise.rings.red = ''; }],
    ['a label with spaces around it', ds => { ds.franchise.rings.red = ' Ember'; }],
    ['false', ds => { ds.franchise.rings = false; }]];
  for (const [what, edit] of bad) {
    const r = variant('rings-bad', edit);
    t.ok('the build refuses franchise.rings with ' + what, r.status !== 0 && /franchise\.rings must be/.test(r.stderr), r.stderr.slice(-300));
  }
  for (const tok of ['--hue', '--sat', '--ring-dl', '--ring-dlm']) {
    const r = variant('rings-sig-token', ds => { ds.franchise.signature.tokens[tok] = tok.startsWith('--ring') ? '3%' : 40; });
    t.ok('a signature may not set ' + tok + ' (the ring setting owns it)', r.status !== 0 && /belongs to the ring colour setting/.test(r.stderr), r.stderr.slice(-300));
  }
  const ruleDir = copyFixture('basic', 'rings-sig-rule'), rp = path.join(ruleDir, 'dataset.json'), rds = readJSON(rp);
  require('fs').appendFileSync(path.join(ruleDir, rds.franchise.signature.stylesheet), '\n:root[data-skin="signature"][data-ring="red"] { --ring-dl: 4%; }\n');
  const ruleBuild = build(rp, { label: 'rings-sig-rule-out' });
  t.ok('…nor set one in its stylesheet, even scoped to a ring', ruleBuild.status !== 0 && /belongs to the ring colour setting/.test(ruleBuild.stderr), ruleBuild.stderr.slice(-300));
  const okDir = copyFixture('basic', 'rings-sig-ok'), op = path.join(okDir, 'dataset.json'), ods = readJSON(op);
  ods.franchise.signature.tokens['--bar-h'] = 'var(--hue)';
  writeJSON(op, ods);
  require('fs').appendFileSync(path.join(okDir, ods.franchise.signature.stylesheet), '\n:root[data-skin="signature"][data-ring="red"] { --l-accent: 30%; }\n');
  const okBuild = build(op, { label: 'rings-sig-ok-out' });
  t.ok('…but may draw on them (--bar-h: var(--hue)) and set its own lightness for a ring', okBuild.status === 0, okBuild.stderr.slice(-300));

  // ------------------------------------------------ the row
  const ns = D.franchise.key + ':v3:';
  const seen = { [ns + 'settings']: JSON.stringify({ v: 3, migrated: { format: 'v2' } }) };
  let app = boot(b.out, { storage: seen });
  let d = app.document;
  await wait(20);
  const $ = q => d.querySelector(q), $$ = q => [...d.querySelectorAll(q)];
  openSettings(app, ['look']);
  const opts = () => $$('[data-act="look"][data-k="ring"]');
  t.eq('the Ring colour row: Skin default, then the seven rings in spectrum order', opts().map(x => x.dataset.v), ['default'].concat(IDS));
  t.eq('…each shows the tracker\'s own label', opts().map(x => x.querySelector('.ring-name').textContent),
       ['Skin default', 'Ember', 'Amber', 'Sunlight', 'Leaf', 'Tide', 'Nightfalls', 'Heather']);
  t.eq('…and is named for screen readers with its colour too ("Leaf (green)")', opts().map(x => x.getAttribute('aria-label')),
       ['Skin default', 'Ember (red)', 'Amber (orange)', 'Sunlight (yellow)', 'Leaf (green)', 'Tide (blue)', 'Nightfalls (indigo)', 'Heather (violet)']);
  t.ok('…each with a dot in its ring colour, hidden from screen readers', opts().every(x => x.querySelector('.ring-dot[aria-hidden="true"]')));
  t.ok('…in one labelled group', !!$('.rings[role="group"][aria-label="Ring colour"]'));
  t.eq('first visit: "Skin default" is pressed and the root carries data-ring="default"',
       [opts().filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.v), d.documentElement.getAttribute('data-ring')], [['default'], 'default']);
  $('[data-act="look"][data-k="ring"][data-v="green"]').click();
  t.eq('choosing a ring sets data-ring and presses it', [d.documentElement.getAttribute('data-ring'),
       opts().filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.v)], ['green', ['green']]);
  t.ok('the Look summary names the ring by its label', /Leaf ring/.test($('.sset[data-k="look"] .sec-sum').textContent), $('.sset[data-k="look"] .sec-sum').textContent);
  await wait(450);
  t.eq('the ring lives in the one settings store (after the debounce)', JSON.parse(app.window.localStorage.getItem(ns + 'settings')).ring, 'green');
  const keep = {};
  for (const k of Object.keys(app.window.localStorage)) keep[k] = app.window.localStorage.getItem(k);
  const fullCode = app.window.PullList.syncCodes().full;
  t.eq('no runtime errors (ring row)', app.errors, []);
  app.window.close();
  app = boot(b.out, { storage: keep });
  d = app.document;
  await wait(20);
  t.eq('the next visit opens in the same ring', d.documentElement.getAttribute('data-ring'), 'green');
  $('[data-act="look"]') || openSettings(app, ['look']);
  openSettings(app, ['look']);
  $('[data-act="look"][data-k="ring"][data-v="default"]').click();
  t.eq('…and "Skin default" goes back to the skin\'s own', d.documentElement.getAttribute('data-ring'), 'default');
  app.window.close();

  // plain colour names: the label is the colour, so the accessible name doesn't repeat it
  app = boot(plain.out, { storage: seen });
  d = app.document;
  await wait(20);
  openSettings(app, ['look']);
  t.eq('with plain names each option is its colour, named once ("Green")', [...d.querySelectorAll('[data-act="look"][data-k="ring"]')].map(x => x.getAttribute('aria-label')),
       ['Skin default', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet']);
  app.window.close();

  // no rings offered: no row, and a saved ring is ignored
  app = boot(none.out, { storage: { [ns + 'settings']: JSON.stringify({ v: 3, migrated: { format: 'v2' }, ring: 'red' }) } });
  d = app.document;
  await wait(20);
  openSettings(app, ['look']);
  t.eq('no franchise.rings: no Ring colour row, and a saved ring is not applied', [!!d.querySelector('[data-k="ring"]'), d.documentElement.getAttribute('data-ring')], [false, 'default']);
  t.eq('no runtime errors (no rings)', app.errors, []);
  app.window.close();

  // ------------------------------------------------ older saves (John, 8 Dec): no ring in them opens as "Skin default"
  const v6settings = { v: 3, migrated: { format: 'v2' }, skin: 'night', paper: 'warm', textSize: 'l' };
  app = boot(b.out, { storage: { [ns + 'settings']: JSON.stringify(v6settings) } });
  d = app.document;
  await wait(20);
  t.eq('settings saved before T5 (no ring): their Look as it was, the ring on "Skin default", no error',
       [d.documentElement.getAttribute('data-skin'), d.documentElement.getAttribute('data-paper'), d.documentElement.getAttribute('data-text'),
        d.documentElement.getAttribute('data-ring'), app.errors.length], ['night', 'warm', 'l', 'default', 0]);
  // a backup file and a copy-code from before T5: the same body with no ring in its settings
  const b64u = o => Buffer.from(JSON.stringify(o), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const prefix = fullCode.slice(0, fullCode.indexOf('.') + 1);
  const body = JSON.parse(Buffer.from(fullCode.slice(prefix.length).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  t.eq('a copy-code made now carries the ring in its settings', body.settings && body.settings.ring, 'green');
  const oldBody = JSON.parse(JSON.stringify(body));
  delete oldBody.settings.ring;
  const openBackup = () => { const h = d.querySelector('.sec-head[data-g="s"][data-k="backup"]'); if (h.getAttribute('aria-expanded') !== 'true') h.click(); };
  d.querySelector('#tab-settings').click();
  openBackup();
  d.querySelector('#syncIn').value = prefix + b64u(oldBody);
  d.querySelector('[data-act="sync-read"]').click();
  t.ok('a copy-code from before T5 (settings, no ring) reads', !!d.querySelector('.syncpend'), (d.querySelector('.syncerr') || {}).textContent);
  d.querySelector('[data-act="sync-replace-ask"]').click();
  d.querySelector('[data-act="sync-replace-yes"]').click();
  t.eq('…and Replace from it opens on "Skin default", no error', [d.documentElement.getAttribute('data-ring'), app.errors.length], ['default', 0]);
  const input = d.querySelector('#importFile');
  Object.defineProperty(input, 'files', { value: [new app.window.File([JSON.stringify(Object.assign({ format: 'pull-list-backup' }, oldBody))], 'fixture-backup-2026-01-01.json',
                                                   { type: 'application/json' })] });
  input.dispatchEvent(new app.window.Event('change', { bubbles: true }));
  await wait(60);
  t.ok('a backup file from before T5 (no ring) reads', !!d.querySelector('.syncpend'), (d.querySelector('.syncerr') || {}).textContent);
  d.querySelector('[data-act="sync-replace-ask"]').click();
  d.querySelector('[data-act="sync-replace-yes"]').click();
  t.eq('…and Replace from it opens on "Skin default", no error', [d.documentElement.getAttribute('data-ring'), app.errors.length], ['default', 0]);
  app.window.close();
  // an old v2 code (positions, no settings) on a tracker that offers rings
  const v2dir = tmpdir('rings-v2qr'), base = readJSON(path.join(FIX, 'broken', '_valid', 'dataset.json'));
  base.franchise.storage = { legacy: { prefix: 'probe-old:v1:', format: 'v2', qrPrefix: 'PROB1:' } };
  base.franchise.rings = true;
  base.rows = [1, 2, 3].map(k => ({ id: '19900100' + k, issueId: 'probe-1990-' + k, series: 'Probe', vol: '1990', num: String(k),
    title: 'Probe (1990) #' + k, era: 'one', arc: 'a', date: { cover: '1990-0' + k, source: 'fixture ledger (invented)' } }));
  writeJSON(path.join(v2dir, 'dataset.json'), base);
  const pb = build(path.join(v2dir, 'dataset.json'), { label: 'rings-v2qr-out' });
  t.ok('a migrated list that offers rings builds', pb.status === 0, pb.stderr.slice(-300));
  const bytes = new Uint8Array(1);
  bytes[0] = (1 << 6) | (3 << 2);                                        // #1 read, #3 skipped
  const v2code = 'PROB1:' + Buffer.from(JSON.stringify({ v: 1, d: '3-199001001-199001003', p: Buffer.from(bytes).toString('base64'), b: [], s: {}, f: {}, r: {} }), 'utf8').toString('base64');
  app = boot(pb.out, { storage: {} });
  d = app.document;
  await wait(20);
  const pns = loadData(pb.out).franchise.key + ':v3:';
  d.querySelector('#tab-settings').click();
  openBackup();
  d.querySelector('#syncIn').value = v2code;
  d.querySelector('[data-act="sync-read"]').click();
  t.ok('an old v2 code reads on a tracker that offers rings', !!d.querySelector('.syncpend'), (d.querySelector('.syncerr') || {}).textContent);
  d.querySelector('[data-act="sync-replace-ask"]').click();
  d.querySelector('[data-act="sync-replace-yes"]').click();
  await wait(450);
  const pst = JSON.parse(app.window.localStorage.getItem(pns + 'settings') || '{}');
  t.eq('…and Replace from it leaves the ring on "Skin default", no error',
       [d.documentElement.getAttribute('data-ring'), pst.ring, app.errors.length], ['default', 'default', 0]);
  app.window.close();

  // ------------------------------------------------ --ef, each era's step
  app = boot(b.out, { storage: seen });
  d = app.document;
  await wait(20);
  const ef = el => (el.getAttribute('style').match(/--ef:([\d.]+)/) || [])[1];
  const eras = [...d.querySelectorAll('.era')];
  t.eq('every era carries --ef, the fractional part of its index x 0.381966 (6 places)', eras.map(el => ef(el)),
       eras.map((el, i) => String(+((i * 0.381966) % 1).toFixed(6))));
  d.querySelector('#tab-reading').click();
  const chip = d.querySelector('#reader .rpill.eratok');
  t.ok('…and so does anything else drawn in an era\'s colour (Reading\'s era chip)', !!chip && ef(chip) !== undefined, chip && chip.getAttribute('style'));
  t.eq('no runtime errors (--ef)', app.errors, []);
  app.window.close();
};
