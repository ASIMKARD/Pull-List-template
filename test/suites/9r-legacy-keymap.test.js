/* T-X1 (John, 16 Dec): an old tracker with its own keys (format keymap-v1). Its marks, bookmarks and one review per arc
   reach their rows through each row's "legacy" keys; its skin pick opens the first visit; its old worker cache is named
   for the new worker to delete. Strictly read-only: no old key is ever written, moved or deleted. */
'use strict';
const fs = require('fs');
const path = require('path');
const { FIX, build, loadData, boot, wait, basic, readJSON, writeJSON, KEYMAP, keymapFixture, keymap } = require('../lib/helpers');

const P = KEYMAP.prefix;
const PROGRESS = JSON.stringify({
  progress: { 'DAWN||Fixture Hero #0-1': 'read', 'DAWN||Fixture Hero #2': 'skip', 'STM||Fixture Hero #21': 'read',
              'STM||Kestrel #7': 'read', 'GONE||No Such Issue #1': 'read', 'STM||Quiet Storm': 'nonsense' },
  bookmarks: { 'DAWN||Fixture Hero #0-1': true, 'RIS||Orrin #1': true, 'GONE||Lost #1': true, 'STM||Fixture Hero #21': false } });
const REVIEWS = JSON.stringify({
  'DAWN||Origins': { stars: 4, text: 'Good start.', arcName: 'Origins', era: 'DAWN' },
  'STM||Storm': { stars: 5, text: 'The best run.', arcName: 'Storm', era: 'STM' },
  'STM||Quiet': { stars: 3, text: '', arcName: 'Quiet', era: 'STM' },
  'RIS||Orrin': { stars: 0, text: '', arcName: 'Orrin', era: 'RIS' },
  'GONE||Lost Arc': { stars: 2, text: 'An arc that no longer exists.', arcName: 'Lost Arc', era: 'GONE' } });
const SETTINGS = theme => JSON.stringify({ settings: { theme: theme, showCompleted: true }, expandedEras: { DAWN: true }, presets: [] });
const OLD_KEYS = { [P + 'progress_v1']: PROGRESS, [P + 'reviews_v1']: REVIEWS, [P + 'settings_v1']: SETTINGS('dark') };

function snapshot(w) { const o = {}; for (const k of Object.keys(w.localStorage)) o[k] = w.localStorage.getItem(k); return o; }
/* a spy on every storage write: the old keys must never be written, moved or deleted */
function spy(writes) {
  return w => {
    const proto = Object.getPrototypeOf(w.localStorage), set = proto.setItem, rm = proto.removeItem, clear = proto.clear;
    proto.setItem = function (k) { writes.push(['set', String(k)]); return set.apply(this, arguments); };
    proto.removeItem = function (k) { writes.push(['remove', String(k)]); return rm.apply(this, arguments); };
    proto.clear = function () { writes.push(['clear', '*']); return clear.apply(this, arguments); };
  };
}

module.exports = async function (t) {
  // ---------------------------------------------------------------- the build
  const k = keymap();
  t.ok('a keymap-v1 tracker builds', k.status === 0, k.stderr.slice(-600));
  const D = loadData(k.out), I = id => D.ids.indexOf(id);
  t.ok('data.js carries the legacy map (k and a)', !!D.legacy && !!D.legacy.k && !!D.legacy.a);
  D.legacy = D.legacy || { k: {}, a: {} };                           // so a missing map fails each check below, not the suite
  D.legacy.k = D.legacy.k || {}; D.legacy.a = D.legacy.a || {};
  t.eq('data.js maps each old key to its rows, a split bundle\'s key to both of them', D.legacy.k['DAWN||Fixture Hero #0-1'],
       [I('fixture-hero-1980-0'), I('fixture-hero-1980-1')]);
  t.eq('…every row\'s old key is there, and nothing else', Object.keys(D.legacy.k).sort(),
       [...new Set(Object.values(KEYMAP.rows).map(r => r.key))].sort());
  t.eq('…and each old arc to its first row in the reading order', [D.legacy.a['DAWN||Origins'], D.legacy.a['STM||Storm']],
       [I('fixture-hero-1980-0'), I('fixture-hero-1980-21')]);
  t.ok('…the reading order, not the file order: a placed row read before a row listed ahead of it takes the arc',
       D.legacy.a['STM||Quiet'] === I('fixture-hero-quiet-storm-1986') && I('fixture-hero-quiet-storm-1986') < I('kestrel-1986-8'));
  t.ok('an event chapter that is the tracker\'s own row keeps that row\'s old key (its id is 198706004)', (D.legacy.k['STM||Kestrel #7'] || [])[0] === I('198706004'));
  const sw = fs.readFileSync(path.join(k.out, 'sw.js'), 'utf8');
  t.ok('sw.js names the old worker\'s cache for deletion', sw.includes('const OLD = ["pull-list-v2"];'));
  const b = basic(), Db = loadData(b.out);
  t.ok('a tracker without row keys writes no legacy map into data.js', !('legacy' in Db) && !/"legacy":\{"k"/.test(fs.readFileSync(path.join(b.out, 'data.js'), 'utf8')));
  t.ok('…and its sw.js names no old cache', fs.readFileSync(path.join(b.out, 'sw.js'), 'utf8').includes('const OLD = [];'));
  const mb = build(path.join(FIX, 'minimal', 'dataset.json'), { label: 'keymap-minimal' });
  t.ok('…nor does a tracker without storage.legacy', mb.status === 0 && !('legacy' in loadData(mb.out)) &&
       fs.readFileSync(path.join(mb.out, 'sw.js'), 'utf8').includes('const OLD = [];'));

  // ---------------------------------------------------------------- the build's refusals
  const refuse = (what, dsPath, rx) => {
    const r = build(dsPath, { label: 'keymap-refuse' });
    t.ok('the build refuses ' + what, r.status !== 0 && rx.test(r.stderr + r.stdout), (r.stderr + r.stdout).slice(-400));
  };
  const eraEdit = (id, f) => (dir, ds) => {
    for (const fn of fs.readdirSync(path.join(dir, 'data', 'eras'))) {
      const fp = path.join(dir, 'data', 'eras', fn), era = readJSON(fp);
      era.rows.forEach(r => { if ((r.issueId || r.id) === id) f(r); });
      writeJSON(fp, era);
    }
  };
  const storageEdit = f => (dir, ds) => { f(ds.franchise.storage.legacy); writeJSON(path.join(dir, 'dataset.json'), ds); };
  refuse('row keys when the format has no key map (v2)', keymapFixture('kr-v2', storageEdit(l => { l.format = 'v2'; })),
         /legacy keys need franchise\.storage\.legacy\.format keymap-v1/);
  refuse('an unknown legacy format', keymapFixture('kr-fmt', storageEdit(l => { l.format = 'v9'; })),
         /legacy\.format must be one of v2, keymap-v1/);
  refuse('an old key on a gap note', keymapFixture('kr-gap', eraEdit('gap-1983-hiatus', r => { r.legacy = { key: 'RIS||Gap' }; })),
         /a gap note carries no old key/);
  refuse('an empty old key', keymapFixture('kr-empty', eraEdit('orrin-1983-2', r => { r.legacy = { key: ' ' }; })),
         /legacy\.key must be the old key, not empty/);
  refuse('an empty old arc key', keymapFixture('kr-earc', eraEdit('orrin-1983-2', r => { r.legacy = { key: 'RIS||Orrin #2', arc: '' }; })),
         /legacy\.arc must be the old key, not empty/);
  refuse('an old arc key without an old key', keymapFixture('kr-arc', eraEdit('orrin-1983-2', r => { r.legacy = { arc: 'RIS||Orrin' }; })),
         /never "arc" alone/);
  refuse('anything else in a row\'s legacy', keymapFixture('kr-extra', eraEdit('orrin-1983-2', r => { r.legacy = { key: 'RIS||Orrin #2', id: 7 }; })),
         /legacy must be \{"key"/);
  refuse('old keys in an event file', keymapFixture('kr-event', (dir) => {
    const fp = path.join(dir, 'events', 'shattered-sky.json'), ev = readJSON(fp);
    ev.chapters.find(c => c.issueId === 'bystander-1987-1').legacy = { key: 'STM||Bystander #1' };
    writeJSON(fp, ev);
  }), /chapter bystander-1987-1 carries legacy keys/);
  // T-X9 (John, 18 Dec): a row's "key" may be a list, when two old rows' marks carry to one row
  refuse('an empty list of old keys (T-X9)', keymapFixture('kr-list0', eraEdit('orrin-1983-2', r => { r.legacy = { key: [] }; })),
         /legacy\.key as a list must name old keys, none of them empty/);
  refuse('an empty old key in a list (T-X9)', keymapFixture('kr-list1', eraEdit('orrin-1983-2', r => { r.legacy = { key: ['RIS||Orrin #2', ' '] }; })),
         /legacy\.key as a list must name old keys, none of them empty/);
  refuse('a list naming an old key twice (T-X9)', keymapFixture('kr-list2', eraEdit('orrin-1983-2', r => { r.legacy = { key: ['RIS||Orrin #2', 'RIS||Orrin #2'] }; })),
         /legacy\.key lists an old key twice/);
  refuse('a list holding something other than old keys (T-X9)', keymapFixture('kr-list3', eraEdit('orrin-1983-2', r => { r.legacy = { key: ['RIS||Orrin #2', 2] }; })),
         /legacy\.key as a list must name old keys/);
  refuse('an old cache name this tracker\'s own caches use', keymapFixture('kr-own', storageEdit(l => { l.cache = 'fixture-v2'; })),
         /legacy\.cache 'fixture-v2' is a name this tracker's own caches use/);
  refuse('an old cache name that isn\'t a cache name', keymapFixture('kr-name', storageEdit(l => { l.cache = 'old cache'; })),
         /legacy\.cache must be the old cache name/);

  // ---------------------------------------------------------------- the first visit
  const writes = [];
  const app = boot(k.out, { storage: Object.assign({ 'other-tracker:v1:progress': '{"p":{"1":"read"}}' }, OLD_KEYS), setup: spy(writes) });
  await wait(20);
  t.ok('boots clean with the old keys present', app.errors.length === 0, app.errors.join(' | '));
  const w = app.window, ns = D.franchise.key + ':v3:';
  w.dispatchEvent(new w.Event('pagehide'));
  const after = snapshot(w);
  t.eq('the old keys are byte-identical after the import', [after[P + 'progress_v1'], after[P + 'reviews_v1'], after[P + 'settings_v1']],
       [PROGRESS, REVIEWS, SETTINGS('dark')]);
  t.eq('…none is written, moved or deleted (every storage write is spied on)', writes.filter(x => x[1] === '*' || x[1].startsWith(P)), []);
  t.ok('…the spy sees the writes there are (the v3 store)', writes.some(x => x[1] === ns + 'progress'));
  t.eq('…and no old key is added', Object.keys(after).filter(x => x.startsWith(P)).sort(), Object.keys(OLD_KEYS).sort());
  const prog = JSON.parse(after[ns + 'progress'] || '{"marks":{},"bookmarks":[]}');
  t.eq('marks land on their rows, a split bundle\'s on every issue in it', prog.marks,
       { 'fixture-hero-1980-0': 'read', 'fixture-hero-1980-1': 'read', 'fixture-hero-1980-2': 'skip', 'fixture-hero-1980-21': 'read',
         '198706004': 'read' });
  t.eq('bookmarks land on their rows: a split bundle\'s on its first issue, a false one is no bookmark', prog.bookmarks.slice().sort(),
       ['fixture-hero-1980-0', 'orrin-1983-1']);
  const rv = JSON.parse(after[ns + 'issue-reviews'] || '{}');
  t.eq('each old arc review lands on its arc\'s first row; a blank one is not brought over', rv,
       { 'fixture-hero-1980-0': { r: 4, t: 'Good start.' }, 'fixture-hero-1980-21': { r: 5, t: 'The best run.' },
         'fixture-hero-quiet-storm-1986': { r: 3, t: '' } });
  const um = JSON.parse(after[ns + 'legacy-unmatched'] || 'null');
  t.eq('a review whose arc has no row is kept, never dropped', um && um.reviews, { 'GONE||Lost Arc': { r: 2, t: 'An arc that no longer exists.' } });
  const toast = app.document.querySelector('#toastMsg').textContent;
  t.ok('the toast reports what came over', /Brought over 5 marks, 2 bookmarks, 3 reviews from the previous version\./.test(toast), toast);
  t.ok('…and the review it kept', /1 review could not be matched/.test(toast), toast);
  const st = JSON.parse(after[ns + 'settings'] || '{}');
  t.ok('the import is recorded once, with its format', st.migrated && st.migrated.format === 'keymap-v1' && st.migrated.result.marks === 5 &&
       st.migrated.result.unmatchedMarks === 1);
  t.ok('the first visit opens in the old pick: dark opens Night', st.skin === 'night' && app.document.documentElement.dataset.skin === 'night',
       st.skin + ' / ' + app.document.documentElement.dataset.skin);
  app.document.querySelector('#tab-reviews').click();
  t.ok('the Reviews tab lists the kept review with the old arc\'s key', /Kept from the previous version/.test(app.document.querySelector('#pane-reviews').textContent) &&
       app.document.querySelector('#pane-reviews').textContent.includes('GONE||Lost Arc'));
  app.window.close();

  // ---------------------------------------------------------------- once, and the re-run fills gaps only
  const v3 = Object.assign({}, after);
  const p2 = JSON.parse(v3[ns + 'progress'] || '{"marks":{},"bookmarks":[]}');
  delete p2.marks['fixture-hero-1980-1'];                                  // unmarked in v3
  p2.marks['fixture-hero-1980-2'] = 'read';                               // changed in v3 (the old one says skip)
  v3[ns + 'progress'] = JSON.stringify(p2);
  const r2 = JSON.parse(v3[ns + 'issue-reviews'] || '{}');
  r2['fixture-hero-1980-0'] = { r: 1, t: 'Changed my mind.' };           // edited in v3
  delete r2['fixture-hero-1980-21'];                                      // deleted in v3
  v3[ns + 'issue-reviews'] = JSON.stringify(r2);
  const w2 = [];
  const app2 = boot(k.out, { storage: v3, setup: spy(w2) });
  await wait(20);
  app2.window.dispatchEvent(new app2.window.Event('pagehide'));
  const again = JSON.parse(app2.window.localStorage.getItem(ns + 'progress') || '{"marks":{}}');
  t.ok('a second visit does not import again (an issue unmarked in v3 stays unmarked)', !again.marks['fixture-hero-1980-1']);
  t.ok('…and shows no import toast', app2.document.querySelector('#toast').hidden);
  const res = app2.window.PullList.importLegacy();
  app2.window.dispatchEvent(new app2.window.Event('pagehide'));
  const p3 = JSON.parse(app2.window.localStorage.getItem(ns + 'progress') || '{"marks":{},"bookmarks":[]}');
  const r3 = JSON.parse(app2.window.localStorage.getItem(ns + 'issue-reviews') || '{}');
  t.ok('the re-run (Settings → Import from previous version) never overwrites a v3 mark', p3.marks['fixture-hero-1980-2'] === 'read');
  t.ok('…fills the gap a missing v3 mark left', p3.marks['fixture-hero-1980-1'] === 'read' && res.marks === 1, JSON.stringify(res));
  t.ok('…adds no bookmark twice', p3.bookmarks.filter(x => x === 'fixture-hero-1980-0').length === 1 && res.bookmarks === 0);
  t.eq('…never overwrites a v3 review, and fills a deleted one', [r3['fixture-hero-1980-0'], r3['fixture-hero-1980-21'], res.reviews],
       [{ r: 1, t: 'Changed my mind.' }, { r: 5, t: 'The best run.' }, 1]);
  t.ok('…keeps an unmatched review once, not twice', res.unmatchedReviews === 0 &&
       Object.keys((JSON.parse(app2.window.localStorage.getItem(ns + 'legacy-unmatched') || '{"reviews":{}}')).reviews).length === 1);
  t.eq('…and writes no old key either', w2.filter(x => x[1] === '*' || x[1].startsWith(P)), []);
  app2.window.close();

  // ---------------------------------------------------------------- T-X9: one row, two old keys
  /* John, 18 Dec: an old annual's marks carry to the row that took its place. Orrin #2 takes its own old key and Orrin
     Annual #2's, which has no row of its own; Orrin #3 takes Orrin #3's and an old one-shot's, each with a mark. */
  const lk = build(keymapFixture('kr-list', eraEdit('orrin-1983-2', r => { r.legacy = { key: ['RIS||Orrin #2', 'OLD||Orrin Annual #2'], arc: 'RIS||Orrin' }; })),
                   { label: 'kr-list-out' });
  t.ok('T-X9: a row whose legacy.key lists two old keys builds', lk.status === 0, (lk.stderr || '').slice(-400));
  if (lk.status === 0) {
    const L = loadData(lk.out), o2 = L.ids.indexOf('orrin-1983-2');
    t.eq('T-X9: data.js maps each of the two old keys to the row', [L.legacy.k['RIS||Orrin #2'], L.legacy.k['OLD||Orrin Annual #2']], [[o2], [o2]]);
    t.eq('T-X9: …the row\'s old arc key still goes on the arc\'s first row', L.legacy.a['RIS||Orrin'], o2);
    t.eq('T-X9: …and every other row\'s old key is as it was', Object.keys(L.legacy.k).filter(x => x !== 'RIS||Orrin #2' && x !== 'OLD||Orrin Annual #2').sort(),
         Object.keys(D.legacy.k).sort());
    const old = { [P + 'progress_v1']: JSON.stringify({ progress: { 'OLD||Orrin Annual #2': 'read', 'RIS||Orrin #2': 'skip' },
                                                         bookmarks: { 'OLD||Orrin Annual #2': true, 'RIS||Orrin #2': true } }) };
    const la = boot(lk.out, { storage: old });
    await wait(20);
    la.window.dispatchEvent(new la.window.Event('pagehide'));
    const lp = JSON.parse(la.window.localStorage.getItem(ns + 'progress') || '{"marks":{},"bookmarks":[]}');
    t.ok('T-X9: an old mark under either key reaches the row; one mark is kept, the first found (never overwritten)',
         la.errors.length === 0 && lp.marks['orrin-1983-2'] === 'read' && Object.keys(lp.marks).length === 1, JSON.stringify(lp.marks) + la.errors.join(' | '));
    t.eq('T-X9: …and the row is bookmarked once', lp.bookmarks, ['orrin-1983-2']);
    la.window.close();
  }

  // ---------------------------------------------------------------- the skin pick, by the data's map
  const skinOf = async settings => {
    const s = settings === undefined ? {} : { [P + 'settings_v1']: settings };
    const a = boot(k.out, { storage: s });
    await wait(20);
    a.window.dispatchEvent(new a.window.Event('pagehide'));
    const v = JSON.parse(a.window.localStorage.getItem(ns + 'settings')).skin;
    a.window.close();
    return v;
  };
  t.eq('light opens Pull, dark opens Night', [await skinOf(SETTINGS('light')), await skinOf(SETTINGS('dark'))], ['pull', 'night']);
  t.eq('a missing, unknown or unreadable pick opens the default (the signature skin)',
       [await skinOf(undefined), await skinOf(SETTINGS('sepia')), await skinOf('{"theme":"dark"}'), await skinOf('not json')],
       ['signature', 'signature', 'signature', 'signature']);
};
