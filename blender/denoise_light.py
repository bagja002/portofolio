"""Run blender/<name>-light.npy through Open Image Denoise (Blender's compositor node).
Blender -b --factory-startup --python blender/denoise_light.py -- room"""
import os
import sys
import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
NAME = sys.argv[-1]                                   # room or harbour
TMP = os.path.join(bpy.app.tempdir, 'light.exr')
a = np.load(f'{HERE}/{NAME}-light.npy').astype('f4')
h, w, _ = a.shape
img = bpy.data.images.new('raw', w, h, float_buffer=True, alpha=False)
img.colorspace_settings.name = 'Linear Rec.709'
img.pixels.foreach_set(np.dstack([a, np.ones((h, w), 'f4')]).ravel())
img.update()

sc = bpy.context.scene
tree = bpy.data.node_groups.new('denoise', 'CompositorNodeTree')
sc.compositing_node_group = tree
tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
src, dn, out = (tree.nodes.new(t) for t in ('CompositorNodeImage', 'CompositorNodeDenoise', 'NodeGroupOutput'))
src.image = img
tree.links.new(src.outputs['Image'], dn.inputs['Image'])
tree.links.new(dn.outputs[0], out.inputs[0])
sc.render.engine = 'BLENDER_WORKBENCH'
sc.camera = bpy.data.objects.get('Camera')
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
sc.render.image_settings.file_format = 'OPEN_EXR'
sc.render.image_settings.color_depth = '16'
sc.render.filepath = TMP
bpy.ops.render.render(write_still=True)
res = bpy.data.images.load(TMP)
res.colorspace_settings.name = 'Linear Rec.709'
b = np.empty(w * h * res.channels, 'f4')
res.pixels.foreach_get(b)
b = b.reshape(h, w, res.channels)[..., :3]
assert abs(b.mean() - a.mean()) < .12 * a.mean() + 1e-3, (a.mean(), b.mean())
np.save(f'{HERE}/{NAME}-clean.npy', b.astype('f2'))
print('DENOISED', a.mean(), b.mean(), 'std', a.std(), b.std())
