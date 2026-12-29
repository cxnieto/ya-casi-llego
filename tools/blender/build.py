"""Builds the models of the game and the pictures of its cards.

    pip install bpy
    python build.py models      writes ../../models.glb
    python build.py pictures    writes the pictures of ../../art (PNG, tools/pictures.sh makes them small)
"""
import os
import sys

import bpy
from mathutils import Matrix, Vector

import kit
import models
import panama
import studio

HERE = os.path.dirname(os.path.abspath(__file__))
what = sys.argv[1] if len(sys.argv) > 1 else "models"
kit.clear()
made = {}
for make in models.TRAVELERS + models.VEHICLES + models.PROPS + models.SCENERY + panama.PLACES + (panama.PICTURES if what == "pictures" else []):
    m = make()
    if what == "models" or m.name in [x for scene in studio.SCENES.values() for x in scene.uses]:
        made[m.name] = kit.bake(m)

if what == "models":
    total = sum(len(p.data.polygons) for o in made.values() for p in o)
    bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, "models.raw.glb"), export_format="GLB", export_yup=False, export_vertex_color="NAME", export_vertex_color_name="Color", export_all_vertex_colors=False, export_materials="EXPORT", export_texcoords=False, export_animations=False, export_apply=False, export_extras=True)
    print(len(made), "models,", total, "triangles")
else:
    only = sys.argv[2:]
    out = os.path.join(HERE, "pictures")
    os.makedirs(out, exist_ok=True)
    for name, scene in studio.SCENES.items():
        if not only or name in only:
            studio.shoot(name, scene, made, os.path.join(out, name + ".png"))
            print("picture", name)
