"""Harbour warehouse for the portfolio: geometry, colliders, lightmap.

Options are in bake.py. Writes public/room/{room.glb, room.json}, blender/room.blend and
the raw lightmap. Blender is Z-up; room.json is already in three.js axes.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import props  # noqa: E402
props.start(11)
from props import *  # noqa: E402,F403
import bake  # noqa: E402

X, Y, H = 12, 9, 6          # half extents and height of the hall


# ------------------------------------------------------------------ shell
def shell():
    b.box('floor', (2 * X + .4, 2 * Y + .4, .3), (0, 0, -.3), bevel=0)
    b.box('ceiling', (2 * X + .4, 2 * Y + .4, .2), (0, 0, H), bevel=0)

    def wall(w, z0, z1, pos, yaw, th=.3):
        """Plaster panel with a painted dado below 1.3 m."""
        with b.at(pos, (0, 0, yaw)):
            if z0 < 1.3:
                b.box('dado', (w, th, min(z1, 1.3) - z0), (0, 0, z0), bevel=0)
            if z1 > 1.3:
                b.box('wall', (w, th, z1 - max(z0, 1.3)), (0, 0, max(z0, 1.3)), bevel=0)

    wall(2 * X, 0, H, (0, Y + .15, 0), 0)             # shelves side
    wall(2 * Y, 0, H, (-X - .15, 0, 0), 90)           # behind the spawn
    wall(5.6, 0, H, (X + .15, 6.2, 0), 90)            # door side, left
    wall(5.6, 0, H, (X + .15, -6.2, 0), 90)           # door side, right
    wall(6.8, 4.6, H, (X + .15, 0, 0), 90)            # above the door
    # window wall: five bays, sun comes through here
    wall(2 * X, 0, .95, (0, -Y - .15, 0), 0)
    wall(2 * X, 5.1, H, (0, -Y - .15, 0), 0)
    for i in range(6):
        x = -X + i * 2 * X / 5
        wall(.7, .95, 5.1, (x, -Y - .15, 0), 0)
        b.box('steel', (.34, .34, H), (x, -Y + .17, 0), bevel=.02)
        if 0 < i < 5:
            b.solid(.34, .34, H, (x, -Y + .17, 0))
            b.box('steel', (.34, .34, H), (x, Y - .17, 0), bevel=.02)
        # roof truss
        for z, t in ((H - .2, .2), (H - .85, .16)):
            b.box('steel', (.2, 2 * Y, t), (x, 0, z), bevel=.01)
        n = 12
        for k in range(n):
            y0, y1 = -Y + k * 2 * Y / n, -Y + (k + 1) * 2 * Y / n
            a, c = (H - .72, H - .2) if k % 2 else (H - .2, H - .72)
            b.beam('steel', (x, y0, a), (x, y1, c), .07)
    for i in range(5):
        cx = -X + (i + .5) * 2 * X / 5
        w = 2 * X / 5 - .7
        y = -Y - .12
        b.box('paint' if i == 2 else 'white', (w + .1, .34, .06), (cx, -Y - .02, .93))
        for k in range(5):
            b.box('frame', (.055, .08, 4.15), (cx - w / 2 + k * w / 4, y, .95), bevel=.004)
        for k in range(5):
            b.box('frame', (w, .07, .055), (cx, y, .95 + k * 4.1 / 4), bevel=.004)
    for y in (-6, -2, 2, 6):                          # purlins, pipes, tray
        b.box('steel', (2 * X, .12, .14), (0, y, H - .14), bevel=.005)
    for y, r, mat in ((7.6, .11, 'white'), (7.25, .07, 'red'), (-7.4, .09, 'teal')):
        b.cyl(mat, r, 2 * X, (-X, y, H - 1.05), (0, 90, 0))
        for x in range(-11, 12, 3):
            b.cyl(mat, r * 1.35, .1, (x, y, H - 1.05), (0, 90, 0))
    for s in (-.16, .16):
        b.box('dark', (2 * X, .03, .09), (0, 3.4 + s, H - 1.1), bevel=0)
    for i in range(60):
        b.box('dark', (.03, .32, .02), (-X + .2 + i * .4, 3.4, H - 1.1), bevel=0)
    # tube lights, one hanging by a single wire
    for i, (x, y) in enumerate([(-8.4, 0), (-3.6, 0), (1.2, 0), (6, 0), (-3.6, 5.4), (4.2, 5.4), (9.2, 5.4)]):
        tilt = 13 if i == 2 else 0
        with b.at((x, y, H - 1.75), (0, tilt, 0)):
            b.box('white', (1.9, .26, .07), (0, 0, .03))
            for s in (-.07, .07):
                b.cyl('lamp', .02, 1.76, (-.88, s, .005), (0, 90, 0), seg=10)
        for s in (-.8, .8):
            if not (tilt and s > 0):
                b.beam('black', (x + s, y, H - 1.6 + (.18 if tilt else 0)), (x + s, y, H - .5), .012)
    # roller shutter, stuck half way up
    for s in (-3.45, 3.45):
        b.box('steel', (.22, .16, 4.7), (X - .08, s, 0), bevel=.01)
    for k in range(17):
        b.box('teal', (.05, 6.76, .118), (X + .06 + .012 * (k % 2), 0, 2.75 + k * .112), bevel=.012)
    b.box('paint', (.09, 6.76, .12), (X + .05, 0, 2.66), bevel=.01)
    b.cyl('steel', .3, 6.9, (X - .3, -3.45, 4.85), (-90, 0, 0), seg=20)
    # worn walkway lines, the thread that leads through the mess
    for y in (-1.55, 1.55):
        b.box('paint', (2 * X - .6, .1, .004), (0, y, 0), bevel=0)
    for i in range(20):
        b.box('paint', (.42, .1, .004), (X - .55, -3.1 + i * .33, 0), (0, 0, 45), bevel=0)
    # walls are solid from the player's point of view
    t = 1.0
    b.solid(2 * X + 2, t, H, (0, Y + t / 2, 0))
    b.solid(2 * X + 2, t, H, (0, -Y - t / 2, 0))
    b.solid(t, 2 * Y, H, (-X - t / 2, 0, 0))
    for s in (-1, 1):                                 # the door side, either side of the shutter
        b.solid(.34, Y - 3.3, H, (X + .15, s * (Y + 3.3) / 2, 0))
    b.solid(.34, 6.8, H - 2.66, (X + .15, 0, 2.66))


def mess():
    """Second layer: the things nobody ever put back."""
    for x, y, n, sp in ((-8.9, 1.0 + 1.0, 14, .3), (-4.9, 3.6, 22, .42), (.9, 3.9, 26, .5), (-3.6, -4.6, 20, .4), (3.4, -4.2, 18, .4),
                        (5.0, 6.7, 26, .45), (9.6, 1.9, 16, .35), (-9.7, -5.6, 20, .4), (1.4, -1.9, 12, .3), (6.0, -7.0, 14, .35)):
        with b.at((x, y, 0)):
            book_heap(n, sp)
    for x, y, r_, sz in ((-9.8, -3.8, 18, (.7, .55, .5)), (-9.5, -4.5, -25, (.5, .4, .35)), (-5.6, 4.6, 40, (.6, .5, .45)), (.1, 2.4, -14, (.55, .45, .4)),
                         (4.9, 3.0 - .4, 8, (.5, .5, .4)), (-.6, -4.9, 28, (.65, .5, .42)), (3.4, -2.35, -35, (.6, .45, .4)), (8.9, 2.3, 22, (.6, .5, .45)),
                         (6.6, 6.9, -10, (.7, .55, .5)), (-7.4, 6.4, 12, (.75, .6, .5)), (-6.5, 6.9, -21, (.5, .45, .4)), (10.6, -1.0 - 1.1, -8, (.5, .4, .35))):
        with b.at((x, y, 0), (0, 0, r_)):
            carton(*sz, open_=R.random() < .55)
    with b.at((-9.75, -3.85, .5), (0, 0, -9)):
        carton(.5, .4, .3, open_=True)
    with b.at((-7.35, 6.4, .5), (0, 0, -20)):
        carton(.55, .45, .35)
    for x, y, r_ in ((-1.9, -2.6, 70), (5.6, 4.9 + .9, 200), (-4.0, 6.3, 120)):       # tipped boxes
        with b.at((x, y, .2), (90, 0, r_)):
            carton(.48, .4, .42, open_=True, solid=False)
        b.solid(.5, .45, .4, (x, y, 0), r_)
    for i in range(4):
        with b.at((4.9 + U(-.04, .04), -5.5 + U(-.04, .04), i * .2), (0, 0, U(0, 90))):
            tyre()
    b.solid(.6, .6, .8, (4.9, -5.5, 0))
    with b.at((4.15, -5.25, .06), (68, 0, 60)):
        tyre()
    with b.at((-3.4, -2.15, 0)):
        tyre(.3, .18)
        b.solid(.5, .5, .18)
    with b.at((.3, 7.0, .02), (0, 90, -23)):                                          # a second ladder, on the floor
        with b.at((0, 0, 0), (0, 0, 90)):
            ladder(2.4)
    for i in range(9):                                                                # loose planks
        with b.at((8.6 + U(-.2, .2), .55 + 1.0 + U(-.25, .25), .01 + i * .03), (0, 0, 64 + U(-13, 13))):
            b.box(R.choice(['wood', 'pale', 'walnut']), (U(1.2, 2.1), .13, .026), bevel=.003)
    b.solid(1.6, .5, .28, (8.6, 1.55, 0), 64)
    with b.at((-7.9, -2.35, .22), (0, 96, 140)):
        office_chair()
    b.solid(.9, .6, .5, (-8.15, -2.2, 0), 140)
    for i in range(22):
        with b.at((U(-10.5, 10.5), R.choice([-1, 1]) * U(1.4, 7), 0), (0, 0, U(0, 360))):
            poster_roll()
    for x, y in ((-10.6, .75 + 1.6), (2.0, 4.6), (11.2, 2.9)):
        with b.at((x, y, 0), (0, 0, U(0, 360))):
            plant(x > 0)
        b.solid(.36, .36, .33, (x, y, 0))
    with b.at((-2.1, -3.9, 0), (0, 0, 31)):
        crt()
        b.solid(.42, .5, .42)
    with b.at((-10.3, 1.75 + 5.6, 0), (0, 0, 100)):
        crate()
    for i in range(120):                                                              # drifts of paper by the walls
        side = R.choice([-1, 1])
        b.sheet(R.choice(['paper', 'paper', 'paper2']), .21, .297, (U(-11, 11), side * (3.2 + abs(R.gauss(0, 1.6))), .02 + i * .00006),
                (U(-5, 5), U(-5, 5), U(0, 360)), U(0, .03))


# ------------------------------------------------------------------ layout
def furnish():
    # 1. whoami: a crate just off the walkway, first thing after the entrance
    with b.at((-6.4, 2.35, 0), (0, 0, 9)):
        wood_box(1.05, .95, .82)
        place_book('whoami', (0, -.04, .84), -14 - 60)
    with b.at((-7.5, 2.75, 0), (0, 0, -17)):
        wood_box(.7, .7, .6, 'pale')
        with b.at((.02, 0, .62), (0, 0, 20)):
            buoy(.21)
    for p, r_, t in (((-5.35, 2.7, .0), (0, 0, 30), 1), ((-5.2, 2.2, 0), (0, 0, -20), 1)):
        with b.at(p, r_):
            carton(.55, .42, .38, open_=True)

    # 2. about: living corner under the first windows
    with b.at((-6.6, -5.1, 0), (0, 0, 7)):
        b.box('rug', (3.6, 2.6, .012), bevel=0)
        for q in (-1, 1):
            b.box('rug2', (3.3, .07, .014), (0, q * 1.1, 0), bevel=0)
            b.box('rug2', (.07, 2.27, .014), (q * 1.62, 0, 0), bevel=0)
    with b.at((-6.7, -6.9, 0), (0, 0, 176)):
        sofa()
    with b.at((-6.5, -4.95, 0), (0, 0, 11)):
        b.box('walnut', (1.35, .72, .05), (0, 0, .4))
        for sx in (-1, 1):
            for sy in (-1, 1):
                b.box('walnut', (.06, .06, .4), (sx * .6, sy * .29, 0))
        b.solid(1.35, .72, .45)
        place_book('about', (.1, 0, .455), 186)
        with b.at((-.5, .15, .45)):
            mug('red')
        with b.at((-.48, -.18, .45), (0, 0, 25)):
            tome()
    with b.at((-4.35, -6.2, .0), (0, 0, -40)):
        plant(True)
        b.solid(.36, .36, .33)
    for i in range(7):
        with b.at((-8.5 + U(-.1, .1), -4.7 + U(-.1, .1), i * .037), (0, 0, U(0, 90))):
            tome(.19, .26)

    # 3. capabilities: the workbench, tools everywhere
    with b.at((-1.1, -7.5, 0), (0, 0, 1)):
        workbench()
        place_book('capabilities', (.05, -.02, .925), 180 - 8)
        with b.at((-1.05, .1, .92), (0, 0, 160)):
            crt(True)
        with b.at((.95, .15, .92), (0, 0, 30)):
            crate('crate2', .4, .3, .2, solid=False)
        for i in range(5):
            b.cyl(R.choice(['red', 'yellow', 'blue']), .016, .11, (.8 + U(-.1, .3), .1 + U(-.1, .1), .97), (U(20, 60), U(-40, 40), 0), seg=10)
            b.cyl('chrome', .006, .13, (.6 + i * .06, .36, .926), (90, 0, U(-30, 30)), seg=8)
        with b.at((.7, .33, .92), (90, 0, 90)):
            can('red')
        for i in range(3):
            with b.at((-.8 + i * .7, 0, .27), (0, 0, U(-10, 10))):
                carton(.45, .38, .3, solid=False)
    with b.at((.95, -6.4, .0), (0, 0, -30)):
        cone()
    with b.at((-2.9, -6.6, .24), (0, 82, 35)):
        office_chair()
    b.solid(.9, .6, .5, (-2.7, -6.45, 0), 35)

    # 4. stack: a server rack on its side, still blinking
    with b.at((7.0, 3.55, 0), (0, 0, 14)):
        with b.at((-1.0, 0, .33), (0, 90, 0)):
            rack(solid=False)
        b.solid(1.98, .82, .64)
        place_book('stack', (.0, -.04, .648), -6)
        with b.at((-1.1, -.4, 0)):
            tangle(7, .75)
    with b.at((8.9, 7.7, 0), (0, 0, -4)):
        rack()
    with b.at((9.62, 7.62, 0), (0, 0, 3)):
        rack()
    with b.at((8.2, 7.4, 0)):
        tangle(6, .9, .007, 'blue')
    cable([(8.9, 7.3), (8.3, 6.2), (7.2, 6.6), (6.4, 5.2), (5.8, 4.3), (6.1, 3.9)], .012)
    cable([(9.5, 7.2), (9.1, 5.8), (7.9, 5.0), (8.4, 4.2), (8.0, 3.8)], .012, 'orange')

    # 5. register: Bagja's desk, turned so he faces whoever comes in
    with b.at((-.75, 5.35, 0), (0, 0, -117)):
        desk()
        place_book('register', (.62, .27, .765), 180 + 5)
        with b.at((-1.12, .12, .76), (0, 0, 24)):
            crt()
        with b.at((-.5, .2, .76), (0, 0, 30)):
            monitor(on=True)
        with b.at((-.06, -.27, .76), (0, 0, 6)):
            keyboard()
        mark('keys', (-.06, -.27, .79))
        mark('screen', (-.5, .2, 1.05))
        mark('lamp', (1.0, -.16, 1.26))
        # what keeps him company
        with b.at((.44, -.2, .76)):
            b.lathe('red', [(0, 0), (.05, 0), (.062, .024), (.058, .028), (.045, .01), (0, .01)], seg=24)
            for k in range(5):
                a = k * 1.3 + .4
                b.cyl('paper', .004, .022, (.03 * math.cos(a), .03 * math.sin(a), .012), (70, 0, k * 74), seg=8)
                b.cyl('orange', .0042, .014, (.012 * math.cos(a), .012 * math.sin(a), .011), (70, 0, k * 74), seg=8)
        mark('ash', (.44 - .058, -.2, .795))
        mark('mug', (.27, -.03, .76))
        with b.at((.66, -.17, .76), (0, 0, 24)):
            b.box('red', (.058, .09, .024), bevel=.003)
            b.box('paper', (.0585, .03, .0245), (0, -.03, 0), bevel=0)
            for k in range(3):
                b.cyl('paper', .004, .03 + .01 * k, (-.016 + k * .01, .04, .012), (-90, 0, 0), seg=8)
        b.box('yellow', (.024, .075, .012), (.6, -.3, .76), (0, 0, 60), bevel=.003)
        for i in range(8):
            with b.at((1.16 + U(-.02, .02), -.1 + U(-.02, .02), .76 + i * .036), (0, 0, U(-24, 24))):
                tome()
        with b.at((1.0, .36, .79), (90, 0, 40)):
            can('yellow')
        b.cyl('black', .09, .02, (1.3, -.3, .76))      # work lamp, the one warm spot in the shade
        b.beam('chrome', (1.3, -.3, .78), (1.36, .06, 1.12), .014)
        b.beam('chrome', (1.36, .06, 1.12), (1.02, -.12, 1.36), .014)
        with b.at((1.0, -.13, 1.36), (28, 18, 0)):
            b.lathe('orange', [(.085, -.11), (.045, -.01), (.025, .03), (0, .035)], seg=20)
            b.lathe('orange', [(.04, -.02), (.08, -.108)][::-1], seg=20)
            b.ball('lamp', .032, (0, 0, -.1), seg=12)
        for i in range(9):
            b.sheet('paper', .21, .297, (U(-1.2, 1.2), U(-.35, .3), .7615 + i * .0006), (0, 0, U(-40, 40)), U(0, .006))
        with b.at((-.02, -.98, 0), (0, 0, 180)):
            office_chair()
        mark('seat', (-.02, -.96, .52))
        b.solid(.62, .62, 1.3, (-.02, -.98, 0))
    with b.at((1.0, 6.3, 0), (0, 0, 20)):
        b.cyl('dark', .15, .34, r2=.18)
        for i in range(8):
            b.ball('paper', U(.03, .05), (U(-.08, .08), U(-.08, .08), .28 + i * .012), seg=7)
        b.solid(.34, .34, .34)
    for i in range(16):                               # paper balls that missed
        b.ball(R.choice(['paper', 'paper2']), U(.025, .045), (1.0 + R.gauss(0, .7), 5.9 + R.gauss(0, .6), 0), seg=7)

    # 6. contact: on the keel of an upturned boat, by the open door
    with b.at((7.7, -4.9, 0), (0, 0, -9)):
        boat_hull()
        b.box('pale', (.75, .62, .03), (.1, 0, 1.2), (0, 0, 4))
        place_book('contact', (.1, 0, 1.232), 176)
        with b.at((-1.45, .9, 0), (16, 0, 0)):
            ring()
        for s in (-.18, .1):
            b.beam('pale', (-1.9, -1.0 + s, .02), (1.0, -1.05 + s * .4, .02), .045)
            b.box('pale', (.62, .15, .025), (1.25, -1.05 + s * .4, .02), (0, 0, 2))

    # back wall: shelving, one unit has gone over
    for x in (-10.4, -8.15, -5.9):
        with b.at((x, 8.5, 0), (0, 0, U(-1, 1))):
            shelf()
    with b.at((4.7, 8.5, 0)):
        shelf()
    with b.at((3.05, 5.2, .24), (-90, 0, 28)):
        with b.at((0, 0, -1.1)):
            shelf(fill=False, solid=False)
    b.solid(2.05, 2.2, .46, (3.05, 5.2, 0), 28)
    for i in range(44):                               # what fell off it
        with b.at((3.0 + R.gauss(0, 1.0), 3.7 + R.gauss(0, .65), .002 + i * .0011), (U(-3, 3), U(-3, 3), U(0, 360))):
            tome_open() if R.random() < .3 else tome(U(.15, .2), U(.21, .28), U(.02, .05))
    with b.at((6.6, 8.35, 0), (0, 0, 14)):
        fan()

    # cartons
    stack([(-10.9, 4.6, [(.7, .6, .5, 4), (.65, .55, .45, -9), (.5, .45, .4, 14)]),
           (-10.8, 5.45, [(.8, .6, .55, -6), (.6, .5, .4, 11)]),
           (-10.0, 5.0, [(.6, .6, .5, 20), (.5, .4, .35, -15)]),
           (-10.95, 3.75, [(.6, .5, .45, -4)]),
           (1.9, 8.2, [(.7, .6, .5, 3), (.7, .6, .5, -8), (.6, .5, .4, 5), (.45, .4, .3, -20)]),
           (2.75, 8.3, [(.65, .55, .5, -3), (.6, .5, .45, 12)]),
           (-3.3, 8.3, [(.75, .6, .55, 6), (.6, .55, .45, -12), (.5, .4, .3, 9)]),
           (-2.5, 8.35, [(.6, .6, .45, -5)]),
           (11.2, 8.2, [(.8, .7, .6, 4), (.7, .6, .5, -9)]),
           (11.3, 7.3, [(.6, .6, .5, -12)]),
           (-11.2, -7.9, [(.8, .7, .6, 3), (.7, .6, .55, 10), (.5, .5, .4, -8)]),
           (-11.2, -6.9, [(.7, .7, .5, -14)])])
    for x, y, r_ in ((-3.7, 3.0, (0, 0, 24)), (-9.1, 3.2, (0, 0, -30)), (4.7, -2.6, (0, 0, 40)), (-2.6, -3.3, (0, 0, 12)), (10.6, 4.6, (0, 0, 33))):
        with b.at((x, y, 0), r_):
            carton(U(.45, .65), U(.4, .5), U(.3, .42), open_=R.random() < .6)
    with b.at((-3.15, 2.45, .2), (90, 0, 65)):        # tipped, spilling paper
        carton(.5, .4, .45, open_=True, solid=False)
    b.solid(.5, .5, .4, (-3.0, 2.5, 0), 65)

    # harbour gear
    for x, y, mat in ((2.6, -7.9, 'blue'), (3.25, -7.7, 'red'), (2.95, -7.1, 'teal'), (10.9, -7.9, 'blue')):
        with b.at((x, y, 0), (0, 0, U(0, 360))):
            barrel(mat)
    with b.at((1.7, -3.3, .3), (90, 0, 52)):
        barrel('red', solid=False)
    b.solid(.56, .88, .56, (1.35, -3.03, 0), 52)
    for i in range(3):
        with b.at((4.6, -7.9, i * .3), (0, 0, U(-6, 6))):
            crate(['crate', 'crate2', 'crate'][i])
    for x, y, r_, mat in ((5.3, -7.8, 13, 'crate2'), (4.55, 1.0 + 1.2, 34, 'crate'), (10.7, -3.4, 70, 'crate')):
        with b.at((x, y, 0), (0, 0, r_)):
            crate(mat)
    with b.at((5.0, -2.05, .2), (0, 90, 25)):
        crate('crate2', solid=False)
    b.solid(.34, .44, .5, (5.15, -2.0, 0), 25)
    for x, y, r_, mat in ((4.6, -7.85, .17, 'orange'), (10.6, -5.9, .3, 'orange'), (11.2, -6.4, .24, 'yellow'), (10.9, -5.3, .19, 'red'),
                          (2.1, 2.6, .23, 'orange'), (-4.6, -3.1, .2, 'yellow')):
        z = .9 if r_ == .17 else 0
        with b.at((x, y, z), (U(-14, 14), U(-14, 14), 0)):
            buoy(r_, mat)
        if not z:
            b.solid(r_ * 1.5, r_ * 1.5, r_ * 2, (x, y, 0))
    with b.at((9.4, -2.55, 0)):
        net_pile()
    for x, y in ((10.1, 2.5), (.2, -4.1), (-9.6, -2.6)):
        with b.at((x, y, 0), (0, 0, U(0, 360))):
            coil()
    for i in range(4):
        with b.at((10.6 + U(-.05, .05), .0 + 6.0, i * .135), (0, 0, 90 + U(-6, 6))):
            pallet()
    with b.at((11.45, 4.25, 0), (0, -72, 0)):
        pallet(solid=False)
    b.solid(.5, .9, 1.2, (11.6, 4.25, 0))
    with b.at((2.1, .55, 0), (0, 0, -20)):
        pallet()
        with b.at((-.2, .05, .132), (0, 0, 9)):
            carton(.6, .5, .4)
        with b.at((-.15, .02, .532), (0, 0, -14)):
            carton(.45, .4, .3, open_=True)
        with b.at((.4, -.1, .132), (0, 0, 30)):
            crate('crate', .38, .3, .22)
    with b.at((-9.0, 8.05, 0), (12, 0, 0)):
        ladder(3.3)
    for x, y, r_ in ((-4.4, 1.95, (0, 0, 0)), (6.2, 1.95, (0, 0, 12)), (8.6, -1.9, (0, 0, 0))):
        with b.at((x, y, 0), r_):
            cone()
        b.solid(.26, .26, .45, (x, y, 0))
    with b.at((3.6, 1.95, .16), (0, 84, 200)):
        cone()
    # things on the walls
    for x, z in ((8.6, 2.4), (9.6, 2.75), (10.6, 2.35)):
        with b.at((x, -8.9, z), (90, 0, U(-20, 20))) if False else b.at((11.88, -4.2 - (x - 8.6), z), (90, 0, 90)):
            ring()
    with b.at((0, 8.9, 1.1)):                         # whiteboard
        b.box('chrome', (3.3, .04, 1.6), bevel=.01)
        b.box('board', (3.2, .045, 1.5), (0, -.003, .05), bevel=0)
        for i in range(12):
            b.box(R.choice(['paper2', 'yellow', 'crate2']), (.13, .004, .13), (U(-1.4, 1.4), -.028, U(.15, 1.3)), (0, U(-9, 9), 0), bevel=0)
    for x, w, h_, mat in ((-7.2, .6, .84, 'paper2'), (-6.45, .5, .7, 'cover2')):
        b.box(mat, (w, .006, h_), (x, 8.985, 3.1), (0, U(-3, 3), 0), bevel=0)
    with b.at((-11.98, 4.0, 3.4), (90, 0, 90)):       # clock stopped at 17:24
        b.cyl('white', .34, .05, seg=32)
        b.lathe('black', [(.33, .0), (.36, .0), (.36, .07), (.33, .07)], seg=32)
        for a, l in ((-162, .17), (-144, .27)):
            b.box('black', (.022, l, .006), (math.sin(math.radians(-a)) * l / 2 * 1, math.cos(math.radians(a)) * l / 2, .052), (0, 0, a), bevel=0)
    # paper and litter over the whole floor
    for i in range(260):
        x, y = U(-11.3, 11.3), U(-8.3, 8.3)
        if abs(y) < 1.2 and R.random() < .55:
            continue
        s = R.choice([1, 1, .72])
        b.sheet(R.choice(['paper', 'paper', 'paper', 'paper2']), .21 * s, .297 * s, (x, y, .003 + i * .00006),
                (0, 0, U(0, 360)), R.choice([0, .004, .012, .03]))
    for i in range(34):
        with b.at((U(-11, 11), U(-8, 8), .002), (0, 0, U(0, 360))):
            tome_open() if i % 4 == 0 else tome(U(.14, .2), U(.2, .28), U(.02, .05))
    for i in range(26):
        with b.at((U(-11, 11), U(-7.5, 7.5), .032), (90, 0, U(0, 360))):
            can(R.choice(['red', 'blue', 'yellow', 'chrome', 'teal']))
    cable([(-11.8, 1.9), (-10, 2.1), (-9.2, 1.3), (-7.4, 1.75), (-5.2, 1.2), (-3.6, 1.9), (-2.2, 3.4), (-1.6, 5.2)], .013, 'orange')
    cable([(-11.8, 1.8), (-9.4, .9), (-7.0, 1.6), (-4.0, .8), (-1.4, 1.7), (.6, 3.0), (.2, 4.8)], .011)


shell()
furnish()
mess()
room = b.build('room')
room.data.calc_loop_triangles()
print('ROOM tris', len(room.data.loop_triangles), 'colliders', len(b.colliders), 'books', books, 'marks', marks)
json.dump(dict(size=[2 * X, H, 2 * Y], materials=M, colliders=b.colliders, books=books, screens=screens, marks=marks),
          open(f'{bake.OUT}/room.json', 'w'), separators=(',', ':'))

LIMIT = ((0, X + .29), (1, Y + .29), (2, H + .19))
bake.drop_faces(room, lambda f: f.normal.z < -.9 and all(v.co.z < -.1 for v in f.verts)
                or any(all(abs(v.co[a]) > lim and v.co[a] * f.normal[a] > 0 for v in f.verts) for a, lim in LIMIT))
# The quay outside bounces evening light in through the door and windows.
out = Builder(M, seed=1)
out.box('floor', (24, 34, .2), (24.2, 4, -.2), bevel=0)
out.box('floor', (46, 6.6, .2), (9, -12.6, -.2), bevel=0)
out.build('outside')
bg = bake.world(sky=False)
bake.preview()
bake.bake(room, 'room', bg)
bake.export([room], 'room')
