"""THE VERDICT — Apple-style studio set (v11.4).
Bright seamless backdrop, soft light, matte "clay" objects with one glossy accent, shallow depth of field, no clutter.
   Blender --background --python studio.py -- <scene> <out.png> [preview]
   scenes: hero gavel icon | tiles: homicide sexual violence financial property reputation civil family professional public
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *

args = argv()
SCENE, OUT = args[0], args[1]
PREVIEW = 'preview' in args
sc = reset()

# per-category pastel (backdrop) + accent
PAL = {
    'homicide': ('#e7e4f3', '#f2c94c'), 'sexual': ('#e3edf9', '#5b8def'), 'violence': ('#f8e5e3', '#e5483f'),
    'financial': ('#e3f2e8', '#f2c94c'), 'property': ('#f6eddf', '#e07a5f'), 'reputation': ('#e2f0f7', '#34aef0'),
    'civil': ('#eceff4', '#c9a14a'), 'family': ('#fbe6ec', '#f08ab0'), 'professional': ('#e1f1ef', '#2a9d8f'),
    'public': ('#e9eaf3', '#3d5a80'), 'hero': ('#edf0f6', '#2f4a73'), 'gavel': ('#eef0f4', '#2f4a73'), 'icon': ('#223a63', '#d8b25a'),
    'ic_court': ('#ffd27a', '#c0773a'), 'ic_people': ('#8fe0cf', '#2a9d8f'), 'ic_tablet': ('#9fc2ff', '#3d6fe0'), 'ic_news': ('#ffc3a8', '#e5603f'), 'ic_msg': ('#c9b6ff', '#7a5af0'), 'ic_archive': ('#ffe08a', '#c9a14a'), 'ic_career': ('#ffb3c9', '#e0457b'),
    'login': ('#2a2470', '#ffc857'),
    'ev_phone': ('#e6edf9', '#5b8def'), 'ev_docs': ('#f4eee2', '#c9a14a'), 'ev_cctv': ('#e8eaf2', '#e5483f'), 'ev_box': ('#f0ebe3', '#c98a4a'), 'ev_contract': ('#e7f1ea', '#2a9d8f')}
BG, ACC = PAL[SCENE]


def lin(h, k=1.0):
    c = srgb(h)
    return (c[0] * k, c[1] * k, c[2] * k, 1)


def backdrop(bg=BG):
    # seamless: the world and the floor share one colour, so only soft shadows show
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    n = w.node_tree.nodes['Background']
    n.inputs['Color'].default_value = lin(bg)
    n.inputs['Strength'].default_value = 1.0
    bpy.context.scene.world = w
    f = plane('floor', 0, 0, 0, 12, 12, clay('floor', bg, 0.9))
    f.is_shadow_catcher = True      # the floor shows only the soft shadows; the backdrop is one flat pastel
    # key light (large, soft, slightly warm) from upper left; cool fill from the right
    area('key', -0.7, -0.9, 1.4, 1.6, 1.6, 38, '#fff6ea', look_at=(0, 0, 0.1))
    area('fill', 1.2, -0.5, 0.9, 1.4, 1.4, 10, '#dfe9ff', look_at=(0, 0, 0.1))
    area('top', 0, 0.1, 1.8, 1.2, 1.2, 14, '#ffffff', look_at=(0, 0, 0))


def _pr(m):
    from common import _principled
    return _principled(m)


def clay(name, color, rough=0.55):
    return mat(name, color, rough)


def gloss(name, color, rough=0.12):
    return mat(name, color, rough, 0.0)


def metal_m(name, color, rough=0.25):
    return mat(name, color, rough, 1.0)


def rbox(name, x0, x1, y0, y1, z0, z1, m, r=0.012):
    return box(name, x0, x1, y0, y1, z0, z1, m, bev=r)


def cam(loc=(0.0, -0.5, 0.36), target=(0, 0, 0.075), lens=55, focus=None, f=4.0):
    camera(loc, target, lens=lens, dof_focus=focus or target, fstop=f)


# ---------------------------------------------------------------- objects
def gavel(x=0, y=0, col=ACC, scale=1.0, ang=0.0):
    root = bpy.data.objects.new('gavel', None)
    bpy.context.collection.objects.link(root)
    root.location = (x, y, 0)
    root.rotation_euler = (0, 0, ang)
    wood_c = clay('gv_wood', '#7a5640', 0.45)
    gold = metal_m('gv_g', '#c9a14a', 0.22)
    parts = []
    blk = cyl('gv_blk', 0, 0, 0.02 * scale, 0.09 * scale, 0.04 * scale, wood_c, verts=64)
    bevel(blk, 0.01, 3)
    parts.append(blk)
    head = cyl('gv_head', 0, 0, 0.11 * scale, 0.04 * scale, 0.16 * scale, wood_c, rot=(math.pi / 2, 0, 0), verts=64)
    bevel(head, 0.006, 3)
    parts.append(head)
    for sy in (-1, 1):
        parts.append(cyl('gv_ring', 0, sy * 0.068 * scale, 0.11 * scale, 0.0415 * scale, 0.014 * scale, gold, rot=(math.pi / 2, 0, 0), verts=64))
    parts.append(cyl('gv_h', 0.15 * scale, 0, 0.11 * scale, 0.0125 * scale, 0.3 * scale, wood_c, rot=(0, math.pi / 2, 0), verts=32))
    for o in parts:
        o.parent = root


def scales(x=0, y=0, s=1.0, col='#c9a14a'):
    g = metal_m('sc_g', col, 0.22)
    cyl('sc_base', x, y, 0.008 * s, 0.07 * s, 0.016 * s, g, verts=64)
    cyl('sc_pole', x, y, 0.12 * s, 0.008 * s, 0.24 * s, g, verts=24)
    sphere('sc_top', x, y, 0.245 * s, 0.014 * s, g)
    box('sc_beam', x - 0.15 * s, x + 0.15 * s, y - 0.006 * s, y + 0.006 * s, 0.226 * s, 0.234 * s, g, bev=0.003)
    for sx in (-1, 1):
        px = x + sx * 0.15 * s
        for k in (-1, 1):
            cyl('sc_s', px + k * 0.035 * s, y, 0.17 * s, 0.0016 * s, 0.1 * s, g, rot=(0, k * -0.34, 0), verts=8)
        d = cyl('sc_pan', px, y, 0.118 * s, 0.05 * s, 0.008 * s, g, verts=64)
        bevel(d, 0.003, 2)


def books(x=0, y=0, s=1.0):
    cols = ['#2f4a73', '#c9a14a', '#8aa4c8', '#e9e4da']
    z = 0
    for i, c in enumerate(cols):
        h = 0.022 * s
        b = rbox('bk%d' % i, x - 0.09 * s, x + 0.09 * s, y - 0.065 * s, y + 0.065 * s, z, z + h, clay('bkc%d' % i, c, 0.5), 0.004)
        b.rotation_euler = (0, 0, (i - 1.5) * 0.06)
        z += h


def magnifier(x=0, y=0, s=1.0, col=ACC):
    gold = metal_m('mg_m', '#c9a14a', 0.22)
    torus('mg_ring', x, y, 0.1 * s, 0.05 * s, 0.0075 * s, gold, rot=(math.pi / 2, 0, 0))
    cyl('mg_gl', x, y, 0.1 * s, 0.05 * s, 0.003 * s, glass('mg_glass', '#eaf3ff', 0.02, 1.0), rot=(math.pi / 2, 0, 0), verts=64)
    h = cyl('mg_h', x + 0.06 * s, y, 0.1 * s - 0.06 * s, 0.011 * s, 0.11 * s, clay('mg_hc', col, 0.4), rot=(0, math.radians(45), 0), verts=24)
    bevel(h, 0.004, 2)


def marker3d(x, y, ang, n, col='#f2c94c'):
    L, W, H = 0.095, 0.021, 0.038
    me = bpy.data.meshes.new('mk')
    me.from_pydata([(-L / 2, -W, 0), (-L / 2, W, 0), (-L / 2, 0, H), (L / 2, -W, 0), (L / 2, W, 0), (L / 2, 0, H)], [],
                   [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (0, 3, 5, 2), (1, 2, 5, 4)])
    me.update()
    o = bpy.data.objects.new('mk', me)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, 0)
    o.rotation_euler = (0, 0, ang)
    me.materials.append(clay('mk_c', col, 0.4))
    bevel(o, 0.002, 3)
    t = txt('mkn', str(n), 0, -W * 0.5 - 0.0008, H * 0.5, 0.026, clay('mk_t', '#2b2f36', 0.5), rot=(math.atan2(H, W), 0, 0), align='CENTER', extrude=0.0007)
    t.parent = o


def S(name):
    return globals()[name]


# ---------------------------------------------------------------- scenes
def tile(name):
    backdrop()
    a = ACC
    if name == 'homicide':
        marker3d(-0.11, 0.02, 0.25, 1)
        marker3d(-0.02, 0.1, -0.3, 2, '#f4d36b')
        magnifier(0.1, -0.02, 1.1, a)
    elif name == 'sexual':   # a padlock and a shield: protection, nothing graphic
        body = rbox('pl_b', -0.13, -0.01, -0.035, 0.035, 0.0, 0.09, metal_m('pl', '#8aa9d6', 0.3), 0.02)
        torus('pl_s', -0.07, 0.0, 0.1, 0.04, 0.009, metal_m('pl2', '#cfd8e6', 0.25), rot=(math.pi / 2, 0, 0))
        cyl('pl_k', -0.07, -0.036, 0.05, 0.011, 0.004, clay('pl_kc', '#2b2f36', 0.5), rot=(math.pi / 2, 0, 0), verts=32)
        sh = bpy.data.meshes.new('sh')
        pts = [(-0.09, 0.0, 0.0), (0.09, 0.0, 0.0), (0.09, 0.0, 0.07), (0.0, 0.0, 0.16), (-0.09, 0.0, 0.07)]
        sh.from_pydata([(x, y - 0.06, z) for x, y, z in pts], [], [(0, 1, 2, 3, 4)])
        sh.update()
        so = bpy.data.objects.new('sh', sh)
        bpy.context.collection.objects.link(so)
        so.location = (0.1, 0.05, 0.0)
        m = so.modifiers.new('s', 'SOLIDIFY')
        m.thickness = 0.014
        bevel(so, 0.004, 2)
        sh.materials.append(clay('shc', a, 0.35))
    elif name == 'violence':  # a police beacon
        cyl('bc_b', 0, 0, 0.02, 0.07, 0.04, clay('bc_base', '#3b4150', 0.5), verts=64)
        d = sphere('bc_d', 0, 0, 0.075, 0.062, mat('bc_dome', '#ff6b5e', 0.12, 0.0, emit='#ff4a3d', emit_strength=2.2), scale=(1, 1, 0.95))
        cyl('bc_t', 0, 0, 0.115, 0.018, 0.012, clay('bc_top', '#3b4150', 0.5), verts=32)
        magn = None
    elif name == 'financial':
        for i in range(5):
            cyl('coin', -0.1, -0.02, 0.006 + i * 0.011, 0.04, 0.01, metal_m('coin', '#e2b84a', 0.25), verts=64)
        for i, h in enumerate((0.05, 0.085, 0.12)):
            rbox('bar%d' % i, 0.04 + i * 0.045, 0.078 + i * 0.045, -0.03, 0.01, 0.0, h, clay('bar%d' % i, ['#9fd3b0', '#6fbf8b', '#3f9f68'][i], 0.45), 0.006)
        b = rbox('note', -0.02, 0.1, -0.12, -0.06, 0.0, 0.004, clay('note', '#bfe2c8', 0.6), 0.002)
        b.rotation_euler = (0, 0, 0.18)
    elif name == 'property':
        rbox('hs', -0.07, 0.07, -0.05, 0.05, 0.0, 0.08, clay('hs', '#f4efe6', 0.6), 0.008)
        me = bpy.data.meshes.new('rf')
        me.from_pydata([(-0.085, -0.065, 0.08), (0.085, -0.065, 0.08), (0.085, 0.065, 0.08), (-0.085, 0.065, 0.08), (-0.085, 0, 0.145), (0.085, 0, 0.145)], [],
                       [(0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)])
        me.update()
        ro = bpy.data.objects.new('rf', me)
        bpy.context.collection.objects.link(ro)
        me.materials.append(clay('rfc', a, 0.45))
        bevel(ro, 0.004, 2)
        rbox('hd', -0.014, 0.014, -0.0505, -0.045, 0.0, 0.036, clay('hdc', '#8a6a52', 0.5), 0.003)
        torus('ky', 0.13, -0.07, 0.008, 0.03, 0.005, metal_m('ky', '#c9a14a', 0.25), rot=(0, 0, 0))
        rbox('ky2', 0.16, 0.24, -0.08, -0.06, 0.0, 0.01, metal_m('ky2', '#c9a14a', 0.25), 0.003)
    elif name == 'reputation':
        for i, (x, z, c, w) in enumerate(((-0.02, 0.12, '#f4f6fa', 0.13), (0.03, 0.06, a, 0.14), (-0.02, 0.0, '#f4f6fa', 0.11))):
            b = rbox('bub%d' % i, x - w / 2, x + w / 2, -0.012, 0.012, z, z + 0.05, clay('bub%d' % i, c, 0.35), 0.022)
        cone = bpy.data.objects.new('x', None)
        for (x, z, c) in ((-0.07, 0.12, '#f4f6fa'), (0.09, 0.06, a)):
            bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.014, depth=0.02, location=(x, 0, z), rotation=(math.pi / 2, math.pi, 0))
            assign(bpy.context.active_object, clay('tail', c, 0.35))
    elif name == 'civil':
        scales(0, 0.02, 0.9, '#c9a14a')
        rbox('pp', -0.16, -0.04, -0.13, -0.05, 0.0, 0.003, clay('pp', '#f4f6fa', 0.6), 0.001).rotation_euler = (0, 0, 0.2)
    elif name == 'family':
        cols = [a, '#8fc7e8', '#f2c94c', '#9fd3b0']
        for i, (x, y, ang) in enumerate(((-0.06, 0.0, 0.2), (0.04, 0.03, -0.3), (-0.01, -0.06, 0.1), (0.1, -0.03, 0.5))):
            b = rbox('blk%d' % i, x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0.0, 0.06, clay('blk%d' % i, cols[i], 0.4), 0.008)
            b.rotation_euler = (0, 0, ang)
        # a heart (two spheres + a cone-ish box)
        for sx in (-1, 1):
            sphere('hr', 0.0 + sx * 0.02, 0.1, 0.085, 0.025, clay('hrc', '#f06292', 0.35))
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.045, depth=0.06, location=(0.0, 0.1, 0.055), rotation=(math.pi, 0, 0))
        assign(bpy.context.active_object, clay('hrc2', '#f06292', 0.35))
        bpy.ops.object.shade_smooth()
    elif name == 'professional':
        rbox('bf', -0.1, 0.1, -0.04, 0.04, 0.0, 0.14, clay('bf', a, 0.45), 0.014)
        torus('bh', 0.0, 0.0, 0.14, 0.03, 0.006, clay('bh', '#264653', 0.5), rot=(math.pi / 2, 0, 0))
        rbox('bl', -0.012, 0.012, -0.0415, -0.039, 0.07, 0.095, metal_m('bl', '#e9e4da', 0.3), 0.002)
        rbox('cl', 0.13, 0.25, -0.07, 0.07, 0.0, 0.012, clay('cl', '#f4f6fa', 0.5), 0.006)
    elif name == 'public':
        rbox('st1', -0.12, 0.12, -0.07, 0.07, 0.0, 0.014, clay('st', '#f1f2f7', 0.5), 0.004)
        rbox('st2', -0.105, 0.105, -0.06, 0.06, 0.014, 0.028, clay('st2', '#e6e8f0', 0.5), 0.004)
        for i in range(4):
            cyl('col', -0.075 + i * 0.05, 0.0, 0.098, 0.014, 0.14, clay('colc', '#ffffff', 0.45), verts=40)
        rbox('ent', -0.11, 0.11, -0.065, 0.065, 0.168, 0.182, clay('ent', '#e6e8f0', 0.5), 0.004)
        me = bpy.data.meshes.new('pd')
        me.from_pydata([(-0.115, -0.065, 0.182), (0.115, -0.065, 0.182), (0, -0.065, 0.228), (-0.115, 0.065, 0.182), (0.115, 0.065, 0.182), (0, 0.065, 0.228)], [],
                       [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)])
        me.update()
        po = bpy.data.objects.new('pd', me)
        bpy.context.collection.objects.link(po)
        me.materials.append(clay('pdc', a, 0.4))
        bevel(po, 0.003, 2)
    cam()



def evidence(name):
    backdrop()
    a = ACC
    if name == 'ev_phone':
        rbox('ph_b', -0.045, 0.045, -0.02, 0.0, 0.0, 0.17, clay('ph_c', '#2b303a', 0.4), 0.012)
        rbox('ph_s', -0.039, 0.039, -0.0205, -0.0195, 0.01, 0.16, gloss('ph_scr', '#9db8ea'), 0.006)
        rbox('bub1', -0.03, 0.015, -0.0225, -0.02, 0.1, 0.125, clay('b1', '#ffffff', 0.4), 0.008)
        rbox('bub2', -0.015, 0.03, -0.0225, -0.02, 0.06, 0.085, clay('b2', a, 0.4), 0.008)
        cam(loc=(0.0, -0.55, 0.16), target=(0, 0, 0.085), lens=55, focus=(0, -0.01, 0.085), f=4.0)
        return
    if name == 'ev_docs':
        for i, (dx, rz) in enumerate(((-0.05, 0.12), (0.0, -0.05), (0.05, 0.1))):
            rbox('pg%d' % i, dx - 0.07, dx + 0.07, -0.1 + i * 0.01, 0.1 + i * 0.01, i * 0.004, i * 0.004 + 0.004, clay('pgm%d' % i, '#fbfaf6', 0.7), 0.002)
        for i in range(4):
            rbox('ln%d' % i, -0.03, 0.09, -0.06 + i * 0.03, -0.052 + i * 0.03, 0.013, 0.015, clay('lnm%d' % i, '#b8bfcc', 0.8), 0.001)
        cyl('seal', 0.08, -0.07, 0.02, 0.022, 0.01, metal_m('sealm', a, 0.3), verts=48)
        cam(loc=(0.0, -0.42, 0.38), target=(0.0, 0.0, 0.0), lens=55, focus=(0, 0, 0.01), f=4.0)
        return
    if name == 'ev_cctv':
        rbox('cm_b', -0.09, 0.05, -0.04, 0.04, 0.09, 0.14, clay('cmb', '#f5f6f9', 0.45), 0.02)
        cyl('cm_l', 0.08, 0.0, 0.115, 0.034, 0.05, clay('cml', '#2b303a', 0.35), rot=(0, math.pi / 2, 0), verts=48)
        sphere('cm_e', 0.106, 0.0, 0.115, 0.016, mat('cme', a, 0.1, 0.0, emit=a, emit_strength=1.6))
        cyl('cm_m', -0.05, 0.0, 0.05, 0.012, 0.09, clay('cmm', '#c8ccd6', 0.4), verts=32)
        cyl('cm_f', -0.05, 0.0, 0.004, 0.05, 0.008, clay('cmf', '#c8ccd6', 0.4), verts=48)
        cam(loc=(0.12, -0.6, 0.22), target=(0.0, 0.0, 0.09), lens=55, focus=(0, 0, 0.1), f=4.0)
        return
    if name == 'ev_box':
        rbox('bx_b', -0.1, 0.1, -0.07, 0.07, 0.0, 0.09, clay('bxm', '#d9b98a', 0.7), 0.006)
        rbox('bx_l', -0.105, 0.105, -0.075, 0.075, 0.09, 0.1, clay('bxl', '#cfa874', 0.7), 0.006)
        rbox('bx_t', -0.035, 0.035, -0.0755, -0.0745, 0.0, 0.1, clay('bxt', '#f4efe2', 0.6), 0.001)
        rbox('tag', -0.03, 0.03, -0.0765, -0.0745, 0.04, 0.075, clay('tag', '#fffdf7', 0.5), 0.004)
        cyl('seal', 0.0, -0.0775, 0.075, 0.012, 0.004, metal_m('sl', a, 0.3), rot=(math.pi / 2, 0, 0), verts=32)
        cam(loc=(0.0, -0.62, 0.24), target=(0.0, 0.0, 0.05), lens=55, focus=(0, -0.07, 0.06), f=4.0)
        return
    if name == 'ev_contract':
        rbox('ct_p', -0.08, 0.08, -0.11, 0.11, 0.0, 0.006, clay('ctp', '#fbfaf6', 0.7), 0.003)
        for i in range(5):
            rbox('ct_l%d' % i, -0.055, 0.055 - (i % 2) * 0.03, 0.07 - i * 0.026, 0.078 - i * 0.026, 0.007, 0.009, clay('ctl%d' % i, '#b8bfcc', 0.8), 0.001)
        rbox('ct_s', -0.055, 0.0, -0.085, -0.078, 0.007, 0.009, clay('cts', a, 0.5), 0.001)
        cyl('pen', 0.1, -0.02, 0.012, 0.007, 0.2, metal_m('pn', '#2b303a', 0.3), rot=(math.pi / 2, 0, 0.5), verts=24)
        cam(loc=(0.0, -0.38, 0.34), target=(0.0, 0.0, 0.0), lens=55, focus=(0, 0, 0.005), f=4.0)
        return


def gicon(name):
    backdrop()
    a = ACC
    white = clay('ic_w', '#ffffff', 0.35)
    if name == 'ic_court':
        gavel(0.0, 0.0, '#c0773a', 0.95, 0.35)
    elif name == 'ic_people':
        for dx, col, k in ((-0.045, '#ffffff', 0.9), (0.05, '#2a7f75', 1.0)):
            sphere('hd', dx, 0, 0.115 * k, 0.04 * k, gloss('hdc%d' % int(dx * 100), col, 0.2))
            body = sphere('bd', dx, 0, 0.035 * k, 0.058 * k, gloss('bdc%d' % int(dx * 100), col, 0.2), scale=(1, 0.8, 0.8))
    elif name == 'ic_tablet':
        rbox('tb_b', -0.085, 0.085, -0.012, 0.012, 0.0, 0.12, clay('tb_c', '#ffffff', 0.35), 0.015)
        rbox('tb_s', -0.07, 0.07, -0.0135, -0.011, 0.012, 0.108, gloss('tb_s', '#3d6fe0', 0.1), 0.006)
        for i in range(3):
            rbox('tb_l%d' % i, -0.05, 0.05 - i * 0.018, -0.0165, -0.0135, 0.075 - i * 0.022, 0.083 - i * 0.022, white, 0.002)
    elif name == 'ic_news':
        rbox('nw_p', -0.075, 0.075, -0.012, 0.012, 0.0, 0.13, white, 0.012)
        rbox('nw_h', -0.058, 0.058, -0.0135, -0.012, 0.088, 0.112, gloss('nw_hc', '#e5603f', 0.2), 0.003)
        for i in range(3):
            rbox('nw_l%d' % i, -0.058, 0.058 - (i % 2) * 0.03, -0.0135, -0.012, 0.06 - i * 0.02, 0.066 - i * 0.02, clay('nw_lc%d' % i, '#c8ccd6', 0.7), 0.001)
    elif name == 'ic_msg':
        sphere('ms_b', 0, 0, 0.075, 0.075, gloss('ms_c', '#ffffff', 0.2), scale=(1.25, 0.55, 0.85))
        sphere('ms_t', -0.04, 0, 0.012, 0.025, gloss('ms_tc', '#ffffff', 0.2), scale=(0.9, 0.55, 1.1))
        for dx in (-0.045, 0.0, 0.045):
            sphere('ms_d', dx, -0.043, 0.075, 0.012, gloss('ms_dc', '#7a5af0', 0.2))
    elif name == 'ic_archive':
        scales(0.0, 0.0, 0.62, '#d9822b')
    elif name == 'ic_career':
        cyl('md_d', 0, 0, 0.115, 0.06, 0.016, metal_m('md_g', '#e2b84a', 0.2), rot=(math.pi / 2, 0, 0), verts=64)
        torus('md_r', 0, 0, 0.115, 0.05, 0.006, metal_m('md_g2', '#fff1b8', 0.2), rot=(math.pi / 2, 0, 0))
        sphere('md_s', 0, -0.012, 0.115, 0.02, metal_m('md_g3', '#fff1b8', 0.2), scale=(1, 0.3, 1))
        for sx, c in ((-1, '#ffffff'), (1, '#e0457b')):
            b = rbox('md_rb%d' % sx, sx * 0.022 - 0.02, sx * 0.022 + 0.02, 0.004, 0.014, 0.0, 0.085, clay('md_rbc%d' % sx, c, 0.4), 0.003)
            b.rotation_euler = (0, sx * 0.18, 0)
    d = {'ic_court': 0.46, 'ic_archive': 0.5, 'ic_people': 0.4, 'ic_career': 0.4}.get(name, 0.33)
    cam(loc=(0.0, -d, 0.2 * d / 0.46 + 0.02), target=(0.0, 0.0, 0.08), lens=55, focus=(0, 0, 0.08), f=5.6)

def loginhero():
    backdrop('#ffffff')
    bpy.data.objects['floor'].hide_render = True   # no floor: the page behind supplies the glow, CSS adds the soft shadow
    scales(-0.2, 0.12, 1.05, '#e9c25a')
    gavel(0.06, -0.04, '#ffc857', 1.1, -0.25)
    magnifier(0.27, 0.05, 1.0, '#ffc857')
    marker3d(-0.14, -0.1, 0.35, 1)
    cam(loc=(0.0, -1.3, 0.5), target=(0.02, 0.0, 0.12), lens=50, focus=(0.0, 0.0, 0.12), f=6.0)


def hero():
    backdrop()
    gavel(0.04, -0.02, '#c9a14a', 1.0, 0.0)
    scales(-0.22, 0.1, 1.0)
    books(0.26, 0.2, 1.0)
    cam(loc=(-0.12, -1.3, 0.47), target=(-0.12, 0.0, 0.1), lens=50, focus=(0.0, 0.0, 0.1), f=5.0)   # objects sit to the right; the left stays free for text


def icon():
    backdrop()
    scales(0.0, 0.0, 0.92, '#e0b95e')
    cam(loc=(0.0, -0.74, 0.27), target=(0, 0, 0.125), lens=60, focus=(0, 0, 0.125), f=5.6)


def gavelbanner():
    backdrop()
    gavel(0.0, 0.0, '#c9a14a', 1.6, 0.15)
    cam(loc=(0.0, -0.8, 0.34), target=(0, 0, 0.1), lens=55, focus=(0, 0, 0.1), f=4.5)


if SCENE in ('homicide', 'sexual', 'violence', 'financial', 'property', 'reputation', 'civil', 'family', 'professional', 'public'):
    tile(SCENE)
    W, H = 512, 512
elif SCENE.startswith('ic_'):
    gicon(SCENE)
    W, H = 384, 384
elif SCENE.startswith('ev_'):
    evidence(SCENE)
    W, H = 640, 400
elif SCENE == 'login':
    loginhero()
    W, H = 900, 780
    bpy.context.scene.render.film_transparent = True
elif SCENE == 'hero':
    hero()
    W, H = 960, 540
elif SCENE == 'gavel':
    gavelbanner()
    W, H = 960, 360
else:
    icon()
    W, H = 512, 512

# crisp, clean look: standard view transform, no grain
render_args = (W, H, 96) if not PREVIEW else (W // 2, H // 2, 32)
render(OUT, *render_args, view='Standard')
if SCENE == 'login':
    pass
elif not PREVIEW:
    post(OUT, OUT.rsplit('.', 1)[0] + '.jpg', vignette=0.0, bloom=0.05, grain=0.0, quality=90)
