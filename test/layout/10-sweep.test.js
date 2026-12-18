/* The 320 px sweep (session 3's lesson, L-9): every tab, with everything open,
   at 320, 360 and 390 px, on four datasets, the full fixture and the repo's own
   dataset (the demo, or a tracker's real data) in every skin it offers and with
   large text and large buttons. No horizontal overflow, all four tabs
   fully visible in the bar, no page or console errors. Real fonts.

   Buttons fit (John's phone, 5 Oct): page overflow alone missed a depth chip
   cut off inside its own scrolling row, and Settings rows that left one chip
   beside the label and dropped the rest under it. So every control is also
   checked against every box that clips it, every Settings row keeps its
   controls together, and the depth chips stay on one line (T-95).

   Text fits too (Green Lantern's legend, 11 Dec): a legend line with an address that can't break pushed the legend past
   its Settings section, which cut it off at 320 px. Every line of text on every tab is checked against every box that
   clips it, and a legend with such a line is swept on purpose. */
'use strict';
const path = require('path');
const { ROOT, FIX, ROOT_DATASET, IS_TEMPLATE, build, basic, mixed, copyFixture, readJSON, writeJSON, pubEra } = require('../lib/helpers');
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
  // the legend (11 Dec): a line holding an address that can't break, as Green Lantern's did
  const legendDir = copyFixture('basic', 'sweep-long-legend'), legendDs = readJSON(path.join(legendDir, 'dataset.json'));
  legendDs.legend = (legendDs.legend || []).concat([{ term: 'Another Line Entirely', meaning: 'in the other tracker (example.github.io/another-tracker-name/), not here' }]);
  writeJSON(path.join(legendDir, 'dataset.json'), legendDs);
  const longLegend = build(path.join(legendDir, 'dataset.json'), { label: 'sweep-long-legend-out' });
  const FK = 'fixture', RF = ROOT_DATASET.franchise, RK = RF.key, rn = IS_TEMPLATE ? 'starter' : RK;
  // the root opens in its signature skin if it has one, else the first it offers; then every other skin it offers
  const rootSkins = (RF.skins || ['paper', 'newsprint', 'pull', 'night']).filter((s, i) => RF.signature || i > 0);
  const sets = [['basic', basic().out], ['mixed', mixed().out], ['minimal', minimal.out], [rn, ROOT]]
    .concat(['paper', 'newsprint', 'pull', 'night'].map(skin => ['basic in ' + skin, basic().out, { skin }, FK]))   // 'basic' itself opens in its signature skin
    .concat([['basic, large text and buttons', basic().out, { textSize: 'l', tap: 'large' }, FK]])
    .concat([['basic, the signature skin with Paper off (T10)', noPaper.out, { skin: 'signature', paper: 'rose' }, FK],
             ['basic, the signature skin with Paper off, large text and buttons', noPaper.out, { skin: 'signature', paper: 'rose', textSize: 'l', tap: 'large' }, FK]])
    // T-X2: Publication order with rows drawn in their publication eras (a flashback, a placed row, an event's chapter, ALT rows)
    .concat([['basic with publication eras, in Publication order', pubEra().out, { order: 'publication' }, FK],
             ['basic with publication eras, in Publication order, large text and buttons', pubEra().out, { order: 'publication', textSize: 'l', tap: 'large' }, FK]])
    .concat([['basic, a legend line with an address that can\'t break', longLegend.out, null, FK],
             ['basic, a legend line with an address that can\'t break, large text and buttons', longLegend.out, { textSize: 'l', tap: 'large' }, FK]])
    .concat(rootSkins.map(skin => [rn + ' in ' + skin, ROOT, { skin }, RK]))
    .concat([[rn + ', large text and buttons', ROOT, { textSize: 'l', tap: 'large' }, RK]]);
  let ellipsed = 0;
  try {
    t.ok('the legend fixture builds (a line with an address that can\'t break)', longLegend.status === 0, longLegend.stderr.slice(-200));
    t.ok('the publication-eras fixture builds, with rows that Publication order draws in other eras (T-X2)', pubEra().status === 0 &&
         (pubEra().report.publicationEras || []).length === 8);
    for (const [name, dir, look, key] of sets) {
      const srv = await serve(dir);
      for (const w of WIDTHS) {
        const storage = look ? { [key + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' } }, look)) } : undefined;
        const pg = await open(srv.url, { width: w, reducedMotion: 'reduce', storage });
        const over = [], cut = [], clipped = [], split = [], depth = [], cutText = [], rings = [], textCut = [];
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
          textCut.push(...f.textCut.map(x => tab + ': ' + x));
          ellipsed += f.ellipsis.length;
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
        t.eq(name + ' @ ' + w + ' px: no text is cut off by a box that clips it (the legend, 11 Dec)', textCut, []);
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
    t.ok('…lines a box ends with "…" on purpose (text-overflow: ellipsis) are counted apart, not as cut: ' + ellipsed, true);
    // the folder tab with era names long enough to wrap, at 320 px and on a wide screen (where its cut is widest):
    // every skin, default and the largest text. The real build of the basic fixture with its eras renamed.
    // The same names reach the era selects (Mark era, Mark range, Jump to an era): a select is as wide as its
    // longest option, so every control on the List and in Settings must still fit its box (T7; Green Lantern's
    // "Secret Origin to Agent Orange" cut Mark range off at 320 px, 22 Nov).
    const long = copyFixture('basic', 'long-eras'), lds = readJSON(path.join(long, 'dataset.json'));
    lds.eras.forEach(e => { e.name = e.name + ' and the Long Years of Its Many Crossovers'; e.years = e.years + ', and after'; });
    writeJSON(path.join(long, 'dataset.json'), lds);
    const lb = build(path.join(long, 'dataset.json'), { label: 'long-eras-out' });
    const wide = [], longClip = [], longText = [], srv = await serve(lb.out);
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
          longText.push(...f.textCut.map(x => at + ', list: ' + x));
          await openSettings(pg.page);
          selects += await pg.page.evaluate(() => document.querySelectorAll('#settings select.erasel').length);
          const fs = await fit(pg.page);
          longClip.push(...fs.clipped.map(x => at + ', settings: ' + x));
          longText.push(...fs.textCut.map(x => at + ', settings: ' + x));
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
    t.eq('…and no text on the List or in Settings is cut off by a box that clips it (the legend, 11 Dec)',
         lb.status === 0 ? longText : ['the build failed'], []);

    // An open arc card shows its whole name (John, 12 Dec): the x frame's card ends a long name with "…" on one line while
    // it is closed, as before; open, the name wraps in full, and nothing else on the card moves. The basic fixture with its
    // arcs renamed long, every skin, at 320 px with default and the largest text, and at 390 px. Each card is opened by its
    // own head, checked, and shut again.
    const arcDir = copyFixture('basic', 'sweep-long-arcs'), ads = readJSON(path.join(arcDir, 'dataset.json'));
    ads.arcs.forEach(a => { a.name = a.name + ' and the Long Road Through Its Many Crossovers'; });
    writeJSON(path.join(arcDir, 'dataset.json'), ads);
    const ab = build(path.join(arcDir, 'dataset.json'), { label: 'sweep-long-arcs-out' });
    const shut = [], whole = [], still = [], back = [], asrv = await serve(ab.out);
    let cardsSeen = 0, wrapped = 0, ellipsed1 = 0;
    for (const skin of ['signature', 'paper', 'newsprint', 'pull', 'night']) {
      for (const [w, look] of [[320, {}], [320, { textSize: 'l', tap: 'large', density: 'roomy', dys: true }], [390, {}]]) {
        const at = skin + ' @' + w + (look.textSize ? ' largest' : '');
        const pg = await open(asrv.url, { width: w, reducedMotion: 'reduce', storage: { [FK + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' }, skin }, look)) } });
        const r = await pg.page.evaluate(async () => {
          const raf = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
          document.querySelector('#tab-list').click();
          let h, n = 0;
          while ((h = document.querySelector('.band-head[aria-expanded="false"], .era-head[aria-expanded="false"]')) && n++ < 40) h.click();
          await raf();
          const lines = el => { const g = document.createRange(), tops = new Set(); g.selectNodeContents(el); for (const q of g.getClientRects()) if (q.width) tops.add(Math.round(q.top)); return tops.size; };
          const parts = c => ['.arc-tab', '.arc-frac', '.info-btn', '.arc-chev'].map(s => { const e = c.querySelector('.arc-head > ' + s); if (!e) return null; const q = e.getBoundingClientRect(), k = c.getBoundingClientRect(); return [s, q.left - k.left, q.top - k.top]; }).filter(Boolean);
          const closed = card => { const nm = card.querySelector('.arc-name'), cs = getComputedStyle(nm), bad = [];
            if (cs.whiteSpace !== 'nowrap' || cs.textOverflow !== 'ellipsis') bad.push('not one line with "…" (' + cs.whiteSpace + ', ' + cs.textOverflow + ')');
            if (lines(nm) !== 1) bad.push(lines(nm) + ' lines');
            if (card.style.getPropertyValue('--arc-lift')) bad.push('still lifted');
            return bad; };
          const out = { cards: 0, shut: [], whole: [], still: [], back: [], wrapped: 0, ellipsed: 0 };
          const cards = [...document.querySelectorAll('.arc.card')].filter(c => c.getClientRects().length);
          out.cards = cards.length;
          for (const card of cards) {
            const name = '"' + card.querySelector('.arc-name').textContent.slice(0, 20) + '…"', nm = card.querySelector('.arc-name');
            out.shut.push(...closed(card).map(x => name + ' closed: ' + x));
            if (nm.scrollWidth > nm.clientWidth + 0.5) out.ellipsed++;
            card.querySelector('.arc-toggle').click();
            await raf();
            const k = card.getBoundingClientRect();
            if (nm.scrollWidth > nm.clientWidth + 0.5) out.whole.push(name + ' open: ' + (nm.scrollWidth - nm.clientWidth) + ' px of its name hidden');
            if (getComputedStyle(nm).whiteSpace === 'nowrap') out.whole.push(name + ' open: still on one line');
            const g = document.createRange(); g.selectNodeContents(nm);
            for (const q of g.getClientRects()) if (q.width && (q.left < k.left - 0.5 || q.right > k.right + 0.5)) { out.whole.push(name + ' open: a line of it leaves the card'); break; }
            if (lines(nm) > 1) out.wrapped++;
            // nothing else moves: the same open card with its name forced back onto one line puts the rest where it was
            const full = parts(card);
            nm.style.whiteSpace = 'nowrap'; await raf();
            const one = parts(card);
            nm.style.whiteSpace = ''; await raf();
            full.forEach((p, j) => { const d = Math.max(Math.abs(p[1] - one[j][1]), Math.abs(p[2] - one[j][2])); if (d > 0.5) out.still.push(name + ' open: ' + p[0] + ' moved ' + d.toFixed(1) + ' px'); });
            card.querySelector('.arc-toggle').click();
            await raf();
            out.back.push(...closed(card).map(x => name + ' shut again: ' + x));
          }
          return out;
        });
        cardsSeen += r.cards; wrapped += r.wrapped; ellipsed1 += r.ellipsed;
        shut.push(...r.shut.map(x => at + ': ' + x)); whole.push(...r.whole.map(x => at + ': ' + x));
        still.push(...r.still.map(x => at + ': ' + x)); back.push(...r.back.map(x => at + ': ' + x));
        if (pg.errors.length) whole.push(at + ': ' + pg.errors.join(' | '));
        await pg.close();
      }
    }
    await asrv.close();
    t.ok('long arc names: the build, and ' + cardsSeen + ' cards in 5 skins × 3 views, ' + ellipsed1 + ' of them ending in "…" while closed',
         ab.status === 0 && cardsSeen >= 15 * 4 && ellipsed1 >= 15 * 4, ab.status === 0 ? String(cardsSeen) : ab.stderr.slice(-200));
    t.eq('…a closed card is unchanged: its name on one line, ended with "…", nothing lifted', shut, []);
    t.eq('…an open card shows its whole name: never cut off or ended with "…", and inside the card (' + wrapped + ' wrapped)', whole, []);
    t.ok('…(and the names do wrap: ' + wrapped + ' open cards over two or more lines)', wrapped >= 15 * 4);
    t.eq('…and nothing else on an open card moves: its stripe, fraction, info button and chevron where they are with the name on one line', still, []);
    t.eq('…and shut again, each card is back to one line with "…"', back, []);

    // …and while a card stays open, the page changes under it (the Master Chat, 12 Dec): a card with a two-line name opened at
    // 390 px, then the text size switched to Large, the screen narrowed to 320 px, and the skin switched, each by its own
    // control, the card never shut. After each step its count, ⓘ and chevron are exactly where a shut card has them (the card
    // cloned and shut beside it; centres, as the open chevron is turned) and its name is cut off nowhere: the name re-counted
    // while open (app.js liftCard's ResizeObserver), not only when the card opened.
    const live = [], lsrv = await serve(ab.out);
    const lpg = await open(lsrv.url, { width: 390, height: 844, reducedMotion: 'reduce', storage: { [FK + ':v3:settings']: JSON.stringify({ v: 3, migrated: { format: 'v2' }, skin: 'signature' }) } });
    const settle = () => lpg.page.evaluate(() => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 120)))));
    const liveKey = await lpg.page.evaluate(async () => {
      const raf = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
      let h, n = 0;
      while ((h = document.querySelector('.band-head[aria-expanded="false"], .era-head[aria-expanded="false"]')) && n++ < 40) h.click();
      await raf();
      const lines = el => { const g = document.createRange(), tops = new Set(); g.selectNodeContents(el); for (const q of g.getClientRects()) if (q.width) tops.add(Math.round(q.top)); return tops.size; };
      for (const card of document.querySelectorAll('.arc.card')) {
        card.querySelector('.arc-toggle').click(); await raf();
        if (lines(card.querySelector('.arc-name')) === 2) return card.dataset.k;
        card.querySelector('.arc-toggle').click(); await raf();
      }
      return null;
    });
    const liveCheck = async step => {
      await settle();
      const r = await lpg.page.evaluate(k => {
        const card = [...document.querySelectorAll('.arc.card')].find(c => c.dataset.k === k);
        if (!card || !card.classList.contains('open')) return ['the card is not open'];
        const bad = [], nm = card.querySelector('.arc-name'), kr = card.getBoundingClientRect();
        if (nm.scrollWidth > nm.clientWidth + 0.5) bad.push((nm.scrollWidth - nm.clientWidth) + ' px of the name hidden');
        const g = document.createRange(); g.selectNodeContents(nm);
        for (const q of g.getClientRects()) if (q.width && (q.left < kr.left - 0.5 || q.right > kr.right + 0.5)) { bad.push('a line of the name leaves the card'); break; }
        const twin = card.cloneNode(true);           // a shut card, beside it, the same width and the same skin
        twin.classList.remove('open'); twin.style.removeProperty('--arc-lift'); twin.querySelector('.arc-body').hidden = true;
        card.after(twin);
        const at = c => { const hd = c.querySelector('.arc-head').getBoundingClientRect();
          return ['.arc-frac', '.info-btn', '.arc-chev'].map(s => { const e = c.querySelector('.arc-head > ' + s); if (!e) return [s, null];
            const q = e.getBoundingClientRect(); return [s, [q.left + q.width / 2 - hd.left, q.top + q.height / 2 - hd.top]]; }); };
        const mine = at(card), shut = at(twin);
        twin.remove();
        mine.forEach(([s, p], j) => { const o = shut[j][1];
          if (!p || !o) { bad.push(s + ' missing'); return; }
          const d = Math.max(Math.abs(p[0] - o[0]), Math.abs(p[1] - o[1]));
          if (d > 0.5) bad.push(s + ' ' + d.toFixed(1) + ' px from where a shut card has it'); });
        return bad;
      }, liveKey);
      live.push(...r.map(x => step + ': ' + x));
    };
    if (!liveKey) live.push('no card with a two-line name at 390 px');
    else {
      await liveCheck('opened at 390 px');
      const look = async (k, v) => { await openSettings(lpg.page); await lpg.page.click('[data-act="look"][data-k="' + k + '"][data-v="' + v + '"]'); await lpg.page.click('#tab-list'); };
      await look('textSize', 'l');
      await liveCheck('text size Large');
      await lpg.page.setViewportSize({ width: 320, height: 844 });
      await liveCheck('then 320 px');
      await look('skin', 'paper');
      await liveCheck('then the Paper skin');
      const still = await lpg.page.evaluate(k => { const c = [...document.querySelectorAll('.arc.card')].find(x => x.dataset.k === k);
        return [document.documentElement.getAttribute('data-text'), document.documentElement.getAttribute('data-skin'), c && c.classList.contains('open')]; }, liveKey);
      if (still.join() !== 'l,paper,true') live.push('the steps didn\'t all take: text ' + still[0] + ', skin ' + still[1] + ', card open ' + still[2]);
    }
    live.push(...lpg.errors.map(e => 'error: ' + e));
    await lpg.close(); await lsrv.close();
    t.eq('…and while a card stays open (text size Large, then 320 px, then another skin): its count, ⓘ and chevron stay where a shut card has them, and its name is cut off nowhere', live, []);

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
