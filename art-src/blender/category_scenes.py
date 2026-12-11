"""Case-category scenes + home hero + verdict banner (v11.3). One scene per run:
   Blender --background --python category_scenes.py -- <scene> <out.png> [preview]
   scenes: homicide sexual violence financial property reputation civil family professional public home gavel
Stylized, low saturation, shallow depth of field, tabletop still lifes (no people, nothing graphic).
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from common import _principled

args = argv()
SCENE, OUT = args[0], args[1]
PREVIEW = 'preview' in args
sc = reset()
world('#0f151c', 0.10)

desk = wood('desk', '#34281f', '#4b3b2d', grain=(0.6, 26, 26), rough=0.3, bump=0.1)
concrete = mat('concrete', '#3a3f44', 0.85)
rubber = mat('rubber', '#24282b', 0.9)
brass = mat('brass', '#b8975e', 0.3, 1.0)
yellow = mat('yellow', '#c3a047', 0.5)
ink = mat('ink', '#1d2227', 0.6)
black = mat('black', '#14171a', 0.4)
redm = mat('redm', '#a2433d', 0.65)
paperm = mat('paper', '#d8d2c2', 0.9)
cream = mat('cream', '#e4e0d2', 0.8)
steel = mat('steel', '#9aa1a8', 0.28, 1.0)
wood_dk = wood('wood_dk', '#3e2e22', '#55402f', rough=0.4)
green = mat('green', '#6f8a78', 0.7)
teal = mat('teal', '#3f6d6a', 0.5)
blue = mat('blue', '#436d97', 0.55)
bgm = mat('bgwall', '#18242b', 0.9)


def stage(floor=None, lamp=(-0.42, 0.30), power=34, wall=None):
    plane('desk', 0, 0, 0, 3, 2, floor or desk)
    plane('wall', 0, 1.4, 0.6, 3, 1.4, wall or bgm, rot=(math.pi / 2, 0, 0))
    lx, ly = lamp
    cyl('lbase', lx, ly, 0.01, 0.07, 0.02, brass, verts=40)
    cyl('larm1', lx, ly, 0.17, 0.008, 0.32, brass, verts=16)
    cyl('larm2', lx + 0.08, ly - 0.02, 0.33, 0.008, 0.2, brass, rot=(0, 1.15, 0), verts=16)
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.075, radius2=0.025, depth=0.11, location=(lx + 0.17, ly - 0.04, 0.34), rotation=(0, math.radians(35), 0))
    assign(bpy.context.active_object, mat('shade', '#2c5a4a', 0.4, 0.3))
    bpy.ops.object.shade_smooth()
    sphere('bulb', lx + 0.2, ly - 0.045, 0.31, 0.022, mat('bulbm', '#fff0cc', 0.5, emit='#ffd9a0', emit_strength=40))
    sp = bpy.data.lights.new('spot', 'SPOT')
    sp.energy = power
    sp.color = srgb('#ffd9a0')[:3]
    sp.spot_size = math.radians(80)
    sp.spot_blend = 0.75
    sp.shadow_soft_size = 0.03
    so = bpy.data.objects.new('spot', sp)
    bpy.context.collection.objects.link(so)
    so.location = (lx + 0.2, ly - 0.045, 0.30)
    aim(so, (0.02, 0.0, 0.0))
    area('fill', 0.5, -0.6, 0.5, 0.8, 0.5, 14, '#9db6c8', look_at=(0, 0, 0))
    for i, (x, z) in enumerate(((-0.9, 0.45), (-0.55, 0.62), (0.25, 0.55), (0.75, 0.7), (1.05, 0.4))):
        sphere('bk%d' % i, x, 1.3, z, 0.03, mat('bk%d' % i, '#ffe1b0', 0.5, emit='#ffd39a', emit_strength=60))


def marker(x, y, ang, number):
    L, W, H = 0.095, 0.021, 0.036
    me = bpy.data.meshes.new('marker')
    me.from_pydata([(-L / 2, -W, 0), (-L / 2, W, 0), (-L / 2, 0, H), (L / 2, -W, 0), (L / 2, W, 0), (L / 2, 0, H)], [],
                   [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (0, 3, 5, 2), (1, 2, 5, 4)])
    me.update()
    mk = bpy.data.objects.new('marker', me)
    bpy.context.collection.objects.link(mk)
    mk.location = (x, y, 0)
    mk.rotation_euler = (0, 0, ang)
    me.materials.append(yellow)
    bevel(mk, 0.001, 2)
    t = txt('n', str(number), 0, -W * 0.5 - 0.0007, H * 0.5, 0.026, black, rot=(math.atan2(H, W), 0, 0), align='CENTER', extrude=0.0006)
    t.parent = mk


def bottle(x, y, col='#5b7f8a', h=0.18):
    cyl('b', x, y, h / 2, 0.03, h, glass('bt', col, 0.1, 1.2), verts=32)
    cyl('bc', x, y, h + 0.012, 0.014, 0.024, steel, verts=24)


def stack_bills(x, y, ang, n=3):
    for i in range(n):
        o = box('bill', x - 0.09, x + 0.09, y - 0.045, y + 0.045, 0.0 + i * 0.012, 0.012 + i * 0.012, green, bev=0.002)
        o.rotation_euler = (0, 0, ang + i * 0.03)
    o = box('band', x - 0.02, x + 0.02, y - 0.047, y + 0.047, 0.0, 0.012 + n * 0.012, paperm, bev=0.001)
    o.rotation_euler = (0, 0, ang)


def calculator(x, y, ang):
    r = root = bpy.data.objects.new('calc', None)
    bpy.context.collection.objects.link(r)
    r.location = (x, y, 0)
    r.rotation_euler = (0, 0, ang)
    b = box('cb', -0.05, 0.05, -0.08, 0.08, 0, 0.016, mat('calc', '#2d3238', 0.4), bev=0.004)
    b.parent = r
    s = box('cs', -0.04, 0.04, 0.04, 0.07, 0.016, 0.0175, mat('lcd', '#9bb59b', 0.2, emit='#9bb59b', emit_strength=0.5), bev=0)
    s.parent = r
    for i in range(3):
        for j in range(4):
            k = box('k', -0.038 + i * 0.03, -0.014 + i * 0.03, -0.07 + j * 0.026, -0.05 + j * 0.026, 0.016, 0.019, mat('kk', '#c9c4b5', 0.5), bev=0.002)
            k.parent = r


def book(x, y, ang, col, w=0.14, h=0.2, t=0.025):
    o = box('book', x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0, t, mat('bk', col, 0.7), bev=0.003)
    o.rotation_euler = (0, 0, ang)
    return o


def doc(x, y, ang, w=0.15, h=0.2, z=0.002):
    o = plane('doc', x, y, z, w, h, paperm, rot=(0, 0, ang))
    return o


def cam(loc=(0.02, -0.48, 0.5), target=(0.0, 0.0, 0.02), lens=40, focus=None, f=3.4):
    camera(loc, target, lens=lens, dof_focus=focus or target, fstop=f)


# ------------------------------------------------------------------ scenes
def s_homicide():
    stage(concrete, power=26)
    for i, (x, y, a) in enumerate(((-0.17, -0.05, 0.2), (0.02, 0.07, -0.3), (0.2, -0.04, 0.5))):
        marker(x, y, a, i + 1)
    # flashlight
    cyl('fl', 0.3, -0.12, 0.022, 0.016, 0.16, mat('fl', '#2b3036', 0.35, 0.8), rot=(0, math.pi / 2, 0.5), verts=24)
    cyl('flh', 0.36, -0.14, 0.022, 0.024, 0.04, steel, rot=(0, math.pi / 2, 0.5), verts=24)
    # tape ribbon
    for k in range(7):
        o = box('tape', -0.35 + k * 0.1, -0.31 + k * 0.1, 0.12, 0.134, 0.001, 0.0025, yellow, bev=0)
        o.rotation_euler = (0, 0, 0.15)
        o2 = box('tapeb', -0.325 + k * 0.1, -0.31 + k * 0.1, 0.12, 0.134, 0.0026, 0.0028, black, bev=0)
        o2.rotation_euler = (0, 0, 0.15)
    box('evbag', -0.05, 0.1, -0.2, -0.1, 0.0015, 0.004, glass('bg', '#eef3f2', 0.12, 1.02), bev=0.0008)
    cyl('key', -0.0, -0.15, 0.007, 0.008, 0.002, brass, rot=(0, 0, 0), verts=24)
    cam(focus=(0.02, 0.07, 0.02))


def s_sexual():
    stage(desk, power=24)
    # hotel key card, door hanger, room plate, phone face down
    k = box('card', -0.11, -0.03, -0.1, 0.1, 0.0, 0.003, mat('card', '#d6d0c0', 0.5), bev=0.002)
    k.rotation_euler = (0, 0, 0.35)
    box('strip', -0.09, -0.07, -0.09, 0.09, 0.003, 0.0035, black, bev=0).rotation_euler = (0, 0, 0.35)
    h = box('hanger', 0.02, 0.14, -0.13, 0.11, 0.0, 0.004, mat('hang', '#5a4a52', 0.6), bev=0.003)
    h.rotation_euler = (0, 0, -0.2)
    cyl('hole', 0.06, 0.07, 0.0042, 0.018, 0.001, black, rot=(0, 0, 0), verts=32)
    box('phone', 0.17, 0.25, -0.2, -0.03, 0.0, 0.009, mat('phone', '#262b31', 0.28, 0.6), bev=0.004).rotation_euler = (0, 0, 0.25)
    t = txt('rn', '502', -0.28, 0.1, 0.004, 0.03, brass, align='CENTER', extrude=0.003)
    box('plate', -0.36, -0.2, 0.06, 0.14, 0.0, 0.004, mat('plate', '#2c5a4a', 0.4, 0.3), bev=0.003)
    bottle(0.1, 0.19, '#cfd9d6', 0.14)
    cam(focus=(0.0, 0.0, 0.01))


def s_violence():
    stage(rubber, power=30)
    for sx in (-1, 1):
        cyl('dp', sx * 0.07, 0.0, 0.05, 0.05, 0.02, steel, rot=(0, math.pi / 2, 0), verts=40)
        cyl('dp2', sx * 0.1, 0.0, 0.05, 0.04, 0.02, steel, rot=(0, math.pi / 2, 0), verts=40)
    cyl('bar', 0, 0, 0.05, 0.012, 0.3, steel, rot=(0, math.pi / 2, 0), verts=24)
    bpy.data.objects['bar'].rotation_euler = (0, math.pi / 2, 0.3)
    for o in [x for x in bpy.data.objects if x.name.startswith('dp')]:
        o.location.x += 0.0
    # towel + bottle + member card
    t = box('towel', 0.05, 0.3, -0.15, -0.04, 0.0, 0.025, mat('towel', '#8a98a3', 0.9), bev=0.01)
    t.rotation_euler = (0, 0, 0.2)
    bottle(0.3, 0.12, '#7f9fb0', 0.2)
    c = box('mc', -0.34, -0.24, -0.12, -0.06, 0.0, 0.003, teal, bev=0.002)
    c.rotation_euler = (0, 0, -0.3)
    for r in (0.33, 0.36):
        torus('plate', -0.25, 0.1, 0.012, r * 0.1, 0.012, steel, rot=(0, 0, 0))
    cam(focus=(0.0, 0.0, 0.05))


def s_financial():
    stage(desk)
    book(-0.18, 0.0, 0.1, '#46576b', 0.16, 0.22, 0.03)
    book(-0.18, 0.0, 0.1, '#46576b', 0.16, 0.22, 0.03).location.z = 0.03
    stack_bills(0.12, -0.05, 0.15, 4)
    stack_bills(0.16, 0.1, -0.2, 3)
    calculator(0.33, -0.08, 0.3)
    for i in range(5):
        cyl('coin', -0.05 + (i % 3) * 0.04, -0.17 - i // 3 * 0.04, 0.003 + (i % 2) * 0.003, 0.016, 0.003, brass, verts=24)
    doc(-0.02, 0.12, 0.2, 0.17, 0.22, 0.005)
    cyl('pen', -0.3, -0.16, 0.007, 0.005, 0.15, black, rot=(0, math.pi / 2, 0.4), verts=20)
    cam(focus=(0.1, 0.0, 0.02))


def s_property():
    stage(desk)
    doc(0.0, 0.0, 0.05, 0.42, 0.28, 0.002)
    for i in range(8):
        box('bl', -0.17, 0.17, 0.09 - i * 0.026, 0.092 - i * 0.026, 0.0025, 0.003, mat('bp', '#6b86a0', 0.7), bev=0)
    # miniature house
    box('hb', -0.07, 0.07, -0.05, 0.05, 0.0, 0.06, cream, bev=0.003)
    me = bpy.data.meshes.new('roof')
    me.from_pydata([(-0.08, -0.06, 0.06), (0.08, -0.06, 0.06), (0.08, 0.06, 0.06), (-0.08, 0.06, 0.06), (-0.08, 0, 0.11), (0.08, 0, 0.11)], [],
                   [(0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)])
    me.update()
    ro = bpy.data.objects.new('roof', me)
    bpy.context.collection.objects.link(ro)
    me.materials.append(mat('roofm', '#8a4b42', 0.6))
    box('door', -0.012, 0.012, -0.0505, -0.05, 0.0, 0.03, wood_dk, bev=0)
    # keys + tape measure
    torus('kr', 0.28, -0.1, 0.004, 0.02, 0.003, steel, rot=(0, 0, 0))
    box('k1', 0.3, 0.36, -0.115, -0.105, 0.0, 0.003, steel, bev=0.001)
    cyl('tm', -0.28, -0.12, 0.02, 0.04, 0.04, mat('tmm', '#c9a24a', 0.5), verts=32)
    cam(focus=(0.0, 0.0, 0.04))


def s_reputation():
    stage(desk)
    ph = box('phone', -0.04, 0.12, -0.16, 0.14, 0.0, 0.01, mat('phone', '#262b31', 0.28, 0.6), bev=0.006)
    ph.rotation_euler = (0, 0, 0.2)
    box('scr', -0.03, 0.11, -0.15, 0.13, 0.0102, 0.0108, mat('scr', '#1c2a3a', 0.05, emit='#22354a', emit_strength=1.3), bev=0.004).rotation_euler = (0, 0, 0.2)
    for i, (y, col) in enumerate(((0.09, '#e9edf0'), (0.03, '#f1d667'), (-0.03, '#e9edf0'), (-0.09, '#f1d667'))):
        b = box('bub', -0.02 + (0.03 if i % 2 else 0), 0.08 + (0.0 if i % 2 else -0.04), y - 0.012, y + 0.012, 0.0109, 0.0112, mat('b%d' % i, col, 0.5, emit=col, emit_strength=1.2), bev=0.003)
        b.rotation_euler = (0, 0, 0.2)
    # megaphone
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.055, radius2=0.02, depth=0.13, location=(0.27, -0.08, 0.05), rotation=(0, math.radians(90), math.radians(30)))
    assign(bpy.context.active_object, mat('mega', '#a8493f', 0.45, 0.2))
    bpy.ops.object.shade_smooth()
    cyl('mh', 0.2, -0.04, 0.035, 0.012, 0.06, black, rot=(0.3, 0, 0), verts=20)
    # newspaper
    doc(-0.26, 0.02, -0.25, 0.14, 0.2, 0.003)
    for i in range(6):
        box('nl', -0.31, -0.21, 0.07 - i * 0.02, 0.074 - i * 0.02, 0.0035, 0.004, ink, bev=0).rotation_euler = (0, 0, -0.25)
    cam(focus=(0.03, 0.0, 0.01))


def s_civil():
    stage(desk)
    # balance scale
    cyl('sb', 0.0, 0.08, 0.008, 0.07, 0.016, brass, verts=40)
    cyl('sp', 0.0, 0.08, 0.1, 0.008, 0.2, brass, verts=20)
    box('beam', -0.17, 0.17, 0.075, 0.085, 0.195, 0.205, brass, bev=0.002)
    for sx in (-1, 1):
        for k in (-1, 1):
            cyl('st', sx * 0.17 + k * 0.03, 0.08, 0.14, 0.0015, 0.1, brass, rot=(0, k * -0.28, 0), verts=8)
        cyl('pan', sx * 0.17, 0.08, 0.09, 0.05, 0.006, brass, verts=40)
    doc(-0.2, -0.12, 0.3, 0.16, 0.22, 0.002)
    for i in range(5):
        box('l', -0.26, -0.15, -0.07 - i * 0.022, -0.066 - i * 0.022, 0.0025, 0.003, ink, bev=0).rotation_euler = (0, 0, 0.3)
    cyl('sh', 0.22, -0.13, 0.03, 0.014, 0.06, wood_dk, verts=28)
    cyl('sb2', 0.22, -0.13, 0.004, 0.02, 0.008, redm, verts=28)
    book(0.0, -0.17, 0.0, '#46576b', 0.2, 0.14, 0.02)
    cam(focus=(0.0, 0.08, 0.1), f=4.0)


def s_family():
    stage(desk, power=30)
    cols = ['#c0574f', '#d8b04a', '#4c8aa6', '#6fa07e']
    for i, (x, y, a) in enumerate(((-0.2, -0.05, 0.3), (-0.14, 0.0, -0.4), (-0.17, -0.1, 0.1), (-0.1, -0.06, 0.6))):
        b = box('blk', x - 0.025, x + 0.025, y - 0.025, y + 0.025, 0.0, 0.05, mat('c%d' % i, cols[i], 0.5), bev=0.004)
        b.rotation_euler = (0, 0, a)
    # empty photo frame + keys
    box('fr', 0.0, 0.2, -0.02, 0.0, 0.0, 0.16, wood_dk, bev=0.004).rotation_euler = (-0.28, 0, 0.1)
    f2 = box('fi', 0.015, 0.185, -0.021, -0.019, 0.015, 0.145, mat('pic', '#cdbfa5', 0.8), bev=0)
    f2.rotation_euler = (-0.28, 0, 0.1)
    torus('k1', 0.27, -0.1, 0.004, 0.018, 0.003, steel, rot=(0, 0, 0))
    torus('k2', 0.3, -0.08, 0.004, 0.018, 0.003, brass, rot=(0, 0, 0))
    # child drawing + teddy
    doc(0.12, -0.14, -0.15, 0.17, 0.12, 0.002)
    for (x, y, c) in ((0.08, -0.14, '#d46a5a'), (0.13, -0.12, '#4c8aa6'), (0.16, -0.16, '#d8b04a')):
        torus('sc', x, y, 0.004, 0.016, 0.0016, mat('cr' + c, c, 0.6), rot=(0, 0, 0))
    ted = mat('ted', '#a77c52', 0.9)
    sphere('tb', -0.05, 0.12, 0.04, 0.045, ted)
    sphere('th', -0.05, 0.12, 0.1, 0.032, ted)
    for sx in (-1, 1):
        sphere('te', -0.05 + sx * 0.026, 0.12, 0.125, 0.012, ted)
        sphere('ta', -0.05 + sx * 0.05, 0.12, 0.05, 0.018, ted)
    cam(focus=(0.0, 0.0, 0.04))


def s_professional():
    stage(desk)
    # clipboard
    box('cbd', -0.14, 0.06, -0.12, 0.18, 0.0, 0.008, wood_dk, bev=0.003)
    plane('cpp', -0.04, 0.03, 0.0085, 0.17, 0.25, paperm)
    box('clip', -0.09, -0.01, 0.15, 0.18, 0.008, 0.014, steel, bev=0.002)
    for i in range(7):
        box('cl', -0.11, 0.03, 0.09 - i * 0.02, 0.094 - i * 0.02, 0.0092, 0.0096, ink, bev=0)
    for i in range(3):
        box('ck', -0.115, -0.1, 0.02 - i * 0.03, 0.035 - i * 0.03, 0.0092, 0.0098, black, bev=0)
    # stethoscope
    torus('st', 0.2, 0.02, 0.005, 0.07, 0.005, black, rot=(0, 0, 0))
    cyl('sh', 0.2, -0.06, 0.012, 0.022, 0.012, steel, verts=32)
    # pill bottle + pills
    cyl('pb', 0.12, -0.14, 0.04, 0.03, 0.08, mat('pbm', '#c27a2c', 0.4), verts=32)
    cyl('pc', 0.12, -0.14, 0.087, 0.032, 0.014, cream, verts=32)
    for i in range(4):
        cyl('pl', 0.2 + i * 0.012, -0.17 + (i % 2) * 0.01, 0.004, 0.008, 0.005, cream, verts=16)
    cyl('pen', 0.3, 0.15, 0.007, 0.005, 0.15, black, rot=(0, math.pi / 2, 0.8), verts=20)
    cam(focus=(0.0, 0.0, 0.01))


def s_public():
    stage(desk)
    folder = box('fd', -0.16, 0.08, -0.12, 0.14, 0.0, 0.012, mat('fdm', '#3f5a6b', 0.7), bev=0.004)
    folder.rotation_euler = (0, 0, 0.12)
    seal = cyl('seal', -0.04, 0.02, 0.0125, 0.04, 0.003, redm, verts=40)
    torus('sr', -0.04, 0.02, 0.0135, 0.03, 0.002, mat('sr', '#d8c28f', 0.5, 0.6), rot=(0, 0, 0))
    txt('pt', '공문', -0.04, 0.02, 0.0155, 0.03, mat('pt', '#e8dcc0', 0.5), align='CENTER', extrude=0.0008)
    doc(0.16, 0.0, -0.18, 0.16, 0.22, 0.003)
    for i in range(5):
        box('l', 0.1, 0.2, 0.06 - i * 0.022, 0.064 - i * 0.022, 0.0035, 0.004, ink, bev=0).rotation_euler = (0, 0, -0.18)
    # stamp + ink pad
    cyl('sth', 0.24, -0.13, 0.04, 0.016, 0.07, wood_dk, verts=28)
    cyl('stb', 0.24, -0.13, 0.006, 0.026, 0.012, redm, verts=28)
    box('pad', 0.08, 0.2, -0.2, -0.13, 0.0, 0.014, mat('padb', '#2b2f33', 0.4, 0.5), bev=0.004)
    box('ink', 0.09, 0.19, -0.195, -0.135, 0.0145, 0.0152, redm, bev=0.001)
    box('np', -0.3, -0.18, -0.2, -0.16, 0.0, 0.012, brass, bev=0.002)
    cam(focus=(-0.02, 0.0, 0.01))


def s_home():
    """Judge's chambers: desk, gavel and block, case files, scales, window light and a bookshelf behind."""
    plane('floor', 0, 0, 0, 6, 4, wood('fl', '#1f1812', '#2c2118', rough=0.3))
    plane('wall', 0, 1.6, 1.2, 6, 1.2, mat('w', '#223038', 0.9), rot=(math.pi / 2, 0, 0))
    box('desktop', -0.9, 0.9, -0.35, 0.35, 0.72, 0.77, wood('dt', '#3a281c', '#4d3624', rough=0.3), bev=0.012)
    box('dfront', -0.88, 0.88, -0.33, -0.28, 0.2, 0.72, wood_dk, bev=0.01)
    for sx in (-1, 1):
        box('dl', sx * 0.86 - 0.03, sx * 0.86 + 0.03, -0.33, 0.33, 0, 0.72, wood_dk, bev=0.01)
    # shelf with books
    box('shelf_back', -1.4, 1.4, 1.56, 1.6, 0.0, 2.2, wood_dk, bev=0.01)
    for sx in (-1, 1):
        box('shelf_side', sx * 1.4 - 0.025, sx * 1.4 + 0.025, 1.35, 1.6, 0.0, 2.2, wood_dk, bev=0.01)
    for r in range(4):
        z = 0.35 + r * 0.45
        box('sh', -1.38, 1.38, 1.35, 1.6, z, z + 0.03, wood_dk, bev=0.004)
        x = -1.3
        while x < 1.3:
            w = 0.035 + (hash((r, round(x * 10))) % 5) * 0.008
            h = 0.28 + (hash((round(x * 10), r)) % 4) * 0.03
            col = ['#46576b', '#6b4a3a', '#3f5a52', '#7a6a4a', '#52405a'][abs(hash((r, round(x * 13)))) % 5]
            box('bk', x, x + w, 1.38, 1.56, z + 0.03, z + 0.03 + h, mat('bk', col, 0.7), bev=0.002)
            x += w + 0.004
    # gavel + block, files, scales, lamp
    cyl('gblk', 0.3, 0.0, 0.79, 0.07, 0.03, wood_dk, verts=40)
    cyl('gh', 0.3, 0.0, 0.86, 0.03, 0.12, wood_dk, rot=(0, math.pi / 2, 0.4), verts=32)
    cyl('gs', 0.22, -0.03, 0.86, 0.011, 0.2, wood_dk, rot=(0, math.pi / 2, 0.4), verts=20)
    for i in range(4):
        o = box('file', -0.55, -0.25, -0.12, 0.1, 0.77 + i * 0.016, 0.79 + i * 0.016, mat('fi%d' % i, ['#a89a7a', '#8b7e62', '#a89a7a', '#7d9099'][i], 0.85), bev=0.002)
        o.rotation_euler = (0, 0, 0.04 * (i - 2))
    cyl('sbase', -0.05, 0.12, 0.79, 0.05, 0.02, brass, verts=36)
    cyl('spole', -0.05, 0.12, 0.9, 0.006, 0.22, brass, verts=16)
    box('sbeam', -0.17, 0.07, 0.115, 0.125, 1.0, 1.008, brass, bev=0.002)
    for sx in (-1, 1):
        cyl('spn', -0.05 + sx * 0.12, 0.12, 0.93, 0.04, 0.005, brass, verts=36)
    cyl('lb', 0.7, 0.2, 0.79, 0.06, 0.02, brass, verts=36)
    cyl('la', 0.7, 0.2, 0.94, 0.008, 0.3, brass, verts=14)
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.1, radius2=0.035, depth=0.14, location=(0.7, 0.2, 1.12))
    assign(bpy.context.active_object, mat('shade', '#2c5a4a', 0.4, 0.3))
    point('lamp', 0.7, 0.15, 1.05, 90, '#ffd7a0', 0.08)
    # window light from the left
    box('win', -2.4, -2.38, -0.3, 1.0, 0.6, 2.0, mat('wn', '#cfe0ea', 0.5, emit='#cfe3f0', emit_strength=5), bev=0)
    area('winl', -2.1, 0.2, 1.3, 1.4, 1.8, 420, '#c9dcec', look_at=(0, 0, 0.8))
    area('fill', 0.6, -2.2, 1.8, 2.5, 1.5, 60, '#9db6c8', look_at=(0, 0, 0.8))
    for i, (x, z) in enumerate(((-1.6, 1.0), (1.7, 1.4), (0.2, 1.9))):
        sphere('bk%d' % i, x, 3.0, z, 0.06, mat('bkk%d' % i, '#ffe1b0', 0.5, emit='#ffd39a', emit_strength=50))
    camera((0.35, -1.9, 1.2), (0.0, 0.1, 0.95), lens=32, dof_focus=(0.3, 0.0, 0.8), fstop=3.4)


def s_gavel():
    stage(desk, power=40)
    cyl('blk', 0.0, 0.02, 0.018, 0.1, 0.036, wood_dk, verts=48)
    cyl('hd', -0.02, 0.0, 0.1, 0.04, 0.17, wood_dk, rot=(0, math.pi / 2, 0.25), verts=40)
    cyl('hb', -0.02, 0.0, 0.1, 0.045, 0.012, brass, rot=(0, math.pi / 2, 0.25), verts=40).location.x -= 0.075
    cyl('sk', -0.17, -0.06, 0.1, 0.013, 0.26, wood_dk, rot=(0, math.pi / 2, 0.25), verts=24)
    doc(0.22, -0.02, 0.2, 0.15, 0.2, 0.003)
    marker(-0.26, -0.13, 0.3, 1)
    cam(loc=(0.05, -0.66, 0.4), target=(0.0, 0.0, 0.05), lens=40, focus=(0.0, 0.0, 0.06), f=3.6)


SC = {'homicide': s_homicide, 'sexual': s_sexual, 'violence': s_violence, 'financial': s_financial, 'property': s_property,
      'reputation': s_reputation, 'civil': s_civil, 'family': s_family, 'professional': s_professional, 'public': s_public,
      'home': s_home, 'gavel': s_gavel}
SC[SCENE]()
W, H = (960, 540) if SCENE == 'home' else (960, 360) if SCENE == 'gavel' else (640, 360)
if PREVIEW:
    render(OUT, W // 2, H // 2, 32)
else:
    render(OUT, W, H, 96)
    post(OUT, OUT.rsplit('.', 1)[0] + '.jpg', vignette=0.3, grain=0.01)
