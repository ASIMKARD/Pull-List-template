/* Story, character and creator filters; presets (session 3, step 7).
   - Essential / Complete (V-10, FP-4): a PLAN setting. Totals follow it; in
     Essential view the event's own heading says "Complete view adds N".
   - Appearances (V-11, FP-5): BROWSE. Meaningful (major + minor) by default;
     "Counts as an appearance" (T2) narrows to Lead or adds cameos.
   - Creators (CR-7/8/10): a picker with counts and a writers / artists
     switch; tapping a credited name filters to that creator's work exactly.
   - Presets (F-22, S-24, FP-9): saved by name, applied, deleted with Undo.
   - Importance (V-12) on arc heads. */
'use strict';
const path = require('path');
const { FIX, build, copyFixture, readJSON, writeJSON, loadData, boot, wait, typeInto, basic, stress, openSettings } = require('../lib/helpers');

const NOW = Date.UTC(2026, 0, 1);

module.exports = async function (t) {
  const b = basic(), D = loadData(b.out), ns = D.franchise.key + ':v3:', FL = D.flagBits;
  const inert = i => !!(D.issues[i][6] & (FL.GAPNOTE | FL.RENUM));
  const all = D.ids.map((id, i) => i);
  const essential = i => !inert(i) && !D.issueCompleteOnly[i];
  const base = { [ns + 'settings']: JSON.stringify({ v: 3, migrated: { format: 'v2' } }) };
  let app = boot(b.out, { now: NOW, storage: base });
  let d = app.document;
  const $ = q => d.querySelector(q), $$ = q => [...d.querySelectorAll(q)];
  await wait(20);
  const stored = () => { app.window.dispatchEvent(new app.window.Event('pagehide')); return JSON.parse(app.window.localStorage.getItem(ns + 'settings')); };
  const showing = () => +($('#fshow').textContent.match(/Showing ([\d,]+)/)[1].replace(/,/g, ''));
  const goal = () => $('#pprog .pcount').textContent.match(/\/ (\d+)/)[1];
  const marked = () => !!$('#pprog .pfiltered');
  $('[data-act="panel"]').click();
  ['story', 'chars', 'creators'].forEach(k => $(`#fsecs .sec-head[data-k="${k}"]`).click());

  // ------------------------------------------------ Essential / Complete
  const evArc = D.events[0].arc;
  t.ok('the build names each event\'s own arc', D.arcs[evArc].id === 'shattered-sky');
  t.ok('Story offers Essential / Complete, Essential pressed (FP-4)', $('#fsec-story .chip[data-k="events"][data-v="essential"]').getAttribute('aria-pressed') === 'true' &&
       !!$('#fsec-story .chip[data-k="events"][data-v="complete"]'));
  t.ok('Essential view: the header counts the essential issues', +goal() === D.counts.total);
  W_jump('shattered-sky-1987-1');
  const evHead = () => $(`.arc[data-a="${evArc}"]`);                  // the event's card: its note opens the card's body
  const note = h => { const n = h && h.querySelector('.evnote'); return n ? n.textContent : null; };
  t.eq('the event\'s own card says "Complete view adds 2 issues" (V-10)', note(evHead()), 'Complete view adds 2 issues');
  /* T9 (John, 3 Dec): the heading of the arc holding the event's first chapter the tracker has carries the note too,
     named, so it is there even when the event's own arc shows nothing in Essential view. */
  const firstArc = D.issues[D.events[0].first][2];
  t.eq('T9: the build marks the event\'s first chapter the tracker has (Kestrel #7, in Kestrel Run)',
       [D.issueIds[D.events[0].first], D.arcs[firstArc].id], ['kestrel-1986-7', 'kestrel-run']);
  $('[data-act="expand-all"]').click();                                // every card open, so every card's body is drawn
  const firstHead = () => $(`.arc[data-a="${firstArc}"]`);              // the arc's first card: its heading
  t.eq('T9: Kestrel Run\'s heading names the event: "Shattered Sky: Complete view adds 2 issues"', note(firstHead()), 'Shattered Sky: Complete view adds 2 issues');
  t.eq('T9: …and only those two cards carry a note (no other arc, and neither arc\'s later cards)',
       $$('.arc').filter(h => h.querySelector('.evnote')).map(h => D.arcs[+h.dataset.a].id).sort(), ['kestrel-run', 'shattered-sky']);
  t.ok('complete-only chapters are not listed in Essential view', !$('.row[data-id="other-guy-1985-22"]'));
  firstHead().querySelector('.evnote button').click();
  t.ok('tapping it (T9\'s note) switches to Complete view: totals recompute', +goal() === D.counts.completeTotal);
  W_jump(D.ids[D.issueIds.indexOf('kestrel-1986-6')]);
  t.eq('T9: in Complete view Kestrel Run\'s heading says "Shattered Sky: Complete view: 2 issues more than Essential"',
       note(firstHead()), 'Shattered Sky: Complete view: 2 issues more than Essential');
  W_jump('other-guy-1985-22');
  t.ok('…and the complete-only chapters are listed', !!$('.row[data-id="other-guy-1985-22"]'));
  t.ok('…the heading now says what Complete adds', /Complete view: 2 issues more than Essential/.test(evHead().textContent));
  t.ok('Complete is a plan setting: never marked "filtered"', !marked());
  t.ok('…shown as an active chip and in the Story summary (nothing applied is hidden)',
       $$('#fchips .chip').some(c => /Complete events/.test(c.textContent)) && /complete events/.test($('#fsecs .sec-head[data-k="story"] .sec-sum').textContent));
  t.ok('…stored in the one settings store', stored().events === 'complete');
  openSettings(app);
  t.ok('Settings shows the same choice', $('#settings [data-act="events-view"][aria-pressed="true"]').dataset.v === 'complete');
  $('#settings [data-act="events-view"][data-v="essential"]').click();
  $('#tab-list').click();
  t.ok('switching back in Settings restores the essential totals', +goal() === D.counts.total && !$$('#fchips .chip').some(c => /Complete/.test(c.textContent)));
  $('#fsec-story .chip[data-k="events"][data-v="complete"]').click();
  $('[data-act="clear"]').click();
  t.ok('Clear all returns to Essential', +goal() === D.counts.total && stored().events === 'essential');
  ['story', 'chars', 'creators'].forEach(k => { if ($(`#fsecs .sec-head[data-k="${k}"]`).getAttribute('aria-expanded') !== 'true') $(`#fsecs .sec-head[data-k="${k}"]`).click(); });

  // ------------------------------------------------ appearances
  t.eq('Characters: strands, then a chip per character (T-70 with presence)', $$('#fsec-chars .chip[data-k="chars"]').map(c => c.textContent), D.characters);
  const kest = D.characters.indexOf('Kestrel');
  const withK = top => all.filter(i => essential(i) && D.issuePresence[i].some(p => p[0] === kest && p[1] <= top)).length;   // 0 major, 1 minor, 2 cameo
  $(`#fsec-chars .chip[data-k="chars"][data-v="${kest}"]`).click();
  t.ok('a character shows their meaningful appearances (major + minor) by default (V-11)', showing() === withK(1) && withK(1) === 13, showing());
  t.ok('appearances are a browse filter: marked "filtered"', marked());
  t.eq('Counts as an appearance: Lead, Appearances (pressed), Including cameos (T2)',
       $$('#fsec-chars .chip[data-k="appear"]').map(c => c.textContent + (c.getAttribute('aria-pressed') === 'true' ? ' *' : '')), ['Lead', 'Appearances *', 'Including cameos']);
  $('#fsec-chars .chip[data-k="appear"][data-v="lead"]').click();
  t.ok('Lead counts major appearances only (T2)', showing() === withK(0) && withK(0) === 3, showing());
  t.ok('…the chip and summary say so', $$('#fchips .chip').some(c => /Kestrel \(lead\)/.test(c.textContent)) &&
       /Kestrel as lead/.test($('#fsecs .sec-head[data-k="chars"] .sec-sum').textContent));
  $('#fsec-chars .chip[data-k="appear"][data-v="cameos"]').click();
  t.ok('Including cameos adds the cameo appearances (FP-5)', showing() === withK(2) && withK(2) === 17, showing());
  t.ok('the chip and summary say so', $$('#fchips .chip').some(c => /Kestrel \(incl\. cameos\)/.test(c.textContent)) &&
       /Kestrel incl\. cameos/.test($('#fsecs .sec-head[data-k="chars"] .sec-sum').textContent));
  const st1 = stored();
  t.ok('stored by name, like every saved filter', JSON.stringify(st1.filters.chars) === '["Kestrel"]' && st1.filters.appear === 'cameos' &&
       !('cameos' in st1.filters));
  $('[data-act="clear"]').click();
  ['story', 'chars', 'creators'].forEach(k => { if ($(`#fsecs .sec-head[data-k="${k}"]`).getAttribute('aria-expanded') !== 'true') $(`#fsecs .sec-head[data-k="${k}"]`).click(); });

  // ------------------------------------------------ creators
  const cnt = (c, role) => role === 'w' ? c.w : role === 'a' ? c.a : c.w + c.a;
  const pickerNames = () => $$('#fsec-creators .cpick [data-act="creator"]').map(x => x.dataset.n);
  const expectPicker = (role, q) => D.creators.filter(c => cnt(c, role) > 0 && (!q || c.n.toLowerCase().includes(q)))
    .sort((x, y) => cnt(y, role) - cnt(x, role) || (x.n < y.n ? -1 : 1)).slice(0, 12).map(c => c.n);
  t.eq('the picker lists creators by issue count (CR-7)', pickerNames(), expectPicker('any', ''));
  t.ok('…each with its count', $('#fsec-creators .cpick [data-act="creator"] .cnt').textContent === String(D.creators.find(c => c.n === pickerNames()[0]).w +
       D.creators.find(c => c.n === pickerNames()[0]).a));
  $('#fsec-creators .chip[data-k="role"][data-v="w"]').click();
  t.eq('the writers switch counts writing credits only', pickerNames(), expectPicker('w', ''));
  t.ok('…and drops artist-only names', !pickerNames().includes('Cass Delune'));
  $('#fsec-creators .chip[data-k="role"][data-v="any"]').click();
  await typeInto(app, '#cq', 'quill');
  t.eq('typing narrows the picker', pickerNames(), expectPicker('any', 'quill'));
  const ci = n => D.creators.findIndex(c => c.n === n);
  const credited = (n, role) => all.filter(i => essential(i) && ((role !== 'a' && D.issueWriters[i].includes(ci(n))) || (role !== 'w' && D.issueArtists[i].includes(ci(n))))).length;
  const typedQuill = all.filter(i => essential(i) && D.issueWriters[i].concat(D.issueArtists[i]).some(c => D.creators[c].n.toLowerCase().includes('quill'))).length;
  t.ok('typed text is a substring search ("quill" matches Avery Quill and Quillon)', showing() === typedQuill && typedQuill === credited('Avery Quill') + credited('Quillon'));
  $('#fsec-creators .cpick [data-act="creator"][data-n="Quillon"]').click();
  t.ok('a picked name matches exactly: only Quillon\'s issues', showing() === credited('Quillon') && credited('Quillon') === 4, showing());
  t.ok('…chip and summary name the creator (CR-10)', $$('#fchips .chip').some(c => c.textContent.includes('Creator: “Quillon”')) &&
       $('#fsecs .sec-head[data-k="creators"] .sec-sum').textContent === '“Quillon”');
  $('#fsec-creators .cpick [data-act="creator"][data-n="Quillon"]').click();
  t.ok('tapping the picked name again clears it', !$$('#fchips .chip').some(c => /Creator/.test(c.textContent)));
  $('#fsec-creators .chip[data-k="role"][data-v="a"]').click();
  await typeInto(app, '#cq', 'Dorian');
  $('#fsec-creators .cpick [data-act="creator"][data-n="Dorian Vale"]').click();
  t.ok('role "artists" + a pick: only the issues Dorian Vale drew', showing() === credited('Dorian Vale', 'a') && credited('Dorian Vale', 'a') !== credited('Dorian Vale'));
  t.ok('…and the chip says "as artist"', $$('#fchips .chip').some(c => c.textContent.includes('Creator: “Dorian Vale” as artist')));
  $('[data-act="clear"]').click();
  ['story', 'chars', 'creators'].forEach(k => { if ($(`#fsecs .sec-head[data-k="${k}"]`).getAttribute('aria-expanded') !== 'true') $(`#fsecs .sec-head[data-k="${k}"]`).click(); });
  W_jump('fixture-hero-1980-1');
  const nameBtn = $('.era[data-e="0"] .arc-info .credits .cname');      // the card's ⓘ panel holds its credits
  const tapped = nameBtn.dataset.n;
  t.ok('credited names on arc heads are buttons; the credits read as before', !!nameBtn && /^Writer: .+ · Art: .+$/.test(nameBtn.closest('.credits').textContent));
  nameBtn.click();
  t.ok('tapping a name filters to that creator\'s work, exactly (CR-8)', showing() === credited(tapped) && $$('#fchips .chip').some(c => c.textContent.includes('“' + tapped + '”')));
  t.ok('…opening the matches', $$('.row').length > 0 && $$('.row:not(.inert)').every(r => D.issueWriters[+r.dataset.i].concat(D.issueArtists[+r.dataset.i]).includes(ci(tapped))));
  $('[data-act="clear"]').click();
  ['story', 'chars', 'creators'].forEach(k => { if ($(`#fsecs .sec-head[data-k="${k}"]`).getAttribute('aria-expanded') !== 'true') $(`#fsecs .sec-head[data-k="${k}"]`).click(); });

  // ------------------------------------------------ presets
  $('#fsecs .sec-head[data-k="reading"]').click();
  $('#fsec-reading .chip[data-k="mandatory"]').click();
  $(`#fsec-chars .chip[data-k="chars"][data-v="${kest}"]`).click();
  const wanted = showing();
  t.ok('Save as preset sits at the bottom of the panel (FP-9)', !!$('#fpresets [data-act="preset-new"]'));
  $('#fpresets [data-act="preset-new"]').click();
  $('#fpresets [data-act="preset-save"]').click();
  t.ok('a preset needs a name', /name first/.test($('#toastMsg').textContent) && !!$('#presetName'));
  $('#presetName').value = 'Kestrel, mandatory';
  $('#fpresets [data-act="preset-save"]').click();
  const p0 = stored().presets;
  t.ok('saved by name, with the filters stored by name (S-24)', p0.length === 1 && p0[0].name === 'Kestrel, mandatory' &&
       p0[0].filters.mandatory === true && JSON.stringify(p0[0].filters.chars) === '["Kestrel"]');
  t.ok('the preset shows as a chip', $$('#fpresets [data-act="preset-apply"]').map(x => x.textContent).join() === 'Kestrel, mandatory');
  $('[data-act="clear"]').click();
  t.ok('Clear all leaves presets alone', stored().presets.length === 1 && showing() !== wanted);
  $('#fpresets [data-act="preset-apply"]').click();
  t.ok('applying it brings the filters back (F-22)', showing() === wanted && $$('#fchips .chip').some(c => /Mandatory only/.test(c.textContent)) &&
       $$('#fchips .chip').some(c => /Kestrel/.test(c.textContent)));
  $('#fpresets [data-act="preset-new"]').click();
  $('#presetName').value = 'Kestrel, mandatory';
  $('#fpresets [data-act="preset-save"]').click();
  t.ok('saving the same name updates it, no duplicate', stored().presets.length === 1 && /Updated/.test($('#toastMsg').textContent));
  $('#fpresets [data-act="preset-del"]').click();
  t.ok('× deletes it, with Undo', stored().presets.length === 0 && $('#toastAct').textContent === 'Undo');
  $('#toastAct').click();
  t.ok('Undo puts it back', stored().presets.length === 1);
  const saved = app.window.localStorage.getItem(ns + 'settings');
  t.ok('no runtime errors', app.errors.length === 0, app.errors.join(' | '));
  app.window.close();

  // presets survive a reboot; a saved character that no longer exists is dropped
  const st = JSON.parse(saved);
  st.filters = { chars: ['Kestrel', 'Someone Removed'] };
  app = boot(b.out, { now: NOW, storage: { [ns + 'settings']: JSON.stringify(st) } });
  d = app.document;
  await wait(20);
  t.ok('presets survive a reboot', d.querySelectorAll('#fpresets [data-act="preset-apply"]').length === 1);
  t.ok('a saved character name that no longer exists is dropped; the rest restore', [...d.querySelectorAll('#fchips .chip')].map(c => c.textContent).join('|') === 'Kestrel ×');

  // importance on arc heads (V-12)
  d.querySelector('[data-act="clear"]').click();             // the saved Kestrel filter would hide this row
  app.window.PullList.jumpToIssue('fixture-hero-1980-1');
  const origins = D.arcs.findIndex(a => a.id === 'origins');
  t.ok('an arc\'s importance shows on its heading (V-12)', /importance 5\/5/.test(d.querySelector(`.arc[data-a="${origins}"] .arc-meta`).textContent));
  t.ok('no runtime errors (reboot)', app.errors.length === 0, app.errors.join(' | '));
  app.window.close();

  // exact picks on data where one name is a prefix of others ("Writer Number1" vs "…10"–"…19")
  const big = stress(), Ds = loadData(big.out);
  app = boot(big.out, { now: NOW });
  d = app.document;
  await wait(20);
  d.querySelector('[data-act="panel"]').click();
  d.querySelector('#fsecs .sec-head[data-k="creators"]').click();
  await typeInto(app, '#cq', 'Writer Number1');
  const typed = +d.querySelector('#fshow').textContent.match(/Showing ([\d,]+)/)[1].replace(/,/g, '');
  t.ok('typed "Writer Number1" also matches Number10–19 (a search: 11 eras x 125)', typed === 11 * 125, typed);
  d.querySelector('#fsec-creators .cpick [data-act="creator"][data-n="Writer Number1"]').click();
  const picked = +d.querySelector('#fshow').textContent.match(/Showing ([\d,]+)/)[1].replace(/,/g, '');
  t.ok('picking "Writer Number1" matches only that creator (125), never Number10–19', picked === Ds.perEra || picked === 125, picked);
  t.ok('no runtime errors (exact picks)', app.errors.length === 0, app.errors.join(' | '));
  app.window.close();

  /* ---- T9 (John, 3 Dec): an event whose own arc shows nothing in Essential view (every chapter the tracker lacks is
     Complete-only, as Green Lantern's Blackest Night is). The note is still there, on the heading of the arc holding the
     event's first chapter the tracker has, in both frames. ---- */
  const vdir = copyFixture('basic', 't9-empty-arc');
  const evf = path.join(vdir, 'events', 'shattered-sky.json'), ev = readJSON(evf);
  ev.chapters.forEach(c => { if (/^shattered-sky-/.test(c.issueId)) { c.role = 'tie-in'; c.relevant = ['other-line']; } });
  writeJSON(evf, ev);
  const vds = readJSON(path.join(vdir, 'dataset.json'));
  vds.franchise.signature.frame = 'v9';                                 // the signature skin keeps the v9 frame
  writeJSON(path.join(vdir, 'dataset.json'), vds);
  const vb = build(path.join(vdir, 'dataset.json'), { label: 't9-empty-arc-out' });
  t.ok('T9 variant (the event\'s own arc empty in Essential view) builds', vb.status === 0, vb.stderr);
  if (vb.status === 0) {
    const V = loadData(vb.out), vev = V.events[0], vns = V.franchise.key + ':v3:';
    t.eq('T9 variant: Complete adds all four chapters the tracker lacks', vev.adds, 4);
    const vFirst = V.arcs[V.issues[vev.first][2]].id;
    for (const skin of ['pull', 'signature']) {
      const va = boot(vb.out, { now: NOW, storage: { [vns + 'settings']: JSON.stringify({ v: 3, skin, migrated: { format: 'v2' } }) } });
      await wait(20);
      const vd = va.document, frame = vd.documentElement.dataset.frame;
      vd.querySelector('[data-act="expand-all"]').click();
      const notes = [...vd.querySelectorAll('.evnote')].map(n => [V.arcs[+n.closest('.arc').dataset.a].id, n.textContent]);
      t.eq(`T9 variant (${frame} frame): the event's own arc shows nothing in Essential view`,
           vd.querySelectorAll(`.arc[data-a="${vev.arc}"]`).length, 0);
      t.eq(`T9 variant (${frame} frame): the note is on ${vFirst}'s heading alone, named`,
           notes, [['kestrel-run', 'Shattered Sky: Complete view adds 4 issues']]);
      vd.querySelector('.evnote button').click();
      t.ok(`T9 variant (${frame} frame): tapping it switches to Complete view, and the event's chapters are listed`,
           JSON.parse((va.window.dispatchEvent(new va.window.Event('pagehide')), va.window.localStorage.getItem(vns + 'settings'))).events === 'complete' &&
           vd.querySelectorAll(`.arc[data-a="${vev.arc}"]`).length > 0);
      t.ok(`T9 variant (${frame} frame): no runtime errors`, va.errors.length === 0, va.errors.join(' | '));
      va.window.close();
    }
  }
  /* T9's two edges: the first chapter the tracker has sits in the event's own arc (one note there, unnamed), and the tracker
     holds none of the event's chapters (no "first": the note stays on the event's own card, and nothing breaks). */
  const notesOf = async (label, edit) => {
    const dir = copyFixture('basic', label);
    edit(dir, path.join(dir, 'events', 'shattered-sky.json'));
    const r = build(path.join(dir, 'dataset.json'), { label: label + '-out' });
    if (r.status !== 0) return { err: r.stderr };
    const V = loadData(r.out), a = boot(r.out, { now: NOW, storage: base });
    await wait(20);
    a.document.querySelector('[data-act="expand-all"]').click();
    const out = { V, notes: [...a.document.querySelectorAll('.evnote')].map(n => [V.arcs[+n.closest('.arc').dataset.a].id, n.textContent]), errors: a.errors };
    a.window.close();
    return out;
  };
  const own = await notesOf('t9-own-arc', dir => {
    const f = path.join(dir, 'data', 'eras', '5020-storm.json'), e = readJSON(f);
    e.rows.forEach(r => { if (r.issueId === 'kestrel-1986-7') r.arc = 'shattered-sky'; });
    writeJSON(f, e); });
  t.ok('T9 variant (Kestrel #7 in the event\'s own arc) builds', !own.err, own.err);
  if (!own.err) t.eq('T9: the first chapter in the event\'s own arc gives one note there, unnamed (not two)',
                     [own.V.arcs[own.V.issues[own.V.events[0].first][2]].id, own.notes, own.errors], ['shattered-sky', [['shattered-sky', 'Complete view adds 2 issues']], []]);
  const none = await notesOf('t9-no-first', (dir, f) => { const e = readJSON(f);
    e.chapters = e.chapters.filter(c => !['kestrel-1986-7', 'fixture-hero-1980-30'].includes(c.issueId));
    e.chapters.forEach((c, k) => { c.order = k + 1; });
    writeJSON(f, e); });
  t.ok('T9 variant (the tracker holds none of the event\'s chapters) builds', !none.err, none.err);
  if (!none.err) t.eq('T9: with no "first", the note stays on the event\'s own card alone, and nothing breaks',
                      [none.V.events[0].first, none.notes, none.errors], [undefined, [['shattered-sky', 'Complete view adds 2 issues']], []]);

  /* ---- T-X8 (John, 17 Dec): a tracker's own row whose event chapter is a tie-in not relevant here is Complete only. It is
     not listed in Essential view and is listed in Complete view, under its own id, in both frames (50-events: its old keys). ---- */
  const xdir = copyFixture('basic', 'tx8-own-row');
  const xf = path.join(xdir, 'events', 'shattered-sky.json'), xe = readJSON(xf);
  xe.chapters.forEach(c => { if (c.issueId === 'kestrel-1986-7') c.relevant = ['other-line']; });
  writeJSON(xf, xe);
  const xds = readJSON(path.join(xdir, 'dataset.json'));
  xds.franchise.signature.frame = 'v9';
  writeJSON(path.join(xdir, 'dataset.json'), xds);
  const xb = build(path.join(xdir, 'dataset.json'), { label: 'tx8-own-row-out' });
  t.ok('T-X8 variant (Kestrel #7, an own row, Complete only) builds', xb.status === 0, xb.stderr);
  if (xb.status === 0) {
    const X = loadData(xb.out), xns = X.franchise.key + ':v3:';
    for (const skin of ['pull', 'signature']) {
      const xa = boot(xb.out, { now: NOW, storage: { [xns + 'settings']: JSON.stringify({ v: 3, skin, migrated: { format: 'v2' } }) } });
      await wait(20);
      const xd = xa.document, frame = xd.documentElement.dataset.frame;
      xd.querySelector('[data-act="expand-all"]').click();
      t.ok(`T-X8 (${frame} frame): Essential view lists Kestrel #6 but not Kestrel #7, the Complete-only own row`,
           !!xd.querySelector('.row[data-id="' + X.ids[X.issueIds.indexOf('kestrel-1986-6')] + '"]') && !xd.querySelector('.row[data-id="198706004"]'));
      xd.querySelector('.evnote button').click();
      xa.window.PullList.jumpToIssue('198706004');
      t.ok(`T-X8 (${frame} frame): Complete view lists it, under its own id`, !!xd.querySelector('.row[data-id="198706004"]'));
      t.ok(`T-X8 (${frame} frame): no runtime errors`, xa.errors.length === 0, xa.errors.join(' | '));
      xa.window.close();
    }
  }

  function W_jump(id) { app.window.PullList.jumpToIssue(id); }
};
