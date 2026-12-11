"""Evidence close-ups for THE VERDICT. One scene per run:
   Blender --background --python evidence_set.py -- <scene> <out.png> [preview]
   scenes: docs, phone, cctv, contract, box
Korean text is real (Apple SD Gothic Neo), so the sheets and screens read like actual exhibits.
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *

args = argv()
SCENE = args[0]
OUT = args[1]
PREVIEW = 'preview' in args
sc = reset()
world('#0f151c', 0.10)

# ---------------------------------------------------------------- shared materials
desk = wood('desk', '#34281f', '#4b3b2d', grain=(0.6, 26, 26), rough=0.3, bump=0.1)
manila = mat('manila', '#a89a7a', 0.85)
manila_dk = mat('manila_dk', '#8b7e62', 0.85)
brass = mat('brass', '#b8975e', 0.3, 1.0)
yellow = mat('marker', '#c3a047', 0.5)
ink = mat('ink', '#1d2227', 0.6)
black = mat('black', '#14171a', 0.4)
redink = mat('redink', '#a2433d', 0.65)
tape = mat('tape', '#9c4c45', 0.5)
label = mat('label', '#e4e0d2', 0.8)
bagglass = glass('bag', '#eef3f2', 0.12, 1.02)
wood_dk = wood('wood_dk', '#3e2e22', '#55402f', rough=0.4)
bgm = mat('bgwall', '#18242b', 0.9)


def paper_mat(name, base='#dcd6c6'):
    m = bpy.data.materials.new(name)
    nt, b = _principled(m)
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 420
    n.inputs['Detail'].default_value = 3
    mp = tex_mapping(nt, (1, 1, 1))
    nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
    r = ramp(nt, base, '#cfc8b6')
    nt.links.new(n.outputs['Fac'], r.inputs['Fac'])
    nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.05
    nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


from common import _principled  # noqa: E402


def stage(lamp_xy=(-0.42, 0.30), lamp_power=34):
    plane('desk', 0, 0, 0, 3, 2, desk)
    plane('wall', 0, 1.4, 0.6, 3, 1.4, bgm, rot=(math.pi / 2, 0, 0))
    lx, ly = lamp_xy
    cyl('lbase', lx, ly, 0.01, 0.07, 0.02, brass, verts=40)
    cyl('larm1', lx, ly, 0.17, 0.008, 0.32, brass, verts=16)
    cyl('larm2', lx + 0.08, ly - 0.02, 0.33, 0.008, 0.2, brass, rot=(0, 1.15, 0), verts=16)
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.075, radius2=0.025, depth=0.11,
                                    location=(lx + 0.17, ly - 0.04, 0.34), rotation=(0, math.radians(35), 0))
    sh = bpy.context.active_object
    assign(sh, mat('shade', '#2c5a4a', 0.4, 0.3))
    bpy.ops.object.shade_smooth()
    sphere('bulb', lx + 0.2, ly - 0.045, 0.31, 0.022, mat('bulbm', '#fff0cc', 0.5, emit='#ffd9a0', emit_strength=40))
    sp = bpy.data.lights.new('spot', 'SPOT')
    sp.energy = lamp_power
    sp.color = srgb('#ffd9a0')[:3]
    sp.spot_size = math.radians(75)
    sp.spot_blend = 0.75
    sp.shadow_soft_size = 0.03
    so = bpy.data.objects.new('spot', sp)
    bpy.context.collection.objects.link(so)
    so.location = (lx + 0.2, ly - 0.045, 0.30)
    aim(so, (0.02, 0.0, 0.0))
    area('fill', 0.5, -0.6, 0.5, 0.8, 0.5, 12, '#9db6c8', look_at=(0, 0, 0))
    for i, (x, z) in enumerate(((-0.9, 0.45), (-0.55, 0.62), (0.25, 0.55), (0.75, 0.7), (1.05, 0.4))):
        sphere('bk%d' % i, x, 1.3, z, 0.03, mat('bk%d' % i, '#ffe1b0', 0.5, emit='#ffd39a', emit_strength=60))


def root(name, x, y, z, ang):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    o.rotation_euler = (0, 0, ang)
    return o


def on(parent, o, x, y, z=0.0):
    o.parent = parent
    o.location = (x, y, z)
    return o


def marker(x, y, ang, number):
    L, Wm, Hm = 0.095, 0.021, 0.036
    me = bpy.data.meshes.new('marker')
    verts = [(-L / 2, -Wm, 0), (-L / 2, Wm, 0), (-L / 2, 0, Hm), (L / 2, -Wm, 0), (L / 2, Wm, 0), (L / 2, 0, Hm)]
    faces = [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (0, 3, 5, 2), (1, 2, 5, 4)]
    me.from_pydata(verts, [], faces)
    me.update()
    mk = bpy.data.objects.new('marker', me)
    bpy.context.collection.objects.link(mk)
    mk.location = (x, y, 0.0)
    mk.rotation_euler = (0, 0, ang)
    me.materials.append(yellow)
    bevel(mk, 0.001, 2)
    th = math.atan2(Hm, Wm)
    t = txt('num', str(number), 0, -Wm * 0.5 - 0.0007, Hm * 0.5, 0.026, black, rot=(th, 0, 0), align='CENTER', extrude=0.0006)
    t.parent = mk
    return mk


def folder(cx=0.0, cy=0.0):
    box('cover_l', cx - 0.265, cx - 0.005, cy - 0.15, cy + 0.15, 0.001, 0.004, manila, bev=0.001)
    box('cover_r', cx + 0.005, cx + 0.265, cy - 0.15, cy + 0.15, 0.001, 0.004, manila, bev=0.001)
    box('tab', cx - 0.265, cx - 0.18, cy + 0.15, cy + 0.172, 0.001, 0.004, manila_dk, bev=0.001)


def stamp_ring(parent, x, y, z, text='증 제3호'):
    t1 = torus('stamp', 0, 0, 0, 0.026, 0.0016, redink)
    t2 = torus('stamp2', 0, 0, 0, 0.019, 0.001, redink)
    on(parent, t1, x, y, z)
    on(parent, t2, x, y, z)
    on(parent, txt('stxt', text, 0, 0, 0, 0.0075, redink, align='CENTER'), x, y, z + 0.0004)


# ================================================================ scenes
def scene_docs():
    stage()
    folder()
    P = paper_mat('paper')
    # right sheet: checklist
    r = root('chk', 0.12, -0.01, 0.006, -0.045)
    on(r, plane('chk_p', 0, 0, 0, 0.2, 0.27, P), 0, 0)
    on(r, txt('t', '현장 안전 점검표', 0, 0.112, 0.0006, 0.0125, ink, align='CENTER'), 0, 0.112, 0.0006)
    on(r, txt('s', '점검일 2026. 3. 1.   점검자 김수경', 0, 0.093, 0.0006, 0.0060, ink, align='CENTER'), 0, 0.093, 0.0006)
    rows = [('1', '안전모 · 안전대 착용', '적합'), ('2', '추락 방호망 설치', '적합'), ('3', '비계 작업발판 고정', '적합'),
            ('4', '전기 임시배선 상태', '적합'), ('5', '굴착면 경사 · 흙막이', '적합'), ('14', '흙막이 지보공 간격', '적합 (수정)'),
            ('15', '굴착부 배수 상태', '적합'), ('16', '작업 전 안전교육 기록', '적합')]
    for i, (n, name, res) in enumerate(rows):
        yy = 0.066 - i * 0.0205
        on(r, box('ln%d' % i, -0.09, 0.09, 0, 0.0004, 0, 0.0003, mat('ln', '#8f8a7c', 0.9), bev=0), 0, yy - 0.0085, 0.0005)
        on(r, txt('n%d' % i, n, 0, 0, 0, 0.0062, ink, align='RIGHT'), -0.07, yy, 0.0007)
        on(r, txt('r%d' % i, name, 0, 0, 0, 0.0062, ink), -0.06, yy, 0.0007)
        on(r, txt('v%d' % i, res, 0, 0, 0, 0.0062, redink if '수정' in res else ink, align='RIGHT'), 0.09, yy, 0.0007)
    hy = 0.066 - 5 * 0.0205
    for (x0, x1, y0, y1) in ((-0.095, 0.095, hy - 0.0095, hy - 0.0085), (-0.095, 0.095, hy + 0.0085, hy + 0.0095),
                             (-0.095, -0.0945, hy - 0.0095, hy + 0.0095), (0.0945, 0.095, hy - 0.0095, hy + 0.0095)):
        on(r, box('hl', x0, x1, y0, y1, 0, 0.0004, redink, bev=0), 0, 0, 0.0007)
    on(r, txt('note', '14:18 수정 흔적', 0, 0, 0, 0.0052, redink), 0.012, hy - 0.016, 0.0007)
    # left sheet: expert report
    l = root('rep', -0.13, 0.0, 0.006, 0.03)
    on(l, plane('rep_p', 0, 0, 0, 0.2, 0.27, P), 0, 0)
    on(l, txt('rt', '감  정  서', 0, 0, 0, 0.014, ink, align='CENTER'), 0, 0.108, 0.0006)
    body = ['1. 감정 대상: 현장 점검표 최종본', '2. 감정 사항: 항목 14 수정 시각 및 방법', '3. 감정 결과',
            '   점검표 임시 저장(12:05) 시 항목 14는', '   부적합으로 기재되어 있었고, 14:18에', '   적합으로 변경된 기록이 확인됨.',
            '4. 의견', '   변경 경위는 이 감정만으로는', '   판단하기 어려움.']
    for i, ln in enumerate(body):
        on(l, txt('b%d' % i, ln, 0, 0, 0, 0.0058, ink), -0.088, 0.078 - i * 0.0185, 0.0007)
    # loose page + stamp
    lo = root('loose', 0.045, 0.03, 0.0095, 0.1)
    on(lo, plane('loose_p', 0, 0, 0, 0.17, 0.23, P), 0, 0)
    on(lo, txt('lt', '증거 목록', 0, 0, 0, 0.011, ink, align='CENTER'), 0, 0.09, 0.0006)
    for i, ln in enumerate(['증 제1호  현장 사진', '증 제2호  작업 일지', '증 제3호  점검표 최종본', '증 제4호  감정서']):
        on(lo, txt('li%d' % i, ln, 0, 0, 0, 0.0062, ink), -0.07, 0.06 - i * 0.02, 0.0007)
    stamp_ring(lo, 0.05, -0.06, 0.0007)
    marker(-0.015, -0.155, 0.1, 3)
    # pen + magnifier
    cyl('pen', -0.29, -0.07, 0.007, 0.005, 0.15, black, rot=(0, math.pi / 2, 0.4), verts=24)
    torus('mag', 0.27, -0.12, 0.012, 0.045, 0.0035, brass, rot=(0.15, 0, 0))
    lens = cyl('lens', 0.27, -0.12, 0.012, 0.043, 0.002, glass('lens', '#f2f8fa', 0.02, 1.0), rot=(0.15, 0, 0), verts=48)
    cyl('mag_h', 0.335, -0.18, 0.012, 0.006, 0.1, wood_dk, rot=(1.5708 + 0.15, 0, 0.62), verts=16)
    camera((0.02, -0.46, 0.56), (0.02, -0.02, 0.0), lens=44, dof_focus=(-0.015, -0.155, 0.018), fstop=3.0)


def scene_phone():
    stage(lamp_xy=(-0.42, 0.34), lamp_power=24)
    folder(-0.12, 0.08)
    P = paper_mat('paper')
    s = root('note', -0.16, 0.09, 0.006, 0.05)
    on(s, plane('np', 0, 0, 0, 0.19, 0.25, P), 0, 0)
    on(s, txt('nt', '메신저 대화 캡처 대조표', 0, 0, 0, 0.0095, ink, align='CENTER'), 0, 0.1, 0.0006)
    for i, ln in enumerate(['원본 기기  피해자 휴대전화', '확보  경찰 압수 · 포렌식', '비교  제출 캡처 ↔ 원본 대화', '확인할 점  누락된 대화']):
        on(s, txt('nl%d' % i, ln, 0, 0, 0, 0.0057, ink), -0.078, 0.065 - i * 0.02, 0.0007)
    # evidence bag + phone
    PX, PY, ANG = 0.12, -0.03, 0.12
    bagr = root('bagroot', PX, PY, 0.0, ANG)
    on(bagr, box('bag', -0.085, 0.085, -0.13, 0.13, 0.0015, 0.0045, bagglass, bev=0.0008), 0, 0, 0)
    on(bagr, box('seal', -0.085, 0.085, 0.092, 0.108, 0.0046, 0.0052, tape, bev=0), 0, 0, 0)
    on(bagr, box('lab', -0.04, 0.03, 0.098, 0.106, 0.0053, 0.0057, label, bev=0), 0, 0, 0)
    ph = root('phone', 0, -0.012, 0.0, 0.0)
    ph.parent = bagr
    on(ph, box('body', -0.04, 0.04, -0.082, 0.082, 0.003, 0.011, mat('phone', '#262b31', 0.28, 0.6), bev=0.005), 0, 0)
    on(ph, box('glass', -0.0375, 0.0375, -0.0795, 0.0795, 0.0111, 0.0114, mat('scr', '#101722', 0.05, emit='#18202c', emit_strength=1.0), bev=0.003), 0, 0)
    chat = mat('chat_in', '#e9edf0', 0.5, emit='#e9edf0', emit_strength=1.4)
    chat_me = mat('chat_me', '#f1d667', 0.5, emit='#f1d667', emit_strength=1.4)
    hdr = mat('hdr', '#2c3a4a', 0.5, emit='#2c3a4a', emit_strength=1.0)
    z = 0.0116
    on(ph, box('hdr', -0.0375, 0.0375, 0.067, 0.0795, z, z + 0.0002, hdr, bev=0), 0, 0)
    on(ph, txt('who', '동아리 단톡방 (23)', 0, 0, 0, 0.0036, mat('wt', '#f0f4f6', 0.5, emit='#f0f4f6', emit_strength=2.0), align='CENTER'), 0, 0.0733, z + 0.0004)
    msgs = [(False, 0.052, '운영비 영수증은 왜 없어요?'), (True, 0.03, '단톡에서 이럴 일 아니다.'),
            (True, 0.0195, '따로 얘기해'), (False, -0.002, '공개적으로 물어본 이유는'), (False, -0.0125, '투명해야 하니까요'),
            (True, -0.034, '너 그거 후회한다'), (False, -0.056, '(삭제된 메시지입니다)')]
    for me_, yy, t in msgs:
        w = 0.0072 * len(t) * 0.5 + 0.01
        x0 = (0.0345 - w) if me_ else -0.0345
        on(ph, box('bub', x0, x0 + w, yy - 0.0058, yy + 0.0058, z, z + 0.0004, chat_me if me_ else chat, bev=0.0015), 0, 0)
        on(ph, txt('bt', t, 0, 0, 0, 0.0036, ink, align='LEFT'), x0 + 0.0035, yy, z + 0.0008)
    marker(0.31, -0.115, -0.25, 5)
    camera((0.1, -0.31, 0.44), (0.12, -0.03, 0.0), lens=50, dof_focus=(PX, PY, 0.011), fstop=4.0)


def scene_cctv():
    stage(lamp_xy=(-0.46, 0.4), lamp_power=10)
    # laptop
    base = box('lbase', -0.16, 0.16, -0.12, 0.10, 0.0, 0.012, mat('lap', '#2a2f34', 0.35, 0.8), bev=0.004)
    box('keys', -0.145, 0.145, -0.1, 0.02, 0.012, 0.0135, mat('keys', '#181b1f', 0.5), bev=0.001)
    box('pad', -0.04, 0.04, 0.035, 0.085, 0.012, 0.0125, mat('pad', '#22262b', 0.4), bev=0.001)
    hinge = root('hinge', 0, 0.10, 0.012, 0)
    hinge.rotation_euler = (math.radians(-14), 0, 0)   # lid leans back, screen faces the camera
    on(hinge, box('lid', -0.16, 0.16, 0, 0.004, 0, 0.215, mat('lid', '#2a2f34', 0.35, 0.8), bev=0.004), 0, 0)
    scr = mat('lscr', '#0b1014', 0.1, emit='#0b1014', emit_strength=1.0)
    on(hinge, box('lscreen', -0.152, 0.152, -0.0006, 0.0, 0.006, 0.207, scr, bev=0), 0, 0)
    # 2x2 feeds on the screen (screen faces -Y in lid space; we place thin boxes just in front of it)
    feeds = [('CAM 01 정문', '#17323a', 0.2), ('CAM 02 복도', '#1d2f3a', 0.35), ('CAM 03 사무실', '#2a2a22', 0.1), ('CAM 04 주차장', '#14222c', 0.28)]
    for i, (nm, col, hot) in enumerate(feeds):
        cx = -0.075 + (i % 2) * 0.15
        cz = 0.155 - (i // 2) * 0.095
        fm = mat('feed%d' % i, col, 0.5, emit=col, emit_strength=1.6)
        on(hinge, box('feed%d' % i, cx - 0.069, cx + 0.069, -0.0012, -0.0006, cz - 0.0435, cz + 0.0435, fm, bev=0), 0, 0)
        # a bright doorway / light in each feed + a figure in cam 02
        gl = mat('gl%d' % i, '#cfd8d0', 0.5, emit='#cfe0d8', emit_strength=1.2 + hot * 2)
        on(hinge, box('door%d' % i, cx + 0.02, cx + 0.05, -0.0016, -0.0012, cz - 0.03, cz + 0.02, gl, bev=0), 0, 0)
        wt = mat('wtt', '#e6efe9', 0.5, emit='#e6efe9', emit_strength=3.0)
        t = txt('cam%d' % i, nm, 0, 0, 0, 0.0036, wt)
        t.rotation_euler = (math.radians(90), 0, 0)
        t.parent = hinge
        t.location = (cx - 0.065, -0.0018, cz + 0.037)
        t2 = txt('ts%d' % i, '2026-03-01 21:1%d:08' % (2 + i % 2), 0, 0, 0, 0.0030, wt)
        t2.rotation_euler = (math.radians(90), 0, 0)
        t2.parent = hinge
        t2.location = (cx - 0.065, -0.0018, cz - 0.039)
        if i == 1:
            fig = mat('fig', '#0a0d10', 0.8)
            c = cyl('fig_body', 0, 0, 0, 0.0065, 0.03, fig, verts=16)
            c.rotation_euler = (math.radians(90), 0, 0)
            c.parent = hinge
            c.location = (cx - 0.02, -0.0016, cz - 0.008)
            hd = sphere('fig_head', 0, 0, 0, 0.0058, fig)
            hd.parent = hinge
            hd.location = (cx - 0.02, -0.0016, cz + 0.012)
    # light from the screen
    area('screenlight', 0, -0.05, 0.14, 0.28, 0.2, 5.5, '#b9d4e0', look_at=(0, -0.18, 0.0))
    # notepad + pen + marker
    P = paper_mat('paper')
    np_ = root('pad', 0.27, -0.08, 0.002, 0.25)
    on(np_, plane('padp', 0, 0, 0, 0.12, 0.17, P), 0, 0)
    for i, ln in enumerate(['21:12 경보', '21:30 정전 3분', '21:52 수동 개방', '→ 40분 공백']):
        on(np_, txt('pl%d' % i, ln, 0, 0, 0, 0.0075, ink if i < 3 else redink), -0.05, 0.055 - i * 0.022, 0.0007)
    marker(-0.26, -0.1, 0.35, 6)
    camera((0.02, -0.5, 0.26), (0.0, 0.05, 0.1), lens=40, dof_focus=(0.0, 0.1, 0.1), fstop=4.0)


def scene_contract():
    stage(lamp_xy=(-0.42, 0.30), lamp_power=34)
    P = paper_mat('paper', '#e0dac9')
    c = root('contract', -0.05, 0.02, 0.0015, 0.035)
    on(c, plane('cp', 0, 0, 0, 0.21, 0.297, P), 0, 0)
    on(c, txt('ct', '강 연 계 약 서', 0, 0, 0, 0.016, ink, align='CENTER'), 0, 0.125, 0.0006)
    cl = ['제1조 (목적) 갑은 을에게 안전 강연을 의뢰하고,', '        을은 이를 성실히 수행한다.',
          '제2조 (일시) 2026년 4월 25일 14:00 ~ 16:00', '제3조 (보수) 금 4,000,000원 (부가세 별도)',
          '제4조 (지급) 강연 종료 후 7일 이내 현금 지급', '제5조 (기타) 본 계약은 서면으로 변경한다.']
    for i, ln in enumerate(cl):
        on(c, txt('cl%d' % i, ln, 0, 0, 0, 0.0066, ink), -0.092, 0.092 - i * 0.0185, 0.0007)
    on(c, txt('dt', '2026년 4월 22일', 0, 0, 0, 0.0070, ink, align='CENTER'), 0, -0.012, 0.0007)
    on(c, txt('ga', '갑  (주)한결건설 대표 박 상 호', 0, 0, 0, 0.0070, ink), -0.092, -0.04, 0.0007)
    on(c, txt('eul', '을  김 수 경', 0, 0, 0, 0.0070, ink), -0.092, -0.07, 0.0007)
    # signature: a hand-drawn curve
    cu = bpy.data.curves.new('sig', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = 0.0003
    sp = cu.splines.new('BEZIER')
    pts = [(-0.012, -0.073), (-0.006, -0.062), (0.0, -0.078), (0.008, -0.064), (0.016, -0.074), (0.026, -0.066), (0.04, -0.076)]
    sp.bezier_points.add(len(pts) - 1)
    for p_, (x, y) in zip(sp.bezier_points, pts):
        p_.co = (x, y, 0.0008)
        p_.handle_left_type = p_.handle_right_type = 'AUTO'
    so = bpy.data.objects.new('sig', cu)
    bpy.context.collection.objects.link(so)
    so.parent = c
    cu.materials.append(mat('sigink', '#1b2a4a', 0.4))
    # seal impressions
    for (x, y) in ((0.078, -0.036), (0.058, -0.07)):
        on(c, torus('seal', 0, 0, 0, 0.0095, 0.0009, redink), x, y, 0.0008)
        on(c, txt('sealt', '인' if y < -0.05 else '직', 0, 0, 0, 0.0075, redink, align='CENTER'), x, y, 0.0009)
    # seal holder + red ink pad
    cyl('seal_h', 0.2, 0.06, 0.03, 0.012, 0.06, wood_dk, verts=32)
    cyl('seal_b', 0.2, 0.06, 0.003, 0.014, 0.006, mat('sealbase', '#8e3a35', 0.4), verts=32)
    box('padbox', 0.15, 0.25, -0.05, 0.0, 0.0, 0.016, mat('padbox', '#2b2f33', 0.4, 0.5), bev=0.004)
    box('padink', 0.153, 0.247, -0.047, -0.003, 0.0165, 0.0172, redink, bev=0.001)
    # envelope with cash peeking out
    env = root('env', 0.19, 0.17, 0.0015, -0.35)
    on(env, box('envb', -0.11, 0.11, -0.055, 0.055, 0, 0.004, mat('env', '#b9ad8c', 0.85), bev=0.001), 0, 0)
    for k in range(3):
        on(env, box('note%d' % k, -0.095 + k * 0.012, 0.05 + k * 0.012, 0.03, 0.085, 0.004 + k * 0.0004, 0.0046 + k * 0.0004,
                    mat('cash%d' % k, '#8b9c83' if k % 2 == 0 else '#9aa88c', 0.7), bev=0), 0, 0)
    on(env, txt('et', '₩ 50,000', 0, 0, 0, 0.007, mat('cashtxt', '#33403a', 0.7), align='CENTER'), -0.04, 0.056, 0.0058)
    marker(0.19, -0.12, -0.4, 7)
    cyl('pen', -0.28, -0.1, 0.008, 0.005, 0.15, black, rot=(0, math.pi / 2, 0.6), verts=24)
    camera((0.02, -0.5, 0.58), (0.0, 0.03, 0.0), lens=44, dof_focus=(-0.05, 0.02, 0.003), fstop=3.4)


def scene_box():
    stage(lamp_xy=(-0.46, 0.34), lamp_power=30)
    # open archive box with numbered bags + log sheet
    cb = mat('cardboard', '#9d8863', 0.9)
    box('bx_floor', -0.17, 0.17, -0.12, 0.12, 0.0, 0.004, cb, bev=0.001)
    box('bx_front', -0.17, 0.17, -0.12, -0.116, 0.0, 0.045, cb, bev=0.001)
    box('bx_left', -0.17, -0.166, -0.12, 0.12, 0.0, 0.1, cb, bev=0.001)
    box('bx_right', 0.166, 0.17, -0.12, 0.12, 0.0, 0.1, cb, bev=0.001)
    box('bx_back', -0.17, 0.17, 0.116, 0.12, 0.0, 0.1, cb, bev=0.001)
    on_label = root('bxl', 0, -0.1165, 0.05, 0)
    on(on_label, box('blab', -0.05, 0.05, -0.0005, 0.0, -0.025, 0.025, label, bev=0), 0, 0)
    t = txt('blt', '사건 2026고단 1234\n증거물 보관함 1/2', 0, 0, 0, 0.0075, ink, rot=(math.radians(90), 0, 0), align='CENTER')
    t.parent = on_label
    t.location = (0, -0.0012, 0.0)
    items = [(-0.11, 'key', '#8a9096'), (-0.035, 'usb', '#33414d'), (0.04, 'note', '#6a4a3a'), (0.115, 'disc', '#a9a9ad')]
    for i, (x, kind, col) in enumerate(items):
        bag = root('bagr%d' % i, x, 0.0, 0.004, 0.0)
        on(bag, box('bag%d' % i, -0.032, 0.032, -0.085, 0.085, 0.0, 0.07, bagglass, bev=0.0008), 0, 0)
        on(bag, box('seal%d' % i, -0.032, 0.032, 0.062, 0.072, 0.0, 0.07, tape, bev=0), 0, 0)
        on(bag, box('tg%d' % i, -0.022, 0.022, -0.0875, -0.0865, 0.01, 0.045, label, bev=0), 0, 0)
        tt = txt('tgn%d' % i, str(i + 1), 0, 0, 0, 0.012, ink, rot=(math.radians(90), 0, 0), align='CENTER')
        tt.parent = bag
        tt.location = (0, -0.0885, 0.027)
        m = mat('it%d' % i, col, 0.35, 0.7 if kind in ('key', 'usb', 'disc') else 0.0)
        if kind == 'key':
            on(bag, cyl('k1', 0, 0, 0, 0.007, 0.002, m, rot=(math.radians(90), 0, 0)), 0, -0.01, 0.045)
            on(bag, box('k2', -0.003, 0.003, -0.01, 0.014, 0.036, 0.04, m, bev=0.001), 0, 0, 0)
        elif kind == 'usb':
            on(bag, box('u1', -0.009, 0.009, -0.03, 0.01, 0.03, 0.039, m, bev=0.002), 0, 0, 0)
            on(bag, box('u2', -0.006, 0.006, 0.01, 0.026, 0.031, 0.037, mat('tip', '#b9bec2', 0.25, 1.0), bev=0.001), 0, 0, 0)
        elif kind == 'note':
            on(bag, box('n1', -0.022, 0.022, -0.04, 0.03, 0.03, 0.04, m, bev=0.002), 0, 0, 0)
        else:
            on(bag, cyl('d1', 0, 0, 0, 0.025, 0.002, m, rot=(0, 0, 0)), 0, 0.0, 0.042)
    P = paper_mat('paper')
    lg = root('log', 0.22, -0.12, 0.002, 0.22)
    on(lg, plane('lgp', 0, 0, 0, 0.14, 0.2, P), 0, 0)
    on(lg, txt('lgt', '증거물 인수 · 인계 기록', 0, 0, 0, 0.0085, ink, align='CENTER'), 0, 0.085, 0.0006)
    for i, ln in enumerate(['1  열쇠      3. 2.  경찰 → 검찰', '2  USB 저장장치  3. 2.  경찰 → 검찰',
                            '3  수첩      3. 5.  검찰 → 법원', '4  디스크    3. 5.  검찰 → 법원']):
        on(lg, txt('lgl%d' % i, ln, 0, 0, 0, 0.0057, ink), -0.062, 0.055 - i * 0.02, 0.0007)
    area('boxtop', 0.0, -0.05, 0.45, 0.4, 0.3, 7, '#ffe6c0', look_at=(0, 0, 0.04))
    marker(-0.26, -0.12, 0.3, 8)
    cyl('pen', 0.30, 0.02, 0.008, 0.005, 0.15, black, rot=(0, math.pi / 2, -0.3), verts=24)
    camera((0.02, -0.56, 0.5), (0.0, 0.0, 0.03), lens=44, dof_focus=(0.0, -0.1, 0.05), fstop=3.6)


{'docs': scene_docs, 'phone': scene_phone, 'cctv': scene_cctv, 'contract': scene_contract, 'box': scene_box}[SCENE]()

if PREVIEW:
    render(OUT, 600, 450, 40)
else:
    render(OUT, 1200, 900, 128)
    post(OUT, OUT.rsplit('.', 1)[0] + '.jpg')
