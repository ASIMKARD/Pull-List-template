/* The 320 px sweep (session 3's lesson, L-9): every tab, with everything open,
   at 320, 360 and 390 px, on four datasets, the full fixture and the repo's own
   dataset (the demo, or a tracker's real data) in every skin it offers and with
   large text and large buttons. No horizontal overflow, all four tabs
   fully visible in the bar, no page or console errors. Real fonts.

   Buttons fit (John's phone, 5 Oct): page overflow alone missed a depth chip
   cut off inside its own scrolling row, and Settings rows that left one chip
   beside the label and dropped the rest under it. So every control is also
   checked against every box that clips it, every Settings row keeps its
   controls together, and the depth chips stay on one line (T-95). */
'use strict';
const path = require('path');
const { ROOT, FIX, ROOT_DATASET, IS_TEMPLATE, build, basic, mixed, copyFixture, readJSON, writeJSON } = require('../lib/helpers');
const { serve, open, openAll, openSettings, fit, closeBrowser } = require('./lib');

const WIDTHS = [320, 360, 390];
const TABS = ['list', 'reading', 'reviews', 'settings'];

/* fit(page): every control against every box that clips it, Settings rows, the depth chips, the folder tab's cut and
   focus rings in cards (test/layout/lib.js; the arranged pages use it too, test/layout/48-arrange). */

module.exports = async function (t) {
  const minimal = build(path.join(FIX, 'minimal', 'dataset.json'), { label: 'layout-minimal' });
  // T10: the signature skin with its Paper row switched off (John, 10 Dec): Look fits at 320 px without it, a paper saved
  const noPaperDir = copyFixture('basic', 'sweep-no-paper'), noPaperDs = readJSON(path.join(noPaperDir, 'dataset.json'));
  noPaperDs.franchise.signature.paper = false;
  writeJSON(path.join(noPaperDir, 'dataset.json'), noPaperDs);
  const noPaper = build(path.join(noPaperDir, 'dataset.json'), { label: 'sweep-no-paper-out' });
  const FK = 'fixture', RF = ROOT_DATASET.franchise, RK = RF.key, rn = IS_TEMPLATE ? 'starter' : RK;
  // the root opens in its signature skin if it has one, else the first it offers; then every other skin it offers
  const rootSkins = (RF.skins || ['paper', 'newsprint', 'pull', 'night']).filter((s, i) => RF.signature || i > 0);
  const sets = [['basic', basic().out], ['mixed', mixed().out], ['minimal', minimal.out], [rn, ROOT]]
    .concat(['paper', 'newsprint', 'pull', 'night'].map(skin => ['basic in ' + skin, basic().out, { skin }, FK]))   // 'basic' itself opens in its signature skin
    .concat([['basic, large text and buttons', basic().out, { textSize: 'l', tap: 'large' }, FK]])
    .concat([['basic, the signature skin with Paper off (T10)', noPaper.out, { skin: 'signature', paper: 'rose' }, FK],
             ['basic, the signature skin with Paper off, large text and buttons', noPaper.out, { skin: 'signature', paper: 'rose', textSize: 'l', tap: 'large' }, FK]])
    .concat(rootSkins.map(skin => [rn + ' in ' + skin, ROOT, { skin }, RK]))
    .concat([[rn + ', large text and buttons', ROOT, { textSize: 'l', tap: 'large' }, RK]]);
  try {
    for (const [name, dir, look, key] of sets) {
      const srv = await serve(dir);
      for (const w of WIDTHS) {
        const storage = look ? { [key + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' } }, look)) } : undefined;
        const pg = await open(srv.url, { width: w, reducedMotion: 'reduce', storage });
        const over = [], cut = [], clipped = [], split = [], depth = [], cutText = [], rings = [];
        let hasDepth = false, placed = null, notes = null;
        for (const tab of TABS) {
          if (tab === 'list') await openAll(pg.page);
          else if (tab === 'settings') await openSettings(pg.page);
          else await pg.page.click('#tab-' + tab);
          const m = await pg.page.evaluate(() => {
            const vw = window.innerWidth, nav = document.querySelector('#tabs'), nr = nav.getBoundingClientRect();
            const hidden = [...nav.querySelectorAll('[role="tab"]')].filter(b => {
              const r = b.getBoundingClientRect();
              return r.left < Math.max(0, nr.left) - 0.5 || r.right > Math.min(vw, nr.right) + 0.5;
            }).map(b => b.textContent);
            return { sw: document.documentElement.scrollWidth, vw, hidden, navScroll: nav.scrollWidth - nav.clientWidth };
          });
          if (m.sw > m.vw) over.push(tab + ': ' + m.sw + ' px');
          if (m.hidden.length || m.navScroll > 0) cut.push(tab + ': ' + (m.hidden.join(', ') || 'the bar scrolls ' + m.navScroll + ' px'));
          if (tab === 'list') await pg.page.keyboard.press('Shift');      // keyboard modality: a focused control shows its ring
          const f = await fit(pg.page);
          clipped.push(...f.clipped.map(x => tab + ': ' + x));
          if (tab === 'settings') split.push(...f.split);
          if (tab === 'list' && f.depth) { hasDepth = true; depth.push(...f.depth); }
          if (tab === 'list') { cutText.push(...f.cutText); rings.push(...f.rings); }
          /* T6: a placed row's line ("Placed after …" and its source button) sits inside its row, the button 24 px or more */
          if (tab === 'list') placed = await pg.page.evaluate(() => [...document.querySelectorAll('#app .placed')].filter(p => p.getClientRects().length).map(p => {
            const row = p.closest('.row').getBoundingClientRect(), r = p.getBoundingClientRect(), b = p.querySelector('button').getBoundingClientRect();
            return (r.left < row.left - 0.5 || r.right > row.right + 0.5 ? 'the line leaves its row; ' : '') + (b.height < 24 || b.width < 24 ? 'the button is ' +
              Math.round(b.width) + ' × ' + Math.round(b.height) + ' px; ' : '') + (b.right > row.right + 0.5 ? 'the button leaves the row' : '');
          }));
          /* T9: the "Complete view adds N" notes, the event's own and the one on its first chapter's arc ("Shattered Sky: …"),
             each inside its card, the button 24 px or more */
          if (tab === 'list') notes = await pg.page.evaluate(() => [...document.querySelectorAll('#app .evnote')].filter(p => p.getClientRects().length).map(p => {
            const arc = p.closest('.arc').getBoundingClientRect(), b = p.querySelector('button').getBoundingClientRect();
            return [p.textContent, (b.left < arc.left - 0.5 || b.right > arc.right + 0.5 ? 'the button leaves its card; ' : '') +
              (b.height < 24 || b.width < 24 ? 'the button is ' + Math.round(b.width) + ' × ' + Math.round(b.height) + ' px' : '')];
          }));
        }
        t.eq(name + ' @ ' + w + ' px: no horizontal overflow on any tab, everything open', over, []);
        t.eq(name + ' @ ' + w + ' px: all four tabs fully visible in the bar', cut, []);
        t.eq(name + ' @ ' + w + ' px: no control is cut off by a box that clips it', clipped, []);
        t.eq(name + ' @ ' + w + ' px: every Settings row keeps its controls together, beside the label or under it', split, []);
        if (hasDepth) t.eq(name + ' @ ' + w + ' px: the depth chips sit on one line and none is cut off (T-95)', depth, []);
        t.eq(name + ' @ ' + w + ' px: no era text crosses its tab\'s cut or leaves the tab (Pull\'s folder tab)', cutText, []);
        t.eq(name + ' @ ' + w + ' px: no focus ring inside a card is cut by a box that clips it (x frame)', rings, []);
        if (dir === basic().out) t.eq(name + ' @ ' + w + ' px: the placement line (T6) is drawn inside its row, its source button 24 px or more',
                                      placed && placed.length ? placed.filter(Boolean) : ['no placement line drawn'], []);
        if (dir === basic().out) t.eq(name + ' @ ' + w + ' px: both event notes are drawn (T9), inside their cards, their buttons 24 px or more',
                                      notes && notes.slice().sort(), [['Complete view adds 2 issues', ''], ['Shattered Sky: Complete view adds 2 issues', '']].sort());
        t.eq(name + ' @ ' + w + ' px: no page or console errors (L-9)', pg.errors, []);
        await pg.close();
      }
      await srv.close();
    }
    // the folder tab with era names long enough to wrap, at 320 px and on a wide screen (where its cut is widest):
    // every skin, default and the largest text. The real build of the basic fixture with its eras renamed.
    // The same names reach the era selects (Mark era, Mark range, Jump to an era): a select is as wide as its
    // longest option, so every control on the List and in Settings must still fit its box (T7; Green Lantern's
    // "Secret Origin to Agent Orange" cut Mark range off at 320 px, 22 Nov).
    const long = copyFixture('basic', 'long-eras'), lds = readJSON(path.join(long, 'dataset.json'));
    lds.eras.forEach(e => { e.name = e.name + ' and the Long Years of Its Many Crossovers'; e.years = e.years + ', and after'; });
    writeJSON(path.join(long, 'dataset.json'), lds);
    const lb = build(path.join(long, 'dataset.json'), { label: 'long-eras-out' });
    const wide = [], longClip = [], srv = await serve(lb.out);
    let tabs = 0, selects = 0;
    for (const skin of ['signature', 'paper', 'newsprint', 'pull', 'night']) {
      for (const w of [320, 1024]) {
        for (const look of [{}, { textSize: 'l', tap: 'large', dys: true }]) {
          const pg = await open(srv.url, { width: w, reducedMotion: 'reduce', storage: { [FK + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' }, skin }, look)) } });
          await openAll(pg.page);
          const f = await fit(pg.page);
          tabs += await pg.page.evaluate(() => document.querySelectorAll('.era-head .bhead').length);
          const at = skin + ' @' + w + (look.textSize ? ' largest' : '');
          wide.push(...f.cutText.map(x => at + ': ' + x));
          longClip.push(...f.clipped.map(x => at + ', list: ' + x));
          await openSettings(pg.page);
          selects += await pg.page.evaluate(() => document.querySelectorAll('#settings select.erasel').length);
          longClip.push(...(await fit(pg.page)).clipped.map(x => at + ', settings: ' + x));
          await pg.close();
        }
      }
    }
    await srv.close();
    t.eq('era names long enough to wrap, at 320 and 1024 px, in every skin with default and the largest text: no era text crosses its tab\'s cut (' + tabs + ' tabs)',
         lb.status === 0 ? wide : ['the build failed: ' + lb.stderr.slice(-200)], []);
    t.ok('…and Settings offers the era selects with those names (Mark era, Mark range): ' + selects, selects >= 3 * 20);
    t.eq('…and no control on the List or in Settings is cut off by a box that clips it, the era selects included (T7)',
         lb.status === 0 ? longClip : ['the build failed'], []);

    // the pinned header (the x frame; John, 24 Oct): it pins under the tabs, as the reference tracker's, whenever it
    // takes at most 35 % of the screen, and never more; with the largest text on a 320 × 568 phone the tabs pin alone
    const pins = [], psrv = await serve(basic().out);
    let worst = 0;
    for (const skin of ['signature', 'paper', 'newsprint', 'pull', 'night']) {
      for (const [w, h, look] of [[320, 568, {}], [390, 844, {}], [320, 568, { textSize: 'l', tap: 'large', density: 'roomy', dys: true }], [390, 844, { textSize: 'l' }]]) {
        const pg = await open(psrv.url, { width: w, height: h, reducedMotion: 'reduce', storage: { [FK + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' }, skin }, look)) } });
        await openAll(pg.page);
        await pg.page.evaluate(() => window.scrollTo(0, 900));
        await pg.page.waitForTimeout(50);
        const m = await pg.page.evaluate(() => {
          const ph = document.querySelector('#phead'), r = ph.getBoundingClientRect(), st = document.querySelector('#stack').getBoundingClientRect();
          const pinned = getComputedStyle(ph).position === 'sticky' && Math.abs(r.top) < 1;
          return { frame: document.documentElement.getAttribute('data-frame'), y: scrollY, pinned, fits: ph.offsetHeight <= innerHeight * 0.35,
                   share: Math.max(st.bottom, pinned ? r.bottom : 0) / innerHeight };
        });
        const at = skin + ' @' + w + '×' + h + (look.textSize ? ' largest' : '');
        worst = Math.max(worst, m.share);
        if (m.frame !== 'x' || m.y < 800) pins.push(at + ': not on the x frame, scrolled (' + m.frame + ', ' + m.y + ')');
        else if (m.share > 0.35) pins.push(at + ': ' + Math.round(m.share * 100) + ' % of the screen stays pinned');
        else if (m.fits !== m.pinned) pins.push(at + ': the header ' + (m.pinned ? 'pins at more than 35 %' : 'fits in 35 % but doesn\'t pin'));
        await pg.close();
      }
    }
    await psrv.close();
    t.eq('the x frame\'s header pins under the tabs whenever it takes at most 35 % of the screen, never more: every skin at 320 × 568 and 390 × 844, default and the largest text (worst ' +
         Math.round(worst * 100) + ' %)', pins, []);
  } finally { await closeBrowser(); }
};
