/* شبّة — واجهة تطبيق الجوال.
   تشتغل داخل تطبيق أندرويد (أو بإضافة ?app=1 للرابط للتجربة). الموقع في المتصفح ما يتغيّر.
   فيها: أيقونات شبّة بدل الإيموجي، رئيسية بحجم الجوال، شريط تنقّل سفلي، وردّة فعل الجواب. */
(function () {
  'use strict';
  const { h, Sound, Store, buzz } = SH;
  SH.app = !!window.ShabbahAndroid || new URLSearchParams(location.search).get('app') === '1';

  const ICONS = 'trivia outsider charades dallah taboo wyr proverbs bomb dialects whois exact three forehead wave guess memory duel letters bride baby bday team farewell honor welcome tab-games tab-online tab-events dice trophy won lost'.split(' ');
  const ALIAS = { knows: 'trivia', fieldq: 'trivia', ages: 'guess', lie: 'outsider', wishes: 'honor', thanks: 'honor', reveal: 'baby', finale: 'trophy', online: 'tab-online', hafla: 'tab-events', tour: 'trophy' };
  SH.iconSrc = (id) => `assets/icons/shabbah/${id}.svg`;
  SH.icon = (id, size, cls) => h('img.sk' + (cls ? '.' + cls : ''), { src: SH.iconSrc(id), alt: '', draggable: false, width: size, height: size, style: { width: size + 'px', height: size + 'px' } });
  /* رسمة اللعبة دايماً ستيكر (لشاشة التلفزيون حتى لو فتحت من المتصفح) */
  SH.art = (g, size) => { const k = ALIAS[g.id] || g.id; return ICONS.includes(k) ? SH.icon(k, size) : g.emoji; };
  /* أيقونة اللعبة في التطبيق، والإيموجي في الموقع (أو لو ما لها أيقونة) */
  SH.glyph = (g, size = 40, cls) => { const k = ALIAS[g.id] || g.id; return SH.app && ICONS.includes(k) ? SH.icon(k, size, cls) : g.emoji; };

  if (!SH.app) return;
  document.documentElement.classList.add('app');

  /* ---------- الشريط السفلي ---------- */
  const TABS = [['games', '#', 'tab-games', 'الألعاب'], ['online', '#online', 'tab-online', 'أونلاين'], ['events', '#hafla', 'tab-events', 'المناسبات']];
  SH.tabbar = (active) => h('nav.tabbar', { 'aria-label': 'التنقّل' }, TABS.map(([id, href, icon, label]) =>
    h('a' + (id === active ? '.on' : ''), { href, 'aria-current': id === active ? 'page' : 'false', onclick(e) { Sound.play('tap'); if (id === active) e.preventDefault(); } }, h('span', SH.icon(icon, 34)), h('b', label))));

  /* ---------- الرئيسية ---------- */
  const SHORT = { letters: 'إنسان حيوان' };
  const MOODS = [['all', 'الكل'], ['laugh', 'ضحك'], ['talk', 'سوالف'], ['brain', 'تفكير'], ['kids', 'للصغار'], ['duo', 'لشخصين']];
  let mood = 'all', scrolled = 0;

  function settings() {
    const themeText = () => (SH.isDay() ? 'الوضع الليلي' : 'الوضع النهاري');
    const soundText = () => (Sound.on ? 'الصوت: شغّال' : 'الصوت: مقفّل');
    const theme = h('button.btn.btn-block', { type: 'button', onclick() { SH.setTheme(SH.isDay() ? 'dark' : 'light'); theme.textContent = themeText(); Sound.play('pop'); } }, themeText());
    const sound = h('button.btn.btn-block', { type: 'button', onclick() { Sound.on = !Sound.on; Store.set('sound', Sound.on); sound.textContent = soundText(); Sound.play('pop'); } }, soundText());
    const m = SH.modal([
      h('h3', 'الإعدادات'),
      h('button.btn.btn-block', { type: 'button', onclick() { m.close(); location.hash = '#mine'; } }, 'أسئلة العائلة'),
      theme, sound,
      SH.bigButton ? SH.bigButton() : null,
      h('button.btn.btn-primary.btn-block', { type: 'button', onclick() { m.close(); } }, 'تم'),
    ]);
  }

  SH.appHome = (app) => {
    const games = SH.games.filter((g) => !g.hidden);
    const shown = () => games.filter((g) => mood === 'all' || g.moods.includes(mood));
    const grid = h('div.ah-grid');
    const draw = () => grid.replaceChildren(...shown().map((g) => h('a.ah-tile.dye-' + g.color, { href: '#' + g.id, id: 'tile-' + g.id, onclick() { Sound.play('pop'); scrolled = scroller.scrollTop; } },
      SH.glyph(g, 66, 'bob'), h('b', SHORT[g.id] || g.name), g.isNew ? h('i.new-badge', 'جديد') : null)));
    const chips = h('div.ah-chips', { role: 'group', 'aria-label': 'مزاج الجلسة' }, MOODS.map(([k, label]) => h('button.chip', {
      type: 'button', 'aria-pressed': String(k === mood),
      onclick(e) { mood = k; Sound.play('tap'); [...chips.children].forEach((c) => c.setAttribute('aria-pressed', String(c === e.currentTarget))); draw(); },
    }, label)));
    const saved = Store.get('tour', null);
    const live = !!(saved && Array.isArray(saved.games) && saved.idx > 0 && saved.idx < saved.games.length);
    const scroller = h('div.ah-scroll', grid);
    const gear = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4"></path></svg>';
    draw();
    app.replaceChildren(
      h('div.sky'),
      h('div.ah',
        h('header.ah-head',
          h('div.ah-scene', { html: SH.SCENE }),
          h('div.ah-title', h('h1', 'شبّة'), h('span', SH.season ? SH.season.greeting : 'ألعاب الجَمعة السعودية')),
          SH.season ? SH.season.lanterns() : null,
          SH.crewButton ? SH.crewButton() : null,
          h('button.ah-gear', { type: 'button', 'aria-label': 'الإعدادات', html: gear, onclick() { Sound.play('tap'); settings(); } })),
        h('div.sadu', { role: 'presentation' }),
        h('div.ah-actions',
          h('button.ah-quick', { type: 'button', onclick() { if (SH.whatToPlay) { Sound.play('pop'); SH.whatToPlay(); return; } const l = shown(); Sound.play('good'); location.hash = '#' + SH.pick(l.length ? l : games).id; } }, SH.icon('dice', 36), 'وش نلعب؟'),
          h('a.ah-tour', { href: '#tour', onclick() { Sound.play('pop'); } }, SH.icon('trophy', 32), live ? 'كمّلوا' : 'بطولة')),
        chips,
        scroller),
      SH.tabbar('games'));
    const head = app.querySelector('.ah-head');
    head.addEventListener('click', (e) => {
      if (e.target.closest('button') || head.classList.contains('hayyakom')) return;
      head.classList.add('hayyakom');
      Sound.play('welcome'); buzz([30, 140, 30, 140, 70, 400, 30, 140, 30, 140, 70]);
      setTimeout(() => head.classList.remove('hayyakom'), 3200);
    });
    const scene = app.querySelector('.ah-scene svg');
    if (scene) scene.setAttribute('preserveAspectRatio', 'xMidYMax slice');   /* المشهد يملى عرض الجوال */
    scroller.scrollTop = scrolled;
  };

  /* ---------- ردّة فعل الجواب (بدون كلام): علامة ترسم نفسها، حلقة ونقاط، ولمعة على الزر ---------- */
  const DOTS = ['#FFC83D', '#FF5C9A', '#17D3C4', '#FFFFFF', '#FF8A1F', '#8B7CFF', '#2FD08A'];
  const MARK = { ok: 'M5 12.5l4.5 4.5L19 7.5', no: 'M7 7l10 10M17 7L7 17' };
  const mark = (kind) => `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK[kind]}" pathLength="1"/></svg>`;

  function burst(at) {
    at.append(h('i.ring'));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 - Math.PI / 2, far = i % 2 ? 34 : 46;
      at.append(h('i.dot', { style: {
        background: DOTS[i % DOTS.length], width: (i % 2 ? 5 : 8) + 'px', height: (i % 2 ? 5 : 8) + 'px',
        '--x0': Math.cos(a) * 16 + 'px', '--y0': Math.sin(a) * 16 + 'px', '--x1': Math.cos(a) * far + 'px', '--y1': Math.sin(a) * far + 'px',
      } }));
    }
  }

  SH.react = (ok, title) => {
    /* ننتظر لين تنرسم الأزرار */
    setTimeout(() => {
      document.querySelectorAll('.react').forEach((n) => n.remove());
      const right = document.querySelector('.opt.right'), wrong = document.querySelector('.opt.wrong');
      const badge = (btn, kind) => { const k = btn && btn.querySelector('.k'); if (k) { k.innerHTML = mark(kind); k.classList.add('marked', kind); } return k; };
      const kRight = badge(right, 'ok'); document.querySelectorAll('.opt.wrong').forEach((b) => badge(b, 'no'));
      if (ok && kRight) {
        right.classList.add('win');
        const at = h('span.react', { role: 'status', 'aria-label': title }); burst(at); kRight.append(at);
        right.append(h('span.shine', { 'aria-hidden': 'true' }, h('i')));
        setTimeout(() => at.remove(), 900);
      } else if (!right && !wrong) {
        /* سؤال بدون اختيارات: علامة وحدة في وسط الشاشة */
        const at = h('span.react.loose' + (ok ? '.ok' : '.no'), { role: 'status', 'aria-label': title, html: mark(ok ? 'ok' : 'no') });
        if (ok) burst(at);
        document.body.append(at);
        setTimeout(() => at.remove(), 900);
      }
    }, 30);
  };
})();
