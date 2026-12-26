/* The repo's own dataset, measured in real Chromium: the demo in the template,
   a tracker's real data in a tracker built from it (the Absolute pilot, 8 Oct:
   "it all passes on Absolute's own data"). 40-look measures the full fixture;
   this measures what actually ships, in every skin it offers (its signature
   skin first, when it has one):
   - contrast on every paper swatch: each text pair this data puts on screen at
     4.5:1, control outlines at 3:1 (a glyph mark with no outline: its glyph);
   - its era banners, split and one colour: every text on the banner at 4.5:1;
   - both of those under every ring setting too, when the data offers the rings (T5);
   - reachability: every control on every tab, at 390 and 320 px and with the
     largest text and buttons (V-5); the list one era at a time, and whole once (T-X13). */
'use strict';
const { ROOT, ROOT_DATASET, loadData } = require('../lib/helpers');
const { serve, open, openAll, openSettings, reachability, closeBrowser } = require('./lib');

const RF = ROOT_DATASET.franchise, KEY = RF.key;
const SKINS = (RF.signature ? ['signature'] : []).concat(RF.skins || ['paper', 'newsprint', 'pull', 'night']);
const PAPERS = ['default', 'warm', 'grey', 'rose', 'mint', 'sky', 'lilac'];
/* the ring colours, when this data offers them (T5): "Skin default" and the seven; else the skin's own colours alone */
const RINGS = RF.rings ? ['default', 'red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'] : [null];
const withRing = (s, ring) => ring ? Object.assign({ ring }, s) : s;
const where = (a, b, ring) => a + '/' + b + (ring && ring !== 'default' ? '/' + ring : '');
const LARGEST = { textSize: 'l', tap: 'large', density: 'roomy', dys: true };
const seed = s => ({ [KEY + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' } }, s)) });

const TEXT = [['body text on paper', 'body'], ['header title', '.ptitle'], ['header meta', '.pmeta'], ['offline line (x frame)', '.pbadge'], ['header stats', '.pstats'],
  ['Next unread (x frame)', '.fbar .jump'],
  ['card text', '#fsecs .sec-name'], ['soft text on card', '#fshow'], ['link on card', '.fhead .linkbtn'],
  ['pressed chip', '#fsecs .chip[aria-pressed="true"]'], ['unpressed chip', '#fsecs .chip[aria-pressed="false"]'], ['search text', '#q'],
  ['tab', '.tab[aria-selected="false"]'], ['selected tab', '.tab[aria-selected="true"]'], ['band name', '.band-head .bname'],
  ['era intro', '.era-intro'], ['arc name', '.arc-head h3'], ['arc blurb', '.blurb'], ['row title', '.row[data-s="unread"]:not(.inert) .title'],
  ['read row title', '.row[data-s="read"] .title'], ['read mark', '.row[data-s="read"] .mark'], ['subnote', '.subnote'], ['credits', '.credits'],
  ['creator name', '.cname'], ['badge', '.row .b'], ['Settings label', '.slabel'], ['pressed setting', '.segbtn[aria-pressed="true"]'],
  ['Settings summary', '.sec-sum'], ['tool button', '[data-act="expand-all"]']];
const EDGE = [['chip outline', '#fsecs .chip[aria-pressed="false"]', 'borderTopColor'], ['button outline', '[data-act="expand-all"]', 'borderTopColor'],
  ['search outline', '#q', 'borderTopColor'], ['mark outline', '.row[data-s="unread"] .mark', 'borderTopColor'],
  ['selected-tab underline', '.tab[aria-selected="true"]', 'borderBottomColor']];

const PAGE_LIB = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  window.__rgb = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
  window.__bg = el => {
    for (let e = el; e; e = e.parentElement) { const c = window.__rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; }
    return [255, 255, 255, 255];
  };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  window.__ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* the text colour as it lands on bg: its alpha blended in (Pull's years are white at 85 %) */
  window.__text = (el, bg) => { const c = window.__rgb(getComputedStyle(el).color), a = c[3] / 255; return [0, 1, 2].map(i => Math.round(a * c[i] + (1 - a) * bg[i])); };
  /* what is painted behind an era text: an opaque background colour, or a solid last background layer (Pull's
     folder tab paints its colour as linear-gradient(C, C) under the cut) */
  const SOLID_LAYER = /linear-gradient\(((?:oklch|rgba?|hsla?|color)\([^()]*\)), \1\)$/;
  window.__eraBg = el => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e), c = window.__rgb(cs.backgroundColor);
      if (c[3] > 0) return c;
      const m = SOLID_LAYER.exec(cs.backgroundImage);
      if (m && window.__rgb(m[1])[3] > 0) return window.__rgb(m[1]);
    }
    return [255, 255, 255, 255];
  };
};

module.exports = async function (t) {
  const name = KEY + ' (the repo\'s own dataset)';
  try {
    const srv = await serve(ROOT);

    // ------------------------------------------------ contrast: every skin it offers × every paper
    const fails = [], measured = new Set();
    let worst = { r: 99 };
    for (const skin of SKINS) {
      for (const paper of PAPERS) for (const ring of RINGS) {
        const at = where(skin, paper, ring);
        const pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed(withRing({ skin, paper }, ring)) });
        await openAll(pg.page);
        await openSettings(pg.page);
        await pg.page.click('#tab-list');
        const r = await pg.page.evaluate(([lib, TEXT, EDGE]) => {
          eval('(' + lib + ')')();
          const mark = document.querySelector('.row:not(.inert) .mark');
          mark.click(); mark.click();                                   // unread → reading → read
          const out = [];
          for (const [what, sel] of TEXT) {
            const el = [...document.querySelectorAll(sel)].find(e => !e.closest('[hidden]'));
            if (el) { const bg = window.__bg(el); out.push([what, window.__ratio(window.__text(el, bg), bg), 4.5]); }
          }
          for (const [what, sel, prop] of EDGE) {
            const el = [...document.querySelectorAll(sel)].find(e => !e.closest('[hidden]'));
            if (!el) continue;
            /* a glyph mark (a signature decoration, session 6): when the outline is
               invisible and the control draws a glyph, the glyph is what shows the
               control and its state (WCAG 1.4.11), so the glyph clears 3:1 */
            const cs = getComputedStyle(el), side = prop.replace(/Color$/, ''), g = getComputedStyle(el, '::after');
            const noLine = parseFloat(cs[side + 'Width']) === 0 || cs[side + 'Style'] === 'none' || window.__rgb(cs[prop])[3] === 0;
            const glyph = g.content && g.content !== 'none' && g.content !== 'normal' && /"[^"]*\S[^"]*"/.test(g.content);
            out.push([what, noLine && glyph ? window.__ratio(window.__rgb(g.color), window.__bg(el)) : window.__ratio(window.__rgb(cs[prop]), window.__bg(el.parentElement)), 3]);
          }
          return { out, skin: document.documentElement.getAttribute('data-skin'), ring: document.documentElement.getAttribute('data-ring') };
        }, [PAGE_LIB.toString(), TEXT, EDGE]);
        for (const [what, ratio, need] of r.out) {
          measured.add(what);
          if (ratio < need) fails.push(at + ': ' + what + ' ' + ratio.toFixed(2) + ' < ' + need);
          if (need === 4.5 && ratio < worst.r) worst = { r: ratio, at: at + ' ' + what };
        }
        if (r.skin !== skin) fails.push(at + ': the page is in ' + r.skin);
        if (ring && r.ring !== ring) fails.push(at + ': the ring is ' + r.ring);
        if (pg.errors.length) fails.push(at + ': errors ' + pg.errors.join(' | '));
        await pg.close();
      }
    }
    t.eq(name + ': contrast in ' + SKINS.join(', ') + ' × ' + PAPERS.length + ' papers' + (RF.rings ? ' × ' + RINGS.length + ' ring settings (T5)' : '') + ', ' + measured.size + ' pairs this data shows (worst text ' +
         worst.r.toFixed(2) + ', ' + worst.at + ')', fails, []);
    t.ok('…which measures most of them: at least 18 of the ' + (TEXT.length + EDGE.length) + ' pairs, every outline among them',
         measured.size >= 18 && EDGE.every(([w]) => measured.has(w)), [...measured].join(', '));

    // ------------------------------------------------ its era banners, split and one colour
    const eraFails = [], RD = loadData(ROOT);
    let banners = 0, flaggedSeen = 0;
    for (const skin of SKINS) {
      for (const eraHues of ['split', 'mono']) for (const ring of RINGS) {
        const at = where(skin, eraHues, ring);
        const pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed(withRing({ skin, eraHues }, ring)) });
        const r = await pg.page.evaluate(lib => {
          eval('(' + lib + ')')();
          return [...document.querySelectorAll('.era-head')].map(h => {
            const parts = [...h.querySelectorAll('.bname, .byears, .bcount, .bleft, .bfinish, .bdone, .buntimed, .bfiltered')];
            return parts.map(p => { const bg = window.__eraBg(p); return [p.className, window.__ratio(window.__text(p, bg), bg), !!p.closest('.bfoot')]; });
          });
        }, PAGE_LIB.toString());
        banners += r.length;
        r.forEach((parts, i) => parts.forEach(([cls, ratio, onStrip]) => {
          /* a tracker colour under 4.5:1 is drawn as given in Pull (John, 12 Oct): it must measure exactly what the build reported */
          const c = RD.eras[i].colour, want = c && (onStrip ? c.stripWhite : cls === 'byears' ? c.years : c.white);
          if (skin === 'pull' && eraHues === 'split' && c && want < 4.5) { if (Math.abs(ratio - want) > 0.01) eraFails.push(at + ' era ' + i + ' .' + cls + ': ' + ratio.toFixed(3) + ', the build reported ' + want); flaggedSeen++; }
          else if (ratio < 4.5) eraFails.push(at + ' era ' + i + ' .' + cls + ': ' + ratio.toFixed(2));
        }));
        await pg.close();
      }
    }
    t.eq(name + ': every text on its ' + ROOT_DATASET.eras.length + ' era banners clears 4.5:1 in every skin, split and one colour' + (RF.rings ? ', every ring setting' : '') + ' (' + banners + ' banners)', eraFails, []);
    t.ok('…every era measured in every case', banners === ROOT_DATASET.eras.length * SKINS.length * 2 * RINGS.length, String(banners));
    const flaggedEras = RD.eras.filter(e => e.colour && Math.min(e.colour.white, e.colour.years, e.colour.stripWhite) < 4.5).map(e => e.id);
    t.ok('…a tracker colour under 4.5:1 (' + (flaggedEras.join(', ') || 'none here') + ') is the only exception, in Pull, and measures what the build reported',
         flaggedEras.length === 0 || (SKINS.includes('pull') && flaggedSeen > 0), String(flaggedSeen));

    // ------------------------------------------------ reachability: every control, every skin it offers (V-5)
    /* The list one era at a time (T-X13; X-Men Code #1, S5-D5): after Expand all, each era open on its own in turn,
       every other era closed, in every skin and size; and once with every era open, in the first skin at 390 px. A
       hit test costs more the bigger the page (about 5 ms on X-Men's 6,109 rows, at any point), so with every era open
       in every skin and size the sweep grew faster than the rows squared. One era at a time, every control is still
       checked: the controls in the era bodies, counted over the passes, are the controls in them with every era open. */
    const unreachable = [], short = [];
    let counted = 0, eraPasses = 0;
    const listControls = (page, only) => page.evaluate(only => {
      const live = el => !el.closest('[hidden]') && !el.closest('[inert]');
      const inBody = [...document.querySelectorAll('.era > [id^="era-body-"]')].map(b => ({
        e: b.id.slice(9), n: [...b.querySelectorAll('button, a[href], input, select, textarea')].filter(live).length }));
      return only === undefined ? inBody.reduce((a, b) => a + b.n, 0)
        : { own: (inBody.find(b => b.e === only) || { n: 0 }).n, others: inBody.filter(b => b.e !== only).reduce((a, b) => a + b.n, 0) };
    }, only);
    const eraAlone = (page, e) => page.evaluate(e => {
      for (const era of document.querySelectorAll('.era')) {
        const h = era.querySelector(':scope > .era-head');
        if (h && (h.getAttribute('aria-expanded') === 'true') !== (era.dataset.e === e)) h.click();
      }
    }, e);
    for (const skin of SKINS) {
      for (const [w, extra] of [[390, {}], [320, {}], [320, LARGEST]]) {
        const at = skin + ' @' + w + (extra.tap ? ' largest' : '');
        const pg = await open(srv.url, { width: w, reducedMotion: 'reduce', storage: seed(Object.assign({ skin }, extra)) });
        for (const tab of ['list', 'reading', 'reviews', 'settings']) {
          if (tab === 'list') {
            await openAll(pg.page);
            if (skin === SKINS[0] && w === 390) {          // the whole list open, once
              const r = await reachability(pg.page);
              counted += r.n;
              r.bad.forEach(x => unreachable.push(at + ' list, every era open: ' + x));
            }
            const all = await listControls(pg.page);
            const eras = await pg.page.evaluate(() => [...document.querySelectorAll('.era')].map(e => e.dataset.e));
            let seen = 0;
            for (const e of eras) {
              await eraAlone(pg.page, e);
              const c = await listControls(pg.page, e);
              if (c.others) short.push(at + ' era ' + e + ': ' + c.others + ' controls of other eras still showing');
              const r = await reachability(pg.page);
              counted += r.n; seen += c.own; eraPasses++;
              r.bad.forEach(x => unreachable.push(at + ' list, era ' + e + ' alone: ' + x));
            }
            if (!all) short.push(at + ': no controls found in the era bodies (.era > [id^="era-body-"])');
            if (seen !== all) short.push(at + ': ' + seen + ' of the list\'s ' + all + ' controls checked one era at a time');
            continue;
          }
          if (tab === 'settings') await openSettings(pg.page);
          else await pg.page.click('#tab-' + tab);
          const r = await reachability(pg.page);
          counted += r.n;
          r.bad.forEach(x => unreachable.push(at + ' ' + tab + ': ' + x));
        }
        if (pg.errors.length) unreachable.push(at + ': errors ' + pg.errors.join(' | '));
        await pg.close();
      }
    }
    t.eq(name + ': every control on every tab is reachable in every skin it offers, at 390 and 320 px, and with the largest text and buttons; the list one era at a time, and whole in ' +
         SKINS[0] + ' at 390 px (T-X13; ' + counted + ' checked, ' + eraPasses + ' era passes)', unreachable.slice(0, 20), []);
    t.eq('…one era at a time checks every control on the list: each era alone shows none of another\'s, and the passes add up to the list with every era open',
         short.slice(0, 20), []);
    await srv.close();
  } finally { await closeBrowser(); }
};
