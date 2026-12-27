"""The harbour outside the garage: fishing boat, quay, shopfront, neighbours.

Options are in bake.py. Writes public/room/{harbour.glb, harbour.json}, blender/harbour.blend
and the raw lightmap. The garage hall itself is build_room.py; the two share one origin.
"""
import json
import math
import os
import sys

import bmesh
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import props  # noqa: E402
props.M.update(
    hull=dict(color='#1d5c97', tex='metal', tile=2.6, rough=.55),
    hullwhite=dict(color='#e9e6da', tex='metal', tile=2.6, rough=.55),
    hullred=dict(color='#b5301f', tex='metal', tile=2.6, rough=.55),
    antifoul=dict(color='#6e2a1f', tex='metal', tile=2, rough=.8),
    mint=dict(color='#86b3a5', tex='wood', tile=1.2, rough=.6),
    deck=dict(color='#9c8263', tex='wood', tile=1.1, rough=.85),
    glass=dict(color='#16242a', rough=.05),
    bulb=dict(color='#f3f0e6', rough=.08),
    lamplit=dict(color='#ffcf86', glow=5),
    neon=dict(color='#ff7a2a', glow=5),
    tin=dict(color='#2f6a70', tex='metal', tile=2.4, rough=.6, metal=.15),
    roof=dict(color='#8a5a48', tex='metal', tile=2.4, rough=.75, metal=.1),
    shed1=dict(color='#a8a08c', tex='metal', tile=3, rough=.8),
    shed2=dict(color='#7f95a0', tex='metal', tile=3, rough=.8),
    shed3=dict(color='#b08a58', tex='metal', tile=3, rough=.8),
    signboard=dict(color='#17292c', tex='metal', tile=1.5, rough=.6),
    cream=dict(color='#f4e8cd', rough=.55),
    fish=dict(color='#9fb0b8', rough=.22, metal=.55),
    ice=dict(color='#e8f1f3', rough=.25),
    wet=dict(color='#3b3a37', rough=.04),
    tarp=dict(color='#2d6fae', tex='fabric', tile=.5, rough=.6),
)
props.start(23)
from props import *  # noqa: E402,F403
import bake  # noqa: E402

WATER = -1.7
DECK = .35
EDGE = 32                                             # quay edge the boat lies against
spans = {}


class part:
    """Remember which faces belong to a piece that moves on its own."""
    def __init__(self, name, origin):
        self.name, self.origin = name, origin

    def __enter__(self):
        self.first = len(b.faces)

    def __exit__(self, *_):
        spans[self.name] = (self.first, len(b.faces), self.origin)


def ease(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


# ------------------------------------------------------------------ boat (bow +Y, starboard +X)
def gunwale(t):
    return 1.15 + 1.75 * max(0, (t - .45) / .55) ** 2.1 + .4 * max(0, (.3 - t) / .3) ** 2


def hull(t, z):
    """Starboard surface of the hull at station t (0 stern, 1 stem) and height z."""
    top, keel = gunwale(t), -2.95 + .6 * max(0, (.22 - t) / .22)
    f = max(1e-4, min(1.0, (z - keel) / (top - keel)))
    bow = ease((t - .48) / .52)
    full = (1 - max(0, (t - .55) / .45) ** 2.3) * (.86 + .14 * ease(t / .3))
    return Vector((2.45 * full * f ** (.26 + .72 * bow), -8 + 17 * t + 2.3 * bow * bow * (f - .45), z))


def half(y, z):
    t = (y + 8) / 17
    for _ in range(12):
        t -= (hull(max(0, min(1, t)), z).y - y) / 17
    return hull(max(0, min(1, t)), z).x


GATE = (.62, -.62)                                    # opening in the starboard bulwark


def planks(y0, y1, z, mat='deck', inset=.1, w=.155):
    n = 32
    for i in range(-15, 16):
        x = i * (w + .006)
        ys = [y0 + (y1 - y0) * k / n for k in range(n + 1)]
        ok = [y for y in ys if half(y, z) - inset > abs(x) + w / 2]
        if len(ok) > 1:
            b.box(mat, (w, ok[-1] - ok[0], .05), (x, (ok[0] + ok[-1]) / 2, z - .05), bevel=.004)


def fishes(n, w, d):
    for _ in range(n):
        s = U(.8, 1.2)
        with b.at((U(-w, w), U(-d, d), U(0, .05)), (U(-12, 12), U(-12, 12), U(0, 360))):
            v = b.ctx
            b.ctx = v @ frame((0, 0, .03), (90, 0, 0)) @ Matrix.Diagonal((.42 * s, 1, s, 1))
            b.lathe('fish', [(0, -.16), (.03, -.13), (.05, -.06), (.048, .02), (.022, .12), (.012, .15), (0, .16)], seg=10)
            b.ctx = v
            b.raw('fish', [(0, -.14 * s, .03), (-.045, -.2 * s, .035), (.045, -.2 * s, .035)], [(0, 1, 2)])


def fish_box(mat='crate', solid=True):
    crate(mat, .7, .45, .3, solid=solid)
    for _ in range(18):
        b.ball('ice', U(.03, .055), (U(-.28, .28), U(-.16, .16), .17 + U(-.02, .03)), seg=6)
    with b.at((0, 0, .22)):
        fishes(9, .22, .13)


def window(w, h, pos, rot, mullions=0, frame_mat='hull'):
    with b.at(pos, rot):
        b.box('glass', (w, .02, h), (0, .004, 0), bevel=0)
        for z in (-.05, h):
            b.box(frame_mat, (w + .1, .05, .05), (0, -.01, z), bevel=.006)
        for x in [-w / 2 - .025, w / 2 + .025] + [w * (k + 1) / (mullions + 1) - w / 2 for k in range(mullions)]:
            b.box(frame_mat, (.05, .05, h + .02), (x, -.01, -.01), bevel=.006)


def boat():
    ts = sorted({i / 44 for i in range(45)} | {(y + 8) / 17 for y in GATE})
    rows = [('a', k / 6) for k in range(6)] + [('b', w) for w in (0, .12, .24, .36, .47, .51, .555, .70, .80, .90, 1)]
    level = lambda t, r: (-2.95 + .6 * max(0, (.22 - t) / .22)) * (1 - r[1]) + (WATER + .12) * r[1] if r[0] == 'a' \
        else (WATER + .12) + (gunwale(t) - WATER - .12) * r[1]
    paint = lambda r: 'antifoul' if r[0] == 'a' else 'hull' if r[1] < .47 else 'hullwhite' if r[1] < .51 else 'hullred' if r[1] < .555 else 'hullwhite'
    gate = lambda a, c, r: r[0] == 'b' and r[1] >= .69 and (GATE[1] + 8) / 17 - 1e-6 <= a and c <= (GATE[0] + 8) / 17 + 1e-6
    for side in (-1, 1):
        for mat in ('antifoul', 'hull', 'hullwhite', 'hullred'):
            v, f, uv = [], [], []
            for k in range(len(rows) - 1):
                if paint(rows[k]) != mat:
                    continue
                for a, c in zip(ts, ts[1:]):
                    if side > 0 and gate(a, c, rows[k]):
                        continue
                    i = len(v)
                    for t, r in ((a, rows[k]), (c, rows[k]), (c, rows[k + 1]), (a, rows[k + 1])):
                        p = hull(t, level(t, r))
                        p.x = max(p.x, .035)
                        v.append((p.x * side, p.y, p.z))
                        uv.append((p.y, p.z))
                    f.append((i, i + 1, i + 2, i + 3)[::side])
            bm = bmesh.new()
            vs = [bm.verts.new(p) for p in v]
            for q in f:
                bm.faces.new([vs[i] for i in q])
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
            b.add(bm, mat, grain=1)
        # inside of the bulwark, with its frames
        for lo, hi, z0 in ((0, .80, DECK), (.755, .985, 1.1)):
            tt = [t for t in ts if lo <= t <= hi]
            for a, c in zip(tt, tt[1:]):
                if side > 0 and gate(a, c, ('b', .8)):
                    continue
                q = [hull(a, z0), hull(c, z0), hull(c, gunwale(c)), hull(a, gunwale(a))]
                b.raw('mint', [(max(.02, p.x - .09) * side, p.y, p.z) for p in q], [(3, 2, 1, 0)[::side]])
        for i in range(17):
            y = -7.4 + i * .75
            if side > 0 and abs(y) < .72 or 4.3 < y < 5:
                continue
            z0 = DECK if y < 4.6 else 1.1
            g = gunwale((y + 8) / 17)
            if y < 7:
                b.beam('mint', ((half(y, z0) - .13) * side, y, z0), ((half(y, g) - .14) * side, y, g), .07, .07)
        # rub rails and the cap
        for w, r, mat in ((.5, .055, 'walnut'), (.72, .04, 'walnut')):
            b.tube(mat, [(hull(t, level(t, ('b', w))).x * side + .02 * side, hull(t, level(t, ('b', w))).y, level(t, ('b', w)))
                         for t in ts], r, seg=6)
        runs = [ts] if side < 0 else [[t for t in ts if t <= (GATE[1] + 8) / 17 + 1e-6], [t for t in ts if t >= (GATE[0] + 8) / 17 - 1e-6]]
        for run in runs:
            b.sweep('hull', [((hull(t, gunwale(t)).x - .05) * side, hull(t, gunwale(t)).y, gunwale(t)) for t in run], .2, .06)
        # name on both bows, following the planking
        for body, t0, w0, size in (('KM. LAUTAN KARYA', .70, .765, .27), ('MUARA BARU', .735, .63, .13)):
            def place(x, y, z, t0=t0, w0=w0):
                t = t0 + x * side / 15.5
                p = hull(t, level(t, ('b', w0)) + y)
                return Vector(((p.x + .012 + max(0, z)) * side, p.y, p.z))
            b.text('hull', body, size, .006, bold=.018, space=1.08, place=place)
    b.box('hullwhite', (4.05, .08, 2.6), (0, -8.02, -1.05))     # transom
    b.box('hull', (3.9, .1, 1.15), (0, -8.03, -1.5))
    b.box('hullred', (4.1, .1, .1), (0, -8.04, -.36))
    b.box('hull', (4.3, .22, .06), (0, -7.98, 1.5))
    b.text('hull', 'LAUTAN KARYA', .3, .01, (0, -8.06, .55), bold=.018, space=1.05)
    stem = [hull(1, -2.9 + 5.95 * k / 12) for k in range(13)]                     # stem post
    b.tube('hull', [(0, p.y - .02, p.z) for p in stem], .085, seg=8)
    for s in (-1, 1):
        b.box('hull', (.1, .14, 1.0), (half(GATE[1], .9) - .05 if s < 0 else half(GATE[0], .9) - .05, s * .68, DECK), bevel=.02)

    planks(-7.8, 4.72, DECK)
    planks(4.75, 9.6, 1.1)
    lo, hi = half(4.75, DECK) - .1, half(4.75, 1.1) - .1                          # step up to the foredeck
    b.raw('mint', [(-lo, 4.72, DECK), (lo, 4.72, DECK), (hi, 4.72, 1.12), (-hi, 4.72, 1.12)], [(0, 1, 2, 3)])
    for x in (-1.2, 1.1):
        b.box('walnut', (.62, .05, .56), (x, 4.7, DECK + .06), bevel=.01)
        b.cyl('chrome', .02, .05, (x + .22, 4.68, DECK + .34), (90, 0, 0), seg=8)
    for k in range(2):
        b.box('deck', (.7, .24, .05), (0, 4.5 - k * .2, DECK + .46 - k * .23))
        for s in (-.32, .32):
            b.box('walnut', (.04, .24, .46 - k * .23), (s, 4.5 - k * .2, DECK), bevel=0)

    # ---- wheelhouse
    def house(w, y0, y1, z0, z1, base):
        d, cy = y1 - y0, (y0 + y1) / 2
        b.box('hullwhite', (w, d, z1 - z0), (0, cy, z0), bevel=.02)
        b.box('hull', (w + .03, d + .03, base), (0, cy, z0), bevel=.01)
        n = round(w / .2)
        for i in range(n + 1):                                                    # tongue and groove
            for s in (y0 - .002, y1 + .002):
                b.box('hullwhite', (.012, .014, z1 - z0 - .02), (-w / 2 + i * w / n, s, z0 + .01), bevel=0)
        for i in range(round(d / .2) + 1):
            for s in (-1, 1):
                b.box('hullwhite', (.014, .012, z1 - z0 - .02), (s * (w / 2 + .002), y0 + i * d / round(d / .2), z0 + .01), bevel=0)
        b.box('hull', (w + .5, d + .55, .07), (0, cy, z1), bevel=.015)
        b.box('hullwhite', (w + .44, d + .49, .03), (0, cy, z1 + .07), bevel=.01)
    house(2.75, -6.5, -2.45, DECK, 2.55, .34)
    house(2.25, -5.1, -2.75, 2.65, 4.45, .3)
    for x in (-.7, 0, .7):
        window(.56, .72, (x, -2.72, 3.35), (0, 0, 180))
    for s in (-1, 1):
        for y in (-3.4, -4.3):
            window(.62, .62, (s * 1.135, y, 3.42), (0, 0, 90 * s))
        for y in (-3.2, -5.9):
            with b.at((s * 1.39, y, 1.72), (0, 90 * s, 0)):                       # portholes
                b.cyl('chrome', .19, .03, seg=24)
                b.cyl('glass', .145, .04, seg=24)
        with b.at((s * 1.385, -4.5, DECK + .1), (0, 0, 90 * s)):                  # doors
            b.box('walnut', (.72, .04, 1.72), bevel=.01)
            b.box('glass', (.34, .05, .34), (0, 0, 1.2), bevel=0)
            b.cyl('chrome', .022, .07, (.27, -.02, .85), (90, 0, 0), seg=8)
    window(.5, .5, (-.75, -2.42, 1.5), (0, 0, 180))
    window(.5, .5, (.75, -2.42, 1.5), (0, 0, 180))
    with b.at((0, -2.43, .5), (0, 0, 180)):
        b.box('red', (.5, .1, .3), (0, -.02, .1))                                 # fire box
    ring_at = ((0, -2.36, 1.62), (90, 0, 180))
    with b.at(*ring_at):
        ring(.24, .055)
    for s in (-1, 1):                                                             # rail round the lower roof
        pts = [(s * 1.5, -6.6, 2.65), (s * 1.5, -5.2, 2.65)]
        for x, y, z in pts:
            b.cyl('white', .018, .62, (x, y, z), seg=8)
        b.tube('white', [(s * 1.5, -6.6, 3.27), (s * 1.5, -5.15, 3.27)], .018, seg=6)
    b.tube('white', [(-1.5, -6.6, 3.27), (1.5, -6.6, 3.27)], .018, seg=6)
    # funnel, tank, raft, bottles
    b.cyl('dark', .13, 2.3, (.75, -5.75, 2.65), seg=18)
    b.cyl('black', .15, .5, (.75, -5.75, 4.55), seg=18)
    b.tube('black', [(.75, -5.75, 5.0), (.75, -5.8, 5.18), (.75, -5.95, 5.28), (.75, -6.12, 5.3)], .1, seg=12)
    mark('funnel', (.75, -6.2, 5.3))
    with b.at((-.7, -5.85, 2.67)):
        barrel('blue', solid=False)
    with b.at((-.1, -6.25, 2.67), (0, 0, 0)):
        b.cyl('white', .2, .95, (-.45, 0, .24), (0, 90, 0), seg=20)
        for x in (-.25, .25):
            b.box('dark', (.06, .44, .06), (x, 0, 0))
    b.cyl('orange', .13, .5, (1.2, -5.5, 2.67), seg=16)
    # bridge roof: radar, horn, searchlight, aerials
    z = 4.55
    b.cyl('white', .09, .3, (0, -3.9, z))
    b.box('white', (1.25, .12, .12), (0, -3.9, z + .3), (0, 0, 24), bevel=.04, seg=2)
    with b.at((.6, -2.8, z + .12), (-80, 0, 0)):
        b.lathe('chrome', [(0, -.16), (.1, -.14), (.15, 0), (.16, .1)], seg=20)
        b.cyl('bulb', .145, .02, (0, 0, .08), seg=20)
    for x in (-.55, -.4):
        b.lathe('yellow', [(.012, 0), (.018, .22), (.07, .34)], (x, -2.95, z + .06), (-90, 0, 0), seg=14)
    for x, y, h, lean in ((-.9, -4.7, 2.6, 3), (.95, -4.8, 3.2, -2), (.8, -3.2, 1.7, 0)):
        b.cyl('white', .012, h, (x, y, z), (lean, lean, 0), r2=.004, seg=6)
    for s, mat in ((-1, 'red'), (1, 'teal')):
        b.box(mat, (.06, .16, .13), (s * 1.36, -3.0, 4.2))                        # port and starboard lights
    for s in (-1, 1):
        with b.at((s * 1.19, -3.85, 2.98), (90, 0, 90 * s)):
            ring(.2, .045)
    # flag staff aft (cloth is animated in three.js)
    b.cyl('white', .025, 2.7, (0, -7.8, 1.5), (9, 0, 0), seg=8)
    mark('flag', (0, -8.2, 4.05))

    # ---- mast, boom, stays
    b.cyl('paint', .13, 7.4, (0, 4.15, DECK), r2=.08, seg=16)
    b.cyl('white', .1, .25, (0, 4.15, DECK + 7.4))
    b.beam('paint', (0, 4.0, 1.7), (0, -.9, 5.1), .1)
    b.box('paint', (2.0, .08, .08), (0, 4.15, 6.4))
    wire = lambda p, q, r=.009, mat='black': b.tube(mat, [p, q], r, seg=5)
    wire((0, 4.15, 7.6), (0, -.85, 5.15))
    wire((0, 4.15, 7.6), (0, 10.5, 2.95))
    wire((0, 4.15, 7.6), (0, -2.9, 4.6))
    for s in (-1, 1):
        wire((0, 4.15, 7.5), (s * 2.1, 3.2, 1.2))
        wire((0, 4.15, 7.5), (s * 2.2, 2.0, 1.2))
        wire((s * .95, 4.15, 6.4), (s * 2.0, 4.9, 1.5))
    wire((0, -.85, 5.05), (0, -.85, 3.5), .012, 'rope')
    b.box('red', (.1, .16, .24), (0, -.85, 3.28), bevel=.03)
    b.tube('chrome', [(0, -.85, 3.28), (0, -.85, 3.16), (0, -.8, 3.1), (0, -.74, 3.14)], .014, seg=6)
    # pennants, the way boats are dressed here
    cols = ['red', 'yellow', 'blue', 'cream', 'teal', 'orange']
    for p, q, n in (((0, 4.15, 7.4), (0, 10.4, 3.0), 22), ((0, 4.15, 7.4), (0, -2.8, 4.75), 22), ((.6, -5.2, 4.7), (0, -7.9, 4.0), 9)):
        P, Q = Vector(p), Vector(q)
        for i in range(n):
            c = P.lerp(Q, (i + .5) / n) - Vector((0, 0, .32 * math.sin(math.pi * (i + .5) / n)))
            d = (Q - P).normalized() * .11
            tip = c + Vector((U(-.05, .05), 0, -.27))
            tri = [tuple(c - d), tuple(c + d), tuple(tip)]
            b.raw(cols[i % 6], tri + [(x + .003, y, z_) for x, y, z_ in tri], [(0, 1, 2), (5, 4, 3)])
        b.tube('rope', [tuple(P.lerp(Q, k / 16) - Vector((0, 0, .32 * math.sin(math.pi * k / 16)))) for k in range(17)], .006, seg=4)
    # squid lamps on their rails
    for s in (-1, 1):
        for y in (-2.2, .95, 4.1):
            b.cyl('white', .03, 3.0, (s * 2.05, y, DECK), seg=10)
        for z_ in (3.3, 3.42):
            b.tube('white', [(s * 2.05, -2.3, z_), (s * 2.05, 4.2, z_)], .02, seg=6)
        for i in range(10):
            y = -1.95 + i * .64
            b.cyl('black', .035, .09, (s * 2.05, y, 3.2), seg=10)
            b.ball('bulb', .085, (s * 2.05, y, 2.99), seg=14, squash=1.25)

    # ---- working deck
    with b.at((0, 2.2, DECK)):                                                    # hold, one board off
        for sx, sy, x, y in ((1.7, .08, 0, -.7), (1.7, .08, 0, .7), (.08, 1.4, -.81, 0), (.08, 1.4, .81, 0)):
            b.box('mint', (sx, sy, .4), (x, y, 0), bevel=.01)
        for i in range(5):
            if i != 3:
                b.box('deck', (.31, 1.42, .05), (-.66 + i * .33, 0, .4), (0, 0, U(-.6, .6)))
        b.box('deck', (.31, 1.42, .05), (.42, .1, .455), (0, 0, 13))
        b.box('ice', (.3, 1.3, .02), (.33, 0, .22), bevel=0)
        b.solid(1.7, 1.48, .48)
    with b.at((-.15, 3.65, DECK)):                                                # winch
        b.box('teal', (.9, .4, .3))
        b.cyl('teal', .13, .5, (-.1, 0, .42), (0, 90, 0))
        for x in (-.78, .44):
            b.lathe('chrome', [(.15, 0), (.15, .02), (.07, .07), (.065, .2), (.15, .27), (.15, .3), (0, .3)], (x, 0, .42), (0, 90, 0), seg=20)
        b.solid(1.6, .5, .7)
    with b.at((-1.45, .9, DECK)):                                                 # seine, heaped to port
        for k in range(3):
            with b.at((U(-.08, .08), (k - 1) * .75, 0), (0, 0, U(0, 90))):
                net_pile()
        b.solid(1.25, 2.5, .3)
    for i, (x, y, k) in enumerate(((1.62, 2.35, 2), (1.62, 3.0, 1), (-1.55, -1.75, 3))):
        for j in range(k):
            with b.at((x + U(-.02, .02), y, DECK + j * .3), (0, 0, 90 + U(-4, 4))):
                fish_box(['crate', 'crate2'][(i + j) % 2]) if j == k - 1 else crate(['crate', 'crate2'][(i + j) % 2], .7, .45, .3)
    with b.at((1.62, -2.0, DECK)):
        coil(.27, 7)
    with b.at((-1.85, -.75, DECK), (0, 0, 40)):
        barrel('orange')
    for y, mat in ((3.75, 'orange'), (4.1, 'yellow')):
        with b.at((1.55, y, DECK)):
            buoy(.19, mat)
    b.solid(.5, .9, .5, (1.55, 3.9, DECK))
    for k in range(3):                                                            # poles lashed along the rail
        b.beam('pale', (-2.08, -1.4, 1.0 + k * .06), (-2.0, 3.9, 1.12 + k * .06), .035)
    for k in range(4):                                                            # vests on the bulkhead
        b.box('orange', (.3, .08, .42), (-1.1 + k * .1, -2.36 + .02 * k, 1.0), (0, U(-6, 6), 0), bevel=.035, seg=2)
    # foredeck: bitts, windlass, anchor
    for x in (-.45, .45):
        b.cyl('dark', .075, .5, (x, 8.0, 1.1), seg=14)
        b.cyl('dark', .1, .05, (x, 8.0, 1.6), seg=14)
    b.box('dark', (1.2, .1, .1), (0, 8.0, 1.36))
    with b.at((0, 6.3, 1.1)):
        coil(.36, 9, .026)
    with b.at((.9, 7.0, 1.12), (0, 0, 30)):
        b.beam('dark', (0, -.5, .05), (0, .5, .05), .07)
        b.tube('dark', [(-.42, .22, .06), (-.3, .44, .06), (0, .54, .06), (.3, .44, .06), (.42, .22, .06)], .045, seg=8)
        b.beam('dark', (-.3, -.4, .05), (.3, -.4, .05), .05)
    # tyres and lines on the quay side
    for y in (-6.2, -3.4, 2.3, 5.0):
        x = half(y, -.5) + .14
        with b.at((x, y, -.52), (0, 90, 0)):
            tyre(.36, .2)
        wire((x + .06, y, -.2), (half(y, gunwale((y + 8) / 17)) - .03, y, gunwale((y + 8) / 17) + .05), .015, 'rope')
    for p, q in (((.45, 8.0, 1.45), (4.1, 12.6, .42)), ((1.9, -7.4, 1.5), (3.9, -12.2, .42)), ((.45, 8.0, 1.4), (4.1, 5.2, .42))):
        P, Q = Vector(p), Vector(q)
        b.tube('rope', [tuple(P.lerp(Q, k / 14) - Vector((0, 0, .5 * math.sin(math.pi * k / 14)))) for k in range(15)], .026, seg=6)
    mark('outlet', (half(-5.2, -.95) + .02, -5.2, -.95))
    b.cyl('dark', .05, .1, (half(-5.2, -.95) - .06, -5.2, -.95), (0, 90, 0), seg=10)

    # ---- where feet can go
    b.solid(4.6, 7.4, 3.3, (0, 1.05, DECK - 3.3))
    b.solid(4.6, 4.4, 5.0, (0, -4.65, DECK))                                      # wheelhouse and side decks
    b.solid(4.6, 4.4, 5.0, (0, 6.9, DECK), air=True)
    b.solid(.3, 7.4, 5, (-2.38, 1.05, DECK), air=True)
    for y0, y1 in ((-2.6, GATE[1]), (GATE[0], 4.8)):
        b.solid(.3, y1 - y0, 5, (2.38, (y0 + y1) / 2, DECK), air=True)


# ------------------------------------------------------------------ quay
def container(mat, L=6.06, solid=True):
    w, h = 2.44, 2.59
    for x in (-1, 1):
        for y in (-1, 1):
            b.box(mat, (.16, .16, h), (x * (L / 2 - .08), y * (w / 2 - .08), 0), bevel=.01)
        for z in (0, h - .14):
            b.box(mat, (.12, w - .1, .14), (x * (L / 2 - .07), 0, z), bevel=.01)
    for y in (-1, 1):
        for z in (0, h - .14):
            b.box(mat, (L - .1, .1, .14), (0, y * (w / 2 - .06), z), bevel=.01)
        b.ripple(mat, L - .3, h - .26, (0, y * (w / 2 - .06), .13), (0, 0, 0 if y < 0 else 180), pitch=.28, amp=.024)
    b.box(mat, (L - .2, w - .2, .05), (0, 0, h - .08), bevel=0)
    b.ripple(mat, w - .3, h - .26, (-L / 2 + .06, 0, .13), (0, 0, -90), pitch=.28)
    b.box(mat, (.05, w - .3, h - .2), (L / 2 - .06, 0, .1), bevel=.01)            # doors
    for y in (-.75, -.35, .35, .75):
        b.cyl('chrome', .018, h - .2, (L / 2 - .015, y, .1), seg=8)
        b.box('chrome', (.03, .16, .04), (L / 2 - .01, y + .06, 1.05), bevel=0)
    if solid:
        b.solid(L, w, h)


def bollard():
    b.lathe('dark', [(.27, 0), (.27, .04), (.15, .08), (.13, .34), (.24, .42), (.24, .48), (.14, .55), (0, .56)], seg=22)
    b.lathe('paint', [(.142, .16), (.142, .27)], seg=22)
    b.solid(.4, .4, .56)


def bicycle():
    r = .33
    for x in (-.52, .52):
        with b.at((x, 0, r), (90, 0, 0)):
            b.tube('rubber', [(r * math.cos(a), r * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 33)[:-1]], .019, closed=True)
            b.tube('chrome', [((r - .025) * math.cos(a), (r - .025) * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 33)[:-1]], .008, seg=5, closed=True)
            for k in range(16):
                a = k * math.pi / 8
                b.tube('chrome', [(0, 0, .02 * (-1) ** k), ((r - .03) * math.cos(a), (r - .03) * math.sin(a), 0)], .0016, seg=3)
            b.cyl('chrome', .02, .08, (0, 0, -.04), seg=10)
    j = dict(seat=(-.17, 0, .82), bb=(-.06, 0, .3), head=(.34, 0, .78), low=(.38, 0, .62), rear=(-.52, 0, r), front=(.52, 0, r))
    for p, q in (('seat', 'bb'), ('bb', 'low'), ('seat', 'head'), ('head', 'low'), ('bb', 'rear'), ('seat', 'rear'), ('low', 'front')):
        b.tube('teal', [j[p], j[q]], .016, seg=8)
    b.box('black', (.25, .13, .05), (-.2, 0, .87), bevel=.02, seg=2)
    b.tube('chrome', [(.34, 0, .78), (.32, 0, .95), (.36, .12, .97), (.28, .27, .95)], .011)
    b.tube('chrome', [(.32, 0, .95), (.36, -.12, .97), (.28, -.27, .95)], .011)
    for s in (-1, 1):
        b.cyl('rubber', .016, .1, (.3, s * .2 if s > 0 else s * .3, .955), (-90, 0, 0), seg=8)
    b.cyl('dark', .1, .01, (-.06, .05, .3), (90, 0, 0))
    b.tube('chrome', [(-.33, -.07, .47), (.0, -.12, .52)], .006)


def handcart():
    b.box('wood', (1.5, .85, .05), (0, 0, .5))
    for s in (-1, 1):
        b.box('wood', (1.5, .04, .25), (0, s * .42, .55))
        with b.at((-.1, s * .5, .36), (90, 0, 0)):
            b.lathe('rubber', [(.3, -.04), (.36, -.03), (.36, .03), (.3, .04)], seg=24)
            for k in range(8):
                b.beam('wood', (0, 0, 0), (.31 * math.cos(k * .785), .31 * math.sin(k * .785), 0), .03)
        b.beam('wood', (.7, s * .36, .5), (1.6, s * .3, .78), .05)
    b.beam('wood', (1.58, -.36, .78), (1.58, .36, .78), .045)
    b.box('wood', (.06, .06, .5), (.62, 0, 0))
    with b.at((-.3, 0, .55), (0, 0, 5)):
        fish_box('crate', solid=False)
    with b.at((.35, .02, .55), (0, 0, 88)):
        fish_box('crate2', solid=False)
    b.solid(1.6, 1.1, .85)


def coffee_cart():
    """Somebody has to keep the harbour awake."""
    b.box('hullred', (1.5, .7, .75), (0, 0, .25), bevel=.02)
    b.box('cream', (1.52, .72, .16), (0, 0, .62), bevel=.01)
    b.text('hullred', 'KOPI', .13, .008, (0, -.364, .655), bold=.03)
    b.box('chrome', (1.56, .76, .04), (0, 0, 1.0), bevel=.01)
    for s in (-1, 1):
        with b.at((s * .5, -.4, .24), (90, 0, 0)):
            tyre(.24, .06)
        with b.at((s * .5, .46, .24), (90, 0, 0)):
            tyre(.24, .06)
        b.cyl('chrome', .014, 1.15, (s * .7, .3, 1.0), seg=8)
        b.cyl('chrome', .014, 1.0, (s * .7, -.3, 1.0), seg=8)
    for i in range(8):
        b.box('hullred' if i % 2 else 'cream', (.21, 1.15, .02), (-.735 + i * .21, 0, 2.05), (8, 0, 0), bevel=0)
        b.box('hullred' if i % 2 else 'cream', (.21, .02, .16), (-.735 + i * .21, -.57, 1.83), bevel=0)
    for i, mat in enumerate(('teal', 'red', 'chrome')):
        b.lathe(mat, [(0, 0), (.075, 0), (.075, .26), (.05, .31), (.05, .35), (0, .36)], (-.55 + i * .19, .1, 1.04), seg=18)
    for i in range(9):
        b.box(['orange', 'yellow', 'red', 'teal'][i % 4], (.055, .008, .3), (.1 + i * .07, .28, 1.55), (0, U(-5, 5), 0), bevel=0)
    for i in range(3):
        with b.at((.25 + i * .13, -.15, 1.04)):
            mug('cream')
    b.solid(1.7, .95, 2.0)
    for x, y in ((-.5, -1.15), (.35, -1.3)):
        b.cyl('blue', .15, .4, (x, y, 0), r2=.12)
        b.solid(.3, .3, .4, (x, y, 0))


def arrow(mat, L, w, pos, rot):
    """Painted arrow lying on the ground, pointing +Y."""
    s = w * .3
    b.raw(mat, [(-s, -L / 2, 0), (s, -L / 2, 0), (s, .02, 0), (w, .02, 0), (0, L / 2, 0), (-w, .02, 0), (-s, .02, 0)],
          [(0, 1, 2, 6), (5, 3, 4)], frame(pos, rot))


def pointer(body, mat, ink, z, yaw, L=1.75, h=.32, size=.17):
    """Fingerpost board: read from -Y, pointing +X (turned by yaw)."""
    with b.at((0, 0, z), (0, 0, yaw)):
        out = [(-.3, 0), (L - .3, 0), (L - .08, h / 2), (L - .3, h), (-.3, h)]
        n = len(out)
        b.raw(mat, [(x, -.09, y) for x, y in out] + [(x, -.05, y) for x, y in out],
              [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)])
        b.text(ink, body, size, .008, ((L - .5) / 2, -.09, h / 2 - size * .36), bold=.022)


def quay():
    b.box('floor', (EDGE - 12.1, 33.5, .5), ((EDGE + 12.1) / 2, .75, -.5), bevel=0)
    b.box('floor', (28.5, 6.7, .5), (-2, -12.65, -.5), bevel=0)
    b.box('dado', (.3, 33.4, 3.2), (EDGE - .16, .75, -3.7), bevel=0)
    b.box('dado', (48, .3, 3.2), (8, -15.84, -3.7), bevel=0)
    for i in range(32):                                                           # striped kerb
        y = -15.5 + i
        if abs(y) > 1:
            b.box('paint' if i % 2 else 'black', (.34, .98, .2), (EDGE - .19, y, 0), bevel=.02)
    for i in range(47):
        b.box('paint' if i % 2 else 'black', (.98, .3, .2), (-15 + i, -15.8, 0), bevel=.02)
    for y in (-12.4, -5.2, 7.4, 12.2):
        with b.at((EDGE - 1.1, y, 0)):
            bollard()
    for y in range(-14, 16, 4):
        with b.at((EDGE + .02, y, -.95), (0, 90, 0)):
            tyre(.45, .22)
    # gangway: planks with cleats, rope rail
    with b.at((31.75, 0, 0)):
        L, up = 2.5, .4
        ang = math.degrees(math.atan2(up, L))
        for i in range(4):
            b.box('pale', (L + .1, .25, .045), (0, -.39 + i * .26, up / 2 - .04), (0, -ang, 0))
        for i in range(8):
            x = -1.1 + i * .31
            b.box('walnut', (.045, 1.04, .03), (x, 0, up * (x / L + .5) + .004), (0, -ang, 0), bevel=0)
        for s in (-1, 1):
            top = []
            for x in (-1.15, 0, 1.12):
                z = up * (x / L + .5)
                b.cyl('white', .022, .95, (x, s * .56, z - .02), seg=10)
                top.append((x, s * .56, z + .88))
            for p, q in zip(top, top[1:]):
                P, Q = Vector(p), Vector(q)
                b.tube('rope', [tuple(P.lerp(Q, k / 8) - Vector((0, 0, .09 * math.sin(math.pi * k / 8)))) for k in range(9)], .016, seg=6)
        b.solid(2.6, 1.1, .2, (0, 0, 0), rise=.4)
        for s in (-1, 1):
            b.solid(2.6, .2, 3, (0, s * .72, 0), air=True)

    # the thread to follow: paint on the ground, bulbs overhead
    for x in (28.6, 23.2, 20.6, 18.0, 15.4):
        arrow('paint', 1.5, .52, (x, 0, .004), (0, 0, 90))
    for line, x in (("BAGJA'S", 25.55), ('GARAGE', 26.55)):
        b.text('paint', line, 1.05, .002, (x, 0, .002), (-90, 0, 90), bold=.02, space=1.05)
    for s in (-1, 1):
        poles = [(28.6, s * 3.7), (22.2, s * 3.7), (16.2, s * 3.9)]
        for x, y in poles:
            b.cyl('white', .2, .32, (x, y, 0), r2=.17)
            b.cyl('walnut', .055, 4.0, (x, y, .1), r2=.045, seg=10)
            b.solid(.36, .36, 2, (x, y, 0))
        tops = [(x, y, 4.0) for x, y in poles] + [(12.7, s * 4.0, 4.3)]
        for p, q in zip(tops, tops[1:]):
            P, Q = Vector(p), Vector(q)
            line = lambda k: P.lerp(Q, k) - Vector((0, 0, .5 * math.sin(math.pi * k)))
            b.tube('black', [tuple(line(k / 18)) for k in range(19)], .009, seg=5)
            n = round((Q - P).length / .62)
            for i in range(1, n):
                c = line(i / n)
                b.cyl('black', .02, .06, (c.x, c.y, c.z - .06), seg=8)
                b.ball('lamplit', .042, (c.x, c.y, c.z - .15), seg=10, squash=1.15)
    # signpost by the gangway
    with b.at((29.5, -2.05, 0)):
        b.cyl('walnut', .07, 3.05, r2=.055, seg=12)
        b.ball('paint', .09, (0, 0, 3.03), seg=14)
        with b.at((0, 0, 0), (0, 0, 118)):
            pointer("BAGJA'S GARAGE", 'paint', 'black', 2.42, 0, 2.25, .42, .2)
        with b.at((0, 0, 0), (0, 0, 75)):
            pointer('FISH AUCTION', 'cream', 'hull', 2.02, 0, 1.6, .28, .14)
        with b.at((0, 0, 0), (0, 0, 97)):
            pointer('ICE PLANT', 'cream', 'hull', 1.68, 0, 1.25, .28, .14)
        for i in range(9):
            a = i * .7
            b.ball('walnut', U(.08, .15), (.17 * math.cos(a), .17 * math.sin(a), -.06), seg=8, squash=.8)
        b.solid(.35, .35, 2, (0, 0, 0))
    with b.at((18.6, 2.35, 0), (0, 0, 72)):                                       # A-board half way
        for s in (-1, 1):
            b.box('walnut', (.78, .03, 1.1), (0, s * .22, 0), (s * 12, 0, 0))
        with b.at((0, -.237, 0), (-12, 0, 0)):
            b.box('signboard', (.68, .01, .92), (0, -.002, .12), bevel=0)
            for t, z, sz, mat in (('COME IN', .8, .15, 'cream'), ('6 books', .58, .1, 'paint'), ('1 engineer', .43, .1, 'paint'), ('hot coffee', .28, .1, 'paint')):
                b.text(mat, t, sz, .006, (0, -.006, z), bold=.02)
        b.solid(.7, .55, 1.0)

    # ---- barriers
    for x, mat, z in ((15.7, 'teal', 0), (21.9, 'hullred', 0), (28.1, 'blue', 0), (18.4, 'crate2', 2.6), (25.4, 'shed1', 2.6)):
        with b.at((x, 15.55 + (.1 if z else 0), z), (0, 0, U(-1.2, 1.2) + (180 if x > 20 else 0))):
            container(mat, solid=not z)
    for i in range(17):                                                           # sea rail on the open side
        x = 12.6 + i * 1.18
        b.cyl('white', .03, 1.0, (x, -15.35, 0), seg=10)
    for z in (.5, .98):
        b.tube('white', [(12.6, -15.35, z), (31.5, -15.35, z)], .026, seg=8)
    b.solid(21, .3, 4, (22, -15.3, 0), air=True)
    b.solid(.4, 16, 4, (EDGE - .15, -8.7, 0), air=True)               # either side of the gangway
    b.solid(.4, 16, 4, (EDGE - .15, 8.7, 0), air=True)
    b.solid(21, 1, 4, (22, 14.75, 0), air=True)
    b.solid(.5, 7, 4, (12.4, -12.5, 0), air=True)
    b.solid(.5, 7, 4, (12.4, 12.5, 0), air=True)
    for i, (x, y) in enumerate(((12.9, -10.3), (12.9, -11.1), (12.95, -12.0), (12.9, -13.0), (12.9, -14.0))):
        for k in range([3, 2, 3, 1, 2][i]):
            with b.at((x, y, k * .3), (0, 0, 90 + U(-6, 6))):
                crate(['crate', 'crate2', 'yellow'][(i + k) % 3], .75, .5, .3)

    # ---- things left on the quay
    with b.at((22.6, -8.6, 0), (0, 0, 24)):
        coffee_cart()
    with b.at((27.0, 5.9, 0), (0, 0, 205)):
        handcart()
    for x, y, r_, n in ((29.9, -4.6, 8, 3), (29.8, -5.6, -14, 2), (29.0, -5.1, 30, 1), (30.2, 3.9, 3, 2), (25.0, 11.4, 20, 3), (24.2, 11.7, -8, 2)):
        for k in range(n):
            with b.at((x + U(-.03, .03), y + U(-.03, .03), k * .3), (0, 0, r_ + U(-5, 5))):
                fish_box(R.choice(['crate', 'crate2'])) if k == n - 1 else crate(R.choice(['crate', 'crate2']), .7, .45, .3)
    for x, y, r_, sz in ((19.3, 10.6, 5, 2), (17.6, 11.0, -12, 1)):
        with b.at((x, y, 0), (0, 0, r_)):
            pallet()
            for k in range(sz * 2):
                with b.at((-.28 + .56 * (k % 2), U(-.05, .05), .132 + .42 * (k // 2)), (0, 0, U(-6, 6))):
                    carton(.52, .6, .42)
    for x, y, mat in ((29.6, 9.8, 'blue'), (28.9, 10.2, 'red'), (29.4, 10.6, 'blue'), (17.2, -12.9, 'teal'), (17.9, -13.2, 'orange')):
        with b.at((x, y, 0), (0, 0, U(0, 360))):
            barrel(mat)
    for x, y in ((30.4, 6.3), (30.2, -9.7), (19.8, -13.4)):
        with b.at((x, y, 0), (0, 0, U(0, 360))):
            coil(.34, 8, .026)
    for x, y, k in ((26.6, -13.0, 1.15), (28.1, -13.2, 1.0)):
        with b.at((x, y, 0)):
            net_pile()
            b.solid(1.2, 1.2, .3)
    for x, y in ((20.4, -3.5), (25.0, 3.55)):
        with b.at((x, y, 0), (0, 0, U(0, 90))):
            cone()
            b.solid(.26, .26, .45)
    with b.at((16.0, -11.2, 0), (0, 0, 15)):                                      # net drying on a rack
        for x in (-1.7, 1.7):
            for s in (-1, 1):
                b.beam('pale', (x, s * .6, 0), (x, 0, 1.95), .06)
        b.beam('pale', (-2.0, 0, 1.92), (2.0, 0, 1.92), .06)
        for i in range(34):
            x = -1.8 + i * 3.6 / 33
            for s in (-1, 1):
                b.tube('net', [(x + U(-.03, .03), s * .02, 1.98), (x + U(-.05, .05), s * .28, 1.1), (x + U(-.08, .08), s * .5, U(.25, .45))], .006, seg=3)
        for z, y in ((1.5, .16), (1.0, .32), (.55, .44)):
            for s in (-1, 1):
                b.tube('net', [(-1.8 + k * .3, s * y, z + U(-.04, .04)) for k in range(13)], .006, seg=3)
        for i in range(9):
            b.ball('orange', .055, (-1.7 + i * .42, .5, .3 + U(-.05, .05)), seg=10)
        b.solid(4, 1.2, 1.9)
    for x, y, a, c in ((24.6, -2.3, 1.3, .55), (17.1, 1.7, .9, .5), (27.6, 7.9, 1.5, .8), (19.9, -6.2, 1.1, .7), (30.3, 1.9, .8, .4)):   # puddles
        n = 40
        wob = lambda k, q: 1 + .2 * math.sin(4 * math.pi * k / n + q) + .13 * math.sin(6 * math.pi * k / n + 2 * q)
        b.raw('wet', [(x + a * math.cos(k * 2 * math.pi / n) * wob(k, x), y + c * math.sin(k * 2 * math.pi / n) * wob(k, y + 2), .003)
                      for k in range(n)], [tuple(range(n))])
    for i in range(16):                                                           # drain
        b.box('dark', (.34, .98, .008), (13.55, -7.65 + i * 1.02, 0), bevel=0)
    for i in range(26):
        b.sheet(R.choice(['paper', 'paper2']), .21, .297, (U(13, 31), R.choice([-1, 1]) * U(4.2, 13), .004 + i * .0001), (0, 0, U(0, 360)), U(0, .03))
    # deck lamp at the corner
    b.cyl('dark', .1, 6.5, (30.6, -14.2, 0), r2=.06)
    b.beam('dark', (30.6, -14.2, 6.45), (29.2, -13.3, 6.7), .07)
    b.box('dark', (.6, .24, .1), (29.1, -13.25, 6.62), (0, 0, 148))
    b.solid(.3, .3, 3, (30.6, -14.2, 0))


# ------------------------------------------------------------------ shopfront
def shopfront():
    F = 12.36                                         # plane of the front wall, facing +X
    with b.at((F, 0, 0), (0, 0, 90)):                 # local: -Y looks out over the quay, X runs along the front
        ridge, eave, W = 8.6, 6.35, 9.45
        for s in (-1, 1):
            b.box('wall', (6.05, .1, 1.15), (s * 6.42, .02, 0), bevel=.01)
            b.box('hullred', (6.07, .12, .1), (s * 6.42, .01, 1.15), bevel=.01)
            b.ripple('tin', 6.05, 5.2, (s * 6.42, 0, 1.24))
            b.box('frame', (.22, .26, 4.72), (s * 3.5, -.06, 0), bevel=.02)       # door jambs, hazard striped
            for k in range(9):
                b.box('paint' if k % 2 else 'black', (.23, .012, .2), (s * 3.5, -.196, .1 + k * .2), bevel=0)
            b.box('cream', (.2, .16, eave + .1), (s * W, -.02, 0), bevel=.02)
            b.beam('cream', (s * (W + .3), -.12, eave - .03), (0, -.12, ridge + .08), .07, .26)
        b.ripple('tin', 6.8, 1.8, (0, 0, 4.62))
        b.ripple('tin', 2 * W, 0, (0, 0, 6.4), top=lambda x: max(.01, (ridge - eave) * (1 - abs(x) / W)))
        b.box('frame', (7.2, .3, .24), (0, -.08, 4.56), bevel=.02)
        # sign
        b.box('signboard', (9.6, .16, 1.62), (0, -.16, 4.86), bevel=.02)
        for z in (4.86, 6.4):
            b.box('paint', (9.7, .2, .08), (0, -.17, z), bevel=.01)
        for s in (-1, 1):
            b.box('paint', (.08, .2, 1.6), (s * 4.81, -.17, 4.88), bevel=.01)
        b.text('hullred', "BAGJA'S GARAGE", 1.02, .1, (0, -.24, 5.42), bold=.045, space=1.02)
        b.text('cream', "BAGJA'S GARAGE", 1.02, .03, (0, -.34, 5.42), bold=.028, space=1.035)
        b.text('paint', 'BACKEND  &  SYSTEMS  ENGINEER', .25, .02, (0, -.24, 5.07), bold=.02, space=1.25)
        for x in (-3.9, -1.95, 0, 1.95, 3.9):                                     # swan-neck lamps
            b.tube('black', [(x, -.05, 6.75), (x, -.35, 6.98), (x, -.75, 6.98), (x, -.98, 6.84)], .02, seg=8)
            with b.at((x, -1.0, 6.84), (-24, 0, 0)):
                b.lathe('hullred', [(.2, -.14), (.17, -.08), (.06, .0), (.03, .05), (0, .06)], seg=20)
                b.lathe('cream', [(.05, -.02), (.19, -.138)][::-1], seg=20)
                b.ball('lamplit', .05, (0, 0, -.13), seg=12)
        with b.at((0, -.02, 7.55), (90, 0, 0)):                                   # vent in the gable
            b.lathe('cream', [(.42, 0), (.5, 0), (.5, .12), (.42, .12)], seg=32)
            for k in range(6):
                b.box('dark', (.14, .4, .02), (.2 * math.cos(k * 1.047), .2 * math.sin(k * 1.047), .04), (24, 0, k * 60 - 90), bevel=0)
            b.cyl('dark', .08, .1)
        # windows, one with an awning
        for s in (-1, 1):
            window(1.9, 1.25, (s * 6.7, -.04, 1.75), (0, 0, 0), 2, 'cream')
            for k in range(9):
                b.cyl('dark', .011, 1.3, (s * 6.7 - .88 + k * .22, -.11, 1.72), seg=6)
            b.box('cream', (2.2, .3, .06), (s * 6.7, -.12, 1.64), bevel=.01)
            for k in range(11):
                b.box('cream' if k % 2 else 'orange', (.21, 1.0, .02), (s * 6.7 - 1.05 + k * .21, -.5, 3.28), (20, 0, 0), bevel=0)
                b.box('cream' if k % 2 else 'orange', (.21, .015, .17), (s * 6.7 - 1.05 + k * .21, -.965, 2.95), bevel=.004)
        # beside the door
        with b.at((-4.55, -.09, 2.0)):
            b.box('black', (1.0, .06, .5), bevel=.02)
            b.text('neon', 'OPEN', .3, .02, (0, -.03, .14), bold=.0, space=1.1)
            b.tube('neon', [(-.44, -.05, .06), (.44, -.05, .06), (.44, -.05, .44), (-.44, -.05, .44)], .01, seg=6, closed=True)
        with b.at((4.4, -.06, 1.35), (0, 0, 0)):
            for x, z, w, h, mat in ((0, 0, .42, .6, 'paper'), (.5, .12, .36, .5, 'cover3'), (.02, .68, .4, .3, 'cover1')):
                b.box(mat, (w, .008, h), (x, 0, z), (0, U(-4, 4), 0), bevel=0)
        for s in (-1, 1):
            b.box('black', (.12, .1, .2), (s * 3.95, -.08, 3.2), bevel=.01)
            b.lathe('black', [(.13, 0), (.11, .06), (.04, .12), (0, .13)], (s * 3.95, -.2, 3.28), seg=16)
            b.ball('lamplit', .055, (s * 3.95, -.2, 3.18), seg=12)
        with b.at((8.7, -.32, 3.5)):                                              # air conditioner
            b.box('white', (.85, .36, .6), bevel=.02)
            for r_ in (.06, .12, .18, .23):
                b.tube('dark', [(-.12 + r_ * math.cos(a), -.19, .3 + r_ * math.sin(a)) for a in np.linspace(0, 6.283, 21)[:-1]], .005, seg=4, closed=True)
            b.tube('white', [(.3, .1, 0), (.3, .2, -.6), (.3, .24, -3.3)], .025)
        b.box('steel', (.45, .16, .6), (-8.5, -.12, 1.6), bevel=.02)
        b.tube('steel', [(-8.5, -.1, 2.2), (-8.5, -.1, 6.0)], .022)
        for x, z in ((8.35, 2.0), (-8.45, 2.75)):
            with b.at((x, -.12, z), (90, 0, 0)):
                ring()
        # what gathers along a wall
        with b.at((-6.6, -.75, 0)):
            b.box('wood', (1.9, .42, .05), (0, 0, .42))
            for s in (-1, 1):
                b.box('walnut', (.07, .38, .42), (s * .8, 0, 0))
            b.solid(1.9, .42, .47)
            with b.at((.55, 0, .47)):
                mug('red')
        for x, y, dead in ((-4.25, -.6, False), (4.25, -.6, False), (-7.95, -.65, True)):
            with b.at((x, y, 0), (0, 0, U(0, 360))):
                plant(dead)
            b.solid(.4, .4, .35, (x, y, 0))
        with b.at((6.4, -.62, .0), (0, 0, 4)):
            with b.at((0, 0, 0), (-9, 0, 0)):
                bicycle()
            b.solid(1.6, .5, 1)
        for x, y, mat in ((8.1, -.7, 'blue'), (8.75, -.85, 'red'), (8.4, -1.35, 'teal')):
            with b.at((x, y, 0), (0, 0, U(0, 360))):
                barrel(mat)
        for x, y, k in ((-8.8, -.7, 3), (-8.75, -1.35, 2)):
            for i in range(k):
                with b.at((x, y, i * .3), (0, 0, U(-6, 6))):
                    crate(['crate', 'crate2', 'crate'][i], .7, .45, .3)
        with b.at((-8.75, -1.35, .6)):
            buoy(.2)
        for i in range(3):
            with b.at((5.0 + U(-.03, .03), -.62, i * .2), (0, 0, U(0, 90))):
                tyre()
        b.solid(.6, .6, .6, (5.0, -.62, 0))
    # the building behind the front
    for s in (-1, 1):
        slope = math.degrees(math.atan2(2.25, 9.45))
        L = math.hypot(2.25, 9.45) + .55
        with b.at((.2, 0, 8.63), (0, 0, 0 if s < 0 else 180)):
            b.ripple('roof', 26, L, (0, 0, 0), (-90 - slope, 0, 0), pitch=.24, amp=.022)
            b.ripple('roof', 26, L, (0, 0, -.05), (90 + slope, 0, 0), pitch=.24, amp=.022)
    b.cyl('roof', .13, 26, (-12.8, 0, 8.62), (0, 90, 0), seg=12)
    b.ripple('tin', 24.8, 6.3, (0, 9.36, 0), (0, 0, 180))
    b.box('wall', (24.7, .06, .92), (0, -9.36, 0), bevel=0)
    b.ripple('tin', 24.7, 1.2, (0, -9.36, 5.14))
    for i in range(6):
        b.box('cream', (.74, .08, 4.24), (-12 + i * 4.8, -9.36, .92), bevel=.01)


# ------------------------------------------------------------------ further along (no lightmap)
def shed(x, y, w, d, h, mat, roof='roof'):
    with b.at((x, y, 0), (0, 0, 90)):
        b.ripple(mat, w, h, (0, -d / 2, 0), pitch=.5, amp=.05)
        b.ripple(mat, w, 0, (0, -d / 2, h), pitch=.5, amp=.05, top=lambda q: max(.02, 2.4 * (1 - abs(q) / (w / 2))))
        for s in (-1, 1):
            b.ripple(mat, d, h, (s * w / 2, 0, 0), (0, 0, 90 * s), pitch=.5, amp=.05)
            b.ripple(roof, d + 1, math.hypot(2.4, w / 2) + .4, (0, 0, h + 2.45), (-90 - math.degrees(math.atan2(2.4, w / 2)), 0, 90 if s > 0 else -90), pitch=.5, amp=.05)
        b.box('dark', (w * .34, .1, h * .62), (0, -d / 2 - .02, 0))
        for k in range(8):
            b.box('steel', (w * .33, .06, .04), (0, -d / 2 - .09, .1 + k * h * .075), bevel=0)
        for s in (-1, 1):
            b.box('glass', (w * .16, .1, 1.2), (s * w * .34, -d / 2 - .04, h * .55), bevel=0)


def tree(x, y, s=1.0):
    b.cyl('walnut', .22 * s, 3.2 * s, (x, y, 0), r2=.13 * s, seg=10)
    for i in range(15):
        a, r_ = U(0, 6.28), U(.2, 2.1) * s
        z = (2.9 + U(0, 2.4) * (1 - r_ / (3 * s))) * s
        b.ball('leaf', U(.7, 1.15) * s, (x + r_ * math.cos(a), y + r_ * math.sin(a), z), seg=9, squash=.6, rot=(U(-20, 20), U(-20, 20), U(0, 90)))


def neighbours():
    b.box('floor', (EDGE + 40, 70, .5), ((EDGE - 40) / 2, 52.5, -.5), bevel=0)
    b.box('floor', (30, 33.5, .5), (-31, .75, -.5), bevel=0)
    b.box('dado', (.3, 70, 3.2), (EDGE - .16, 52.5, -3.7), bevel=0)
    shed(3, 27.5, 17, 24, 6.6, 'shed2')
    shed(3, 45.5, 16, 24, 7.4, 'shed3')
    shed(3, 63, 17, 24, 6.4, 'shed1')
    shed(-30, 6, 18, 14, 6.5, 'shed1')
    shed(-31, 27, 20, 14, 8, 'shed3')
    for x, y, s in ((-18, 12.5, 1.25), (-17.5, -3, 1.1), (-19, 3.5, 1.4), (17.5, 36.5, .9), (17.2, 54.2, 1.1), (-17, 19, 1.3)):
        tree(x, y, s)
    for i, (x, y) in enumerate(((17.5, 24), (20, 25.2), (18, 33), (26, 30), (22, 41), (18.5, 48), (26, 58))):
        with b.at((x, y, 0), (0, 0, U(-9, 9) + 90 * (i % 2))):
            container(['blue', 'hullred', 'teal', 'orange', 'shed1'][i % 5], solid=False)
    for y in (22, 38, 54, 70):
        b.cyl('dark', .1, 7, (30.5, y, 0), r2=.06)
        b.beam('dark', (30.5, y, 7), (28.7, y, 7.3), .08)
    with b.at((-14, 36, 0)):                                                      # water tower
        for s in (-1, 1):
            for q in (-1, 1):
                b.beam('steel', (s * 1.6, q * 1.6, 0), (s * 1.0, q * 1.0, 10), .2)
        b.cyl('shed2', 2.2, 3.2, (0, 0, 10), seg=24)
        b.lathe('roof', [(2.3, 0), (0, .9)], (0, 0, 13.2), seg=24)


HOME = (EDGE + 3.02, 0, 0)
with part('boat', HOME):
    with b.at(HOME, (0, 0, 180)):
        boat()
with part('quay', (0, 0, 0)):
    quay()
    shopfront()
harbour = b.build('harbour')
assert len(harbour.data.polygons) == len(b.faces)
harbour.data.attributes.new('span', 'INT', 'FACE').data.foreach_set('value', range(len(b.faces)))
harbour.data.calc_loop_triangles()
print('HARBOUR tris', len(harbour.data.loop_triangles), {k: v[1] - v[0] for k, v in spans.items()}, 'colliders', len(b.colliders))

near = b
b = props.b = Builder(props.M, seed=5)
neighbours()
far = b.build('far')
far.data.calc_loop_triangles()
print('FAR tris', len(far.data.loop_triangles))
json.dump(dict(materials=props.M, colliders=near.colliders, marks=marks, home=[HOME[0], 0, -HOME[1]]),
          open(f'{bake.OUT}/harbour.json', 'w'), separators=(',', ':'))

bake.drop_faces(harbour, lambda f: all(v.co.z < WATER - .5 for v in f.verts)
                or f.normal.z < -.9 and all(abs(v.co.z + .5) < .02 for v in f.verts))
sea = Builder(dict(sea=dict(color='#2b3f42', rough=.3)), seed=1)
sea.box('sea', (400, 400, .1), (100, 0, WATER - .1), bevel=0)
sea.build('sea')
hall = Builder(props.M, seed=1)                       # stands in for the hall, so no light comes through the walls
hall.box('wall', (24, 18, 6), (0, 0, 0), bevel=0)
hall.build('hall')
bg = bake.world(sky=True)
bake.preview()
bake.bake(harbour, 'harbour', bg)
bake.export(bake.split(harbour, spans) + [far], 'harbour')
