/* Essential/Complete Event Standard at the data level, plus drift detection, and a row's own Complete only (T-X9). */
'use strict';
const fs = require('fs');
const path = require('path');
const { FIX, build, loadData, sha12, copyFixture, readJSON, writeJSON, keymapFixture, boot, wait } = require('../lib/helpers');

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

  /* ---- T-X8 (John, 17 Dec: "Approve, add to PR #25"). (1) A tracker's own row merged into an event follows the chapter's
     role and relevance: a tie-in not relevant here is Complete only, and keeps its id, its old keys and its marks. Until
     T-X8 an own row was always Essential. (2) "alt": true reads an event in the tracker's ALT order: every chapter the
     tracker lacks takes ALT here (never in the shared file) and may read after an ALT row. ---- */
  t.ok('T-X8: an own row whose chapter names this tracker stays Essential (Kestrel #7 in the fixture)',
       D.issueCompleteOnly[at(D, 'kestrel-1986-7')] === 0);
  const v8 = variant('tx8-own', (dir, f) => { const e = readJSON(f);
    e.chapters.forEach(c => {
      if (c.issueId === 'kestrel-1986-7') c.relevant = ['other-line'];                     // a tie-in, not relevant here
      if (c.issueId === 'fixture-hero-1980-30') { c.role = 'core'; c.relevant = []; } });  // core, relevant to no one
    writeJSON(f, e); });
  t.ok('T-X8 variant (Kestrel #7, an own row, a tie-in not relevant here) builds', v8.status === 0, v8.stderr);
  if (v8.status === 0) {
    const V = loadData(v8.out), VE = V.events[0], k = at(V, 'kestrel-1986-7');
    t.ok('T-X8: an own row whose chapter is a tie-in not relevant here is Complete only', V.issueCompleteOnly[k] === 1);
    t.eq('T-X8: …and keeps its own id, its progress key', V.ids[k], '198706004');
    t.ok('T-X8: an own row whose chapter is core stays Essential, relevant or not (Fixture Hero #30)',
         V.issueCompleteOnly[at(V, 'fixture-hero-1980-30')] === 0);
    t.eq('T-X8: the event counts it in Complete view only (complete, essential, adds)', [VE.complete, VE.essential, VE.adds], [6, 3, 3]);
    t.ok('T-X8: Essential totals leave it out, Complete totals keep it',
         V.counts.total === D.counts.total - 1 && V.counts.completeTotal === D.counts.completeTotal, JSON.stringify([V.counts, D.counts]));
    t.eq('T-X8: T9\'s "first" is the first chapter Essential view shows (Fixture Hero #30, not the hidden Kestrel #7)',
         V.issueIds[VE.first], 'fixture-hero-1980-30');
    t.eq('T-X8: the reading order is unchanged', V.issueIds, D.issueIds);
  }
  const k8 = build(keymapFixture('tx8-keymap', dir => { const f = path.join(dir, 'events', 'shattered-sky.json'), e = readJSON(f);
    e.chapters.forEach(c => { if (c.issueId === 'kestrel-1986-7') c.relevant = ['other-line']; }); writeJSON(f, e); }),
    { label: 'tx8-keymap-out' });
  t.ok('T-X8 variant (old keys, Kestrel #7 Complete only) builds', k8.status === 0, k8.stderr);
  if (k8.status === 0) {
    const K = loadData(k8.out), kk = K.ids.indexOf('198706004');
    t.ok('T-X8: a Complete-only own row keeps its old key, so old marks still reach it',
         K.issueCompleteOnly[kk] === 1 && (K.legacy.k['STM||Kestrel #7'] || [])[0] === kk, JSON.stringify(K.legacy.k['STM||Kestrel #7']));
  }

  // (2) an event read in the ALT order: an event of the fixture's ALT world, Mirror Hero (1990) #1-#2, with chapters it lacks
  const altEvent = (label, alt, extra) => {
    const dir = copyFixture('basic', label), dsf = path.join(dir, 'dataset.json'), ds = readJSON(dsf);
    ds.events.push(Object.assign({ id: 'mirror-crossing', era: 'elsewhere', arc: 'mirror' }, alt === false ? {} : { alt }));
    writeJSON(dsf, ds);
    const chs = [tie('mirror-prelude-1990-1', 'Mirror Prelude (1990) #1', '1990-01', 1),
                 Object.assign(tie('mirror-hero-1990-1', 'Mirror Hero (1990) #1', '1990-02', 2), { relevant: ['fixture'] }),
                 tie('mirror-tie-1990-1', 'Mirror Tie (1990) #1', '1990-03', 3),
                 Object.assign(tie('mirror-hero-1990-2', 'Mirror Hero (1990) #2', '1990-03', 4), { relevant: ['fixture'] }),
                 tie('mirror-tie-1990-2', 'Mirror Tie (1990) #2', '1990-04', 5)].concat(extra || []);
    writeJSON(path.join(dir, 'events', 'mirror-crossing.json'), { id: 'mirror-crossing', name: 'Mirror Crossing', chapters: chs });
    return Object.assign(build(dsf, { label: label + '-out' }), { dir });
  };
  const a1 = altEvent('tx8-alt', true);
  t.ok('T-X8 variant (an event read in the ALT order, "alt": true) builds', a1.status === 0, a1.stderr);
  if (a1.status === 0) {
    const A = loadData(a1.out), FB = A.flagBits, FI = A.issueLayout.indexOf('flags');
    const isAlt = id => !!(A.issues[at(A, id)][FI] & FB.ALT);
    t.ok('T-X8: every chapter the tracker lacks is ALT here', ['mirror-prelude-1990-1', 'mirror-tie-1990-1', 'mirror-tie-1990-2'].every(isAlt));
    t.eq('T-X8: a lacking chapter reads right after the ALT row before it, in its era (Mirror Tie #1 after Mirror Hero #1)',
         [next(A, 'mirror-hero-1990-1'), A.eras[A.issueEra[at(A, 'mirror-tie-1990-1')]].id], ['mirror-tie-1990-1', 'elsewhere']);
    t.eq('T-X8: …and the event\'s order holds through the chain (Mirror Tie #2 after Mirror Hero #2)', next(A, 'mirror-hero-1990-2'), 'mirror-tie-1990-2');
    t.eq('T-X8: the lacked first chapter goes in the stated era by its date (Mirror Prelude #1, Elsewhere)',
         A.eras[A.issueEra[at(A, 'mirror-prelude-1990-1')]].id, 'elsewhere');
    const file = readJSON(path.join(a1.dir, 'events', 'mirror-crossing.json'));
    t.ok('T-X8: the shared event file carries no ALT flag (ALT is this tracker\'s reading)', file.chapters.every(c => !c.flags));
    t.ok('T-X8: the fixture\'s own event is untouched', A.issueIds.filter(id => !/^mirror-(prelude|tie)-/.test(id)).join() === D.issueIds.join());
  }
  const a2 = altEvent('tx8-alt-off', false);
  t.ok('T-X8: without "alt", a lacking chapter after an ALT row still fails, named',
       a2.status !== 0 && /Mirror Tie \(1990\) #1 would read after Mirror Hero \(1990\) #1, an ALT row/.test(a2.stderr), a2.stderr);
  const a3 = altEvent('tx8-alt-main', true, [Object.assign(tie('fixture-hero-1980-30', 'Fixture Hero (1980) #30', '1987-06', 6), { relevant: ['fixture'] }),
                                             tie('mirror-epilogue-1990-1', 'Mirror Epilogue (1990) #1', '1990-05', 7)]);
  t.ok('T-X8: with "alt", a lacking chapter after a row that isn\'t ALT fails, named',
       a3.status !== 0 && /read in the ALT order \("alt": true\), but its chapter Mirror Epilogue \(1990\) #1 would read after Fixture Hero \(1980\) #30, a row that isn't ALT/.test(a3.stderr), a3.stderr);
  const a4 = altEvent('tx8-alt-bad', 'yes');
  t.ok('T-X8: "alt" must be true or false', a4.status !== 0 && /alt must be true or false/.test(a4.stderr), a4.stderr);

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

  /* ---- T-X9 (John, 18 Dec: "Approve, add to PR #25"). A tracker's own row that no event lists may say
     "complete": {"source": …}: it reads only in the Complete view, and keeps its id, its place in both orders, its old keys
     and every mark. An event's chapter still follows its role and relevance (T-X8), so "complete" is refused there. ---- */
  const cx = variant('tx9-row', dir => setRow(dir, 'orrin-1983-3', r => { r.complete = { source: 'test: a tie-in from another line' }; }));
  t.ok('T-X9 variant (Orrin #3, an own row no event lists, says "complete") builds', cx.status === 0, cx.stderr);
  if (cx.status === 0) {
    const C = loadData(cx.out), k = at(C, 'orrin-1983-3');
    t.ok('T-X9: the row reads only in the Complete view', C.issueCompleteOnly[k] === 1);
    t.eq('T-X9: …and nothing else changes view (the event\'s two tie-ins and this row)',
         C.issueIds.filter((_, i) => C.issueCompleteOnly[i]).sort(), ['bystander-1987-1', 'orrin-1983-3', 'other-guy-1985-22']);
    t.eq('T-X9: it keeps its id, and every row keeps its place in the reading order', [C.ids[k], C.issueIds], ['orrin-1983-3', D.issueIds]);
    t.eq('T-X9: …and in Publication order (every row\'s key and altKey unchanged)',
         C.issues.map(r => [r[KI], r[AI]]), D.issues.map(r => [r[KI], r[AI]]));
    t.ok('T-X9: it belongs to no event', C.issueEvent[k] === -1 || C.issueEvent[k] === null, String(C.issueEvent[k]));
    t.ok('T-X9: Essential totals leave it out, Complete totals keep it',
         C.counts.total === D.counts.total - 1 && C.counts.completeTotal === D.counts.completeTotal, JSON.stringify([C.counts, D.counts]));
    t.ok('T-X9: its era\'s Essential count leaves it out', C.eraCounts[C.issueEra[k]] === D.eraCounts[D.issueEra[k]] - 1);
    t.eq('T-X9: the event\'s figures are untouched', [C.events[0].complete, C.events[0].essential, C.events[0].adds], [E.complete, E.essential, E.adds]);
  }
  // a tracker without events: one Complete-only row is enough for the Essential/Complete switch (the data gives it work)
  const mdir = copyFixture('minimal', 'tx9-minimal'), mf = path.join(mdir, 'dataset.json'), mds = readJSON(mf);
  mds.rows[2].complete = { source: 'test' };
  writeJSON(mf, mds);
  const mx = build(mf, { label: 'tx9-minimal-out' });
  t.ok('T-X9 variant (the minimal fixture, no events, one Complete-only row) builds', mx.status === 0, mx.stderr);
  if (mx.status === 0) {
    const M = loadData(mx.out);
    t.eq('T-X9: …the row is Complete only, and the tracker still has no event', [M.issueCompleteOnly, M.events.length], [[0, 0, 1, 0, 0, 0], 0]);
    const app = boot(mx.out);
    await wait(20);
    t.ok('T-X9: …and the app offers the Essential/Complete switch (its capability follows the Complete-only rows)',
         app.errors.length === 0 && app.window.PullList.has.events === true, app.errors.join(' | '));
    app.window.close();
  }
  // a Complete-only row keeps its old key, so old marks still reach it
  const kx = build(keymapFixture('tx9-keymap', dir => setRow(dir, 'orrin-1983-1', r => { r.complete = { source: 'test' }; })),
                   { label: 'tx9-keymap-out' });
  t.ok('T-X9 variant (old keys, Orrin #1 Complete only) builds', kx.status === 0, kx.stderr);
  if (kx.status === 0) {
    const K = loadData(kx.out), kk = K.ids.indexOf('orrin-1983-1');
    t.ok('T-X9: a Complete-only row keeps its old key, so old marks still reach it',
         K.issueCompleteOnly[kk] === 1 && (K.legacy.k['RIS||Orrin #1'] || [])[0] === kk, JSON.stringify(K.legacy.k['RIS||Orrin #1']));
  }
  // the build's refusals
  const refuseX = (what, edit, rx) => {
    const r = variant('tx9-refuse', edit);
    t.ok('T-X9: the build refuses ' + what, r.status !== 0 && rx.test(r.stderr), r.stderr.slice(-400));
  };
  refuseX('"complete" on a gap note', dir => rowsOf(dir).forEach(f => {     // a gap note has an id and no issueId
    const d = readJSON(f); d.rows.forEach(r => { if (r.id === 'gap-1983-hiatus') r.complete = { source: 'test' }; }); writeJSON(f, d); }),
    /gap-1983-hiatus.*a gap note can't be Complete only/);
  refuseX('"complete" without a source', dir => setRow(dir, 'orrin-1983-3', r => { r.complete = {}; }),
          /orrin-1983-3.*complete must be \{"source": "<citation>"\}/);
  refuseX('"complete" with an empty source', dir => setRow(dir, 'orrin-1983-3', r => { r.complete = { source: '  ' }; }),
          /orrin-1983-3.*complete must be \{"source": "<citation>"\}/);
  refuseX('"complete" as anything but {"source"}', dir => setRow(dir, 'orrin-1983-3', r => { r.complete = true; }),
          /orrin-1983-3.*complete must be \{"source": "<citation>"\}/);
  refuseX('"complete" with anything else in it', dir => setRow(dir, 'orrin-1983-3', r => { r.complete = { source: 'test', view: 'complete' }; }),
          /orrin-1983-3.*complete must be \{"source": "<citation>"\}/);
  refuseX('"complete" on an own row an event lists (Kestrel #7: the event decides)',
          dir => setRow(dir, 'kestrel-1986-7', r => { r.complete = { source: 'test' }; }),
          /event shattered-sky: kestrel-1986-7 is the tracker's own row '198706004', which says "complete".*\(T-X9\)/);
  refuseX('"complete" on a chapter in an event file', (dir, f) => { const e = readJSON(f);
    e.chapters.find(c => c.issueId === 'bystander-1987-1').complete = { source: 'test' }; writeJSON(f, e); },
          /event shattered-sky: chapter bystander-1987-1 says "complete"/);
};
