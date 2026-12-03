/* Essential/Complete Event Standard at the data level, plus drift detection. */
'use strict';
const fs = require('fs');
const path = require('path');
const { FIX, build, loadData, sha12, copyFixture, readJSON, writeJSON } = require('../lib/helpers');

module.exports = async function (t) {
  const b = build(path.join(FIX, 'basic', 'dataset.json'), { label: 'events' });
  t.ok('basic builds', b.status === 0, b.stderr);
  if (b.status !== 0) return;
  const D = loadData(b.out);
  const E = D.events[0];
  t.ok('one event emitted', D.events.length === 1 && E.id === 'shattered-sky');
  t.ok('event era is the stated era (storm)', D.eras[E.era].id === 'storm');
  t.eq('Complete view counts every chapter', E.complete, 6);
  t.eq('Essential view counts core + this tracker\'s chapters', E.essential, 4);
  t.eq('"Complete view adds N issues" figure', E.adds, 2);
  const only = D.issueIds.filter((_, i) => D.issueCompleteOnly[i]);
  t.eq('non-relevant tie-ins are Complete-only', only.sort(), ['bystander-1987-1', 'other-guy-1985-22']);
  t.ok('Essential total = Complete total - adds', D.counts.total === D.counts.completeTotal - E.adds);
  t.ok('era counts use the Essential view', D.eraCounts.reduce((a, n) => a + n, 0) === D.counts.total);
  t.ok('every chapter row is tagged with its event',
       D.issueEvent.filter(e => e === 0).length === E.complete);

  // drift: the built hash identifies the exact event file; a changed copy is detectable
  const master = path.join(FIX, 'basic', 'events', 'shattered-sky.json');
  t.ok('event hash matches its source file', E.hash === sha12(master));
  const dir = copyFixture('basic', 'drift');
  const f = path.join(dir, 'events', 'shattered-sky.json');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('"Shattered Sky"', '"Shattered Sky (local edit)"'));
  const d2 = build(path.join(dir, 'dataset.json'), { label: 'drift-out' });
  t.ok('an edited copy still builds', d2.status === 0, d2.stderr);
  if (d2.status === 0) t.ok('an edited copy is detectable by hash (drift)', loadData(d2.out).events[0].hash !== sha12(master));

  /* ---- T8 (John, 30 Nov): a chapter the tracker lacks reads right after the event's chapter before it, and takes
     that chapter's era; the event's first chapter, when the tracker lacks it, stays at its date in the stated era.
     The fixture's event: Shattered Sky #1 and Other Guy #22 (the tracker lacks both, May 1987), Kestrel #7 and
     Fixture Hero #30 (tracker rows, June), Bystander #1 (lacked, June), Shattered Sky #2 (lacked, July). ---- */
  const KI = D.issueLayout.indexOf('key'), AI = D.issueLayout.indexOf('altKey');
  const at = (DD, id) => DD.issueIds.indexOf(id);
  const next = (DD, id) => DD.issueIds[at(DD, id) + 1];
  const month = (DD, id, k) => String(DD.issues[at(DD, id)][k]).slice(k === KI ? 4 : 0, k === KI ? 10 : 6);
  t.eq('T8: a tie-in reads right after the tracker\'s chapter before it (Bystander #1 after Fixture Hero #30)',
       next(D, 'fixture-hero-1980-30'), 'bystander-1987-1');
  t.eq('T8: a chain of chapters the tracker lacks keeps the event\'s order (Shattered Sky #2 after Bystander #1)',
       next(D, 'bystander-1987-1'), 'shattered-sky-1987-2');
  t.eq('T8: a chapter after a lacked first chapter reads right after it (Other Guy #22 after Shattered Sky #1)',
       next(D, 'shattered-sky-1987-1'), 'other-guy-1985-22');
  t.eq('T8: the event\'s first chapter stays at its date (Shattered Sky #1 in May 1987)', month(D, 'shattered-sky-1987-1', KI), '198705');
  t.eq('T8: the tracker\'s own chapters don\'t move (Kestrel #7 stays in June)', month(D, 'kestrel-1986-7', KI), '198706');
  t.ok('T8: Shattered Sky #2 (July) now reads before Kestrel #8 (July), in the June story block',
       at(D, 'shattered-sky-1987-2') < at(D, 'kestrel-1986-8') && month(D, 'shattered-sky-1987-2', KI) === '198706');
  t.eq('T8: release order is untouched (Shattered Sky #2 stays in July)', month(D, 'shattered-sky-1987-2', AI), '198707');
  t.ok('T8: the event\'s order draws no "Placed after" line (only the cited placement is in D.placed)',
       Array.isArray(D.placed) && D.placed.length === 1 && D.issueIds[D.placed[0].i] === 'fixture-hero-quiet-storm-1986');
  t.eq('T8: the build report lists each chapter read in the event\'s order',
       (b.report && b.report.eventOrder || []).map(x => x[0]).sort(),
       ['Bystander (1987) #1', 'Other Guy (1985) #22', 'Shattered Sky (1987) #2'].sort());

  function variant(label, edit) {
    const dir = copyFixture('basic', label);
    edit(dir, path.join(dir, 'events', 'shattered-sky.json'));
    return build(path.join(dir, 'dataset.json'), { label: label + '-out' });
  }
  function rowsOf(dir) {
    return fs.readdirSync(path.join(dir, 'data', 'eras')).map(f => path.join(dir, 'data', 'eras', f));
  }
  function setRow(dir, id, fn) {
    rowsOf(dir).forEach(f => { const d = readJSON(f); d.rows.forEach(r => { if (r.issueId === id) fn(r); }); writeJSON(f, d); });
  }
  const tie = (id, title, cover, order) => ({ issueId: id, title, date: { cover, source: 'test' }, order, role: 'tie-in',
                                              relevant: [], credits: { writers: ['Test Writer'], artists: ['Test Artist'] } });

  // the era comes from the chapter before it, not the event's stated era
  const v1 = variant('t8-era', (dir, f) => { const e = readJSON(f);
    e.chapters.push(Object.assign(tie('fixture-hero-1995-1', 'Fixture Hero (1995) #1', '1995-02', 7), { relevant: ['fixture'] }),
                    tie('late-tie-1995-1', 'Late Tie (1995) #1', '1995-03', 8));
    writeJSON(f, e); });
  t.ok('T8 variant (a chapter in another era) builds', v1.status === 0, v1.stderr);
  if (v1.status === 0) {
    const V = loadData(v1.out);
    t.eq('T8: a tie-in takes the era of the chapter before it (echo, not the stated storm)',
         V.eras[V.issueEra[at(V, 'late-tie-1995-1')]].id, 'echo');
    t.eq('T8: …and reads right after it', next(V, 'fixture-hero-1995-1'), 'late-tie-1995-1');
  }
  // the event's order is the chapters' "order", not their place in the file
  const v2 = variant('t8-file-order', (dir, f) => { const e = readJSON(f); e.chapters.reverse(); writeJSON(f, e); });
  t.ok('T8 variant (chapters listed backwards in the file) builds', v2.status === 0, v2.stderr);
  if (v2.status === 0) t.eq('T8: the reading order follows "order", not the file\'s listing', loadData(v2.out).issueIds, D.issueIds);
  // a cited placement (T6) and the event's order work together
  const v3 = variant('t8-with-t6', dir => setRow(dir, 'kestrel-1986-8', r => { r.place = { after: 'shattered-sky-1987-2', source: 'test' }; }));
  t.ok('T8 variant (a T6 placement after a tie-in) builds', v3.status === 0, v3.stderr);
  if (v3.status === 0) {
    const V = loadData(v3.out);
    t.eq('T8 + T6: a row placed after a tie-in reads right after it', next(V, 'shattered-sky-1987-2'), 'kestrel-1986-8');
    t.eq('T8 + T6: D.placed holds the two cited placements only', V.placed.map(p => V.issueIds[p.i]).sort(),
         ['fixture-hero-quiet-storm-1986', 'kestrel-1986-8']);
  }
  // a cycle through the event's order is caught, as T6's are
  const v4 = variant('t8-cycle', dir => setRow(dir, 'fixture-hero-1980-30', r => { r.place = { after: 'bystander-1987-1', source: 'test' }; }));
  t.ok('T8: a cycle through the event\'s order fails the build, named', v4.status !== 0 && /placement cycle/.test(v4.stderr), v4.stderr);
  // a tie-in never follows an ALT row (walled off from the main order)
  const v5 = variant('t8-alt', (dir, f) => { const e = readJSON(f);
    e.chapters.push(Object.assign(tie('mirror-hero-1990-1', 'Mirror Hero (1990) #1', '1990-02', 7)),
                    tie('alt-tie-1990-1', 'Alt Tie (1990) #1', '1990-03', 8));
    writeJSON(f, e); });
  t.ok('T8: a tie-in after an ALT chapter fails the build, named', v5.status !== 0 && /Alt Tie \(1990\) #1 would read after .*an ALT row/.test(v5.stderr), v5.stderr);

  /* ---- T9 (John, 3 Dec): events[].first is the reading-order index of the event's first chapter the tracker has, so the
     app can put the "Complete view adds N" note on that chapter's arc as well. ---- */
  t.eq('T9: events[].first is the first chapter the tracker has, in the reading order (Kestrel #7, not the lacked Shattered Sky #1)',
       D.issueIds[E.first], 'kestrel-1986-7');
  const v6 = variant('t9-order', dir => {
    setRow(dir, 'fixture-hero-1980-30', r => { r.place = { before: 'kestrel-1986-7', source: 'test' }; }); });
  t.ok('T9 variant (Fixture Hero #30 placed before Kestrel #7) builds', v6.status === 0, v6.stderr);
  if (v6.status === 0) {
    const V = loadData(v6.out);
    t.eq('T9: "first" follows the reading order, not the event file\'s order (Fixture Hero #30 now reads first)',
         V.issueIds[V.events[0].first], 'fixture-hero-1980-30');
  }
  const v7 = variant('t9-none', (dir, f) => { const e = readJSON(f);
    e.chapters = e.chapters.filter(c => !['kestrel-1986-7', 'fixture-hero-1980-30'].includes(c.issueId));
    e.chapters.forEach((c, k) => { c.order = k + 1; });
    writeJSON(f, e); });
  t.ok('T9 variant (the tracker holds none of the event\'s chapters) builds', v7.status === 0, v7.stderr);
  if (v7.status === 0) t.ok('T9: …and the event has no "first"', !('first' in loadData(v7.out).events[0]), JSON.stringify(loadData(v7.out).events[0]));
};
