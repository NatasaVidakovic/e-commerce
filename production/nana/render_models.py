"""Render approved catalogue previews from the exact, unmodified downloaded STL geometry.

Run with Blender's bpy package on PYTHONPATH. No generative image model is used.
"""
import json
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
MODEL_ROOT = ROOT / 'production/nana/models'
IMAGE_ROOT = ROOT / 'client/public/brand/nana/products/decor'
MODELS = {
    'ovalna-tacna': ('2333962', 'Elliptical_Tray.stl'),
    'mjesec-posudica': ('4898859', 'moon_tray_v1.stl'),
    'rebrasta-kvadratna-posudica': ('7334153', '*0.15_mm.STL'),
    'rebrasta-okrugla-posudica': ('7333543', '*0.15_mm.STL'),
    'rebrasta-cvjetna-posudica': ('7334154', '*0.15_mm.STL'),
}


def material(name, colour, roughness=0.7):
    result = bpy.data.materials.new(name)
    result.diffuse_color = (*colour, 1)
    result.use_nodes = True
    shader = result.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*colour, 1)
    shader.inputs['Roughness'].default_value = roughness
    return result


def render(slug, source_id, pattern):
    IMAGE_ROOT.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = 4
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 960
    scene.render.resolution_y = 960
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.quality = 92
    scene.world = bpy.data.worlds.new('Daylight')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.8, 0.8, 0.8, 1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.22
    path = next((MODEL_ROOT / ('thingiverse-' + source_id)).glob(pattern))
    bpy.ops.wm.stl_import(filepath=str(path))
    obj = bpy.context.object
    obj.data.materials.append(material('Matte ivory filament', (0.92, 0.90, 0.86)))
    # Apply only a scene scale; the saved printable STL is never changed.
    maximum = max(obj.dimensions)
    obj.scale *= 2.4 / maximum
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    centre = (sum(corners, Vector()) / 8)
    obj.location -= Vector((centre.x, centre.y, min(c.z for c in corners)))
    height = obj.dimensions.z
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.005))
    bpy.context.object.data.materials.append(material('Warm stone backdrop', (0.44, 0.39, 0.34)))
    bpy.ops.object.light_add(type='AREA', location=(-3, -4, 6))
    bpy.context.object.data.energy = 650
    bpy.context.object.data.shape = 'DISK'
    bpy.context.object.data.size = 3
    bpy.ops.object.light_add(type='AREA', location=(4, 1, 4))
    bpy.context.object.data.energy = 180
    bpy.context.object.data.size = 4
    target = Vector((0, 0, height * 0.4))
    bpy.ops.object.camera_add(location=(3.4, -4.5, 4.9))
    camera = bpy.context.object
    camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 3.7
    scene.camera = camera
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = 0
    scene.render.filepath = str(IMAGE_ROOT / (slug + '-studio.webp'))
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    for slug, (source_id, pattern) in MODELS.items():
        render(slug, source_id, pattern)
