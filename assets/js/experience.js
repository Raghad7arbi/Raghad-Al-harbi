/* شبّة — تجربة التطبيق: شخصيات اللاعبين، «جلستنا»، تسليم الجوال، اضغط وامسك، المؤقت الحي،
   ستارة السدو، «وش نلعب؟»، الخط الكبير، وشرح اللعب بالرسم.
   الشخصيات تشتغل في كل مكان (تحتاجها شاشة التلفزيون)، والباقي لواجهة التطبيق بس. */
(function () {
  'use strict';
  const { h, Sound, Store, buzz } = SH;

  /* ---------- الشخصيات ---------- */
  const FACES = ['shmagh', 'sheila', 'ghutra', 'dafair', 'kid', 'jadda', 'jadd', 'saqr', 'jamal', 'finjan'];
  const TEAM_FACES = ['saqr', 'jamal', 'finjan', 'shmagh'];
  const NAMES = { shmagh: 'بشماغ', sheila: 'بشيلة', ghutra: 'بغترة', dafair: 'أم ضفاير', kid: 'الصغير', jadda: 'الجدة', jadd: 'الجد', saqr: 'الصقر', jamal: 'الجمل', finjan: 'الفنجال' };
  const KEY = { p: 'faces', t: 'teamfaces' };
  const faceAt = (kind, i) => { const saved = Store.get(KEY[kind], []); return FACES.includes(saved[i]) ? saved[i] : (kind === 't' ? TEAM_FACES : FACES)[i % (kind === 't' ? TEAM_FACES : FACES).length]; };
  const avatar = (id, size = 40, cls) => h('img.face' + (cls ? '.' + cls : ''), { src: 'assets/icons/faces/' + (FACES.includes(id) ? id : 'shmagh') + '.svg', alt: '', draggable: false, width: size, height: size });

  function pickFace(current, done) {
    const m = SH.modal([
      h('h3', 'اختاروا الشخصية'),
      h('div.face-grid', FACES.map((id) => h('button.face-opt', { type: 'button', 'aria-pressed': String(id === current), 'aria-label': NAMES[id], onclick() { Sound.play('pop'); m.close(); done(id); } }, avatar(id, 64), h('span', NAMES[id])))),
    ]);
  }
  /* زر الشخصية جنب خانة الاسم (p لاعبين، t فرق) */
  function faceBtn(kind, i) {
    const btn = h('button.face-btn', { type: 'button', 'aria-label': 'تغيير الشخصية', onclick() {
      pickFace(faceAt(kind, i), (id) => {
        const saved = Store.get(KEY[kind], []).slice(); for (let k = 0; k < i; k++) if (!saved[k]) saved[k] = faceAt(kind, k);
        saved[i] = id; Store.set(KEY[kind], saved); btn.replaceChildren(avatar(id, 44));
      });
    } }, avatar(faceAt(kind, i), 44));
    return btn;
  }
  /* نربط الاسم بشخصيته، عشان تطلع معه في كل الشاشات */
  const roster = Object.assign({}, Store.get('roster', {}));
  function remember(kind, names) { names.forEach((n, i) => { roster[n] = faceAt(kind, i); }); Store.set('roster', roster); }
  const faceOf = (name) => roster[name] || null;
  const face = (name, size = 28) => (faceOf(name) ? avatar(faceOf(name), size, 'inline') : null);

  Object.assign(SH, { FACES, avatar, pickFace, faceBtn, faceAt, remember, faceOf, face });
  if (!SH.app) return;

  /* ---------- ستارة السدو بين الأدوار ---------- */
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function curtain() {
    if (calm()) return;
    document.querySelectorAll('.curtain').forEach((n) => n.remove());
    const c = h('div.curtain', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
    document.body.append(c); Sound.play('flip');
    setTimeout(() => c.remove(), 700);
  }

  /* ---------- «عطوا الجوال لـ» بشخصية اللاعب ولونه ---------- */
  function passView(name, cb, o = {}) {
    curtain();
    const id = faceOf(name);
    return h('div.view', h('div.pass.hand', { style: o.color ? { '--c': o.color } : {} },
      h('div.hand-face', id ? avatar(id, 150) : h('span.phone', { 'aria-hidden': 'true' }, '📱')),
      h('p.eyebrow', o.kicker || 'عطوا الجوال لـ'),
      h('div.big', name),
      o.sub ? h('p', o.sub) : null),
      h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { Sound.play('pop'); cb(); } }, o.btn || 'الجوال معي'));
  }

  /* ---------- اضغط وامسك: يبان طول ما إصبعك عليه ---------- */
  function holdCard(card, { show, hide }) {
    let timer = 0, open = false;
    const start = (e) => {
      if (e.type === 'keydown' && (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))) return;
      e.preventDefault(); if (timer || open) return;
      card.classList.add('holding');
      timer = setTimeout(() => { timer = 0; if (!card.isConnected) return; open = true; card.classList.remove('holding'); show(); Sound.play('flip'); buzz(30); }, 280);   /* نفس الصوت للكل، عشان ما ينفضح أحد */
    };
    const stop = () => {
      card.classList.remove('holding');
      if (timer) { clearTimeout(timer); timer = 0; }
      if (open) { open = false; hide(); }
    };
    card.classList.add('hold');
    card.addEventListener('pointerdown', start); card.addEventListener('keydown', start);
    ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur'].forEach((ev) => card.addEventListener(ev, stop));
    card.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ---------- المؤقت الحي: جمرة تمشي على الدائرة، والمبخرة في العدّاد الكبير ---------- */
  function liveTimer(el, large) {
    el.classList.add('live');
    el.append(h('i.ember', { 'aria-hidden': 'true' }, h('b')));
    if (large) {
      el.classList.add('mabkhara');
      el.prepend(h('span.censer', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), SH.icon('tab-events', 54)));
    }
  }

  /* ---------- «وش نلعب؟» ---------- */
  const RANGE = { trivia: [2, 16], outsider: [3, 10], charades: [4, 16], taboo: [4, 16], exact: [2, 8], three: [2, 10], forehead: [4, 16], wave: [4, 16], bomb: [3, 10], guess: [2, 8], letters: [2, 8], proverbs: [1, 8], dialects: [1, 8], memory: [1, 4], duel: [2, 2], wyr: [2, 30], whois: [3, 12], dallah: [2, 10] };
  function whatToPlay() {
    const last = Store.get('pick', {});
    let count = last.count || 4, mood = last.mood || 'all';
    const crew = Store.get('players', []).filter((s) => s.trim()).length;
    if (!last.count && crew) count = crew <= 2 ? 2 : crew <= 5 ? 4 : crew <= 8 ? 7 : 10;
    const list = h('div.pick-list');
    const fits = () => SH.games.filter((g) => !g.hidden && RANGE[g.id] && count >= RANGE[g.id][0] && count <= RANGE[g.id][1] && (mood === 'all' || g.moods.includes(mood)));
    let m;
    const go = (g) => { Sound.play('good'); m.close(); location.hash = '#' + g.id; };
    const draw = () => {
      Store.set('pick', { count, mood });
      const three = SH.shuffle(fits()).slice(0, 3);
      list.replaceChildren(...(three.length ? three.map((g) => h('button.pick-row.dye-' + g.color, { type: 'button', onclick() { go(g); } }, SH.glyph(g, 52), h('span', h('b', g.name), h('small', g.tagline))))
        : [h('p.muted.center', 'ما فيه لعبة تناسب العدد والمزاج مع بعض، غيّروا واحد منهم.')]));
    };
    m = SH.modal([
      h('h3', 'وش نلعب؟'),
      h('div.field', h('span.label', 'كم واحد؟'), SH.seg([[2, 'اثنين'], [4, '3 – 5'], [7, '6 – 8'], [10, '9 وأكثر']], count, (v) => { count = v; draw(); })),
      h('div.field', h('span.label', 'وش المزاج؟'), SH.seg([['all', 'أي شي'], ['laugh', 'ضحك'], ['talk', 'سوالف'], ['brain', 'تفكير'], ['kids', 'للصغار']], mood, (v) => { mood = v; draw(); })),
      list,
      h('div.row', h('button.btn', { type: 'button', onclick() { Sound.play('pop'); draw(); } }, 'غيرها'), h('button.btn.btn-primary', { type: 'button', onclick() { const l = fits(); go(SH.pick(l.length ? l : SH.games.filter((g) => !g.hidden))); } }, 'على الحظ')),
    ]);
    draw();
  }

  /* ---------- «جلستنا»: أسماء مرة وحدة لكل الألعاب ---------- */
  function crewButton() {
    const btn = h('button.ah-crew', { type: 'button', 'aria-label': 'جلستنا: أسماء اللاعبين', onclick() { Sound.play('tap'); crewSheet(draw); } });
    const draw = () => {
      const names = Store.get('players', []).filter((s) => s.trim());
      btn.replaceChildren(...(names.length ? names.slice(0, 3).map((n, i) => avatar(faceAt('p', i), 34)).concat(names.length > 3 ? [h('b', '+' + (names.length - 3))] : []) : [avatar('shmagh', 34), avatar('sheila', 34), h('b', '+')]));
    };
    draw();
    return btn;
  }
  function crewSheet(done) {
    const setup = SH.playerSetup(2, 10, 'مين في الجلسة؟', true);
    const m = SH.modal([
      h('h3', 'جلستنا'),
      h('p.muted', 'سجّلوا مرة وحدة، وأسماؤكم وشخصياتكم تمشي معكم في كل الألعاب.'),
      setup.el,
      h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { setup.value(true); Sound.play('start'); m.close(); done && done(); } }, 'حفظ'),
    ]);
  }

  /* ---------- الخط الكبير ---------- */
  const applyBig = (on) => document.documentElement.classList.toggle('big', !!on);
  applyBig(Store.get('big', false));
  function bigButton() {
    const text = () => (Store.get('big', false) ? 'الخط: كبير' : 'الخط: عادي');
    const b = h('button.btn.btn-block', { type: 'button', onclick() { const on = !Store.get('big', false); Store.set('big', on); applyBig(on); b.textContent = text(); Sound.play('pop'); } }, text());
    return b;
  }

  /* ---------- كيف نلعب بالرسم ---------- */
  const HOW = {
    trivia: ['team', 'trivia', 'trophy'], outsider: ['outsider', 'dialects', 'whois'], charades: ['charades', 'guess', 'trophy'], taboo: ['taboo', 'dialects', 'bomb'],
    bomb: ['bomb', 'dialects', 'lost'], exact: ['exact', 'whois', 'trophy'], three: ['team', 'three', 'trophy'], forehead: ['forehead', 'charades', 'trophy'], wave: ['outsider', 'wave', 'trophy'], guess: ['guess', 'whois', 'trophy'], letters: ['letters', 'dice', 'trophy'],
    proverbs: ['proverbs', 'dialects', 'trophy'], dialects: ['dialects', 'trivia', 'trophy'], memory: ['memory', 'trivia', 'trophy'], duel: ['duel', 'whois', 'trophy'],
    wyr: ['wyr', 'whois', 'dialects'], whois: ['whois', 'team', 'trophy'], dallah: ['dallah', 'dialects', 'welcome'],
  };
  function howList(g) {
    const icons = HOW[g.id] || [];
    return h('ol.how-pics', g.how.map((s, i) => h('li', h('span.how-art', SH.icon(icons[i] || 'trophy', 46), h('b', String(i + 1))), h('span', s))));
  }

  Object.assign(SH, { curtain, passView, holdCard, liveTimer, whatToPlay, crewButton, crewSheet, bigButton, howList });
})();
