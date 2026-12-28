/* يبني صفحة المراجعة من بنك المحتوى + المحتوى اللي ينتظر الموافقة.
   node tools/content/build-review.js <ملف الإخراج> */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../..');
const out = process.argv[2];
if (!out) throw new Error('حدّدوا ملف الإخراج');

globalThis.SH = {}; globalThis.window = globalThis;
for (const f of ['trivia', 'quiz', 'words', 'social', 'trivia-2', 'quiz-2', 'words-2', 'social-2']) (0, eval)(fs.readFileSync(path.join(root, `assets/js/data/${f}.js`), 'utf8'));
const S = globalThis.SH;

/* محتوى رمضان الأساسي الموجود في season.js */
const base = { TRIVIA: { cats: [], q: {} }, CHARADES: [], OUTSIDER: [], WYR: [], WHOIS: [] };
const season = fs.readFileSync(path.join(root, 'assets/js/season.js'), 'utf8');
new Function('SH', 'location', 'document', season)(base, { search: '?season=ramadan' }, { documentElement: { classList: { add() {} } } });

const more = require('./pending-ramadan');
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const RELIGIOUS = /سورة|ليلة القدر|باب الجنة|زكاة|غزوة|فتح مكة|فُرض|القرآن|التراويح|الاعتكاف|دعاء|عمرة|الست|للصائم|أبواب|السنّة|الصيام|أفطر/;
const UNSURE = new Set(['ليوان', 'قفشة', 'ضحوية', 'تريك', 'مرودن', 'رزّة', 'مشتط', 'هرجة', 'من خلّى عادته قلّت…', 'الجايات أكثر من…', 'وش يسمّون تبادل أطباق الفطور بين الجيران؟', 'السوبيا الحجازية تنعمل من نقع وش؟']);
const LEVEL = ['', 'سهل', 'وسط', 'صعب'];

const items = (prefix, list, map) => {
  const all = list.map((x) => { const i = map(x); i.id = prefix + '-' + hash(i.t + (i.a || '')); i.tags = i.tags || []; if (UNSURE.has(i.key || i.t)) i.tags.unshift('تأكدي'); delete i.key; return i; });
  /* اللي يبي تأكيد يطلع أول */
  return all.sort((a, b) => Number(b.tags.includes('تأكدي')) - Number(a.tags.includes('تأكدي')));
};
const prov = (p) => ({ key: p[0], t: p[0], a: p[1], w: p.slice(2, 5), x: p[5] ? 'المعنى: ' + p[5] : '' });
const dial = (d) => ({ key: d[0], t: '«' + d[0] + '»', a: d[2], w: d.slice(3, 6), x: 'لهجة ' + d[1] + (d[6] ? ' · ' + d[6] : ''), });
const taboo = (t) => ({ key: t[0], t: t[0], w: t[1], wl: 'ممنوع تقول: ' });
const quiz = (q) => ({ t: q[1], a: q[2], w: q.slice(3, 6), x: q[6] || '', tags: [LEVEL[q[0]]].concat(RELIGIOUS.test(q[1]) ? ['ديني'] : []) });
const pair = (p) => ({ t: p[0] + '  ولا  ' + p[1] });
const text = (t) => ({ t });

const sections = [];
const add = (tab, key, name, kind, list, map) => sections.push({ tab, key: tab + '-' + key, name, kind, items: items(key, list, map) });

add('new', 'ram-quiz', 'رمضانيات', 'cards', base.TRIVIA.q.ramadan.concat(more.trivia), quiz);
add('new', 'dialects', 'وش معناها؟', 'cards', require('./pending-dialects'), dial);
add('new', 'proverbs', 'كمّل المثل', 'cards', require('./pending-proverbs'), prov);
add('new', 'taboo', 'لا تقولها', 'cards', require('./pending-taboo'), taboo);
add('new', 'ram-wyr', 'رمضان: لو خيّروك', 'cards', base.WYR.concat(more.wyr), pair);
add('new', 'ram-whois', 'رمضان: مين فينا', 'cards', base.WHOIS.concat(more.whois), text);
add('new', 'ram-charades', 'رمضان: بدون كلام', 'words', base.CHARADES[0][2].concat(more.charades), text);
add('new', 'ram-outsider', 'رمضان: الدخيل', 'words', base.OUTSIDER[0][3].concat(more.outsider), text);

S.TRIVIA.cats.forEach((c) => add('old', 'q-' + c[0], c[2], 'cards', S.TRIVIA.q[c[0]], quiz));
add('old', 'proverbs', 'كمّل المثل', 'cards', S.PROVERBS, prov);
add('old', 'dialects', 'وش معناها؟', 'cards', S.DIALECTS, dial);
add('old', 'taboo', 'لا تقولها', 'cards', S.TABOO, taboo);
add('old', 'wyr', 'لو خيّروك', 'cards', S.WYR, pair);
add('old', 'whois', 'مين فينا؟', 'cards', S.WHOIS, text);
add('old', 'charades', 'بدون كلام', 'words', S.CHARADES.flatMap((c) => c[2]), text);
add('old', 'outsider', 'مين الدخيل؟', 'words', S.OUTSIDER.flatMap((c) => c[3]), text);
add('new', 'three', '٣ بخمس', 'words', S.THREE, (t) => ({ t }));
add('new', 'wave', 'على موجتي؟', 'cards', S.WAVE, (w) => ({ t: w[0], a: w[1] }));
add('old', 'guess', 'كم تتوقع؟', 'cards', S.GUESS, (g) => ({ t: g[0], a: String(g[1]) + ' ' + (g[2] || '') }));
add('old', 'bomb', 'القنبلة', 'words', S.BOMB, (b) => ({ t: Array.isArray(b) ? b.join(' ') : b }));
add('old', 'truth', 'صراحة', 'cards', S.TRUTH, text);
add('old', 'dare', 'تحدّي', 'cards', S.DARE, text);

const ids = new Set();
sections.forEach((s) => s.items.forEach((i) => { while (ids.has(s.tab + i.id)) i.id += 'x'; ids.add(s.tab + i.id); }));
const html = fs.readFileSync(path.join(__dirname, 'review.html'), 'utf8').replace('/*DATA*/', () => JSON.stringify(sections).replace(/</g, '\\u003c'));
fs.writeFileSync(out, html);
console.log(sections.filter((s) => s.tab === 'new').map((s) => s.name + ' ' + s.items.length).join(' | '));
console.log('new total', sections.filter((s) => s.tab === 'new').reduce((a, s) => a + s.items.length, 0), '| existing total', sections.filter((s) => s.tab === 'old').reduce((a, s) => a + s.items.length, 0),
  '| pages (new)', sections.filter((s) => s.tab === 'new').reduce((a, s) => a + Math.ceil(s.items.length / (s.kind === 'words' ? 40 : 8)), 0), '| bytes', html.length);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(sections));
