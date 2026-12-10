/* A signature skin's regions map (Template #6; John, 10 Dec), measured in real Chromium: every move on its own (the Master
   Chat, 10 Dec), each part in each of its non-home slots and each chrome slot reordered, one at a time, and the map that
   moves every part. At 320 px, on every tab with everything open, a bookmark set (so the pinned bar shows):
   - every control is reachable: displayed, 24 × 24 px or more, on screen once scrolled to and the element actually hit
     at its centre (lib.js reachability, as 40-look);
   - it fits: no control cut off by a box that clips it, no focus ring in a card cut, no era text past its tab, no page
     overflow (lib.js fit, 10-sweep's check);
   - no page errors.
   Which part is drawn where, and that each control is drawn once, is the harness's (9q-arrange). The pinned stack under
   the map that moves everything, and under the chrome's reorders, is 60-stack's; its contrast is 40-look's. */
'use strict';
const { moves, ALL, buildWith } = require('../lib/arrange');
const { serve, open, eachTab, reachability, fit, closeBrowser } = require('./lib');

const seed = { 'fixture:v3:settings': JSON.stringify({ v: 3, migrated: { format: 'v2' } }),
               'fixture:v3:progress': JSON.stringify({ marks: {}, bookmarks: ['fixture-hero-1980-1'] }) };

module.exports = async function (t) {
  try {
    const cases = moves().map(mv => [mv.name, mv.map]).concat([['the map that moves every part', ALL]]);
    let controls = 0;
    for (const [name, map] of cases) {
      const b = buildWith(map, 'arr-layout');
      if (b.status !== 0) { t.eq(name + ': the build', b.stderr.slice(-300), ''); continue; }
      const srv = await serve(b.out);
      const pg = await open(srv.url, { width: 320, reducedMotion: 'reduce', storage: seed });
      const bad = [];
      const state = await pg.page.evaluate(() => [document.documentElement.getAttribute('data-arrange'), !document.querySelector('#pinbar').hidden]);
      if (state[0] !== '1') bad.push('the page is not under the map');
      if (!state[1]) bad.push('the pinned bar isn\'t shown');
      await eachTab(pg.page, async tab => {
        const r = await reachability(pg.page);
        controls += r.n;
        bad.push(...r.bad.map(x => tab + ': ' + x));
        await pg.page.evaluate(() => window.scrollTo(0, 0));
        if (tab === 'list') await pg.page.keyboard.press('Shift');      // keyboard modality: a focused control shows its ring
        const f = await fit(pg.page);
        bad.push(...f.clipped.map(x => tab + ': ' + x), ...f.split.map(x => tab + ': ' + x), ...(f.depth || []).map(x => tab + ': depth: ' + x),
                 ...f.cutText.map(x => tab + ': ' + x), ...f.rings.map(x => tab + ': ' + x));
        const sw = await pg.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (sw > 0) bad.push(tab + ': the page is ' + sw + ' px too wide');
      });
      bad.push(...pg.errors.map(e => 'error: ' + e));
      t.eq(name + ' @ 320 px, every tab: every control reachable and inside every box that clips it, no overflow, no errors', bad, []);
      await pg.close();
      await srv.close();
    }
    t.ok('…' + cases.length + ' arrangements, ' + controls + ' controls reached', cases.length >= 19 && controls > cases.length * 300, String(controls));
  } finally { await closeBrowser(); }
};
