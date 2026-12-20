// v87 chef tips on Orders, Stock, Recipes and Money: `node tests/t87_tips.test.js` with the repo served on :8086
const {chromium}=require('playwright');const D0=require('./seed.js');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const D=JSON.parse(JSON.stringify(D0));const day=n=>{const x=new Date('2026-12-20T10:30:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
D.stock.forEach(s=>{s.unitCost={Rice:25,Chicken:60,Tomatoes:20,'Cooking oil':40,Onions:15}[s.name]});
D.recipes=[{id:'r1',name:'Party jollof',category:'Rice',servings:10,price:60,ingredients:[{name:'Rice',qty:3,unit:'kg'},{name:'Cooking oil',qty:1,unit:'L'}]},
           {id:'r2',name:'Waakye',category:'Rice',servings:4,price:15,ingredients:[{name:'Rice',qty:2,unit:'kg'},{name:'Cooking oil',qty:.5,unit:'L'}]}];
const ama=D.orders.find(o=>o.status==='Preparing');ama.lines=[{recipeId:'r1',portions:10}];
const esi=D.orders.find(o=>o.customer==='Esi B.'&&o.status==='New');esi.lines=[{recipeId:'r1',portions:6}];
[41,31,21].forEach((n,i)=>D.orders.push({id:'ef'+i,customer:'Efua M.',items:'Waakye x2',total:120,status:'Delivered',due:day(-n),created:day(-n),payments:[{id:'pe'+i,amount:120,date:day(-n)}],delivery:'Pickup'}));
D.orders.push({id:'ow1',customer:'Kwame D.',items:'Waakye x4',total:280,status:'Delivered',due:day(-3),created:day(-4),payments:[{id:'p9',amount:100,date:day(-4)}],delivery:'Pickup'});
async function page(b,{reduce=false,hash='orders'}={}){const ctx=await b.newContext({viewport:{width:402,height:874},serviceWorkers:'block',isMobile:true,hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'});
  await ctx.addInitScript(([d])=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');sessionStorage.setItem('nosplash','1');localStorage.setItem('kitchenbook',JSON.stringify(d));localStorage.setItem('bm-moments',JSON.stringify({greet:'2026-12-20'}))}
    const t=new Date('2026-12-20T10:30:00').getTime(),d0=Date.now(),OD=Date;window.Date=class extends OD{constructor(...x){super(...(x.length?x:[t+(OD.now()-d0)]))}static now(){return t+(OD.now()-d0)}}},[D]);
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});
  await p.goto('http://localhost:8086/?nosplash#'+hash);await p.waitForTimeout(1500);return p}
const tip=p=>p.$eval('#view .tipv .tv-t',e=>e.textContent).catch(()=>'');
(async()=>{const b=await chromium.launch();
 let p=await page(b,{hash:'orders'});
 ok(await p.$('#view .tipv'),'Orders shows a chef tip');
 const seen=new Set();for(let i=0;i<5;i++){seen.add(await tip(p));await p.tap('#view .tipv .tv-av');await p.waitForTimeout(450)}
 const all=[...seen].join(' | ');console.log('   orders tips:',all);
 ok(/Kwame still owes ₵180/.test(all),'payment reminder uses the real balance');
 ok(/Efua usually orders every 10 days\. It's been 21 days\./.test(all),'a quiet regular customer is noticed');
 ok(/Cooking oil is out, and 2 open orders need 1\.6 L/.test(all),'open orders need more cooking oil (from recipe lines)');
 while(!/Kwame/.test(await tip(p))){await p.tap('#view .tipv .tv-av');await p.waitForTimeout(300)}
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);await p.tap('#view .tipv .tv-go');await p.waitForTimeout(600);
 const clip=await p.evaluate(()=>navigator.clipboard.readText().catch(()=>''));
 ok(/Kwame/.test(clip)&&/₵180/.test(clip)&&/enjoyed the waakye/.test(clip),'reminder copies a polite message: '+clip.slice(0,60));
 ok(/Copied/.test(await tip(p)),'she confirms it was copied');await p.reload();await p.waitForTimeout(1500);
 while(!/Kwame/.test(await tip(p))){await p.tap('#view .tipv .tv-av');await p.waitForTimeout(300)}
 await p.tap('#view .tipv .tv-x');await p.waitForTimeout(500);
 const after=new Set();for(let i=0;i<5;i++){after.add(await tip(p));if(!(await p.$('#view .tipv')))break;await p.tap('#view .tipv .tv-av');await p.waitForTimeout(300)}
 ok(![...after].some(t=>/Kwame/.test(t)),'dismissed tip stays hidden');
 await p.reload();await p.waitForTimeout(1500);const again=new Set();for(let i=0;i<5;i++){again.add(await tip(p));await p.tap('#view .tipv .tv-av');await p.waitForTimeout(300)}
 ok(![...again].some(t=>/Kwame/.test(t)),'still hidden after reopening today');
 // recipes: the price coach
 await p.evaluate(()=>location.hash='#recipes');await p.waitForTimeout(900);
 let rs='';for(let i=0;i<4;i++){rs=await tip(p);if(/goal/.test(rs))break;await p.tap('#view .tipv .tv-av');await p.waitForTimeout(300)}
 ok(/Waakye costs ₵17\.50 a plate/.test(rs)&&/₵35 hits your 50% goal/.test(rs),'price coach: '+rs);
 await p.tap('#view .tipv .tv-go');await p.waitForTimeout(700);
 ok(await p.evaluate(()=>S.recipes.find(r=>r.id==='r2').price===35),'"Use ₵35" updates the recipe price');
 ok(await p.evaluate(()=>{const b=document.querySelector('.toast .toast-btn');return !!b&&/Undo/.test(b.textContent)}),'price change offers Undo');
 ok(/Done\. Waakye now keeps you ₵17\.50 a plate\./.test(await tip(p)),'she confirms the price fix: '+await tip(p));
 // stock
 await p.evaluate(()=>location.hash='#stock');await p.waitForTimeout(900);let st='';
 for(let i=0;i<4;i++){st=await tip(p);if(/Cooking oil/i.test(st))break;await p.tap('#view .tipv .tv-av');await p.waitForTimeout(300)}
 ok(/Cooking oil is out/i.test(st),'stock tip: '+st);
 // money
 await p.evaluate(()=>location.hash='#money');await p.waitForTimeout(900);const mn=await tip(p);
 ok(/ahead|behind|spending|unpaid/.test(mn)&&!/You've kept/.test(mn),'money tip does not repeat the hero: '+mn);
 // today: the floating button never covers Mark Ready
 await p.evaluate(()=>location.hash='#today');await p.waitForTimeout(1200);
 const cover=await p.evaluate(()=>{const f=document.querySelector('.fab'),b=document.querySelector('#view button[data-act="next-status"]');if(!f||!b)return false;
   const r=f.getBoundingClientRect(),q=b.getBoundingClientRect(),vis=getComputedStyle(f).opacity!=='0'&&getComputedStyle(f).visibility!=='hidden';
   return vis&&!(r.right<q.left||r.left>q.right||r.bottom<q.top||r.top>q.bottom)});
 ok(!cover,'"Log an order" does not cover Mark Ready');
 ok(p.errs.length===0,'no console errors: '+p.errs.join(' | '));await p.context().close();
 // reduced motion: still picture, no video
 p=await page(b,{reduce:true,hash:'orders'});ok(await p.$('#view .tipv'),'tip shows with reduced motion');
 ok(!(await p.$('#view .tipv video')),'no video in the tip with reduced motion');await p.context().close();
 await b.close();console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})();
