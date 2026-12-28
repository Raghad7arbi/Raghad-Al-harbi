/* شبّة — واجهة تطبيق الجوال.
   تشتغل داخل تطبيق أندرويد (أو بإضافة ?app=1 للرابط للتجربة). الموقع في المتصفح ما يتغيّر.
   فيها: أيقونات شبّة بدل الإيموجي، رئيسية بحجم الجوال، شريط تنقّل سفلي، وردّة فعل الجواب. */
(function () {
  'use strict';
  const { h, Sound, Store } = SH;
  SH.app = !!window.ShabbahAndroid || new URLSearchParams(location.search).get('app') === '1';

  const ICONS = 'trivia outsider charades dallah taboo wyr proverbs bomb dialects whois emoji guess memory duel letters bride baby bday team farewell honor welcome tab-games tab-online tab-events dice trophy won lost'.split(' ');
  const ALIAS = { knows: 'trivia', fieldq: 'trivia', ages: 'guess', lie: 'outsider', wishes: 'honor', thanks: 'honor', reveal: 'baby', finale: 'trophy', online: 'tab-online', hafla: 'tab-events', tour: 'trophy' };
  SH.iconSrc = (id) => `assets/icons/shabbah/${id}.svg`;
  SH.icon = (id, size, cls) => h('img.sk' + (cls ? '.' + cls : ''), { src: SH.iconSrc(id), alt: '', draggable: false, width: size, height: size, style: { width: size + 'px', height: size + 'px' } });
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
      h('button.btn.btn-primary.btn-block', { type: 'button', onclick() { m.close(); } }, 'تم'),
    ]);
  }

  SH.appHome = (app) => {
    const games = SH.games.filter((g) => !g.hidden);
    const shown = () => games.filter((g) => mood === 'all' || g.moods.includes(mood));
    const grid = h('div.ah-grid');
    const draw = () => grid.replaceChildren(...shown().map((g) => h('a.ah-tile.dye-' + g.color, { href: '#' + g.id, id: 'tile-' + g.id, onclick() { Sound.play('pop'); scrolled = scroller.scrollTop; } },
      SH.glyph(g, 66, 'bob'), h('b', SHORT[g.id] || g.name))));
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
          h('div.ah-title', h('h1', 'شبّة'), h('span', 'ألعاب الجَمعة السعودية')),
          h('button.ah-gear', { type: 'button', 'aria-label': 'الإعدادات', html: gear, onclick() { Sound.play('tap'); settings(); } })),
        h('div.sadu', { role: 'presentation' }),
        h('div.ah-actions',
          h('button.ah-quick', { type: 'button', onclick() { const l = shown(); Sound.play('good'); location.hash = '#' + SH.pick(l.length ? l : games).id; } }, SH.icon('dice', 36), 'العبوا الحين'),
          h('a.ah-tour', { href: '#tour', onclick() { Sound.play('pop'); } }, SH.icon('trophy', 32), live ? 'كمّلوا' : 'بطولة')),
        chips,
        scroller),
      SH.tabbar('games'));
    const scene = app.querySelector('.ah-scene svg');
    if (scene) scene.setAttribute('preserveAspectRatio', 'xMidYMax slice');   /* المشهد يملى عرض الجوال */
    scroller.scrollTop = scrolled;
  };

  /* ---------- ردّة فعل الجواب: فراقيع صغيرة فوق الجواب، وكلمة قصيرة ---------- */
  const SPARKS = ['#FFC83D', '#FF8A1F', '#FF5C6C', '#2FD08A', '#17B5B0', '#F0699C', '#FFF6E6'];
  function burst(box, x, y, delay) {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 30 + Math.random() * 30, size = 6 + Math.random() * 7;
      box.append(h('i' + (i % 3 === 0 ? '.star' : ''), { style: {
        left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px', background: SPARKS[(i + Math.floor(delay / 100)) % SPARKS.length],
        '--dx': Math.cos(a) * d + 'px', '--dy': Math.sin(a) * d + 'px', animationDelay: delay + 'ms',
      } }));
    }
  }
  SH.react = (ok, title) => {
    /* ننتظر لين تنرسم الأزرار، ونلزق الفراقيع بزر الجواب نفسه عشان تتحرك معه لو تحركت الصفحة */
    setTimeout(() => {
      document.querySelectorAll('.react').forEach((n) => n.remove());
      const target = document.querySelector(ok ? '.opt.right' : '.opt.wrong') || document.querySelector('.opt.right');
      const box = h('span.react' + (target ? '' : '.loose'), { role: 'status' });
      (target || document.body).append(box);
      const w = box.offsetWidth, hh = box.offsetHeight;
      const x = target ? w * 0.22 : w / 2, y = target ? hh / 2 : hh * 0.4;
      if (ok) [[0, 0, 0], [w * 0.5, -14, 170], [w * 0.24, 10, 330]].forEach(([dx, dy, t]) => burst(box, x + dx, y + dy, t));
      box.append(h('b.say' + (ok ? '.won' : '.lost'), { style: { left: x + 'px', top: target ? '4px' : y + 'px' } }, title));
      setTimeout(() => box.remove(), 1400);
    }, 30);
  };
})();
