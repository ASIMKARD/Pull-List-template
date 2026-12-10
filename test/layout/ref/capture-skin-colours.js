/* The reference for "Skin default changes nothing" (T5, John, 8 Dec): every colour token in styles.css's :root block, as the
   browser resolves it, for every skin x paper of the basic fixture (its demo signature on the x frame) and the sig-v9 fixture (its
   signature on the v9 frame). Captured from the template before T5 (main at 42883f2); test/layout/42-rings checks that a build with
   the ring on "Skin default" draws every one of them exactly so.

     node test/layout/ref/capture-skin-colours.js      # writes test/layout/ref/skin-colours.json */
'use strict';
const fs = require('fs'), path = require('path');
const { ROOT, FIX, build } = require('../../lib/helpers');
const { serve, open, closeBrowser } = require('../lib');

const PAPERS = ['default', 'warm', 'grey', 'rose', 'mint', 'sky', 'lilac'];
const FIXTURES = [{ id: 'basic', key: 'fixture', skins: ['signature', 'paper', 'newsprint', 'pull', 'night'] },
                  { id: 'sig-v9', key: 'fixture-v9', skins: ['signature', 'paper', 'newsprint', 'pull', 'night'] }];

/* the :root block's colour tokens: every custom property whose value draws a colour */
function colourTokens() {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const body = (css.match(/(?:^|\})\s*:root\s*\{([^}]*)\}/) || ['', ''])[1];
  return body.split(';').map(d => d.split(':')).filter(p => p.length > 1).map(p => [p[0].trim(), p.slice(1).join(':').trim()])
    .filter(([k, v]) => /^--/.test(k) && /hsl|oklch|rgb|#|color-mix/i.test(v)).map(([k]) => k);
}

async function capture(fixtures, extra) {          // extra: more settings to store (42-rings: the ring)
  const tokens = colourTokens(), out = {};
  for (const fx of fixtures) {
    const b = build(path.join(FIX, fx.id, 'dataset.json'), { label: 'skin-colours-' + fx.id });
    if (b.status) throw new Error(fx.id + ' did not build: ' + b.stderr);
    const srv = await serve(b.out);
    out[fx.id] = {};
    for (const skin of fx.skins) for (const paper of (fx.papers || PAPERS)) {
      const pg = await open(srv.url, { storage: { [fx.key + ':v3:settings']: JSON.stringify(Object.assign({ v: 3, skin, paper, migrated: { format: 'v2' } }, extra || {})) } });
      out[fx.id][skin + '/' + paper] = await pg.page.evaluate(toks => {
        const probe = document.createElement('div');
        document.body.appendChild(probe);
        const got = { skin: document.documentElement.getAttribute('data-skin'), ring: document.documentElement.getAttribute('data-ring') };
        for (const t of toks) { probe.style.backgroundColor = ''; probe.style.backgroundColor = 'var(' + t + ')'; got[t] = getComputedStyle(probe).backgroundColor; }
        probe.remove();
        return got;
      }, tokens);
      await pg.close();
    }
    srv.close && srv.close();
  }
  return { tokens, colours: out };
}

module.exports = { capture, colourTokens, PAPERS, FIXTURES };

if (require.main === module) {
  (async () => {
    const r = await capture(FIXTURES);
    const file = path.join(__dirname, 'skin-colours.json');
    fs.writeFileSync(file, JSON.stringify({ about: 'Every :root colour token, resolved, for every skin x paper of the basic and sig-v9 fixtures, '
      + 'captured before T5 (test/layout/ref/capture-skin-colours.js); 42-rings checks "Skin default changes nothing" against it.',
      captured_from: 'Pull-List-template main 42883f2', tokens: r.tokens, colours: r.colours }, null, 1) + '\n');
    const n = Object.values(r.colours).reduce((s, f) => s + Object.keys(f).length, 0);
    console.log('%s: %d tokens x %d skin/paper pairs', path.relative(ROOT, file), r.tokens.length, n);
    await closeBrowser();
    process.exit(0);
  })().catch(e => { console.error(e); process.exit(1); });
}
