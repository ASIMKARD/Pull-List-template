/* The Paper row switched off by a signature skin (T10; John, 10 Dec: "Ring colour replaces paper for emerald skin only"),
   drawn in real Chromium on the basic fixture with franchise.signature.paper: false.
   1. The signature skin draws exactly the same whatever paper is saved: every :root colour token, the page's background and
      data-paper, for each of the seven papers, on "Skin default" and under a ring. And on the default paper it draws what
      the template drew before T5 (ref/skin-colours.json), so switching Paper off changes nothing else.
   2. The shared skins bring the row back with the saved paper intact: Rose pressed, and every colour token exactly the
      reference's Rose in that skin.
   10-sweep fits the Look section at 320 px with the row switched off; 9p-paper-off and 9f-visibility test the rest. */
'use strict';
const path = require('path');
const { build, copyFixture, readJSON, writeJSON } = require('../lib/helpers');
const { serve, open, openSettings, closeBrowser } = require('./lib');
const { PAPERS } = require('./ref/capture-skin-colours');

const REF = readJSON(path.join(__dirname, 'ref', 'skin-colours.json'));
const SHARED = ['paper', 'newsprint', 'pull', 'night'];
const seed = s => ({ 'fixture:v3:settings': JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' } }, s)) });
const READ = toks => {
  const probe = document.createElement('div');
  document.body.appendChild(probe);
  const got = { skin: document.documentElement.getAttribute('data-skin'), dataPaper: document.documentElement.getAttribute('data-paper'),
                ring: document.documentElement.getAttribute('data-ring'), body: getComputedStyle(document.body).backgroundColor };
  for (const t of toks) { probe.style.backgroundColor = ''; probe.style.backgroundColor = 'var(' + t + ')'; got[t] = getComputedStyle(probe).backgroundColor; }
  probe.remove();
  return got;
};
const diff = (a, b, keys) => keys.filter(k => a[k] !== b[k]).map(k => k + ': ' + a[k] + ' vs ' + b[k]);

module.exports = async function (t) {
  try {
    const dir = copyFixture('basic', 'paper-off-layout'), ds = readJSON(path.join(dir, 'dataset.json'));
    ds.franchise.signature.paper = false;
    writeJSON(path.join(dir, 'dataset.json'), ds);
    const b = build(path.join(dir, 'dataset.json'), { label: 'paper-off-layout-out' });
    t.ok('the basic fixture with signature.paper false builds', b.status === 0, b.stderr);
    const srv = await serve(b.out), toks = REF.tokens, keys = ['skin', 'dataPaper', 'body'].concat(toks);

    // ------------------------------------------------ 1. the signature skin, the same whatever paper is saved
    const fails = [], errors = [];
    let base0 = null;
    for (const ring of ['default', 'red']) {
      let base = null;
      for (const paper of PAPERS) {
        const pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed({ skin: 'signature', paper, ring }) });
        const got = await pg.page.evaluate(READ, toks);
        if (pg.errors.length) errors.push(ring + '/' + paper + ': ' + pg.errors.join(' | '));
        if (got.skin !== 'signature' || got.dataPaper !== 'default' || got.ring !== ring) fails.push(ring + '/' + paper + ': ' + [got.skin, got.dataPaper, got.ring].join(' '));
        if (!base) base = got; else fails.push(...diff(got, base, keys).map(x => ring + '/' + paper + ' ' + x));
        await pg.close();
      }
      if (ring === 'default') base0 = base;
    }
    t.eq('the signature skin draws exactly the same with each of the ' + PAPERS.length + ' papers saved, on "Skin default" and under a ring: every one of ' +
         toks.length + ' colour tokens, the page and data-paper="default"', fails, []);
    t.eq('…on the default paper exactly what the template drew before T5 (ref/skin-colours.json, basic signature/default)',
         diff(base0, REF.colours.basic['signature/default'], ['skin'].concat(toks)), []);

    // ------------------------------------------------ 2. the shared skins: the row back, the saved paper intact
    const back = [];
    for (const skin of SHARED) {
      const pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed({ skin: 'signature', paper: 'rose' }) });
      await openSettings(pg.page);
      const before = await pg.page.evaluate(() => document.querySelectorAll('.swatch').length);
      await pg.page.click('[data-act="look"][data-k="skin"][data-v="' + skin + '"]');
      const got = await pg.page.evaluate(READ, toks);
      const pressed = await pg.page.evaluate(() => [...document.querySelectorAll('.swatch[aria-pressed="true"]')].map(x => x.dataset.v));
      if (pg.errors.length) errors.push(skin + ': ' + pg.errors.join(' | '));
      if (before !== 0) back.push(skin + ': the signature skin showed ' + before + ' swatches');
      if (got.dataPaper !== 'rose' || pressed.join() !== 'rose') back.push(skin + ': data-paper ' + got.dataPaper + ', pressed ' + pressed.join());
      back.push(...diff(got, REF.colours.basic[skin + '/rose'], ['skin'].concat(toks)).map(x => skin + ' ' + x));
      await pg.close();
    }
    t.eq('switching from the signature skin to each shared skin brings the Paper row back with Rose pressed, and draws Rose exactly as the reference does',
         back, []);
    t.eq('no page errors', errors, []);
    srv.close && srv.close();
  } finally {
    await closeBrowser();
  }
};
