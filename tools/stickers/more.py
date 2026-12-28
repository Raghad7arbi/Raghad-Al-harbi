O='#2A170B'; W='#FFF6E6'; S='assets/icons/shabbah/sticker'
import os; os.makedirs(S, exist_ok=True)
def p(d, fill, w=3, stroke=O, x=''): return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def f(d, fill, x=''): return f'<path d="{d}" fill="{fill}" {x}/>'
def l(d, c, w, x=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
def c(x, y, r, fill, w=0, stroke=O, x_=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{w}"' if w else '') + f' {x_}/>'
def star(x, y, r, fill='#FFC53D', w=2.4): return p(f'M{x} {y-r}Q{x+r*.16} {y-r*.16} {x+r} {y}Q{x+r*.16} {y+r*.16} {x} {y+r}Q{x-r*.16} {y+r*.16} {x-r} {y}Q{x-r*.16} {y-r*.16} {x} {y-r}Z', fill, w)
def eye(x, y, r, dx=0, dy=0): return c(x, y, r, '#fff', 2.4) + c(x+dx, y+dy, r*.6, '#180C05') + c(x+dx-r*.2, y+dy-r*.25, r*.22, '#fff') + c(x+dx+r*.25, y+dy+r*.2, r*.1, '#fff')
def blush(x, y): return f'<ellipse cx="{x}" cy="{y}" rx="8" ry="4.6" fill="#FF5E7A" opacity=".55"/>'
def mouth(x, y, w, h): return p(f'M{x-w} {y}Q{x} {y+2} {x+w} {y}Q{x+w*.8} {y+h} {x} {y+h}Q{x-w*.8} {y+h} {x-w} {y}Z', '#6A1428', 2.4) + f(f'M{x-w*.5} {y+h*.82}Q{x} {y+h*.4} {x+w*.5} {y+h*.82}Q{x} {y+h*1.04} {x-w*.5} {y+h*.82}Z', '#FF6F85')
def save(name, sil, body, defs='', box='0 0 200 200'):
    """sil: [(مسار، سماكة الخط إن كان خط مفتوح أو 0)]"""
    def layer(col, extra, x=''):
        return f'<g {x}>' + ''.join(f'<path d="{d}" fill="{col if not sw else "none"}" stroke="{col}" stroke-width="{sw+extra}" stroke-linejoin="round" stroke-linecap="round"/>' for d, sw in sil) + '</g>'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><defs>{defs}</defs>' + layer('#000', 16, 'transform="translate(0 7)" opacity=".28"') + layer(W, 16) + body + '</svg>'
    open(f'{S}/{name}.svg', 'w').write(svg)

# ---------- الدلّة ----------
body = 'M78 84C78 98 90 104 88 116C86 128 56 138 56 162C56 180 78 188 104 188C130 188 152 180 152 162C152 138 122 128 120 116C118 104 130 98 130 84Z'
lid = 'M78 80C80 58 96 52 104 42C112 52 128 58 130 80Z'
spout = 'M84 118C58 112 34 84 22 44C40 68 58 82 90 88Z'
handle = 'M126 94C170 76 184 130 140 160'
rim = 'M74 76H134Q140 82 134 90H74Q68 82 74 76Z'
foot = 'M76 184H132L142 196H66Z'
fin = 'M104 14L110 24L106 30V44H102V30L98 24Z'
d = l(handle, O, 19) + l(handle, '#E69A14', 13) + l('M132 90C160 84 172 112 156 138', '#FFE08A', 3.5)
d += p(spout, '#FFC23A') + f('M84 118C62 112 44 94 32 70C50 94 66 104 88 108Z', '#D4880E') + l('M34 62C46 76 60 84 80 92', '#FFE08A', 3)
d += p(foot, '#E69A14') + p(body, '#FFC23A')
d += f('M122 118C128 130 150 140 150 162C150 176 136 184 118 186C136 172 140 152 126 132C118 122 120 118 122 118Z', '#E08F10')
d += f('M84 122C76 132 62 142 62 160C62 168 66 174 70 176C66 158 72 140 90 126Z', '#FFE08A')
d += p(rim, '#E69A14') + f('M82 90C84 98 90 102 92 108L116 108C118 102 124 98 126 90Z', '#F0A81C') + p(lid, '#FFC23A')
d += f('M110 52C120 60 126 66 127 78L114 78C116 68 114 60 110 52Z', '#E08F10') + l('M86 72C89 62 94 58 100 53', '#FFE08A', 3.5)
d += p(fin, '#FFC23A', 2.6) + l('M80 100H128', O, 2.4)
# حزام سدو
d += f('M60 170C80 180 128 180 148 170L144 178C128 190 80 190 64 178Z', '#C4222C')
for i, x in enumerate(range(68, 144, 13)): d += f(f'M{x} {179 if 80<x<130 else 176}l5 -4l5 4l-5 4z', W if i % 2 else '#FFC23A')
d += l('M60 170C80 180 128 180 148 170', O, 2.4)
d += eye(89, 142, 10.5, 1.5, 0) + l('M110 143Q119 132 128 143', O, 4) + mouth(105, 154, 10, 13) + blush(73, 156) + blush(136, 156)
d += star(166, 46, 13) + star(150, 24, 7)
save('dallah', [(body, 0), (lid, 0), (spout, 0), (handle, 19), (rim, 0), (foot, 0), (fin, 0)], d, box='0 2 204 212')

# ---------- القنبلة ----------
ball = 'M92 48a68 68 0 1 0 0.1 0z'
cap = 'M118 50L134 30Q138 26 142 29L162 45Q166 49 163 53L148 73Z'
fuse = 'M150 38C154 14 176 12 180 32'
spark = 'M180 14L186 27L199 22L191 34L200 45L186 43L182 57L176 43L162 46L171 34L163 23L176 27Z'
defs = f'<clipPath id="b"><circle cx="92" cy="116" r="66"/></clipPath>'
d = l(fuse, O, 9) + l(fuse, '#E7C27A', 4.6)
d += p(cap, '#A9B0C8') + f('M141 33L160 47L150 62L156 42Z', '#7C839E') + l('M128 45L140 31', '#E8EBF6', 4)
d += c(92, 116, 67, '#453E8C')
d += '<g clip-path="url(#b)">' + f('M130 56C166 92 168 156 112 186C160 188 184 140 164 90Z', '#2B2660') + f('M20 154C60 172 124 172 164 154L164 170C124 190 60 190 20 170Z', '#C4222C')
for i, x in enumerate(range(34, 160, 17)): d += f(f'M{x} {167 if 60<x<124 else 163}l5.5 -5l5.5 5l-5.5 5z', W if i % 2 else '#FFC23A')
d += l('M20 154C60 172 124 172 164 154', '#FFC23A', 2.6) + '</g>'
d += c(92, 116, 67, 'none', 3.4) + l('M40 96C46 76 60 64 78 60', '#FFFFFF', 7, 'opacity=".75"') + c(36, 112, 3.6, '#fff', x_='opacity=".75"')
d += eye(69, 116, 15, 0, 4) + eye(111, 116, 15, 0, 4)
d += l('M50 100Q62 98 80 86', O, 5) + l('M130 100Q118 98 100 86', O, 5)
d += f'<ellipse cx="90" cy="146" rx="9" ry="10.5" fill="#6A1428" stroke="{O}" stroke-width="2.6"/>' + f('M84 151Q90 146 96 151Q90 158 84 151Z', '#FF6F85')
d += blush(47, 138) + blush(132, 138)
d += p('M24 56C24 56 10 76 14 84C18 92 32 90 33 81C34 73 24 56 24 56Z', '#7FD4FF', 2.6) + l('M19 79Q18 83 21 85', '#fff', 3)
d += p(spark, '#FFC53D', 2.6) + c(181, 35, 8, '#FF6A2B') + c(179, 33, 3, '#FFF1C2')
save('bomb', [(ball, 0), (cap, 0), (fuse, 9), (spark, 0)], d, defs, box='0 0 208 204')

# ---------- مين الدخيل؟ ----------
sh = 'M100 18C54 18 40 60 42 96C40 130 30 156 20 180C42 194 66 188 76 170L124 170C134 188 158 194 180 180C170 156 160 130 158 96C160 60 146 18 100 18Z'
pat = f'<pattern id="s" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="11" height="11" fill="#FFFDF8"/><path d="M0 5.5H11M5.5 0V11" stroke="#C4222C" stroke-width="2.4"/><path d="M5.5 3.2L7.8 5.5L5.5 7.8L3.2 5.5Z" fill="#C4222C"/></pattern>'
face = 'M66 76C80 62 120 62 134 76C137 120 124 158 100 160C76 158 63 120 66 76Z'
ring = 'M148 116a28 28 0 1 0 0.1 0z'; grip = 'M168 164L188 190'
d = p(sh, 'url(#s)')
d += f('M42 96C40 130 30 156 20 180C32 188 44 190 54 186C58 150 62 120 60 92Z', '#6B0F16', 'opacity=".22"') + f('M158 96C160 130 170 156 180 180C168 188 156 190 146 186C142 150 138 120 140 92Z', '#6B0F16', 'opacity=".3"')
d += p(face, '#EDB580') + f('M122 74C128 76 132 78 134 80C136 118 126 150 106 159C122 140 128 110 122 74Z', '#D99A66')
d += p('M67 108C70 146 84 162 100 162C116 162 130 146 133 108C128 128 118 130 112 128C106 134 94 134 88 128C82 130 72 128 67 108Z', '#2F1B10', 2.6)
d += p('M84 130C90 124 98 126 100 128C104 124 114 124 118 128C112 134 104 134 100 132C94 136 86 134 84 130Z', '#2F1B10', 2)
d += l('M92 142Q104 146 114 137', '#F2B0A0', 3.4)
d += eye(84, 100, 10.5, 4.4, 0) + eye(118, 100, 10.5, 4.4, 0) + f('M73 93Q84 87 96 93L96 96Q84 92 73 96Z', '#D99A66') + f('M106 93Q118 87 129 93L129 96Q118 92 106 96Z', '#D99A66')
d += l('M72 89Q84 86 97 90', '#2F1B10', 5.5) + l('M106 84Q118 74 131 82', '#2F1B10', 5.5)
d += l('M101 104Q106 118 99 121', '#C07E4C', 3)
d += p('M56 86C60 52 140 52 144 86C146 60 138 34 100 34C62 34 54 60 56 86Z', 'url(#s)', 2.6)
for y in (44, 57):
    band = f'M{56 if y>50 else 62} {y+6}Q100 {y-12} {144 if y>50 else 138} {y+6}'
    d += l(band, '#14101A', 10.5) + l(f'M76 {y-2}Q92 {y-6} 106 {y-4}', '#6A6478', 2.6)
d += l(grip, O, 17) + l(grip, '#8A5424', 11) + l('M170 164L184 182', '#C98A4A', 3)
d += c(148, 144, 27, '#BFE9FF', x_='opacity=".55"') + c(148, 144, 28, 'none', 11) + c(148, 144, 28, 'none', 6.5, '#FFC23A') + l('M132 136Q136 126 147 124', '#fff', 4.5)
save('outsider', [(sh, 0), (ring, 11), (grip, 17)], d, pat, box='2 4 204 212')

# ---------- مين فينا؟ (يد تأشّر) ----------
index = 'M32 72H112V100H32C22 100 16 93 16 86C16 79 22 72 32 72Z'
palm = 'M94 70C118 60 148 62 162 76V154C146 168 110 168 94 162Z'
def finger(x, y, h): return f'M{x+h/2} {y}H118V{y+h}H{x+h/2}C{x-2} {y+h} {x-2} {y} {x+h/2} {y}Z'
f1, f2, f3 = finger(62, 100, 23), finger(68, 123, 22), finger(76, 145, 19)
thumb = 'M152 82C142 56 116 44 90 50C76 54 76 72 92 73C108 71 120 76 126 90Z'
cuff = 'M156 66H180Q188 66 188 74V164Q188 172 180 172H156Q150 172 150 166V72Q150 66 156 66Z'
skin, shade, light = '#EFB884', '#D89762', '#FBD3A8'
d = p(palm, skin) + p(index, skin) + l('M34 78H92', light, 5) + f('M30 100C24 98 20 94 19 92C40 94 80 94 104 94V100Z', shade)
d += p('M22 79Q28 74 38 76Q40 83 34 87Q26 89 21 86Q19 82 22 79Z', '#FFE4D2', 2.2)
for fg, y, h, x in [(f1, 100, 23, 62), (f2, 123, 22, 68), (f3, 145, 19, 76)]:
    d += p(fg, skin) + f(f'M{x+6} {y+h-6}C{x+18} {y+h-2} 100 {y+h-4} 118 {y+h-6}V{y+h-1}H{x+10}Z', shade) + l(f'M{x+10} {y+6}H{x+28}', light, 3.6)
d += p(thumb, skin) + f('M92 73C108 71 120 76 126 90L132 88C124 70 108 64 92 66Z', shade) + l('M96 56Q118 52 136 66', light, 4.5)
d += l('M124 108Q134 122 128 140', shade, 3)
d += p(cuff, '#FFFFFF') + f('M172 68H180Q186 68 186 76V162Q186 170 178 170H168C176 140 178 100 172 68Z', '#D9DCEC') + l('M160 68V170', '#C4222C', 7) + l('M167 68V170', '#FFC23A', 2.4) + c(176, 122, 7.5, '#FFC23A', 2.6) + c(174, 120, 2.4, '#FFF1C2')
d += star(36, 40, 15) + star(64, 22, 8) + star(24, 136, 9)
save('whois', [(index, 0), (palm, 0), (f1, 0), (f2, 0), (f3, 0), (thumb, 0), (cuff, 0)], d, box='0 0 204 204')
print('ok')
