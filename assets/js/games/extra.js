/* بالملّي (وقّف العدّاد) · ٣ بخمس · على جبهتك · على موجتي؟ */
(function () {
  'use strict';
  const { h, Sound, buzz, pick, rnd } = SH;
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- العدّاد: دقيقة:ثانية:جزء من الثانية ---------- */
  const csText = (cs) => `${pad(Math.floor(cs / 6000))}:${pad(Math.floor(cs / 100) % 60)}:${pad(cs % 100)}`;
  const diffText = (d) => (d === 0 ? '±00:00' : (d > 0 ? '+' : '−') + pad(Math.floor(Math.abs(d) / 100)) + ':' + pad(Math.abs(d) % 100));
  const verdict = (d) => { const a = Math.abs(d); return a === 0 ? 'بالملّي! 🎯' : a <= 10 ? 'قريبة مرة 🔥' : a <= 50 ? 'حلوة 👏' : d > 0 ? 'تأخرت 😅' : 'استعجلت 😅'; };
  const SURPRISE = [3, 4, 6, 7, 8, 9, 11, 12];
  const targetOf = (v) => v || pick(SURPRISE);

  /* target بالثواني. onStop(أجزاء الثانية) تنادى مرة وحدة */
  function stopwatch({ target, hide, onStart, onStop }) {
    const digits = h('div.sw-digits', { dir: 'ltr', role: 'timer' }, csText(0));
    const note = h('p.muted.center.small', hide ? 'العدّاد يختفي بعد شوي، عدّوها بقلبكم' : 'وقّفوها على الرقم بالضبط');
    let t0 = 0, done = false, raf = 0;
    const cs = () => Math.floor((performance.now() - t0) / 10);
    const hideAt = Math.min(300, target * 35);
    const stop = () => {
      if (done || !t0) return;
      const v = cs(); done = true; cancelAnimationFrame(raf);
      digits.textContent = csText(v); digits.classList.remove('hidden'); Sound.play('pop'); buzz(40);
      btn.disabled = true; onStop(v);
    };
    const tick = () => {
      if (done || !digits.isConnected) return;
      const v = cs(), off = hide && v > hideAt;
      digits.textContent = off ? '؟؟:؟؟:؟؟' : csText(v); digits.classList.toggle('hidden', off);
      if (v > target * 100 + 6000) return stop();   /* نسي يوقّف */
      raf = requestAnimationFrame(tick);
    };
    const btn = h('button.sw-btn', { type: 'button' }, 'ابدأ');
    /* الإيقاف على أول لمسة (مو بعد رفع الإصبع) عشان يكون دقيق */
    btn.addEventListener('pointerdown', (e) => { if (t0) { e.preventDefault(); stop(); } });
    btn.addEventListener('click', (e) => {
      if (done) return;
      if (t0) { if (e.detail === 0) stop(); return; }
      t0 = performance.now(); btn.textContent = 'وقّف!'; btn.classList.add('running'); Sound.play('start'); if (onStart) onStart(); raf = requestAnimationFrame(tick);
    });
    return h('div.sw', h('div.sw-target', h('span', 'الهدف'), h('b', { dir: 'ltr' }, csText(target * 100))), digits, btn, note);
  }
  SH.stop = { stopwatch, csText, diffText, verdict, targetOf };

  /* ---------- بالملّي ---------- */
  function exact(ctx, cfg) {
    const players = cfg.players;
    let round = 0, target = 0, shots = [];

    function begin() { round++; target = targetOf(cfg.target); shots = []; turn(0); }
    function turn(i) {
      const p = players[i];
      ctx.pass(p.name, () => {
        const after = h('div', { style: { display: 'grid', gap: '10px' } });
        const sw = stopwatch({ target, hide: cfg.view === 'hide', onStop(v) {
          const d = v - target * 100; shots[i] = { p, v, d };
          if (d === 0) { Sound.play('win'); SH.confetti(); } else if (Math.abs(d) <= 50) Sound.play('good'); else Sound.play('bad');
          after.append(h('div.sw-verdict', h('b', verdict(d)), h('span', { dir: 'ltr' }, diffText(d))),
            h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { Sound.play('tap'); i + 1 < players.length ? turn(i + 1) : ranking(); } }, i + 1 < players.length ? 'اللي بعده' : 'مين أقرب؟'));
        } });
        ctx.view(h('div.hud', h('span.pill', `الجولة ${round} من ${cfg.rounds}`), h('span.pill', { style: { color: p.color } }, p.name)), sw, after);
      }, { color: p.color, sub: `الهدف ${csText(target * 100)}` });
    }
    function ranking() {
      const list = shots.slice().sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
      const best = Math.abs(list[0].d), gain = new Map();
      list.forEach((s) => { if (Math.abs(s.d) === best) { const g = s.d === 0 ? 3 : 1; s.p.score += g; gain.set(s.p, g); } });
      Sound.play('reveal');
      ctx.view(
        h('div.hud', h('span.pill', `نتيجة الجولة ${round}`), h('span.pill.gold', { dir: 'ltr' }, csText(target * 100))),
        h('div.rank', list.map((s, k) => h('div.rank-row', { style: { '--i': k } }, h('span.m', String(k + 1)), h('span.n', SH.face ? SH.face(s.p.name, 32) : null, s.p.name, h('small', { dir: 'ltr' }, `${csText(s.v)}  (${diffText(s.d)})`)), h('span.s', gain.has(s.p) ? '+' + gain.get(s.p) : '')))),
        h('div.spacer'),
        h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { Sound.play('tap'); round < cfg.rounds ? begin() : ctx.results({ rows: players, unit: 'نقطة', award: 'عين على الثانية 🎯' }); } }, round < cfg.rounds ? 'الجولة الجاية' : 'النتيجة')
      );
    }
    begin();
  }

  SH.add({
    id: 'exact', name: 'بالملّي', emoji: '⏱', color: 'violet', isNew: true,
    tagline: 'وقّفوا العدّاد على الرقم بالضبط. مين يده أدقّ؟',
    players: '2 إلى 8', time: '10 د', moods: ['laugh', 'kids', 'duo'],
    how: [
      'يطلع رقم هدف، مثل 00:10:00. كل واحد بدوره يضغط «ابدأ» ويوقّف العدّاد عليه.',
      'الأقرب للرقم ياخذ نقطة، واللي يصيده بالملّي ياخذ ثلاث.',
      'تبونها أصعب؟ خلّوا العدّاد يختفي وعدّوا بقلوبكم.',
    ],
    start(ctx) {
      ctx.intro({
        setup: 'players', min: 2, max: 8,
        options: [
          { key: 'target', label: 'الهدف', choices: [[5, '5 ثواني'], [10, '10 ثواني'], [60, 'دقيقة'], [0, 'مفاجأة']], def: 10 },
          { key: 'view', label: 'العدّاد', choices: [['show', 'ظاهر'], ['hide', 'يختفي']], def: 'show' },
          { key: 'rounds', label: 'كم جولة؟', choices: [[1, 'جولة'], [3, '3'], [5, '5']], def: 3 },
        ],
        onStart: (cfg) => exact(ctx, cfg),
      });
    },
  });

  /* ---------- ٣ بخمس ---------- */
  function three(ctx, cfg) {
    const players = cfg.players;
    const deck = SH.deck('three', SH.THREE);
    const total = players.length * cfg.rounds;
    let i = 0;
    function turn() {
      const p = players[i % players.length], q = deck.next();
      ctx.view(
        h('div.hud', h('span.pill', `${i + 1} من ${total}`)),
        SH.scorebar(players, i % players.length),
        h('div.turn', { style: { '--c': p.color } }, h('p.eyebrow', 'الدور على'), h('div.who', p.name), h('p', 'واحد غيره يمسك الجوال ويقرا السؤال بصوت عالي')),
        h('div.spacer'),
        h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { ask(p, q); } }, 'اقلب السؤال')
      );
    }
    function ask(p, q) {
      Sound.play('flip');
      const late = h('p.center.sw-late', { role: 'status' });
      const tm = SH.timer(ctx, cfg.secs, { large: true, onEnd() { late.textContent = 'خلص الوقت!'; } });
      const judge = (ok) => { tm.stop(); if (ok) p.score++; Sound.play(ok ? 'good' : 'bad'); buzz(25); i++; i < total ? turn() : ctx.results({ rows: players, unit: 'نقطة', award: 'سريع البديهة ⚡' }); };
      ctx.view(
        h('div.hud', h('span.pill', { style: { color: p.color } }, p.name)),
        h('div.prompt.pop', h('span.tag', 'عدّد ٣'), h('span.word', { style: { fontSize: 'clamp(28px, 8vw, 46px)' } }, q)),
        h('div', { style: { display: 'flex', justifyContent: 'center' } }, tm.el), late,
        h('div.spacer'),
        h('div.row', h('button.btn.btn-primary.btn-xl', { type: 'button', onclick() { judge(true); } }, '✅ لحق'), h('button.btn.btn-xl', { type: 'button', onclick() { judge(false); } }, '❌ ما لحق'))
      );
      tm.start();
    }
    turn();
  }

  SH.add({
    id: 'three', name: '٣ بخمس', emoji: '⚡', color: 'teal', isNew: true,
    tagline: 'عدّد ثلاثة أشياء قبل ما يخلص الوقت. تحسبها سهلة؟',
    players: '2 إلى 10', time: '10 د', moods: ['laugh', 'kids', 'duo'],
    how: [
      'صاحب الدور يسمع السؤال، وغيره يقلب ويقرا.',
      'عنده خمس ثواني يعدّد ثلاثة أشياء. الجماعة هي الحكم.',
      'كل ما لحق ياخذ نقطة، والأكثر نقاط يفوز.',
    ],
    start(ctx) {
      ctx.intro({
        setup: 'players', min: 2, max: 10,
        options: [
          { key: 'secs', label: 'الوقت', choices: [[5, '5 ثواني'], [7, '7'], [10, '10']], def: 5 },
          { key: 'rounds', label: 'كم سؤال لكل واحد؟', choices: [[3, '3'], [5, '5'], [7, '7']], def: 5 },
        ],
        onStart: (cfg) => three(ctx, cfg),
      });
    },
  });

  /* ---------- على جبهتك ----------
     الحكم بالإيماءة: الراس لتحت = صح، لفوق = غلط. الأزرار تطلع بس لو الجهاز ما يعطينا الحركة. */
  const APPLE = /iPad|iPhone|iPod/.test(navigator.userAgent);   /* إشارة الحساس عندهم معكوسة */
  /* آيفون ما يعطي الحركة إلا بإذن، ولازم نطلبه من ضغطة */
  const askMotion = () => { const D = window.DeviceMotionEvent; if (D && D.requestPermission) D.requestPermission().catch(() => {}); };
  function forehead(ctx, cfg) {
    const teams = cfg.teams;
    const items = [];
    SH.CHARADES.filter((c) => cfg.cats.includes(c[0])).forEach((c) => c[2].forEach((w) => items.push([w, c[1]])));
    const deck = SH.deck('forehead:' + cfg.cats.slice().sort().join(), items);
    const total = teams.length * cfg.rounds;
    let i = 0;

    function turn() {
      const t = teams[i % teams.length];
      ctx.view(
        h('div.hud', h('span.pill', `الجولة ${Math.floor(i / teams.length) + 1} من ${cfg.rounds}`)),
        SH.scorebar(teams, i % teams.length),
        h('div.turn', { style: { '--c': t.color } }, h('p.eyebrow', 'الدور على'), h('div.who', t.name)),
        h('div.note', h('b', 'واحد منكم يحط الجوال على جبهته '), 'والشاشة لربعه. يوصفون له وهو يخمّن.'),
        h('div.fh-how', h('span.ok', h('b', '⬇'), 'نزّل راسك: صح'), h('span.no', h('b', '⬆'), 'ارفع راسك: غلط')),
        h('div.spacer'),
        h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { askMotion(); SH.countdown(ctx, ['3', '2', '1', 'يلا!'], () => play(t)); } }, 'جاهزين')
      );
    }

    function play(t) {
      const log = [];
      let current = null, over = false, ready = false, sensed = false, lock = 0, noSensor = null;
      const word = h('div.fh-word'), cat = h('div.fh-cat');
      const tm = SH.timer(ctx, cfg.time, { onEnd: end });
      const next = () => { current = deck.next(); word.textContent = current[0]; cat.textContent = current[1]; };
      const mark = (ok) => {
        const now = performance.now();
        if (over || now < lock) return; lock = now + 500;
        log.push([current[0], ok]); Sound.play(ok ? 'good' : 'bad'); buzz(ok ? 80 : [30, 60, 30]);
        flash.textContent = ok ? '✓ صح' : '✗ غلط';
        box.classList.remove('ok', 'no'); void box.offsetWidth; box.classList.add(ok ? 'ok' : 'no');
        next();
      };
      /* z = اتجاه الشاشة: قريب من صفر والجوال واقف، سالب لو الشاشة للأرض، موجب لو للسقف */
      const tilt = (e) => {
        const z = e.accelerationIncludingGravity && e.accelerationIncludingGravity.z;
        if (z == null) return;
        if (!sensed) { sensed = true; box.classList.remove('nosensor'); }
        const tiltZ = APPLE ? -z : z;
        if (Math.abs(tiltZ) < 3.5) ready = true;
        else if (ready && Math.abs(tiltZ) > 6) { ready = false; mark(tiltZ < 0); }   /* لازم يرجع واقف قبل الكلمة الجاية */
      };
      const off = () => { clearTimeout(noSensor); window.removeEventListener('devicemotion', tilt); box.remove(); };
      function end() {
        if (over) return; over = true; tm.stop(); off();
        const n = log.filter((x) => x[1]).length; t.score += n;
        Sound.play('end');
        ctx.view(
          h('div.turn', { style: { '--c': t.color } }, h('p.eyebrow', t.name), h('div.who', `${n} صح`)),
          h('div.fh-log', log.map(([w, ok]) => h('span' + (ok ? '.ok' : ''), (ok ? '✓ ' : '✗ ') + w))),
          h('div.spacer'),
          h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { Sound.play('tap'); i++; i < total ? turn() : ctx.results({ rows: teams, award: 'ملوك التخمين 👑' }); } }, i + 1 < total ? 'الفريق الجاي' : 'النتيجة')
        );
      }
      const flash = h('div.fh-flash', { 'aria-live': 'polite' });
      const box = h('div.fh', { role: 'dialog', 'aria-label': 'على جبهتك' },
        h('div.fh-top', tm.el, h('button.fh-x', { type: 'button', 'aria-label': 'إنهاء الدور', onclick: end }, '✕')),
        h('div.fh-mid', cat, word),
        h('div.fh-foot',
          h('p.fh-hint', '⬇ صح · غلط ⬆'),
          h('p.fh-none', 'ما وصلتنا حركة الجوال، استخدموا الأزرار'),
          h('div.fh-btns', h('button.fh-ok', { type: 'button', onclick() { mark(true); } }, '✓ صح'), h('button.fh-no', { type: 'button', onclick() { mark(false); } }, '✗ غلط'))),
        flash);
      document.body.append(box);
      ctx.onCleanup(off);
      window.addEventListener('devicemotion', tilt);
      noSensor = setTimeout(() => { if (!sensed) box.classList.add('nosensor'); }, 1500);
      next(); tm.start();
    }
    turn();
  }

  SH.add({
    id: 'forehead', name: 'على جبهتك', emoji: '📱', color: 'sky', isNew: true,
    tagline: 'الكلمة على جبهتك وما تشوفها. ربعك يوصفون وأنت تخمّن.',
    players: 'فريقين إلى 4', time: '15 د', moods: ['laugh', 'kids'],
    how: [
      'واحد من الفريق يحط الجوال على جبهته، والكلمة قدام ربعه.',
      'يوصفونها أو يمثّلونها بدون ما يقولونها. خمّنها؟ ينزّل راسه. غلط أو يبي غيرها؟ يرفعه.',
      'كل كلمة صح بنقطة، والوقت يمشي!',
    ],
    start(ctx) {
      const all = SH.CHARADES.map((c) => c[0]);
      ctx.intro({
        setup: 'teams', min: 2, max: 4,
        options: [
          { key: 'cats', label: 'وش الكلمات؟', multi: true, choices: SH.CHARADES.map((c) => [c[0], c[1]]), def: all },
          { key: 'time', label: 'وقت الدور', choices: [[45, '45 ثانية'], [60, '60 ثانية'], [90, '90 ثانية']], def: 60 },
          { key: 'rounds', label: 'كم جولة؟', choices: [[1, 'جولة'], [2, 'جولتين'], [3, '3']], def: 2 },
        ],
        onStart: (cfg) => forehead(ctx, cfg),
      });
    },
  });

  /* ---------- على موجتي؟ ---------- */
  const points = (d) => (d <= 5 ? 4 : d <= 11 ? 3 : d <= 18 ? 2 : 0);
  /* المقياس: الطرف الأول يمين والثاني يسار */
  const scale = (pair, marks) => h('div.wv', h('div.wv-ends', h('span', pair[0]), h('span', pair[1])), h('div.wv-track', marks));
  const zone = (t) => [[18, 'z2'], [11, 'z3'], [5, 'z4']].map(([r, c]) => h('i.wv-zone.' + c, { style: { insetInlineStart: Math.max(0, t - r) + '%', width: (Math.min(100, t + r) - Math.max(0, t - r)) + '%' } }));
  const pin = (v) => h('i.wv-pin', { style: { insetInlineStart: v + '%' } });

  function wave(ctx, cfg) {
    const teams = cfg.teams;
    const deck = SH.deck('wave', SH.WAVE);
    const total = teams.length * cfg.rounds;
    let i = 0;
    function turn() {
      const t = teams[i % teams.length], pair = deck.next(), target = 6 + rnd(89);
      ctx.pass(t.name, () => secret(t, pair, target), { kicker: 'واحد بس يشوف الهدف، من فريق', color: t.color, sub: 'الباقين لا يطالعون' });
    }
    function secret(t, pair, target) {
      const hidden = () => [h('b', 'اضغط وامسك'), h('span', 'عشان تشوف الهدف')];
      const card = h('button.wv-card', { type: 'button' }, hidden());
      const show = () => card.replaceChildren(scale(pair, zone(target)));
      const hide = () => card.replaceChildren(...hidden());
      if (SH.holdCard) SH.holdCard(card, { show, hide });
      else { let open = false; card.addEventListener('click', () => { open = !open; Sound.play('flip'); open ? show() : hide(); }); if (!SH.holdCard) card.firstChild.textContent = 'اضغط'; }
      ctx.view(
        h('div.hud', h('span.pill', `${i + 1} من ${total}`), h('span.pill', { style: { color: t.color } }, t.name)),
        scale(pair, []),
        card,
        h('p.muted.center', 'قل لفريقك تلميح واحد يوصّلهم لمكان الهدف، بدون أرقام.'),
        h('div.spacer'),
        h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { Sound.play('pop'); guess(t, pair, target); } }, 'لمّحت، يلا خمّنوا')
      );
    }
    function guess(t, pair, target) {
      let v = 50;
      const mark = pin(v);
      const range = h('input.wv-range', { type: 'range', min: 0, max: 100, value: v, 'aria-label': 'تخمين الفريق', oninput(e) { v = Number(e.target.value); mark.style.insetInlineStart = v + '%'; } });
      ctx.view(
        h('div.hud', h('span.pill', { style: { color: t.color } }, t.name + ' يخمّن')),
        h('p.center', 'تشاوروا وحرّكوا المؤشر للمكان اللي تظنونه'),
        scale(pair, mark), range,
        h('div.spacer'),
        h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { reveal(t, pair, target, v); } }, 'هذا جوابنا')
      );
    }
    function reveal(t, pair, target, v) {
      const n = points(Math.abs(v - target)); t.score += n;
      Sound.play(n ? 'good' : 'bad'); if (n === 4) SH.confetti();
      ctx.view(
        h('div.turn', { style: { '--c': t.color } }, h('p.eyebrow', t.name), h('div.who', n === 4 ? 'على الموجة! +4' : n ? 'قريبين +' + n : 'مو على الموجة')),
        scale(pair, zone(target).concat([pin(v)])),
        SH.scorebar(teams, -1),
        h('div.spacer'),
        h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick() { Sound.play('tap'); i++; i < total ? turn() : ctx.results({ rows: teams, unit: 'نقطة', award: 'قلوبهم على بعض 🤝' }); } }, i + 1 < total ? 'الفريق الجاي' : 'النتيجة')
      );
    }
    turn();
  }

  SH.add({
    id: 'wave', name: 'على موجتي؟', emoji: '🎯', color: 'green', isNew: true,
    tagline: 'تلميح واحد بس. هل فريقك يفكّر مثلك؟',
    players: 'فريقين إلى 4', time: '15 د', moods: ['talk', 'brain'],
    how: [
      'واحد من الفريق يشوف الهدف بالسر على مقياس بين شيئين، مثل «بارد» و«حار».',
      'يعطي تلميح واحد، وفريقه يتشاور ويحرّك المؤشر.',
      'كل ما قرّبتوا من الهدف زادت النقاط: 4 أو 3 أو 2.',
    ],
    start(ctx) {
      ctx.intro({
        setup: 'teams', min: 2, max: 4,
        options: [{ key: 'rounds', label: 'كم دور لكل فريق؟', choices: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], def: 3 }],
        onStart: (cfg) => wave(ctx, cfg),
      });
    },
  });

  /* الجديد أول المكتبة */
  SH.games.splice(0, SH.games.length, ...SH.games.filter((x) => x.isNew), ...SH.games.filter((x) => !x.isNew));
})();
