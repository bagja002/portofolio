"""Props and materials shared by the garage and the harbour.

`start(seed)` resets Blender and points every prop at a fresh Builder; import the
names afterwards: `props.start(11); from props import *`.
"""
import math

import numpy as np
from mathutils import Vector

from kit import Builder, frame, reset

M = dict(
    floor=dict(color='#a39a8c', tex='concrete', tile=4, rough=.95),
    wall=dict(color='#cfc6b2', tex='plaster', tile=4),
    dado=dict(color='#3f7573', tex='plaster', tile=4, rough=.8),
    ceiling=dict(color='#77716a', tex='metal', tile=3),
    steel=dict(color='#54605f', tex='metal', tile=1.5, rough=.75, metal=.2),
    frame=dict(color='#2f3b3b', tex='metal', tile=1.5, rough=.7, metal=.3),
    paint=dict(color='#e0a526', tex='plaster', tile=2.2, rough=.8),
    white=dict(color='#d9d5ca', tex='metal', tile=1.5, rough=.6),
    board=dict(color='#e9e7df', rough=.35),
    red=dict(color='#b03a25', tex='metal', tile=1.5, rough=.6),
    blue=dict(color='#2b5f7e', tex='metal', tile=1.5, rough=.55),
    teal=dict(color='#3b8580', tex='metal', tile=1.5, rough=.55),
    orange=dict(color='#dd6a1f', rough=.5),
    yellow=dict(color='#e3b035', rough=.55),
    crate=dict(color='#2f74a0', rough=.6),
    crate2=dict(color='#c9552f', rough=.6),
    black=dict(color='#1b1c1d', rough=.55),
    dark=dict(color='#33363a', tex='metal', tile=1, rough=.6, metal=.3),
    chrome=dict(color='#b9bcbd', rough=.28, metal=.9),
    rubber=dict(color='#202020', rough=.9),
    wood=dict(color='#b98a58', tex='wood', tile=.9),
    pale=dict(color='#d6b78a', tex='wood', tile=.9),
    walnut=dict(color='#6f4a30', tex='wood', tile=.9, rough=.7),
    boat=dict(color='#4f8f96', tex='metal', tile=1.2, rough=.75),
    boat2=dict(color='#e6dcc4', tex='metal', tile=1.2, rough=.75),
    card=dict(color='#c1935f', tex='cardboard', tile=.8),
    card2=dict(color='#a67c4d', tex='cardboard', tile=.8),
    tape=dict(color='#d8c493', rough=.4),
    paper=dict(color='#ece5d4', rough=.95),
    paper2=dict(color='#d9c9a3', rough=.95),
    fabric=dict(color='#7c5138', tex='fabric', tile=.35),
    cushion=dict(color='#c58a34', tex='fabric', tile=.3),
    navy=dict(color='#2b3d52', tex='fabric', tile=.3),
    rug=dict(color='#8c3f30', tex='fabric', tile=.4),
    rug2=dict(color='#d7b98a', tex='fabric', tile=.4),
    rope=dict(color='#bfa172', tex='fabric', tile=.12),
    net=dict(color='#3c6a5b', rough=.9),
    leaf=dict(color='#5b7a3c', rough=.8),
    clay=dict(color='#a7593a', rough=.9),
    cover1=dict(color='#7d2f27', rough=.7), cover2=dict(color='#264a52', rough=.7),
    cover3=dict(color='#b88a35', rough=.7), cover4=dict(color='#3c4a35', rough=.7),
    cover5=dict(color='#cbbf9f', rough=.7),
    screen=dict(color='#0d1514', rough=.18),
    lamp=dict(color='#fff0d8', glow=9),
    led=dict(color='#62ffb0', glow=3),
    glowscreen=dict(color='#f0a92e', glow=1.6),
)
COVERS = ['cover1', 'cover2', 'cover3', 'cover4', 'cover5']

b = R = U = None
books, screens, marks = {}, [], {}


def start(seed):
    global b, R, U
    reset()
    b = Builder(M, seed=seed)
    R = b.rng
    U = R.uniform
    return b


# ------------------------------------------------------------------ props
def carton(w=.5, d=.4, h=.35, open_=False, solid=True, mat=None):
    mat = mat or R.choice(['card', 'card', 'card2'])
    if open_:
        t = .008
        b.box(mat, (w, d, t), bevel=0)
        for s in (-1, 1):
            b.box(mat, (w, t, h), (0, s * d / 2, 0), bevel=0)
            b.box(mat, (t, d, h), (s * w / 2, 0, 0), bevel=0)
            b.box(mat, (w, d / 2, t), (0, s * (d / 2 + d * .2), h - d * .14), (s * -U(35, 60), 0, 0), bevel=0)
            b.box(mat, (w / 2, d, t), (s * (w / 2 + w * .2), 0, h - w * .1), (0, s * U(25, 55), 0), bevel=0)
    else:
        b.box(mat, (w, d, h), bevel=.006)
        b.box('tape', (w + .004, .055, h + .003), bevel=0)
        if R.random() < .6:
            b.box('paper', (.13, .003, .09), (w * .22, -d / 2, h * .5), bevel=0)
    if solid:
        b.solid(w, d, h)


def stack(cols):
    """cols: [(x, y, [(w, d, h, yaw), ...]), ...]"""
    for x, y, items in cols:
        z = 0
        for i, (w, d, h, yaw) in enumerate(items):
            with b.at((x + U(-.03, .03), y + U(-.03, .03), z), (0, 0, yaw)):
                carton(w, d, h, open_=(i == len(items) - 1 and R.random() < .35))
            z += h


def tome(w=.17, h=.24, t=.035, mat=None):
    """Closed small book lying flat."""
    mat = mat or R.choice(COVERS)
    b.box('paper', (w - .012, h - .014, t - .008), (.002, 0, .004), bevel=0)
    b.box(mat, (w, h, .004), (0, 0, 0), bevel=0)
    b.box(mat, (w, h, .004), (0, 0, t - .004), bevel=0)
    b.box(mat, (.005, h, t), (-w / 2, 0, 0), bevel=0)


def tome_open(w=.17, h=.24):
    for s in (-1, 1):
        b.sheet(R.choice(COVERS), w, h, (s * w / 2, 0, .004))
        pts = [(s * w * i / 5, .03 * math.sin(min(1, i / 5 * 2.4) * math.pi / 2) - .012 * i / 5) for i in range(6)]
        v = [(x, y, z + .006) for x, z in pts for y in (-h / 2 + .006, h / 2 - .006)]
        b.raw('paper', v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)[::s] for i in range(5)])


def crate(mat='crate', w=.6, d=.4, h=.3, solid=True):
    t = .025
    b.box(mat, (w, d, t), bevel=.004)
    for s in (-1, 1):
        for z, hh in ((0, h * .3), (h * .42, h * .16), (h * .72, h * .28)):
            b.box(mat, (w, t, hh), (0, s * (d / 2 - t / 2), z), bevel=.004)
            b.box(mat, (t, d, hh), (s * (w / 2 - t / 2), 0, z), bevel=.004)
        for x in (-w / 2 + .03, -w / 6, w / 6, w / 2 - .03):
            b.box(mat, (.04, t, h), (x, s * (d / 2 - t / 2), 0), bevel=0)
        for q in (-.03, .03):
            b.box(mat, (.045, .045, h + .01), (s * (w / 2 - .02), (d / 2 - .02) * (1 if q > 0 else -1), 0), bevel=.004)
    if solid:
        b.solid(w, d, h)


def wood_box(w=.8, d=.8, h=.8, mat='wood', solid=True):
    b.box('walnut', (w - .06, d - .06, h - .02), (0, 0, .01), bevel=0)
    n = max(3, round(h / .16))
    for s in (-1, 1):
        for i in range(n):
            z = i * h / n
            b.box(mat, (w, .022, h / n - .012), (0, s * d / 2, z), bevel=.003)
            b.box(mat, (.022, d, h / n - .012), (s * w / 2, 0, z), bevel=.003)
        for q in (-1, 1):
            b.box(mat, (.08, .02, h), (s * (w / 2 - .04), q * (d / 2 + .018), 0), bevel=.003)
            b.box(mat, (.02, .08, h), (s * (w / 2 + .018), q * (d / 2 - .04), 0), bevel=.003)
    for i in range(n):
        b.box(mat, (w + .02, d / n - .01, .022), (0, -d / 2 + (i + .5) * d / n, h - .01), bevel=.003)
    if solid:
        b.solid(w + .04, d + .04, h + .012)


def pallet(solid=True):
    for y in (-.36, 0, .36):
        b.box('pale', (1.2, .09, .09), (0, y, .02), bevel=.004)
    for i in range(6):
        b.box('pale', (.13, .8, .022), (-.52 + i * .208, 0, .11), (0, 0, U(-1.5, 1.5)), bevel=.003)
    if solid:
        b.solid(1.2, .8, .13)


def barrel(mat='blue', solid=True):
    r, h = .29, .88
    b.lathe(mat, [(0, .02), (r - .02, .02), (r, 0), (r, .28), (r + .013, .29), (r + .013, .31), (r, .32), (r, .57),
                  (r + .013, .58), (r + .013, .6), (r, .61), (r, h), (r - .02, h), (r - .025, h - .02), (0, h - .02)], seg=28)
    b.cyl('chrome', .035, .02, (.17, 0, h - .022))
    if solid:
        b.solid(.56, .56, h)


def buoy(r=.25, mat='orange'):
    b.ball(mat, r, seg=24, squash=1.08)
    b.cyl('black', r * .2, r * .36, (0, 0, r * 2.08))
    b.tube('rope', [(r * .16 * math.cos(a), 0, r * 2.46 + r * .16 * math.sin(a)) for a in np.linspace(0, 6.28, 10)[:-1]],
           .012, closed=True)


def ring(r=.32, t=.07):
    n = 32
    circle = lambda a, rr: (rr * math.cos(a), rr * math.sin(a), 0)
    for q in range(8):
        a0 = q * math.pi / 4
        b.tube('crate2' if q % 2 else 'white', [circle(a0 + i * math.pi / 4 / 5, r) for i in range(6)], t, seg=10)
    b.tube('rope', [circle(2 * math.pi * i / n, r + t + .012 + .02 * abs(math.sin(i * math.pi / 8))) for i in range(n)],
           .008, seg=5, closed=True)


def coil(r=.26, turns=6, rr=.022):
    pts = []
    for i in range(turns * 18):
        a = i * 2 * math.pi / 18
        lay = (i // 18) % 3
        pts.append(((r - .045 * lay + U(-.006, .006)) * math.cos(a), (r - .045 * lay + U(-.006, .006)) * math.sin(a),
                    rr + (i / 18) * .028))
    pts += [(r + .1 * k, .06 * k * k, max(rr, pts[-1][2] - .06 * k)) for k in range(1, 7)]
    b.tube('rope', pts, rr, seg=6)


def cable(pts, r=.009, mat='rubber'):
    """Smooth a control polygon into a floor cable."""
    p = [np.array(q if len(q) == 3 else (*q, r), float) for q in pts]
    for _ in range(3):
        p = [p[0]] + [w for a, c in zip(p, p[1:]) for w in (a * .75 + c * .25, a * .25 + c * .75)] + [p[-1]]
    b.tube(mat, p, r, seg=5)


def tangle(n=5, spread=.8, r=.008, mat='rubber'):
    for _ in range(n):
        x, y = U(-.2, .2), U(-.2, .2)
        pts = []
        for i in range(9):
            pts.append((x, y, r + i * .001))
            x += U(-spread, spread) * .7
            y += U(-spread, spread) * .7
        cable(pts, r, mat)


def shelf(w=2.0, h=2.2, d=.45, levels=5, fill=True, solid=True):
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.box('teal', (.045, .045, h), (sx * w / 2, sy * d / 2, 0), bevel=.003)
        b.beam('teal', (sx * w / 2, -d / 2, .2), (sx * w / 2, d / 2, h - .3), .015)
    for i in range(levels):
        z = .12 + i * (h - .2) / (levels - 1)
        b.box('steel', (w, d, .03), (0, 0, z), bevel=.003)
        if not fill or i == levels - 1 and R.random() < .3:
            continue
        x = -w / 2 + .08
        room = (h - .2) / (levels - 1) - .06
        while x < w / 2 - .2:
            k = R.random()
            if k < .42:                               # run of upright books
                for _ in range(R.randint(4, 11)):
                    t, bh = U(.025, .055), U(.22, min(.33, room))
                    if x + t > w / 2 - .06:
                        break
                    b.box(R.choice(COVERS), (t, .18, bh), (x + t / 2, -d / 2 + .13, z + .03), (0, R.choice([0, 0, 0, U(-4, 9)]), 0), bevel=.003)
                    x += t + .003
                x += U(.02, .1)
            elif k < .72:
                cw = min(U(.28, .45), w / 2 - x - .04)
                if cw > .15:
                    with b.at((x + cw / 2, 0, z + .03), (0, 0, U(-7, 7))):
                        carton(cw, U(.28, .36), min(U(.18, .32), room), solid=False)
                x += cw + U(.03, .08)
            elif k < .86:
                with b.at((x + .1, U(-.05, .05), z + .03)):
                    for j in range(R.randint(2, 5)):
                        with b.at((U(-.02, .02), 0, j * .036), (0, 0, U(-14, 14))):
                            tome()
                x += .26
            else:
                b.cyl(R.choice(['red', 'white', 'yellow', 'blue']), .07, .19, (x + .08, U(-.08, .08), z + .03))
                x += .2
    if solid:
        b.solid(w + .06, d + .06, h)


def office_chair():
    for i in range(5):
        a = i * 2 * math.pi / 5
        b.beam('black', (0, 0, .09), (.3 * math.cos(a), .3 * math.sin(a), .07), .045, .03)
        b.ball('rubber', .03, (.3 * math.cos(a), .3 * math.sin(a), 0), seg=10)
    b.cyl('chrome', .025, .36, (0, 0, .08))
    b.box('navy', (.48, .47, .08), (0, 0, .44), bevel=.035, seg=3)
    b.box('black', (.05, .03, .34), (0, .25, .44), (-6, 0, 0))
    b.box('navy', (.44, .07, .52), (0, .28, .62), (-8, 0, 0), bevel=.033, seg=3)
    for s in (-1, 1):
        b.beam('black', (s * .26, .06, .48), (s * .28, .06, .68), .03)
        b.box('black', (.05, .26, .03), (s * .28, .02, .68), bevel=.01)


def lit_screen(w, h, pos):
    """Note where a glowing screen is, so three.js can put text on it."""
    m = b.ctx
    three = lambda v: [round(v[0], 4), round(v[2], 4), round(-v[1], 4)]
    screens.append(dict(w=w, h=h, at=three(m @ Vector(pos)), right=three(m.to_3x3() @ Vector((1, 0, 0))), up=three(m.to_3x3() @ Vector((0, 0, 1)))))


def crt(on=False):
    b.box('boat2', (.42, .2, .37), (0, -.08, .05), bevel=.02, seg=2)
    b.box('boat2', (.32, .24, .28), (0, .12, .08), bevel=.04, seg=2)
    b.cyl('boat2', .13, .05, (0, 0, 0))
    b.box('glowscreen' if on else 'screen', (.33, .012, .25), (0, -.178, .12), bevel=.006)
    if on:
        lit_screen(.31, .23, (0, -.186, .245))


def monitor(w=.6, on=False):
    b.box('black', (.22, .16, .012))
    b.box('black', (.04, .03, .2), (0, .03, 0))
    with b.at((0, 0, .13), (-4, 0, 0)):
        b.box('black', (w, .035, w * .58), bevel=.006)
        b.box('glowscreen' if on else 'screen', (w - .024, .004, w * .58 - .024), (0, -.018, .012), bevel=0)
        if on:
            lit_screen(w - .03, w * .58 - .03, (0, -.022, w * .29))


def keyboard():
    b.box('black', (.42, .14, .016), bevel=.004)
    for r_ in range(5):
        for c in range(14):
            b.box('boat2' if (r_ + c) % 9 else 'orange', (.024, .021, .008), (-.19 + c * .029, .048 - r_ * .025, .015), bevel=0)


def mug(mat='white'):
    b.lathe(mat, [(0, 0), (.036, 0), (.04, .006), (.04, .095), (.035, .095), (.034, .02), (0, .02)], seg=18)
    b.tube(mat, [(.038 + .026 * math.sin(a), 0, .05 + .03 * math.cos(a)) for a in np.linspace(0, math.pi, 7)], .006, seg=6)


def can(mat):
    b.lathe(mat, [(0, 0), (.026, 0), (.032, .008), (.032, .105), (.027, .115), (0, .112)], seg=14)


def cone():
    b.box('orange', (.32, .32, .025), bevel=.01)
    b.lathe('orange', [(.12, .02), (.075, .22)], seg=20)
    b.lathe('white', [(.075, .22), (.056, .32)], seg=20)
    b.lathe('orange', [(.056, .32), (.025, .48), (0, .485)], seg=20)


def rack(lit=True, solid=True):
    w, d, h = .62, .8, 1.95
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.box('black', (.05, .05, h), (sx * (w / 2 - .025), sy * (d / 2 - .025), 0), bevel=.004)
        b.box('dark', (.012, d - .08, h - .06), (sx * (w / 2 - .01), 0, .03), bevel=0)
    b.box('black', (w, d, .05), (0, 0, h - .05))
    b.box('black', (w, d, .08))
    z = .12
    while z < h - .2:
        u = R.choice([.045, .09, .09, .135])
        if R.random() < .82:
            b.box(R.choice(['dark', 'black', 'black', 'steel']), (.5, d - .16, u - .006), (0, -.02, z), bevel=.003)
            for k in range(R.randint(2, 7)):
                b.box('led' if lit and R.random() < .7 else 'chrome', (.008, .004, .008), (-.21 + k * .022, -d / 2 + .058, z + u * .4), bevel=0)
            for k in range(6 if u > .05 else 0):
                b.box('chrome', (.034, .006, u * .6), (.0 + k * .04, -d / 2 + .058, z + u * .15), bevel=0)
        z += u
    if solid:
        b.solid(w, d, h)


def ladder(h=2.6):
    for s in (-.2, .2):
        b.box('yellow', (.03, .06, h), (s, 0, 0), bevel=.004)
    for i in range(9):
        b.box('chrome', (.4, .035, .025), (0, 0, .2 + i * .28), bevel=.004)


def sofa():
    b.box('fabric', (2.1, .85, .3), (0, 0, .1), bevel=.04, seg=3)
    b.box('fabric', (2.1, .24, .5), (0, .34, .36), (-9, 0, 0), bevel=.08, seg=3)
    for s in (-1, 1):
        b.box('fabric', (.24, .88, .5), (s * 1.02, 0, .12), bevel=.08, seg=3)
        b.box('fabric', (.86, .66, .17), (s * .44, -.08, .38), (0, 0, s * 2), bevel=.055, seg=3)
        for q in (-1, 1):
            b.box('walnut', (.06, .06, .1), (s * .95, q * .34, 0))
    b.box('cushion', (.42, .13, .4), (-.62, .12, .54), (-22, 9, 14), bevel=.06, seg=3)
    b.box('navy', (.4, .13, .38), (.5, .1, .54), (-28, -20, -8), bevel=.06, seg=3)
    # blanket sliding off the arm
    n, v, f = 12, [], []
    for i in range(n + 1):
        t = i / n
        z = .66 if t < .4 else .66 - (t - .4) * 1.02
        x = .78 + .45 * min(t / .4, 1) + .05 * max(0, t - .4)
        for j in range(7):
            y = -.34 + j * .1 + .05 * math.sin(t * 6)
            v.append((x, y, z + .018 * math.sin(j * 2.1 + t * 7)))
    for i in range(n):
        for j in range(6):
            a = i * 7 + j
            f.append((a, a + 7, a + 8, a + 1))
    b.raw('rug2', v, f)
    b.solid(2.25, .9, .55)
    b.solid(2.1, .3, .85, (0, .36, 0))


def boat_hull():
    """Clinker rowing boat, keel up on trestles. Origin on the floor."""
    L, W, D, n, m = 4.2, 1.42, .56, 26, 10
    top = 1.18
    def section(t):
        s = math.sin(math.pi * min(1, .06 + t * .9)) ** .62
        return W / 2 * s, D * (1 - .16 * s) + .1 * (2 * t - 1) ** 2
    for inner in (0, 1):
        v, f = [], []
        for i in range(n + 1):
            t = i / n
            hw, dp = section(t)
            for j in range(m + 1):
                a = -math.pi / 2 + math.pi * j / m
                k = 1 - .035 * inner
                step_ = .012 * ((j % 2) - .5) * (1 - inner)
                y = hw * k * math.copysign(abs(math.sin(a)) ** .75, a)
                z = top - D + dp * k * math.cos(a) ** .8 + step_
                v.append((-L / 2 + L * t, y, z))
        for i in range(n):
            for j in range(m):
                q = i * (m + 1) + j
                quad = (q, q + 1, q + m + 2, q + m + 1)
                f.append(quad if inner else quad[::-1])
        b.raw('walnut' if inner else 'boat', v, f)
    for s in (-1, 1):
        b.tube('boat2', [(-L / 2 + L * i / n, s * section(i / n)[0], top - D) for i in range(n + 1)], .032, seg=8)
    b.tube('boat2', [(-L / 2 + L * i / n, 0, top - D + section(i / n)[1] + .015) for i in range(n + 1)], .03, seg=8)
    for x in (-1.15, 1.15):
        b.box('wood', (.09, 1.5, .09), (x, 0, top - D - .12))
        for s in (-1, 1):
            for q in (-.22, .22):
                b.beam('wood', (x + q, s * .62, 0), (x, s * .52, top - D - .06), .06)
    b.solid(3.9, 1.3, 1.16)


def workbench(w=2.8, d=.85, h=.92):
    b.box('wood', (w, d, .07), (0, 0, h - .07), bevel=.008)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.box('wood', (.09, .09, h - .07), (sx * (w / 2 - .1), sy * (d / 2 - .08), 0))
    b.box('pale', (w - .2, d - .1, .03), (0, 0, .24))
    b.solid(w, d, h)


def desk(w=2.9, d=1.05, h=.76):
    b.box('walnut', (w, d, .05), (0, 0, h - .05), bevel=.008)
    for s in (-1, 1):
        b.box('dark', (.45, d - .16, h - .05), (s * (w / 2 - .27), 0, 0))
        for k in range(3):
            b.box('steel', (.4, .02, .2), (s * (w / 2 - .27), -d / 2 + .075, .05 + k * .22))
            b.box('chrome', (.12, .02, .015), (s * (w / 2 - .27), -d / 2 + .058, .15 + k * .22), bevel=0)
    b.solid(w, d, h)


def plant(dead=False):
    b.lathe('clay', [(0, 0), (.13, 0), (.18, .28), (.195, .28), (.195, .33), (.17, .33), (.16, .29), (0, .29)], seg=22)
    for i in range(17):
        a, l, up = U(0, 6.28), U(.35, .75), U(.35, .95)
        c, s = math.cos(a), math.sin(a)
        pts = [(c * l * t, s * l * t, .29 + up * t * (1.6 - t * (1.5 if dead else .9))) for t in np.linspace(0, 1, 6)]
        v = []
        for k, p in enumerate(pts):
            wd = .045 * math.sin(math.pi * min(1, .15 + k / 5 * .85))
            v += [(p[0] - s * wd, p[1] + c * wd, p[2]), (p[0] + s * wd, p[1] - c * wd, p[2])]
        q = [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(5)]
        b.raw('paper2' if dead and i % 3 else 'leaf', v, q)
        b.raw('paper2' if dead and i % 3 else 'leaf', [(x, y, z - .002) for x, y, z in v], [f[::-1] for f in q])


def net_pile():
    for _ in range(26):
        a = U(0, 6.28)
        pts = []
        for i in range(8):
            t = i / 7 * 2 - 1
            rr = .75 * (1 - t * t * .1)
            pts.append((t * rr * math.cos(a) + U(-.09, .09), t * rr * math.sin(a) + U(-.09, .09),
                        max(.01, .34 * (1 - t * t) * U(.7, 1.1))))
        cable(pts, .007, 'net')
    for _ in range(9):
        a, r_ = U(0, 6.28), U(.3, .8)
        b.ball('orange', .05, (r_ * math.cos(a), r_ * math.sin(a), .34 * max(0, 1 - r_ ** 2)), seg=10)


def fan():
    b.cyl('white', .17, .04)
    b.cyl('chrome', .015, 1.0, (0, 0, .03))
    with b.at((0, 0, 1.12), (74, 0, 0)):
        for rr, z in ((.21, .05), (.21, -.05), (.12, .075), (.12, -.075)):
            b.tube('chrome', [(rr * math.cos(a), rr * math.sin(a), z) for a in np.linspace(0, 6.28, 25)[:-1]], .004, seg=5, closed=True)
        for i in range(20):
            a = i * math.pi / 10
            c, s = math.cos(a), math.sin(a)
            for q in (-1, 1):
                b.tube('chrome', [(.03 * c, .03 * s, q * .085), (.12 * c, .12 * s, q * .075), (.21 * c, .21 * s, q * .05)], .002, seg=3)
        for i in range(4):
            b.box('teal', (.15, .08, .004), (.09 * math.cos(i * 1.57), .09 * math.sin(i * 1.57), 0), (18, 0, i * 90), bevel=0)
        b.cyl('teal', .05, .14, (0, 0, -.2))


def tyre(r=.33, w=.2):
    b.lathe('rubber', [(r * .56, .02), (r * .62, 0), (r * .93, .0), (r, .04), (r, w - .04), (r * .93, w), (r * .62, w), (r * .56, w - .02), (r * .56, .02)], seg=28)


def book_heap(n=18, spread=.35):
    """Books poured out in a mound."""
    for i in range(n):
        k = 1 - i / n
        x, y = R.gauss(0, spread) * k, R.gauss(0, spread) * k
        with b.at((x, y, .004 + .17 * (i / n) * max(0, 1 - (x * x + y * y) / (spread * 2) ** 2)), (U(-13, 13), U(-13, 13), U(0, 360))):
            tome_open() if R.random() < .18 else tome(U(.15, .21), U(.21, .29), U(.02, .055))


def poster_roll():
    r = U(.022, .035)
    b.cyl(R.choice(['paper', 'paper2', 'cover2', 'cover3']), r, U(.5, .8), (0, 0, r), (90, 0, 0), seg=12)


def place_book(key, pos, yaw):
    """Reserve a spot for a portfolio volume; three.js puts the book there."""
    m = b.ctx @ frame(pos, (0, 0, yaw))
    c = m.translation
    books[key] = dict(x=round(c.x, 3), y=round(c.z, 3), z=round(-c.y, 3), yaw=round(math.atan2(m[1][0], m[0][0]), 4))


def mark(name, pos, yaw=0):
    """Name a spot for three.js: where somebody sits, what they reach for."""
    m = b.ctx @ frame(pos, (0, 0, yaw))
    c = m.translation
    marks[name] = dict(x=round(c.x, 3), y=round(c.z, 3), z=round(-c.y, 3), yaw=round(math.atan2(m[1][0], m[0][0]), 4))
