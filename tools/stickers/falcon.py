O='#2A170B'
sil = ('M66 64C78 36 116 22 142 44C160 60 156 86 166 108C178 136 192 156 188 186L58 186C50 160 54 134 70 116C68 110 66 106 66 102'
       'C62 106 52 108 46 104C40 100 36 106 32 114C26 106 25 96 29 88C35 72 50 64 66 64Z')
def p(d, fill, stroke=O, w=3, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def flat(d, fill, extra=''): return f'<path d="{d}" fill="{fill}" {extra}/>'
def line(d, c, w): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
s = []
# ظل الستيكر وإطاره الأبيض
s.append(flat(sil, '#000', 'transform="translate(0 7)" opacity=".28" stroke="#000" stroke-width="16" stroke-linejoin="round"'))
s.append(p(sil, '#FFF6E6', '#FFF6E6', 16))
# الرأس والظهر
s.append(p(sil, '#7A4A26'))
s.append(flat('M134 38C162 58 154 86 166 108C178 136 192 156 188 186L152 186C162 156 150 130 142 108C134 86 148 62 134 38Z', '#52301A'))
# ريش الجناح
for d, c in [('M128 96C150 108 164 132 164 164C146 150 132 126 128 96Z', '#9A6434'), ('M150 112C172 128 182 152 180 182C166 166 154 140 150 112Z', '#8A5830'),
             ('M122 122C144 136 154 158 152 184C136 170 126 148 122 122Z', '#A8713D')]:
    s.append(p(d, c, O, 2.2))
for d in ['M133 108C146 122 154 136 158 152', 'M155 124C165 138 172 152 175 168', 'M128 134C138 146 144 158 147 172']:
    s.append(line(d, '#E0AE6A', 2))
# الصدر
chest = 'M70 116C94 116 114 130 126 150C136 166 138 176 136 186L58 186C50 160 54 134 70 116Z'
s.append(p(chest, '#F9E9C6'))
s.append(flat('M108 130C128 150 137 168 135 185L116 185C123 166 120 148 108 130Z', '#E5CB95'))
for x, y, k in [(76,136,1),(96,140,1.05),(114,152,.9),(66,152,.9),(86,156,1.1),(106,166,1),(74,170,.9),(94,172,1),(120,170,.7)]:
    s.append(flat(f'M{x} {y-6*k}C{x+5*k} {y-1*k} {x+4*k} {y+6*k} {x} {y+7*k}C{x-4*k} {y+6*k} {x-5*k} {y-1*k} {x} {y-6*k}Z', '#7A4A26'))
# الخد الأبيض وشارب الصقر
s.append(flat('M68 82C86 70 116 76 118 96C120 118 100 132 80 120C70 110 66 96 68 82Z', '#FFF9EA'))
s.append(flat('M110 86C122 102 110 124 92 126C108 118 114 102 110 86Z', '#EBD7AC'))
s.append(p('M78 80C94 82 104 94 100 110C98 120 94 128 90 134C90 120 84 108 78 100C74 92 74 84 78 80Z', '#32200F', O, 2))
# قبعة الرأس الغامقة
s.append(p('M66 64C78 36 116 22 142 44C154 55 156 72 150 88L140 80L140 94L128 80C118 74 106 74 98 76C88 78 78 82 74 84C68 80 64 72 66 64Z', '#432815'))
s.append(line('M92 40C110 32 128 36 139 48', '#8C5C36', 5)); s.append(line('M144 58C148 66 148 72 146 78', '#8C5C36', 4))
s.append(line('M104 33C112 31 118 32 122 34', '#C08A55', 2.5))
# الشمع (قاعدة المنقار)
s.append(p('M66 63C76 64 83 73 82 83C78 91 70 92 62 91C55 83 57 71 66 63Z', '#FFC53D'))
s.append(flat('M62 91C70 92 78 91 82 83C80 90 74 96 64 96Z', '#D9920F'))
s.append(f'<ellipse cx="67" cy="76" rx="3.6" ry="2.6" transform="rotate(-25 67 76)" fill="{O}"/>')
# المنقار المعقوف
s.append(p('M64 66C47 64 31 74 28 90C25 101 27 108 32 115C36 104 43 98 53 97C59 96 63 93 65 90C58 83 58 73 64 66Z', '#A7B2C6'))
s.append(flat('M28 90C25 101 27 108 32 115C35 106 40 101 46 98C38 97 32 95 28 90Z', '#2B2F40'))
s.append(flat('M32 95C42 98 54 96 65 90C60 95 56 97 50 98C42 99 36 100 32 106Z', '#6F7B93'))
s.append(line('M36 82C41 74 49 70 57 70', '#FFFFFF', 3.4))
s.append(p('M45 100C53 97 60 95 65 92C68 101 62 107 54 107C50 107 47 104 45 100Z', '#6A748B', O, 2.4))
# العين والحاجب
s.append(f'<circle cx="95" cy="66" r="13.5" fill="#FFC53D" stroke="{O}" stroke-width="3"/><circle cx="94" cy="67" r="9" fill="#180C05"/>')
s.append('<circle cx="90.5" cy="64.5" r="3.2" fill="#fff"/><circle cx="98" cy="71" r="1.5" fill="#fff"/>')
s.append(p('M73 56C87 44 108 48 120 65C108 60 94 57 80 63C76 62 73 60 73 56Z', '#24130A', O, 2))
s.append(line('M80 82C90 86 102 82 108 74', '#E0AE6A', 2.4))
# طوق سدو أحمر وذهبي
s.append(p('M54 172C82 180 140 180 186 170L188 186L58 186C57 182 55 177 54 172Z', '#C4222C', O, 2.6))
for x in range(66, 182, 18):
    s.append(flat(f'M{x} 180l6 -4.5l6 4.5l-6 4.5z', '#FFC53D' if (x//18) % 2 else '#FFF6E6'))
s.append(line('M55 172C82 180 140 180 186 170', '#FFC53D', 3))
open('assets/icons/shabbah/sticker/duel.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 8 200 200">{"".join(s)}</svg>')
