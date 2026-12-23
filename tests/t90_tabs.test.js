// v90 tab bar can be read in light and dark: `node tests/t90_tabs.test.js` with the repo served on :8086
// Measures real pixels: hides the text to sample what is behind it, then compares with the text colour (WCAG contrast).
const { chromium } = require('playwright');
const D = require('./seed.js');
const PORT = process.env.PORT || 8086;
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const MODES = [['light', {}], ['dark', { colorScheme: 'dark' }], ['dark set in the app', { theme: 'dark' }], ['light set in the app, phone dark', { theme: 'light', colorScheme: 'dark' }]];

async function run(b, name, o) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, colorScheme: o.colorScheme || 'light', serviceWorkers: 'block', isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await c.addInitScript(d => { localStorage.setItem('kitchenbook', JSON.stringify(d)); localStorage.setItem('bm-moments', JSON.stringify({ greet: '2099-01-01' })); }, D);
  const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?nosplash#today`);
  await p.waitForTimeout(700);
  if (o.theme) await p.evaluate(t => { document.documentElement.dataset.theme = t; }, o.theme);
  for (const tab of ['today', 'recipes', 'orders', 'stock', 'money']) {
    await p.evaluate(t => { location.hash = t; }, tab);
    await p.waitForTimeout(500);
    const spots = await p.evaluate(() => {
      const hex = s => { const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); x.fillStyle = s; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const out = [];
      document.querySelectorAll('#tabs a').forEach(a => {
        const r = document.createRange(); r.selectNodeContents(a);
        const t = [...a.childNodes].find(n => n.nodeType === 3 && n.data.trim()); r.selectNodeContents(t);
        const q = r.getBoundingClientRect();
        out.push({ what: a.dataset.tab, sel: a.hasAttribute('aria-current'), min: 4.5, fg: hex(getComputedStyle(a).color), x: q.x, y: q.y, w: q.width, h: q.height });
        const g = a.querySelector('.badge');
        if (g && !g.hidden) { const z = g.getBoundingClientRect(); out.push({ what: 'badge', sel: false, min: 4.5, fg: hex(getComputedStyle(g).color), x: z.x + 4, y: z.y + 4, w: z.width - 8, h: z.height - 8 }); }
      });
      return out;
    });
    await p.addStyleTag({ content: '#tabs a,#tabs .badge{color:transparent!important}#tabs a{transition:none!important}' });
    await p.waitForTimeout(80);
    const shot = (await p.screenshot()).toString('base64');
    const res = await p.evaluate(async ({ shot, spots }) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + shot; await i.decode();
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
      const lum = v => { const [r, g, b] = v.map(n => { n /= 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
      return spots.map(s => {
        const d = x.getImageData(Math.round(s.x * 2), Math.round(s.y * 2), Math.max(1, Math.round(s.w * 2)), Math.max(1, Math.round(s.h * 2))).data;
        const f = lum(s.fg); const all = [];
        for (let k = 0; k < d.length; k += 4) { const b = lum([d[k], d[k + 1], d[k + 2]]); all.push((Math.max(f, b) + .05) / (Math.min(f, b) + .05)); }
        all.sort((a, b) => a - b);
        return { ...s, cr: +all[Math.floor(all.length * .05)].toFixed(2) };
      });
    }, { shot, spots });
    await p.evaluate(() => document.head.querySelectorAll('style').forEach(s => { if (/#tabs a,#tabs \.badge\{color:transparent/.test(s.textContent)) s.remove(); }));
    const s = res.find(r => r.sel);
    ok(s.cr >= s.min, `${name}: selected ${tab} name can be read (${s.cr}, needs ${s.min})`);
    const g = res.find(r => r.what === 'badge');
    if (g && tab === 'today') ok(g.cr >= g.min, `${name}: number on the Stock badge can be read (${g.cr})`);
  }
  await c.close();
}
(async () => {
  const b = await chromium.launch();
  await Promise.all(MODES.map(([n, o]) => run(b, n, o).catch(e => ok(false, n + ' stopped: ' + e.message.split('\n')[0]))));
  await b.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
