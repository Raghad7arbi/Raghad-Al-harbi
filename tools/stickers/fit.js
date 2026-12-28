// يضبط إطار كل أيقونة على حدود رسمتها (مربع موحّد). تشغيل من جذر المستودع: node tools/stickers/fit.js
const { chromium } = require('playwright'); const fs = require('fs');
const DIR = 'assets/icons/shabbah';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('.svg'))) {
    let svg = fs.readFileSync(`${DIR}/${f}`, 'utf8');
    await p.setContent(svg);
    const bb = await p.evaluate(() => {
      const s = document.querySelector('svg'); s.setAttribute('width', 800); s.setAttribute('height', 800);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const el of s.querySelectorAll('path,circle,ellipse,rect,polygon')) {
        if (el.closest('defs')) continue;
        const r = el.getBBox(), m = el.getCTM(), inv = s.getCTM().inverse(), t = inv.multiply(m);
        const sw = (el.getAttribute('stroke') && el.getAttribute('stroke') !== 'none' ? parseFloat(el.getAttribute('stroke-width') || 1) : 0) / 2;
        for (const [x, y] of [[r.x - sw, r.y - sw], [r.x + r.width + sw, r.y - sw], [r.x - sw, r.y + r.height + sw], [r.x + r.width + sw, r.y + r.height + sw]]) {
          const q = new DOMPoint(x, y).matrixTransform(t); x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y);
        }
      }
      return [x0, y0, x1, y1];
    });
    const [x0, y0, x1, y1] = bb, side = Math.max(x1 - x0, y1 - y0) + 4;
    svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${((x0 + x1 - side) / 2).toFixed(1)} ${((y0 + y1 - side) / 2).toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}"`);
    fs.writeFileSync(`${DIR}/${f}`, svg);
  }
  const names = 'trivia outsider charades dallah taboo wyr proverbs bomb dialects whois emoji guess memory duel letters bride baby bday team farewell honor welcome tab-games tab-online tab-events dice trophy won lost'.split(' ');
  await p.setViewportSize({ width: 920, height: 600 });
  await p.setContent('<style>body{margin:0;padding:14px;background:#3B3570;display:grid;grid-template-columns:repeat(6,138px);gap:12px;font:12px sans-serif;color:#fff;text-align:center}img{width:126px;height:126px}div{background:#4a448a;border-radius:16px;padding:6px}</style>' +
    names.map((n) => `<div><img src="data:image/svg+xml;base64,${fs.readFileSync(`${DIR}/${n}.svg`).toString('base64')}"><br>${n}</div>`).join(''));
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/claude-0/s/297385503233/scratchpad/sticker/all.png', fullPage: true }); await b.close(); console.log('ok');
})();
