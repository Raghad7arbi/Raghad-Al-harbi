/* شبّة — عامل الخدمة: يخزّن الملفات عشان الموقع يشتغل بدون نت */
const CACHE = 'shabbah-v26';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest',
  'assets/css/style.css',
  'assets/js/sounds.js', 'assets/js/experience.js', 'assets/js/emoji.js',
  'assets/icons/ui/again.svg', 'assets/icons/ui/angel.svg', 'assets/icons/ui/bag.svg', 'assets/icons/ui/ball.svg', 'assets/icons/ui/ballot.svg', 'assets/icons/ui/bank.svg', 'assets/icons/ui/basket.svg', 'assets/icons/ui/bin.svg', 'assets/icons/ui/bolt.svg', 'assets/icons/ui/books.svg', 'assets/icons/ui/boom.svg', 'assets/icons/ui/bottle.svg', 'assets/icons/ui/box.svg', 'assets/icons/ui/bride.svg', 'assets/icons/ui/bronze.svg', 'assets/icons/ui/bulb.svg', 'assets/icons/ui/cake.svg', 'assets/icons/ui/camera.svg', 'assets/icons/ui/car.svg', 'assets/icons/ui/chat.svg', 'assets/icons/ui/check.svg', 'assets/icons/ui/city.svg', 'assets/icons/ui/clap.svg', 'assets/icons/ui/clapper.svg', 'assets/icons/ui/cool.svg', 'assets/icons/ui/crane.svg', 'assets/icons/ui/cross.svg', 'assets/icons/ui/crown.svg', 'assets/icons/ui/cut.svg', 'assets/icons/ui/dish.svg', 'assets/icons/ui/double.svg', 'assets/icons/ui/drum.svg', 'assets/icons/ui/easy.svg', 'assets/icons/ui/elephant.svg', 'assets/icons/ui/finger.svg', 'assets/icons/ui/fire.svg', 'assets/icons/ui/fort.svg', 'assets/icons/ui/globe.svg', 'assets/icons/ui/gold.svg', 'assets/icons/ui/gov.svg', 'assets/icons/ui/grad.svg', 'assets/icons/ui/grimace.svg', 'assets/icons/ui/hand.svg', 'assets/icons/ui/handshake.svg', 'assets/icons/ui/heart.svg', 'assets/icons/ui/heartb.svg', 'assets/icons/ui/heartp.svg', 'assets/icons/ui/home.svg', 'assets/icons/ui/hospital.svg', 'assets/icons/ui/inbox.svg', 'assets/icons/ui/kabsa.svg', 'assets/icons/ui/kid.svg', 'assets/icons/ui/laptop.svg', 'assets/icons/ui/letter.svg', 'assets/icons/ui/liar.svg', 'assets/icons/ui/lol.svg', 'assets/icons/ui/map.svg', 'assets/icons/ui/mega.svg', 'assets/icons/ui/moon.svg', 'assets/icons/ui/mosque.svg', 'assets/icons/ui/mute.svg', 'assets/icons/ui/ok.svg', 'assets/icons/ui/party.svg', 'assets/icons/ui/pencil.svg', 'assets/icons/ui/people.svg', 'assets/icons/ui/person.svg', 'assets/icons/ui/phone.svg', 'assets/icons/ui/pin.svg', 'assets/icons/ui/plant.svg', 'assets/icons/ui/pray.svg', 'assets/icons/ui/ribbon.svg', 'assets/icons/ui/rocket.svg', 'assets/icons/ui/share.svg', 'assets/icons/ui/shop.svg', 'assets/icons/ui/silver.svg', 'assets/icons/ui/skull.svg', 'assets/icons/ui/slot.svg', 'assets/icons/ui/smirk.svg', 'assets/icons/ui/sound.svg', 'assets/icons/ui/sparkle.svg', 'assets/icons/ui/spiral.svg', 'assets/icons/ui/star.svg', 'assets/icons/ui/sun.svg', 'assets/icons/ui/sweat.svg', 'assets/icons/ui/talk.svg', 'assets/icons/ui/tape.svg', 'assets/icons/ui/tv.svg', 'assets/icons/ui/watch.svg', 'assets/icons/ui/wind.svg',
  'assets/js/season.js', 'assets/css/season.css', 'assets/icons/season/fanoos.svg', 'assets/icons/season/eidiya.svg', 'assets/js/online/tv.js', 'assets/vendor/qrcode.js', 'assets/css/experience.css',
  'assets/icons/faces/shmagh.svg', 'assets/icons/faces/ghutra.svg', 'assets/icons/faces/sheila.svg', 'assets/icons/faces/dafair.svg', 'assets/icons/faces/jadd.svg', 'assets/icons/faces/jadda.svg', 'assets/icons/faces/kid.svg', 'assets/icons/faces/saqr.svg', 'assets/icons/faces/jamal.svg', 'assets/icons/faces/finjan.svg',
  'assets/js/core.js', 'assets/js/share.js', 'assets/js/app.js', 'assets/css/app.css', 'assets/js/engines.js',
  'assets/js/data/trivia.js', 'assets/js/data/quiz.js', 'assets/js/data/words.js', 'assets/js/data/social.js',
  'assets/js/data/trivia-2.js', 'assets/js/data/quiz-2.js', 'assets/js/data/words-2.js', 'assets/js/data/social-2.js', 'assets/js/data/office.js', 'assets/js/data/extra.js', 'assets/js/games/extra.js', 'assets/css/extra.css',
  'assets/js/games/trivia.js', 'assets/js/games/outsider.js', 'assets/js/games/charades.js', 'assets/js/games/social.js',
  'assets/js/games/quizzes.js', 'assets/js/games/party.js', 'assets/js/games/skill.js', 'assets/js/games/tour.js', 'assets/js/games/mine.js',
  'assets/js/online/config.js', 'assets/js/online/net.js', 'assets/js/online/online.js',
  'assets/js/online/play-social.js', 'assets/js/online/play-quiz.js', 'assets/js/online/play-turns.js', 'assets/js/online/play-skill.js', 'assets/js/online/hafla.js',
  'assets/fonts/lalezar-arabic-400-normal.woff2', 'assets/fonts/lalezar-latin-400-normal.woff2',
  'assets/fonts/readex-pro-arabic-wght-normal.woff2', 'assets/fonts/readex-pro-latin-wght-normal.woff2',
  'assets/icons/shabbah/trivia.svg', 'assets/icons/shabbah/outsider.svg', 'assets/icons/shabbah/charades.svg', 'assets/icons/shabbah/dallah.svg', 'assets/icons/shabbah/taboo.svg', 'assets/icons/shabbah/wyr.svg', 'assets/icons/shabbah/proverbs.svg', 'assets/icons/shabbah/bomb.svg', 'assets/icons/shabbah/dialects.svg', 'assets/icons/shabbah/whois.svg', 'assets/icons/shabbah/exact.svg', 'assets/icons/shabbah/three.svg', 'assets/icons/shabbah/forehead.svg', 'assets/icons/shabbah/wave.svg', 'assets/icons/shabbah/guess.svg', 'assets/icons/shabbah/memory.svg', 'assets/icons/shabbah/duel.svg', 'assets/icons/shabbah/letters.svg', 'assets/icons/shabbah/bride.svg', 'assets/icons/shabbah/baby.svg', 'assets/icons/shabbah/bday.svg', 'assets/icons/shabbah/team.svg', 'assets/icons/shabbah/farewell.svg', 'assets/icons/shabbah/honor.svg', 'assets/icons/shabbah/welcome.svg', 'assets/icons/shabbah/tab-games.svg', 'assets/icons/shabbah/tab-online.svg', 'assets/icons/shabbah/tab-events.svg', 'assets/icons/shabbah/dice.svg', 'assets/icons/shabbah/trophy.svg', 'assets/icons/shabbah/won.svg', 'assets/icons/shabbah/lost.svg',
  'assets/icons/icon.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/* نعرض النسخة المخزّنة فوراً ونحدّثها من الشبكة في الخلفية */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
