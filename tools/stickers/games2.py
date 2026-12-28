"""رسمات ألعاب «بالملّي» و«٣ بخمس» و«على جبهتك» و«على موجتي؟».
تشغيل من جذر المستودع: python3 tools/stickers/games2.py"""
import math
exec(open('tools/stickers/rest.py', encoding='utf-8').read().split('# ---------- ألعاب ----------')[0].replace("os.path.dirname(__file__)", "'tools/stickers'"))
RED = '<pattern id="s" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#FFFDF8"/><path d="M0 5H10M5 0V10" stroke="#C4222C" stroke-width="2.2"/></pattern>'
def rr(x, y, w, h, r, fill, sw=4.5): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{O}" stroke-width="{sw}"/>'
def look(cx, cy, gap=22, r=11): return eye(cx-gap, cy, r, 1, 0) + eye(cx+gap, cy, r, -1, 0) + mouth(cx, cy+r+6, 13, 15) + blush(cx-gap-13, cy+r+9) + blush(cx+gap+13, cy+r+9)
def ghutra(cx, top, w, bottom, fill='url(#s)'):
    return p(f'M{cx} {top}C{cx-w*.78} {top} {cx-w*.86} {top+52} {cx-w*.84} {top+84}C{cx-w*.86} {bottom-44} {cx-w*.94} {bottom-20} {cx-w} {bottom-6}C{cx-w*.76} {bottom+6} {cx-w*.56} {bottom} {cx-w*.46} {bottom-10}'
             f'H{cx+w*.46}C{cx+w*.56} {bottom} {cx+w*.76} {bottom+6} {cx+w} {bottom-6}C{cx+w*.94} {bottom-20} {cx+w*.86} {bottom-44} {cx+w*.84} {top+84}C{cx+w*.86} {top+52} {cx+w*.78} {top} {cx} {top}Z', fill)

# بالملّي: ساعة إيقاف
a = rr(86, 8, 28, 24, 6, '#FF8A1F') + l('M154 50L170 34', O, 15) + c(100, 112, 76, '#7A55E8', 5) + c(100, 112, 60, '#FFF3D6', 4)
for i in range(12): a += l(f'M{100+50*math.sin(i*math.pi/6):.0f} {112-50*math.cos(i*math.pi/6):.0f}L{100+56*math.sin(i*math.pi/6):.0f} {112-56*math.cos(i*math.pi/6):.0f}', '#3A3F6E', 4)
a += look(100, 100, 21, 11) + l('M100 148L124 162', '#C4222C', 6) + agal(100, 42, 48, 15) + star(30, 46, 12) + star(176, 154, 10)
sticker('exact', a, RED)

# ٣ بخمس: ثلاث أصابع ورقم
a = ''.join(rr(x, y, 28, 92, 14, '#F2BC8A') for x, y in [(60, 24), (90, 12), (120, 24)])
a += p('M56 96H150V132C150 162 130 176 102 176C82 176 70 166 60 152L34 122C28 106 46 98 60 112Z', '#F2BC8A', 5)
a += rr(64, 166, 80, 26, 6, '#FFFDF8') + band(66, 174, 142, sag=0, h=12, step=14) + look(104, 122, 20, 10)
a += p('M154 26L132 72H150L140 108L184 56H164L176 26Z', '#FFC23A') + star(34, 50, 14)
sticker('three', a)

# على جبهتك: وجه والجوال على جبهته
a = ghutra(100, 12, 88, 190) + c(100, 120, 62, '#F2BC8A', 5) + agal(100, 46, 58)
a += rr(52, 62, 96, 52, 12, '#3A3F6E', 5) + rr(61, 69, 78, 38, 6, '#BFE9FF', 3) + l('M92 80Q94 74 102 75Q112 77 106 86L100 90V93', '#C4222C', 5) + c(100, 101, 3, '#C4222C', 1)
a += eye(78, 134, 12, 0, -3) + eye(122, 134, 12, 0, -3) + mouth(100, 152, 12, 14) + blush(58, 152) + blush(142, 152) + star(22, 40, 11) + star(182, 52, 9)
sticker('forehead', a, RED)

# على موجتي: عدّاد بمؤشر
def arc(a0, a1, fill):
    pt = lambda r, t: (100 - r*math.cos(t), 122 - r*math.sin(t))
    x0, y0 = pt(86, a0); x1, y1 = pt(86, a1); x2, y2 = pt(46, a1); x3, y3 = pt(46, a0)
    return p(f'M{x0:.1f} {y0:.1f}A86 86 0 0 1 {x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}A46 46 0 0 0 {x3:.1f} {y3:.1f}Z', fill, 4)
a = ''.join(arc(i*math.pi/5, (i+1)*math.pi/5, col) for i, col in enumerate(['#2F74E8', '#14A39A', '#FFC23A', '#FF8A1F', '#D9343F']))
a += rr(20, 118, 160, 66, 20, '#FFF3D6', 5) + l('M100 118L128 58', O, 11) + l('M100 118L128 58', '#FFFDF8', 4) + c(100, 118, 12, '#D9343F', 4)
a += look(100, 142, 26, 11) + band(34, 172, 166, sag=0, h=10, step=14) + agal(100, 24, 40, 13) + star(26, 40, 12) + star(176, 34, 10)
sticker('wave', a)
print('ok')
