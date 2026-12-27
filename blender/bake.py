"""Lightmap, preview render and glTF export, shared by build_room and build_harbour.

Options after `--`: [--samples N] [--size N] [--nobake] [--preview FILE x y z tx ty tz lens]...
"""
import math
import os
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'room')
SUN = (.52, -.78, .40)                                # towards the sun, Blender axes; see atmosphere.js
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def opt(k, d):
    return int(argv[argv.index(k) + 1]) if k in argv else d


def drop_faces(ob, test):
    """Delete faces nobody can see, so they take no lightmap space."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.normal_update()
    gone = [f for f in bm.faces if test(f)]
    bmesh.ops.delete(bm, geom=gone, context='FACES')
    bm.to_mesh(ob.data)
    bm.free()
    print('HIDDEN', len(gone), flush=True)


def world(sky):
    sc = bpy.context.scene
    sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN'))
    sun.data.energy, sun.data.angle, sun.data.color = 11, math.radians(.8), (1, .66, .36)
    sun.rotation_mode = 'QUATERNION'
    sun.rotation_quaternion = Vector(SUN).to_track_quat('Z', 'Y')
    sc.collection.objects.link(sun)
    sc.world = bpy.data.worlds.new('Sky')
    sc.world.use_nodes = True
    nt = sc.world.node_tree
    bg = nt.nodes['Background']
    bg.inputs[0].default_value = (1.0, .78, .6, 1)
    bg.inputs[1].default_value = 1.5
    if sky:                                            # warm horizon, blue overhead
        tc, xyz, ramp = (nt.nodes.new(t) for t in ('ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeValToRGB'))
        nt.links.new(tc.outputs['Generated'], xyz.inputs[0])
        nt.links.new(xyz.outputs['Z'], ramp.inputs[0])
        nt.links.new(ramp.outputs[0], bg.inputs[0])
        e = ramp.color_ramp.elements
        e[0].position, e[0].color = 0, (1.0, .66, .42, 1)
        e[1].position, e[1].color = .75, (.36, .5, .68, 1)
        e.new(.22).color = (.92, .74, .6, 1)
    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'METAL'
    sc.cycles.device = 'GPU'
    sc.cycles.max_bounces = 8
    sc.cycles.diffuse_bounces = 6
    sc.view_settings.view_transform = 'AgX'
    return bg


def preview():
    """Path-traced look from each `--preview FILE x y z tx ty tz lens` on the command line."""
    sc = bpy.context.scene
    for i in [k for k, a in enumerate(argv) if a == '--preview']:
        x, y, z, tx, ty, tz, lens = map(float, argv[i + 2:i + 9])
        cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam'))
        cam.data.lens = lens
        cam.location = (x, y, z)
        cam.rotation_mode = 'QUATERNION'
        cam.rotation_quaternion = (Vector((tx, ty, tz)) - cam.location).to_track_quat('-Z', 'Y')
        sc.collection.objects.link(cam)
        sc.camera = cam
        sc.render.resolution_x, sc.render.resolution_y = 1280, 800
        sc.cycles.samples = 48
        sc.cycles.use_denoising = True
        sc.view_settings.exposure = -1.2
        sc.render.filepath = argv[i + 1]
        bpy.ops.render.render(write_still=True)


def bake(ob, name, bg, size=4096):
    """Everything but direct sun, which is realtime and casts its own crisp shadows."""
    if '--nobake' in argv:
        return
    ob.data.uv_layers.new(name='Light')
    ob.data.uv_layers.active = ob.data.uv_layers['Light']
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0006, area_weight=0)
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.data.uv_layers['UVMap'].active_render = True
    sc = bpy.context.scene
    size = opt('--size', size)
    img = bpy.data.images.new('light', size, size, float_buffer=True, alpha=True)
    for m in ob.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage')
        n.image = img
        m.node_tree.nodes.active = n
    ob.data.uv_layers.active = ob.data.uv_layers['Light']

    def run(samples, passes):
        sc.cycles.samples = samples
        t0 = time.time()
        bpy.ops.object.bake(type='DIFFUSE', pass_filter=passes, margin=5, margin_type='EXTEND', use_clear=True)
        print('BAKED', sorted(passes), round(time.time() - t0), 's', flush=True)
        a = np.empty(size * size * 4, 'f4')
        img.pixels.foreach_get(a)
        return a.reshape(size, size, 4)[..., :3]

    total = run(opt('--samples', 64), {'DIRECT', 'INDIRECT'})
    bg.inputs[1].default_value = 0
    for m in bpy.data.materials:
        m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
    direct = run(48, {'DIRECT'})
    light = np.clip(total - direct, 0, None)
    np.save(f'{HERE}/{name}-light.npy', light.astype('f2'))
    print('LIGHT', np.percentile(light, [5, 25, 50, 75, 95, 99.5]).round(3), 'direct max', direct.max())


def split(ob, spans):
    """Cut a joined mesh back into {name: (first face, end face, origin)}, keeping the shared atlas."""
    out = []
    for name, (a, z, origin) in spans.items():
        part = ob.copy()
        part.data = ob.data.copy()
        part.name = part.data.name = name
        bpy.context.scene.collection.objects.link(part)
        bm = bmesh.new()
        bm.from_mesh(part.data)
        tag = bm.faces.layers.int['span']
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if not a <= f[tag] < z], context='FACES')
        bmesh.ops.translate(bm, verts=bm.verts, vec=-Vector(origin))
        bm.to_mesh(part.data)
        bm.free()
        part.location = origin
        out.append(part)
    return out


def export(obs, name):
    if '--nobake' in argv:                             # a look, not a release
        return
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    path = f'{OUT}/{name}.glb'
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_materials='EXPORT',
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                              export_draco_position_quantization=15, export_draco_texcoord_quantization=14,
                              export_draco_normal_quantization=10, export_yup=True, export_tangents=False)
    print('GLB', name, os.path.getsize(path) // 1024, 'KB')
    bpy.ops.wm.save_as_mainfile(filepath=f'{HERE}/{name}.blend', compress=True)
