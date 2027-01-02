/* The verify gate (V-22): Research-Repo's verify.py, pinned byte for byte in
   tools/ (commit and sha256 in tools/verify.lock), run by tools/verify_gate.py
   on the stitched v3 dataset (adapted by name), plus check_shown, v3's
   equivalent of verify.check_built: the order the app actually shows. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { ROOT, FIX, readJSON, writeJSON, copyFixture, tmpdir } = require('../lib/helpers');

const GATE = path.join(ROOT, 'tools', 'verify_gate.py');
const run = (args, cwd) => spawnSync('python3', [GATE].concat(args), { encoding: 'utf8', cwd: cwd || ROOT });
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const FIXTURES = ['dataset.json', 'test/fixtures/basic/dataset.json', 'test/fixtures/no-periods/dataset.json',
                  'test/fixtures/mixed/dataset.json', 'test/fixtures/minimal/dataset.json'];

module.exports = async function (t) {
  // ---------------------------------------------------------------- the pin
  const lock = readJSON(path.join(ROOT, 'tools', 'verify.lock'));
  t.ok('verify.lock records the source, path, commit and sha256', lock.source === 'ASIMKARD/Research-Repo' && lock.path === 'toolkit/verify.py' &&
       /^[0-9a-f]{40}$/.test(lock.commit) && /^[0-9a-f]{64}$/.test(lock.sha256));
  t.eq('tools/verify.py is the pinned copy, byte for byte (sha256 ' + lock.sha256.slice(0, 12) + ')', sha(path.join(ROOT, 'tools', 'verify.py')), lock.sha256);
  const research = process.env.RESEARCH_REPO || path.join(ROOT, '..', 'Research-Repo');
  const theirs = path.join(research, lock.path);
  if (fs.existsSync(theirs)) {
    const last = spawnSync('git', ['-C', research, 'log', '-1', '--format=%H', '--', lock.path], { encoding: 'utf8' }).stdout.trim();
    t.ok('the local Research-Repo copy has not drifted: same bytes, and its last change to verify.py is the pinned commit (' + lock.commit.slice(0, 7) + ')',
         sha(theirs) === lock.sha256 && last === lock.commit, 'theirs ' + sha(theirs).slice(0, 12) + ' at ' + last.slice(0, 7));
  } else {
    t.ok('no local Research-Repo copy here (CI): the pin stands as recorded at ' + lock.commit.slice(0, 7), true);
  }
  {
    const dir = tmpdir('gate-pin');
    fs.mkdirSync(path.join(dir, 'tools'));
    for (const f of ['build.py', 'verify_gate.py', 'verify.lock']) fs.copyFileSync(path.join(ROOT, 'tools', f), path.join(dir, 'tools', f));
    fs.writeFileSync(path.join(dir, 'tools', 'verify.py'), fs.readFileSync(path.join(ROOT, 'tools', 'verify.py'), 'utf8') + '\n# a local edit\n');
    const r = spawnSync('python3', [path.join(dir, 'tools', 'verify_gate.py'), path.join(FIX, 'minimal', 'dataset.json')], { encoding: 'utf8', cwd: dir });
    t.ok('an edited verify.py fails the gate ("not the pinned copy")', r.status === 1 && /^FAIL pin: tools\/verify\.py is not the pinned copy/m.test(r.stdout), r.stdout.slice(-300));
  }

  // ---------------------------------------------------------------- every real dataset passes
  for (const f of FIXTURES) {
    const r = run([f]);
    t.ok(f + ': the gate passes (build, verify.py, the order shown)', r.status === 0 && /gate passed$/m.test(r.stdout) && !/^FAIL/m.test(r.stdout), r.stdout.split('\n').filter(l => /^FAIL/.test(l)).slice(0, 3).join(' | ') || r.stderr.slice(-300));
  }

  // ---------------------------------------------------------------- the adapter, read by name
  const out = path.join(tmpdir('gate-adapted'), 'basic.json');
  run([path.join(FIX, 'basic', 'dataset.json'), '--adapted', out]);
  const A = readJSON(out);
  const eraFiles = fs.readdirSync(path.join(FIX, 'basic', 'data', 'eras')).map(n => readJSON(path.join(FIX, 'basic', 'data', 'eras', n)));
  const src = eraFiles.flatMap(f => f.rows.map(r => Object.assign({ era: f.era }, r)));
  t.eq('basic: one adapted row per stitched row (61: 5 era files + 4 placed event chapters)', A.rows.length, 61);
  t.ok('every adapted row carries verify.py\'s fields', A.rows.every(r => ['series', 'vol', 'num', 'title', 'arc', 'flags', 'date_source', 'mandatory', 'core', 'seq'].every(k => k in r)));
  const one = src.find(r => r.num === '3' && !(r.flags || []).length && r.date && r.date.onsale) || src.find(r => r.num === '3');
  const got = A.rows.find(r => r.id === (one.id || one.issueId));
  t.eq('a row\'s fields come across by name (series, vol, num, title, cover, source, arc)', got && [got.series, got.vol, got.num, got.title, got.cover, got.date_source, got.arc],
       [one.series, one.vol, one.num, one.title, one.date.cover, one.date.source, one.arc]);
  {
    // on-sale dates (the basic fixture has none): a copy where every third dated row gets one
    const copy = copyFixture('basic', 'gate-onsale'), rows = [];
    for (const f of fs.readdirSync(path.join(copy, 'data', 'eras'))) {
      const ep = path.join(copy, 'data', 'eras', f), e = readJSON(ep);
      e.rows.forEach((r, i) => { if (i % 3 === 0 && !(r.flags || []).length) r.date.onsale = r.date.cover.slice(0, 7) + '-1' + (i % 9); rows.push(r); });
      writeJSON(ep, e);
    }
    const o = path.join(tmpdir('gate-onsale-out'), 'a.json');
    run([path.join(copy, 'dataset.json'), '--adapted', o]);
    const byId = Object.fromEntries(readJSON(o).rows.map(r => [r.id, r]));
    const dated = rows.filter(r => !(r.flags || []).some(f => f === 'GAPNOTE' || f === 'RENUM'));
    const wrong = dated.filter(r => { const a = byId[r.id || r.issueId]; return !a || a.cover !== r.date.cover || (a.onsale || null) !== (r.date.onsale || null); });
    t.ok('every dated row keeps its own cover and on-sale dates (' + dated.length + ' rows, ' + dated.filter(r => r.date.onsale).length + ' with an on-sale date)',
         wrong.length === 0 && dated.filter(r => r.date.onsale).length >= 10, wrong.slice(0, 3).map(r => r.issueId).join(', '));
  }
  const inert = A.rows.filter(r => r.flags.includes('GAP'));
  t.ok('inert marker rows (gap note, renumbering) carry verify.py\'s GAP marker and no date of their own (' + inert.length + ')',
       inert.length === 2 && inert.every(r => !r.cover && r.num === '' && (r.flags.includes('GAPNOTE') || r.flags.includes('RENUM'))));
  t.ok('arcs carry their era and strands (an arc without strands blanks the app); eras are listed', A.arcs.every(a => a.era && a.strands.length) &&
       A.eras.length === 5 && A.order_basis === 'cover');
  {
    const copy = copyFixture('basic', 'gate-shuffled'), p = path.join(copy, 'dataset.json'), ds = readJSON(p);
    ds.franchise = Object.fromEntries(Object.entries(ds.franchise).reverse());
    for (const f of fs.readdirSync(path.join(copy, 'data', 'eras'))) {
      const ep = path.join(copy, 'data', 'eras', f), e = readJSON(ep);
      e.rows = e.rows.map(r => Object.fromEntries(Object.entries(r).reverse()));
      writeJSON(ep, e);
    }
    writeJSON(p, ds);
    const out2 = path.join(tmpdir('gate-adapted2'), 'b.json');
    run([p, '--adapted', out2]);
    t.ok('field order never changes what verify.py sees (the adapter reads by name)', fs.readFileSync(out2, 'utf8') === fs.readFileSync(out, 'utf8'));
  }

  // ---------------------------------------------------------------- what the gate stops
  for (const name of fs.readdirSync(path.join(FIX, 'gate')).sort()) {
    const expect = fs.readFileSync(path.join(FIX, 'gate', name, 'expect.txt'), 'utf8').trim();
    const r = run([path.join(FIX, 'gate', name, 'dataset.json')]);
    t.ok('gate/' + name + ' is stopped: "' + expect + '"', r.status === 1 && r.stdout.includes('FAIL ' + expect) && /DO NOT SHIP$/m.test(r.stdout),
         r.stdout.split('\n').filter(l => /^FAIL/.test(l)).join(' | '));
  }
  const blocked = run([path.join(FIX, 'gate', 'blocked-series', 'dataset.json')]);
  t.ok('…the blocked series passes the build and verify.check (which sorts by date first): only the order shown catches it',
       !/^FAIL (build|verify):/m.test(blocked.stdout) && /^FAIL shown:/m.test(blocked.stdout));
  // ---------------------------------------------------------------- T-X6 (John, 16 Dec): special numbers and flashbacks
  const LEDGER = 'fixture ledger (invented)';
  // A one-era dataset built here: Alpha #1-20 monthly from January 1990, and whatever each case adds.
  const caseSet = (name, extra, edit) => {
    const ds = readJSON(path.join(FIX, 'gate', 'blocked-series', 'dataset.json'));
    ds.eras = [ds.eras[0]];
    ds.arcs = [Object.assign({}, ds.arcs[0], { era: ds.eras[0].id })];
    const ym = k => (1990 + Math.floor(k / 12)) + '-' + String(k % 12 + 1).padStart(2, '0');
    const row = (series, num, k, seq) => ({ issueId: series.toLowerCase() + '-1990-' + num, series, vol: '1990', num: String(num),
      title: series + ' (1990) #' + num, era: ds.eras[0].id, arc: 'a', date: { cover: ym(k), source: LEDGER }, seq });
    ds.rows = [];
    for (let n = 1; n <= 20; n++) ds.rows.push(row('Alpha', n, n - 1, 10));
    for (const e of extra(row)) ds.rows.push(e);
    if (edit) edit(ds.rows);
    const dir = tmpdir('gate-tx6-' + name);
    writeJSON(path.join(dir, 'dataset.json'), ds);
    return run([path.join(dir, 'dataset.json')]);
  };
  const fails = r => r.stdout.split('\n').filter(l => /^FAIL/.test(l));
  // 1. A special number: Alpha #900, a one-shot cover-dated December 1990 and read after #12, before #13.
  const special = flag => caseSet('special-' + flag, row => [Object.assign(row('Alpha', 900, 11, 20), flag ? { flags: ['SPECIAL_NUMBERING'] } : {})]);
  const sp = special(true);
  t.ok('T-X6: a #900 flagged SPECIAL_NUMBERING between #12 and #13 passes the gate (verify.py gets it without its number, so it never sets the bar)',
       sp.status === 0 && /gate passed$/m.test(sp.stdout), fails(sp).join(' | '));
  const sp0 = special(false);
  t.ok('…the same #900 without the flag is stopped: "#13 after #900"', sp0.status === 1 && fails(sp0).some(l => /Alpha \(1990\) #13 after #900/.test(l)), fails(sp0).join(' | '));
  // 2. A flashback series read at its story time: Gamma #1-8, published March to October 1990 beside Alpha, read before Alpha #1.
  const flashback = (flag, edit) => caseSet('fb-' + flag + (edit ? '-edit' : ''), row => {
    const g = [];
    for (let n = 1; n <= 8; n++) {
      const r = row('Gamma', n, n + 1, 20);
      r.place = n === 1 ? { before: 'alpha-1990-1', source: LEDGER } : { after: 'gamma-1990-' + (n - 1), source: LEDGER };
      if (flag) r.flags = ['FB'];
      g.push(r);
    }
    return g;
  }, edit);
  const fb = flashback(true);
  t.ok('T-X6: a flashback series (FB) read at its story time, beside a series published with it, passes (left out of the interleave check, as ALT is)',
       fb.status === 0 && /gate passed$/m.test(fb.stdout), fails(fb).join(' | '));
  const fb0 = flashback(false);
  t.ok('…the same rows without FB are stopped: "shown as blocks: Alpha (1990) vs Gamma (1990)"', fb0.status === 1 &&
       fails(fb0).some(l => /^FAIL shown: shown as blocks: Alpha \(1990\) vs Gamma \(1990\)/.test(l)), fails(fb0).join(' | '));
  const fbx = flashback(true, rows => {                 // read Gamma #3 before #2: a flashback's number is still checked
    const g2 = rows.find(r => r.issueId === 'gamma-1990-2'), g3 = rows.find(r => r.issueId === 'gamma-1990-3');
    g3.place = { after: 'gamma-1990-1', source: LEDGER };
    g2.place = { after: 'gamma-1990-3', source: LEDGER };
    rows.find(r => r.issueId === 'gamma-1990-4').place = { after: 'gamma-1990-2', source: LEDGER };
  });
  t.ok('…and a flashback series read out of order is still stopped (its numbers are checked): "Gamma (1990) #2 … after … #3"', fbx.status === 1 &&
       fails(fbx).some(l => /Gamma \(1990\) #2 .*after .*#?3/.test(l)), fails(fbx).join(' | '));
  // ---------------------------------------------------------------- T-X15 (John, 29 Dec): an anthology read at story times
  // Gamma as an anthology: each issue set at its own time, read #1, #3, #2, #4… in Story order (the same places as above).
  const outOfOrder = rows => {
    const g2 = rows.find(r => r.issueId === 'gamma-1990-2'), g3 = rows.find(r => r.issueId === 'gamma-1990-3');
    g3.place = { after: 'gamma-1990-1', source: LEDGER };
    g2.place = { after: 'gamma-1990-3', source: LEDGER };
    rows.find(r => r.issueId === 'gamma-1990-4').place = { after: 'gamma-1990-2', source: LEDGER };
  };
  const anthology = (misdate) => flashback(true, rows => {
    outOfOrder(rows);
    rows.filter(r => r.series === 'Gamma').forEach(r => { r.flags = ['FB', 'ANTHOLOGY']; });
    if (misdate) rows.find(r => r.issueId === 'gamma-1990-2').date.cover = '1990-12';   // after #8 (October)
  });
  const an = anthology(false);
  t.ok('T-X15: an ANTHOLOGY series read out of number order in Story order passes (its numbers are checked in Publication order instead)',
       an.status === 0 && /gate passed$/m.test(an.stdout), fails(an).join(' | '));
  const anx = anthology(true);
  t.ok('…and a wrongly dated ANTHOLOGY issue is still stopped, in Publication order, by the build (and verify.py\'s date order): "Gamma (1990) #2 after … #8"',
       anx.status === 1 && fails(anx).some(l => /^FAIL build: numbering goes backwards in Publication order: Gamma \(1990\) #2 after Gamma \(1990\) #8 \(ANTHOLOGY, T-X15\)$/.test(l)) &&
       fails(anx).some(l => /^FAIL verify: numbering goes backwards: Gamma \(1990\) #2 after #8$/.test(l)),
       fails(anx).join(' | '));

  // ---------------------------------------------------------------- T-X16 (John, 31 Dec): a flashback inside its own run
  // Gamma #1-8 published with Alpha, read in number order; Gamma #6, a flashback (FB), read at its story time between #2
  // and #3 (New Mutants #81 between #44 and #45).
  const inRun = misdate => caseSet('tx16-' + misdate, row => {
    const g = [];
    for (let n = 1; n <= 8; n++) g.push(row('Gamma', n, n + 1, 20));
    const g6 = g[5];
    g6.flags = ['FB'];
    g6.place = { after: 'gamma-1990-2', source: LEDGER };
    if (misdate) g6.date.cover = '1990-01';                 // before #1 (March): a wrong date
    return g;
  });
  const ln = inRun(false);
  t.ok('T-X16: a flashback (FB) read at its story time inside its own run (Gamma #6 between #2 and #3) passes: it is checked against its series\' other flashbacks only',
       ln.status === 0 && /gate passed$/m.test(ln.stdout), fails(ln).join(' | '));
  const lnx = inRun(true);
  t.ok('…and a wrongly dated flashback in its run is still stopped, in Publication order, by the build: "Gamma (1990) #1 after Gamma (1990) #6"',
       lnx.status === 1 && fails(lnx).some(l => /^FAIL build: numbering goes backwards in Publication order: Gamma \(1990\) #1 after Gamma \(1990\) #6 \(a flashback in its run, T-X16\)$/.test(l)),
       fails(lnx).join(' | '));

  // ---------------------------------------------------------------- T-X10 (John, 18 Dec): one or two issues can't interleave
  // Delta: #1 on, monthly from January 1988 (before Alpha), and its last `late` issues cover-dated August 1991, the month
  // of Alpha #20, read after it (seq 20). Inside the window the two share (1990-1991), Delta has only those late issues.
  const early = (row, n, vol) => Object.assign(row('Delta', n, 0, 10), { date: { cover: '1988-' + String(n).padStart(2, '0'), source: LEDGER } },
    vol ? { vol, issueId: 'delta-' + vol + '-' + n, title: 'Delta (' + vol + ') #' + n } : {});
  const lone = late => caseSet('lone-' + late, row => {
    const d = [];
    for (let n = 1; n <= 6 - late; n++) d.push(early(row, n));
    for (let n = 7 - late; n <= 6; n++) d.push(row('Delta', n, 19, 20));
    return d;
  });
  const warns = r => r.stdout.split('\n').filter(l => /^WARN/.test(l));
  const TX10 = /^WARN verify: blocked, not interleaved: Alpha vs Delta \(1990-1991\), not a failure \(T-X10: Delta \(1990\) has (\d) issues? in the window, too few to interleave\)$/;
  for (const late of [1, 2]) {
    const r = lone(late);
    const w = warns(r).map(l => TX10.exec(l)).filter(Boolean);
    t.ok('T-X10: Delta with ' + late + ' issue' + (late > 1 ? 's' : '') + ' in the window, read after Alpha\'s last, passes the gate; verify.py\'s "blocked" is listed as a warning naming the side and its count',
         r.status === 0 && /gate passed$/m.test(r.stdout) && w.length === 1 && w[0][1] === String(late), fails(r).concat(warns(r).filter(l => /T-X10|blocked/.test(l))).join(' | '));
  }
  const three = lone(3);
  t.ok('…with 3 issues in the window it is a real block: verify.py\'s finding still fails the gate, with no T-X10 warning',
       three.status === 1 && fails(three).some(l => l === 'FAIL verify: blocked, not interleaved: Alpha vs Delta (1990-1991)') &&
       !warns(three).some(l => /T-X10/.test(l)), fails(three).concat(warns(three)).join(' | '));
  {
    // the same pair before Alpha's last issue (seq 5): verify.py doesn't call it blocked, so there is nothing to list
    const r = caseSet('lone-before', row => {
      const d = [];
      for (let n = 1; n <= 5; n++) d.push(early(row, n));
      d.push(row('Delta', 6, 19, 5));
      return d;
    });
    t.ok('…and a lone issue read before the other series\' last issue gives no finding and no warning (verify.py never calls it blocked)',
         r.status === 0 && !warns(r).some(l => /blocked|T-X10/.test(l)), fails(r).concat(warns(r)).join(' | '));
  }
  {
    // two pairs with the same text: Delta (1990) with 1 late issue and Delta (1992) with 3 give one finding each; only the
    // lone one is listed as a warning, the real block still fails
    const r = caseSet('lone-twice', row => {
      const d = [];
      for (let n = 1; n <= 5; n++) d.push(early(row, n));
      d.push(row('Delta', 6, 19, 20));
      for (let n = 1; n <= 3; n++) d.push(early(row, n, '1992'));
      for (let n = 4; n <= 6; n++) d.push(Object.assign(row('Delta', n, 19, 20), { vol: '1992', issueId: 'delta-1992-' + n, title: 'Delta (1992) #' + n }));
      return d;
    });
    t.ok('…two pairs that give verify.py the same text are told apart: the lone one is a warning, the real block still fails',
         r.status === 1 && fails(r).filter(l => l === 'FAIL verify: blocked, not interleaved: Alpha vs Delta (1990-1991)').length === 1 &&
         warns(r).filter(l => TX10.test(l)).length === 1, fails(r).concat(warns(r).filter(l => /T-X10|blocked/.test(l))).join(' | '));
  }

  // ---------------------------------------------------------------- T-X17 (from X-Men Code #1, 2 Jan 2027): one after the other
  // Iota: #1-4 monthly from July 1992, then #5-7 in July 1993, January and July 1994 (X-Men's What The--?! (1988)). Kappa:
  // #1-3 in November 1990, March and September 1991, then #4-6 in November and December 1992 and February 1993 (X-Men's
  // Power Pack (1984) #35 and #42-44, event chapters). In the window they share (July 1992 to February 1993) Iota has 4
  // issues and Kappa 3, every one of Kappa's dated after every one of Iota's: verify.py calls them blocked.
  const oneAfter = (name, kappa4) => caseSet('one-after-' + name, row => {
    const d = [];
    [30, 31, 32, 33, 42, 48, 54].forEach((k, i) => d.push(row('Iota', i + 1, k, 10)));
    [10, 14, 20, kappa4, 35, 37].forEach((k, i) => d.push(row('Kappa', i + 1, k, 20)));
    return d;
  });
  const TX17 = /^WARN verify: blocked, not interleaved: Iota vs Kappa \(1992-1993\), not a failure \(T-X17: published one after the other, no cover month shared: in the window Iota \(1990\) runs 1992-07 to 1992-10, then Kappa \(1990\) 1992-11 to 1993-02\)$/;
  {
    const r = oneAfter('no-month-shared', 34);
    t.ok('T-X17: two series whose issues in the window share no cover month (4 and 3 of them, one side all before the other) pass the gate; verify.py\'s "blocked" is listed as a warning naming both runs',
         r.status === 0 && /gate passed$/m.test(r.stdout) && warns(r).filter(l => TX17.test(l)).length === 1 &&
         !warns(r).some(l => /T-X10/.test(l)), fails(r).concat(warns(r).filter(l => /T-X1[07]|blocked/.test(l))).join(' | '));
  }
  {
    const r = oneAfter('month-shared', 33);           // Kappa #4 in October 1992, Iota #4's month, read after it
    t.ok('…when the two share a month (Kappa #4 in October 1992 with Iota #4, read after it) it is a real block: verify.py\'s finding still fails the gate, with no T-X17 warning',
         r.status === 1 && fails(r).some(l => l === 'FAIL verify: blocked, not interleaved: Iota vs Kappa (1992-1993)') &&
         !warns(r).some(l => /T-X17/.test(l)), fails(r).concat(warns(r).filter(l => /T-X1[07]|blocked/.test(l))).join(' | '));
  }

  // ---------------------------------------------------------------- T-X11 (John, from X-Men Code #1): published apart
  // Zeta: #1 in January 1979, then #2-13 monthly from June 1980, then #14 in January 1984 (a hero's years in a book, as
  // X-Men's Avengers (1963)). Eta: #1-2 in January and February 1980, then #3-10 monthly from January 1982 (X-Men's
  // Defenders (1972)). Inside the window they share (1980-1982) they read Eta, Zeta, Eta: 2 switches over 12+10 issues,
  // which check_shown calls blocks, though every row reads at its cover month. `dated` puts Eta #3-10 back at 1980
  // from June 1980 to May 1981 instead, read after Zeta #13 by a cited place: the same 2 switches shown, but their dates
  // interleave.
  const ym2 = (y, m) => y + '-' + String(m).padStart(2, '0');
  const apart = dated => caseSet('apart-' + (dated ? 'dated' : 'published'), row => {
    const at = (r, y, m) => Object.assign(r, { date: { cover: ym2(y, m), source: LEDGER } });
    const d = [at(row('Zeta', 1, 0, 10), 1979, 1)];
    for (let n = 2; n <= 13; n++) d.push(at(row('Zeta', n, 0, 10), 1980 + Math.floor((n + 3) / 12), (n + 3) % 12 + 1));
    d.push(at(row('Zeta', 14, 0, 10), 1984, 1));
    d.push(at(row('Eta', 1, 0, 10), 1980, 1), at(row('Eta', 2, 0, 10), 1980, 2));
    for (let n = 3; n <= 10; n++) {
      const k = 5 + Math.floor((n - 3) * 11 / 7);       // dated: June 1980 to May 1981, beside Zeta #2-13
      const r = dated ? at(row('Eta', n, 0, 10), 1980 + Math.floor(k / 12), k % 12 + 1) : at(row('Eta', n, 0, 10), 1982, n - 2);
      if (dated) r.place = { after: n === 3 ? 'zeta-1990-13' : 'eta-1990-' + (n - 1), source: LEDGER };
      d.push(r);
    }
    return d;
  });
  const TX11 = /^WARN shown: shown as blocks: Eta \(1990\) vs Zeta \(1990\), 1980-1982: 2 switches over 10\+12 issues, not a failure \(T-X11: in cover-month order they switch 2 times too: published apart, not read apart\)$/;
  {
    const r = apart(false);
    t.ok('T-X11: two series published apart (Zeta\'s years, then Eta\'s), each row at its cover month, pass the gate; the blocks are listed as a warning naming both switch counts',
         r.status === 0 && /gate passed$/m.test(r.stdout) && warns(r).filter(l => TX11.test(l)).length === 1 && !/^FAIL/m.test(r.stdout),
         fails(r).concat(warns(r).filter(l => /shown|blocked/.test(l))).join(' | '));
    t.ok('…verify.py doesn\'t call them blocked either (Eta #1-2 read before Zeta inside the window), so only the order shown had a finding',
         !warns(r).concat(fails(r)).some(l => /blocked, not interleaved: Eta vs Zeta/.test(l)), warns(r).concat(fails(r)).join(' | '));
  }
  {
    const r = apart(true);
    t.ok('…the same blocks shown when their dates interleave (Eta #3-10 dated beside Zeta #2-13, read after #13 by a cited place) still fail: "shown as blocks: Eta (1990) vs Zeta (1990)", with no T-X11 warning',
         r.status === 1 && fails(r).some(l => /^FAIL shown: shown as blocks: Eta \(1990\) vs Zeta \(1990\), 1980-1981: 2 switches over 10\+12 issues$/.test(l)) &&
         !warns(r).some(l => /T-X11/.test(l)), fails(r).concat(warns(r).filter(l => /shown|T-X11/.test(l))).join(' | '));
  }
  t.ok('…and the flashback case above, shown as blocks against its dates, still fails with no T-X11 warning',
       fb0.status === 1 && !warns(fb0).some(l => /T-X11/.test(l)), warns(fb0).filter(l => /T-X11/.test(l)).join(' | '));

  const both = run([path.join(FIX, 'gate', 'duplicate-title', 'dataset.json'), path.join(FIX, 'minimal', 'dataset.json')]);
  t.ok('verify.py keeps its findings in module lists; the gate clears them, so one dataset\'s failures never carry into the next',
       both.status === 1 && /minimal\/dataset\.json: \d+ rows, 0 failures/.test(both.stdout), both.stdout.slice(-200));
};
