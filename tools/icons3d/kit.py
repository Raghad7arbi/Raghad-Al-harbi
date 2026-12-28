"""أدوات مشتركة لرسم أيقونات شبّة المجسّمة في Blender (pip install bpy).
المشهد: X يمين، Z فوق، والكاميرا من قدّام (اتجاه -Y). كل أيقونة داخل مربع من -1 إلى 1."""
import bpy, math, random
from mathutils import Vector

def lin(c):
    c = c.lstrip('#')
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(f(int(c[i:i+2], 16) / 255) for i in (0, 2, 4)) + (1,)

_mats = {}
def mat(color, rough=0.38, metal=0.0, coat=0.3, emit=0.0, alpha=1.0):
    key = (color, rough, metal, coat, emit, alpha)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.15
    b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = lin(color); b.inputs['Emission Strength'].default_value = emit
    _mats[key] = m
    return m
GOLD = lambda: mat('#FFBE3D', rough=0.22, metal=0.92, coat=0.2)

def _finish(o, m, smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def _link(name, me):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def ball(loc, scale, m, rot=(0, 0, 0), sub=5):
    import bmesh
    me = bpy.data.meshes.new('s'); bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0); bm.to_mesh(me); bm.free()
    o = _link('s', me)
    o.location = loc; o.scale = scale if isinstance(scale, (tuple, list)) else (scale,) * 3
    o.rotation_euler = [math.radians(a) for a in rot]
    return _finish(o, m)

def box(loc, size, m, bevel=0.08, rot=(0, 0, 0)):
    import bmesh
    me = bpy.data.meshes.new('b'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=min(bevel, min(size) * 0.49), segments=6, profile=0.5, affect='EDGES')
    bm.to_mesh(me); bm.free()
    o = _link('b', me); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    return _finish(o, m)

def torus(loc, R, r, m, rot=(0, 0, 0), sx=1.0, sy=1.0):
    n, k = 96, 16
    vs = [((R + r * math.cos(2*math.pi*j/k)) * math.cos(2*math.pi*i/n) * sx, (R + r * math.cos(2*math.pi*j/k)) * math.sin(2*math.pi*i/n) * sy, r * math.sin(2*math.pi*j/k)) for i in range(n) for j in range(k)]
    fs = [(i*k+j, ((i+1)%n)*k+j, ((i+1)%n)*k+(j+1)%k, i*k+(j+1)%k) for i in range(n) for j in range(k)]
    me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], fs); me.update()
    o = _link('t', me); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    return _finish(o, m)

def catmull(pts, steps=8, closed=True):
    P = [Vector(p) for p in pts]; n = len(P); out = []
    segs = n if closed else n - 1
    for i in range(segs):
        p0, p1, p2, p3 = (P[(i-1) % n], P[i], P[(i+1) % n], P[(i+2) % n]) if closed else (P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, n-1)])
        for s in range(steps):
            t = s / steps
            out.append(0.5 * ((2*p1) + (-p0+p2)*t + (2*p0-5*p1+4*p2-p3)*t*t + (-p0+3*p1-3*p2+p3)*t*t*t))
    if not closed: out.append(P[-1])
    return out

def lathe(profile, m, loc=(0, 0, 0), seg=72, smoothen=True, rot=(0, 0, 0), sy=1.0):
    """profile: نقاط (نصف القطر، الارتفاع) من تحت لفوق"""
    pts = catmull(profile, 6, closed=False) if smoothen else [Vector(p) for p in profile]
    vs, fs = [], []
    for p in pts:
        for i in range(seg):
            a = 2*math.pi*i/seg; vs.append((max(p.x, 0.0001)*math.cos(a), max(p.x, 0.0001)*math.sin(a)*sy, p.y))
    for j in range(len(pts)-1):
        for i in range(seg):
            fs.append((j*seg+i, j*seg+(i+1)%seg, (j+1)*seg+(i+1)%seg, (j+1)*seg+i))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.update()
    o = _link('l', me); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    return _finish(o, m)

def tube(pts, r, m, radii=None, caps=True):
    """خط منحني مدوّر. radii: معامل السماكة لكل نقطة"""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = True
    P = catmull(pts, 12, closed=False)
    sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
    rad = []
    for i, p in enumerate(P):
        sp.points[i].co = (p.x, p.y, p.z, 1)
        if radii:
            t = i / (len(P)-1) * (len(radii)-1); a = int(min(t, len(radii)-2)); f = t - a
            w = radii[a]*(1-f) + radii[a+1]*f
        else: w = 1.0
        sp.points[i].radius = w; rad.append(w)
    o = _link('c', cu); cu.materials.append(m)
    if caps:
        for i in (0, -1):
            if r*rad[i] > 0.004: ball(tuple(P[i]), r*rad[i], m, sub=3)
    return o

def puffy(pts, y, depth, m, bevel=0.06, smooth=True, steps=8):
    """شكل مسطّح (نقاط x,z) ينفخ لمجسّم بحواف مدوّرة. y: عمق المركز (السالب أقرب للكاميرا)"""
    P = catmull([(x, z, 0) for x, z in pts], steps) if smooth else [Vector((x, z, 0)) for x, z in pts]
    n = len(P)
    vs = [(p.x, y - depth/2, p.y) for p in P] + [(p.x, y + depth/2, p.y) for p in P]
    fs = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))] + [(i, i+n, (i+1) % n + n, (i+1) % n) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); me.update()
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = _link('p', me); me.materials.append(m)
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = min(bevel, depth*0.48); md.segments = 6; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(50)
    for p in me.polygons: p.use_smooth = True
    md2 = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); md2.keep_sharp = False
    return o

# ---------- ملامح الوجه ----------
def eye(x, y, z, r, look=(0, 0), tilt=0):
    ball((x, y, z), (r, r*0.55, r*1.08), mat('#FFFFFF', rough=0.15, coat=0.8))
    ix, iz = x + look[0]*r*0.32, z + look[1]*r*0.32
    ball((ix, y - r*0.42, iz), (r*0.56, r*0.3, r*0.6), mat('#24140E', rough=0.08, coat=1))
    ball((ix + r*0.2, y - r*0.72, iz + r*0.24), r*0.16, mat('#FFFFFF', emit=1.2))
def happy_eye(x, y, z, w, m=None):
    tube([(x-w, y, z-w*0.35), (x, y-w*0.15, z+w*0.45), (x+w, y, z-w*0.35)], w*0.24, m or mat('#24140E', rough=0.25))
def smile(x, y, z, w, m=None, depth=0.45):
    tube([(x-w, y, z+w*depth*0.6), (x, y-0.02, z-w*depth*0.4), (x+w, y, z+w*depth*0.6)], w*0.13, m or mat('#24140E', rough=0.25))
def open_mouth(x, y, z, w, h):
    pts = [(x-w, z), (x-w*0.5, z+h*0.08), (x+w*0.5, z+h*0.08), (x+w, z), (x+w*0.62, z-h*0.72), (x, z-h), (x-w*0.62, z-h*0.72)]
    puffy(pts, y, 0.06, mat('#5A1024', rough=0.35), bevel=0.025)
    ball((x, y-0.035, z-h*0.68), (w*0.48, 0.03, h*0.24), mat('#FF6B81', rough=0.35))
def blush(x, y, z, r):
    ball((x, y, z), (r, r*0.18, r*0.62), mat('#FF5E7A', rough=0.6, coat=0, alpha=0.55))

# ---------- المشهد والرندر ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear()

def render(path, size=512, samples=48, scale=2.3, elev=7):
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = scale
    co = _link('cam', cam); a = math.radians(elev)
    co.location = (0, -8*math.cos(a), 8*math.sin(a)); co.rotation_euler = (math.radians(90) - a, 0, 0); sc.camera = co
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); rng = nt.nodes.new('ShaderNodeMapRange'); ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], rng.inputs['Value'])
    rng.inputs['From Min'].default_value = -1; rng.inputs['From Max'].default_value = 1
    nt.links.new(rng.outputs['Result'], ramp.inputs['Fac'])
    els = ramp.color_ramp.elements
    els[0].position = 0.15; els[0].color = (0.10, 0.06, 0.10, 1); els[1].position = 0.95; els[1].color = (1.0, 0.98, 0.95, 1)
    mid = els.new(0.52); mid.color = (0.45, 0.40, 0.46, 1)
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.75
    def area(loc, energy, size, color=(1, 1, 1)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = energy; l.size = size; l.color = color
        o = _link('l', l); o.location = loc
        o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-3.2, -4.0, 3.2), 150, 3.0, (1.0, 0.96, 0.9))     # الضوء الرئيسي
    area((3.6, 1.8, 1.6), 170, 1.6, (1.0, 0.62, 0.3))       # حافة دافية مثل ضو النار
    area((-3.0, 2.2, -0.5), 90, 1.6, (0.45, 0.55, 1.0))     # حافة ليلية
    area((2.6, -4.0, -1.2), 35, 3.0)
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 5; sc.cycles.transparent_max_bounces = 8
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x = sc.render.resolution_y = size
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
