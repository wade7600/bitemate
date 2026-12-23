// v89 3D art and customer faces: `node tests/t89_faces.test.js` with the repo served on :8086
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const D0=require('./seed.js');
const PORT=process.env.PORT||8086,ROOT=path.join(__dirname,'..');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const D=JSON.parse(JSON.stringify(D0));
D.orders.push({id:'n1',customer:'Nana',items:'Waakye x1',total:30,status:'Delivered',due:'2026-12-01',created:'2026-12-01',payments:[{id:'z',amount:30,date:'2026-12-01'}],delivery:'Pickup'});
D.orders.push({id:'n2',customer:'<img src=x onerror=window.XSS=1>',items:'Waakye x1',total:30,status:'Delivered',due:'2026-12-01',created:'2026-12-01',payments:[{id:'y',amount:30,date:'2026-12-01'}],delivery:'Pickup'});
async function page(b,{hash='today',data=D}={}){const ctx=await b.newContext({viewport:{width:402,height:874},serviceWorkers:'block',isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await ctx.addInitScript(d=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.setItem('kitchenbook',JSON.stringify(d));localStorage.setItem('bm-moments',JSON.stringify({greet:new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)}))}},data);
  const p=await ctx.newPage();p.setDefaultTimeout(5000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});p.on('response',r=>{if(r.status()>=400)p.errs.push(r.status()+' '+r.url())});
  await p.goto(`http://localhost:${PORT}/?nosplash#${hash}`);await p.waitForTimeout(900);return p}
const go=async(p,h)=>{await p.evaluate(x=>location.hash=x,h);await p.waitForTimeout(350)};
const A={
 async art(b){const p=await page(b,{hash:'stock'});
  const keys=await p.evaluate(()=>[...Object.keys(LA),...MORE]),sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
  const want=[...keys.map(k=>`art/icons/${k}.webp`),...['orders','stock','recipes','money','customers','done'].map(k=>`art/empty/${k}.webp`)];
  for(const g of 'mf')for(let i=1;i<=20;i++)want.push(`art/avatars/${g}${i}.webp`);
  ok(want.every(f=>fs.existsSync(path.join(ROOT,f))),'every icon, illustration and face file exists');
  ok(want.every(f=>sw.includes(`'${f}'`)),'every picture is saved for offline use');
  const listed=[...sw.match(/const FILES=\[(.*?)\];/s)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]).filter(f=>f!=='./');
  ok(listed.every(f=>fs.existsSync(path.join(ROOT,f))),'the offline list has no missing file (one would break the update)');
  ok(/bitemate-v(89|9\d)/.test(sw),'cache is v89 or later');
  for(const h of ['today','stock','stock/shopping','recipes','money','orders','orders/customer/ama%20k.']){await go(p,h);
   const bad=await p.evaluate(async()=>{const im=[...document.querySelectorAll('#view img')];await Promise.all(im.map(i=>i.decode().catch(()=>0)));return im.filter(i=>!i.naturalWidth).map(i=>i.src)});ok(!bad.length,`all pictures load on ${h} ${bad}`)}
  ok(await p.evaluate(()=>[['Tilapia','fish'],['Bread','bread'],['Gari','flour'],['Margarine','milk'],['Groundnut paste','jar'],['Beans','beans'],['Black-eyed beans','beans'],['Green beans','greens'],['Baked beans','tin'],['Kontomire','greens']].every(([n,k])=>ingArt(n,'Ingredient')===k)&&[['Waakye','waakye'],['Banku and tilapia','banku'],['Fufu and light soup','fufu'],['Kenkey and fish','kenkey'],['Red red','redred'],['Kelewele','kelewele'],['Kontomire stew','kontomire'],['Yam and palava sauce','kontomire'],['Grilled tilapia','fish'],['Fried plantain','plantain'],['Rice and beans','waakye'],['Jollof with kelewele','jollof'],['Fried rice','friedrice']].every(([n,k])=>recipeArt({name:n,category:'Main'})===k)),'Ghanaian food gets the right picture');
  ok(await p.evaluate(()=>ingArt('Tomato paste','Ingredient')==='tin'&&ingArt('Tomatoes','Ingredient')==='tomato'&&ingArt('Rice','Ingredient')==='sack'),'tomato paste gets the tin, tomatoes stay tomatoes');
  for(const [h,sel] of [['stock','.chips'],['orders','.chips']]){await go(p,'today');await go(p,h);await p.waitForTimeout(300);
   const v=await p.evaluate(q=>{const c=document.querySelector('#view '+q),h=document.getElementById('hdbg').getBoundingClientRect(),r=c.getBoundingClientRect();return !c.classList.contains('inhd')||r.bottom<=h.bottom},sel);ok(v,h+' filter chips sit on the coloured header, so they can be read')}
  await go(p,'stock');const sharp=await p.evaluate(()=>[...document.querySelectorAll('#view .sart img')].every(i=>i.naturalWidth>=i.getBoundingClientRect().width*2.7));ok(sharp,'stock pictures are sharp on an iPhone (3x)');
  ok(!p.errs.length,'no errors: '+p.errs.join(' | '));await p.context().close()},
 async guess(b){const p=await page(b);
  const T={'Kofi M.':'m','kwame':'m','YAW A.':'m','Kwabena Ama':'','Ama Kwame':'','Tetteh Grace':'','Mohammed Aisha':'','George Mary':'','Kofi wife':'',"Kofi's wife":'','Ama husband':'',"Esi's brother":'','Mr & Mrs Mensah':'','Mr and Mrs Osei':'','Kofi & Ama':'','Mama Kofi':'f','Sister Esi':'f','Dzifa':'','Kofi Mensah':'m','Ama Serwaa Boateng':'f','Esi B.':'f','Akosua':'f','Mrs Kofi':'f','Auntie Yaw':'f','Mr. Ama':'m','Nana':'','Nana Yaw':'m','Nana Ama Serwaa':'f','Paa Kwesi':'m','Maame Esi':'f','Naa Dedei':'','Nii Lante':'m','Selorm':'','Edem':'','Jordan':'','Dr Mensah':'','Grace':'f','Emmanuel':'m','Abdul-Rahman':'m','Fatima':'f','':'','😀':'','Chris':'','Sam':'','Akua-Mansa':'f'};
  const r=await p.evaluate(t=>Object.fromEntries(Object.keys(t).map(n=>[n,guessGender(n)])),T);
  const w=Object.keys(T).filter(n=>r[n]!==T[n]).map(n=>`${n}: got "${r[n]}" want "${T[n]}"`);ok(!w.length,'name guesses: '+(w.join('; ')||Object.keys(T).length+' names right, unclear ones left blank'));
  ok(await p.evaluate(()=>![...MALE].some(n=>FEMALE.has(n))),'no name is on both lists');await p.context().close()},
 async who(b){const p=await page(b);const before=await p.evaluate(()=>JSON.stringify([S.orders,S.money,S.stock]));
  ok(await p.$('#view .whocard'),'Today invites her to add faces');
  await go(p,'orders');await p.tap('[data-act="order-filter"][data-v="customers"], [data-v="customers"]');await p.waitForTimeout(350);
  ok(await p.evaluate(()=>!document.querySelector('#view .crow .av img')&&document.querySelectorAll('#view .crow .av').length>=5),'nobody gets a face before she confirms');
  await p.tap('#view .whocard [data-act="who"]');await p.waitForTimeout(400);
  const st=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#sheet .whorow')].map(r=>[r.dataset.key,(r.querySelector('[aria-pressed="true"]')||{dataset:{}}).dataset.v||''])));
  ok(st['ama k.']==='f'&&st['kofi m.']==='m'&&st['esi b.']==='f'&&st['yaw a.']==='m','clear names are filled in: '+JSON.stringify(st));ok(st['nana']==='','Nana is left for her to choose');
  ok(!(await p.evaluate(()=>window.XSS)),'a name with code in it is shown as plain text');
  await p.tap('#sheet .whorow[data-key="nana"] [data-v="f"]');await p.tap('#sheet .whorow[data-key="yaw a."] [data-v="f"]');await p.tap('#sheet .whorow[data-key="yaw a."] [data-v="m"]');
  await p.tap('#sheet button[type=submit]');await p.waitForTimeout(600);
  const f=await p.evaluate(()=>S.settings.faces);ok(f['nana'].g==='f'&&f['yaw a.'].g==='m'&&f['ama k.'].g==='f'&&f['kofi m.'].g==='m','her choices are saved');
  ok(Object.entries(f).some(([k,v])=>k.includes('onerror')&&v.n===0&&v.g===''),'someone she skipped keeps initials, not a guess');
  const src=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#view [data-act="view-customer"]')].map(r=>[r.dataset.key,(r.querySelector('.av img')||{src:''}).src.split('/').pop()])));
  ok(/^m\d+\.webp$/.test(src['kofi m.'])&&/^m/.test(src['yaw a.'])&&/^f/.test(src['ama k.'])&&/^f/.test(src['nana']),'men get male faces, women get female faces: '+JSON.stringify(src));
  ok(new Set(Object.values(src).filter(Boolean)).size===Object.values(src).filter(Boolean).length,'no two customers share a face');
  ok(await p.evaluate(()=>JSON.stringify([S.orders,S.money,S.stock]))===before,'orders, money and stock are untouched');
  await p.reload();await p.waitForTimeout(900);ok(JSON.stringify(await p.evaluate(()=>S.settings.faces))===JSON.stringify(f),'faces are the same after reopening');
  ok(!(await p.$('#view .whocard')),'the Customers list stops asking too');
  await go(p,'today');ok(!(await p.$('#view .whocard')),'Today does not ask again');
  await go(p,'orders/customer/ama%20k.');ok(await p.$('#view .profile .av.big img'),'her page shows the face');
  const src2=()=>p.evaluate(()=>document.querySelector('#view .profile .av img').src.split('/').pop()),was=await src2();
  await p.tap('#view [data-act="face-pick"]');await p.waitForTimeout(400);ok(!(await p.$('#sheet img'))&&(await p.$$('#sheet .mf button')).length===2,'she only chooses male or female, never the face');
  await p.tap('#sheet .mf [data-v="f"]');await p.waitForTimeout(500);ok(await src2()===was,'tapping the same answer keeps the face');
  await p.tap('#view [data-act="face-pick"]');await p.waitForTimeout(400);await p.tap('#sheet .mf [data-v="m"]');await p.waitForTimeout(500);ok(/^m/.test(await src2()),'correcting to male gives a male face');
  await p.tap('#view [data-act="face-pick"]');await p.waitForTimeout(400);await p.tap('#sheet [data-act="face-none"]');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!document.querySelector('#view .profile .av img')),'she can go back to initials');
  ok(!p.errs.length,'no errors: '+p.errs.join(' | '));await p.context().close()},
 async order(b){const p=await page(b,{hash:'orders'});
  const open=async()=>{await p.evaluate(()=>orderForm());await p.waitForTimeout(400)};
  const save=async name=>{await p.fill('#f_customer',name);await p.waitForTimeout(60)};
  const st=()=>p.evaluate(()=>({hid:document.querySelector('#whoBox').hidden,g:document.querySelector('#f_who').value}));
  await open();ok((await st()).hid,'no question before a name is typed');
  await save('Kwame Boat');let s=await st();ok(!s.hid&&s.g==='m','a clear new name is filled in');
  await save('Edem');s=await st();ok(!s.hid&&s.g==='','an unclear new name is left blank');
  await p.tap('#whoBox [data-v="f"]');await p.fill('#f_items','Waakye x1');await p.fill('#f_total','40');await p.tap('#sheet button[type=submit]');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>S.settings.faces.edem&&S.settings.faces.edem.g==='f'&&S.orders.some(o=>o.customer==='Edem')),'the order and her choice are saved');
  await open();await save('edem');ok((await st()).hid,'a returning customer is never asked again');
  await save('Selorm');await p.fill('#f_items','Waakye x1');await p.fill('#f_total','40');await p.tap('#sheet button[type=submit]');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>S.orders.some(o=>o.customer==='Selorm')&&S.settings.faces.selorm.n===0),'skipping the question still saves the order, with initials');
  await open();await save('Selorm');ok((await st()).hid,'someone she skipped is not asked about again');
  await save('Esi B.');ok(/^Is Esi B\. male or female/.test(await p.textContent('#whoQ')),'an existing customer is not called new');
  const rec=n=>p.evaluate(x=>S.settings.faces[x],n),fin=async()=>{await p.fill('#f_items','Waakye x1');await p.fill('#f_total','40');await p.tap('#sheet button[type=submit]');await p.waitForTimeout(500)};
  await open();await save('Senam');await p.tap('#whoBox [data-v="f"]');await save('Kwame Boat');ok((await st()).g==='m','a tap for one person never carries over to another');
  await save('Senam');await p.tap('#whoBox [data-v="f"]');await save('Yaw A.');ok((await st()).g==='m','nor to an existing customer');await p.evaluate(()=>closeSheet());await p.waitForTimeout(350);
  await open();await save('Akosua P.');ok((await st()).g==='f','a new form starts fresh');await p.tap('#whoBox [data-v="f"]');ok((await st()).g==='','tapping again clears a filled-in answer');await fin();ok((await rec('akosua p.')).n===0,'so a clear name can be skipped too');
  await open();await save('Kofi Boat');await fin();const old=await rec('kofi boat');
  const edit=async(a,b)=>{await p.evaluate(x=>orderForm(S.orders.find(o=>o.customer===x)),a);await p.waitForTimeout(350);await save(b);return st()};
  await edit('Kofi Boat','Kofi Boatt');await fin();ok(old.g==='m'&&JSON.stringify(await rec('kofi boatt'))===JSON.stringify(old)&&!(await rec('kofi boat')),'correcting the spelling keeps the same face');
  ok((await edit('Kofi Boatt','Abena Boatt')).g==='f','changing to a woman asks as a new person');await fin();ok((await rec('abena boatt')).g==='f','and she gets a female face');
  ok(await p.evaluate(()=>{const F=S.settings.faces;S.settings.faces={...F,'bad one':{g:'f',n:99},'worse':{}};S.orders.push({id:'b1',customer:'Bad One',items:'x',total:1,payments:[]},{id:'b2',customer:'Worse',items:'x',total:1,payments:[]},{id:'b3',customer:'constructor',items:'x',total:1,payments:[]},{id:'b4',customer:'__proto__',items:'x',total:1,payments:[]});const n=freeFace('f','Someone');render();return n>=1&&n<=20&&faceRec('Worse')===null&&customers().length>5}),'damaged saved faces and odd names cannot break it');
  const r=await p.evaluate(()=>{S.orders=[];S.settings.faces={};const seen=[];for(let i=0;i<40;i++){const n='Man '+i;S.orders.push({id:'q'+i,customer:n,items:'x',total:1,payments:[],created:'2026-12-01'});setFace(n,'m');seen.push(S.settings.faces[ckey(n)].n)}return seen});
  ok(new Set(r.slice(0,20)).size===20&&new Set(r.slice(20)).size===20&&Math.min(...r)===1&&Math.max(...r)===20,'all 20 faces are used before any repeats, then shared evenly');
  const rnd=await p.evaluate(()=>{const seqs=[];for(let t=0;t<30;t++){S.orders=[];S.settings.faces={};const q=[];for(let i=0;i<20;i++){const n='Lady '+i;S.orders.push({id:'l'+i,customer:n,items:'x',total:1,payments:[]});setFace(n,'f');q.push(S.settings.faces[ckey(n)].n)}seqs.push(q)}return seqs});
  ok(rnd.every(q=>new Set(q).size===20),'30 random runs of 20 customers: never a repeat');ok(new Set(rnd.map(String)).size===30&&new Set(rnd.map(q=>q[0])).size>4,'the order really is random');
  const note=k=>p.evaluate(k=>{S.orders=[];S.settings.faces={};for(let i=0;i<k;i++){S.orders.push({id:'z'+i,customer:'Lady '+i,items:'x',total:1,payments:[]});setFace('Lady '+i,'f')}return lowFaces()},k);
  ok(await note(16)===''&&/Only 2 female pictures left/.test(await note(18))&&/All female pictures are used/.test(await note(20)),'it says when it is time to add more pictures');
  ok(await p.evaluate(()=>{FACES.f=21;const n=freeFace('f','Lady new');FACES.f=20;return n===21}),'newly added pictures are used first');
  const w=await p.evaluate(()=>{const F='Abena Yaa Esi Efua Akua Akosua Adwoa Araba Afia Ekua Mary Grace Ruth Sarah Janet Rita Diana Doris Gifty Helena Irene Jane Kate'.split(' ');S.orders=F.map((n,i)=>({id:'w'+i,customer:n,items:'x',total:1,payments:[],created:'2026-12-01'}));S.settings.faces={};whoSheet();const R=[...document.querySelectorAll('#sheet .whorow')];[0,4,9].forEach(i=>whoSet(R[i],''));document.querySelector('#sheetForm').requestSubmit();return F.map(n=>faceRec(n)).filter(f=>f&&f.n).map(f=>f.n)});
  ok(w.length===20&&new Set(w).size===20,'faces freed in the list are reused before any repeats: '+new Set(w).size+' of '+w.length);
  ok(!p.errs.length,'no errors: '+p.errs.join(' | '));await p.context().close()}
};
(async()=>{const b=await chromium.launch();const only=process.argv[2];
 const run=Object.keys(A).filter(k=>!only||only.split(',').includes(k));await Promise.all(run.map(k=>A[k](b).catch(e=>ok(false,k+' stopped: '+e.message.split('\n')[0]))));
 await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})();
