/* T-X2 (John, 16 Dec: "Keep eras"; "Call it publication order and story order"): with franchise.publicationEras,
   Publication order draws every row in the era it was published in. A home row keeps its era; a flashback, a placed
   row, an event's moved chapter and an ALT row take the era of the home row before them in Publication order (the
   first one after, with none before). Story order and Arc order stay exactly as they were. */
'use strict';
const fs = require('fs');
const path = require('path');
const { FIX, build, loadData, boot, wait, copyFixture, readJSON, writeJSON, openCards, openSettings, PUBERA, pubEraFixture, pubEra } = require('../lib/helpers');

const heads = d => [...d.querySelectorAll('#app .era')].map(s => (s.hidden ? 'hidden ' : '') + s.querySelector('.era-head').textContent.replace(/\s+/g, ' ').trim());
const count = (d, e) => { const m = d.querySelector('#app .era[data-e="' + e + '"] .era-head').textContent.match(/(\d+)\/(\d+) read/); return m ? +m[2] : null; };
const ERA = { dawn: 0, rising: 1, storm: 2, echo: 3, elsewhere: 4 };
const settingsFor = order => ({ 'fixture:v3:settings': JSON.stringify({ order: order, migrated: { format: 'v2' } }) });

module.exports = async function (t) {
  // ---------------------------------------------------------------- the build
  const on = pubEra(), D = loadData(on.out);
  t.ok('a tracker with publicationEras builds', on.status === 0, on.stderr.slice(-600));
  const moves = {};
  (on.report.publicationEras || []).forEach(m => { moves[m.row] = [m.from, m.to]; });
  t.eq('the build report lists every row Publication order draws in another era: a flashback, a placed row, an event\'s ' +
       'moved chapter, the ALT rows, and a flashback out before any home row', Object.entries(moves).sort(), Object.entries(PUBERA.moves).sort());
  const title = i => D.issues[i][1];
  t.eq('data.js issuePubEra: each moved row in its publication era, every other row in its own',
       D.ids.map((id, i) => [title(i), D.eras[D.issuePubEra[i]].id]).filter(x => PUBERA.moves[x[0]] ? x[1] !== PUBERA.moves[x[0]][1] : false), []);
  t.eq('…every home row keeps its era (no sortDate, no placement, no event move, not ALT)',
       D.ids.map((id, i) => i).filter(i => !PUBERA.moves[title(i)] && D.issuePubEra[i] !== D.issueEra[i]).map(title), []);
  const prelude = D.issues.findIndex(r => r[1] === PUBERA.prelude.title);
  t.ok('…a row out before any home row takes the first home row\'s era (Dawn), being first in Publication order',
       D.issuePubEra[prelude] === ERA.dawn && D.issues[prelude][8] === Math.min.apply(null, D.issues.map(r => r[8])));

  const off = build(pubEraFixture('pubera-off', { on: false }), { label: 'pubera-off-out' });
  const offFalse = build(pubEraFixture('pubera-false', { value: false }), { label: 'pubera-false-out' });
  const read = b => fs.readFileSync(path.join(b.out, 'data.js'), 'utf8');
  t.ok('without the option data.js has no issuePubEra', off.status === 0 && !('issuePubEra' in loadData(off.out)) && !('publicationEras' in loadData(off.out).franchise));
  t.ok('…and "publicationEras": false builds the same data.js, byte for byte', offFalse.status === 0 && read(offFalse) === read(off));
  t.eq('…and the report lists no move', off.report.publicationEras, []);

  const refuse = (what, dsPath, rx) => {
    const r = build(dsPath, { label: 'pubera-refuse' });
    t.ok('the build refuses ' + what, r.status !== 0 && rx.test(r.stderr + r.stdout), (r.stderr + r.stdout).slice(-400));
  };
  const minimal = edit => {
    const dir = copyFixture('minimal', 'pubera-min'), p = path.join(dir, 'dataset.json'), ds = readJSON(p);
    ds.franchise.publicationEras = true;
    if (edit) edit(ds);
    writeJSON(p, ds);
    return p;
  };
  refuse('the option where Publication order is the story order (no second order)', minimal(),
         /publicationEras: Publication order is the same as the story order here/);
  refuse('the option where no row is read where it was published', minimal(ds => ds.rows.forEach(r => { r.flags = ['ALT']; })),
         /publicationEras: no row is read where it was published/);
  refuse('a value that isn\'t true or false', pubEraFixture('pubera-yes', { value: 'yes' }), /publicationEras must be true or false/);

  // ---------------------------------------------------------------- Story order and Arc order: exactly as without it
  for (const order of ['reading', 'arc']) {
    const a = boot(on.out, { storage: settingsFor(order) }), b = boot(off.out, { storage: settingsFor(order) });
    await wait(20);
    t.eq((order === 'reading' ? 'Story' : 'Arc') + ' order: the era boxes and their counts are exactly as without the option', heads(a.document), heads(b.document));
    a.window.close(); b.window.close();
  }

  // ---------------------------------------------------------------- Publication order
  const app = boot(on.out, { storage: settingsFor('publication') }), d = app.document, w = app.window;
  const base = boot(off.out, { storage: settingsFor('publication') });
  await wait(20);
  t.ok('boots clean in Publication order', app.errors.length === 0, app.errors.join(' | '));
  t.eq('each era\'s count follows the publication eras: Dawn 21 → 20, Storm 19 → 20, Echo 4 → 8',
       [count(d, ERA.dawn), count(d, ERA.storm), count(d, ERA.echo), count(base.document, ERA.dawn), count(base.document, ERA.storm), count(base.document, ERA.echo)],
       [20, 20, 8, 21, 19, 4]);
  t.ok('an era with no rows in Publication order isn\'t drawn (Elsewhere: every row is ALT)', d.querySelector('#app .era[data-e="4"]').hidden &&
       !base.document.querySelector('#app .era[data-e="4"]').hidden);
  t.eq('the header\'s totals are the same in both', d.querySelector('#pprog .pcount').textContent, base.document.querySelector('#pprog .pcount').textContent);
  base.window.close();
  d.querySelector('#app .era[data-e="3"] .era-head').click();
  openCards(d.querySelector('#app .era[data-e="3"]'));
  const shown = [...d.querySelectorAll('#app .era[data-e="3"] .row')].map(r => +r.dataset.i);
  const want = D.ids.map((id, i) => i).filter(i => D.issuePubEra[i] === ERA.echo && !D.issueCompleteOnly[i]).sort((a, b) => D.issues[a][8] - D.issues[b][8]);
  t.eq('Echo draws the rows published in it, the ALT rows and the event\'s 1995 chapter among them, by release', shown, want);
  t.ok('…in release order (altKey ascending)', shown.every((i, k) => !k || D.issues[shown[k - 1]][8] <= D.issues[i][8]));

  // the era filter
  d.querySelector('[data-act="panel"]').click();
  [...d.querySelectorAll('#fsecs .sec-head[aria-expanded="false"]')].forEach(h => h.click());
  d.querySelector('#fsecs .chip[data-k="eras"][data-v="3"]').click();
  await wait(20);
  t.ok('the Echo filter keeps the rows published in Echo (an ALT row among them)', !!d.querySelector('#app .era[data-e="3"]:not([hidden])') &&
       /Showing 8 of /.test(d.querySelector('#fshow').textContent), d.querySelector('#fshow').textContent);
  d.querySelector('#fsecs .chip[data-k="eras"][data-v="3"]').click();
  await wait(20);

  // jumps open the era the row is drawn in
  const mirror = D.ids[D.issues.findIndex(r => r[1] === 'Mirror Hero (1990) #2')];
  t.ok('a jump opens the era the row is drawn in: Echo, in Publication order', w.PullList.jumpToIssue(mirror) &&
       !!d.querySelector('#app .era[data-e="3"] .row[data-id="' + mirror + '"]') &&
       d.querySelector('#app .era[data-e="3"] .era-head').getAttribute('aria-expanded') === 'true');

  // Mark era marks the rows shown
  openSettings(app, ['bulk']);
  const sel = d.querySelector('#bulkEra');
  sel.value = '3';
  sel.dispatchEvent(new w.Event('change', { bubbles: true }));
  d.querySelector('[data-act="bulk-era"][data-st="read"]').click();
  w.dispatchEvent(new w.Event('pagehide'));
  const marks = JSON.parse(w.localStorage.getItem('fixture:v3:progress')).marks;
  const moved = D.ids.filter((id, i) => D.issuePubEra[i] === ERA.echo && D.issueEra[i] !== ERA.echo && !D.issueCompleteOnly[i]);
  t.ok('Mark era in Publication order marks the rows Echo shows, the four ALT rows among them',
       moved.length === 4 && moved.every(id => marks[id] === 'read'), JSON.stringify(marks));
  t.ok('…and no row Echo doesn\'t show', Object.keys(marks).every(id => D.issuePubEra[D.ids.indexOf(id)] === ERA.echo));

  // switching back
  d.querySelector('#tab-list').click();
  d.querySelector('#fsecs .chip[data-k="order"][data-v="reading"]').click();
  await wait(20);
  t.ok('back in Story order Elsewhere is drawn again, with its four rows', !d.querySelector('#app .era[data-e="4"]').hidden && count(d, ERA.elsewhere) === 4);
  t.ok('…and a jump opens the story era (Elsewhere)', w.PullList.jumpToIssue(mirror) &&
       !!d.querySelector('#app .era[data-e="4"] .row[data-id="' + mirror + '"]'));
  t.eq('no page errors', app.errors, []);
  app.window.close();

  // ---------------------------------------------------------------- the Reading tab steps as it did
  const steps = async b => {
    const a = boot(b.out, { storage: settingsFor('publication') });
    await wait(20);
    a.document.querySelector('#tab-reading').click();
    const out = [a.document.querySelector('.rcount') ? a.document.querySelector('.rcount').textContent : ''];
    for (let k = 0; k < 25; k++) {
      out.push(a.document.querySelector('.rtitle').textContent + ' · ' + a.document.querySelector('.rpill').textContent);
      a.document.querySelector('[data-act="rd-next"]').click();
    }
    a.window.close();
    return out;
  };
  t.eq('the Reading tab steps exactly as without the option, its era pill the story era', await steps(on), await steps(off));
};
