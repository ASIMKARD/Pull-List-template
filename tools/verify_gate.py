#!/usr/bin/env python3
"""The verify gate (V-22): Research-Repo's verify.py, run on a v3 tracker.

    python3 tools/verify_gate.py [dataset.json ...] [--adapted FILE]

For each dataset (default: the root dataset.json):

  0. the pin: tools/verify.py must be byte-identical to the copy recorded in
     tools/verify.lock (commit and sha256). Never edit it here.
  1. the build's own validation (tools/build.py), reported as "build:".
  2. verify.check() on the stitched dataset, adapted to verify.py's model BY
     NAME: rows {series, vol, num, title, cover, onsale, arc, flags,
     date_source, mandatory, core, seq}. It runs even when the build fails, so
     its own verdict is always shown ("verify:"). A SPECIAL_NUMBERING row goes
     without its number (T-X6). A "blocked, not interleaved" finding for a
     pair where one series has fewer than 3 issues in the window they share is
     listed as a warning, not a failure (T-X10): one or two issues can't
     interleave, and check_shown skips such a pair too. So is a pair whose two
     sides share no cover month in that window, one side's issues all dated
     before the other's (T-X17): published one after the other, not at once,
     so there was nothing to interleave.
  3. check_shown(): v3's equivalent of verify.check_built, which reads v2's
     data.js. In the order the app shows, numbers within a series rise and
     series that ran at the same time interleave ("shown:"); a flashback (FB),
     read at its story time, is left out of the interleave check (T-X6). A pair
     "shown as blocks" whose rows, put in cover-month order, switch no more
     often than they do as shown was published apart, not read apart: it is
     listed as a warning, not a failure (T-X11).

Exit code 1 = do not ship. stdlib only.
"""
import collections, hashlib, json, os, sys

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
sys.path.insert(0, TOOLS)
import build as B        # noqa: E402  (the stitch and the per-series number reading)
import verify as V       # noqa: E402  (the pinned gate, unchanged)


def pin_problem():
    with open(os.path.join(TOOLS, 'verify.lock'), encoding='utf-8') as f:
        lock = json.load(f)
    with open(os.path.join(TOOLS, 'verify.py'), 'rb') as f:
        got = hashlib.sha256(f.read()).hexdigest()
    if got != lock['sha256']:
        return 'tools/verify.py is not the pinned copy (sha256 %s, verify.lock says %s from %s@%s)' % (
            got[:12], lock['sha256'][:12], lock['source'], lock['commit'][:7])
    return None


def adapt(keep):
    """The stitched v3 dataset in verify.py's model. Inert marker rows (gap
    notes, renumberings) carry GAP, verify.py's own marker, and no date."""
    arcs = {a.get('id'): a for a in keep.get('arcs') or []}
    rows = []
    for r in keep.get('rows') or []:
        flags = [f for f in (r.get('flags') or []) if isinstance(f, str)]
        inert = bool(B.INERT_FLAGS & set(flags))
        d = r.get('date') if isinstance(r.get('date'), dict) else {}
        arc = arcs.get(r.get('arc'), {})
        num = r.get('num')
        # T-X6 (John, 16 Dec): a special number (#0, #-1, a point issue, a #900 one-shot) goes to verify.py without its
        # number, so it neither fails nor sets the bar for the next issue: the build and check_shown skip it the same way.
        special = 'SPECIAL_NUMBERING' in flags
        row = {'series': r.get('series') if r.get('series') is not None else r.get('title', ''),
               'vol': r.get('vol'), 'num': '' if inert or special or num in (None, '') else str(num),
               'title': r.get('title', ''), 'arc': r.get('arc'),
               'flags': flags + (['GAP'] if inert else []),
               'date_source': d.get('source') or '',
               'mandatory': (r.get('mo') or arc.get('mo')) == 'M', 'core': bool(r.get('core')),
               'seq': r.get('seq', 0) if isinstance(r.get('seq'), int) else 0,
               'note': r.get('note', ''), 'id': r.get('id') or r.get('issueId')}
        if not inert:
            row['cover'] = d.get('cover')
            if d.get('onsale'):
                row['onsale'] = d['onsale']
        rows.append(row)
    return {'franchise': ((keep.get('dataset') or {}).get('franchise') or {}).get('key'),
            'order_basis': 'cover',
            'eras': [{'id': e.get('id'), 'name': e.get('name', '')} for e in keep.get('eras') or []],
            'arcs': [{'id': a.get('id'), 'name': a.get('name', ''), 'era': a.get('era'), 'strands': a.get('strands') or [],
                      'type': a.get('type'), 'importance': a.get('importance', 0), 'blurb': a.get('blurb', '')}
                     for a in keep.get('arcs') or []],
            'rows': rows}


def month(m):
    """verify.py's month number (year * 12 + month) as YYYY-MM."""
    return '%d-%02d' % ((m - 1) // 12, (m - 1) % 12 + 1)


def lone_blocks(adapted):
    """The pairs verify.py's step 5 calls "blocked, not interleaved" that the gate lists as warnings, not failures.
    T-X10 (John, 18 Dec): one series has fewer than 3 issues in the window the two share. One issue or two can't
    interleave: verify.py calls them blocked whenever they land after the other series' last issue in the window (a
    lone event chapter at its on-sale date), and never when they land before it. check_shown skips such a pair by the
    same rule.
    T-X17 (from X-Men Code #1, 2 Jan 2027): the two sides share no cover month in the window, every issue of one dated
    before every issue of the other (X-Men: What The--?! #1-4, August to November 1988, then Power Pack #42-44,
    December 1988 to March 1989). They came out one after the other, not at once, so there was nothing to interleave.
    A pair that shares a month stays a failure: within a month the order is the tracker's own.
    Worked out here from the same rows in verify.py's own order and by its own steps (verify.py itself stays pinned
    and unchanged). Returns each finding's text with its reasons, one per pair that gives it, in the order verify.py
    lists them; each reason names its rule."""
    basis = adapted.get('order_basis', 'cover')
    order = sorted(adapted['rows'], key=lambda r: (r.get(basis) or '9999', r.get('seq', 0)))
    spans = collections.defaultdict(list)
    for i, r in enumerate(order):
        if r.get(basis):
            spans[(r['series'], r.get('vol'))].append((i, V.ym(r[basis][:7])))
    keys = [k for k, v in spans.items() if len(v) >= 6]
    why = collections.defaultdict(list)
    for a in keys:
        for b in keys:
            if a >= b:
                continue
            A, Bs = spans[a], spans[b]
            lo, hi = max(A[0][1], Bs[0][1]), min(A[-1][1], Bs[-1][1])
            if hi - lo < 6:
                continue
            ia = [i for i, m in A if lo <= m <= hi]
            ib = [i for i, m in Bs if lo <= m <= hi]
            if not (ia and ib and (max(ia) < min(ib) or max(ib) < min(ia))):
                continue
            text = f"blocked, not interleaved: {a[0]} vs {b[0]} ({lo//12}-{hi//12})"
            if min(len(ia), len(ib)) < 3:
                k, n = (a, len(ia)) if len(ia) < 3 else (b, len(ib))
                why[text].append('T-X10: %s (%s) has %d issue%s in the window, too few to interleave'
                                 % (k[0], k[1], n, '' if n == 1 else 's'))
                continue
            ma = [m for i, m in A if lo <= m <= hi]
            mb = [m for i, m in Bs if lo <= m <= hi]
            (k1, m1), (k2, m2) = ((a, ma), (b, mb)) if max(ia) < min(ib) else ((b, mb), (a, ma))
            if max(m1) < min(m2):
                why[text].append('T-X17: published one after the other, no cover month shared: in the window %s (%s) '
                                 'runs %s to %s, then %s (%s) %s to %s' % (k1[0], k1[1], month(min(m1)), month(max(m1)),
                                                                           k2[0], k2[1], month(min(m2)), month(max(m2))))
    return why


def check_shown(payload, adapted, warns=None):
    """verify.check_built for v3: walk the rows in the order the app shows them
    (data.js order = the derived sort key), reading series and number by name.
    ALT rows are walled off by design; inert rows and special numbering are skipped. A flashback (FB) is read at its
    story time by design, so it is left out of the interleave check, but its number is still checked (T-X6).
    T-X15 (John, 29 Dec, from X-Men Code #1): an ANTHOLOGY row (a series whose issues are set at different times, each
    read at its own story time) is passed over by the number check here, in the order shown (Story order), and checked
    in Publication order (altKey) instead, so a wrongly dated issue is still caught.
    T-X16 (John, 31 Dec, from X-Men Code #1): a flashback (FB) read at its story time inside its own series' run is
    checked in the order shown against its series' other flashbacks only, and the rest of the series without it (a
    flashback series read out of order still fails, T-X6); every series with a flashback is checked whole in
    Publication order.
    T-X11 (John, from X-Men Code #1): a pair shown as blocks is a failure only when the order shown interleaves less
    than the same rows in cover-month order do (a month's own order kept). When their cover months switch no more
    often, the two were published apart (a tracker carrying one hero's years in a book, then another book's), and the
    finding goes to `warns` instead."""
    by_id = {r['id']: r for r in adapted['rows']}
    out, last, spans, fb_series = [], {}, collections.defaultdict(list), set()
    for i, rid in enumerate(payload['ids']):
        r = by_id.get(rid)
        if r is None or 'GAP' in r['flags'] or 'ALT' in r['flags']:
            continue
        s = (r['series'], r['vol'])
        nv = B.num_value(r['num']) if r['num'] else None
        if nv is not None and 'SPECIAL_NUMBERING' not in r['flags'] and 'ANTHOLOGY' not in r['flags']:
            k = s + (nv[0], 'FB' in r['flags'])                 # T-X16: flashbacks against flashbacks
            if 'FB' in r['flags']:
                fb_series.add(k[:3])
            if k in last and nv[1] < last[k][0]:
                out.append('shown backwards: %s after %s' % (r['title'], last[k][1]))
            last[k] = (nv[1], r['title'])
        if r.get('cover') and 'FB' not in r['flags']:
            y, m = r['cover'].split('-')[:2]
            spans[s].append((i, int(y) * 12 + int(m)))
    keys = sorted(k for k, v in spans.items() if len(v) >= 6)
    for ai, a in enumerate(keys):
        for b in keys[ai + 1:]:
            A, Bs = spans[a], spans[b]
            lo = max(min(x for _, x in A), min(x for _, x in Bs))
            hi = min(max(x for _, x in A), max(x for _, x in Bs))
            if hi - lo < 6:
                continue
            ia = [i for i, x in A if lo <= x <= hi]
            ib = [i for i, x in Bs if lo <= x <= hi]
            if len(ia) < 3 or len(ib) < 3:
                continue
            seq = [lab for _, lab in sorted([(i, 'A') for i in ia] + [(i, 'B') for i in ib])]
            switches = sum(1 for x, y in zip(seq, seq[1:]) if x != y)
            if switches < 0.25 * min(len(ia), len(ib)):
                msg = ('shown as blocks: %s (%s) vs %s (%s), %d-%d: %d switches over %d+%d issues'
                       % (a[0], a[1], b[0], b[1], lo // 12, hi // 12, switches, len(ia), len(ib)))
                dated = [lab for _, _, lab in sorted([(x, i, 'A') for i, x in A if lo <= x <= hi] +
                                                     [(x, i, 'B') for i, x in Bs if lo <= x <= hi])]
                by_month = sum(1 for x, y in zip(dated, dated[1:]) if x != y)
                if switches >= by_month and warns is not None:
                    warns.append('%s, not a failure (T-X11: in cover-month order they switch %d time%s too: published '
                                 'apart, not read apart)' % (msg, by_month, '' if by_month == 1 else 's'))
                else:
                    out.append(msg)
    # T-X15: ANTHOLOGY rows' numbers in Publication order (data.js altKey); T-X16: every series with a flashback, whole
    lay = payload.get('issueLayout') or []
    if 'altKey' in lay:
        ai, lastp = lay.index('altKey'), {}
        for i in sorted(range(len(payload['ids'])), key=lambda i: payload['issues'][i][ai]):
            r = by_id.get(payload['ids'][i])
            if r is None or 'GAP' in r['flags'] or 'SPECIAL_NUMBERING' in r['flags'] or 'ALT' in r['flags']:
                continue
            nv = B.num_value(r['num']) if r['num'] else None
            if nv is None:
                continue
            k = (r['series'], r['vol'], nv[0])
            if 'ANTHOLOGY' in r['flags']:
                k, why = k + ('ANTHOLOGY',), 'ANTHOLOGY, T-X15'
            elif k in fb_series:
                why = 'a flashback in its run, T-X16'
            else:
                continue
            if k in lastp and nv[1] < lastp[k][0]:
                out.append('shown backwards in Publication order: %s after %s (%s)' % (r['title'], lastp[k][1], why))
            lastp[k] = (nv[1], r['title'])
    return out


def gate(dataset_path):
    """{'fails': [...], 'warns': [...], 'rows': n, 'adapted': dataset}"""
    fails, warns = [], []
    pin = pin_problem()
    if pin:
        fails.append('pin: ' + pin)
    keep, payload = {}, None
    try:
        payload, report = B.build(dataset_path, keep=keep)
        warns += ['build: ' + w for w in report['warnings']]
    except B.BuildError as e:
        fails += ['build: ' + m for m in e.args[0]]
    adapted = adapt(keep)
    if adapted['rows']:
        del V.FAIL[:], V.WARN[:]               # verify.py keeps its findings in module lists
        f, w = V.check(adapted)
        lone = lone_blocks(adapted)
        for x in f:
            if lone.get(x):                    # T-X10, T-X17: listed, never a failure
                warns.append('verify: %s, not a failure (%s)' % (x, lone[x].pop(0)))
            else:
                fails.append('verify: ' + x)
        warns += ['verify: ' + x for x in w]
    else:
        fails.append('verify: nothing to check (the dataset did not stitch)')
    if payload is not None:
        shown_warns = []
        fails += ['shown: ' + x for x in check_shown(payload, adapted, shown_warns)]
        warns += ['shown: ' + x for x in shown_warns]
    return {'fails': fails, 'warns': warns, 'rows': len(adapted['rows']), 'adapted': adapted}


def main(argv):
    adapted_out = None
    if '--adapted' in argv:
        i = argv.index('--adapted')
        adapted_out = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    paths = [a for a in argv if not a.startswith('--')] or [os.path.join(ROOT, 'dataset.json')]
    status = 0
    for p in paths:
        g = gate(p)
        for x in g['warns']:
            print('WARN ' + x)
        for x in g['fails']:
            print('FAIL ' + x)
        name = os.path.relpath(p, ROOT)
        print('%s: %d rows, %d failures, %d warnings — %s' % (name, g['rows'], len(g['fails']), len(g['warns']),
                                                            'gate passed' if not g['fails'] else 'DO NOT SHIP'))
        if adapted_out:
            with open(adapted_out, 'w', encoding='utf-8') as f:
                json.dump(g['adapted'], f, indent=1, ensure_ascii=False)
        status |= 1 if g['fails'] else 0
    return status


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
