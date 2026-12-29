"""The places of the three maps: what somebody from Panama would point at from the car."""
from math import cos, pi as PI, sin

from kit import Model, ball, box, cut, fuse, path, ring, slab, spin, tube

GLASS, STONE, OLD, WOOD, DARK, THATCH = "#7fd3f2", "#d9cdb4", "#a99b86", "#8a5a35", "#5d3a22", "#c9a35a"


def old_tower():
    """The tower of the cathedral of Panamá Viejo: four walls, no roof."""
    m = Model("old_tower", fine=0.5)
    wall = box(1.5, 4.4, 1.5, (0, 2.2, 0), r=0.05, steps=1)
    holes = [box(1.0, 4.6, 1.0, (0, 2.5, 0), r=0)]
    for y in (1.0, 2.25, 3.45):
        holes += [box(0.46, 0.7, 2, (0, y, 0), r=0), box(2, 0.7, 0.46, (0, y, 0), r=0)]
    holes += [box(0.8, 0.5, 0.8, (0.6, 4.35, 0.6), (0, 0, 0.35), r=0), box(0.5, 0.36, 2, (-0.5, 4.4, 0), (0, 0, -0.3), r=0)]
    m.add(cut(wall, *holes), OLD)
    for y in (1.62, 2.86):
        m.add(ring(0.98, 0.05, (0, y, 0), (PI / 2, 0, PI / 4), sides=4, round_=6), STONE)
    for x, z, h, w in ((-1.7, 0.3, 0.9, 1.4), (-1.7, -0.9, 0.5, 1.4), (1.8, -0.5, 0.7, 1.6)):
        m.add(box(w, h, 0.32, (x, h / 2, z), r=0.06, steps=1), OLD)
    for x, y, z, s in ((0.95, 0.12, 0.9, 0.2), (-0.8, 0.1, 1.05, 0.16), (1.3, 0.1, 0.4, 0.14)):
        m.add(ball(s, (x, y, z), (1.2, 0.8, 1), detail=2), STONE)
    for x, y, z in ((-0.76, 2.0, 0.5), (0.3, 1.5, 0.78), (0.78, 3.0, -0.3)):
        m.add(ball(0.17, (x, y, z), (0.7, 1.2, 0.7), detail=2), "#58c84d")
    return m


def cathedral():
    """The cathedral of the old quarter: two white towers and a front of brown stone."""
    m = Model("cathedral", fine=0.6)
    m.add(box(2.0, 1.9, 2.6, (0, 0.95, -0.7), r=0.04, steps=1), "#fff3dc").add(slab([[-1.36, 1.85], [1.36, 1.85], [0, 2.5]], 2.6, 0, 0.03, 1, (0, 0, -0.7), (0, PI / 2, 0)), "#d9583f")
    m.add(slab([[-0.72, 0], [0.72, 0], [0.72, 1.9], [0.45, 2.3], [0, 2.62], [-0.45, 2.3], [-0.72, 1.9]], 0.3, 0, 0.04, 1, (0, 0, 0.72), (0, PI / 2, 0)), "#b08a62")
    for x, h in ((0, 0.9), (-0.45, 0.62), (0.45, 0.62)):
        m.add(box(0.28, h, 0.08, (x, h / 2, 0.88), r=0.02, steps=1), DARK).add(ball(0.14, (x, h, 0.88), (1, 1, 0.28), detail=2), DARK)
    m.add(tube(0.2, 0.2, 0.06, (0, 1.6, 0.88), (PI / 2, 0, 0), 16), GLASS, "glass")
    for s in (-1, 1):
        m.add(box(0.72, 2.7, 0.72, (s * 1.06, 1.35, 0.5), r=0.03, steps=1), "#ffffff")
        for y in (1.7, 2.72):
            m.add(box(0.82, 0.09, 0.82, (s * 1.06, y, 0.5), r=0.02, steps=1), "#f1dfb8")
        for y in (2.2,):
            m.add(box(0.3, 0.5, 0.76, (s * 1.06, y, 0.5), r=0.02, steps=1), "#6f7f9c").add(box(0.76, 0.5, 0.3, (s * 1.06, y, 0.5), r=0.02, steps=1), "#6f7f9c")
        m.add(tube(0.02, 0.46, 0.95, (s * 1.06, 3.22, 0.5), sides=8), "#e9f1ff", "gloss").add(ball(0.06, (s * 1.06, 3.74, 0.5), detail=2), "#ffcf24", "gloss")
    return m


def flag():
    """The flag of Panama on its pole. The cloth waves by itself in the game."""
    m = Model("flag", 60, fine=0.4)
    m.add(tube(0.05, 0.07, 4.4, (0, 2.2, 0), sides=10), "#f2f4fa", "metal").add(ball(0.11, (0, 4.45, 0), detail=2), "#ffcf24", "gloss").add(tube(0.3, 0.36, 0.2, (0, 0.1, 0), sides=14), "#e9e2d2")
    m.piece("cloth", (0.05, 3.72, 0))
    for x, y, c in ((0.55, 0.36, "#ffffff"), (1.63, 0.36, "#da1a35"), (0.55, -0.36, "#0b4ea2"), (1.63, -0.36, "#ffffff")):
        m.add(box(1.08, 0.72, 0.05, (x, y, 0), r=0), c)
    for x, y, c in ((0.55, 0.36, "#0b4ea2"), (1.63, -0.36, "#da1a35")):
        for k in range(5):
            a = k / 5 * 2 * PI
            m.add(slab([[-0.07, 0], [0, 0.22], [0.07, 0]], 0.07, 0, 0, 1, (x, y, 0), (0, PI / 2, 0)) if k == 0 else slab([[-0.07 * cos(a), 0.07 * sin(a)], [-0.22 * sin(a), 0.22 * cos(a)], [0.07 * cos(a), -0.07 * sin(a)]], 0.07, 0, 0, 1, (x, y, 0), (0, PI / 2, 0)), c)
        m.add(tube(0.085, 0.085, 0.07, (x, y, 0), (PI / 2, 0, 0), 10), c)
    return m


def volcano():
    m = Model("volcano", 70, fine=0.7)
    m.add(spin([[3.3, 0], [2.6, 0.7], [1.9, 1.6], [1.3, 2.5], [0.86, 3.2]], sides=22), "#4fae57")
    m.add(spin([[1.34, 2.46], [0.9, 3.2], [0.72, 3.5], [0.5, 3.42], [0.3, 3.1], [0, 3.05]], (0, 0, 0), sides=22), "#8a7f78")
    for i in range(9):
        a = i * 2.4
        r = 1.5 + (i % 3) * 0.55
        m.add(ball(0.36, (cos(a) * r, 2.55 - r * 0.86, sin(a) * r), (1.2, 0.8, 1.2), detail=2), "#3c9a4a" if i % 2 else "#66c65f")
    m.add(fuse([ball(0.5, (-1.5, 2.5, 0.9), (1.5, 0.6, 0.9), detail=2), ball(0.36, (-0.85, 2.6, 1.25), (1.3, 0.7, 0.9), detail=2)], 0.1, 3, 0.5), "#ffffff")
    m.add(box(0.05, 0.42, 0.05, (0.55, 3.72, 0.2), r=0), "#ffffff").add(box(0.26, 0.05, 0.05, (0.55, 3.8, 0.2), r=0), "#ffffff")
    return m


def hut(name="hut", legs=0.0):
    """A house of cane and palm. On legs it is the one of the Emberá."""
    m = Model(name, 50, fine=0.6)
    if legs:
        m.add(box(2.0, 0.12, 1.6, (0, legs, 0), r=0.03, steps=1), WOOD)
        for x in (-0.86, 0.86):
            for z in (-0.66, 0.66):
                m.add(tube(0.07, 0.08, legs + 1.0, (x, (legs + 1) / 2, z), sides=7), DARK)
        m.add(path([(1.0, legs, 0.4), (1.5, 0, 0.6)], 0.07, sides=6), WOOD)
        m.add(box(1.7, 0.4, 1.3, (0, legs + 0.26, 0), r=0.04, steps=1), "#b98a4c")
    else:
        m.add(box(2.0, 1.0, 1.4, (0, 0.5, 0), r=0.05, steps=1), "#d8b06a")
        for i in range(9):
            m.add(box(0.05, 0.98, 1.44, (-0.92 + i * 0.23, 0.5, 0), r=0), "#b98a4c")
        m.add(box(0.44, 0.78, 0.06, (0, 0.4, 0.72), r=0), DARK)
    top = legs + 0.95
    m.add(spin([[1.62, top - 0.06], [1.5, top + 0.08], [0.9, top + 0.8], [0.22, top + 1.42], [0.05, top + 1.5]], (0, 0, 0), size=(1, 1, 0.82), sides=18), THATCH)
    m.add(spin([[1.2, top + 0.34], [1.24, top + 0.4], [0.86, top + 0.86]], (0, 0, 0), size=(1.02, 1, 0.84), sides=18), "#b48d45").add(ball(0.13, (0, top + 1.5, 0), detail=2), "#a47c38")
    return m


def canoe():
    """A long canoe of one trunk, with its load."""
    m = Model("canoe", 50, fine=0.6)
    hull = slab([[-1.9, 0.34], [-1.5, 0.02], [1.5, 0.02], [2.0, 0.42], [1.4, 0.36], [-1.4, 0.32]], 0.74, 0, 0.05, 2)
    m.add(cut(hull, box(0.52, 0.5, 2.7, (0, 0.42, 0), r=0)), "#a4622f")
    for z in (-0.7, 0.2):
        m.add(box(0.7, 0.05, 0.18, (0, 0.32, z), r=0.01, steps=1), "#c98b52")
    m.add(ball(0.22, (0, 0.36, 0.75), (1, 0.8, 1.2), detail=2), "#ffd23c").add(box(0.36, 0.3, 0.36, (0, 0.34, -0.25), r=0.03, steps=1), "#ff7a3d").add(path([(0.5, 0.2, -1.0), (0.1, 0.75, -0.9)], 0.035, sides=6), DARK)
    return m


def galleon(name="galleon", pirate=False):
    m = Model(name, 45, fine=0.7)
    hull = slab([[-2.0, 1.5], [-1.7, 0.1], [-1.2, -0.3], [1.3, -0.3], [2.1, 0.5], [2.4, 1.0], [1.5, 0.92], [0.6, 0.72], [-0.7, 0.72], [-0.9, 1.12], [-1.9, 1.5]], 1.5, 0.12, 0.08, 2)
    m.add(hull, "#3a2b33" if pirate else "#9b5a2e").add(box(1.56, 0.12, 3.5, (0, 0.5, 0), r=0.04, steps=1), "#c81f45" if pirate else "#ffcf24")
    for z in (-0.9, -0.3, 0.3, 0.9):
        m.add(box(1.52, 0.2, 0.22, (0, 0.18, z), r=0.02, steps=1), "#2b1c2e")
    m.add(box(1.1, 0.4, 0.1, (0, 1.12, -1.96), r=0.03, steps=1), "#ffe07a", "lamp").add(path([(0, 0.95, 2.1), (0, 1.5, 3.1)], 0.05, sides=6), DARK)
    cloth = "#4a3f55" if pirate else "#fff7e0"
    for z, h, w in ((1.25, 2.5, 1.5), (0.1, 3.2, 1.9), (-1.15, 2.3, 1.3)):
        m.add(tube(0.05, 0.08, h, (0, 0.6 + h / 2, z), sides=8), DARK)
        for k, (y, s) in enumerate(((0.42, 1), (0.8, 0.72))):
            m.add(ball(0.5, (0, 0.6 + h * y, z + 0.16), (w * s, h * 0.3 * (1.2 if k == 0 else 0.86), 0.42), detail=3), cloth).add(box(w * s * 1.02, 0.05, 0.05, (0, 0.6 + h * (y + 0.17), z + 0.06), r=0), DARK)
    if pirate:
        m.add(ball(0.2, (0, 1.98, 0.42), (1, 0.95, 0.3), detail=2), "#ffffff").add(box(0.2, 0.12, 0.06, (0, 1.8, 0.45), r=0.02, steps=1), "#ffffff")
        for x in (-0.08, 0.08):
            m.add(ball(0.05, (x, 2.0, 0.48), detail=2), "#2b1c2e")
    else:
        m.add(box(0.5, 0.1, 0.04, (0, 1.95, 0.4), (0, 0, 0.7), r=0), "#c81f45").add(box(0.5, 0.1, 0.04, (0, 1.95, 0.4), (0, 0, -0.7), r=0), "#c81f45")
    m.add(box(0.5, 0.28, 0.03, (0.26, 3.95, 0.1), r=0), "#2b1c2e" if pirate else "#ffcf24")
    return m


def cannon():
    m = Model("cannon", fine=0.6)
    m.add(tube(0.13, 0.2, 1.3, (0, 0.5, 0.2), (PI / 2 - 0.12, 0, 0), 16, 0.03), "#3f4a5c", "metal").add(ball(0.2, (0, 0.42, -0.45), detail=2), "#3f4a5c", "metal").add(box(0.42, 0.24, 0.8, (0, 0.26, -0.1), r=0.04, steps=1), WOOD)
    for x in (-0.26, 0.26):
        for z in (0.14, -0.34):
            m.add(tube(0.16, 0.16, 0.08, (x, 0.16, z), (0, 0, PI / 2), 12), DARK)
    return m


def fort():
    """A corner of the castles of the Caribbean, with its sentry box."""
    m = Model("fort", fine=0.7)
    m.add(box(5.4, 1.1, 3.0, (0, 0.55, 0), r=0.08, steps=1), OLD).add(box(5.0, 0.12, 2.6, (0, 1.12, 0), r=0.02, steps=1), "#8fbf62")
    for i in range(6):
        m.add(box(0.56, 0.42, 0.3, (-2.35 + i * 0.94, 1.3, 1.36), r=0.04, steps=1), OLD)
        if i % 5 != 0:
            m.add(box(0.56, 0.42, 0.3, (-2.35 + i * 0.94, 1.3, -1.36), r=0.04, steps=1), OLD)
    m.add(tube(0.46, 0.4, 1.3, (2.5, 1.5, 1.3), sides=16), STONE).add(ball(0.5, (2.5, 2.14, 1.3), (1, 0.8, 1), detail=2), "#d9583f").add(ball(0.08, (2.5, 2.6, 1.3), detail=2), "#ffcf24").add(box(0.16, 0.4, 0.1, (2.5, 1.6, 1.74), r=0), DARK)
    m.add(box(0.8, 0.86, 0.1, (-0.4, 0.44, 1.5), r=0.03, steps=1), DARK)
    for x in (-1.4, 0.6):
        m.put(cannon(), (x, 1.14, 0.7), size=0.9)
    return m


def customs():
    """The customs house of Portobelo, where the gold was counted."""
    m = Model("customs", fine=0.7)
    m.add(box(4.6, 2.2, 1.7, (0, 1.1, -0.2), r=0.04, steps=1), "#f6d9a4")
    for i in range(5):
        x = -1.84 + i * 0.92
        m.add(box(0.56, 0.62, 0.1, (x, 0.34, 0.64), r=0, steps=1), DARK).add(ball(0.28, (x, 0.64, 0.64), (1, 1, 0.18), detail=2), DARK)
        m.add(box(0.4, 0.56, 0.1, (x, 1.58, 0.64), r=0.02, steps=1), "#0c7f74").add(box(0.56, 0.08, 0.26, (x, 1.24, 0.72), r=0.02, steps=1), "#ffffff")
    m.add(box(4.76, 0.1, 1.86, (0, 1.1, -0.2), r=0.02, steps=1), "#ffffff").add(slab([[-1.12, 2.16], [1.12, 2.16], [0.5, 2.8], [-0.5, 2.8]], 4.9, 0.36, 0.04, 1, (0, 0, -0.2)), "#d9583f")
    return m


def chapel():
    """The church of any town of the interior."""
    m = Model("chapel", fine=0.6)
    m.add(box(1.5, 1.3, 2.2, (0, 0.65, -0.3), r=0.03, steps=1), "#ffffff").add(slab([[-0.94, 1.25], [0.94, 1.25], [0, 1.95]], 2.36, 0, 0.03, 1, (0, 0, -0.3), (0, PI / 2, 0)), "#e8553a")
    m.add(box(0.7, 2.2, 0.6, (0, 1.1, 0.9), r=0.03, steps=1), "#fff3dc").add(box(0.32, 0.4, 0.64, (0, 1.76, 0.9), r=0.02, steps=1), "#7b8aa8").add(tube(0.02, 0.5, 0.7, (0, 2.55, 0.9), sides=4), "#2f7bff").add(box(0.05, 0.36, 0.05, (0, 3.02, 0.9), r=0), "#ffcf24").add(box(0.22, 0.05, 0.05, (0, 3.08, 0.9), r=0), "#ffcf24")
    m.add(box(0.34, 0.6, 0.06, (0, 0.3, 1.2), r=0.02, steps=1), "#7a4a25").add(ball(0.17, (0, 0.6, 1.2), (1, 1, 0.2), detail=2), "#7a4a25")
    return m


def normal():
    """The teachers' school of Santiago, with its carved front."""
    m = Model("normal", fine=0.8)
    m.add(box(4.8, 1.3, 1.6, (0, 0.65, 0), r=0.03, steps=1), "#ffe6b0").add(box(4.9, 0.12, 1.7, (0, 1.32, 0), r=0.02, steps=1), "#ffffff").add(box(1.5, 2.2, 1.8, (0, 1.1, 0.1), r=0.04, steps=1), "#f3c987").add(box(1.1, 0.3, 1.7, (0, 2.3, 0.1), r=0.04, steps=1), "#ffffff")
    m.add(box(0.5, 0.95, 0.1, (0, 0.48, 1.02), r=0.02, steps=1), DARK)
    for x in (-0.5, 0.5):
        m.add(tube(0.1, 0.12, 1.7, (x, 0.86, 1.02), sides=10), "#ffffff")
    for i in range(4):
        for s in (-1, 1):
            m.add(box(0.3, 0.56, 0.06, (s * (1.0 + i * 0.4), 0.7, 0.8), r=0.02, steps=1), GLASS, "glass")
    return m


def stones():
    """The standing stones of El Caño, and what was found under them."""
    m = Model("stones", 50, fine=0.6)
    m.add(ball(1.7, (0, -0.1, -0.2), (1, 0.32, 0.8), detail=3), "#a9c95f")
    for i, (x, z, h) in enumerate(((-1.5, 0.7, 1.2), (-0.9, 0.9, 0.9), (-0.3, 1.0, 1.4), (0.35, 1.0, 1.0), (0.95, 0.85, 1.3), (1.5, 0.6, 0.95))):
        m.add(box(0.3, h, 0.24, (x, h / 2, z), (0, i * 0.7, 0.06 * (-1) ** i), 0.08, 2), OLD if i % 2 else "#bdb09a")
    m.add(tube(0.42, 0.42, 0.08, (0, 0.72, 0.1), (PI / 2 - 0.5, 0, 0), 24, 0.03), "#ffcf24", "metal").add(tube(0.2, 0.2, 0.12, (0, 0.74, 0.12), (PI / 2 - 0.5, 0, 0), 20, 0.04), "#ffe27a", "metal")
    return m


def hat():
    """The painted hat, as big as a house, as in the entrance of its town."""
    m = Model("hat", 60, fine=0.5)
    m.add(spin([[1.7, 0.62], [1.76, 0.72], [1.5, 0.6], [0.9, 0.48], [0.78, 0.52], [0.74, 1.05], [0.56, 1.24], [0.2, 1.2], [0, 1.12]], sides=36), "#f4ead0")
    for r, y in ((0.79, 0.62), (0.77, 0.8), (0.755, 0.98)):
        m.add(ring(r, 0.035, (0, y, 0), (PI / 2, 0, 0), sides=36, round_=6), "#2b1c2e")
    for r in (1.1, 1.32, 1.54):
        m.add(ring(r, 0.03, (0, 0.55 + (r - 1.1) * 0.24, 0), (PI / 2, 0, 0), sides=36, round_=6), "#2b1c2e")
    m.add(tube(0.5, 0.8, 0.5, (0, 0.25, 0), sides=20), "#c98b52")
    return m


def mule():
    """The one that really carried the silver of Peru."""
    m = Model("mule", 60, fine=0.5)
    c, light = "#9a6b4b", "#e8d3b6"
    m.add(fuse([ball(0.5, (0, 0.95, -0.15), (0.86, 0.86, 1.3)), ball(0.26, (0, 1.25, 0.5), (0.8, 1.3, 0.8), (0.5, 0, 0)), ball(0.27, (0, 1.6, 0.72), (0.86, 0.9, 1.15))], 0.05, 5, 0.5), c)
    m.add(ball(0.19, (0, 1.5, 1.0), (1, 0.86, 0.9)), light)
    for x in (-1, 1):
        m.add(ball(0.09, (x * 0.13, 2.0, 0.58), (0.7, 2.6, 0.5), (0, 0, -x * 0.24)), c).add(ball(0.05, (x * 0.2, 1.7, 0.9), detail=2), "#2b1c2e", "gloss").add(ball(0.025, (x * 0.07, 1.54, 1.17), detail=2), "#6b4630")
        for z in (0.32, -0.62):
            m.add(tube(0.1, 0.09, 0.7, (x * 0.23, 0.4, z), sides=10), c).add(tube(0.1, 0.12, 0.14, (x * 0.23, 0.07, z), sides=10), "#3b2a24")
        m.add(box(0.34, 0.42, 0.62, (x * 0.56, 0.98, -0.15), r=0.05, steps=2), WOOD).add(box(0.36, 0.06, 0.64, (x * 0.56, 1.08, -0.15), r=0.02, steps=1), "#ffcf24", "metal")
    m.add(box(0.9, 0.08, 0.6, (0, 1.38, -0.15), r=0.03, steps=1), "#c81f45").add(path([(0, 1.1, -0.78), (0, 0.9, -1.0), (0, 0.62, -1.02)], [0.05, 0.05, 0.1], sides=6), "#4a3226")
    return m


def chest():
    m = Model("chest", fine=0.4)
    m.add(box(1.3, 0.62, 0.86, (0, 0.31, 0), r=0.05, steps=1), WOOD).add(box(1.1, 0.14, 0.68, (0, 0.62, 0), r=0.02, steps=1), "#ffcf24", "metal")
    m.add(tube(0.44, 0.44, 1.3, (0, 0.92, -0.42), (0, 0, PI / 2), 18), WOOD)
    for x in (-0.5, 0, 0.5):
        m.add(box(0.12, 0.66, 0.9, (x, 0.32, 0), r=0.02, steps=1), "#e2b13a", "metal").add(tube(0.46, 0.46, 0.12, (x, 0.92, -0.42), (0, 0, PI / 2), 18), "#e2b13a", "metal")
    for x, y, z, r in ((-0.3, 0.74, 0.1, 0.15), (0, 0.78, 0.12, 0.17), (0.32, 0.73, 0.06, 0.15), (0.16, 0.72, 0.28, 0.12), (-0.16, 0.7, 0.3, 0.12)):
        m.add(ball(r, (x, y, z), (1, 0.5, 1), detail=2), "#ffe27a", "metal")
    return m


def log():
    m = Model("log", 50, fine=0.6)
    m.add(tube(0.3, 0.36, 2.6, (0, 0.34, 0), (0, 0, PI / 2), 12, 0.04), WOOD).add(tube(0.24, 0.24, 2.64, (0, 0.34, 0), (0, 0, PI / 2), 12), "#e0b27a")
    for x, z, a in ((-0.5, 0.2, 0.5), (0.6, -0.1, -0.5)):
        m.add(path([(x, 0.5, z), (x + a * 0.5, 0.95, z + 0.1)], [0.1, 0.06], sides=6), WOOD).add(ball(0.2, (x + a * 0.55, 1.05, z + 0.1), detail=2), "#4fd06a")
    m.add(ball(0.24, (-1.0, 0.6, 0), (1.2, 0.5, 1), detail=2), "#58c84d")
    return m


def lantern():
    """The light of an inn on the road."""
    m = Model("lantern", fine=0.5)
    m.add(tube(0.07, 0.09, 2.2, (0, 1.1, 0), sides=8), DARK).add(path([(0, 2.1, 0), (0.3, 2.3, 0), (0.6, 2.15, 0)], 0.05, sides=6), DARK)
    m.add(box(0.34, 0.46, 0.34, (0.6, 1.82, 0), r=0.04, steps=1), "#ffe07a", "lamp").add(tube(0.05, 0.28, 0.2, (0.6, 2.12, 0), sides=4), "#3f4a5c", "metal").add(box(0.4, 0.06, 0.4, (0.6, 1.57, 0), r=0.02, steps=1), "#3f4a5c", "metal")
    m.add(box(0.9, 0.42, 0.08, (-0.1, 1.35, 0.1), (0, 0, 0.06), 0.03, 1), "#c98b52")
    return m


def raider():
    """The pirate of the card, on foot."""
    m = Model("raider", 60, fine=0.5)
    m.add(tube(0.3, 0.38, 0.9, (0, 0.85, 0), sides=16, r=0.06), "#c81f45").add(box(0.7, 0.14, 0.6, (0, 0.62, 0), r=0.04, steps=1), DARK).add(box(0.18, 0.18, 0.08, (0, 0.62, 0.32), r=0.02, steps=1), "#ffcf24", "metal")
    for x in (-0.16, 0.16):
        m.add(tube(0.13, 0.13, 0.5, (x, 0.25, 0), sides=10), "#2b1c2e")
    for x in (-1, 1):
        m.add(path([(x * 0.3, 1.2, 0), (x * 0.56, 0.98, 0.12), (x * 0.5, 0.8, 0.34)], 0.1, sides=8), "#fff7e0").add(ball(0.11, (x * 0.5, 0.78, 0.38), detail=2), "#e8a87c")
    m.piece("head", (0, 1.3, 0))
    m.add(ball(0.42, (0, 0.34, 0)), "#e8a87c").add(ball(0.43, (0, 0.46, -0.02), (1.02, 0.72, 1.02)), "#2b1c2e").add(box(1.2, 0.16, 0.5, (0, 0.6, 0.04), r=0.06, steps=2), "#2b1c2e").add(ball(0.09, (0, 0.72, 0.3), detail=2), "#ffffff")
    m.add(ball(0.055, (0.15, 0.32, 0.39), detail=2), "#2b1c2e", "gloss").add(tube(0.09, 0.09, 0.05, (-0.15, 0.33, 0.38), (PI / 2, 0, 0), 14), "#2b1c2e").add(ball(0.24, (0, 0.12, 0.2), (1.1, 0.8, 0.8)), "#8a4b2a").add(ball(0.06, (0, 0.26, 0.43), detail=2), "#d98f66")
    return m


def ceiba():
    """A giant of the jungle: a straight trunk and a crown over all the others."""
    m = Model("ceiba", 70, fine=1.2)
    m.add(path([(0, 0, 0), (0.03, 1.2, 0), (0, 2.6, 0)], [0.42, 0.2, 0.15], sides=8), "#b7a58e")
    for i in range(4):
        a = i * PI / 2 + 0.4
        m.add(path([(cos(a) * 0.62, 0.0, sin(a) * 0.62), (cos(a) * 0.2, 0.55, sin(a) * 0.2)], [0.1, 0.07], sides=5), "#b7a58e")
    m.add(fuse([ball(0.8, (0, 2.95, 0), (1.3, 0.55, 1.3), detail=2), ball(0.5, (0.8, 2.75, 0.2), (1.2, 0.6, 1), detail=2), ball(0.5, (-0.75, 2.8, -0.2), (1.2, 0.6, 1), detail=2), ball(0.45, (0.1, 3.3, 0.1), (1.3, 0.6, 1.2), detail=2)], 0.13, 2, 0.45), "#1f9a55")
    return m


def jungle(name, c, d):
    """Three crowns pressed together: cheap, so that there can be hundreds."""
    m = Model(name, 80, fine=3)
    m.add(ball(0.72, (0, 0.62, 0), (1, 0.95, 1), detail=2), c).add(ball(0.52, (0.62, 0.44, 0.2), (1, 0.95, 1), detail=2), d).add(ball(0.5, (-0.52, 0.42, 0.28), detail=1), d)
    return m


def banana():
    m = Model("banana", 70, fine=3)
    from models import leaf

    m.add(path([(0, 0, 0), (0.04, 0.6, 0), (0, 1.15, 0)], [0.15, 0.12, 0.08], sides=6), "#9fc25a")
    for i in range(6):
        a = i / 6 * 2 * PI + 0.3
        m.add(leaf([(0, 1.1, 0.05), (0.3, 1.5, 0.2), (0.65, 1.55, 0.22), (1.0, 1.25, 0.16), (1.2, 0.9, 0.02)], a, (0, 0, 0)), "#5bd65a" if i % 2 else "#43c05a")
    m.add(ball(0.18, (0.22, 0.92, 0.18), (0.8, 1.4, 0.8), detail=2), "#ffd23c")
    return m


def control():
    """The control house in the middle of the locks of Miraflores."""
    m = Model("control", fine=0.7)
    m.add(box(2.6, 1.0, 1.0, (0, 0.5, 0), r=0.04, steps=1), "#ffffff").add(box(1.7, 0.8, 0.86, (0, 1.36, 0), r=0.04, steps=1), "#ffffff").add(box(2.9, 0.12, 1.3, (0, 1.02, 0), r=0.03, steps=1), "#d9583f").add(box(2.1, 0.12, 1.2, (0, 1.8, 0), r=0.03, steps=1), "#d9583f").add(slab([[-0.55, 1.84], [0.55, 1.84], [0, 2.2]], 1.8, 0.2, 0.03, 1), "#d9583f")
    for x in (-0.6, 0, 0.6):
        m.add(box(0.4, 0.36, 0.9, (x, 1.42, 0), r=0.02, steps=1), GLASS, "glass")
    for x in (-0.95, -0.32, 0.32, 0.95):
        m.add(box(0.34, 0.5, 1.04, (x, 0.5, 0), r=0.02, steps=1), GLASS, "glass")
    return m


def museum():
    """Crumpled roofs of many colors at the mouth of the canal."""
    m = Model("museum", fine=0.8)
    m.add(box(3.2, 0.8, 1.6, (0, 0.4, 0), r=0.05, steps=1), "#f2f4fa")
    for i, c in enumerate(("#ff4256", "#ffcf24", "#2fb7e6", "#4fc065", "#ff7a3d", "#7a4dff")):
        x, z = (i % 3 - 1) * 1.02, (i // 3 - 0.5) * 0.9
        m.add(box(1.25, 0.1, 1.1, (x, 1.12 + (i * 5 % 4) * 0.14, z), (0.3 * (-1) ** i, 0.5 * i, 0.32 * (-1) ** (i // 2)), 0.03, 1), c, "gloss").add(tube(0.05, 0.05, 0.7, (x, 0.95, z), sides=6), "#c9d2e6")
    return m


def panga():
    """A sailing canoe of the islands."""
    m = Model("panga", 50, fine=0.6)
    m.put(canoe()).add(tube(0.035, 0.05, 2.3, (0, 1.4, 0.3), sides=8), DARK).add(slab([[0.25, 0.7], [-1.3, 0.75], [0.25, 2.5]], 0.05, 0, 0, 1), "#ffffff").add(slab([[0.22, 1.2], [-0.8, 1.22], [-0.45, 1.6], [0.22, 1.6]], 0.07, 0, 0, 1), "#ff4256")
    return m


def island():
    """Sand, two palms: one of the hundreds of the Caribbean."""
    m = Model("island", 70, fine=1)
    from models import palm

    m.add(ball(1.5, (0, -0.1, 0), (1.25, 0.2, 0.9), detail=3), "#ffeab0").add(ball(0.95, (0, 0.02, 0), (1.2, 0.24, 0.85), detail=3), "#8ddb62")
    m.put(palm(), (-0.5, 0.15, 0), size=0.42).put(palm(), (0.25, 0.15, 0.2), (0, 2.2, 0), 0.34)
    return m


PLACES = [old_tower, cathedral, flag, volcano, hut, lambda: hut("stilts", 0.9), canoe, galleon, lambda: galleon("corsair", True), cannon, fort, customs, chapel, normal, stones, hat, mule, chest, log, lantern, raider, ceiba, lambda: jungle("jungle0", "#2fae58", "#45c463"), lambda: jungle("jungle1", "#1f9450", "#37b45f"), lambda: jungle("jungle2", "#7fc94e", "#9ad95e"), banana, control, museum, panga, island]


# ---- Only for the pictures of the postcards. ----------------------------------------------------------------------------
def train():
    """The engine that joined two oceans in 1855."""
    m = Model("train", fine=0.5)
    m.add(tube(0.46, 0.46, 1.9, (0, 1.12, 0.4), (PI / 2, 0, 0), 24, 0.05), "#2f7d5b", "gloss").add(box(1.1, 1.3, 1.0, (0, 1.36, -0.95), r=0.05, steps=1), "#c81f45", "gloss").add(box(1.4, 0.14, 1.3, (0, 2.08, -0.95), r=0.05, steps=1), "#2b1c2e").add(box(1.0, 0.22, 3.3, (0, 0.6, 0), r=0.04, steps=1), "#2b1c2e")
    m.add(spin([[0.14, 1.5], [0.14, 2.05], [0.34, 2.45], [0.36, 2.56], [0.2, 2.56]], (0, 0, 1.0)), "#2b1c2e").add(tube(0.17, 0.17, 0.16, (0, 1.12, 1.4), (PI / 2, 0, 0), 20), "#ffcf24", "metal").add(ball(0.17, (0, 1.62, 0.25), (1, 0.9, 1)), "#ffcf24", "metal").add(tube(0.15, 0.17, 0.2, (0, 1.72, 1.36), (PI / 2, 0, 0), 16), "#fff3c0", "lamp")
    for z in (0.95, 0.1, -0.4):
        m.add(tube(0.47, 0.47, 0.04, (0, 1.12, z), (PI / 2, 0, 0), 24), "#ffcf24", "metal")
    for x in (-0.56, 0.56):
        for z, r in ((1.0, 0.26), (0.4, 0.38), (-0.5, 0.42), (-1.2, 0.3)):
            m.add(tube(r, r, 0.12, (x, r, z), (0, 0, PI / 2), 20, 0.02), "#c81f45").add(tube(r * 0.3, r * 0.3, 0.16, (x, r, z), (0, 0, PI / 2), 12), "#ffcf24", "metal")
        m.add(box(0.5, 0.5, 0.06, (x * 0.5, 1.6, -0.42), r=0.02, steps=1), GLASS, "glass")
    m.add(slab([[1.6, 0.52], [2.15, 0.08], [1.6, 0.08]], 1.1, 0.1, 0.02, 1), "#c81f45")
    for i, (x, y, z, r) in enumerate(((0, 2.95, 0.8, 0.26), (0.1, 3.3, 0.35, 0.36), (-0.05, 3.62, -0.3, 0.46))):
        m.add(ball(r, (x, y, z)), "#ffffff")
    return m


def span():
    """The bridge of the Americas, small enough for a postcard."""
    m, c = Model("span", fine=0.6), "#8fa3c7"
    m.add(box(8.6, 0.16, 0.9, (0, 1.3, 0), r=0.03, steps=1), "#5b5876").add(box(8.6, 0.05, 0.08, (0, 1.4, 0), r=0), "#ffcf24")
    for z in (-0.46, 0.46):
        m.add(path([(-2.9, 0.4, z), (-2.0, 1.9, z), (-1.0, 2.75, z), (0, 3.0, z), (1.0, 2.75, z), (2.0, 1.9, z), (2.9, 0.4, z)], 0.09, sides=8), c)
        for i in range(-4, 5):
            x = i * 0.46
            m.add(tube(0.03, 0.03, 1.7 - 0.44 * abs(x) ** 1.32, (x, 1.3 + (1.7 - 0.44 * abs(x) ** 1.32) / 2, z), sides=6), "#c9d6ee")
    for x in (-2.95, 2.95, -4.0, 4.0):
        m.add(box(0.3, 1.5, 1.0, (x, 0.55, 0), r=0.04, steps=1), "#e9e2d2")
    return m.add(box(9.4, 0.12, 3.4, (0, -0.1, 0), r=0.05, steps=1), "#35c8f0", "gloss")


def mask():
    """A devil of the Corpus Christi dances: horns, teeth and many colors."""
    m = Model("mask", 60, fine=0.4)
    m.add(ball(1.0, (0, 1.6, 0), (1, 1.12, 0.62)), "#d8202f", "gloss").add(ball(0.5, (0, 0.95, 0.42), (1.35, 0.6, 0.8)), "#d8202f", "gloss").add(ball(0.44, (0, 0.93, 0.62), (1.2, 0.42, 0.7)), "#2b1c2e")
    for i in range(7):
        x = -0.42 + i * 0.14
        for s in (1, -1):
            m.add(tube(0.005 if s < 0 else 0.055, 0.055 if s < 0 else 0.005, 0.17, (x, 0.93 + s * 0.11, 0.94 - abs(x) * 0.3), sides=6), "#ffffff")
    for x in (-1, 1):
        m.add(path([(x * 0.55, 2.4, 0), (x * 1.0, 2.9, 0.05), (x * 1.05, 3.4, 0.2), (x * 0.7, 3.8, 0.35)], [0.26, 0.2, 0.13, 0.02], sides=10), "#ffcf24", "gloss")
        m.add(ball(0.3, (x * 0.42, 1.82, 0.5), (1, 1, 0.6)), "#ffffff", "gloss").add(ball(0.15, (x * 0.4, 1.8, 0.67), (1, 1, 0.5)), "#2b1c2e", "gloss").add(path([(x * 0.14, 2.12, 0.62), (x * 0.45, 2.32, 0.58), (x * 0.8, 2.2, 0.36)], 0.075, sides=8), "#19b39c")
        m.add(ball(0.24, (x * 0.98, 1.5, 0), (0.5, 1.2, 0.8)), "#19b39c", "gloss").add(ring(0.17, 0.05, (x * 0.62, 1.3, 0.5), (0, x * 0.5, 0), sides=20, round_=6), "#36c5f0")
    m.add(ball(0.22, (0, 1.45, 0.66), (1, 0.9, 1)), "#ff7a3d", "gloss")
    for i in range(9):
        a = PI * (i / 8)
        m.add(path([(cos(a) * 0.92, 1.9 + sin(a) * 0.72, -0.12), (cos(a) * 1.5, 1.9 + sin(a) * 1.5, -0.3)], [0.12, 0.05], sides=6), ["#36c5f0", "#ffcf24", "#4fc065", "#ff6fa3"][i % 4])
    return m


PICTURES = [train, span, mask]
