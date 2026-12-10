/* The sticky stack, measured (session 4, step 6; F-58, L-1…L-6). The tabs,
   the banner and the mini bar stay pinned together, in every skin; on the x
   frame the header pins too, under them (the reference tracker's; John, 24 Oct).
   What stays on screen is measured into --stack-h, so jumps land below it; bands
   keep their spacing; and a swiped row slides under the card edge, not past it. */
'use strict';
const { basic } = require('../lib/helpers');
const { serve, open, openAll, openSettings, closeBrowser } = require('./lib');

const SKINS = ['signature', 'paper', 'newsprint', 'pull', 'night'];     // the basic fixture's demo signature skin first
const seed = (s) => ({ 'fixture:v3:settings': JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' } }, s)) });
const geo = () => {
  const g = s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, pos: getComputedStyle(e).position }; };
  const x = document.documentElement.getAttribute('data-frame') === 'x', sh = document.querySelector('#stack').offsetHeight;
  return { stack: g('#stack'), tabs: g('#tabs'), banner: g('#pbanner'), mini: g('#mini'), head: g('#phead'), y: scrollY, x,
           h: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stack-h')), sh,
           pinned: x ? Math.max(sh, document.querySelector('#phead').offsetHeight) : sh };
};

module.exports = async function (t) {
  try {
    const srv = await serve(basic().out);
    const pinned = [], under = [], measured = [];
    for (const skin of SKINS) {
      for (const [tab, w] of [['list', 390], ['list', 320], ['settings', 390]]) {
        const pg = await open(srv.url, { width: w, reducedMotion: 'reduce', storage: seed({ skin, banner: true }) });
        if (tab === 'list') await openAll(pg.page); else await openSettings(pg.page);
        await pg.page.evaluate(() => window.scrollTo(0, 700));
        await pg.page.waitForTimeout(50);
        const m = await pg.page.evaluate(geo);
        const at = skin + ' ' + tab + ' @' + w;
        if (m.stack.pos !== 'sticky') pinned.push(at + ': the stack is ' + m.stack.pos);
        if (await pg.page.evaluate(() => document.documentElement.getAttribute('data-skin')) !== skin) pinned.push(at + ': the page is not in that skin');
        if (m.y < 600 || Math.abs(m.tabs.top) >= 1) pinned.push(at + ': tabs at ' + m.tabs.top + ' after scrolling to ' + m.y);
        if (Math.abs(m.banner.top - m.tabs.bottom) >= 2) under.push(at + ': banner ' + (m.banner.top - m.tabs.bottom).toFixed(1) + ' px from the tabs');
        if (Math.abs(m.h - m.pinned) > 0.5) measured.push(at + ': --stack-h ' + m.h + ' vs ' + m.pinned);
        if (m.x && (m.head.pos !== 'sticky' || Math.abs(m.head.top) >= 1 || m.head.bottom < m.tabs.bottom)) pinned.push(at + ': the header is ' + m.head.pos + ' at ' + m.head.top + '…' + m.head.bottom);
        t.eq(at + ': no page errors', pg.errors, []);
        await pg.close();
      }
    }
    t.eq('the stack holding the tabs is sticky and pins them to the top after scrolling, every skin, Checklist and Settings (L-1, L-2); on the x frame the header pins under them', pinned, []);
    t.eq('the banner is pinned directly under the tabs (L-3, L-4)', under, []);
    t.eq('--stack-h is what stays on screen: the stack, or on the x frame the taller of it and the header (F-58)', measured, []);

    // ------------------------------------------------ the tab bar: edge to edge in Pull only (John, 9 Oct)
    const bar = [];
    for (const skin of SKINS) {
      for (const w of [320, 390, 1024]) {
        const pg = await open(srv.url, { width: w, reducedMotion: 'reduce', storage: seed({ skin }) });
        await openAll(pg.page);
        const at = async () => pg.page.evaluate(() => { const nav = document.querySelector('#tabs'), r = nav.getBoundingClientRect(), cs = getComputedStyle(nav);
          const col = document.documentElement.getAttribute('data-frame') === 'x' ? Math.max(0, (innerWidth - 760) / 2) : 0;   // the x frame's 760 px column
          return { left: r.left - col, right: innerWidth - r.right - col, corner: cs.borderTopLeftRadius, vw: innerWidth, sw: document.documentElement.scrollWidth }; });
        const top = await at();
        await pg.page.evaluate(() => window.scrollTo(0, 700));
        await pg.page.waitForTimeout(50);
        const pinnedBar = await at();
        const want = skin === 'pull' ? [0, 0, '0px'] : [16, 16, null];
        for (const [when, m] of [['at the top', top], ['pinned', pinnedBar]]) {
          const got = [Math.round(m.left * 10) / 10, Math.round(m.right * 10) / 10, want[2] === null ? null : m.corner];
          if (got.some((v, i) => v !== want[i]) || m.sw > m.vw) bar.push(skin + ' @' + w + ' ' + when + ': ' + JSON.stringify(got) + (m.sw > m.vw ? ', page ' + m.sw + ' px' : ''));
        }
        await pg.close();
      }
    }
    t.eq('the tab bar runs edge to edge in Pull (square corners) and stays 16 px in every other skin, at 320, 390 and 1024 px, at the top and pinned (John, 9 Oct), across the x frame\'s 760 px column', bar, []);

    // ------------------------------------------------ the mini progress bar under the tabs (F-17) is 3 px, in every skin
    // (session 7: progress.bar's 6 px used to win over it, being more specific)
    const thin = [];
    for (const skin of SKINS) {
      for (const [w, extra] of [[390, {}], [320, { textSize: 'l', tap: 'large' }]]) {
        const pg = await open(srv.url, { width: w, reducedMotion: 'reduce', storage: seed(Object.assign({ skin, mini: true }, extra)) });   // on: the x frame's default is off
        const h = await pg.page.evaluate(() => { const m = document.querySelector('#miniBar'); return m && m.getClientRects().length ? m.getBoundingClientRect().height : null; });
        if (h !== 3) thin.push(skin + ' @' + w + (extra.textSize ? ' largest' : '') + ': ' + h + ' px');
        await pg.close();
      }
    }
    t.eq('the mini progress bar is 3 px tall in every skin, with default and the largest text (F-17)', thin, []);

    // ------------------------------------------------ measured at runtime: it follows the banner
    let pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed({}) });
    const before = await pg.page.evaluate(geo);
    await openSettings(pg.page);
    await pg.page.click('[data-act="pref"][data-k="banner"]');
    await pg.page.waitForTimeout(100);
    const after = await pg.page.evaluate(geo);
    t.ok('turning the banner on grows the stack, and --stack-h follows without a reload', after.sh > before.sh + 10 && Math.abs(after.h - after.pinned) <= 0.5,
         JSON.stringify({ before: [before.h, before.pinned], after: [after.h, after.pinned] }));
    // ------------------------------------------------ jumps land below the stack
    const landing = await pg.page.evaluate(async () => {
      const out = [], stackBottom = () => Math.max(document.querySelector('#stack').getBoundingClientRect().bottom,
        document.documentElement.getAttribute('data-frame') === 'x' ? document.querySelector('#phead').getBoundingClientRect().bottom : 0);   // what is pinned
      document.querySelector('#tab-list').click();
      document.querySelector('[data-act="collapse-all"]').click();
      for (const e of [...document.querySelectorAll('.era')].slice(1).map(x => +x.dataset.e)) {
        window.scrollTo(0, 0);
        const id = window.TRACKER_DATA.ids[window.TRACKER_DATA.issueEra.indexOf(e)];
        window.PullList.jumpToIssue(id);
        await new Promise(r => setTimeout(r, 30));
        const row = document.querySelector('.row[data-id="' + CSS.escape(id) + '"]');
        if (row) out.push(Math.round(row.getBoundingClientRect().top - stackBottom()));
      }
      return out;
    });
    t.ok('jumping to a row lands it below the stack, never under it (' + landing.length + ' jumps)', landing.length >= 3 && landing.every(g => g >= 0), JSON.stringify(landing));
    await pg.close();
    pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed({ banner: true, eraNav: 'chips' }) });
    const eraLanding = await pg.page.evaluate(async () => {
      const out = [];
      for (const chip of [...document.querySelectorAll('#eranav .chip')].slice(1)) {
        window.scrollTo(0, 0);
        chip.click();
        await new Promise(r => setTimeout(r, 30));
        const head = document.querySelector('.era[data-e="' + chip.dataset.e + '"] > .era-head');
        const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;   // the last eras can't scroll to the top
        const pinnedBottom = Math.max(document.querySelector('#stack').getBoundingClientRect().bottom, document.querySelector('#phead').getBoundingClientRect().bottom);   // the x frame pins the header too
        out.push([Math.round(head.getBoundingClientRect().top - pinnedBottom), atEnd]);
      }
      return out;
    });
    t.ok('an era chip scrolls its era to just below the stack, never under it (' + eraLanding.length + ' eras; the page\'s end aside)',
         eraLanding.length >= 3 && eraLanding.every(([g, end]) => g >= 0 && (g <= 16 || end)),
         JSON.stringify(eraLanding));
    await pg.close();

    // ------------------------------------------------ bands: not shifted onto their intro, no big gaps (L-5, L-6)
    const bandFails = [];
    for (const density of ['compact', 'normal', 'roomy']) {
      pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed({ density }) });
      const m = await pg.page.evaluate(() => {
        document.querySelector('[data-act="collapse-all"]').click();
        document.querySelectorAll('.band-head').forEach(h => h.click());
        window.scrollTo(0, 200);
        const bands = [...document.querySelectorAll('.band')];
        return { gaps: bands.slice(0, -1).map((b, i) => Math.round(bands[i + 1].getBoundingClientRect().top - b.getBoundingClientRect().bottom)),
                 intro: bands.map(b => { const i = b.querySelector('.band-intro'), h = b.querySelector('.band-head'); return i ? Math.round(i.getBoundingClientRect().top - h.getBoundingClientRect().bottom) : 0; }) };
      });
      if (m.gaps.some(g => g > 16)) bandFails.push(density + ': gaps ' + m.gaps.join(', '));
      if (m.intro.some(g => g < -1)) bandFails.push(density + ': an intro under its band head ' + m.intro.join(', '));
      await pg.close();
    }
    t.eq('bands sit at most 16 px apart and never on their own intros, in every density (L-5, L-6)', bandFails, []);

    // ------------------------------------------------ a swiped row slides under the card edge
    pg = await open(srv.url, { width: 360, reducedMotion: 'reduce', storage: seed({ swipe: true }) });
    await openAll(pg.page);
    const clip = await pg.page.evaluate(() => {
      const row = document.querySelector('.row:not(.inert)'), arc = row.closest('.arc');
      row.scrollIntoView({ block: 'center' });
      row.dataset.swipe = 'read-go';
      const a = arc.getBoundingClientRect(), r = row.getBoundingClientRect();
      const hit = document.elementFromPoint(a.right + 4, r.top + r.height / 2);
      return { moved: r.right - a.right, hitRow: !!hit && row.contains(hit) };
    });
    t.ok('a row mid-swipe moves past its card\'s edge (28 px), but what pokes out is clipped', clip.moved > 20 && !clip.hitRow, JSON.stringify(clip));
    await pg.close();
    await srv.close();

    // ------------------------------------------------ a signature skin's regions map (Template #6; the Master Chat, 10 Dec)
    // What the pinned stack does when a map reorders the page's top (the tab bar above the header), the list's top (the
    // pinned bar above the tools row) or the header. Every sticky offset is a stick, never a displacement or a gap (the v2
    // lesson, CLAUDE.md): at the top every part sits where the flow puts it, touching the next; scrolling, the second of the
    // page's top slides under the first and never leaves a gap; pinned, the tab bar is at the top, a rearranged header
    // tucks its whole top line under it (the cover between whole parts), an unarranged one pins at 0 as the x frame's, and
    // --stack-h is what stays on screen; jumps land below it.
    const { ALL, buildWith } = require('../lib/arrange');
    const ARR = [['the tab bar above the header', { chrome: { top: ['tabs', 'header'] } }],
                 ['the pinned bar above the tools row', { chrome: { list: ['pins', 'tools'] } }],
                 ['the header rearranged (its figures beside the title)', { header: { row: ['stats'], below: ['bar', 'strapline', 'badge'] } }],
                 ['the tab bar above a rearranged header', { chrome: { top: ['tabs', 'header'] }, header: { row: ['stats'] } }],
                 ['the map that moves every part', ALL]];
    const arrSeed = Object.assign(seed({ banner: true }), { 'fixture:v3:progress': JSON.stringify({ marks: {}, bookmarks: ['fixture-hero-1980-1'] }) });
    const arrGeo = () => {
      const r = el => { const b = el.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, pos: getComputedStyle(el).position }; };
      const head = document.querySelector('#phead'), stack = document.querySelector('#stack'), row = document.querySelector('#phead > .hrow');
      const top = [head, stack].sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
      const list = [document.querySelector('#fpanel'), document.querySelector('#pinbar')].sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
      return { y: scrollY, top: top.map(r), topIds: top.map(e => e.id), list: list.map(r), listIds: list.map(e => e.id), pane: r(document.querySelector('#pane-list')),
               head: r(head), stack: r(stack), row: row ? r(row) : null, headpin: document.documentElement.getAttribute('data-headpin') === '1',
               parts: row ? [row, ...document.querySelector('#phead > .hbelow').children, document.querySelector('#pprog')].filter(e => e.getBoundingClientRect().height)
                 .map(e => [e.className || e.id, e.getBoundingClientRect().top, e.getBoundingClientRect().bottom]) : [],
               h: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stack-h')), listOn: !document.querySelector('#pane-list').hidden };
    };
    const arrFails = [], arrJumps = [];
    let arrViews = 0, tucked = 0;
    for (const [name, map] of ARR) {
      const ab = buildWith(map, 'arr-stack'), asrv = await serve(ab.out);
      for (const [w, h] of [[390, 844], [320, 568]]) {
        for (const tab of ['list', 'settings']) {
          const pg = await open(asrv.url, { width: w, height: h, reducedMotion: 'reduce', storage: arrSeed });
          if (tab === 'list') await openAll(pg.page); else await openSettings(pg.page);
          const at = name + ', ' + tab + ' @' + w + '×' + h;
          for (const d of [0, 10, 40, 120, 300, 700]) {
            await pg.page.evaluate(y => window.scrollTo(0, y), d);
            await pg.page.waitForTimeout(30);
            const m = await pg.page.evaluate(arrGeo);
            const [first, second] = m.top, here = at + ' at ' + Math.round(m.y);
            arrViews++;
            if (m.stack.pos !== 'sticky') arrFails.push(here + ': the stack is ' + m.stack.pos);
            if (!['sticky', 'static'].includes(m.head.pos)) arrFails.push(here + ': the header is ' + m.head.pos + ' (a sticky offset would shift it)');
            if (second.top > first.bottom + 0.5) arrFails.push(here + ': a gap of ' + (second.top - first.bottom).toFixed(1) + ' px between ' + m.topIds.join(' and '));
            if (d === 0) {
              if (Math.abs(first.top) >= 0.5 || Math.abs(second.top - first.bottom) >= 0.5) arrFails.push(here + ': ' + m.topIds.join(', ') + ' not where the flow puts them (' +
                [first.top, first.bottom, second.top].map(v => v.toFixed(1)).join(', ') + ')');
              if (m.listOn) {
                const [a, b2] = m.list;
                if (Math.abs(a.top - m.pane.top) >= 0.5 || Math.abs(b2.top - a.bottom) >= 0.5 || a.pos !== 'static' || b2.pos !== 'static')
                  arrFails.push(here + ': ' + m.listIds.join(', ') + ' not where the flow puts them (' + [m.pane.top, a.top, a.bottom, b2.top].map(v => v.toFixed(1)).join(', ') + '; ' + a.pos + ', ' + b2.pos + ')');
              }
            }
            if (d === 700) {
              if (m.y < 600 || Math.abs(m.stack.top) >= 1) arrFails.push(here + ': the tab bar is at ' + m.stack.top.toFixed(1) + ', not pinned');
              const pinned = m.headpin && m.head.pos === 'sticky';
              if (pinned && m.row) {
                tucked++;
                const cut = m.parts.filter(([, pt, pb]) => pt < m.stack.bottom - 1 && pb > m.stack.bottom + 1);
                if (cut.length) arrFails.push(here + ': the tab bar\'s foot cuts through ' + cut.map(c => c[0]).join(', ') + ' (a part half hidden)');
                if (m.row.bottom > m.stack.bottom + 1) arrFails.push(here + ': the header\'s top line shows under the tab bar');
                if (m.head.top > 0.5) arrFails.push(here + ': the header pins ' + m.head.top.toFixed(1) + ' px down (a displacement)');
              } else if (pinned && Math.abs(m.head.top) >= 1) arrFails.push(here + ': the header pins at ' + m.head.top.toFixed(1) + ', not 0 (the x frame)');
              const want = Math.max(m.stack.bottom, pinned ? m.head.bottom : 0);
              if (Math.abs(m.h - want) > 0.5) arrFails.push(here + ': --stack-h ' + m.h + ' but ' + want.toFixed(1) + ' stays on screen');
            }
          }
          if (tab === 'list' && w === 390) {
            const land = await pg.page.evaluate(async () => {
              const out = [], pinnedBottom = () => Math.max(document.querySelector('#stack').getBoundingClientRect().bottom,
                getComputedStyle(document.querySelector('#phead')).position === 'sticky' ? document.querySelector('#phead').getBoundingClientRect().bottom : 0);
              document.querySelector('[data-act="collapse-all"]').click();
              for (const e of [...document.querySelectorAll('.era')].slice(1).map(x => +x.dataset.e)) {
                window.scrollTo(0, 0);
                const id = window.TRACKER_DATA.ids[window.TRACKER_DATA.issueEra.indexOf(e)];
                window.PullList.jumpToIssue(id);
                await new Promise(r => setTimeout(r, 30));
                const row = document.querySelector('.row[data-id="' + CSS.escape(id) + '"]');
                if (row) out.push(Math.round(row.getBoundingClientRect().top - pinnedBottom()));
              }
              return out;
            });
            if (land.length < 3 || land.some(g => g < 0)) arrJumps.push(name + ': ' + JSON.stringify(land));
          }
          if (pg.errors.length) arrFails.push(at + ': errors ' + pg.errors.join(' | '));
          await pg.close();
        }
      }
      await asrv.close();
    }
    t.eq('under a skin\'s map (Template #6), ' + ARR.length + ' arrangements × 2 phones × Checklist and Settings, scrolled 0 to 700 px (' + arrViews + ' views): ' +
         'every part where the flow puts it at the top, no gap between the header and the tab bar while scrolling, the tab bar pinned, a rearranged header ' +
         'tucking its whole top line under it, and no part of it cut by the tab bar\'s foot (' + tucked + ' views), an unarranged one at 0, and --stack-h what stays on screen', arrFails, []);
    t.ok('…the tuck was measured: a pinned, rearranged header in every arrangement that rearranges it, on the tall phone at least', tucked >= 3 * 2, String(tucked));
    t.eq('…and jumping to a row lands it below what is pinned, never under it, in every arrangement', arrJumps, []);
  } finally { await closeBrowser(); }
};
