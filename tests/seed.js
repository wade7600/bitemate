const d=(n)=>{const x=new Date('2026-12-20T10:30:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const orders=[];let id=1;
const past=[['Ama K.','Party jollof x10',600],['Kofi M.','Fried rice and chicken x4',220],['Esi B.','Waakye x6',300],['Yaw A.','Banku and tilapia x2',280]];
for(let i=1;i<=24;i++){const p=past[i%4];orders.push({id:'o'+id++,customer:p[0],items:p[1],total:p[2],status:'Delivered',due:d(-i),created:d(-i),payments:[{amount:p[2],date:d(-i)}],delivery:'Pickup'})}
orders.push({id:'o'+id++,customer:'Ama K.',items:'Party jollof x10',total:600,status:'Preparing',due:d(-1),created:d(-2),payments:[{amount:250,date:d(-2)}],delivery:'Delivery',zone:'Madina'});
orders.push({id:'o'+id++,customer:'Esi B.',items:'Jollof, chicken and egg x6',total:300,status:'New',due:d(0),created:d(0),payments:[],delivery:'Pickup'});
orders.push({id:'o'+id++,customer:'Yaw A.',items:'Waakye x4',total:280,status:'New',due:d(0),created:d(0),payments:[{amount:100,date:d(0)}],delivery:'Pickup'});
const stock=[{id:'s1',name:'Rice',qty:18,unit:'kg',low:5},{id:'s2',name:'Chicken',qty:9,unit:'kg',low:3},{id:'s3',name:'Tomatoes',qty:2,unit:'kg',low:3},{id:'s4',name:'Cooking oil',qty:0,unit:'L',low:2},{id:'s5',name:'Onions',qty:6,unit:'kg',low:2}];
const shop=[{id:'h1',ts:1,name:'Tomatoes',qty:13,unit:'kg',price:260,stockId:'s3',done:false},{id:'h2',ts:2,name:'Cooking oil',qty:6,unit:'L',price:240,stockId:'s4',done:false}];
const money=[];for(let i=1;i<=19;i++){money.push({id:'m'+i,type:'in',amount:[600,420,880,540][i%4],date:d(-i),cat:'Sales',note:'Sales'});if(i%3==0)money.push({id:'c'+i,type:'out',amount:[260,180,320][i%3],date:d(-i),cat:'Ingredients',note:'Market'})}
module.exports={recipes:[],orders,stock,money,shop,settings:{currency:'₵'}};
