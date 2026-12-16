'use strict';
// OSRS GE Tracker dashboard. Requires Node 20+. No dependencies or credentials for public item pricing.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const PORT = Number(process.env.PORT) || 8765;
const INTERVAL = 15 * 60 * 1000;
const items = new Map();
const recipes = [
  // Smithing: item, bar quantities, level, XP, approximate item-cycle seconds.
  {skill:'Smithing',name:'Bronze dagger',lvl:1,xp:12.5,out:1205,ingredients:[[2349,1]],cycle:3},
  {skill:'Smithing',name:'Bronze axe',lvl:1,xp:12.5,out:1351,ingredients:[[2349,1]],cycle:3},
  {skill:'Smithing',name:'Mithril dagger',lvl:50,xp:50,out:1209,ingredients:[[2359,1]],cycle:3},
  {skill:'Smithing',name:'Mithril platebody',lvl:68,xp:187.5,out:1121,ingredients:[[2359,5]],cycle:15},
  {skill:'Smithing',name:'Adamant dagger',lvl:70,xp:62.5,out:1211,ingredients:[[2361,1]],cycle:3},
  {skill:'Smithing',name:'Adamant platebody',lvl:88,xp:312.5,out:1123,ingredients:[[2361,5]],cycle:15},
  {skill:'Smithing',name:'Rune dagger',lvl:85,xp:75,out:1213,ingredients:[[2363,1]],cycle:3},
  {skill:'Smithing',name:'Rune platebody',lvl:99,xp:375,out:1127,ingredients:[[2363,5]],cycle:15},
  // Herblore: unfinished potion + secondary => four-dose potion, 1 action per potion.
  {skill:'Herblore',name:'Attack potion (4)',lvl:3,xp:25,out:2428,ingredients:[[91,1],[221,1]]},
  {skill:'Herblore',name:'Strength potion (4)',lvl:12,xp:50,out:113,ingredients:[[95,1],[225,1]]},
  {skill:'Herblore',name:'Restore potion (4)',lvl:22,xp:62.5,out:2430,ingredients:[[97,1],[223,1]]},
  {skill:'Herblore',name:'Prayer potion (4)',lvl:38,xp:87.5,out:2434,ingredients:[[99,1],[231,1]]},
  {skill:'Herblore',name:'Super attack (4)',lvl:45,xp:100,out:2436,ingredients:[[101,1],[221,1]]},
  {skill:'Herblore',name:'Super strength (4)',lvl:55,xp:125,out:2440,ingredients:[[105,1],[225,1]]},
  {skill:'Herblore',name:'Super restore (4)',lvl:63,xp:142.5,out:3024,ingredients:[[3004,1],[223,1]]},
  {skill:'Herblore',name:'Super defence (4)',lvl:66,xp:150,out:2442,ingredients:[[107,1],[239,1]]},
  {skill:'Herblore',name:'Ranging potion (4)',lvl:72,xp:162.5,out:2444,ingredients:[[109,1],[245,1]]}
];
const ids = [...new Set(recipes.flatMap(r => [r.out, ...r.ingredients.map(x=>x[0])]))];
let lastAttempt = null, lastSuccess = null, lastError = '', refreshing = false;
const price = (v) => typeof v==='number' && Number.isFinite(v) && v>=0 ? v : typeof v==='string' && /^\d+(?:\.\d+)?$/.test(v) ? Number(v) : null;
function unwrap(json){return json?.data?.item ?? json?.data ?? json?.item ?? json;}
function parseItem(body, id){
  const x=unwrap(body);
  // GE Tracker official SDK calls these `buying` (offers to buy) and `selling` (offers to sell).
  // Some versions wrap latest data; never silently substitute reference/average price for actionable quotes.
  const v=x?.latest ?? x;
  const bid=price(v?.buying ?? v?.buy_price ?? v?.buyPrice);
  const ask=price(v?.selling ?? v?.sell_price ?? v?.sellPrice);
  if(bid===null||ask===null)throw Error('No validated buying/selling quotes returned for item '+id);
  return {id,bid,ask,source:'GE Tracker',observedAt:Date.now()};
}
async function one(id){
  const controller=new AbortController();const t=setTimeout(()=>controller.abort(),11000);
  try{
    const res=await fetch('https://www.ge-tracker.com/api/items/'+id,{headers:{Accept:'application/x.getracker.v2.1+json','User-Agent':'OSRS-Skill-Profit-Monitor/1.0'},signal:controller.signal});
    if(!res.ok)throw Error('HTTP '+res.status);
    return parseItem(await res.json(),id);
  }finally{clearTimeout(t)}
}
async function update(){
  if(refreshing)return;
  refreshing=true;lastAttempt=Date.now();let success=0;const errors=[];
  for(const id of ids){
    try{items.set(id,await one(id));success++}catch(e){errors.push(id+': '+e.message)}
    await new Promise(resolve=>setTimeout(resolve,150));
  }
  if(success)lastSuccess=Date.now();
  lastError=errors.length?`${errors.length} item quotes unavailable. Example: ${errors.slice(0,3).join('; ')}`:'';
  console.log(new Date().toISOString(),'GE Tracker update',success+'/'+ids.length,lastError);
  refreshing=false;
}
function respond(res,code,body,type='application/json; charset=utf-8'){
 res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(type.startsWith('application/json')?JSON.stringify(body):body);
}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/api/state')return respond(res,200,{provider:'GE Tracker',lastAttempt,lastSuccess,lastError,refreshing,intervalSeconds:900,items:Object.fromEntries(items),recipes});
 if(url.pathname==='/api/refresh'&&req.method==='POST'){update();return respond(res,202,{message:'An immediate refresh was requested.'})}
 if(url.pathname==='/'||url.pathname==='/index.html')return respond(res,200,fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),'text/html; charset=utf-8');
 return respond(res,404,{error:'Not found'});
});
server.listen(PORT,'0.0.0.0',()=>console.log(`Dashboard: http://localhost:${PORT}`));
update();setInterval(update,INTERVAL);
