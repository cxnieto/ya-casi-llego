"""Lights, camera and film."""
import math
from pathlib import Path
import bpy
from mathutils import Matrix, Vector
from kit import linear


def aim(o, at, to):
    way = (Vector(at) - Vector(to)).normalized()
    right = Vector((0, 1, 0)).cross(way).normalized()
    up = way.cross(right)
    o.matrix_world = Matrix.Translation(at) @ Matrix((right, up, way)).transposed().to_4x4()


def lamp(kind, at, power, color, size=3, to=(0, 1, 0)):
    d = bpy.data.lights.new("lamp", kind)
    d.energy, d.color = power, linear(color)
    if kind == "AREA":
        d.size = size
    if kind == "SUN":
        d.angle = 0.25
    o = bpy.data.objects.new("lamp", d)
    bpy.context.scene.collection.objects.link(o)
    aim(o, at, to)
    return o


def light(world=0.75):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    n = w.node_tree
    back = n.nodes.get("Background") or n.nodes.new("ShaderNodeBackground")
    out = n.nodes.get("World Output") or n.nodes.new("ShaderNodeOutputWorld")
    n.links.new(back.outputs[0], out.inputs[0])
    back.inputs[0].default_value = (*linear("#cfe9ff"), 1)
    back.inputs[1].default_value = world
    lamp("SUN", (-4, 8, 7), 3.2, "#fff0d8")
    lamp("SUN", (6, 4, -6), 2.0, "#a8dcff")


def camera(x, y, w, h):
    c = bpy.data.cameras.new("c")
    c.type, c.ortho_scale = "ORTHO", max(w, h)
    o = bpy.data.objects.new("c", c)
    bpy.context.scene.collection.objects.link(o)
    aim(o, (x, y + 9, 30), (x, y, 0))
    bpy.context.scene.camera = o


def lens(at, to, fov):
    c = bpy.data.cameras.new("c")
    c.angle = math.radians(fov)
    o = bpy.data.objects.new("c", c)
    bpy.context.scene.collection.objects.link(o)
    aim(o, at, to)
    bpy.context.scene.camera = o


def render(file, w, h, samples=64, background=None):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces = samples, True, 5
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.view_settings.view_transform, s.view_settings.look = "Standard", "None"
    s.render.film_transparent = background is None
    if background:
        n = s.world.node_tree
        n.nodes["Background"].inputs[0].default_value = (*linear(background), 1)
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if background is None else "RGB"
    s.render.filepath = file
    bpy.ops.render.render(write_still=True)


class Scene:
    """Models as [name, at, turn, size] with an optional tilt of the head."""

    def __init__(self, *things, at=(0, 3.9, 13.9), to=(0, 1.62, 0), fov=24):
        self.things, self.at, self.to, self.fov = things, at, to, fov
        self.uses = [t[0] for t in things if not t[0].endswith("!")]


def View(*things):
    return Scene(*things, at=(0, 6.2, 14.5), to=(0, 1.75, 0), fov=26)


SCENES = {
    "pirata": Scene(("pirata", (0.35, 0, -0.2), 0.66, 1.0), ("tuco!", (-1.7, 0, 1.7), 0.4, 0.92)),
    "taxi": Scene(("taxi", (0, 0, 0), 0.7, 1.2), ("iggy!", (-0.28, 1.93, -0.3), 0.45, 0.86)),
    "bus": Scene(("bus", (0.35, 0, -0.5), 0.62, 0.92), ("dore!", (-1.75, 0, 1.9), 0.4, 0.9)),
    "diablo": Scene(("diablo", (0.4, 0, -0.5), 0.66, 0.88), ("mora!", (-1.75, 0, 1.8), 0.4, 0.88)),
    "metro": Scene(("metro", (1.05, 0.45, -0.6), 0.62, 0.9), ("tito!", (-1.7, 0, 1.9), 0.4, 0.88)),
    "soborno": Scene(("bribe", (0, 0.1, 0), 0.35, 1.6), ("bill", (-1.6, 2.55, 0), 0.9, 0.85, 0.9, 0.4), ("bill", (1.45, 2.95, 0.2), -0.7, 0.8, 1.0, -0.4), ("bill", (0.1, 3.35, -0.5), 0.3, 0.8, 1.2, 0.2)),
    "cono": Scene(("coney", (0, 0, 0.3), -0.16, 2.05), ("cone", (-1.95, 0, -1.2), 0.4, 1.1), ("cone", (2.0, 0, -1.1), 0.1, 1.1)),
    "protesta": Scene(("protest", (-0.12, 0, 0), 0, 1.12)),
    "gasolina": Scene(("can", (0.05, 0.02, 0), -0.4, 1.85)),
    "firulais": Scene(("dog", (0.1, 0, 0), 0.5, 2.0)),
    "choque": Scene(("pink", (1.34, 0.2, 0.2), -1.05, 0.84, -0.2), ("sky", (-1.34, 0.2, 0.2), 1.05, 0.84, -0.2)),
    # The postcards: wide pictures, seen from a little higher.
    "card-stones": View(("stones", (0, 0, 0), 0.2, 1.7)),
    "card-galleon": View(("galleon", (0, 0.2, 0), 0.9, 0.84)),
    "card-corsair": View(("corsair", (0.5, 0.2, -0.3), 0.8, 0.84), ("raider", (-2.3, 0, 1.6), 0.4, 0.95)),
    "card-old_tower": View(("old_tower", (0, -0.1, -0.6), 0.35, 0.78), ("palm", (-3, 0, -1.4), 0, 0.9), ("jungle1", (2.8, 0, -0.8), 0, 1.1)),
    "card-canoe": View(("canoe", (0.2, 0.1, 0.4), 0.95, 1.55), ("jungle1", (-2.7, 0, -2.2), 0, 1.5), ("ceiba", (2.4, 0, -2.4), 0, 1.0)),
    "card-palenque": View(("hut", (-1.3, 0, 0), 0.3, 1.1), ("ceiba", (1.9, 0, -0.8), 0, 1.15), ("jungle0", (0.8, 0, 0.9), 0, 0.8), ("jungle1", (-3.2, 0, -1), 0, 1.2)),
    "card-fort": View(("fort", (0, 0, 0), 0.35, 0.98)),
    "card-customs": View(("customs", (0, 0, -0.4), 0.3, 1.08), ("chest", (-1.9, 0, 1.9), 0.4, 0.8)),
    "card-mule": View(("mule", (0.4, 0, 0.4), 0.7, 1.5), ("lantern", (-2.1, 0, -0.4), 0, 1.15)),
    "card-chapel": View(("chapel", (0, 0, 0), 0.4, 1.14), ("palm", (2.6, 0, -0.8), 0, 0.85), ("bush", (-1.9, 0, 0.9), 0, 1.2)),
    "card-cathedral": View(("cathedral", (0, 0, -0.4), 0.3, 1.0), ("colonial1", (-2.7, 0, -0.6), 0.2, 1.0), ("colonial0", (2.7, 0, -0.8), 0.1, 1.0)),
    "card-chest": View(("chest", (0, 0, 0.4), 0.35, 2.1)),
    "card-train": View(("train", (0.2, -0.1, 0), 0.85, 0.98)),
    "card-flag": View(("flag", (-1.5, -0.1, 0), 0.1, 0.8), ("jungle0", (0.9, 0, 0.7), 0, 1.2), ("jungle1", (-0.4, 0, 1.0), 0, 0.9), ("bush", (2.3, 0, 0.8), 0, 1.1)),
    "card-umbrella0": View(("umbrella0", (-0.7, 0, 0.2), 0.2, 1.5), ("umbrella1", (1.7, 0, -1), 0.4, 1.3), ("palm", (-2.9, 0, -1.2), 0.3, 1.0)),
    "card-control": View(("control", (0, 0, 0), 0.4, 1.55)),
    "card-jungle": View(("ceiba", (-0.4, 0, -0.6), 0, 1.15), ("jungle1", (-2.4, 0, 0.2), 0, 1.4), ("jungle0", (1.7, 0, 0.6), 0, 1.4), ("jungle2", (0.2, 0, 1.4), 0, 0.9)),
    "card-panga": View(("panga", (0, 0.1, 0.6), 1.0, 1.5), ("island", (1.9, 0, -2.2), 0, 1.1)),
    "card-ship": View(("ship", (0, 0.2, 0), 0.9, 0.86)),
    "card-normal": View(("normal", (0, 0, 0), 0.3, 1.08)),
    "card-bridge": View(("span", (0, 0.3, 0), 0.35, 0.8)),
    "card-volcano": View(("volcano", (0, -0.4, -0.6), 0.4, 0.98), ("jungle0", (-2.6, 0, 1.5), 0, 0.8), ("house1", (2.3, 0, 1.6), -0.2, 0.42)),
    "card-ceiba": View(("ceiba", (0, 0, 0), 0, 1.25), ("jungle1", (2.2, 0, -0.6), 0, 1.3), ("jungle1", (-2.3, 0, -0.4), 1, 1.3), ("banana", (1.2, 0, 1.4), 0, 0.9)),
    "card-stilts": View(("stilts", (0.2, 0, 0), 0.35, 1.1), ("jungle1", (-2.6, 0, -1), 0, 1.4), ("banana", (2.7, 0, 0), 0, 1.2)),
    "card-island": View(("island", (0, 0.4, 0.2), 0.2, 1.7)),
    "card-hut": View(("hut", (-0.9, 0, 0), 0.35, 1.25), ("hut", (2.1, 0, -1.2), 0, 0.95), ("banana", (-3.0, 0, -0.4), 0, 1.2)),
    "card-metro": View(("metro", (0.2, 0.3, 0), 0.75, 1.02)),
    "card-hat": View(("hat", (0, 0.2, 0), 0.2, 1.65)),
    "card-mask": View(("mask", (0, -0.7, 0), 0.25, 1.26)),
    "card-home": View(("home", (-0.9, 0, 0), 0.35, 1.2), ("house2", (2.2, 0, -0.9), -0.1, 1.0), ("mango", (-3.1, 0, -0.6), 0, 1.0)),
    "policia": Scene(("patrol", (0.75, 0, -0.9), 0.62, 1.04), ("officer", (-1.35, 0, 1.3), 0.32, 1.02)),
}


def friend(name):
    """One of the travelers of friends/, with its arms down. A "!" after the name asks for it."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(Path(__file__).resolve().parents[2] / "friends" / f"{name}.glb"))
    new = [o for o in bpy.data.objects if o not in before]
    body = next(o for o in new if o.type == "MESH" and o.vertex_groups)
    bones = {b.name: Vector((b.head_local.x, b.head_local.z, -b.head_local.y)) for o in new if o.type == "ARMATURE" for b in o.data.bones}
    mesh, groups = body.data.copy(), {g.index: g.name for g in body.vertex_groups}
    turns = {"arm": 0.5, "cup": 0 if name == "perico" else -0.5}
    for v, old in zip(mesh.vertices, body.data.vertices):
        p = Vector((old.co.x, old.co.z, -old.co.y))
        q = p.copy()
        for g in old.groups:
            n = groups[g.group]
            if turns.get(n):
                q += g.weight * (Matrix.Rotation(turns[n], 3, "Z") @ (p - bones[n]) + bones[n] - p)
        v.co = q
    for m in mesh.materials:
        n = m.node_tree
        shader = next(x for x in n.nodes if x.type == "BSDF_PRINCIPLED")
        for link in list(shader.inputs["Emission Color"].links) + list(shader.inputs["Normal"].links):
            n.links.remove(link)
        shader.inputs["Emission Strength"].default_value = 0
    mesh.shade_smooth()
    for o in new:
        bpy.data.objects.remove(o)
    return bpy.data.objects.new(name, mesh)


def shoot(name, scene, made, file):
    s = bpy.context.scene
    for o in list(s.collection.objects):
        s.collection.objects.unlink(o)
    light(0.8)
    copies = {}
    for thing in scene.things:
        which, at, turn, size, tilt, roll = (*thing, 0, 0)[:6]
        spin = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Y") @ Matrix.Rotation(tilt, 4, "X") @ Matrix.Rotation(roll, 4, "Z") @ Matrix.Scale(size, 4)
        if which.endswith("!"):
            o = friend(which[:-1])
            s.collection.objects.link(o)
            o.matrix_world = spin
            continue
        for part in made[which]:
            o = bpy.data.objects.new("copy", part.data)
            s.collection.objects.link(o)
            o.matrix_world = spin @ Matrix.Translation(part.location)
    if name == "choque":
        spark()
    lens(scene.at, scene.to, scene.fov)
    size = 400 if name.startswith("face") else 640
    render(file, size, 420 if name.startswith("card-") else size, 48 if name.startswith("card-") else 96)


def spark():
    from kit import Model, bake, sticker

    m = Model("spark", fine=99)
    for r, tone, z in ((2.1, "#ffcf24", -1.3), (1.3, "#ff7a1a", -0.85)):
        star = sticker([(math.cos(i / 24 * 2 * math.pi) * r * (1 if i % 2 else 0.66), 1.75 + math.sin(i / 24 * 2 * math.pi) * r * (1 if i % 2 else 0.66)) for i in range(24)], (0, 1.75), 0.35, "z")
        star.transform(Matrix.Translation((0, 0, z)))
        m.add(star, tone)
    for o in bake(m, floor=False):
        o.location = (0, 0, -1.2)
