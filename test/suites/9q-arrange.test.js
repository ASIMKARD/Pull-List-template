/* A signature skin's regions map (Template #6; John, 10 Dec; the design note approved with the Master Chat's two additions).
   The skin's data names the parts it moves and the slot each goes to, in order; every other part stays where the x frame
   draws it. The app moves whole parts into slots the template owns: no control is created, removed or hidden.
   - the build: an unknown area, slot or part, a part placed twice, a slot that isn't a list of names, a chrome part out of
     its own slot and any map on the v9 frame are refused; a map is written to data.js only when it moves something, so
     every other tracker's data (Absolute's included) is as it was;
   - every move on its own (the Master Chat, 10 Dec): each part in each of its non-home slots, one at a time, and each
     chrome slot reordered. The part is drawn there and only there, every other part at home, and every control the
     unarranged page offers is drawn exactly once. After a mark each moved part is redrawn in place, once, with its new
     figures;
   - the shared skins keep the x frame exactly: switching to one gives the unarranged page, element for element, and
     switching back gives the arranged page again;
   - self-tests: each check catches its bug put back (a part drawn twice, a stale strip, a control lost, a map leaking
     into a shared skin).
   Reachability and the fit at 320 px per move are measured in real Chromium (test/layout/48-arrange); the pinned stack and
   contrast under the map that moves everything in 60-stack and 40-look. */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { ROOT, boot, wait, basic, loadData, copyFixture, readJSON, writeJSON, build, openSettings } = require('../lib/helpers');
const { ARR_HOME, moves, ALL, buildWith, partsOf } = require('../lib/arrange');

const SRC = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const NS = 'fixture:v3:';
const seed = s => ({ [NS + 'settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' } }, s)) });
const ID = { header: '#phead', tabs: '#stack', tools: '#fpanel', pins: '#pinbar' };

/* every control on the page, as a sorted list of what makes it that control: never its class (a slot may add one), and
   its words as a set (an era head's parts may come in another order; a part lost or drawn twice still shows) */
const words = el => { const out = [], w = el.ownerDocument.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) out.push(n.nodeValue.trim()); return out.sort().join('·'); };
const controls = d => [...d.querySelectorAll('button, a[href], input, select, textarea')].map(el => [el.tagName, el.id, el.dataset.act, el.dataset.k, el.dataset.v,
  el.dataset.a, el.dataset.e, el.dataset.b, el.dataset.id, el.dataset.st, el.getAttribute('aria-controls'), el.getAttribute('aria-label'),
  words(el)].map(v => v || '').join('|')).sort();
/* the page as drawn, for comparing two builds: the root's map flag, the body's order and the three regions, element for
   element (the build tag, which names the build, blanked; the white space a moved element leaves between tags, which
   draws nothing, set aside) */
const page = d => {
  const html = sel => { const c = d.querySelector(sel).cloneNode(true); c.querySelectorAll('#buildtag').forEach(b => { b.textContent = ''; }); return c.outerHTML.replace(/>\s+</g, '><'); };
  return [d.documentElement.getAttribute('data-arrange'), [...d.body.children].map(e => e.id || e.tagName).join(','), html('#phead'), html('#stack'), html('#pane-list')];
};
const diff = (a, b) => a.map((x, i) => x === b[i] ? null : ['flag', 'order', '#phead', '#stack', '#pane-list'][i]).filter(Boolean);

async function open(dir, s, appSrc) {
  const app = boot(dir, { storage: seed(s || {}), appSrc });
  await wait(20);
  app.document.querySelector('[data-act="expand-all"]').click();             // every band, era and card open
  return app;
}

module.exports = async function (t) {
  // ------------------------------------------------ the build
  const py = spawnSync('python3', ['-c', 'import json, runpy; g = runpy.run_path("tools/build.py", run_name="t"); ' +
    'print(json.dumps({a: {"slots": list(s), "home": dict(h)} for a, (s, h) in g["ARRANGE"].items()}))'], { cwd: ROOT, encoding: 'utf8' });
  t.eq('app.js and the build know the same areas, slots and parts, in the same order (ARR_HOME, ARRANGE)',
       py.status === 0 ? JSON.stringify(JSON.parse(py.stdout)) : py.stderr.slice(-300), JSON.stringify(ARR_HOME));
  const B = basic(), BD = fs.readFileSync(path.join(B.out, 'data.js'), 'utf8');
  const refused = [
    ['a map that isn\'t an object', ['header'], /arrange must be an object of areas/],
    ['an unknown area', { footer: { row: ['stats'] } }, /unknown area 'footer'/],
    ['an area that isn\'t an object', { header: ['row'] }, /arrange\.header must be an object \{slot: \[parts\]\}/],
    ['an unknown slot', { header: { side: ['stats'] } }, /arrange\.header: unknown slot 'side'/],
    ['a slot that isn\'t a list', { header: { row: 'stats' } }, /arrange\.header\.row must be a list of part names/],
    ['a list that isn\'t names', { header: { row: [1] } }, /arrange\.header\.row must be a list of part names/],
    ['an unknown part', { eraBox: { side: ['title'] } }, /arrange\.eraBox\.side: unknown part 'title'/],
    ['a part placed in two slots', { eraBox: { side: ['count'], top: ['count'] } }, /arrange\.eraBox: 'count' is placed twice \(side and top\)/],
    ['a part placed twice in one slot', { arcCard: { under: ['frac', 'frac'] } }, /arrange\.arcCard: 'frac' is placed twice \(under and under\)/],
    ['a chrome part out of its own slot (the tools row into the page\'s top)', { chrome: { top: ['tools'] } }, /arrange\.chrome\.top: 'tools' reorders within its own slot \(list\) only/],
    ['a chrome part out of its own slot (the tab bar into the list)', { chrome: { list: ['tabs'] } }, /arrange\.chrome\.list: 'tabs' reorders within its own slot \(top\) only/]];
  for (const [what, map, msg] of refused) {
    const r = buildWith(map, 'arr-bad');
    t.ok('the build refuses ' + what, r.status !== 0 && msg.test(r.stderr), r.stderr.slice(-300));
  }
  {
    const dir = copyFixture('basic', 'arr-v9'), p = path.join(dir, 'dataset.json'), ds = readJSON(p);
    Object.assign(ds.franchise.signature, { frame: 'v9', arrange: { header: { row: ['stats'] } } });
    writeJSON(p, ds);
    const r = build(p, { label: 'arr-v9-out' });
    t.ok('…and any map on the v9 frame: the v9 frame is kept exactly (Absolute\'s)', r.status !== 0 &&
         /arrange: only a skin on the x frame can be rearranged; the v9 frame is kept exactly/.test(r.stderr), r.stderr.slice(-300));
  }
  for (const [what, map] of [['an empty map', {}], ['a map whose slots are empty', { header: { row: [] }, eraBox: {} }]]) {
    const r = buildWith(map, 'arr-empty');
    t.ok(what + ' builds and writes nothing: data.js byte for byte as without one', r.status === 0 && fs.readFileSync(path.join(r.out, 'data.js'), 'utf8') === BD, r.stderr.slice(-300));
  }
  t.eq('a tracker without a map has none in data.js (every other tracker\'s data is as it was)', 'arrange' in loadData(B.out).signature, false);
  {
    const r = buildWith({ header: { row: ['stats'], below: [] }, arcCard: { under: ['frac'] } }, 'arr-data');
    t.eq('a map is written to data.js as given, its empty slots left out', r.status === 0 ? loadData(r.out).signature.arrange : r.stderr.slice(-300),
         { header: { row: ['stats'] }, arcCard: { under: ['frac'] } });
  }

  // ------------------------------------------------ the unarranged page, the yardstick
  const base = await open(B.out);
  const HOME = partsOf(base.document), CTRL = controls(base.document);
  t.ok('the yardstick: the basic fixture in its signature skin, everything open (' + CTRL.length + ' controls, ' +
       HOME['eraBox.name'].length + ' era boxes, ' + HOME['arcCard.frac'].length + ' arc cards)',
       CTRL.length > 100 && HOME['eraBox.name'].length >= 5 && HOME['arcCard.frac'].length >= 5 && !base.document.documentElement.hasAttribute('data-arrange'));
  t.eq('…every part at home, once', [HOME['header.bar'], HOME['chrome.top'], HOME['chrome.list'], [...new Set(HOME['eraBox.count'])], [...new Set(HOME['arcCard.frac'])]],
       [['below'], ['#phead', '#stack'], ['#fpanel', '#pinbar'], ['foot'], ['head']]);

  /* what a page under a map should show: the yardstick with each part the map names in its slot (and each chrome slot in
     the map's order, its unnamed parts after) */
  const expected = map => {
    const want = JSON.parse(JSON.stringify(HOME));
    for (const area of Object.keys(map)) for (const slot of Object.keys(map[area])) {
      const parts = map[area][slot], home = ARR_HOME[area].home;
      if (area === 'chrome') want['chrome.' + slot] = parts.concat(Object.keys(home).filter(p => home[p] === slot && !parts.includes(p))).map(p => ID[p]);
      else parts.forEach(p => { want[area + '.' + p] = want[area + '.' + p].map(v => v ? slot : v); });
    }
    return want;
  };
  /* one move: drawn, once, every control kept, and redrawn in place after a mark. Returns what's wrong. */
  async function check(mv, appSrc) {
    const r = buildWith(mv.map, 'arr-move');
    if (r.status !== 0) return ['the build failed: ' + r.stderr.slice(-200)];
    const app = await open(r.out, {}, appSrc), d = app.document, bad = [], want = expected(mv.map);
    if (d.documentElement.getAttribute('data-arrange') !== '1') bad.push('the page is not under the map');
    const got = partsOf(d);
    for (const k of Object.keys(want)) if (JSON.stringify(got[k]) !== JSON.stringify(want[k])) bad.push(k + ': ' + JSON.stringify(got[k]) + ', not ' + JSON.stringify(want[k]));
    const c = controls(d), miss = CTRL.filter((x, i) => c[i] !== x);
    if (c.length !== CTRL.length || miss.length) bad.push('controls: ' + c.length + ' drawn, ' + CTRL.length + ' offered; first difference ' + (miss[0] || c[CTRL.length]));
    // a mark: the first unread row, unread → reading → read
    const mark = d.querySelector('.row[data-s="unread"]:not(.inert) .mark'), era = mark.closest('.era'), card = mark.closest('.arc');
    mark.click(); mark.click();
    await wait(10);
    const after = partsOf(d);
    for (const k of Object.keys(want)) if (JSON.stringify(after[k]) !== JSON.stringify(want[k])) bad.push('after a mark, ' + k + ': ' + JSON.stringify(after[k]));
    const figs = [d.querySelector('#phead .pcount').textContent, era.querySelector('.era-head .bcount').textContent, card.querySelector('.arc-frac').textContent];
    if (!/^1 \//.test(figs[0]) || !/^1\//.test(figs[1]) || !/^1\//.test(figs[2])) bad.push('after a mark the figures are ' + JSON.stringify(figs));
    if (app.errors.length) bad.push('errors: ' + app.errors.join(' | '));
    app.window.close();
    return bad;
  }
  const MOVES = moves();
  t.eq('the moves: every part in each of its non-home slots, and each chrome slot reordered (' + MOVES.length + ')',
       MOVES.length, Object.keys(ARR_HOME).reduce((n, a) => n + (a === 'chrome' ? 2 : Object.keys(ARR_HOME[a].home).length * (ARR_HOME[a].slots.length - 1)), 0));
  for (const mv of MOVES) {
    t.eq('one move, ' + mv.name + ': drawn there and only there, every other part at home, every control drawn once, and after a mark redrawn in place with its new figures',
         await check(mv), []);
  }
  t.eq('the map that moves every part at once (' + JSON.stringify(ALL) + '): the same', await check({ map: ALL }), []);

  // ------------------------------------------------ the shared skins keep the x frame exactly
  const A = buildWith(ALL, 'arr-all');
  const plain = await open(B.out), arr = await open(A.out);
  const sigArr = page(arr.document);
  const skin = (app, k) => {                                // as a person does: Settings, Look, the skin, back to the list
    openSettings(app, ['look']);
    const b = app.document.querySelector('[data-act="look"][data-k="skin"][data-v="' + k + '"]');
    if (!b) throw new Error('no ' + k + ' skin button');
    b.click();
    app.document.querySelector('#tab-list').click();
    if (app.document.documentElement.getAttribute('data-skin') !== k) throw new Error('the skin is ' + app.document.documentElement.getAttribute('data-skin') + ', not ' + k);
  };
  for (const k of ['paper', 'newsprint', 'pull', 'night']) {
    skin(plain, k); skin(arr, k);
    t.eq('switching to ' + k + ': the page is the x frame, element for element, as without a map (no flag, the body\'s order, the header, the tabs, the list)',
         diff(page(arr.document), page(plain.document)), []);
  }
  skin(arr, 'signature');
  t.eq('…and back in the signature skin, the arranged page again, as first drawn', diff(page(arr.document), sigArr), []);
  t.eq('…with no page errors', arr.errors.concat(plain.errors), []);
  [plain, arr, base].forEach(a => a.window.close());

  // ------------------------------------------------ self-tests: each check catches its bug put back
  const mutate = (from, to) => { if (SRC.indexOf(from) === -1) throw new Error('self-test anchor gone: ' + from); return SRC.replace(from, to); };
  const one = (area, part, slot) => MOVES.find(m => m.area === area && m.part === part && m.slot === slot);
  const doubled = await check(one('header', 'bar', 'row'), mutate("var old = $('#phead .hslot > .' + p[0]);", 'var old = null;'));
  t.ok('self-test: the header bar redrawn in #pprog as well as in its slot (drawn twice) is caught', doubled.some(b => /^after a mark, header\.bar: \["row","below"\]/.test(b)), JSON.stringify(doubled));
  const stale = await check(one('eraBox', 'count', 'side'), mutate('if (es) head.innerHTML = eraHeadArranged(e, S.era[e], es);', 'if (false) head.innerHTML = null;'));
  t.ok('self-test: an era box refreshed the x frame\'s way, its whole strip replaced (the count drawn twice) is caught', stale.some(b => /^after a mark, eraBox\.count: .*side\+foot/.test(b)), JSON.stringify(stale));
  const lost = await check(one('arcCard', 'info', 'under'), mutate("(under ? '<div class=\"arc-tcol\">' + title + '<div class=\"arc-under\">' + under + '</div></div>' : title)", 'title'));
  t.ok('self-test: a card that drops the line under its title (its info button lost) is caught', lost.some(b => /^controls: \d+ drawn/.test(b)) && lost.some(b => /^arcCard\.info/.test(b)), JSON.stringify(lost));
  {
    const leak = mutate("return skin === 'signature' && D.signature && D.signature.arrange && frameOf(skin) === 'x' ? D.signature.arrange : null;",
                        "return D.signature && D.signature.arrange ? D.signature.arrange : null;");
    const p2 = await open(B.out), a2 = await open(A.out, {}, leak);
    skin(p2, 'paper'); skin(a2, 'paper');
    const d2 = diff(page(a2.document), page(p2.document));
    t.ok('self-test: a map that stays on in a shared skin is caught (' + d2.join(', ') + ')', d2.includes('flag') && d2.includes('#phead'), JSON.stringify(d2));
    [p2, a2].forEach(a => a.window.close());
  }
};
