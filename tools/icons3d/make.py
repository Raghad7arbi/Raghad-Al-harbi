"""يرسم أيقونات شبّة المجسّمة: python make.py <مجلد الإخراج> [أسماء الأيقونات...]"""
import sys, os, math, random
from kit import *

def group(fn, loc=(0, 0, 0), roll=0, s=1.0):
    before = set(bpy.context.scene.collection.objects)
    fn()
    e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in set(bpy.context.scene.collection.objects) - before - {e}:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (0, math.radians(roll), 0); e.scale = (s, s, s)

SKIN = '#EDB580'

def dallah():
    g = GOLD(); dark = mat('#B9770E', rough=0.3, metal=0.9)
    lathe([(0, -.98), (.44, -.98), (.5, -.93), (.40, -.86), (.58, -.66), (.65, -.44), (.52, -.22), (.29, -.02), (.27, .10), (.37, .27), (.41, .37), (.43, .40), (.33, .52), (.19, .62), (.07, .68), (.045, .75), (.05, .82), (.10, .87), (.05, .92), (0, .99)], g)
    for z, R, r in [(-.87, .42, .035), (-.78, .475, .016), (.02, .30, .035), (.38, .415, .032)]: torus((0, 0, z), R, r, dark)
    for i in range(-6, 7):
        a = math.radians(i*13 - 90)
        ball((math.cos(a)*.575, math.sin(a)*.575, -.70), (.028, .028, .045), mat('#D8343B' if i % 2 else '#12996A', rough=0.1, coat=1), sub=3)
    tube([(-.14, 0, .02), (-.46, 0, .10), (-.74, 0, .30), (-.90, 0, .55), (-1.0, 0, .84)], .15, g, radii=[1.15, 1.0, .7, .42, .08])
    tube([(.28, 0, .30), (.66, 0, .40), (.90, 0, .12), (.80, 0, -.24), (.52, 0, -.40)], .07, g)
    eye(-.20, -.57, -.24, .12, look=(.3, -.2)); happy_eye(.21, -.57, -.23, .10)
    open_mouth(0, -.645, -.43, .12, .13); blush(-.35, -.55, -.42, .085); blush(.35, -.55, -.42, .085)

def whois():
    def hand():
        sk = mat(SKIN, rough=0.42, coat=0.25)
        tube([(.20, 0, .24), (-.40, 0, .25), (-.86, 0, .25)], .165, sk, radii=[1.12, 1.0, .9])
        ball((-.80, -.135, .29), (.085, .035, .062), mat('#FFE3D3', rough=0.15, coat=0.9))
        box((.26, .06, -.10), (.66, .40, .80), sk, bevel=.19)
        for z, x0, r in [(-.03, -.24, .14), (-.28, -.20, .135), (-.51, -.10, .12)]:
            tube([(x0, -.10, z), (x0 + .26, -.13, z - .01), (.36, -.08, z)], r, sk)
        tube([(.46, -.06, .10), (.24, -.22, .40), (-.02, -.23, .44), (-.20, -.20, .41)], .14, sk, radii=[1.3, 1.12, 1.0, .88])
        white = mat('#FBFBFF', rough=0.55, coat=0.1)
        box((.74, .03, -.10), (.34, .56, .92), white, bevel=.10)
        box((1.02, .03, -.10), (.34, .50, .82), mat('#E9EAF4', rough=0.6), bevel=.14)
        ball((.73, -.27, -.10), (.075, .045, .075), GOLD())
    group(hand, loc=(-.04, 0, -.04), roll=10, s=.95)
    for x, z, r in [(-.82, .72, .13), (-.52, .92, .08), (-.98, -.22, .075)]: star(x, -.2, z, r, mat('#FFC83D', rough=0.2, emit=0.55))

def star(x, y, z, r, m, n=4):
    pts = [(x + (r if i % 2 == 0 else r*.36)*math.sin(i*math.pi/n), z + (r if i % 2 == 0 else r*.36)*math.cos(i*math.pi/n)) for i in range(2*n)]
    puffy(pts, y, r*.55, m, bevel=r*.16, smooth=False)

def duel():
    # ميدالية زمردية بإطار ذهبي، وفيها صقر حرّ بجانب وجهه
    circle = lambda R, n=48: [(R*math.cos(2*math.pi*i/n), R*math.sin(2*math.pi*i/n)) for i in range(n)]
    puffy(circle(.99), .42, .18, mat('#0B4434', rough=0.3, coat=0.7), bevel=.05, steps=2)
    torus((0, .34, 0), 1.0, .075, GOLD(), rot=(90, 0, 0))
    torus((0, .31, 0), .86, .014, GOLD(), rot=(90, 0, 0))
    cream = mat('#F6E6C6', rough=0.6, coat=0.1); white = mat('#FFF8E8', rough=0.55, coat=0.15)
    brown = mat('#5B3A22', rough=0.38, coat=0.45); dark = mat('#241610', rough=0.32, coat=0.55); mid = mat('#8A5C33', rough=0.45, coat=0.3)
    def bird():
        puffy([(-.40, -.02), (-.50, -.42), (-.42, -.80), (-.10, -1.00), (.40, -.98), (.68, -.70), (.66, -.22), (.50, .20), (.16, .34), (-.22, .24)], .02, .42, cream, bevel=.18)
        puffy([(.14, .46), (.52, .34), (.78, -.04), (.90, -.52), (.72, -.88), (.46, -.94), (.56, -.52), (.36, -.20), (.14, .04)], -.08, .40, brown, bevel=.17)
        for k, (a, b, c) in enumerate([((.30, .24), (.66, -.14), (.76, -.62)), ((.24, .10), (.52, -.24), (.66, -.76)), ((.44, .28), (.74, -.10), (.84, -.46))]):
            tube([(a[0], -.29, a[1]), (b[0], -.31, b[1]), (c[0], -.27, c[1])], .022, mid, radii=[.5, 1.0, .1])
        for row, (z, xs) in enumerate([(-.36, [-.24, -.02, .20]), (-.54, [-.34, -.13, .09, .31]), (-.72, [-.26, -.04, .18, .38]), (-.87, [-.10, .12, .32])]):
            for x in xs:
                puffy([(x, z + .075), (x + .034, z + .01), (x + .022, z - .045), (x, z - .06), (x - .022, z - .045), (x - .034, z + .01)], -.205, .045, mid, bevel=.015)
        puffy([(-.46, .50), (-.34, .74), (-.06, .86), (.26, .80), (.50, .58), (.58, .28), (.50, .02), (.30, -.08), (.16, .16), (-.12, .20), (-.42, .20)], -.14, .48, dark, bevel=.21)
        puffy([(-.44, .22), (-.16, .26), (.10, .14), (.16, -.14), (-.02, -.34), (-.28, -.24), (-.42, .02)], -.26, .22, white, bevel=.10)
        puffy([(-.20, .40), (.02, .36), (.04, .14), (-.02, -.12), (-.09, -.20), (-.15, -.02), (-.17, .20)], -.37, .09, dark, bevel=.035)
        yellow = mat('#F4B01C', rough=0.28, coat=0.6)
        puffy([(-.55, .52), (-.42, .57), (-.34, .43), (-.40, .26), (-.55, .25), (-.60, .39)], -.31, .22, yellow, bevel=.09)
        puffy([(-.54, .53), (-.72, .50), (-.88, .37), (-.95, .17), (-.91, -.02), (-.83, .08), (-.74, .21), (-.62, .26), (-.52, .26)], -.31, .22, mat('#9AA3B2', rough=0.22, coat=0.8), bevel=.085)
        puffy([(-.84, .38), (-.95, .18), (-.91, -.03), (-.84, .08), (-.81, .22), (-.78, .32)], -.34, .22, mat('#1C1B22', rough=0.15, coat=1), bevel=.07)
        puffy([(-.68, .21), (-.52, .22), (-.40, .20), (-.46, .08), (-.62, .07), (-.71, .11)], -.26, .16, mat('#4A4F5C', rough=0.3, coat=0.6), bevel=.05)
        ball((-.56, -.445, .44), (.030, .016, .020), dark, sub=3)
        ball((-.14, -.40, .48), (.155, .075, .155), yellow)
        ball((-.15, -.455, .48), (.108, .05, .108), mat('#140B06', rough=0.04, coat=1))
        ball((-.19, -.505, .525), .030, mat('#FFFFFF', emit=1.5)); ball((-.11, -.505, .44), .012, mat('#FFFFFF', emit=1.0))
        tube([(-.38, -.42, .60), (-.18, -.47, .67), (.04, -.43, .63), (.22, -.40, .50)], .048, dark, radii=[.6, 1.0, .85, .1])
    group(bird, loc=(.02, -.05, .02), s=1.0)

def checker(scale=8.5, base='#F7F3EE', line='#C4222C'):
    m = bpy.data.materials.new('shemagh'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], sep.inputs[0])
    def math_(op, a, b2=None):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate([a, b2]):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    x, z = sep.outputs['X'], sep.outputs['Z']
    stripe = lambda u: math_('LESS_THAN', math_('FRACT', math_('MULTIPLY', u, scale)), 0.26)
    mask = math_('MAXIMUM', stripe(math_('ADD', x, z)), stripe(math_('SUBTRACT', x, z)))
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    nt.links.new(mask, mix.inputs['Factor']); mix.inputs['A'].default_value = lin(base); mix.inputs['B'].default_value = lin(line)
    nt.links.new(mix.outputs['Result'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.6
    return m

def outsider():
    sh = checker(); sk = mat(SKIN, rough=0.45); hair = mat('#35211A', rough=0.55, coat=0.1); black = mat('#17121A', rough=0.4, coat=0.4)
    puffy([(-.50, .56), (0, .74), (.50, .56), (.74, -.10), (.96, -.72), (.4, -.86), (-.4, -.86), (-.96, -.72), (-.74, -.10)], .34, .30, sh, bevel=.13)
    ball((0, 0, -.06), (.50, .44, .62), sk)
    puffy([(-.45, -.12), (-.34, -.30), (-.16, -.33), (0, -.29), (.16, -.33), (.34, -.30), (.45, -.12), (.38, -.50), (.18, -.70), (0, -.73), (-.18, -.70), (-.38, -.50)], -.30, .22, hair, bevel=.10)
    lathe([(.585, .22), (.575, .42), (.47, .63), (.26, .75), (0, .79)], sh, sy=.90)
    torus((0, -.01, .26), .575, .030, sh, sy=.90)
    for s in (-1, 1):
        puffy([(s*.50, .36), (s*.66, .0), (s*.80, -.44), (s*.98, -.80), (s*.62, -.97), (s*.45, -.62), (s*.46, -.10), (s*.42, .22)], -.08, .30, sh, bevel=.13)
    for z, R in [(.43, .60), (.55, .545)]: torus((0, .0, z), R, .052, black, sy=.90, rot=(-5, 0, 0))
    eye(-.19, -.42, .04, .11, look=(.95, 0)); eye(.19, -.42, .04, .11, look=(.95, 0))
    tube([(-.32, -.46, .17), (-.20, -.50, .18), (-.07, -.48, .14)], .032, hair)
    tube([(.07, -.48, .19), (.20, -.50, .27), (.33, -.45, .22)], .032, hair)
    ball((.02, -.45, -.12), (.075, .085, .11), mat('#E2A571', rough=0.45))
    tube([(-.11, -.475, -.41), (.03, -.485, -.43), (.16, -.46, -.36)], .022, mat('#8A2E36', rough=0.35))
    g = GOLD(); torus((.50, -.78, -.42), .25, .048, g, rot=(90, 0, 0))
    ball((.50, -.77, -.42), (.235, .022, .235), mat('#BDE8FF', rough=0.02, alpha=0.35, coat=1))
    tube([(.68, -.78, -.60), (.90, -.78, -.86)], .065, mat('#7A4A1A', rough=0.3, coat=0.7))
    ball((.42, -.81, -.33), (.05, .01, .028), mat('#FFFFFF', emit=0.9), rot=(0, -35, 0))

def trivia():
    pink = mat('#FF8FB4', rough=0.33, coat=0.55)
    blobs = [(-.34, .04, .30, .36), (.34, .04, .30, .36), (-.52, .0, -.02, .34), (.52, .0, -.02, .34), (-.16, .06, .46, .32), (.16, .06, .46, .32),
             (-.36, -.04, -.26, .34), (.36, -.04, -.26, .34), (0, -.06, -.16, .46), (0, .04, .18, .50), (-.14, .0, -.44, .26), (.14, .0, -.44, .26)]
    for x, y, z, r in blobs: ball((x, y, z - .08), (r, r*.95, r), pink, sub=4)
    objs = [o for o in bpy.context.scene.collection.objects if o.type == 'MESH']
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); brain = bpy.context.view_layer.objects.active
    md = brain.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = .025; md.use_smooth_shade = True
    sm = brain.modifiers.new('s', 'SMOOTH'); sm.iterations = 6; sm.factor = .7
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromObject(brain, bpy.context.evaluated_depsgraph_get())
    mw = brain.matrix_world; inv = mw.inverted()
    def surf(x, z, lift=.0):
        hit, n, _, _ = tree.ray_cast(inv @ Vector((x, -4, z)), inv.to_3x3() @ Vector((0, 1, 0)))
        if hit is None: return (x, -.3, z)
        p = mw @ hit; return (p.x, p.y - lift, p.z)
    fold = mat('#F4739F', rough=0.35, coat=0.5)
    def gyrus(pts, r=.030): tube([surf(x, z, .004) for x, z in pts], r, fold, radii=[.5] + [1]*(len(pts)-2) + [.5])
    gyrus([(0, .66), (-.04, .52), (.03, .40), (-.02, .28), (.01, .18)], .034)
    for s in (-1, 1):
        gyrus([(s*.14, .50), (s*.27, .43), (s*.24, .31), (s*.37, .26)])
        gyrus([(s*.46, .44), (s*.56, .32), (s*.48, .22), (s*.60, .12), (s*.74, .10)])
        gyrus([(s*.70, -.12), (s*.58, -.17), (s*.63, -.30), (s*.50, -.36)])
        gyrus([(s*.18, -.50), (s*.30, -.55), (s*.40, -.48)])
    black = mat('#17121A', rough=0.4, coat=0.4)
    for z, R in [(.47, .52), (.59, .44)]: torus((0, .03, z), R, .052, black, sy=.95, rot=(-6, 0, 0))
    g = GOLD()
    for x in (-.24, .24):
        px, py, pz = surf(x, -.05); eye(x, py - .02, pz, .125, look=(0, -.1))
        torus((x, py - .12, pz), .185, .026, g, rot=(90, 0, 0))
    y0 = surf(0, -.05)[1]
    tube([(-.065, y0 - .16, -.02), (0, y0 - .18, .02), (.065, y0 - .16, -.02)], .022, g)
    open_mouth(0, surf(0, -.34)[1] - .03, -.30, .13, .14)
    blush(-.47, surf(-.47, -.24)[1] - .01, -.24, .09); blush(.47, surf(.47, -.24)[1] - .01, -.24, .09)

def bomb():
    navy = mat('#34306B', rough=0.16, coat=0.9, metal=0.25)
    ball((-.08, 0, -.14), .74, navy)
    steel = mat('#B9BED6', rough=0.25, metal=0.9)
    lathe([(0, -.14), (.20, -.14), (.22, -.11), (.22, .11), (.20, .14), (0, .14)], steel, loc=(.30, 0, .52), smoothen=False, rot=(0, 34, 0))
    tube([(.37, 0, .64), (.45, 0, .84), (.62, 0, .86), (.72, -.02, .74)], .042, mat('#E7C27A', rough=0.6))
    star(.74, -.12, .72, .27, mat('#FFC83D', rough=0.3, emit=1.0), n=8); ball((.74, -.22, .72), .09, mat('#FF6A2B', emit=1.6))
    torus((-.08, 0, -.60), .585, .036, mat('#D8343B', rough=0.35, coat=0.5))
    for i in range(-4, 5):
        a = math.radians(i*17 - 90)
        ball((-.08 + math.cos(a)*.625, math.sin(a)*.625, -.60), (.032, .032, .032), mat('#FFF1D6', rough=0.3), sub=3)
    eye(-.30, -.70, -.06, .165, look=(0, .35)); eye(.14, -.70, -.06, .165, look=(0, .35))
    brow = mat('#0F0D26', rough=0.3)
    tube([(-.48, -.66, .15), (-.32, -.72, .20), (-.16, -.71, .27)], .034, brow); tube([(.00, -.71, .27), (.16, -.72, .20), (.32, -.66, .15)], .034, brow)
    ball((-.08, -.70, -.36), (.115, .06, .10), mat('#5A1024', rough=0.3))
    blush(-.50, -.60, -.30, .10); blush(.34, -.62, -.30, .10)
    lathe([(0, -.17), (.085, -.13), (.11, -.05), (.08, .04), (.035, .12), (0, .19)], mat('#7FD4FF', rough=0.05, coat=1), loc=(-.76, -.45, .34), rot=(0, -24, 0))

def charades():
    outline = [(-.52, .52), (0, .62), (.52, .52), (.52, .0), (.34, -.42), (0, -.62), (-.34, -.42), (-.52, .0)]
    def sad():
        puffy(outline, .0, .34, mat('#4FB9F5', rough=0.18, coat=0.8), bevel=.16)
        d = mat('#0E3352', rough=0.25)
        for x in (-.22, .22): tube([(x-.11, -.20, .17), (x, -.21, .10), (x+.11, -.20, .17)], .032, d)
        tube([(-.22, -.20, -.30), (0, -.22, -.17), (.22, -.20, -.30)], .04, d)
    def happy():
        puffy(outline, .0, .36, mat('#FFBE3D', rough=0.2, metal=0.75, coat=0.6), bevel=.17)
        d = mat('#3A1D05', rough=0.3)
        happy_eye(-.23, -.21, .17, .13, d); happy_eye(.23, -.21, .17, .13, d)
        open_mouth(0, -.20, -.06, .30, .36)
        blush(-.36, -.20, -.02, .09); blush(.36, -.20, -.02, .09)
    group(sad, loc=(.36, .38, .24), roll=17, s=.95)
    group(happy, loc=(-.22, -.12, -.16), roll=-11, s=1.12)

def taboo():
    ball((0, 0, 0), (.90, .82, .90), mat('#FFC531', rough=0.25, coat=0.6))
    eye(-.29, -.76, .18, .19, look=(0, -.15)); eye(.29, -.76, .18, .19, look=(0, -.15))
    brow = mat('#6B3A06', rough=0.35)
    tube([(-.48, -.70, .46), (-.30, -.73, .55), (-.12, -.77, .50)], .035, brow); tube([(.12, -.77, .50), (.30, -.73, .55), (.48, -.70, .46)], .035, brow)
    steel = mat('#D5D9EC', rough=0.2, metal=0.95)
    path = [(-.56, -.66, -.27), (-.28, -.80, -.34), (0, -.83, -.36), (.28, -.80, -.34), (.50, -.70, -.29)]
    tube(path, .034, mat('#7A4A06', rough=0.35))
    for i, p in enumerate(catmull(path, 3, closed=False)):
        box((p.x, p.y - .025, p.z + (.035 if i % 2 else -.035)), (.055, .06, .11), steel, bevel=.018)
    torus((.56, -.76, -.33), .065, .024, steel, rot=(90, 0, 0))
    box((.58, -.78, -.50), (.12, .06, .24), steel, bevel=.028, rot=(0, -8, 0))
    blush(-.60, -.63, -.08, .12); blush(.60, -.63, -.08, .12)

ICONS = {f.__name__: f for f in [trivia, outsider, charades, dallah, taboo, bomb, whois, duel]}

if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2:] or list(ICONS)
    os.makedirs(out, exist_ok=True)
    for n in names:
        reset(); random.seed(1); ICONS[n](); render(os.path.join(out, n + '.png'), scale=2.32); print('done', n, flush=True)
