/* A signature skin's regions map (Template #6; John, 10 Dec), for the tests: its areas, slots and parts as app.js has them
   (ARR_HOME, read from its source, so a part added there is tested here at once), every single move, the map that moves
   every part, a build of the basic fixture under a map, and where a drawn page has put each part. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ROOT, copyFixture, readJSON, writeJSON, build } = require('./helpers');

const src = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const m = src.match(/var ARR_HOME = (\{[\s\S]*?\n {2}\});/);
const ARR_HOME = m ? vm.runInNewContext('(' + m[1] + ')') : null;
/* the chrome's parts reorder within their own slot only (tools/build.py ARRANGE_HOME_ONLY) */
const HOME_ONLY = ['chrome'];

/* Every move on its own (the Master Chat, 10 Dec): each part in each of its non-home slots, one at a time; for the chrome,
   whose parts keep their slot, each slot's parts in the other order. */
function moves() {
  const out = [];
  for (const area of Object.keys(ARR_HOME)) {
    const { slots, home } = ARR_HOME[area];
    if (HOME_ONLY.includes(area)) {
      for (const slot of slots) {
        const parts = Object.keys(home).filter(p => home[p] === slot);
        if (parts.length > 1) out.push({ name: area + '.' + slot + ': ' + parts.slice().reverse().join(' above '), area, slot, parts: parts.slice().reverse(),
                                         map: { [area]: { [slot]: parts.slice().reverse() } } });
      }
      continue;
    }
    for (const part of Object.keys(home)) {
      for (const slot of slots.filter(s => s !== home[part])) out.push({ name: area + ': ' + part + ' to ' + slot, area, part, slot, map: { [area]: { [slot]: [part] } } });
    }
  }
  return out;
}

/* The map that moves every part out of its home slot and uses every slot it can: the fixture for 60-stack and 40-look. */
const ALL = {
  chrome: { top: ['tabs', 'header'], list: ['pins', 'tools'] },
  header: { row: ['badge', 'strapline', 'bar', 'stats'] },
  eraBox: { side: ['count', 'left'], top: ['bar'], foot: ['name', 'years'] },
  arcCard: { under: ['frac', 'info'] }
};

/* The basic fixture (its demo signature skin, Signal) built with a map. */
const cache = {};
function buildWith(map, label) {
  const key = JSON.stringify(map);
  if (cache[key]) return cache[key];
  const dir = copyFixture('basic', label || 'arrange'), p = path.join(dir, 'dataset.json'), ds = readJSON(p);
  ds.franchise.signature.arrange = map;
  writeJSON(p, ds);
  return (cache[key] = build(p, { label: (label || 'arrange') + '-out' }));
}

/* In the page: where each part of each area is drawn, as [container, slot] for every copy of it (a part drawn twice or
   not at all shows here). Run inside the page (jsdom or Chromium): pass it the document. */
function partsOf(document) {
  const slotOf = (el, map) => { for (const [cls, s] of map) if (el.parentElement && el.parentElement.matches(cls)) return s; return '?'; };
  const out = {};
  const head = document.querySelector('#phead');
  const H = { badge: '.pbadge', strapline: '.pmeta', bar: '.pbar', stats: '.pstats' };
  for (const k of Object.keys(H)) out['header.' + k] = [...head.querySelectorAll(H[k])].map(el => el.closest('.hslot') ? el.closest('.hslot').dataset.slot : 'below');
  const order = sels => sels.map(s => document.querySelector(s)).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1).map(e => '#' + e.id);
  out['chrome.top'] = order(['#phead', '#stack']);
  out['chrome.list'] = order(['#fpanel', '#pinbar']);
  const E = { name: '.bname', years: '.byears', count: '.bstats:not(.bend)', bar: 'progress.bar', left: '.bstats.bend' };
  const eslots = [['.bhead', 'top'], ['.bfoot', 'foot'], ['.bside', 'side']];
  for (const k of Object.keys(E)) out['eraBox.' + k] = [...document.querySelectorAll('.era-head')].map(h => [...h.querySelectorAll(E[k])].map(el => slotOf(el, eslots)).join('+'));
  const C = { frac: '.arc-frac', info: '.info-btn' };
  for (const k of Object.keys(C)) out['arcCard.' + k] = [...document.querySelectorAll('.arc.card > .arc-head')].map(h =>
    [...h.querySelectorAll(C[k])].map(el => el.parentElement.matches('.arc-under') ? 'under' : el.parentElement === h ? 'head' : '?').join('+'));
  return out;
}

module.exports = { ARR_HOME, HOME_ONLY, moves, ALL, buildWith, partsOf };
