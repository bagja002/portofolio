"""The two people here: the visitor (office shirt, tie, folder) and Bagja at his desk.

Jointed figures, one mesh per bone, moved by src/room/character.js and src/room/bagja.js.
Blender -b --factory-startup --python blender/build_character.py -- [--only character|bagja] [--preview FILE]
(+Y forward, metres)
"""
import json
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kit import Builder, frame, reset  # noqa: E402

OUT = os.path.join(HERE, '..', 'public', 'room')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SKIN = dict(skin=dict(color='#b9825a', rough=.62), lip=dict(color='#9c5a45', rough=.55), hair=dict(color='#15110e', rough=.5),
            white=dict(color='#eeeae2', rough=.25), iris=dict(color='#1d120b', rough=.12), dark=dict(color='#17130f', rough=.45),
            chrome=dict(color='#c4c6c8', rough=.25, metal=.9))
VISITOR = dict(SKIN, shirt=dict(color='#e9ecef', tex='fabric', tile=.16, rough=.9), tie=dict(color='#8c1c27', tex='fabric', tile=.05, rough=.6),
               stripe=dict(color='#d2a24a', rough=.6), trouser=dict(color='#343a46', tex='fabric', tile=.16, rough=.9),
               leather=dict(color='#1f1511', rough=.35), folder=dict(color='#e2ab2d', rough=.75), paper=dict(color='#f5f1e6', rough=.95),
               card=dict(color='#2a63a8', rough=.4))
BAGJA = dict(SKIN, shirt=dict(color='#20283a', tex='fabric', tile=.12, rough=.95), trouser=dict(color='#8b7a5c', tex='fabric', tile=.16, rough=.95),
             leather=dict(color='#e6dfd0', rough=.6), cup=dict(color='#e9e2d0', rough=.35), coffee=dict(color='#2a140a', rough=.12),
             paper=dict(color='#f1ede2', rough=.9), filter=dict(color='#c98a4b', rough=.9), ember=dict(color='#ff5a1f', glow=4),
             pads=dict(color='#2b2d31', rough=.6))
JOINT = dict(hips=(0, 0, .93), spine=(0, 0, 1.02), head=(0, -.01, 1.47),
             armL=(-.18, 0, 1.385), foreL=(-.205, 0, 1.12), armR=(.18, 0, 1.385), foreR=(.205, 0, 1.12),
             legL=(-.095, 0, .9), shinL=(-.1, 0, .49), footL=(-.1, 0, .085),
             legR=(.095, 0, .9), shinR=(.1, 0, .49), footR=(.1, 0, .085))
PARENT = dict(spine='hips', head='spine', armL='spine', armR='spine', foreL='armL', foreR='armR',
              legL='hips', legR='hips', shinL='legL', shinR='legR', footL='shinL', footR='shinR')


def unit_ball(u=20, v=12):
    p = [Vector((0, 0, 1))] + [Vector((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a)))
                               for a in [math.pi * i / v for i in range(1, v)] for b in [2 * math.pi * k / u for k in range(u)]] + [Vector((0, 0, -1))]
    at = lambda i, k: 1 + (i - 1) * u + k % u
    f = [(0, at(1, k), at(1, k + 1)) for k in range(u)] + [(len(p) - 1, at(v - 1, k + 1), at(v - 1, k)) for k in range(u)]
    return p, f + [(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)) for i in range(1, v - 1) for k in range(u)]


BALL = unit_ball()


def egg(pos, r, rot=(0, 0, 0)):
    return ('egg', pos, r, rot)


def limb(p, q, r0, r1=None):
    return ('limb', p, q, r0, r1 if r1 is not None else r0)


def clay(b, mat, prims, voxel=.007, smooth=5, tris=1400):
    """Press primitives together into one soft surface. Returns its BVH for placing things on it."""
    verts, faces = [], []

    def ball(m):
        at = len(verts)
        verts.extend(tuple(m @ v) for v in BALL[0])
        faces.extend(tuple(at + i for i in f) for f in BALL[1])
    for kind, *a in prims:
        if kind == 'egg':
            pos, r, rot = a
            ball(frame(pos, rot) @ Matrix.Diagonal((*r, 1)))
        else:
            p, q, r0, r1 = Vector(a[0]), Vector(a[1]), a[2], a[3]
            n = max(2, math.ceil((q - p).length / min(r0, r1) * 2))
            for i in range(n + 1):
                r = r0 + (r1 - r0) * i / n
                ball(Matrix.Translation(p.lerp(q, i / n)) @ Matrix.Diagonal((r, r, r, 1)))
    me = bpy.data.meshes.new('clay')
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new('clay', me)
    bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('r', 'REMESH')
    m.mode, m.voxel_size = 'VOXEL', voxel
    m = ob.modifiers.new('s', 'SMOOTH')
    m.factor, m.iterations = .5, smooth
    dg = bpy.context.evaluated_depsgraph_get()
    n = len(ob.evaluated_get(dg).data.polygons) * 2
    m = ob.modifiers.new('d', 'DECIMATE')
    m.ratio = min(1, tris / max(1, n))
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    bm = bmesh.new()
    bm.from_mesh(ev.data)
    tree = BVHTree.FromBMesh(bm)
    b.add(bm, mat)
    bpy.data.objects.remove(ob)
    return tree


def front(tree, x, z, d=1):
    hit = tree.ray_cast(Vector((x, d, z)), Vector((0, -d, 0)))
    return hit[0].y if hit[0] else 0


def oval(b, mat, prof, pos=(0, 0, 0), sx=1.0, sy=1.0, seg=32):
    saved = b.ctx
    b.ctx = Matrix.Translation(pos) @ Matrix.Diagonal((sx, sy, 1, 1))
    b.lathe(mat, prof, seg=seg)
    b.ctx = saved


def head(b, bagja):
    b.ctx = Matrix.Translation((0, 0, -.046))
    tree = clay(b, 'skin', [
        egg((0, -.012, 1.69), (.075, .095, .087)), egg((0, .022, 1.63), (.066, .073, .088)),
        egg((0, .032, 1.578), (.053, .056, .04)), egg((0, .076, 1.56), (.021, .017, .016)),
        egg((-.036, .056, 1.612), (.025, .024, .03)), egg((.036, .056, 1.612), (.025, .024, .03)),
        limb((0, .094, 1.658), (0, .119, 1.621), .0085, .0125), egg((-.011, .108, 1.616), (.0085, .01, .0075)), egg((.011, .108, 1.616), (.0085, .01, .0075)),
        limb((-.04, .078, 1.674), (.04, .078, 1.674), .013), egg((0, .088, 1.585), (.026, .016, .017)),
        egg((-.077, -.002, 1.637), (.011, .021, .032), (0, 8, 14)), egg((.077, -.002, 1.637), (.011, .021, .032), (0, -8, -14)),
        limb((0, -.014, 1.43), (0, -.006, 1.56), .05, .048)], voxel=.005, smooth=7, tris=4200)
    for s in (-1, 1):
        y = front(tree, s * .031, 1.647)
        b.ball('white', .0135, (s * .031, y - .0085, 1.6335), seg=16)
        b.ball('iris', .0082, (s * .0305, y - .0012, 1.6388), seg=16)
        b.ball('white', .0015, (s * .0305 + .003, y + .0062, 1.649), seg=6)
        lid = [(s * (.031 + .0165 * math.cos(a)), y + .0025 - .006 * abs(math.cos(a)), 1.6475 + .0105 * math.sin(a)) for a in [math.pi * k / 8 for k in range(9)]]
        b.tube('skin', lid, .0042, seg=7)
        b.tube('hair', [(x, yy + .0035, z - .0015) for x, yy, z in lid[1:-1]], .0014, seg=5)
        b.tube('skin', [(x, yy - .001, 1.6475 - (z - 1.6475) * .85) for x, yy, z in lid], .0034, seg=7)
        brow = [(s * (.013 + .036 * k / 5), front(tree, s * (.013 + .036 * k / 5), 1.672) + .001, 1.668 + .007 * math.sin(math.pi * (.2 + k / 5 * .75))) for k in range(6)]
        b.tube('hair', brow, .0042, seg=6)
    y = front(tree, 0, 1.585)
    up = .005 if bagja else .0015
    mouth = [(x, front(tree, x, 1.585) + .0005, 1.5835 + up * (x / .023) ** 2) for x in (-.023, -.015, -.007, 0, .007, .015, .023)]
    b.tube('lip', [(x, yy, z + .0032) for x, yy, z in mouth], .0036, seg=8)
    b.tube('lip', [(x * .85, yy + .0004, z - .0042) for x, yy, z in mouth], .0044, seg=8)
    b.tube('dark', [(x * 1.03, yy + .0022, z) for x, yy, z in mouth], .0011, seg=5)
    cap = [egg((0, -.027, 1.712), (.082, .098, .082)), egg((0, -.06, 1.655), (.07, .046, .075)), egg((0, -.058, 1.605), (.054, .034, .04)),
           limb((-.076, .01, 1.70), (-.076, .012, 1.645), .013, .007), limb((.076, .01, 1.70), (.076, .012, 1.645), .013, .007)]
    if bagja:                                          # grown out, falling over the forehead
        cap += [egg((0, -.02, 1.735), (.09, .1, .072)), egg((0, -.015, 1.765), (.066, .076, .055))]
        for i in range(17):
            a = -1.15 + 2.3 * i / 16
            x0, x1 = .05 * math.sin(a), .083 * math.sin(a) + .008 * math.sin(i * 2.7)
            cap.append(limb((x0, .035 * math.cos(a), 1.79), (x1, .09 * math.cos(a) + .006, 1.707 + .012 * math.sin(i * 1.9) - .02 * abs(math.sin(a))), .017, .0055))
        for i in range(14):
            a = i * 2.4
            cap.append(limb((.03 * math.cos(a), -.03 + .03 * math.sin(a), 1.79), (.089 * math.cos(a), -.028 + .103 * math.sin(a), 1.72 + .022 * math.sin(i)), .02, .008))
    else:                                              # neat, parted on the side
        for i in range(9):
            t = i / 8
            cap.append(limb((-.045 + .02 * t, .03 - .1 * t, 1.785 - .01 * t), (.062, .074 - .115 * t, 1.752), .017, .013))
        cap.append(limb((-.04, .058, 1.762), (.03, .076, 1.767), .017, .016))
    clay(b, 'hair', cap, voxel=.0045 if bagja else .006, smooth=2 if bagja else 3, tris=3600 if bagja else 2000)


def hand(b, s, curl):
    x = s * .208
    prims = [egg((x, .006, .826), (.0165, .036, .043)), limb((x, 0, .86), (x, .002, .9), .024, .027)]
    for i, l in enumerate((.9, 1.03, 1.0, .82)):
        y = .034 - i * .0195
        p = Vector((x, y, .796))
        for k, seg_ in enumerate((.034, .025, .02)):
            a = curl * (.35 + .75 * k)
            q = p + Vector((-s * math.sin(a), 0, -math.cos(a))) * seg_ * l
            prims.append(limb(p, q, .0092 - .0009 * k, .0084 - .0009 * k))
            p = q
    prims += [limb((x, .03, .85), (x - s * .012, .052, .818), .0125, .0105), limb((x - s * .012, .052, .818), (x - s * .02, .056, .787), .0105, .0085)]
    clay(b, 'skin', prims, voxel=.0036, smooth=3, tris=1500)


def person(M, bagja):
    reset()
    parts = {k: Builder(M, seed=3) for k in JOINT}
    b = parts['hips']
    clay(b, 'trouser', [egg((0, -.005, .965), (.158, .112, .05)), egg((0, -.012, .9), (.158, .118, .085)),
                        egg((-.09, -.004, .85), (.082, .094, .09)), egg((.09, -.004, .85), (.082, .094, .09))], smooth=10, tris=1100)
    oval(b, 'dark', [(.146, .972), (.152, .974), (.152, 1.004), (.146, 1.006)], (0, -.002, 0), sx=1.09, sy=.79)
    b.box('chrome', (.042, .008, .03), (0, .118, .974), bevel=.004)

    b = parts['spine']
    body = [egg((0, 0, 1.01), (.16, .112, .035)), egg((0, .006, 1.09), (.154, .112, .13)), egg((0, .004, 1.18), (.158, .114, .15)), egg((0, .0, 1.27), (.168, .114, .15)),
            limb((-.05, -.012, 1.388), (-.17, -.004, 1.358), .058, .05), limb((.05, -.012, 1.388), (.17, -.004, 1.358), .058, .05),
            egg((0, -.02, 1.425), (.075, .052, .045))]
    for i in range(7):                                 # cloth gathers above the belt
        a = i * 2.4
        body.append(limb((.135 * math.cos(a), .098 * math.sin(a), 1.03), (.158 * math.cos(a + .35), .114 * math.sin(a + .35), 1.12), .012, .004))
    tree = clay(b, 'shirt', body, voxel=.007, smooth=9, tris=2600)
    at = lambda x, z, d=.0: (x, front(tree, x, z) + d, z)
    oval(b, 'shirt', [(.06, 1.425), (.076, 1.43), (.063, 1.474), (.0585, 1.475), (.056, 1.435)], (0, -.006, 0), sy=1.02)
    for s in (-1, 1):                                  # collar points
        tip = at(s * .05, 1.408 if not bagja else 1.402, .012)
        v = [(s * .011, .058, 1.449), (s * .058, .012, 1.474), (s * .08, .026, 1.432), tip]
        v += [(x, y - .006, z - .003) for x, y, z in v]
        f = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (2, 1, 5, 6), (1, 0, 4, 5)]
        b.raw('shirt', v, f if s < 0 else [q[::-1] for q in f])
    if bagja:
        for z in (1.40, 1.365, 1.33):
            b.ball('dark', .005, at(0, z, -.003), seg=8, squash=.8)
        b.tube('dark', [at(-.014, z, .001) for z in (1.42, 1.38, 1.34, 1.305)] + [at(.014, z, .001) for z in (1.305, 1.34, 1.38, 1.42)], .0012, seg=4)
        ring_ = [(.088 * math.sin(a), -.012 - .072 * math.cos(a), 1.468 - .028 * math.cos(a) ** 2 * (1 if math.cos(a) < 0 else -.3)) for a in [-2.45 + 4.9 * k / 24 for k in range(25)]]
        b.tube('pads', ring_, .008, seg=8)             # headphones round the neck
        for s in (-1, 1):
            p = ring_[0 if s < 0 else -1]
            b.cyl('pads', .036, .03, (p[0], p[1] + .012, p[2] - .03), (-62, 0, s * -24), seg=20)
            b.cyl('chrome', .02, .032, (p[0], p[1] + .012, p[2] - .03), (-62, 0, s * -24), seg=16)
    else:
        rows = []
        for i in range(27):                            # the tie, laid down the shirt front
            t = i / 26
            z = 1.418 - .378 * t
            w = .014 + .0265 * min(1, t * 1.25) if t < .93 else .0405 * (1 - t) / .07
            rows.append((w, max(front(tree, 0, z), front(tree, w * .8, z), .071 if z > 1.4 else 0) + .008, z))
        for i, ((w0, y0, z0), (w1, y1, z1)) in enumerate(zip(rows, rows[1:])):
            q = [(-w0, y0 - .003, z0), (0, y0 + .003, z0), (w0, y0 - .003, z0), (-w1, y1 - .003, z1), (0, y1 + .003, z1), (w1, y1 - .003, z1)]
            b.raw('stripe' if i % 6 == 4 else 'tie', q, [(1, 4, 3, 0), (2, 5, 4, 1)])
        y = max(front(tree, 0, 1.425), .071) + .012
        b.raw('tie', [(-.019, y, 1.443), (.019, y, 1.443), (.012, y + .004, 1.41), (-.012, y + .004, 1.41), (-.017, y - .02, 1.443), (.017, y - .02, 1.443), (.01, y - .02, 1.41), (-.01, y - .02, 1.41)],
              [(0, 1, 2, 3), (4, 5, 1, 0), (0, 3, 7, 4), (5, 6, 2, 1), (6, 7, 3, 2)])
        b.box('chrome', (.05, .004, .006), (0, rows[13][1] + .003, rows[13][2]), bevel=.001)
        for s in (-1, 1):                              # placket edge, pocket, pass card
            b.tube('shirt', [at(s * .02, 1.40 - k * .045, .0005) for k in range(9)], .0016, seg=4)
        y = front(tree, -.085, 1.27)
        b.box('shirt', (.09, .006, .1), (-.085, y - .001, 1.215), (-3, 0, -13), bevel=.002)
        b.box('card', (.056, .003, .078), (-.088, y + .005, 1.17), (0, 3, -13), bevel=.001)
        b.box('paper', (.05, .003, .044), (-.0885, y + .0065, 1.176), (0, 3, -13), bevel=0)
        b.cyl('chrome', .0035, .05, (-.055, y + .002, 1.29), seg=8)

    head(parts['head'], bagja)
    for side, s in (('L', -1), ('R', 1)):
        b = parts['arm' + side]
        if bagja:
            clay(b, 'shirt', [egg((s * .175, -.002, 1.356), (.049, .053, .05)), limb((s * .18, 0, 1.35), (s * .197, 0, 1.215), .05, .052)], tris=700)
            clay(b, 'skin', [limb((s * .19, 0, 1.3), (s * .205, 0, 1.12), .041, .036)], tris=500)
        else:
            clay(b, 'shirt', [egg((s * .175, -.002, 1.356), (.049, .053, .05)), limb((s * .18, 0, 1.35), (s * .205, 0, 1.12), .049, .043),
                              limb((s * .22, .03, 1.2), (s * .19, .035, 1.15), .012, .006)], tris=900)
        b = parts['fore' + side]
        if bagja:
            clay(b, 'skin', [egg((s * .205, 0, 1.12), (.037, .038, .037)), limb((s * .205, .002, 1.07), (s * .208, .004, .87), .038, .026)], tris=600)
        else:
            clay(b, 'shirt', [egg((s * .205, 0, 1.12), (.044, .045, .044)), limb((s * .205, 0, 1.11), (s * .208, .004, .905), .043, .034),
                              limb((s * .23, .02, 1.05), (s * .19, .03, 1.0), .01, .005)], tris=800)
            oval(b, 'shirt', [(.032, .878), (.037, .88), (.038, .918), (.032, .922)], (s * .208, .004, 0), sy=1.05)
        if s < 0:
            oval(b, 'dark', [(.029, .866), (.031, .867), (.031, .884), (.029, .885)] if bagja else [(.028, .856), (.031, .857), (.031, .874), (.028, .875)], (s * .208, .004, 0), sy=1.08)
            b.cyl('chrome', .019, .009, (s * .238, .004, .875 if bagja else .865), (0, -90, 0), seg=20)
        hand(b, s, .75 if bagja else .55 if s > 0 else .95)
        if s < 0 and not bagja:                        # the folder, carried against the hip
            with b.at((-.176, .035, .772), (0, 2, 0)):
                for x in (-.012, .010):
                    b.box('folder', (.003, .245, .335), (x, 0, 0), bevel=.001)
                b.box('folder', (.025, .003, .335), (-.001, -.122, 0), bevel=0)
                for k in range(5):
                    b.box('paper', (.0016, .232, .322), (-.008 + k * .0036, .006 + .004 * (k % 3), .008 + .004 * (k % 2)), bevel=0)
                b.box('paper', (.001, .13, .07), (-.0142, 0, .2), bevel=0)
                for k in range(3):
                    b.box('dark', (.0006, .1 - .02 * k, .005), (-.0149, -.005 - .01 * k, .25 - k * .016), bevel=0)
                b.box('dark', (.027, .006, .337), (-.001, .085, -.001), bevel=0)
        b = parts['leg' + side]
        clay(b, 'trouser', [limb((s * .09, 0, .9), (s * .1, .004, .49), .086, .066), egg((s * .092, -.01, .87), (.085, .1, .07)),
                            limb((s * .13, .05, .56), (s * .07, .055, .52), .014, .008)], tris=900)
        b = parts['shin' + side]
        clay(b, 'trouser', [limb((s * .1, .002, .5), (s * .1, -.004, .13), .065, .054), egg((s * .1, 0, .105), (.056, .062, .03)),
                            limb((s * .14, .02, .17), (s * .07, .045, .14), .013, .008)], tris=900)
        oval(b, 'dark', [(.034, .07), (.036, .2)], (s * .1, 0, 0))
        b = parts['foot' + side]
        clay(b, 'leather', [egg((s * .1, .125, .048), (.041, .062, .03)), egg((s * .1, .06, .06), (.043, .075, .04)), egg((s * .1, -.02, .062), (.037, .06, .045)),
                            egg((s * .1, -.045, .05), (.036, .034, .036)), limb((s * .1, 0, .09), (s * .1, -.01, .1), .04)], voxel=.006, smooth=3, tris=900)
        clay(b, 'dark', [egg((s * .1, .098, .012), (.043, .089, .013)), egg((s * .1, -.03, .014), (.037, .05, .016))], voxel=.005, smooth=2, tris=400)

    obs = {k: parts[k].build(k, JOINT[k], sharp=70) for k in JOINT}
    for k, p in PARENT.items():
        obs[k].parent = obs[p]
        obs[k].location = [a - c for a, c in zip(JOINT[k], JOINT[p])]
    if bagja:
        b = Builder(M, seed=3)
        b.lathe('cup', [(0, 0), (.034, 0), (.039, .006), (.04, .09), (.036, .092), (.034, .02), (0, .02)], seg=28)
        b.lathe('coffee', [(.0355, .078), (0, .0785)][::-1], seg=28)
        b.lathe('coffee', [(0, .078), (.0358, .0782)][::-1], seg=28)
        b.tube('cup', [(.039 + .026 * math.sin(a), 0, .047 + .028 * math.cos(a)) for a in [math.pi * k / 8 for k in range(9)]], .0055, seg=8)
        b.build('mug')
        b = Builder(M, seed=3)                         # lies along +Y, lit end forward
        b.cyl('filter', .0041, .024, (0, 0, 0), (-90, 0, 0), seg=10)
        b.cyl('paper', .004, .046, (0, .024, 0), (-90, 0, 0), seg=10)
        b.cyl('ember', .0041, .006, (0, .07, 0), (-90, 0, 0), seg=10)
        b.build('cigarette')
    print('TRIS', 'bagja' if bagja else 'visitor', sum(len(o.data.polygons) for o in bpy.data.objects))


def shot(path, bagja):
    """Quick studio look, front and three-quarter back."""
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True
    sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.35, .36, .38, 1)
    li = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN'))
    li.data.energy, li.rotation_euler = 3, (math.radians(50), 0, math.radians(150))
    sc.collection.objects.link(li)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = 700, 1000
    for i, (p, t, lens) in enumerate((((.9, 3.2, 1.3), (0, 0, .92), 50), ((-2.6, -2.0, 1.4), (0, 0, .92), 50), ((.22, .75, 1.66), (0, .03, 1.62), 60))):
        cam.location, cam.data.lens = p, lens
        cam.rotation_mode = 'QUATERNION'
        cam.rotation_quaternion = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y')
        sc.render.filepath = f'{path}-{"b" if bagja else "v"}{i}.png'
        bpy.ops.render.render(write_still=True)


for name, M, who in (('character', VISITOR, False), ('bagja', BAGJA, True)):
    if '--only' in argv and argv[argv.index('--only') + 1] != name:
        continue
    person(M, who)
    if '--preview' in argv:
        shot(argv[argv.index('--preview') + 1], who)
        continue
    json.dump(M, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':'))
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', export_format='GLB', export_yup=True,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7)
    bpy.ops.wm.save_as_mainfile(filepath=f'{HERE}/{name}.blend', compress=True)
