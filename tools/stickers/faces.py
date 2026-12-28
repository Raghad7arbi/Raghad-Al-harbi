"""شخصيات اللاعبين بأسلوب الستيكر. تشغيل من جذر المستودع: python3 tools/stickers/faces.py && node tools/stickers/fit-faces.js"""
import os, math
exec(open('tools/stickers/rest.py', encoding='utf-8').read().split('# ---------- ألعاب ----------')[0].replace("os.path.dirname(__file__)", "'tools/stickers'"))
OUT = 'assets/icons/faces'
RED = '<pattern id="s" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#FFFDF8"/><path d="M0 5H10M5 0V10" stroke="#C4222C" stroke-width="2.2"/></pattern>'
S1, S2, S3 = '#F2BC8A', '#E5A870', '#C98B5A'
def ghutra(cx, top, w, bottom, fill='#FFFDF8'):
    return p(f'M{cx} {top}C{cx-w*.78} {top} {cx-w*.86} {top+52} {cx-w*.84} {top+84}C{cx-w*.86} {bottom-44} {cx-w*.94} {bottom-20} {cx-w} {bottom-6}C{cx-w*.76} {bottom+6} {cx-w*.56} {bottom} {cx-w*.46} {bottom-10}'
             f'H{cx+w*.46}C{cx+w*.56} {bottom} {cx+w*.76} {bottom+6} {cx+w} {bottom-6}C{cx+w*.94} {bottom-20} {cx+w*.86} {bottom-44} {cx+w*.84} {top+84}C{cx+w*.86} {top+52} {cx+w*.78} {top} {cx} {top}Z', fill)
def head(skin): return c(100, 108, 56, skin, 3.4)
def face(y=104, big=True):
    return eye(80, y, 11, 1, 0) + eye(120, y, 11, 1, 0) + mouth(100, y+24, 14 if big else 11, 16 if big else 12) + blush(64, y+22) + blush(136, y+22)
BODY = lambda col: p('M36 196C40 164 64 152 100 152S160 164 164 196Z', col)

# ولد بشماغ
a = ghutra(100, 18, 84, 186, 'url(#s)') + BODY('#FFFDF8') + head(S1) + face() + agal(100, 46, 52)
sticker('shmagh', a, RED)
# رجّال بغترة وشنب
a = ghutra(100, 18, 84, 186) + BODY('#F4F1EA') + head(S2) + face() + p('M76 118C86 108 96 112 100 116C104 112 114 108 124 118C114 122 106 120 100 119C94 120 86 122 76 118Z', '#2F1B10', 2.2) + agal(100, 46, 52)
sticker('ghutra', a)
# بنت بشيلة
def sheila(col, trim):
    return p('M100 22C50 22 34 68 34 116C34 152 24 176 14 188C44 200 70 190 76 180H124C130 190 156 200 186 188C176 176 166 152 166 116C166 68 150 22 100 22Z', col) + l('M100 34C62 34 48 72 48 116C48 148 42 168 34 182M100 34C138 34 152 72 152 116C152 148 158 168 166 182', trim, 5, 'stroke-dasharray="2 9"')
a = sheila('#6C4CE6', '#FFC23A') + head(S1) + p('M46 96C54 62 78 52 100 52S146 62 154 96C136 76 122 72 112 74C96 88 70 94 46 96Z', '#3B2112') + face(108) + l('M68 101L62 96M132 101L138 96', O, 3)
sticker('sheila', a)
# بنت بضفاير
braid = lambda x, d: ''.join(f'<ellipse cx="{x+d*(i%2)*5}" cy="{128+i*17}" rx="{15-i*1.5}" ry="13" fill="#3B2112" stroke="{O}" stroke-width="3"/>' for i in range(4)) + c(x+d*3, 194, 8, '#FF6F9A', 2.6)
a = braid(42, -1) + braid(158, 1) + head(S2) + p('M42 108C34 50 70 34 100 34S166 50 158 108C150 78 128 70 116 66C98 90 66 92 42 108Z', '#3B2112') + face(108) + p('M128 40l18 -10v24zM128 40l-18 -10v24z', '#FF6F9A', 2.6) + c(128, 42, 6, '#FFC23A', 2.4)
sticker('dafair', a)
# الجد
a = ghutra(100, 18, 84, 186) + head(S3) + l('M62 84Q76 74 90 84M110 84Q124 74 138 84', '#FFFFFF', 8) + arc_eye(78, 104, 10) + arc_eye(122, 104, 10)
a += p('M52 120C52 170 76 190 100 192C124 190 148 170 148 120C136 142 124 138 114 136C106 144 94 144 86 136C76 138 64 142 52 120Z', '#FFFFFF') + p('M74 132C84 118 96 122 100 128C104 122 116 118 126 132C114 138 106 134 100 132C94 134 86 138 74 132Z', '#FFFFFF', 2.4) + l('M90 148Q100 156 110 148', '#7A3A2A', 4) + blush(66, 122) + blush(134, 122) + agal(100, 46, 52)
sticker('jadd', a)
# الجدة
a = sheila('#2B2233', '#FFC23A') + head(S3) + p('M46 92C56 60 80 52 100 52S144 60 154 92C132 74 116 72 100 72S68 74 46 92Z', '#B9B6C8')
a += c(78, 106, 17, 'none', 4) + c(122, 106, 17, 'none', 4) + l('M95 106H105', O, 4) + arc_eye(78, 106, 8) + arc_eye(122, 106, 8) + mouth(100, 130, 13, 14) + blush(64, 130) + blush(136, 130) + l('M58 120L52 122M142 120L148 122', '#8A5530', 2.4)
sticker('jadda', a)
# الصغير بالطاقية
a = BODY('#7FD4FF') + c(44, 114, 13, S1, 3) + c(156, 114, 13, S1, 3) + head(S1) + p('M48 92C48 44 72 34 100 34S152 44 152 92C130 76 70 76 48 92Z', '#FFFDF8')
a += ''.join(c(x, y, 3.6, '#C9C4D6', 1.4) for x, y in [(72,62),(90,50),(110,50),(128,62),(100,68),(82,74),(118,74)]) + face(108) + l('M96 138h8v7h-8z', O, 2.4)
sticker('kid', a)
# الصقر
a = p('M100 30C52 30 34 70 36 112C38 160 62 192 100 192S162 160 164 112C166 70 148 30 100 30Z', '#8A5A2E') + p('M100 70C74 70 60 92 62 122C66 166 82 186 100 186S134 166 138 122C140 92 126 70 100 70Z', '#FFF0D2')
a += ''.join(l(f'M{x} {y}l6 9l6 -9', '#8A5A2E', 4) for x, y in [(80,152),(100,158),(120,150),(90,170),(110,172)]) + eye(74, 92, 17, 3, 0) + eye(126, 92, 17, -3, 0) + l('M52 70L90 78M148 70L110 78', '#3B2112', 6)
a += p('M84 108C92 100 108 100 116 108C118 128 110 140 98 146C104 132 96 128 84 108Z', '#FFC23A') + p('M98 146C106 138 112 130 114 118C118 134 110 146 98 146Z', '#4A4E69', 2)
sticker('saqr', a)
# الجمل
a = p('M62 196C58 168 60 150 70 136H130C140 150 142 168 138 196Z', '#D9A766') + p('M54 62C40 40 30 40 28 52C28 66 40 74 54 76ZM146 62C160 40 170 40 172 52C172 66 160 74 146 76Z', '#D9A766')
a += p('M100 32C68 32 52 58 54 92C55 108 60 116 58 128C54 154 74 172 100 172S146 154 142 128C140 116 145 108 146 92C148 58 132 32 100 32Z', '#E8BC7C') + p('M62 132C62 114 80 112 100 112S138 114 138 132C138 156 122 168 100 168S62 156 62 132Z', '#F6DDB2')
a += eye(78, 84, 13, 1, 0) + eye(122, 84, 13, 1, 0) + l('M64 70L58 62M76 66L74 57M136 70L142 62M124 66L126 57', O, 3.4) + l('M86 126l-6 8M114 126l6 8', O, 5) + mouth(100, 144, 14, 15) + blush(70, 108) + blush(130, 108) + band(176, 66, 134, sag=4, h=12)
sticker('jamal', a)
# الفنجال
a = l('M76 18Q64 32 76 46T76 66', '#D5D9EC', 7) + l('M124 18Q112 32 124 46T124 66', '#D5D9EC', 7)
a += p('M40 82H160C156 148 136 188 100 188S44 148 40 82Z', '#FFFDF8') + f('M140 84H158C154 142 138 176 114 186C138 160 150 122 140 84Z', '#DADDEE') + band(94, 46, 154, sag=0, h=13)
a += f'<ellipse cx="100" cy="82" rx="60" ry="12" fill="#C98F4A" stroke="{O}" stroke-width="3.4"/>' + eye(80, 134, 11, 1, 0) + eye(120, 134, 11, 1, 0) + mouth(100, 152, 13, 15) + blush(64, 152) + blush(136, 152)
sticker('finjan', a)
print('ok')
