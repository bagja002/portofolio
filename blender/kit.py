"""Small modelling kit shared by the room and the character.

Parts are appended to one Builder in a local frame (`with b.at(...)`), so a prop
is a plain function and a mess is that function called with a tilted frame.
"""
import math
import random
from contextlib import contextmanager

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


def frame(pos=(0, 0, 0), rot=(0, 0, 0)):
    """Position in metres, rotation in degrees (XYZ)."""
    return Matrix.Translation(pos) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()


class Builder:
    def __init__(self, mats, seed=7):
        self.mats = mats
        self.names = list(mats)
        self.rng = random.Random(seed)
        self.ctx = Matrix.Identity(4)
        self.verts, self.faces, self.mat_ids, self.uvs = [], [], [], []
        self.colliders = []

    @contextmanager
    def at(self, pos=(0, 0, 0), rot=(0, 0, 0)):
        saved = self.ctx
        self.ctx = saved @ frame(pos, rot)
        try:
            yield self
        finally:
            self.ctx = saved

    # ---- geometry sinks -------------------------------------------------
    def add(self, bm, mat, local=None, uv=None, grain=None):
        """Append a bmesh. UVs are box-projected in metres unless given."""
        tile = self.mats[mat].get('tile', 1.0)
        off = (self.rng.random(), self.rng.random())
        m = self.ctx @ (local or Matrix.Identity(4))
        bm.verts.index_update()
        bm.normal_update()
        base = len(self.verts)
        self.verts += [tuple(m @ v.co) for v in bm.verts]
        if grain is None:
            xs = [v.co for v in bm.verts]
            ext = [max(c[i] for c in xs) - min(c[i] for c in xs) for i in range(3)]
            grain = ext.index(max(ext))
        mid = self.names.index(mat)
        for f in bm.faces:
            self.faces.append([base + v.index for v in f.verts])
            self.mat_ids.append(mid)
            n = f.normal
            d = max(range(3), key=lambda i: abs(n[i]))
            a, b = [i for i in range(3) if i != d]
            if b == grain:
                a, b = b, a
            for v in f.verts:
                if uv:
                    u, w = uv[v.index]
                    self.uvs.append((u / tile + off[0], w / tile + off[1]))
                else:
                    self.uvs.append((v.co[a] / tile + off[0], v.co[b] / tile + off[1]))
        bm.free()

    def raw(self, mat, verts, faces, local=None, uv=None):
        bm = bmesh.new()
        vs = [bm.verts.new(v) for v in verts]
        for f in faces:
            bm.faces.new([vs[i] for i in f])
        self.add(bm, mat, local, uv)

    # ---- primitives (pos is the centre of the base) ---------------------
    def box(self, mat, size, pos=(0, 0, 0), rot=(0, 0, 0), bevel=0.008, seg=1):
        sx, sy, sz = size
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = Vector((v.co.x * sx, v.co.y * sy, (v.co.z + .5) * sz))
        bv = min(bevel, min(size) * .3)
        if bv > .0015:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bv, segments=seg, affect='EDGES', profile=.5)
        self.add(bm, mat, frame(pos, rot))

    def lathe(self, mat, profile, pos=(0, 0, 0), rot=(0, 0, 0), seg=20):
        """Revolve (radius, z) pairs; radius 0 closes the end."""
        verts, faces, rings = [], [], []
        for r, z in profile:
            if r < 1e-5:
                rings.append([len(verts)])
                verts.append((0, 0, z))
            else:
                rings.append(list(range(len(verts), len(verts) + seg)))
                verts += [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)
                          for i in range(seg)]
        for a, b in zip(rings, rings[1:]):
            for i in range(seg):
                j = (i + 1) % seg
                if len(a) == 1 and len(b) == 1:
                    break
                if len(a) == 1:
                    faces.append((a[0], b[j], b[i]))
                elif len(b) == 1:
                    faces.append((a[i], a[j], b[0]))
                else:
                    faces.append((a[i], a[j], b[j], b[i]))
        # Outward normals assume the profile climbs; flip when it descends.
        if profile[-1][1] < profile[0][1]:
            faces = [f[::-1] for f in faces]
        self.raw(mat, verts, faces, frame(pos, rot))

    def cyl(self, mat, r, h, pos=(0, 0, 0), rot=(0, 0, 0), r2=None, seg=18):
        r2 = r if r2 is None else r2
        b = min(.006, r * .15, h * .2)
        self.lathe(mat, [(0, 0), (r - b, 0), (r, b), (r2, h - b), (r2 - b, h), (0, h)], pos, rot, seg)

    def ball(self, mat, r, pos=(0, 0, 0), seg=20, squash=1.0, rot=(0, 0, 0)):
        n = max(6, seg // 2)
        prof = [(r * math.sin(math.pi * i / n), r * squash * (1 - math.cos(math.pi * i / n))) for i in range(n + 1)]
        prof[0], prof[-1] = (0, 0), (0, 2 * r * squash)
        self.lathe(mat, prof, pos, rot, seg)

    def tube(self, mat, pts, r, seg=7, closed=False, pos=(0, 0, 0), rot=(0, 0, 0)):
        pts = [Vector(p) for p in pts]
        n = len(pts)
        verts, faces, uv = [], [], []
        up, length = None, 0
        for i, p in enumerate(pts):
            a = pts[(i - 1) % n] if closed or i else p
            c = pts[(i + 1) % n] if closed or i < n - 1 else p
            t = (c - a).normalized()
            if up is None:
                up = t.orthogonal().normalized()
            up = (up - t * up.dot(t)).normalized()
            side = t.cross(up)
            if i:
                length += (p - pts[i - 1]).length
            for k in range(seg):
                an = 2 * math.pi * k / seg
                verts.append(tuple(p + (up * math.cos(an) + side * math.sin(an)) * r))
                uv.append((length, r * 2 * math.pi * k / seg))
        for i in range(n if closed else n - 1):
            for k in range(seg):
                a, b = i * seg + k, i * seg + (k + 1) % seg
                c, d = ((i + 1) % n) * seg + (k + 1) % seg, ((i + 1) % n) * seg + k
                faces.append((a, b, c, d))
        if not closed:
            faces += [tuple(range(seg))[::-1], tuple(range((n - 1) * seg, n * seg))]
        self.raw(mat, verts, faces, frame(pos, rot), uv)

    def beam(self, mat, p0, p1, w=.04, h=None):
        """Square bar between two points."""
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        saved = self.ctx
        self.ctx = saved @ Matrix.Translation(p0) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        self.box(mat, (w, h or w, d.length), bevel=.004)
        self.ctx = saved

    def sheet(self, mat, w, h, pos=(0, 0, 0), rot=(0, 0, 0), curl=.0, n=4):
        verts, faces = [], []
        for i in range(n + 1):
            x = w * (i / n - .5)
            z = curl * (2 * i / n - 1) ** 2
            verts += [(x, -h / 2, z), (x, h / 2, z)]
        for i in range(n):
            faces.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        self.raw(mat, verts, faces, frame(pos, rot))

    def ripple(self, mat, w, h, pos=(0, 0, 0), rot=(0, 0, 0), pitch=.19, amp=.02, top=None):
        """Corrugated sheet standing in XZ, facing -Y, ribs upright. `top(x)` cuts it to a gable."""
        n = max(2, round(w / pitch) * 4)
        verts = []
        for i in range(n + 1):
            x = -w / 2 + w * i / n
            y = -amp if i % 4 in (1, 2) else amp
            verts += [(x, y, 0), (x, y, top(x) if top else h)]
        self.raw(mat, verts, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], frame(pos, rot))

    def sweep(self, mat, pts, w, h):
        """Flat bar laid along points: w across, h up."""
        pts = [Vector(p) for p in pts]
        verts, faces = [], []
        for i, p in enumerate(pts):
            d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]
            s = Vector((d.y, -d.x, 0)).normalized() * w / 2
            verts += [tuple(p - s), tuple(p + s), tuple(p + s + Vector((0, 0, h))), tuple(p - s + Vector((0, 0, h)))]
        for i in range(len(pts) - 1):
            a = i * 4
            faces += [(a + 4 + k, a + 4 + (k + 1) % 4, a + (k + 1) % 4, a + k) for k in range(4)]
        faces += [(0, 1, 2, 3), tuple(len(verts) - 1 - k for k in range(4))]
        self.raw(mat, verts, faces)

    def text(self, mat, body, size, depth=.02, pos=(0, 0, 0), rot=(0, 0, 0), bold=.02, space=1.0, align='CENTER', place=None):
        """Raised lettering, upright in XZ and read from -Y. `place` maps a vertex somewhere else."""
        cu = bpy.data.curves.new('t', 'FONT')
        cu.font = bpy.data.fonts.load(bpy.utils.system_resource('DATAFILES', path='fonts') + '/Inter.woff2', check_existing=True)
        cu.body, cu.size, cu.extrude, cu.offset = body, size, depth / 2, bold * size
        cu.space_character, cu.align_x, cu.resolution_u = space, align, 3
        ob = bpy.data.objects.new('t', cu)
        me = ob.to_mesh()
        bm = bmesh.new()
        bm.from_mesh(me)
        ob.to_mesh_clear()
        bpy.data.objects.remove(ob)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        for v in bm.verts:
            x, y, z = v.co
            v.co = place(x, y, z) if place else (x, -z - depth / 2, y)
        self.add(bm, mat, frame(pos, rot))

    # ---- collision ------------------------------------------------------
    def solid(self, sx, sy, sz, pos=(0, 0, 0), yaw=0, air=False, rise=0):
        """Upright box collider. Stored in three.js axes (Y up).

        `air` boxes stop the visitor but not the camera; `rise` tilts the top, which then
        climbs that much from -x to +x and is walked on but never bumped into.
        """
        m = self.ctx @ frame(pos, (0, 0, yaw))
        c = m.translation
        ang = math.atan2(m[1][0], m[0][0])
        self.colliders.append(dict(x=round(c.x, 3), z=round(-c.y, 3), hx=round(sx / 2, 3), hz=round(sy / 2, 3),
                                   yaw=round(ang, 4), bottom=round(c.z, 3), top=round(c.z + sz, 3),
                                   **({'air': True} if air else {}), **({'rise': rise} if rise else {})))

    # ---- output ---------------------------------------------------------
    def build(self, name, origin=(0, 0, 0), sharp=38):
        o = Vector(origin)
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(Vector(v) - o) for v in self.verts], [], self.faces)
        used = sorted(set(self.mat_ids))
        for i in used:
            me.materials.append(material(self.names[i], self.mats[self.names[i]]))
        me.polygons.foreach_set('material_index', [used.index(i) for i in self.mat_ids])
        layer = me.uv_layers.new(name='UVMap')
        layer.data.foreach_set('uv', [c for uv in self.uvs for c in uv])
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        me.update()
        me.validate()
        me.set_sharp_from_angle(angle=math.radians(sharp))
        ob = bpy.data.objects.new(name, me)
        ob.location = o
        bpy.context.scene.collection.objects.link(ob)
        return ob


def linear(hexcode):
    c = [int(hexcode[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]


def material(name, spec):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    col = linear(spec['color'])
    p.inputs['Base Color'].default_value = (*col, 1)
    p.inputs['Roughness'].default_value = spec.get('rough', .8)
    p.inputs['Metallic'].default_value = spec.get('metal', 0)
    if spec.get('glow'):
        p.inputs['Emission Color'].default_value = (*col, 1)
        p.inputs['Emission Strength'].default_value = spec['glow']
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
