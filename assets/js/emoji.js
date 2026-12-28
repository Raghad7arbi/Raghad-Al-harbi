/* شبّة — رسمات شبّة بدال إيموجي الجوال (تجربة، ما انطلقت).
   للمعاينة: ?app=1&emoji=new . للإطلاق: LIVE = true.
   ما تلمس الإيموجي اللي هو جزء من اللعب (فكّ الإيموجي، تطابق، مبارزة الصقر). */
(function () {
  'use strict';
  const LIVE = false;
  if (!SH.app || !(LIVE || new URLSearchParams(location.search).get('emoji') === 'new')) return;

  const set = {};
  const add = (dir, pairs) => pairs.split(' ').forEach((p) => { const [e, name] = p.split('='); set[e] = `assets/icons/${dir}/${name}.svg`; });
  add('ui', '🔊=sound 🔇=mute 📤=share 🔁=again 🔄=again 🔀=again ✂=cut 🔥=fire 🥇=gold 🥈=silver 🥉=bronze 🏅=gold ❤=heart 💗=heartp 💙=heartb 💬=chat 👆=finger 👈=finger 🎉=party');
  add('ui', '⏱=watch ⏰=watch ⭐=star 🌟=star ✨=sparkle 👑=crown 🏠=home 📱=phone ⚡=bolt ✅=check ❌=cross 👏=clap 🙌=clap 🙏=pray 🤝=handshake ✋=hand 🙋=hand 👋=hand 👌=ok');
  add('ui', '🗺=map 🏰=fort ⚽=ball 🍚=kabsa 🕌=mosque 🚀=rocket 🌍=globe 🌐=globe 📺=tv 📼=tape 📍=pin 🏙=city 💼=bag 🧺=basket 📦=box 🎬=clapper 🌿=plant 👤=person 👥=people 🧒=kid 🗣=talk 🍽=dish');
  add('ui', '🙂=easy 😄=easy 😎=cool 😂=lol 😅=sweat 😬=grimace 😏=smirk 🤥=liar 😇=angel 🌀=spiral 💨=wind 💀=skull 💥=boom 🎰=slot 🐘=elephant');
  add('ui', '🗳=ballot 🥁=drum 📚=books 🌙=moon ☀=sun 💡=bulb 🗑=bin 📥=inbox ✏=pencil 💌=letter 📸=camera 🎀=ribbon 🚙=car 👰=bride 🍼=bottle 🎂=cake 🍰=cake 🎓=grad 🏗=crane 🏥=hospital 🏦=bank 🏛=gov 💻=laptop 📣=mega 🛍=shop');
  add('shabbah', '🏆=trophy 🎲=dice 🎭=charades 🕵=outsider 🧠=trivia 💣=bomb 🤐=taboo 👉=whois 🤔=wyr 📜=proverbs 🧓=proverbs 🎯=guess 🫖=dallah 🧩=memory 🃏=memory ✍=letters');
  add('faces', '🐪=jamal ☕=finjan 🦅=saqr');
  add('season', '🏮=fanoos');
  set['✖️2'] = 'assets/icons/ui/double.svg';

  /* كل رمز ممكن يجي بعده محدّد الشكل FE0F، وما نقص الرموز المركّبة */
  const rx = new RegExp('(✖️2|(?:' + Object.keys(set).filter((k) => k !== '✖️2').join('|') + ')\uFE0F?(?!\u200D))', 'u');
  const SKIP = '.emo, .tv-q, .duel, .mface, textarea, input, option, script, style, svg';
  const keyOf = (s) => (set[s] ? s : s.replace(/\uFE0F/g, ''));

  function swap(node) {
    const text = node.nodeValue, parent = node.parentElement;
    if (!parent || !rx.test(text) || parent.closest(SKIP)) return;
    const parts = text.split(rx).filter(Boolean);
    node.replaceWith(...parts.map((part) => {
      const src = set[keyOf(part)];
      return src ? SH.h('img.ic', { src, alt: part, draggable: false }) : document.createTextNode(part);
    }));
  }
  function walk(root) {
    if (root.nodeType === 3) return swap(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(swap);
  }
  document.documentElement.classList.add('art-emoji');
  new MutationObserver((list) => list.forEach((m) => (m.type === 'characterData' ? walk(m.target) : m.addedNodes.forEach(walk))))
    .observe(document.body, { childList: true, characterData: true, subtree: true });
  walk(document.body);
})();
