/* Real-browser layout harness (session 4, step 3). jsdom has no layout engine,
   so anything about size, overlap, scrolling, fonts or motion is measured here
   in real Chromium, never reasoned about (CLAUDE.md).

     npm run test:layout          # = HARNESS_SUITES=test/layout node test/run.js

   The same runner as the jsdom harness: any failure, any crash or zero
   assertions fails the run. No browser is a crash with a clear message, never
   a silent skip. */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { ROOT } = require('../lib/helpers');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
                '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };

/* Chromium: CHROMIUM_PATH if set, else Playwright's own (PLAYWRIGHT_BROWSERS_PATH
   in cloud sessions, the CI install otherwise), else /opt/pw-browsers/chromium.
   Text is drawn without hinting everywhere: CI's runner hints fully by default,
   which rounds every glyph to whole pixels, so text-sized boxes measured in a
   session (47-frame-v9's references) moved by a pixel or two there (28 Oct). */
let browserP = null;
function browser() {
  if (browserP) return browserP;
  const { chromium } = require('playwright-core');
  const tries = [];
  if (process.env.CHROMIUM_PATH) tries.push(process.env.CHROMIUM_PATH);
  tries.push(undefined);
  if (fs.existsSync('/opt/pw-browsers/chromium')) tries.push('/opt/pw-browsers/chromium');
  browserP = (async () => {
    const errs = [];
    for (const executablePath of tries) {
      try { return await chromium.launch({ executablePath, args: ['--font-render-hinting=none'] }); } catch (e) { errs.push((executablePath || 'playwright default') + ': ' + e.message.split('\n')[0]); }
    }
    throw new Error('No Chromium available for the layout suite, so nothing visual was checked. Tried ' + errs.join(' | '));
  })();
  return browserP;
}
async function closeBrowser() { if (browserP) { const b = await browserP.catch(() => null); browserP = null; if (b) await b.close(); } }

/* Serve the repo root over http://localhost (cssRules throws on file://), with a
   build's generated files (data.js, sw.js, manifest.json) swapped in.
   override(path, text) serves different content for one path (a deploy);
   down(true) drops every request, so even the service worker's own fetches
   fail (Playwright's setOffline doesn't reach the worker); delay(test, ms)
   holds back the paths a test matches (a slow network for one file).
   { pages: true } sends GitHub Pages' caching headers: max-age=600, an ETag
   and Last-Modified, and 304 for a matching If-None-Match, so the browser's
   HTTP cache holds the previous deploy the way a phone's does. */
function serve(dataDir, opts) {
  opts = opts || {};
  const overrides = {}, delays = [];
  let isDown = false;
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      if (isDown) { req.socket.destroy(); return; }
      let f = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (f === '/') f = '/index.html';
      const hold = delays.filter(x => x[0](f)).reduce((m, x) => Math.max(m, x[1]), 0);
      if (hold) { setTimeout(send, hold); return; }
      send();
      function send() {
      if (overrides[f] !== undefined) return reply(TYPES[path.extname(f)] || 'text/plain', Buffer.from(overrides[f]));
      const gen = ['/data.js', '/sw.js', '/manifest.json'].includes(f) && dataDir && fs.existsSync(path.join(dataDir, f));
      const p = gen ? path.join(dataDir, f) : path.join(ROOT, f);
      if (!p.startsWith(ROOT) && !gen) { res.writeHead(403); return res.end(); }
      if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
      reply(TYPES[path.extname(p)] || 'application/octet-stream', fs.readFileSync(p));
      }
      function reply(type, body) {
        if (!opts.pages) { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); return res.end(body); }
        const etag = '"' + require('crypto').createHash('sha1').update(body).digest('hex').slice(0, 16) + '"';
        const h = { 'content-type': type, 'cache-control': 'max-age=600', etag, 'last-modified': 'Thu, 08 Oct 2026 09:00:00 GMT' };
        if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
        res.writeHead(200, h); res.end(body);
      }
    });
    server.listen(0, '127.0.0.1', () => resolve({ url: 'http://localhost:' + server.address().port + '/', close: () => new Promise(r => server.close(r)),
      override: (p, text) => { overrides[p] = text; }, down: v => { isDown = !!v; },
      delay: (test, ms) => { delays.push([typeof test === 'string' ? f => f === test : f => test.test(f), ms]); }, undelay: () => { delays.length = 0; }, file: p => fs.readFileSync(p === '/sw.js' || p === '/data.js' ? path.join(dataDir, p) : path.join(ROOT, p), 'utf8') }));
  });
}

/* A page at a width, with storage seeded BEFORE load (CLAUDE.md: writing it
   while the page is open is overwritten by the pagehide flush). Collects page
   errors and console errors (L-9). `at` (an ISO date-time) pins the page's
   clock: Date and Date.now read it, timers still run (Playwright's
   clock.setFixedTime). A measurement compared with a recorded reference pins it
   to the reference's day, because the page draws dates (finish by …). */
async function open(url, opts) {
  opts = opts || {};
  const b = await browser();
  const ctx = await b.newContext({ viewport: { width: opts.width || 390, height: opts.height || 800 },
                                   reducedMotion: opts.reducedMotion || 'no-preference' });
  if (opts.at) await ctx.clock.setFixedTime(new Date(opts.at));
  if (opts.storage) {
    await ctx.addInitScript(s => { if (!sessionStorage.getItem('__seeded')) { for (const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } }, opts.storage);
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return { page, ctx, errors, close: () => ctx.close() };
}

/* Open things the way a person does: tap each closed head. */
async function openAll(page) {
  await page.evaluate(() => {
    const tap = sel => { let h, n = 0; while ((h = document.querySelector(sel)) && n++ < 30) h.click(); };
    document.querySelector('#tab-list').click();
    const p = document.querySelector('[data-act="panel"]');
    if (p.getAttribute('aria-expanded') !== 'true') p.click();
    tap('#fsecs .sec-head[aria-expanded="false"]');
    document.querySelector('[data-act="expand-all"]').click();
  });
}
async function openSettings(page) {
  await page.evaluate(() => {
    document.querySelector('#tab-settings').click();
    let h, n = 0;
    while ((h = document.querySelector('#settings .sec-head[aria-expanded="false"]')) && n++ < 30) h.click();
  });
}

/* Which stylesheet rules match an element (grep can't see grouped selectors
   that span lines: ask the browser). Walks @media blocks whose media match. */
async function rulesFor(page, selector) {
  return page.evaluate(sel => {
    const el = document.querySelector(sel), out = [];
    if (!el) return null;
    const walk = rules => {
      for (const r of rules) {
        if (r.type === CSSRule.MEDIA_RULE) { if (window.matchMedia(r.media.mediaText).matches) walk(r.cssRules); continue; }
        if (r.selectorText && el.matches(r.selectorText)) out.push({ selector: r.selectorText, css: r.style.cssText });
      }
    };
    for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (e) { out.push({ selector: '!unreadable ' + sh.href, css: '' }); } }
    return out;
  }, selector);
}

/* Reachability on the current tab (V-5): every control that isn't hidden or
   inert is displayed, at least 24 x 24 px (WCAG 2.5.8; creator names inside a
   line of credits are the inline exception), in the viewport once scrolled to,
   and the element actually hit at its centre. Returns { n, bad }. */
async function reachability(page) {
  return page.evaluate(() => {
    const bad = [], els = [...document.querySelectorAll('button, a[href], input, select, textarea')]
      .filter(el => !el.closest('[hidden]') && !el.closest('[inert]'));
    for (const el0 of els) {
      const el = el0.classList.contains('vh') ? el0.closest('label') : el0;     // a visually hidden file input is reached by its label
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      const name = el.tagName.toLowerCase() + (el.dataset.act ? '[' + el.dataset.act + (el.dataset.k ? ':' + el.dataset.k : '') + ']' : el.id ? '#' + el.id : '');
      const inline = el.matches('.credits .cname');
      if (r.width < 1 || r.height < 1) bad.push(name + ' has no size');
      else if (!inline && (r.width < 24 || r.height < 24)) bad.push(name + ' is ' + Math.round(r.width) + ' × ' + Math.round(r.height) + ' px, under the 24 px target');
      else if (cs.visibility !== 'visible' || +cs.opacity === 0) bad.push(name + ' is invisible');
      else if (cx < 0 || cx > innerWidth || cy < 0 || cy > innerHeight) bad.push(name + ' is off screen');
      else if (!hit || !(hit === el || el.contains(hit))) bad.push(name + ' is covered by ' + (hit ? hit.tagName.toLowerCase() + '.' + hit.className : 'nothing'));
    }
    return { n: els.length, bad };
  });
}
/* Chip bars that scroll sideways by design: the era jump bar and the pins. */
const SCROLLERS = '.eranav-in, .pinbar-in';

/* Measured on the current tab, without scrolling anything:
   clipped: a control (not hidden, not inert) that reaches past the inside edge
            of an ancestor that clips sideways (overflow-x other than visible);
   split:   a Settings row with controls both on the label's line and under it;
   depth:   the depth chips not on one line, or their row hiding any of them;
   textCut: a line of text cut off by a box that clips it without scrolling (below; ellipsis apart);
   rings:   a focus ring inside an x-frame card cut by a box that clips it (the card
            clips what reaches past its edge, for swipe): each control there is
            focused from the keyboard, and its ring (the control grown by its
            outline; the browser's own draws 2 px) must fit inside (session 8, step 5). */
async function fit(page) {
  return page.evaluate(sel => {
    const name = el => el.tagName.toLowerCase() + (el.dataset.act ? '[' + el.dataset.act + (el.dataset.k ? ':' + el.dataset.k : '') +
      (el.dataset.v !== undefined ? '=' + el.dataset.v : '') + ']' : el.id ? '#' + el.id : '') + ' "' + (el.textContent || '').trim().slice(0, 24) + '"';
    const live = el => !el.closest('[hidden]') && !el.closest('[inert]') && el.getClientRects().length > 0;
    const controls = [...document.querySelectorAll('button, a[href], input:not(.vh), select, textarea')].filter(live);
    const clipped = [];
    for (const el of controls) {
      const r = el.getBoundingClientRect();
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (getComputedStyle(a).overflowX === 'visible' || a.matches(sel)) continue;
        const ar = a.getBoundingClientRect(), left = ar.left + a.clientLeft, right = left + a.clientWidth;
        if (r.left < left - 0.5 || r.right > right + 0.5) {
          clipped.push(name(el) + ' is cut off by ' + a.tagName.toLowerCase() + '.' + [...a.classList].join('.') + ' (' +
            Math.round(Math.max(left - r.left, r.right - right)) + ' px hidden)');
          break;
        }
      }
    }
    const split = [];
    for (const row of document.querySelectorAll('#settings .srow')) {
      if (!live(row)) continue;
      const lab = row.querySelector('.slabel').getBoundingClientRect();
      const ctl = [...row.querySelectorAll('button, a[href], select, input:not(.vh), label')].filter(live).map(el => el.getBoundingClientRect());
      const beside = ctl.filter(r => r.top < lab.bottom - 0.5).length, under = ctl.length - beside;
      if (beside && under) split.push(row.querySelector('.slabel').textContent + ': ' + beside + ' beside the label, ' + under + ' under it');
    }
    /* the folder tab (Pull, session 7): no era text crosses the cut or sits in the painted corner. The cut runs
       from (100 % − cut) of the tab's width at its top to 100 % at its bottom; with no cut (every other skin)
       this asks that the text stay inside the tab. Each line of text, and each name's box (decorations included). */
    const cutText = [];
    for (const tab of document.querySelectorAll('.era-head .bhead')) {
      if (!live(tab)) continue;
      const t = tab.getBoundingClientRect(), f = (parseFloat(getComputedStyle(tab).getPropertyValue('--era-cut')) || 0) / 100;
      const edge = y => t.left + t.width * (1 - f) + f * t.width * Math.max(0, y - t.top) / t.height;
      const rects = [];
      for (const el of tab.querySelectorAll('.bname, .byears')) rects.push(...el.getClientRects());
      const walk = document.createTreeWalker(tab, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); rects.push(...rg.getClientRects()); }
      const over = rects.filter(r => r.width && r.right > edge(r.top) + 0.5);
      if (over.length) cutText.push('"' + tab.textContent.trim().slice(0, 24) + '" crosses the cut by ' + Math.round(Math.max(...over.map(r => r.right - edge(r.top)))) + ' px');
    }
    const row = document.querySelector('#fsec-reading .depthrow');
    let depth = null;
    if (row && live(row)) {
      depth = [];
      const tops = [...row.children].map(c => Math.round(c.getBoundingClientRect().top));
      if (new Set(tops).size > 1) depth.push('the chips wrap onto ' + new Set(tops).size + ' lines');
      if (row.scrollWidth > row.clientWidth + 0.5) depth.push('the row hides ' + (row.scrollWidth - row.clientWidth) + ' px of chips');
    }
    const rings = [];
    for (const el of controls.filter(c => c.closest('.arc.card'))) {
      el.focus({ preventScroll: true });
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (!el.matches(':focus-visible') || cs.outlineStyle === 'none') { rings.push(name(el) + ' shows no focus ring'); continue; }
      const g = Math.max(parseFloat(cs.outlineWidth) || 0, cs.outlineStyle === 'auto' ? 2 : 0) + (parseFloat(cs.outlineOffset) || 0);
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const ac = getComputedStyle(a);
        if ((ac.overflowX === 'visible' && ac.overflowY === 'visible') || a.matches(sel)) continue;
        const ar = a.getBoundingClientRect(), left = ar.left + a.clientLeft, top = ar.top + a.clientTop;
        const over = Math.max(left - (r.left - g), top - (r.top - g), r.right + g - (left + a.clientWidth), r.bottom + g - (top + a.clientHeight));
        if (over > 0.5) { rings.push(name(el) + '\'s focus ring is cut by ' + a.tagName.toLowerCase() + '.' + [...a.classList].join('.') + ' (' + over.toFixed(1) + ' px)'); break; }
      }
    }
    if (document.activeElement) document.activeElement.blur();
    /* text (Green Lantern's legend, 11 Dec): controls weren't the only thing a box could cut. Every line of text on the tab
       (not hidden, not inert) against every ancestor that clips it without scrolling (overflow hidden or clip), across and
       down. Left out by design: the scrolling rows, visually hidden text (.vh), and text a box ends with "…" on purpose
       (text-overflow: ellipsis), which is counted apart. */
    const textCut = [], ellipsis = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement, s = n.textContent.trim();
      if (!s || !el || el.closest('script, style, select, option, textarea, .vh') || !live(el)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      const rects = [...rg.getClientRects()].filter(r => r.width > 0 && r.height > 0);
      if (!rects.length) continue;
      for (let a = el, done = false; a && a !== document.body && !done; a = a.parentElement) {
        const ac = getComputedStyle(a), clipX = /hidden|clip/.test(ac.overflowX), clipY = /hidden|clip/.test(ac.overflowY);
        if ((!clipX && !clipY) || a.matches(sel)) continue;
        const ar = a.getBoundingClientRect(), left = ar.left + a.clientLeft, top = ar.top + a.clientTop;
        const over = Math.max(...rects.map(r => Math.max(clipX ? Math.max(left - r.left, r.right - (left + a.clientWidth)) : 0,
                                                         clipY ? Math.max(top - r.top, r.bottom - (top + a.clientHeight)) : 0)));
        if (over > 0.5) {
          const what = '"' + s.slice(0, 32) + '" is cut off by ' + a.tagName.toLowerCase() + '.' + [...a.classList].join('.') + ' (' + Math.round(over) + ' px hidden)';
          (ac.textOverflow === 'ellipsis' ? ellipsis : textCut).push(what);
          done = true;
        }
      }
    }
    return { clipped, split, depth, cutText, rings, textCut, ellipsis };
  }, SCROLLERS);
}
/* Visit each tab with everything open, calling fn(tab) on each. */
async function eachTab(page, fn) {
  for (const tab of ['list', 'reading', 'reviews', 'settings']) {
    if (tab === 'list') await openAll(page);
    else if (tab === 'settings') await openSettings(page);
    else await page.click('#tab-' + tab);
    await fn(tab);
  }
}

/* Poll an async in-page check until it is true (or ms pass); returns whether it
   came true. page.waitForFunction takes an async check's promise as truthy and
   returns at once, so a check that awaits (caches, registrations) needs this. */
async function poll(page, fn, arg, ms) {
  const until = Date.now() + (ms || 15000);
  for (;;) {
    if (await page.evaluate(fn, arg)) return true;
    if (Date.now() > until) return false;
    await new Promise(r => setTimeout(r, 100));
  }
}

/* In-page helpers (40-look, 42-rings), run in the page as eval('(' + PAGE_LIB + ')')(): any CSS colour to sRGB through a canvas, the effective
   background behind an element, and the WCAG contrast ratio. */
const PAGE_LIB = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  window.__rgb = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
  /* the colour behind an element: translucent backgrounds (a type badge's tint) painted, bottom up, over what is
     under them, the way the page paints them (reading a translucent colour back first would lose its precision) */
  window.__bg = el => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const css = getComputedStyle(e).backgroundColor, c = window.__rgb(css);
      if (c[3] === 0) continue;
      layers.push(css);
      if (c[3] === 255) break;
    }
    if (!layers.length || window.__rgb(layers[layers.length - 1])[3] !== 255) layers.push('#ffffff');
    cx.clearRect(0, 0, 1, 1);
    for (let k = layers.length - 1; k >= 0; k--) { cx.fillStyle = '#000'; cx.fillStyle = layers[k]; cx.fillRect(0, 0, 1, 1); }
    return [...cx.getImageData(0, 0, 1, 1).data];
  };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  window.__lum = lum;
  window.__ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* the text colour as it lands on bg: its alpha blended in (Pull's years are white at 85 %) */
  window.__text = (el, bg) => { const c = window.__rgb(getComputedStyle(el).color), a = c[3] / 255; return [0, 1, 2].map(i => Math.round(a * c[i] + (1 - a) * bg[i])); };
  /* what is painted behind an era text: an opaque background colour, or a solid last background layer (Pull's
     folder tab paints its colour as linear-gradient(C, C) under the cut). Returns [rgba, the colour as written]. */
  const SOLID_LAYER = /linear-gradient\(((?:oklch|rgba?|hsla?|color)\([^()]*\)), \1\)$/;
  window.__eraBg = el => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e), c = window.__rgb(cs.backgroundColor);
      if (c[3] > 0) return [c, cs.backgroundColor];
      const m = SOLID_LAYER.exec(cs.backgroundImage);
      if (m && window.__rgb(m[1])[3] > 0) return [window.__rgb(m[1]), m[1]];
    }
    return [[255, 255, 255, 255], 'white'];
  };
};

module.exports = { browser, closeBrowser, serve, open, openAll, openSettings, rulesFor, reachability, fit, eachTab, poll, PAGE_LIB };
