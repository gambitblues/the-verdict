"""Shared helpers for THE VERDICT Blender scenes (Blender 5.x, run headless).

Run:  Blender --background --python scene.py -- out.png [preview]
Low-saturation stylized look that matches game.css (--ink #101d2b, --cream #f2efe9, --gold #bf995b, --mint #578a83).
"""
import bpy, sys, math, mathutils


def argv():
    a = sys.argv
    return a[a.index('--') + 1:] if '--' in a else []


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c]
    return (*lin, 1.0)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def _principled(m):
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return nt, bsdf


def mat(name, color, rough=0.6, metal=0.0, emit=None, emit_strength=0.0, alpha=None):
    m = bpy.data.materials.new(name)
    nt, b = _principled(m)
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = srgb(emit)
        b.inputs['Emission Strength'].default_value = emit_strength
    if alpha is not None:
        b.inputs['Alpha'].default_value = alpha
    return m


def tex_mapping(nt, scale, rot=(0, 0, 0)):
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = scale
    mp.inputs['Rotation'].default_value = rot
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    return mp


def ramp(nt, c1, c2):
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = srgb(c1)
    r.color_ramp.elements[1].color = srgb(c2)
    return r


def wood(name, c1, c2, grain=(1.2, 34, 34), rough=0.5, bump=0.12):
    m = bpy.data.materials.new(name)
    nt, b = _principled(m)
    mp = tex_mapping(nt, grain)
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 3.2
    n.inputs['Detail'].default_value = 6
    nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
    r = ramp(nt, c1, c2)
    nt.links.new(n.outputs['Fac'], r.inputs['Fac'])
    nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = bump
    nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = rough
    return m


def planks(name, c1, c2, scale=(1, 1, 1), rough=0.45):
    m = bpy.data.materials.new(name)
    nt, b = _principled(m)
    mp = tex_mapping(nt, scale)
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.inputs['Color1'].default_value = srgb(c1)
    br.inputs['Color2'].default_value = srgb(c2)
    br.inputs['Mortar'].default_value = srgb('#2a1d16')
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = 0.012
    br.inputs['Brick Width'].default_value = 2.6
    br.inputs['Row Height'].default_value = 0.28
    br.offset = 0.5
    br.offset_frequency = 2
    nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
    nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m


def paper(name, line_color='#9aa0a6', base='#f4f1e8', lines=46):
    m = bpy.data.materials.new(name)
    nt, b = _principled(m)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w = nt.nodes.new('ShaderNodeTexWave')
    w.wave_type = 'BANDS'
    w.bands_direction = 'Y'
    w.inputs['Scale'].default_value = lines
    w.inputs['Distortion'].default_value = 0.0
    nt.links.new(tc.outputs['UV'], w.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.80
    r.color_ramp.elements[0].color = srgb(line_color)
    r.color_ramp.elements[1].position = 0.86
    r.color_ramp.elements[1].color = srgb(base)
    nt.links.new(w.outputs['Fac'], r.inputs['Fac'])
    nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    return m


def glass(name, tint='#dfe8ea', rough=0.05, ior=1.15):
    m = bpy.data.materials.new(name)
    nt, b = _principled(m)
    b.inputs['Base Color'].default_value = srgb(tint)
    b.inputs['Roughness'].default_value = rough
    b.inputs['IOR'].default_value = ior
    b.inputs['Transmission Weight'].default_value = 1.0
    return m


def assign(o, m):
    if o.type in {'MESH', 'CURVE', 'FONT'}:
        o.data.materials.clear()
        o.data.materials.append(m)
    return o


def bevel(o, w=0.02, seg=2):
    md = o.modifiers.new('bev', 'BEVEL')
    md.width = w
    md.segments = seg
    md.limit_method = 'ANGLE'
    return o


def box(name, x0, x1, y0, y1, z0, z1, m, bev=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.active_object
    o.name = name
    o.scale = (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))
    bpy.ops.object.transform_apply(scale=True)
    assign(o, m)
    if bev:
        bevel(o, bev)
    return o


def cyl(name, x, y, z, r, d, m, rot=(0, 0, 0), verts=40, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=(x, y, z), rotation=rot, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    assign(o, m)
    if smooth:
        bpy.ops.object.shade_smooth()
    return o


def sphere(name, x, y, z, r, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=48, ring_count=24)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    assign(o, m)
    bpy.ops.object.shade_smooth()
    return o


def torus(name, x, y, z, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=(x, y, z), rotation=rot, major_radius=R, minor_radius=r,
                                     major_segments=64, minor_segments=16)
    o = bpy.context.active_object
    o.name = name
    assign(o, m)
    bpy.ops.object.shade_smooth()
    return o


def plane(name, x, y, z, sx, sy, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z), rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = (sx, sy, 1)
    bpy.ops.object.transform_apply(scale=True)
    assign(o, m)
    return o


def area(name, x, y, z, sx, sy, energy, color='#ffffff', look_at=None, shape='RECTANGLE'):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = energy
    ld.color = srgb(color)[:3]
    ld.shape = shape
    ld.size = sx
    if shape == 'RECTANGLE':
        ld.size_y = sy
    o = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    if look_at:
        aim(o, look_at)
    return o


def point(name, x, y, z, energy, color='#ffd9a0', r=0.1):
    ld = bpy.data.lights.new(name, 'POINT')
    ld.energy = energy
    ld.color = srgb(color)[:3]
    ld.shadow_soft_size = r
    o = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    return o


def aim(obj, target):
    d = mathutils.Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def camera(loc, target, lens=35, dof_focus=None, fstop=None):
    cd = bpy.data.cameras.new('cam')
    cd.lens = lens
    cd.clip_end = 200
    o = bpy.data.objects.new('cam', cd)
    bpy.context.collection.objects.link(o)
    o.location = loc
    aim(o, target)
    bpy.context.scene.camera = o
    if dof_focus is not None:
        cd.dof.use_dof = True
        cd.dof.focus_distance = (mathutils.Vector(dof_focus) - mathutils.Vector(loc)).length
        cd.dof.aperture_fstop = fstop or 4.0
    return o


def world(color='#1a2430', strength=0.25):
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = srgb(color)
    bg.inputs['Strength'].default_value = strength
    bpy.context.scene.world = w


def render(out, w, h, samples, preview=False, view='AgX'):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    cy = sc.cycles
    cy.samples = samples
    cy.use_denoising = True
    try:
        cy.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    cy.max_bounces = 6
    cy.diffuse_bounces = 3
    cy.glossy_bounces = 3
    cy.transmission_bounces = 6
    cy.sample_clamp_indirect = 8
    try:
        pr = bpy.context.preferences.addons['cycles'].preferences
        pr.compute_device_type = 'METAL'
        pr.get_devices()
        for d in pr.devices:
            d.use = True
        cy.device = 'GPU'
    except Exception as e:
        print('GPU unavailable, CPU:', e)
        cy.device = 'CPU'
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    try:
        sc.view_settings.view_transform = view
        sc.view_settings.exposure = 0.0
    except Exception:
        pass
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print('RENDERED', out)


# ---------------------------------------------------------------- text + post-processing
_FONT = {}


def kfont(bold=False):
    import os
    if 'f' not in _FONT:
        for p in ['/System/Library/Fonts/AppleSDGothicNeo.ttc', '/System/Library/Fonts/Supplemental/AppleGothic.ttf']:
            if os.path.exists(p):
                _FONT['f'] = bpy.data.fonts.load(p)
                break
    return _FONT.get('f')


def txt(name, body, x, y, z, size, m, rot=(0, 0, 0), align='LEFT', extrude=0.0, space=1.0):
    """Korean text. Default lies flat (faces +Z) so it can be put on paper; rotate (pi/2,0,0) to stand facing -Y."""
    cd = bpy.data.curves.new(name, 'FONT')
    cd.body = body
    cd.size = size
    cd.extrude = extrude
    cd.align_x = align
    cd.align_y = 'CENTER'
    cd.space_line = space
    f = kfont()
    if f:
        cd.font = f
    o = bpy.data.objects.new(name, cd)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    o.rotation_euler = rot
    cd.materials.append(m)
    return o


def post(png, final, vignette=0.38, bloom=0.16, grain=0.012, quality=88):
    """Vignette + soft bloom + a little film grain, then save as JPEG/WebP-ready file (numpy ships with Blender)."""
    import numpy as np
    img = bpy.data.images.load(png)
    img.colorspace_settings.name = 'Non-Color'
    w, h = img.size
    a = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)
    rgb = a[..., :3].copy()
    # bloom: blur the bright parts at 1/8 scale and add them back
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    hi = np.clip(lum - 0.72, 0, None)[..., None] * rgb / np.maximum(lum[..., None], 1e-4)
    f = 8
    hh, ww = h // f * f, w // f * f
    sm = hi[:hh, :ww].reshape(hh // f, f, ww // f, f, 3).mean(axis=(1, 3))
    for _ in range(5):
        sm = (np.roll(sm, 1, 0) + 2 * sm + np.roll(sm, -1, 0)) / 4
        sm = (np.roll(sm, 1, 1) + 2 * sm + np.roll(sm, -1, 1)) / 4
    big = np.kron(sm, np.ones((f, f, 1), dtype=np.float32))
    pad = np.zeros_like(rgb)
    pad[:hh, :ww] = big
    rgb = rgb + bloom * 4 * pad
    # vignette
    yy, xx = np.mgrid[0:h, 0:w]
    r2 = ((xx - w / 2) / (w / 2)) ** 2 * 0.8 + ((yy - h / 2) / (h / 2)) ** 2 * 0.9
    rgb = rgb * (1 - vignette * np.clip(r2, 0, 1.2) ** 1.4)[..., None]
    # grain
    rng = np.random.default_rng(7)
    rgb = rgb + rng.normal(0, grain, (h, w, 1)).astype(np.float32)
    rgb = np.clip(rgb, 0, 1)
    out = bpy.data.images.new('post', w, h, alpha=False, float_buffer=False)
    out.colorspace_settings.name = 'Non-Color'
    res = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=2)
    out.pixels.foreach_set(res.astype(np.float32).ravel())
    out.file_format = 'JPEG' if final.lower().endswith(('.jpg', '.jpeg')) else 'WEBP'
    sc = bpy.context.scene
    out.filepath_raw = final
    try:
        out.save(quality=quality)
    except TypeError:
        out.save()
    print('POSTED', final)
