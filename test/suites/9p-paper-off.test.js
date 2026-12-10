/* The Paper row switched off by a signature skin (T10; John, 10 Dec: "Ring colour replaces paper for emerald skin only").
   The one exception to "skins never hide a control" (4 Oct), approved by John: a signature skin may switch off the Paper
   row in its own data (franchise.signature.paper: false). The shared skins never hide a control.
   - the build: signature.paper is true or false, written to data.js only when false; franchise.paper is refused (only a
     signature skin may do this);
   - while that skin is active: no Paper row (not rendered), the page on the skin's own paper (data-paper="default"), and the
     Look summary doesn't name a paper;
   - the saved paper is kept, never overwritten: it returns, with its row and its swatch pressed, in Paper, Newsprint, Pull
     and Night, and survives the next visit, a backup and Replace;
   - a signature that doesn't switch it off shows the row as before.
   Its colours are measured in real Chromium (test/layout/43-paper-off); the row is in the visibility suite (9f). */
'use strict';
const path = require('path');
const { build, boot, wait, basic, loadData, copyFixture, readJSON, writeJSON, openSettings } = require('../lib/helpers');

const SHARED = ['paper', 'newsprint', 'pull', 'night'];

module.exports = async function (t) {
  // ------------------------------------------------ the build
  const variant = (label, edit) => {
    const dir = copyFixture('basic', label), p = path.join(dir, 'dataset.json'), ds = readJSON(p);
    edit(ds);
    writeJSON(p, ds);
    return build(p, { label: label + '-out' });
  };
  const off = variant('paper-off', ds => { ds.franchise.signature.paper = false; });
  t.eq('signature.paper false builds, and data.js says so', [off.status, loadData(off.out).signature.paper], [0, false]);
  const on = variant('paper-on', ds => { ds.franchise.signature.paper = true; });
  t.eq('signature.paper true builds, and writes nothing (as before T10)', [on.status, 'paper' in loadData(on.out).signature], [0, false]);
  t.eq('a signature without it: data.js has no paper key (every other tracker\'s data is as it was)', 'paper' in loadData(basic().out).signature, false);
  const notBool = variant('paper-notbool', ds => { ds.franchise.signature.paper = 'off'; });
  t.ok('signature.paper must be true or false', notBool.status !== 0 && /franchise\.signature\.paper must be true or false/.test(notBool.stderr), notBool.stderr.slice(-300));
  const fr = variant('paper-franchise', ds => { ds.franchise.paper = false; });
  t.ok('franchise.paper is refused: only a signature skin may switch the Paper row off', fr.status !== 0 &&
       /franchise\.paper: only a signature skin may switch the Paper row off/.test(fr.stderr), fr.stderr.slice(-300));

  // ------------------------------------------------ the Lantern case: a saved paper, the signature skin active
  const D = loadData(off.out), ns = D.franchise.key + ':v3:';
  const saved = { v: 3, migrated: { format: 'v2' }, skin: 'signature', paper: 'rose' };
  let app = boot(off.out, { storage: { [ns + 'settings']: JSON.stringify(saved) } });
  let d = app.document;
  await wait(20);
  const $ = q => d.querySelector(q), $$ = q => [...d.querySelectorAll(q)];
  const root = () => [d.documentElement.getAttribute('data-skin'), d.documentElement.getAttribute('data-paper')];
  const summary = () => $('.sset[data-k="look"] .sec-sum').textContent;
  const stored = () => { app.window.dispatchEvent(new app.window.Event('pagehide')); return JSON.parse(app.window.localStorage.getItem(ns + 'settings')); };
  openSettings(app, ['look']);
  t.eq('in the signature skin: no Paper row is rendered (no swatch, no "Paper" label)',
       [$$('.swatch').length, $$('.slabel').some(l => l.textContent === 'Paper')], [0, false]);
  t.eq('…the page is on the skin\'s own paper (data-paper="default"), whatever is saved', root(), ['signature', 'default']);
  t.ok('…and the Look summary names no paper', !/paper/i.test(summary()), summary());
  t.eq('…while the saved paper is kept, not overwritten', stored().paper, 'rose');
  t.ok('…and the rest of Look is all there (Ring colour, text size)', !!$('[data-act="look"][data-k="ring"]') && !!$('[data-act="look"][data-k="textSize"]'));

  // each shared skin brings the row back, with the paper intact
  for (const sk of SHARED) {
    $('[data-act="look"][data-k="skin"][data-v="' + sk + '"]').click();
    const sw = $$('.swatch');
    t.eq('switching to ' + sk + ': the Paper row is back, Rose pressed, and the page on Rose',
         [sw.length, sw.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.v), root()], [7, ['rose'], [sk, 'rose']]);
  }
  t.ok('…and the Look summary names it again', /Rose paper/.test(summary()), summary());
  $('[data-act="look"][data-k="paper"][data-v="mint"]').click();
  t.eq('a paper picked in a shared skin is saved as usual', [root()[1], stored().paper], ['mint', 'mint']);
  $('[data-act="look"][data-k="skin"][data-v="signature"]').click();
  t.eq('back in the signature skin: no row again, the skin\'s own page, Mint kept', [$$('.swatch').length, root(), stored().paper], [0, ['signature', 'default'], 'mint']);
  await wait(450);
  const keep = {};
  for (const k of Object.keys(app.window.localStorage)) keep[k] = app.window.localStorage.getItem(k);
  const code = app.window.PullList.syncCodes().full, backup = JSON.parse(app.window.PullList.backupText());
  t.eq('the backup carries the kept paper', [backup.settings.skin, backup.settings.paper], ['signature', 'mint']);
  t.eq('no runtime errors (paper switched off)', app.errors, []);
  app.window.close();

  // the next visit, and a backup replacing everything elsewhere
  app = boot(off.out, { storage: keep });
  d = app.document;
  await wait(20);
  openSettings(app, ['look']);
  t.eq('the next visit: still no row in the signature skin, Mint still kept', [$$('.swatch').length, root(), stored().paper], [0, ['signature', 'default'], 'mint']);
  $('[data-act="look"][data-k="skin"][data-v="night"]').click();
  t.eq('…and Night brings Mint back', root(), ['night', 'mint']);
  app.window.close();
  app = boot(off.out, { storage: { [ns + 'settings']: JSON.stringify({ v: 3, migrated: { format: 'v2' }, skin: 'paper', paper: 'sky' }) } });
  d = app.document;
  await wait(20);
  openSettings(app, ['backup']);
  d.querySelector('#syncIn').value = code;
  d.querySelector('[data-act="sync-read"]').click();
  d.querySelector('[data-act="sync-replace-ask"]').click();
  d.querySelector('[data-act="sync-replace-yes"]').click();
  t.eq('a code replacing everything: the signature skin, no row, and its paper (Mint) kept for the shared skins',
       [root(), stored().paper, (openSettings(app, ['look']), $$('.swatch').length)], [['signature', 'default'], 'mint', 0]);
  t.eq('no runtime errors (next visit, Replace)', app.errors, []);
  app.window.close();

  // a first visit opens in the signature skin: no row, the skin's own page
  app = boot(off.out, { storage: {} });
  d = app.document;
  await wait(20);
  openSettings(app, ['look']);
  t.eq('a first visit: the signature skin, no Paper row', [root(), $$('.swatch').length], [['signature', 'default'], 0]);
  app.window.close();

  // a signature that doesn't switch it off: the row as before, and a saved paper applies
  app = boot(basic().out, { storage: { [loadData(basic().out).franchise.key + ':v3:settings']: JSON.stringify(saved) } });
  d = app.document;
  await wait(20);
  openSettings(app, ['look']);
  t.eq('a signature without signature.paper: the Paper row and the saved paper as before', [$$('.swatch').length, root()], [7, ['signature', 'rose']]);
  app.window.close();
};
