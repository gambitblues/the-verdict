"""Evidence close-up: case file, numbered marker, phone in an evidence bag, checklist sheet. Shallow depth of field."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *
import bmesh

a = argv()
out = a[0] if a else '/tmp/evidence.png'
preview = 'preview' in a
sc = reset()
world('#10161d', 0.12)

desk = wood('desk', '#3b2c22', '#52402f', grain=(0.6, 26, 26), rough=0.32, bump=0.1)
manila = mat('manila', '#a99a78', 0.85)
manila_dk = mat('manila_dk', '#8e8062', 0.85)
paper_m = paper('paper', base='#d6d0c0', lines=44)
paper2 = paper('paper2', base='#d3ccba', lines=30)
brass = mat('brass', '#b8975e', 0.3, 1.0)
yellow = mat('marker', '#c3a047', 0.5)
black = mat('black', '#14171a', 0.4)
screen = mat('screen', '#0b0e12', 0.06)
phone_body = mat('phone', '#2b3036', 0.28, 0.6)
tape = mat('tape', '#9c4c45', 0.5)
label = mat('label', '#e8e4d8', 0.8)
redink = mat('redink', '#a2433d', 0.7)
bagglass = glass('bag', '#eef3f2', 0.12, 1.02)
metal = mat('metal', '#8a9096', 0.3, 1.0)
wood_dk = wood('wood_dk', '#3e2e22', '#55402f', rough=0.4)
bg = mat('bgwall', '#1d2a30', 0.9)

# ---- desk and far wall
plane('desk', 0, 0, 0, 3, 2, desk)
plane('wall', 0, 1.4, 0.6, 3, 1.4, bg, rot=(math.pi / 2, 0, 0))


def sheet(name, cx, cy, w, h, ang, z, m):
    o = plane(name, cx, cy, z, w, h, m, rot=(0, 0, ang))
    return o


# ---- case folder (open): two covers + inner shadow
box('cover_l', -0.265, -0.005, -0.15, 0.15, 0.001, 0.004, manila, bev=0.001)
box('cover_r', 0.005, 0.265, -0.15, 0.15, 0.001, 0.004, manila, bev=0.001)
box('tab', -0.265, -0.18, 0.15, 0.172, 0.001, 0.004, manila_dk, bev=0.001)
# ---- papers: a checklist sheet (right), a report (left), loose page on top
sheet('report', -0.13, 0.0, 0.2, 0.27, 0.03, 0.006, paper_m)
sheet('check', 0.14, -0.01, 0.2, 0.27, -0.045, 0.006, paper2)
sheet('loose', 0.07, 0.02, 0.19, 0.26, 0.11, 0.009, paper_m)
# checklist boxes + a highlighted row on the right sheet (rows from top to bottom)
import math as _m
ca, sa = _m.cos(-0.045), _m.sin(-0.045)


def on_check(lx, ly):
    return (0.14 + lx * ca - ly * sa, -0.01 + lx * sa + ly * ca)


for r in range(9):
    ly = 0.105 - r * 0.0225
    px, py = on_check(-0.075, ly)
    box('chk%d' % r, px - 0.005, px + 0.005, py - 0.005, py + 0.005, 0.0068, 0.0072, black, bev=0)
# red highlight rectangle on row 6 (the problem item)
hx, hy = on_check(0.0, 0.105 - 5 * 0.0225)
ob = box('hl', hx - 0.085, hx + 0.085, hy - 0.009, hy + 0.009, 0.0072, 0.0076, redink, bev=0)
ob.rotation_euler = (0, 0, -0.045)
# round red stamp on the loose page
torus('stamp', 0.115, 0.075, 0.0125, 0.026, 0.0016, redink, rot=(0, 0, 0))
torus('stamp2', 0.115, 0.075, 0.0125, 0.017, 0.0010, redink, rot=(0, 0, 0))

# ---- numbered evidence marker (triangular prism, number "3" on the front slope)
L, Wm, Hm = 0.095, 0.021, 0.036
me = bpy.data.meshes.new('marker')
verts = [(-L / 2, -Wm, 0), (-L / 2, Wm, 0), (-L / 2, 0, Hm), (L / 2, -Wm, 0), (L / 2, Wm, 0), (L / 2, 0, Hm)]
faces = [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (0, 3, 5, 2), (1, 2, 5, 4)]
me.from_pydata(verts, [], faces)
me.update()
mk = bpy.data.objects.new('marker', me)
bpy.context.collection.objects.link(mk)
mk.location = (-0.02, -0.14, 0.0)
mk.rotation_euler = (0, 0, 0.12)
mk.data.materials.append(yellow)
bevel(mk, 0.001, 2)
th = math.atan2(Hm, Wm)
for k, num in enumerate(('3',)):
    cd = bpy.data.curves.new('num', 'FONT')
    cd.body = num
    cd.size = 0.026
    cd.extrude = 0.0006
    cd.align_x = 'CENTER'
    cd.align_y = 'CENTER'
    t = bpy.data.objects.new('num', cd)
    bpy.context.collection.objects.link(t)
    t.data.materials.append(black)
    t.parent = mk
    t.location = (0, -Wm * 0.5 - 0.0007, Hm * 0.5)
    t.rotation_euler = (th, 0, 0)

# ---- evidence bag with a phone
bag = box('bag', 0.18, 0.34, -0.2, -0.015, 0.0015, 0.0045, bagglass, bev=0.0008)
bag.rotation_euler = (0, 0, -0.18)
bag.location = (0.0, 0.0, 0.0)
ph = box('phone', 0.215, 0.29, -0.175, -0.04, 0.003, 0.011, phone_body, bev=0.004)
ph.rotation_euler = (0, 0, -0.18)
scr = box('scr', 0.219, 0.286, -0.171, -0.044, 0.0112, 0.0116, screen, bev=0.001)
scr.rotation_euler = (0, 0, -0.18)
# red seal tape across the top of the bag and a white label
tp = box('seal', 0.18, 0.34, -0.035, -0.02, 0.0046, 0.0052, tape, bev=0)
tp.rotation_euler = (0, 0, -0.18)
lb = box('lab', 0.2, 0.26, -0.026, -0.018, 0.0053, 0.0057, label, bev=0)
lb.rotation_euler = (0, 0, -0.18)

# ---- pen
cyl('pen', -0.29, -0.06, 0.007, 0.005, 0.15, black, rot=(0, math.pi / 2, 0.4), verts=24)
cyl('pen_clip', -0.255, -0.045, 0.0125, 0.0014, 0.04, brass, rot=(0, math.pi / 2, 0.4), verts=10)

# ---- gavel + block (far right, out of focus)
cyl('block', 0.55, 0.38, 0.015, 0.075, 0.03, wood_dk, verts=40)
cyl('gh', 0.55, 0.38, 0.065, 0.032, 0.14, wood_dk, rot=(0, math.pi / 2, 0.5), verts=32)
cyl('gstem', 0.55 - 0.1, 0.38 - 0.05, 0.065, 0.012, 0.22, wood_dk, rot=(0, math.pi / 2, 0.5), verts=20)

# ---- brass desk lamp (back left): warm pool of light on the file
lx, ly = -0.42, 0.30
cyl('lbase', lx, ly, 0.01, 0.07, 0.02, brass, verts=40)
cyl('larm1', lx, ly, 0.17, 0.008, 0.32, brass, verts=16)
cyl('larm2', lx + 0.08, ly - 0.02, 0.33, 0.008, 0.2, brass, rot=(0, 1.15, 0), verts=16)
cone_h = 0.11
bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.075, radius2=0.025, depth=cone_h, location=(lx + 0.17, ly - 0.04, 0.34),
                                rotation=(0, math.radians(35), 0))
sh = bpy.context.active_object
assign(sh, mat('shade', '#2c5a4a', 0.4, 0.3))
bpy.ops.object.shade_smooth()
bulb = sphere('bulb', lx + 0.2, ly - 0.045, 0.31, 0.022, mat('bulbm', '#fff0cc', 0.5, emit='#ffd9a0', emit_strength=40))
sp = bpy.data.lights.new('spot', 'SPOT')
sp.energy = 38
sp.color = srgb('#ffd9a0')[:3]
sp.spot_size = math.radians(70)
sp.spot_blend = 0.7
sp.shadow_soft_size = 0.03
so = bpy.data.objects.new('spot', sp)
bpy.context.collection.objects.link(so)
so.location = (lx + 0.2, ly - 0.045, 0.30)
aim(so, (0.02, 0.0, 0.0))

# cool fill + rim so the shadows stay readable
area('fill', 0.5, -0.6, 0.5, 0.8, 0.5, 14, '#9db6c8', look_at=(0, 0, 0))
area('rim', -0.1, 0.5, 0.7, 0.5, 0.3, 6, '#d8e2ea', look_at=(0, 0, 0))

# bokeh lights far behind
for i, (x, z) in enumerate(((-0.9, 0.45), (-0.55, 0.62), (0.25, 0.55), (0.75, 0.7), (1.05, 0.4))):
    sphere('bk%d' % i, x, 1.3, z, 0.03, mat('bk%d' % i, '#ffe1b0', 0.5, emit='#ffd39a', emit_strength=60))

camera((0.03, -0.5, 0.66), (0.04, -0.02, 0.0), lens=46, dof_focus=(-0.02, -0.14, 0.018), fstop=3.2)
if preview:
    render(out, 600, 450, 48)
else:
    render(out, 1200, 900, 128)
