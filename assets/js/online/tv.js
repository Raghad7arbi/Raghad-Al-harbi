/* شبّة — شاشة التلفزيون: تعرض الغرفة للمّة كلها (رمز الدخول، السؤال، النتيجة)، والكل يلعب من جواله.
   الشاشة «تتفرّج» بس: ما تنضم لاعب، وما تقرأ أي خانة سرية، والمستضيف يتحكّم من جواله. */
(function () {
  'use strict';
  const { h, Sound, PALETTE } = SH;
  const params = new URLSearchParams(location.search);
  const local = params.get('net') === 'local';
  const LETTERS = ['أ', 'ب', 'ج', 'د'];

  const linkFor = (query) => location.origin + location.pathname + '?' + (local ? 'net=local&' : '') + query;
  SH.tvLink = (code, key) => linkFor('tv=' + code + (key ? '&k=' + encodeURIComponent(key) : '') + '#tv');

  const loadQR = () => new Promise((res, rej) => {
    if (window.qrcode) return res();
    const s = document.createElement('script'); s.src = 'assets/vendor/qrcode.js'; s.onload = res; s.onerror = rej; document.head.append(s);
  });
  function qrBox(text) {
    const box = h('div.tv-qr', { role: 'img', 'aria-label': 'رمز QR للدخول' });
    loadQR().then(() => { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }).catch(() => box.remove());
    return box;
  }

  async function watch(ctx, code, key) {
    const net = await SH.net();
    const base = 'rooms/' + code;
    let meta = await net.get(base + '/meta');
    if (!meta) throw new Error('noroom');
    if (meta.party) { if (!key) throw new Error('nokey'); await net.set(`${base}/pass/${net.uid}`, key); }
    let players = {}, state = null, lastKey = '', joinQR = null;
    const root = h('div.tv');
    ctx.show(root); ctx.dirty = false;
    document.documentElement.classList.add('tvmode');
    ctx.onCleanup(() => document.documentElement.classList.remove('tvmode'));

    const list = () => Object.keys(players).map((id) => Object.assign({ id }, players[id])).sort((a, b) => a.at - b.at);
    const here = () => list().filter((p) => p.on !== false);
    const name = (id) => (players[id] ? players[id].name : 'لاعب');
    const color = (id) => PALETTE[(players[id] ? players[id].c : 0) % PALETTE.length];
    const face = (id, size) => SH.avatar(players[id] && players[id].f, size);
    const who = (id, size = 56) => h('span.tv-who', { style: { '--c': color(id) } }, face(id, size), h('b', name(id)));
    const game = () => (state ? SH.onlineGames.find((g) => g.id === state.game) : null);
    const board = (scores, max = 8) => {
      const rows = Object.keys(scores || {}).filter((id) => players[id]).sort((a, b) => scores[b] - scores[a]).slice(0, max);
      return h('div.tv-board', rows.map((id, i) => h('div.tv-row', { style: { '--i': i } }, h('span.n', String(i + 1)), face(id, 46), h('b', name(id)), h('span.s', String(scores[id])))));
    };
    /* عدّاد يتحرك لحاله */
    const bar = () => h('div.tv-bar', h('i'));
    const answered = () => (state.who && state.got != null ? h('p.tv-sub', `ردّوا ${state.got} من ${state.who.filter((id) => players[id] && players[id].on !== false).length}`) : null);

    function lobby() {
      if (!joinQR) joinQR = qrBox(location.origin + location.pathname + '?' + (local ? 'net=local&' : '') + 'room=' + code + (key ? '&k=' + encodeURIComponent(key) : '') + '#online');
      const party = meta.party;
      return h('div.tv-lobby',
        h('div.tv-join', party ? h('h1', party.name) : h('h1', 'حيّاكم'), h('p.tv-sub', 'امسحوا الرمز بكاميرا الجوال'), joinQR,
          h('p.tv-sub', key ? 'أو افتحوا رابط الدعوة' : 'أو افتحوا شبّة ← أونلاين، واكتبوا'), key ? null : h('div.tv-code', code)),
        h('div.tv-people', h('h2', `الموجودين (${here().length})`),
          h('div.tv-grid', here().map((p) => who(p.id, 92))),
          here().length ? h('p.tv-sub', 'المستضيف يختار اللعبة من جواله') : h('p.tv-sub', 'ننتظر أول واحد…')));
    }

    function body() {
      const s = state, g = game();
      if (!g) return lobby();
      if (s.step === 'end') {
        const scores = s.scores || {}, top = Object.keys(scores).sort((a, b) => scores[b] - scores[a])[0];
        return h('div.tv-mid', top && players[top]
          ? [h('p.tv-kicker', 'الفايز'), face(top, 190), h('div.tv-big', name(top)), board(scores, 6)]
          : [h('div.tv-big', s.word ? `السالفة كانت: ${s.word}` : 'خلصت الجولة')]);
      }
      if (s.q && Array.isArray(s.q.opts)) {
        const done = s.step === 'reveal', right = Object.keys(s.gains || {});
        return h('div.tv-mid',
          h('p.tv-kicker', (s.q.tag ? s.q.tag + ' · ' : '') + `سؤال ${s.i + 1} من ${s.total}`),
          h('div.tv-q' + (s.q.big ? '.emo' : ''), s.q.text),
          done ? null : bar(),
          h('div.tv-opts', s.q.opts.map((t, k) => h('div.tv-opt' + (done ? (k === s.c ? '.right' : '.dim') : ''), h('span', LETTERS[k]), t))),
          done ? [h('div.tv-chips', right.length ? right.map((id) => who(id, 52)) : h('p.tv-sub', 'ولا أحد جابها!'))] : answered());
      }
      if (s.step === 'pick' && s.chooser) return h('div.tv-mid', h('p.tv-kicker', 'يختار المجال'), face(s.chooser, 180), h('div.tv-big', name(s.chooser)));
      if (g.id === 'wyr' && s.a) {
        const done = s.step === 'reveal', picks = s.picks || {};
        const side = (k, text) => { const ids = Object.keys(picks).filter((id) => picks[id] === k); return h('div.tv-side.s' + k, h('div.tv-q', text), done ? [h('div.tv-big', Math.round((100 * ids.length) / Math.max(1, Object.keys(picks).length)) + '%'), h('div.tv-chips', ids.map((id) => who(id, 46)))] : null); };
        return h('div.tv-mid', h('p.tv-kicker', 'لو خيّروك…'), h('div.tv-sides', side(0, s.a), h('span.tv-or', 'ولا'), side(1, s.b)), done ? null : answered());
      }
      if (g.id === 'whois' && s.text) {
        const done = s.step === 'reveal', top = s.top || [];
        return h('div.tv-mid', h('p.tv-kicker', `مين فينا؟ · سؤال ${s.i + 1} من ${s.total}`), h('div.tv-q', s.text),
          done ? (top.length ? h('div.tv-chips', top.map((id) => who(id, 150))) : h('p.tv-sub', 'ما صوّت أحد')) : [bar(), answered()]);
      }
      if (s.q && s.q.t) {
        const done = s.step === 'reveal', guesses = s.guesses || {};
        const rows = Object.keys(guesses).filter((id) => players[id]).sort((a, b) => Math.abs(guesses[a] - s.answer) - Math.abs(guesses[b] - s.answer));
        return h('div.tv-mid', h('p.tv-kicker', `سؤال ${s.i + 1} من ${s.total}`), h('div.tv-q', s.q.t),
          done ? [h('div.tv-big', `${Number(s.answer).toLocaleString('en-US')} ${s.q.u || ''}`), h('div.tv-chips', rows.map((id) => h('span.tv-guess', who(id, 46), h('em', String(guesses[id])))))] : [bar(), answered()]);
      }
      if (g.id === 'outsider') {
        const shown = s.step === 'tally' || s.step === 'guess';
        if (shown) return h('div.tv-mid', h('p.tv-kicker', 'الدخيل هو'), face(s.spy, 170), h('div.tv-big', name(s.spy)), h('p.tv-sub', s.caught ? 'انكشف! باقي له فرصة أخيرة' : 'هرب منكم!'));
        const what = s.step === 'reveal' ? 'كل واحد يشوف سالفته على جواله' : s.step === 'vote' ? 'صوّتوا: مين الدخيل؟' : 'اسألوا بعض وطلّعوا الدخيل';
        return h('div.tv-mid', s.cat ? h('p.tv-kicker', `السالفة من: ${s.cat[0]} ${s.cat[1]}`) : null, SH.art(g, 200), h('div.tv-big', what), answered());
      }
      if (g.id === 'exact' && s.target) {
        const goal = s.target * 100, times = s.times || {};
        if (s.step !== 'reveal') return h('div.tv-mid', h('p.tv-kicker', 'وقّفوا العدّاد على'), h('div.tv-big', { dir: 'ltr' }, SH.stop.csText(goal)), answered());
        const rows = Object.keys(times).sort((a, b) => Math.abs(times[a] - goal) - Math.abs(times[b] - goal)).slice(0, 5);
        return h('div.tv-mid', h('p.tv-kicker', 'الأقرب لـ ' + SH.stop.csText(goal)), h('div.tv-opts.one', rows.map((id, k) => h('div.tv-opt' + (k === 0 ? '.right' : ''), h('span', String(k + 1)), `${name(id)} · ${SH.stop.csText(times[id])}`))));
      }
      if (g.id === 'lie' && Array.isArray(s.items)) {
        return h('div.tv-mid', h('p.tv-kicker', 'وش الكذبة؟'), who(s.subject, 120),
          h('div.tv-opts.one', s.items.map((t, k) => h('div.tv-opt' + (s.step === 'reveal' ? (k === s.k ? '.right' : '.dim') : ''), h('span', LETTERS[k]), t))), s.step === 'reveal' ? null : answered());
      }
      /* باقي الألعاب: نعرض على مين الدور إن كان فيها دور */
      const turn = s.actor || s.subject || null;
      return h('div.tv-mid', turn && players[turn] ? [h('p.tv-kicker', g.name + ' · الدور على'), face(turn, 190), h('div.tv-big', name(turn))] : [SH.art(g, 220), h('div.tv-big', g.name)],
        h('p.tv-sub', 'اللعبة على الجوالات، تابعوها'), s.got ? answered() : null);
    }

    function render() {
      if (!state) return;
      const g = game(), k = `${state.game}:${state.step || ''}:${state.i}:${state.t}`;
      if (k !== lastKey) {
        if (lastKey) {
          if (state.step === 'end') { Sound.play('win'); SH.confetti(); } else if (state.step === 'reveal') Sound.play('good'); else if (g) Sound.play('pop');
        }
        lastKey = k; root.classList.remove('in'); void root.offsetWidth; root.classList.add('in');
      }
      const side = g && state.step !== 'end' && state.scores && Object.keys(state.scores).length;
      root.replaceChildren(
        h('header.tv-head', h('span.tv-logo', 'شبّة'), g ? h('span.tv-pill', SH.art(g, 34), ' ', g.name) : null, h('span.grow'),
          g ? h('span.tv-pill', 'غرفة ' + (key ? 'خاصة' : code)) : null,
          Sound.on ? null : h('span.tv-pill', 'الصوت مقفّل'),
          h('button.tv-x', { type: 'button', 'aria-label': 'خروج من شاشة التلفزيون', onclick() { ctx.home(); } }, '✕')),
        h('main.tv-body' + (side ? '.has-side' : ''), body(), side ? h('aside.tv-aside', h('h3', 'النقاط'), board(state.scores, 6)) : null));
    }

    const offs = [
      net.on(base + '/meta', (v) => { if (v) meta = v; render(); }),
      net.on(base + '/players', (v) => {
        const was = Object.keys(players).length; players = v || {};
        if (was && Object.keys(players).length > was) Sound.play('start');   /* النجر يرحّب بالضيف */
        render();
      }),
      net.on(base + '/state', (v) => { state = v; render(); }),
    ];
    ctx.onCleanup(() => offs.forEach((off) => off()));
    ctx.interval(() => {
      const i = root.querySelector('.tv-bar i'); if (!i || !state || !state.ends || !state.dur) return;
      i.style.width = 100 * Math.max(0, Math.min(1, (state.ends - net.now()) / state.dur)) + '%';
    }, 200);
  }

  function entry(ctx) {
    const code = h('input.inp', { id: 'tv-code', type: 'text', inputMode: 'numeric', maxLength: 6, autocomplete: 'off', placeholder: 'رمز الغرفة (6 أرقام)', 'aria-label': 'رمز الغرفة', value: (params.get('tv') || '').replace(/\D/g, '') });
    const go = async () => {
      const c = code.value.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
      if (c.length !== 6) { SH.toast('رمز الغرفة 6 أرقام'); return; }
      Sound.play('start');   /* الضغطة هذي تفتح الصوت على التلفزيون */
      try { await watch(ctx, c, c === params.get('tv') ? params.get('k') || '' : ''); }
      catch (e) { SH.toast(e.message === 'noroom' ? 'ما لقينا غرفة بهذا الرمز' : e.message === 'nokey' ? 'هذي غرفة خاصة. خذوا رابط التلفزيون من جوال المستضيف' : 'ما قدرنا نتصل، جرّبوا مرة ثانية'); }
    };
    ctx.view(
      h('div.intro-hero', SH.icon('tab-online', 110), h('h1', 'شاشة التلفزيون'), h('p', 'افتحوها على التلفزيون أو اللابتوب: تعرض الأسئلة والنتيجة للكل، واللعب من الجوالات.')),
      h('div.card', h('div.field', h('span.label', 'رمز الغرفة اللي سوّاها المستضيف'), code)),
      h('button.btn.btn-gold.btn-xl.btn-block', { id: 'tv-go', type: 'button', onclick: go }, 'اعرضوا الغرفة'));
  }

  SH.add({
    id: 'tv', hidden: true, name: 'شاشة التلفزيون', emoji: '📺', color: 'sky', moods: [],
    tagline: 'تعرض الغرفة للكل، واللعب من الجوالات.',
    how: ['واحد يسوّي غرفة من جواله.', 'على التلفزيون اكتبوا رمز الغرفة هنا.', 'الكل يدخل من جواله، والمستضيف يختار اللعبة.'],
    start(ctx) {
      if (SH.online && SH.online.available()) return entry(ctx);
      ctx.view(h('div.pass', h('div.big', 'شاشة التلفزيون تحتاج اللعب أونلاين')));
    },
  });

  /* رابط التلفزيون يفتح الشاشة مباشرة */
  if (params.get('tv') && !location.hash) location.hash = '#tv';
})();
