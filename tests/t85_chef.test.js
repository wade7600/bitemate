// v85 chef moments: run with `node tests/t85_chef.test.js` while the repo root is served on :8086
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const D=require('./seed.js');
const ROOT=path.join(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
async function page(b,{mem=null,reduce=false}={}){const ctx=await b.newContext({viewport:{width:402,height:874},serviceWorkers:'block',isMobile:true,hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'});
  await ctx.addInitScript(([d,m])=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');sessionStorage.setItem('nosplash','1');localStorage.setItem('kitchenbook',JSON.stringify(d));if(m)localStorage.setItem('bm-moments',JSON.stringify(m));else localStorage.removeItem('bm-moments')}
    const t=new Date('2026-12-20T10:30:00').getTime(),d0=Date.now(),OD=Date;window.Date=class extends OD{constructor(...x){super(...(x.length?x:[t+(OD.now()-d0)]))}static now(){return t+(OD.now()-d0)}}},[D,mem]);
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});
  await p.goto('http://localhost:8086/?nosplash#today');await p.waitForTimeout(1800);return p}
const txt=p=>p.$eval('.chefv .cv-t',e=>e.textContent).catch(()=>'');
const src=p=>p.$eval('.chefv video.on',e=>e.currentSrc||e.src).catch(()=>'');
(async()=>{const b=await chromium.launch();
 // A + B: greeting once a day, card renders
 let p=await page(b);
 ok(await p.$('#chefMoment'),'greeting shows on the first open of the day');
 const hd=await p.$eval('#chefMoment',e=>e.textContent).catch(()=>'');ok(/Good morning, Chef\./.test(hd)&&/1 late/.test(hd),'greeting uses the header counts: '+hd.replace(/\s+/g,' ').slice(0,80));
 await p.waitForTimeout(400);await p.tap('#chefMoment',{force:true});await p.waitForTimeout(800);ok(!(await p.$('#chefMoment')),'greeting closes on tap');
 ok(await p.$eval('#view .bento',e=>e.firstElementChild.classList.contains('chefv')).catch(()=>false),'chef card is first in the Today bento');
 await p.waitForTimeout(600);const t0=await txt(p);ok(t0.length>5,'bubble has a line: '+t0);ok(/card-idle\.(webm|mp4)/.test(await src(p)),'idle clip plays');
 // C: tap
 await p.tap('.chefv .cv-stage');await p.waitForTimeout(900);const s1=await src(p),l1=await txt(p);
 ok(/card-(talk|wave|wink)/.test(s1),'single tap: a joke, or now and then a wave or wink ('+s1.split('/').pop()+')');ok(l1!==t0,'single tap gives a new line: '+l1);
 if(/card-talk/.test(s1)){await p.waitForTimeout(3900);ok(/card-laugh/.test(await src(p))&&(await txt(p))!==l1,'joke punchline with a laugh: '+await txt(p))}
 await p.waitForTimeout(5200);await p.evaluate(()=>{const s=document.querySelector('.chefv .cv-stage');s.click();setTimeout(()=>s.click(),90)});await p.waitForTimeout(900);
 ok(/card-tickle/.test(await src(p)),'double tap plays the tickle clip');ok(/tickl|apron|fair|jollof/i.test(await txt(p)),'tickle line: '+await txt(p));
 // D: Mark Ready
 await p.waitForTimeout(6000);const nx=await p.$('.bento .nx');await nx.tap();await p.waitForTimeout(700);ok(await p.evaluate(()=>!!document.querySelector('#cmFx')&&document.querySelector('#cmFx').children.length>0),'Mark Ready pops confetti');await p.waitForTimeout(900);
 ok(/One down! Esi is next\./.test(await txt(p)),'Mark Ready line: '+await txt(p));ok(/card-cheer/.test(await src(p)),'Mark Ready plays the cheer clip');
 // G: other tab pauses
 await p.evaluate(()=>location.hash='#orders');await p.waitForTimeout(800);ok(await p.evaluate(()=>[...document.querySelectorAll('.chefv video')].every(v=>v.paused)),'clips pause off the Today tab');
 ok(p.errs.length===0,'no console errors: '+p.errs.join(' | '));
 // second open the same day: no greeting
 await p.reload();await p.waitForTimeout(1800);ok(!(await p.$('#chefMoment')),'no second greeting the same day');await p.context().close();
 // E: all done, after the Undo toast
 p=await page(b,{mem:{greet:'2026-12-20'}});
 for(let i=0;i<9;i++){const n=await p.$('.bento .nx');if(!n)break;await n.tap();await p.waitForTimeout(900)}
 ok(!(await p.$('#chefMoment')),'all-done waits while the Undo toast is up');
 await p.waitForTimeout(7500);const dn=await p.$eval('#chefMoment',e=>e.textContent).catch(()=>'');ok(/All done for today\./.test(dn),'all-done moment after the toast');
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('bm-moments')).done==='2026-12-20'),'all-done remembered for today');
 ok(p.errs.length===0,'no console errors (all done): '+p.errs.join(' | '));await p.context().close();
 // F: reduced motion
 p=await page(b,{reduce:true});ok(await p.$('#chefMoment'),'greeting still shows with reduced motion');
 ok(!(await p.$('#chefMoment video')),'no full-screen video with reduced motion');await p.tap('#chefMoment',{force:true});await p.waitForTimeout(700);
 ok(await p.evaluate(()=>[...document.querySelectorAll('.chefv video')].every(v=>v.paused)),'card clips stay still with reduced motion');await p.context().close();
 // H: offline cache
 const sw=fs.readFileSync(ROOT+'/sw.js','utf8');ok(/bitemate-v90/.test(sw),'cache bumped to v90');
 const files=[...sw.matchAll(/'(art\/chef\/[^']+)'/g)].map(m=>m[1]);ok(files.length>=10&&files.every(f=>fs.existsSync(ROOT+'/'+f)),'chef files are cached and exist ('+files.length+')');
 // J: on the first open of the day the hello waits behind the splash, so you land on her, not on Today
 {const ctx=await b.newContext({viewport:{width:402,height:874},serviceWorkers:'block'});await ctx.addInitScript(([d])=>{if(!sessionStorage.getItem('s2')){sessionStorage.setItem('s2','1');localStorage.setItem('kitchenbook',JSON.stringify(d));localStorage.removeItem('bm-moments')}
   const t=new Date('2026-12-20T10:30:00').getTime(),d0=Date.now(),OD=Date;window.Date=class extends OD{constructor(...x){super(...(x.length?x:[t+(OD.now()-d0)]))}static now(){return t+(OD.now()-d0)}}},[D]); /* she sleeps 10pm to 5am, so pin the clock to the morning */
  const q=await ctx.newPage();await q.goto('http://localhost:8086/#today');await q.waitForTimeout(700);
  const st=await q.evaluate(()=>({sp:!!document.getElementById('splash'),m:!!document.getElementById('chefMoment'),op:getComputedStyle(document.getElementById('chefMoment')||document.body).opacity}));
  ok(st.sp&&st.m&&st.op==='1','hello is ready behind the splash');
  await q.waitForFunction(()=>!document.getElementById('splash'),null,{timeout:15000});await q.waitForTimeout(150);
  ok(await q.evaluate(()=>!!document.getElementById('chefMoment')),'splash reveals the chef, not Today');
  ok(/Here.s your day\./.test(await q.$eval('#chefMoment .cm-h1',e=>e.textContent)),'heading is "Here\'s your day." (the splash already said hello)');await ctx.close()}
 // I: the service worker answers video byte ranges from the offline cache (Safari needs 206)
 {const ctx=await b.newContext({serviceWorkers:'allow'});const q=await ctx.newPage();await q.goto('http://localhost:8086/?nosplash');
  await q.evaluate(()=>navigator.serviceWorker.ready);await q.reload();await q.waitForTimeout(800);
  const r=await q.evaluate(async()=>{const x=await fetch('art/chef/card-idle.mp4',{headers:{Range:'bytes=0-99'}});const y=await fetch('art/chef/card-idle.mp4',{headers:{Range:'bytes=100-'}});return [x.status,(await x.arrayBuffer()).byteLength,x.headers.get('content-range'),y.status,y.headers.get('content-range')]});
  ok(r[0]===206&&r[1]===100&&/^bytes 0-99\/\d+$/.test(r[2])&&r[3]===206&&/^bytes 100-/.test(r[4]),'video ranges served as 206 from cache: '+r.join(' '));await ctx.close()}
 await b.close();console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})();
