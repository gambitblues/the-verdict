"""Courtroom overview: empty room (the game overlays its own avatars). Stylized, low saturation."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *

a = argv()
out = a[0] if a else '/tmp/courtroom.png'
preview = 'preview' in a
sc = reset()
world('#141c26', 0.15)

# ---- materials (low saturation, matches game palette)
wall = mat('wall', '#33494d', 0.85)
wall_dk = mat('wall_dk', '#273b40', 0.85)
ceil = mat('ceil', '#1d282e', 0.9)
wood_dk = wood('wood_dk', '#4a3426', '#5e4531', rough=0.42)
wood_md = wood('wood_md', '#5d4a3c', '#725b4a', rough=0.45)
wood_lt = wood('wood_lt', '#85705a', '#9a826a', rough=0.5)
floor = planks('floor', '#5e4634', '#6f523e', scale=(0.55, 0.55, 0.55), rough=0.2)
carpet = mat('carpet', '#2f4a4d', 0.95)
gold = mat('gold', '#c9a468', 0.28, 1.0)
leather = mat('leather', '#2b3a45', 0.55)
cream = mat('cream', '#e9e3d4', 0.7)
lamp_glow = mat('lamp', '#fff1d0', 0.5, emit='#ffd9a0', emit_strength=14)
win_glow = mat('window', '#cfe0ea', 0.5, emit='#cfe3f0', emit_strength=6)

W = 7.0        # half width
D = 9.0        # back wall y
H = 6.4        # ceiling

# ---- shell
plane('floor', 0, 0, 0, 2 * W + 4, 30, floor)
plane('ceiling', 0, 0, H, 2 * W + 4, 30, ceil, rot=(math.pi, 0, 0))
box('back', -W, W, D, D + 0.3, 0, H, wall, bev=0)
box('left', -W - 0.3, -W, -14, D, 0, H, wall, bev=0)
box('right', W, W + 0.3, -14, D, 0, H, wall, bev=0)
# wainscot
for sx in (-1, 1):
    box('wain_s', sx * W - (0.0 if sx < 0 else 0.12), sx * W + (0.12 if sx < 0 else 0), -14, D, 0, 1.7, wood_md, bev=0.01)
box('wain_b', -W, W, D - 0.12, D, 0, 2.1, wood_md, bev=0.01)
# back-wall fluting (vertical slats)
for i in range(-6, 7):
    if abs(i * 1.0) < 0.1:
        continue
    box('slat', i * 1.0 - 0.07, i * 1.0 + 0.07, D - 0.08, D, 2.1, H - 0.6, wall_dk, bev=0.01)
# crown + baseboard
box('crown', -W, W, D - 0.25, D, H - 0.6, H - 0.3, wood_dk, bev=0.02)
box('crown_l', -W, -W + 0.25, -14, D, H - 0.6, H - 0.3, wood_dk, bev=0.02)
box('crown_r', W - 0.25, W, -14, D, H - 0.6, H - 0.3, wood_dk, bev=0.02)

# ---- tall windows on both side walls (light comes in)
for sx in (-1, 1):
    for yy in (-2.0, 2.2, 6.4):
        xa, xb = sorted((sx * (W - 0.02), sx * (W - 0.14)))
        # glass first, then a frame made of thin bars so the light shows through
        box('glass', *sorted((sx * (W - 0.02), sx * (W - 0.05))), yy - 0.9, yy + 0.9, 1.9, 5.5, win_glow, bev=0)
        box('fr_l', xa, xb, yy - 1.0, yy - 0.88, 1.8, 5.6, wood_dk, bev=0.01)
        box('fr_r', xa, xb, yy + 0.88, yy + 1.0, 1.8, 5.6, wood_dk, bev=0.01)
        box('fr_b', xa, xb, yy - 1.0, yy + 1.0, 1.8, 1.95, wood_dk, bev=0.01)
        box('fr_t', xa, xb, yy - 1.0, yy + 1.0, 5.45, 5.6, wood_dk, bev=0.01)
        box('fr_m', xa, xb, yy - 0.9, yy + 0.9, 3.65, 3.72, wood_dk, bev=0.01)
        box('fr_v', xa, xb, yy - 0.03, yy + 0.03, 1.9, 5.5, wood_dk, bev=0.01)
    area('winlight', sx * (W - 0.6), 2.2, 3.7, 2.4, 4.2, 1400, '#c9dcec', look_at=(0, 2.2, 1.0))

# ---- judge's bench (raised, centre)
box('plat', -3.6, 3.6, 5.6, 8.6, 0, 0.55, wood_md, bev=0.03)
box('bench_front', -3.2, 3.2, 6.1, 6.55, 0.55, 1.95, wood_dk, bev=0.03)
for i in range(-5, 6):
    box('bench_panel', i * 0.58 - 0.24, i * 0.58 + 0.24, 6.06, 6.1, 0.75, 1.75, wood_md, bev=0.01)
box('bench_top', -3.35, 3.35, 5.95, 7.0, 1.95, 2.05, wood_lt, bev=0.02)
box('bench_back', -3.2, 3.2, 7.0, 7.1, 0.55, 1.95, wood_dk, bev=0.02)
# three chairs
for i, cx in enumerate((-1.9, 0.0, 1.9)):
    hh = 1.65 if i == 1 else 1.45
    box('seat', cx - 0.5, cx + 0.5, 7.25, 8.0, 0.55, 0.95, leather, bev=0.05)
    box('chairback', cx - 0.5, cx + 0.5, 7.9, 8.1, 0.95, 0.95 + hh, leather, bev=0.08)
    box('chairtrim', cx - 0.55, cx + 0.55, 7.85, 8.15, 0.95 + hh - 0.05, 0.95 + hh + 0.04, wood_dk, bev=0.02)
# nameplates
for cx in (-1.9, 0.0, 1.9):
    box('plate', cx - 0.4, cx + 0.4, 6.0, 6.08, 2.05, 2.2, gold, bev=0.01)

# ---- scales-of-justice emblem on the back wall
cx, cz = 0.0, 4.35
cyl('emb_disc', cx, D - 0.1, cz, 1.35, 0.06, wood_dk, rot=(math.pi / 2, 0, 0), verts=64)
torus('emb_ring', cx, D - 0.14, cz, 1.3, 0.04, gold, rot=(math.pi / 2, 0, 0))
cyl('emb_pole', cx, D - 0.18, cz - 0.1, 0.035, 1.9, gold, verts=16)
box('emb_beam', cx - 0.8, cx + 0.8, D - 0.2, D - 0.16, cz + 0.72, cz + 0.78, gold, bev=0.01)
sphere('emb_top', cx, D - 0.18, cz + 0.95, 0.07, gold)
for sx in (-1, 1):
    px = cx + sx * 0.78
    for k in (-1, 1):
        # strings
        cyl('str', px + k * 0.2, D - 0.18, cz + 0.45, 0.008, 0.62, gold, rot=(0, k * -0.31, 0), verts=8)
    cyl('pan', px, D - 0.18, cz + 0.12, 0.3, 0.035, gold, verts=48)
cyl('emb_base', cx, D - 0.18, cz - 1.0, 0.28, 0.07, gold, verts=32)

# ---- witness stand (left of bench)
wx, wy = -4.6, 4.4
box('ws_floor', wx - 0.9, wx + 0.9, wy - 0.8, wy + 0.8, 0, 0.3, wood_md, bev=0.03)
box('ws_front', wx - 0.9, wx + 0.9, wy - 0.8, wy - 0.7, 0.3, 1.3, wood_dk, bev=0.03)
box('ws_side_l', wx - 0.9, wx - 0.8, wy - 0.8, wy + 0.8, 0.3, 1.3, wood_dk, bev=0.03)
box('ws_side_r', wx + 0.8, wx + 0.9, wy - 0.8, wy + 0.8, 0.3, 1.3, wood_dk, bev=0.03)
box('ws_rail', wx - 0.95, wx + 0.95, wy - 0.85, wy - 0.65, 1.3, 1.36, wood_lt, bev=0.02)
box('ws_chair', wx - 0.3, wx + 0.3, wy + 0.1, wy + 0.6, 0.3, 0.75, leather, bev=0.04)
box('ws_back', wx - 0.3, wx + 0.3, wy + 0.55, wy + 0.65, 0.75, 1.3, leather, bev=0.04)

# ---- counsel tables (prosecution left, defence right)
for sx in (-1, 1):
    tx, ty = sx * 2.8, 2.0
    box('table_top', tx - 1.5, tx + 1.5, ty - 0.55, ty + 0.55, 0.74, 0.8, wood_lt, bev=0.02)
    box('table_front', tx - 1.45, tx + 1.45, ty - 0.52, ty - 0.46, 0.2, 0.74, wood_dk, bev=0.02)
    for lx in (-1.4, 1.4):
        box('leg', tx + lx - 0.05, tx + lx + 0.05, ty - 0.5, ty + 0.5, 0, 0.74, wood_dk, bev=0.01)
    for k in (-0.8, 0.8):   # chairs behind table (toward the bench)
        box('c_seat', tx + k - 0.3, tx + k + 0.3, ty + 0.85, ty + 1.35, 0.42, 0.5, leather, bev=0.03)
        box('c_back', tx + k - 0.3, tx + k + 0.3, ty + 1.3, ty + 1.38, 0.5, 1.15, leather, bev=0.03)
        for lx, ly in ((-0.25, 0.9), (0.25, 0.9), (-0.25, 1.3), (0.25, 1.3)):
            box('c_leg', tx + k + lx - 0.02, tx + k + lx + 0.02, ty + ly - 0.02, ty + ly + 0.02, 0, 0.42, wood_dk, bev=0)
    # a couple of case files and a lamp on each table
    box('file', tx - 0.5, tx - 0.05, ty - 0.2, ty + 0.2, 0.8, 0.85, cream, bev=0.01)
    box('file2', tx - 0.45, tx, ty - 0.18, ty + 0.22, 0.85, 0.9, mat('folder%d' % sx, '#8a7a5c', 0.8), bev=0.01)
    cyl('lamp_base', tx + 0.9, ty, 0.82, 0.12, 0.04, gold, verts=32)
    cyl('lamp_stem', tx + 0.9, ty, 1.0, 0.014, 0.35, gold, verts=12)
    cyl('lamp_shade', tx + 0.9, ty, 1.22, 0.17, 0.14, mat('shade', '#2f6b55', 0.5, emit='#7fffd0', emit_strength=0.6), verts=40)
    point('desklamp', tx + 0.9, ty, 1.15, 120, '#ffd7a0', 0.08)

# ---- bar rail between gallery and well
for sx in (-1, 1):
    x0, x1 = (-W, -1.0) if sx < 0 else (1.0, W)
    box('bar_rail', x0, x1, -0.55, -0.35, 1.0, 1.08, wood_lt, bev=0.02)
    box('bar_pan', x0, x1, -0.5, -0.4, 0.15, 1.0, wood_dk, bev=0.01)
    for i in range(int((x1 - x0) / 0.35) + 1):
        xx = x0 + i * 0.35
        box('bal', xx - 0.025, xx + 0.025, -0.5, -0.4, 1.0, 1.1, wood_dk, bev=0)
for sx in (-1, 1):
    box('bar_post', sx * 1.0 - 0.06, sx * 1.0 + 0.06, -0.58, -0.32, 0, 1.15, wood_dk, bev=0.01)

# ---- gallery benches
for r in range(3):
    yy = -3.2 - r * 1.35
    for sx in (-1, 1):
        for seg in range(2):
            x0 = 1.0 + seg * 2.9 if sx > 0 else -(1.0 + seg * 2.9) - 2.7
            box('bench_seat', x0, x0 + 2.7, yy - 0.28, yy + 0.28, 0.42, 0.5, wood_lt, bev=0.03)
            box('bench_back', x0, x0 + 2.7, yy + 0.24, yy + 0.32, 0.5, 1.15, wood_md, bev=0.03)
            box('bench_end', x0, x0 + 0.08, yy - 0.3, yy + 0.34, 0, 1.15, wood_dk, bev=0.02)
            box('bench_end2', x0 + 2.62, x0 + 2.7, yy - 0.3, yy + 0.34, 0, 1.15, wood_dk, bev=0.02)
# aisle carpet
plane('aisle', 0, -3, 0.012, 1.7, 20, carpet)

# ---- pendant lamps
for lx in (-3.4, 0.0, 3.4):
    for ly in (-3.0, 3.0):
        cyl('rod', lx, ly, H - 0.6, 0.012, 1.2, gold, verts=8)
        cyl('pend', lx, ly, H - 1.35, 0.32, 0.22, mat('pendshade', '#d9d2c0', 0.5), verts=48)
        cyl('bulb', lx, ly, H - 1.47, 0.24, 0.04, lamp_glow, verts=32)
        point('pend_l', lx, ly, H - 1.6, 260, '#ffd9a8', 0.18)

# fill from camera side so the dark gallery reads softly
area('fill', 0, -9, 4.8, 8, 3, 150, '#9fb4c4', look_at=(0, 4, 1.2))
area('bench_key', 0, 3.0, 5.6, 5, 2, 500, '#ffe3b8', look_at=(0, 7.0, 2.2))

camera((0.0, -9.0, 3.4), (0.0, 5.0, 1.9), lens=28)
if preview:
    render(out, 800, 450, 40)
else:
    render(out, 1600, 900, 160)
    post(out, out.rsplit('.', 1)[0] + '.jpg')
