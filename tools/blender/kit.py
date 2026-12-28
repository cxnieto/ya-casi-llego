"""A small kit to model by code in Blender. Same axes as the game: y is up, +z is forward, the floor is y = 0."""
import math
import random

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

PI = math.pi


def linear(color):
    h = color.lstrip("#")
    return [((v / 255 + 0.055) / 1.055) ** 2.4 if v > 10 else v / 255 / 12.92 for v in (int(h[i : i + 2], 16) for i in (0, 2, 4))]


def place(at=(0, 0, 0), turn=(0, 0, 0), size=1):
    size = (size,) * 3 if isinstance(size, (int, float)) else size
    spin = Matrix.Rotation(turn[0], 4, "X") @ Matrix.Rotation(turn[1], 4, "Y") @ Matrix.Rotation(turn[2], 4, "Z")
    return Matrix.Translation(at) @ spin @ Matrix.Diagonal((*size, 1))


UPRIGHT = Matrix.Rotation(-PI / 2, 4, "X")  # Blender makes tubes along z


def mesh_of(make, matrix):
    b = bmesh.new()
    make(b)
    b.transform(matrix)
    if matrix.determinant() < 0:
        bmesh.ops.reverse_faces(b, faces=b.faces)
    m = bpy.data.meshes.new("part")
    b.to_mesh(m)
    b.free()
    return m


def ball(r, at=(0, 0, 0), size=1, turn=(0, 0, 0), detail=3):
    return mesh_of(lambda b: bmesh.ops.create_icosphere(b, subdivisions=detail, radius=r), place(at, turn, size))


def box(w, h, d, at=(0, 0, 0), turn=(0, 0, 0), r=0.1, steps=3):
    def make(b):
        bmesh.ops.create_cube(b, size=1, matrix=Matrix.Diagonal((w, h, d, 1)))
        soft = min(r, w / 2.05, h / 2.05, d / 2.05)
        if soft > 0:
            bmesh.ops.bevel(b, geom=b.edges[:] + b.verts[:], offset=soft, segments=steps, profile=0.5, affect="EDGES", clamp_overlap=True)

    return mesh_of(make, place(at, turn))


def tube(top, bottom, h, at=(0, 0, 0), turn=(0, 0, 0), sides=24, r=0.0):
    def make(b):
        bmesh.ops.create_cone(b, cap_ends=True, segments=sides, radius1=bottom, radius2=max(top, 0.0001), depth=h)
        if r:
            rims = [e for e in b.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5]
            bmesh.ops.bevel(b, geom=rims, offset=min(r, h / 2.1), segments=2, profile=0.5, affect="EDGES", clamp_overlap=True)

    return mesh_of(make, place(at, turn) @ UPRIGHT)


def ring(r, thick, at=(0, 0, 0), turn=(0, 0, 0), arc=2 * PI, sides=28, round_=10):
    full = arc >= 2 * PI - 1e-6

    def make(b):
        rows = [
            [b.verts.new(((r + thick * math.cos(j / round_ * 2 * PI)) * math.cos(i / sides * arc), (r + thick * math.cos(j / round_ * 2 * PI)) * math.sin(i / sides * arc), thick * math.sin(j / round_ * 2 * PI))) for j in range(round_)]
            for i in range(sides + (0 if full else 1))
        ]
        for i in range(sides):
            a, c = rows[i], rows[(i + 1) % len(rows)]
            for j in range(round_):
                b.faces.new((a[j], c[j], c[(j + 1) % round_], a[(j + 1) % round_]))
        if not full:
            b.faces.new(rows[0])
            b.faces.new(rows[-1][::-1])

    return mesh_of(make, place(at, turn))


def spin(points, at=(0, 0, 0), turn=(0, 0, 0), size=1, sides=28):
    """points are [radius, height] from the bottom up."""

    def make(b):
        rows = [[b.verts.new((p * math.cos(i / sides * 2 * PI), y, -p * math.sin(i / sides * 2 * PI))) for i in range(sides)] if p > 1e-4 else [b.verts.new((0, y, 0))] for p, y in points]
        for lo, hi in zip(rows, rows[1:]):
            for i in range(sides):
                j = (i + 1) % sides
                f = [lo[i % len(lo)], lo[j % len(lo)], hi[j % len(hi)], hi[i % len(hi)]]
                f = list(dict.fromkeys(f))
                if len(f) > 2:
                    b.faces.new(f)
        for row, flip in ((rows[0], True), (rows[-1], False)):
            if len(row) > 1:
                b.faces.new(row[::-1] if flip else row)

    return mesh_of(make, place(at, turn, size))


def path(points, thick, closed=False, sides=8, ends=None):
    """A soft pipe through the points. thick can change along it."""
    pts = [Vector(p) for p in points]
    smooth = []
    for i in range(len(pts) - 1):
        a, b, c, d = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, len(pts) - 1)]
        for k in range(5):
            t = k / 5
            smooth.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    smooth.append(pts[-1])
    size = (lambda f: thick) if isinstance(thick, (int, float)) else (lambda f: thick[min(int(f * (len(thick) - 1)), len(thick) - 2)] * (1 - (f * (len(thick) - 1)) % 1 if f < 1 else 0) + thick[min(int(f * (len(thick) - 1)) + 1, len(thick) - 1)] * ((f * (len(thick) - 1)) % 1 if f < 1 else 1))

    def make(b):
        rows, side = [], Vector((0.31, 0.77, 0.55)).normalized()
        for i, p in enumerate(smooth):
            way = (smooth[min(i + 1, len(smooth) - 1)] - smooth[max(i - 1, 0)]).normalized()
            side = (side - way * side.dot(way)).normalized()
            up = way.cross(side)
            r = size(i / (len(smooth) - 1))
            rows.append([b.verts.new(p + (side * math.cos(j / sides * 2 * PI) + up * math.sin(j / sides * 2 * PI)) * r) for j in range(sides)])
        for lo, hi in zip(rows, rows[1:]):
            for j in range(sides):
                b.faces.new((lo[j], lo[(j + 1) % sides], hi[(j + 1) % sides], hi[j]))
        b.faces.new(rows[0][::-1])
        b.faces.new(rows[-1])

    return mesh_of(make, Matrix.Identity(4))


def slab(outline, w, lean=0.0, r=0.12, steps=3, at=(0, 0, 0), turn=(0, 0, 0)):
    """A side view, given as [z, y] points, made w wide. lean pulls the top edges in, like the roof of a car."""
    low, high = min(y for _, y in outline), max(y for _, y in outline)

    def make(b):
        half = lambda y: w / 2 - lean * max(0, (y - low) / (high - low)) ** 2
        left, right = ([b.verts.new((s * half(y), y, z)) for z, y in outline] for s in (-1, 1))
        n = len(outline)
        faces = [b.faces.new(left), b.faces.new(right[::-1])] + [b.faces.new((left[(i + 1) % n], left[i], right[i], right[(i + 1) % n])) for i in range(n)]
        bmesh.ops.recalc_face_normals(b, faces=faces)
        if r:
            bmesh.ops.bevel(b, geom=b.edges[:] + b.verts[:], offset=r, segments=steps, profile=0.5, affect="EDGES", clamp_overlap=True)

    return mesh_of(make, place(at, turn))


def sticker(points, middle, out=0.0, face="x"):
    """A thin shape with dents, like a star or a flame: every edge goes to the middle, which can stick out."""

    def make(b):
        for side in (1, -1):
            at = lambda u, v, w: (side * w, v, u) if face == "x" else (u, v, side * w)
            rim, hub = [b.verts.new(at(u, v, 0.004)) for u, v in points], b.verts.new(at(*middle, 0.004 + out))
            for i in range(len(rim)):
                b.faces.new((rim[i], rim[(i + 1) % len(rim)], hub))
        bmesh.ops.recalc_face_normals(b, faces=b.faces)
        for f in b.faces:
            w = f.verts[0].co.x if face == "x" else f.verts[0].co.z
            if (f.normal.x if face == "x" else f.normal.z) * w < 0:
                f.normal_flip()

    return mesh_of(make, Matrix.Identity(4))


def apply(mesh, *modifiers):
    o = bpy.data.objects.new("work", mesh)
    bpy.context.scene.collection.objects.link(o)
    for kind, values in modifiers:
        m = o.modifiers.new(kind, kind)
        for k, v in values.items():
            setattr(m, k, v)
    bpy.context.view_layer.update()
    out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    return out


def join(meshes):
    b = bmesh.new()
    for m in meshes:
        b.from_mesh(m)
    out = bpy.data.meshes.new("joined")
    b.to_mesh(out)
    b.free()
    return out


def fuse(meshes, voxel=0.045, soft=6, keep=0.5):
    """Melts the parts into one body, like clay pressed together."""
    return apply(
        join(meshes),
        ("REMESH", {"mode": "VOXEL", "voxel_size": voxel}),
        ("SMOOTH", {"factor": 0.5, "iterations": soft}),
        ("DECIMATE", {"ratio": keep}),
    )


def cut(mesh, *tools):
    objects = []
    for t in tools:
        o = bpy.data.objects.new("tool", t)
        bpy.context.scene.collection.objects.link(o)
        objects.append(o)
    out = apply(mesh, *[("BOOLEAN", {"operation": "DIFFERENCE", "object": o, "solver": "EXACT"}) for o in objects])
    for o in objects:
        bpy.data.objects.remove(o)
    return out


class Model:
    """Parts with a color and a finish. Named pieces can move on their own in the game."""

    def __init__(self, name, sharp=32, reach=0.7, fine=0.6):
        self.reach, self.fine = reach, fine
        self.name, self.sharp, self.pieces = name, sharp, {"": ((0, 0, 0), [])}
        self.now = ""

    def piece(self, name, pivot):
        self.pieces[name] = (pivot, [])
        self.now = name
        return self

    def add(self, mesh, color, finish="clay"):
        self.pieces[self.now][1].append((mesh, color, finish))
        return self

    def put(self, other, at=(0, 0, 0), turn=(0, 0, 0), size=1):
        """Copies the still part of another model."""
        m = place(at, turn, size)
        for pivot, parts in other.pieces.values():
            for mesh, color, finish in parts:
                c = mesh.copy()
                c.transform(m @ Matrix.Translation(pivot))
                self.add(c, color, finish)
        return self


FINISH = {"clay": (0.62, 0.0), "gloss": (0.24, 0.35), "glass": (0.08, 0.2), "lamp": (0.4, 0.0), "metal": (0.3, 0.0)}


def material(name):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links
    shader = n["Principled BSDF"]
    paint = n.new("ShaderNodeVertexColor")
    paint.layer_name = "Color"
    link.new(paint.outputs["Color"], shader.inputs["Base Color"])
    shader.inputs["Roughness"].default_value, shader.inputs["Coat Weight"].default_value = FINISH[name]
    shader.inputs["Metallic"].default_value = 0.55 if name == "metal" else 0
    if name == "clay":
        shader.inputs["Subsurface Weight"].default_value = 0.08
        shader.inputs["Subsurface Radius"].default_value = (0.12, 0.06, 0.04)
    if name == "lamp":
        link.new(paint.outputs["Color"], shader.inputs["Emission Color"])
        shader.inputs["Emission Strength"].default_value = 0.6
    return m


random.seed(4)
RAYS = []
for i in range(56):
    u, v = (i + 0.5) / 56, (i * 0.6180339) % 1
    RAYS.append(Vector((math.sqrt(u) * math.cos(2 * PI * v), math.sqrt(u) * math.sin(2 * PI * v), math.sqrt(1 - u))))


def shade_of(tree, at, normal, reach):
    """How much light gets into this corner, from 0 to 1."""
    q = normal.to_track_quat("Z", "Y")
    start, dark = at + normal * 0.012, 0
    for r in RAYS:
        hit = tree.ray_cast(start, q @ r, reach)
        if hit[0] is not None:
            dark += 1 - (hit[3] / reach) ** 0.7
    return 1 - dark / len(RAYS)


def bake(model, floor=True, strength=0.66):
    """Turns a model into Blender objects, with the soft shadow of every corner painted on it."""
    objects, tris = [], []
    for name, (pivot, parts) in model.pieces.items():
        b = bmesh.new()
        layer = b.loops.layers.float_color.new("Color")
        for mesh, color, finish in parts:
            before = len(b.faces)
            b.from_mesh(mesh)
            b.faces.ensure_lookup_table()
            slot = list(FINISH).index(finish)
            rgb = (*linear(color), 1)
            for f in b.faces[before:]:
                f.material_index = slot
                f.smooth = True
                for loop in f.loops:
                    loop[layer] = rgb
        many = [f for f in b.faces if len(f.verts) > 4]  # faces with many sides first, or dividing them breaks the dented ones
        bmesh.ops.triangulate(b, faces=many, quad_method="BEAUTY", ngon_method="EAR_CLIP")
        for _ in range(3):  # a shadow needs points to land on, so big faces are divided
            long = [e for e in b.edges if e.calc_length() > model.fine]
            if not long:
                break
            bmesh.ops.subdivide_edges(b, edges=long, cuts=1, use_grid_fill=True)
        bmesh.ops.triangulate(b, faces=b.faces, quad_method="BEAUTY", ngon_method="EAR_CLIP")
        m = bpy.data.meshes.new(model.name + (f"__{name}" if name else ""))
        b.to_mesh(m)
        b.free()
        m.validate()
        for f in FINISH:
            m.materials.append(material(f))
        m.set_sharp_from_angle(angle=math.radians(model.sharp))
        o = bpy.data.objects.new(m.name, m)
        o.location = pivot
        o["hinge"] = pivot
        bpy.context.scene.collection.objects.link(o)
        objects.append(o)
        shift = Vector(pivot)
        tris.append(([v.co + shift for v in m.vertices], [tuple(p.vertices) for p in m.polygons]))
    verts, faces = [], []
    for v, f in tris:
        faces += [tuple(i + len(verts) for i in t) for t in f]
        verts += v
    if floor:
        n = len(verts)
        verts += [Vector(p) for p in ((-40, 0, -40), (40, 0, -40), (40, 0, 40), (-40, 0, 40))]
        faces += [(n, n + 1, n + 2), (n, n + 2, n + 3)]
    tree = BVHTree.FromPolygons(verts, faces)
    for o in objects:
        m, done, shift = o.data, {}, Vector(o.location)
        # Read and written in one go: Blender works the normals out again after every single change.
        loops = len(m.loops)
        normals, colors, spots = [0.0] * (loops * 3), [0.0] * (loops * 4), [0] * loops
        m.corner_normals.foreach_get("vector", normals)
        m.color_attributes["Color"].data.foreach_get("color", colors)
        m.loops.foreach_get("vertex_index", spots)
        points = [v.co + shift for v in m.vertices]
        for i, spot in enumerate(spots):
            n = Vector(normals[i * 3 : i * 3 + 3])
            key = (spot, round(n.x, 1), round(n.y, 1), round(n.z, 1))
            if key not in done:
                done[key] = 1 - strength * (1 - shade_of(tree, points[spot], n, model.reach))
            k = done[key]
            colors[i * 4] *= k + (1 - k) * 0.10
            colors[i * 4 + 1] *= k
            colors[i * 4 + 2] *= k + (1 - k) * 0.06
        m.color_attributes["Color"].data.foreach_set("color", colors)
        m.color_attributes.active_color = m.color_attributes["Color"]
        if len(objects) > 1 and o is not objects[0]:
            o.parent = objects[0]
    return objects


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
