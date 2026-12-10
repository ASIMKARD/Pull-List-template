/* The ring colours (T5, John, 8 Dec), drawn in real Chromium.

   1. "Skin default" changes nothing: every :root colour token, in every skin x paper of the basic fixture (x frame) and the
      sig-v9 fixture (v9 frame), resolves exactly as it did before T5 (ref/skin-colours.json, captured from main 42883f2), both
      for a save with no ring in it (v6 and earlier) and for "Skin default" chosen. A self-test: a ring does change them.
   2. A signature that draws its era boxes from --hue and --ef (the era's golden step) follows the ring: on 64 eras, under every
      ring setting, neighbouring eras differ under "One per era", every era is one colour under "One colour", every text in the
      box clears 4.5:1, and the ring moves the colour.
   3. The Ring colour row at 320 px in every skin with the largest text and buttons, and labels at the longest the build allows
      (16 characters): every option inside the row and the screen, none clipped, the row wraps rather than scrolls, no sideways
      scroll on the page, and every option at least 24 x 24 px. 10-sweep checks the row with the fixture's own labels. */
'use strict';
const fs = require('fs'), path = require('path');
const { FIX, build, stress, readJSON, writeJSON, tmpdir, copyFixture } = require('../lib/helpers');
const { serve, open, openSettings, closeBrowser, PAGE_LIB } = require('./lib');
const { capture, FIXTURES, PAPERS } = require('./ref/capture-skin-colours');

const REF = readJSON(path.join(__dirname, 'ref', 'skin-colours.json'));
const SKINS = ['signature', 'paper', 'newsprint', 'pull', 'night'];
const RINGS = ['default', 'red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];
const LARGEST = { textSize: 'l', tap: 'large', density: 'roomy', dys: true };
const seed = (key, s) => ({ [key + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, migrated: { format: 'v2' } }, s)) });

/* every difference between a capture and the reference, over the reference's own tokens */
function drift(got, fixtures) {
  const out = [];
  for (const fx of fixtures) for (const pair of Object.keys(got.colours[fx.id] || {})) {
    const want = REF.colours[fx.id][pair], have = got.colours[fx.id][pair];
    if (!want) { out.push(fx.id + ' ' + pair + ': not in the reference'); continue; }
    for (const k of ['skin'].concat(REF.tokens)) if (have[k] !== want[k]) out.push(fx.id + ' ' + pair + ' ' + k + ': ' + have[k] + ', was ' + want[k]);
  }
  return out;
}

module.exports = async function (t) {
  try {
    // ------------------------------------------------ 1. "Skin default" changes nothing (John, 8 Dec, addition b)
    const pairs = Object.values(REF.colours).reduce((n, f) => n + Object.keys(f).length, 0);
    for (const [label, extra] of [['a save with no ring in it (v6 and earlier)', {}], ['"Skin default" chosen', { ring: 'default' }]]) {
      const got = await capture(FIXTURES, extra);
      const n = Object.values(got.colours).reduce((s, f) => s + Object.keys(f).length, 0);
      const rings = [...new Set([].concat(...Object.values(got.colours).map(f => Object.values(f).map(p => p.ring))))];
      t.eq('Skin default changes nothing, ' + label + ': all ' + REF.tokens.length + ' :root colour tokens in all ' + pairs +
           ' skin × paper pairs of the basic (x frame) and sig-v9 (v9 frame) fixtures draw what they drew before T5 (ref/skin-colours.json, ' +
           REF.captured_from.replace('Pull-List-template ', '') + ')', { pairs: n, rings, drift: drift(got, FIXTURES).slice(0, 12) }, { pairs, rings: ['default'], drift: [] });
    }
    {
      const fx = [{ id: 'basic', key: 'fixture', skins: ['paper', 'night'], papers: ['default'] }];
      const got = await capture(fx, { ring: 'violet' });
      const moved = drift(got, fx).filter(d => / --accent: /.test(d)).length;
      t.eq('self-test: the comparison catches a ring (Heather on Paper and Night moves --accent)', moved, 2);
    }

    // ------------------------------------------------ 2. a signature's era boxes from --hue and --ef, 64 eras, every ring
    {
      const sig = readJSON(path.join(FIX, 'basic', 'dataset.json')).franchise.signature;
      const css = path.join(tmpdir('ring-shades'), 'shades.css');
      fs.writeFileSync(css, ':root[data-skin="signature"] .era-head { background-color: hsl(var(--hue) var(--sat) ' +
        'calc(var(--l-paper) - 8% - 4% * var(--era-split) + 8% * var(--ef) * var(--era-split))); color: var(--ink); }\n');
      const ink = { '--era-years-ink': 'var(--ink)', '--era-stats-ink': 'var(--ink)', '--era-accent-ink': 'var(--ink)', '--era-done-ink': 'var(--ink)' };   // its text in ink, as a real one would
      const b = stress(64, 1, { signature: Object.assign({}, sig, { stylesheet: css, tokens: Object.assign({}, sig.tokens, ink) }), rings: true });
      t.ok('the shades signature builds', b.status === 0, b.stderr);
      const srv = await serve(b.out), fails = [], first = { split: [], mono: [] };
      let worst = 99, efs = null;
      for (const eraHues of ['split', 'mono']) for (const ring of RINGS) {
        const at = eraHues + '/' + ring;
        const pg = await open(srv.url, { width: 390, reducedMotion: 'reduce', storage: seed('big', { skin: 'signature', eraHues, ring }) });
        const r = await pg.page.evaluate(lib => {
          eval('(' + lib + ')')();
          const sel = '.bname, .byears, .bcount, .bleft, .bfinish';
          return { ring: document.documentElement.getAttribute('data-ring'), eras: [...document.querySelectorAll('.era-head')].map(h => {
            const bg = window.__eraBg(h.querySelector('.bname'))[0];
            return { bg: bg.slice(0, 3), ef: getComputedStyle(h).getPropertyValue('--ef').trim(),
                     min: Math.min.apply(null, [...h.querySelectorAll(sel)].map(p => window.__ratio(window.__text(p, bg), bg))) };
          }) };
        }, PAGE_LIB.toString());
        if (r.ring !== ring) fails.push(at + ': the ring is ' + r.ring);
        if (r.eras.length !== 64) fails.push(at + ': ' + r.eras.length + ' era boxes');
        if (pg.errors.length) fails.push(at + ': ' + pg.errors.join(' | '));
        const same = (x, y) => x.bg.every((v, k) => Math.abs(v - y.bg[k]) <= 2);
        if (eraHues === 'split') {
          const twins = r.eras.slice(1).filter((e, i) => same(e, r.eras[i])).length;
          if (twins) fails.push(at + ': ' + twins + ' neighbouring eras share a shade');
          efs = efs || r.eras.map(e => e.ef);
        } else if (!r.eras.every(e => same(e, r.eras[0]))) fails.push(at + ': the eras are not one shade');
        r.eras.forEach((e, i) => { worst = Math.min(worst, e.min); if (e.min < 4.5) fails.push(at + ' era ' + i + ': text ' + e.min.toFixed(2)); });
        first[eraHues].push(r.eras[0] ? r.eras[0].bg.join(',') : '');
        await pg.close();
      }
      t.eq('a signature drawing its era boxes from --hue and --ef, 64 eras × ' + RINGS.length + ' ring settings × one per era and one colour: ' +
           'neighbours differ, one colour is one colour, every text clears 4.5:1 (worst ' + worst.toFixed(2) + ')', fails, []);
      t.eq('…the ring moves the shade: the first era\'s box is a different colour under each of the 8 ring settings, both ways',
           [new Set(first.split).size, new Set(first.mono).size], [8, 8]);
      const want = Array.from({ length: 64 }, (_, e) => String(+((e * 0.381966) % 1).toFixed(6)));
      t.eq('…each era carries its golden step, --ef = frac(index × 0.381966) to 6 places', efs, want);
      srv.close && srv.close();
    }

    // ------------------------------------------------ 3. the Ring colour row at 320 px, every skin, largest text and buttons
    {
      const dir = copyFixture('basic', 'ring-row');
      const ds = readJSON(path.join(dir, 'dataset.json'));
      const LONG = { red: 'Wwwwwwwwwwwwwwww', orange: 'Mmmmmmmmmmmmmmmm', yellow: 'Compassionatenes', green: 'Will', blue: 'Hope', indigo: 'Compassion', violet: 'Avarice' };
      ds.franchise.rings = LONG;
      writeJSON(path.join(dir, 'dataset.json'), ds);
      const b = build(path.join(dir, 'dataset.json'), { label: 'ring-row-out' });
      t.ok('the 16-character labels build', b.status === 0, b.stderr);
      const srv = await serve(b.out), fails = [], wraps = [];
      for (const skin of SKINS) for (const look of [{}, LARGEST]) {
        const at = skin + (look.textSize ? ' largest' : '');
        const pg = await open(srv.url, { width: 320, reducedMotion: 'reduce', storage: seed('fixture', Object.assign({ skin, ring: 'red' }, look)) });
        await openSettings(pg.page);
        const m = await pg.page.evaluate(() => {
          const row = document.querySelector('.rings');
          if (!row) return null;
          const vw = window.innerWidth, rr = row.getBoundingClientRect(), opts = [...row.querySelectorAll('.ring-opt')];
          const clipped = [];
          for (const o of opts) {
            const r = o.getBoundingClientRect(), name = o.getAttribute('aria-label') || o.textContent.trim();
            if (r.left < -0.5 || r.right > vw + 0.5) clipped.push(name + ' leaves the screen');
            if (r.left < rr.left - 0.5 || r.right > rr.right + 0.5) clipped.push(name + ' leaves its row');
            for (let a = o.parentElement; a && a !== document.documentElement; a = a.parentElement) {
              const cs = getComputedStyle(a);
              if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
              const ar = a.getBoundingClientRect();
              if (r.left < ar.left - 0.5 || r.right > ar.right + 0.5 || r.top < ar.top - 0.5 || r.bottom > ar.bottom + 0.5) { clipped.push(name + ' clipped by ' + a.className); break; }
            }
            const label = o.querySelector('.ring-name'), lr = label && label.getBoundingClientRect();
            if (lr && (lr.left < r.left - 0.5 || lr.right > r.right + 0.5)) clipped.push(name + ': its label overflows the button');
            if (r.width < 24 || r.height < 24) clipped.push(name + ' is ' + r.width.toFixed(0) + '×' + r.height.toFixed(0));
          }
          return { n: opts.length, clipped, lines: new Set(opts.map(o => Math.round(o.getBoundingClientRect().top))).size,
                   rowScroll: row.scrollWidth - row.clientWidth, pageScroll: document.documentElement.scrollWidth - vw, skin: document.documentElement.getAttribute('data-skin') };
        });
        if (!m) { fails.push(at + ': no Ring colour row'); await pg.close(); continue; }
        if (m.skin !== skin) fails.push(at + ': the page is in ' + m.skin);
        if (m.n !== 8) fails.push(at + ': ' + m.n + ' options');
        fails.push(...m.clipped.map(c => at + ': ' + c));
        if (m.rowScroll > 0) fails.push(at + ': the row scrolls ' + m.rowScroll + ' px');
        if (m.pageScroll > 0) fails.push(at + ': the page scrolls sideways ' + m.pageScroll + ' px');
        if (pg.errors.length) fails.push(at + ': ' + pg.errors.join(' | '));
        wraps.push(m.lines > 1);
        await pg.close();
      }
      t.eq('the Ring colour row at 320 px with 16-character labels, in every skin with default and the largest text and buttons: every option on screen, in its row, unclipped, ' +
           'its label inside it, at least 24 × 24 px; no sideways scroll in the row or the page', fails, []);
      t.ok('…and it wraps onto more lines rather than scrolling, in every case', wraps.length === SKINS.length * 2 && wraps.every(Boolean), JSON.stringify(wraps));
      srv.close && srv.close();
    }
  } finally {
    await closeBrowser();
  }
};
