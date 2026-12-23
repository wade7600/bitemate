// v90 text can be read on every screen: `node tests/t90_text.test.js [dark|light] [list]` with the repo served on :8086
// Hides all text, samples the real pixels behind each piece, and compares (WCAG: 4.5, or 3 for large text in light; dark holds everything to 4.5).
const { chromium } = require('playwright');
const D = JSON.parse(JSON.stringify(require('./seed.js')));
const PORT = process.env.PORT || 8086;
const theme = process.argv[2] || 'dark', list = process.argv[3] === 'list';
const extra = [['Akosua F.', 'Jollof x3', 150, 0], ['Efua M.', 'Waakye x4', 200, 80], ['Nana', 'Banku x1', 60, 0]];
extra.forEach((x, i) => D.orders.push({ id: 'x' + i, customer: x[0], items: x[1], total: x[2], status: 'Delivered', due: '2026-12-1' + i, created: '2026-12-1' + i, payments: [{ id: 'a', amount: x[2] - x[3], date: '2026-12-1' + i }], delivery: 'Pickup', source: 'WhatsApp' }));
D.orders.push({ id: 'rd', customer: 'Yaa', items: 'Kelewele x2', total: 40, status: 'Ready', due: '2026-12-20', created: '2026-12-20', payments: [], delivery: 'Delivery', address: 'Hall 3', zone: 'Legon', deliveryFee: 10 });
D.stock.forEach(s => { s.unitCost = 20; s.category = 'Ingredient'; });
D.stock.push({ id: 'pk', name: 'Foil trays', qty: 10, unit: 'pieces', low: 20, category: 'Packaging' });
D.recipes = [{ id: 'r1', name: 'Party jollof', category: 'Main', servings: 4, price: 60, ingredients: [{ name: 'Rice', qty: 1, unit: 'kg' }, { name: 'Cooking oil', qty: 1, unit: 'L' }], method: 'Fry, then steam.' }, { id: 'r2', name: 'Waakye', category: 'Main', servings: 4, price: 5, ingredients: [{ name: 'Rice', qty: 2, unit: 'kg' }] }, { id: 'r3', name: 'Kelewele', category: 'Side', servings: 2, price: 20, ingredients: [] }];
D.money.push({ id: 'k1', type: 'out', cat: 'pack', amount: 90, date: '2026-12-20', note: 'Foil trays' }, { id: 'k2', type: 'out', cat: 'food', amount: 300, date: '2026-12-20', note: 'Market' });
const tap = a => `(()=>{const e=document.querySelector('${a}');if(!e)throw new Error('missing ${a.replace(/["']/g, '')}');e.click()})()`;
// name, tab, script to run after the tab opens
const SCREENS = [
  ['Today', 'today'], ['Recipes', 'recipes'], ['Recipe', 'recipes', tap('#view [data-act="open-recipe"][data-id="r1"]')], ['Orders to do', 'orders'],
  ['Orders done', 'orders', "U.orderF='done';render()"], ['Orders owing', 'orders', "U.orderF='owing';render()"], ['Customers', 'orders', "U.orderF='customers';render()"],
  ['Top spenders', 'orders', "U.orderF='customers';U.custSort='top';render()"], ['Customer page', 'orders/customer/ama%20k.'], ['Order details', 'orders', tap('#view [data-act="order-more"]')],
  ['Log an order', 'orders', 'orderForm()'], ['Payment', 'orders', "paySheet(S.orders.find(o=>o.status==='Preparing').id)"], ["Who's who", 'orders', 'whoSheet()'],
  ['Male or female', 'orders/customer/ama%20k.', tap('[data-act="face-pick"]')], ['Stock', 'stock'], ['Stock low', 'stock', "U.stockF='low';render()"], ['Stock item', 'stock', 'stockForm(S.stock[0])'],
  ['Shopping', 'stock/shopping'], ['Money', 'money'], ['Money details', 'money', tap('#view [data-act="md-open"]')], ['Settings', 'today', tap('#settingsBtn')],
];

async function screen(b, [name, hash, js]) {
  const c = await b.newContext({ viewport: { width: 393, height: 2600 }, colorScheme: theme, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await c.addInitScript(d => {
    localStorage.setItem('kitchenbook', JSON.stringify(d)); localStorage.setItem('bm-moments', JSON.stringify({ greet: '2026-12-20' }));
    const t = new Date('2026-12-20T10:30:00').getTime(), d0 = Date.now(), OD = Date;
    window.Date = class extends OD { constructor(...x) { super(...(x.length ? x : [t + (OD.now() - d0)])); } static now() { return t + (OD.now() - d0); } };
  }, D);
  const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/?nosplash#${hash}`);
  await p.waitForTimeout(900);
  if (js) { await p.evaluate(js); await p.waitForTimeout(600); }
  const spots = await p.evaluate(DARK => {
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
    const sheet = document.getElementById('sheet'), out = [], roots = sheet ? [sheet] : [document.querySelector('header.top'), document.getElementById('view'), document.getElementById('strip'), document.querySelector('.fab')].filter(Boolean);
    for (const root of roots) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode; if (!n.data.trim()) continue; const e = n.parentElement, s = getComputedStyle(e);
        if (s.visibility === 'hidden' || e.closest('option,select,datalist,script,style,button:disabled')) continue;
        let o = 1; for (let x = e; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; if (o < .05) continue;
        const r = document.createRange(); r.selectNodeContents(n); const z0 = [...r.getClientRects()].find(z => z.width > 4 && z.height > 4); if (!z0) continue;
        const eb = s.overflow !== 'visible' ? e.getBoundingClientRect() : z0; // text cut with … does not run on under its neighbour
        const q = { x: Math.max(z0.x, eb.x), y: z0.y, height: z0.height }; q.width = Math.min(z0.right, eb.right) - q.x; if (q.width < 4) continue;
        const top = document.elementFromPoint(Math.min(q.x + q.width / 2, 392), q.y + q.height / 2); if (!top || !(e.contains(top) || top.contains(e))) continue;
        const f = rgba(s.color); f[3] = f[3] / 255 * o; const px = parseFloat(s.fontSize), big = !DARK && (px >= 24 || (px >= 18.6 && +s.fontWeight >= 700));
        let path = []; for (let x = e; x && x.id !== 'view' && x.id !== 'sheet' && path.length < 3; x = x.parentElement) path.unshift(x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className.trim() ? '.' + x.className.trim().split(/\s+/).join('.') : ''));
        out.push({ t: n.data.trim().slice(0, 30), f, min: big ? 3 : 4.5, x: q.x, y: q.y, w: q.width, h: q.height, path: path.join(' > ') });
      }
    }
    return out;
  }, theme === 'dark');
  await p.addStyleTag({ content: '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;transition:none!important;animation:none!important;caret-color:transparent!important;text-decoration-color:transparent!important}' });
  await p.waitForTimeout(120);
  const shot = (await p.screenshot()).toString('base64');
  const res = await p.evaluate(async ({ shot, spots }) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + shot; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
    const lum = v => { const [r, g, b] = v.map(n => { n /= 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
    return spots.map(s => {
      const d = x.getImageData(Math.round(s.x), Math.round(s.y), Math.max(1, Math.round(s.w)), Math.max(1, Math.round(s.h))).data, all = [];
      for (let k = 0; k < d.length; k += 4) { const bg = [d[k], d[k + 1], d[k + 2]], a = s.f[3], fg = [0, 1, 2].map(j => s.f[j] * a + bg[j] * (1 - a)), F = lum(fg), B = lum(bg); all.push((Math.max(F, B) + .05) / (Math.min(F, B) + .05)); }
      all.sort((a, b) => a - b); return { t: s.t, path: s.path, min: s.min, cr: +all[Math.floor(all.length * .2)].toFixed(2) };
    });
  }, { shot, spots });
  await c.close();
  return { name, n: res.length, bad: res.filter(r => r.cr < r.min), errs };
}
(async () => {
  const b = await chromium.launch(); const q = [...SCREENS], done = [];
  await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) { const s = q.shift(); done.push(await screen(b, s).catch(e => ({ name: s[0], n: 0, bad: [], errs: ['stopped: ' + e.message.split('\n')[0]] }))); } }));
  await b.close(); let fails = 0;
  SCREENS.forEach(([n]) => {
    const r = done.find(d => d.name === n), good = r.n > 5 - (n === 'Male or female' ? 2 : 0) && !r.bad.length && !r.errs.length; if (!good) fails++;
    console.log(`${good ? 'PASS' : 'FAIL'} ${theme}, ${n}: ${r.n} pieces of text, ${r.bad.length} too dim ${r.errs.join(' ')}`);
    if (list || !good) { const seen = new Set(); r.bad.forEach(x => { const k = x.path + x.cr; if (!seen.has(k)) { seen.add(k); console.log(`     ${x.cr} (needs ${x.min}) "${x.t}"  ${x.path}`); } }); }
  });
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
