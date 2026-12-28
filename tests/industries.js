// Industry sanity tests (Stage 4): node tests/industries.js [games=6]
// Every industry starts, runs, keeps its books balanced, stays inside the price and revenue ranges from the design,
// and each signature mechanic works (food upgrades, gym members, sneaker orders and drops, app funding, drink shelves).
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const BE = new Function(html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1] + '\nreturn BE;')();
const games = +(process.argv[2]||6);
let fails = 0;
const ok = (cond,msg)=>{ if(!cond){ fails++; console.log('FAIL', msg); } };
const give = (p,x)=>{ p.cash+=x; p.retained+=x; p.books.cashStart+=x; };
const gapCheck = (s,p,tag,list)=>{ const bs=BE.balanceSheet(s,p); if (Math.abs(bs.check)>1) list.push(tag+': '+Math.round(bs.check)); };
const med = a=>{ const x=a.slice().sort((p,q)=>p-q); return x[Math.floor(x.length/2)]; };

// 1. Every industry, every bot: no crashes, no failed checks, no NaN, no negative stock
const rows = {};
for (const ind of BE.INDUSTRY_IDS){
  rows[ind] = {};
  for (const bot of Object.keys(BE.BOTS)){
    const rs=[];
    for (let g=0; g<games; g++){
      let r; try { r = BE.runBotGame(bot,'ind-'+ind+'-'+g,60,{industry:ind}); } catch(e){ ok(false, `${ind}/${bot} #${g} crashed: ${e.message}`); continue; }
      ok(r.checks===0, `${ind}/${bot} #${g} sanity checks: ${JSON.stringify(r.s.debugLog.slice(0,2))}`);
      const p=BE.player(r.s), bad=/NaN|Infinity/.test(BE.serialize(r.s));
      ok(!bad, `${ind}/${bot} #${g} has NaN or Infinity in the save`);
      ok(Object.values(p.stock||{}).every(x=>x.u>=-1e-6) && p.inventory>=-1, `${ind}/${bot} #${g} negative inventory`);
      rs.push(r);
    }
    rows[ind][bot] = {bankrupt: rs.filter(r=>r.bankrupt).length/Math.max(1,rs.length), val60: med(rs.map(r=>r.val60)),
      firstProfit: med(rs.map(r=>r.firstProfit??99))};
  }
}

// 2. Prices and per-location revenue inside the design ranges
for (const ind of BE.INDUSTRY_IDS){
  const I=BE.INDUSTRIES[ind], s=BE.newGame({seed:'san-'+ind, industry:ind, city:'chi'}), p=BE.player(s);
  const pr=I.products.filter(x=>x.starter && !x.perUser).slice(0,1);
  if (I.sanity.price) for (const x of pr) ok(p.prices[x.id]>=I.sanity.price[0]*0.9 && p.prices[x.id]<=I.sanity.price[1]*1.1, `${ind}: starting price of ${x.name} ${p.prices[x.id]} outside ${I.sanity.price}`);
  for (let i=0;i<12;i++){ BE.BOTS.balanced(s); BE.autoDecide(s,'first'); BE.endMonth(s); }
  const h=s.history.months, rev=h.slice(-6).reduce((a,x)=>a+x.rev,0)/6, rev3=h.slice(0,3).reduce((a,x)=>a+x.rev,0)/3;
  if (I.sanity.perLoc){ const n=Math.max(1,BE.openLocs(p).length); ok(rev/n>=I.sanity.perLoc[0]*0.5 && rev/n<=I.sanity.perLoc[1]*1.5, `${ind}: revenue per location ${Math.round(rev/n)} far outside ${I.sanity.perLoc}`); }
  if (I.sanity.byFormat){ const l=BE.openLocs(p)[0], R=I.sanity.byFormat[l.format], lr=(l.last||{}).revenue||0; ok(lr>=R[0]*0.5 && lr<=R[1]*1.5, `${ind}: ${l.format} revenue ${Math.round(lr)} far outside ${R}`); }
  if (I.sanity.startRev) ok(rev3>=I.sanity.startRev[0]*0.7 && rev3<=I.sanity.startRev[1]*1.3, `${ind}: first-quarter revenue ${Math.round(rev3)} outside ${I.sanity.startRev}`);
  if (I.sanity.arpu){ const arpu=h[h.length-1].rev/Math.max(1,h[h.length-1].users); ok(arpu>=I.sanity.arpu[0] && arpu<=I.sanity.arpu[1], `apps: ARPU ${arpu.toFixed(2)} outside ${I.sanity.arpu}`); }
}

// 3. Signature mechanics keep the books balanced
{ // Food: truck -> fast-casual (after research) -> sit-down
  const s=BE.newGame({seed:'food-up', industry:'food', city:'aus'}), p=BE.player(s), gaps=[];
  give(p,3e6); p.tech.fc_format=0; p.tech.fullservice=0;
  const truck=p.locations[0]; ok(truck.format==='truck', 'food starts with a truck');
  const u1=BE.locAction(s,truck.id,'upgrade','street'); ok(u1 && u1.ok!==false, 'truck upgrades to fast-casual: '+JSON.stringify(u1)); gapCheck(s,p,'upgrade1',gaps);
  for (let i=0;i<5;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); gapCheck(s,p,'m'+s.t,gaps); }
  const fc=p.locations.find(l=>l.format==='fastcasual'); ok(fc && fc.status==='open', 'fast-casual restaurant opens');
  const u2=BE.locAction(s,fc.id,'upgrade'); ok(u2 && u2.ok!==false, 'fast-casual upgrades to sit-down'); gapCheck(s,p,'upgrade2',gaps);
  for (let i=0;i<5;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); gapCheck(s,p,'m'+s.t,gaps); }
  ok(p.locations.some(l=>l.format==='sitdown' && l.status==='open'), 'sit-down restaurant opens');
  ok(!gaps.length, 'food upgrades keep the balance sheet balanced: '+gaps.slice(0,3)); }
{ // Gyms: members accumulate and churn
  const s=BE.newGame({seed:'gym', industry:'gym', city:'den'}), p=BE.player(s);
  const m0=p.locations[0].members; for (let i=0;i<14;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); }
  const h=s.history.months; ok(m0>0 && h.every(x=>x.members>0 && x.churn>0 && x.churn<0.2), 'gym members and churn stay sensible');
  const jan=h.find(x=>x.t%12===0 && x.t>0), jul=h.find(x=>x.t%12===6);
  ok(jan && jul && jan.demand>jul.demand*1.1, 'January brings more would-be members than July'); }
{ // Sneakers: factory orders arrive, auto-reorder, drops sell, inventory reconciles
  const s=BE.newGame({seed:'kicks', industry:'sneakers', city:'la'}), p=BE.player(s), gaps=[];
  give(p,1e6);
  const r=BE.placeOrder(s,p,'runner',600); ok(r.ok && p.orders.length>=2, 'place a factory order'); gapCheck(s,p,'order',gaps);
  const d=BE.planDrop(s,400,180); ok(d.ok, 'plan a limited drop: '+JSON.stringify(d)); gapCheck(s,p,'drop',gaps);
  for (let i=0;i<8;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); gapCheck(s,p,'m'+s.t,gaps); }
  ok(p.drops[0].status==='released' && p.drops[0].sold>0, 'the drop releases and sells');
  ok(s.history.months.slice(-4).filter(x=>x.rev>0).length>=3, 'auto-reorder keeps shoes in stock (a drop can cause one sold-out month)');
  ok(!gaps.length, 'sneaker orders and drops keep the books balanced: '+gaps.slice(0,3)); }
{ // Apps: users grow with marketing; a funding round dilutes and books equity
  const s=BE.newGame({seed:'app', industry:'apps', city:'sf'}), p=BE.player(s), gaps=[];
  give(p,1.5e6); for (let i=0;i<12;i++){ p.marketing={social:25000,local:0,tv:0,influencer:20000,sponsor:5000}; BE.autoDecide(s,'first'); BE.endMonth(s); gapCheck(s,p,'m'+s.t,gaps); }
  const o=BE.fundingOffer(s,p); ok(o && !o.locked, 'a seed round is on offer after growth: '+JSON.stringify(o));
  const f0=p.cap.founder, c0=p.cash, r=BE.raiseRound(s,p); ok(r.ok && p.cap.founder<f0 && p.cash>c0, 'raise the seed round'); gapCheck(s,p,'raise',gaps);
  BE.endMonth(s); gapCheck(s,p,'after',gaps);
  ok(!gaps.length, 'funding keeps the books balanced: '+gaps.slice(0,3)); }
{ // Drinks: pitch retailers, upgrade the co-packer
  const s=BE.newGame({seed:'drink', industry:'drinks', city:'atl'}), p=BE.player(s), gaps=[];
  give(p,2e6); p.locations[0].staff.fte=9; let wins=0;
  for (let i=0;i<6;i++){ for (const c of ['hou','dfw','mia','clt']) for (const ch of ['grocery','gas']){ const r=BE.pitchRetailer(s,p,c,ch); if (r.won) wins++; gapCheck(s,p,'pitch',gaps); }
    BE.autoDecide(s,'first'); BE.endMonth(s); gapCheck(s,p,'m'+s.t,gaps); }
  ok(wins>0 && Object.keys(p.dist).length>1, 'retail pitches win new shelves ('+wins+')');
  ok(BE.setCopack(s,p,2).ok, 'upgrade the co-packer'); gapCheck(s,p,'copack',gaps);
  BE.endMonth(s); gapCheck(s,p,'after',gaps);
  ok(!gaps.length, 'shelf deals keep the books balanced: '+gaps.slice(0,3)); }

// 4. Founder backgrounds change the start
{ const c = bg=>BE.player(BE.newGame({seed:'bg', industry:'coffee', city:'aus', bg})).cash;
  ok(c('family')>c('mba') && c('mba')>c('hustler'), 'family money > business school > hustler starting cash'); }

// 5. Version-3 (coffee only) saves migrate to version 4
{ const s=BE.newGame({seed:'v3'}); for (let i=0;i<6;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); }
  const v3=JSON.parse(BE.serialize(s)); v3.version=3; delete v3.bg;
  for (const c of v3.companies){ for (const k of ['bg','stock','orders','autoOrder','drops','clearance','fcast','hype','cover','ucity','appQ','dist','copack','pitchLog','pitchCd','lowVel','lastVel']) delete c[k];
    for (const k of ['invStart','holding','tradeSpend']) delete c.books[k]; }
  const m=BE.deserialize(JSON.stringify(v3));
  ok(m.version===5 && Array.isArray(BE.player(m).orders), 'v3 save migrates to current version');
  for (let i=0;i<12;i++){ BE.autoDecide(m,'first'); BE.endMonth(m); }
  ok(m.debugLog.length===0, 'migrated v3 save runs clean: '+JSON.stringify(m.debugLog.slice(0,2))); }

// 6. Shelf brands keep their shelves: a well-run brand's sales per store clear the retailers' bar most of the time (1.27.1: breweries were dropped everywhere)
for (const ind of ['drinks','brewery']){ const r=[];
  for (let sd=0; sd<3; sd++){ const s=BE.newGame({seed:'vel-'+ind+sd, industry:ind}); s.endT=999; const p=BE.player(s);
    for (let m=0;m<18 && !s.gameOver;m++){ BE.BOTS.balanced(s); BE.autoDecide(s,'balanced'); BE.endMonth(s);
      if (s.t>=6) for (const k in (p.lastVel||{})) r.push(p.lastVel[k]/BE.INDUSTRIES[ind].channels[k.split(':')[1]].minVel); } }
  const med=r.slice().sort((a,b)=>a-b)[r.length>>1]||0;
  ok(med>0.6, ind+': median sales per store is '+med.toFixed(2)+'x what retailers require (want > 0.6)'); }

// 7. Saves from before a product existed: the new product gets a price on load
{ const s=BE.newGame({seed:'newprod', industry:'cars'}); for (let i=0;i<4;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const old=JSON.parse(BE.serialize(s)); const pid=BE.INDUSTRIES.cars.products[BE.INDUSTRIES.cars.products.length-1].id;
  for (const c of old.companies) if (c.prices) delete c.prices[pid];
  const m=BE.deserialize(JSON.stringify(old)), pc=BE.player(m);
  ok(m.companies.every(c=>!c.prices || (isFinite(c.prices[pid]) && c.prices[pid]>0)), 'a product missing from an old save gets a price ('+pid+': '+pc.prices[pid]+')');
  pc.products[pid]=true; for (let i=0;i<3;i++){ BE.autoDecide(m,'balanced'); BE.endMonth(m); }
  ok(isFinite(pc.cash) && m.debugLog.length===0, 'and selling it keeps the books finite'); }

// 8. weightedPick ignores NaN and negative weights and passes the index through
{ const s=BE.newGame({seed:'wp'}); let hits=0;
  for (let i=0;i<200;i++){ const x=BE.weightedPick(s,['a','b','c'],(v,k)=>[NaN,-1,1][k]); if (x==='c') hits++; }
  ok(hits===200, 'weightedPick only picks items with a real positive weight ('+hits+'/200)');
  ok(BE.weightedPick(s,['a','b'],()=>NaN)===null, 'weightedPick returns nothing when every weight is bad'); }

// 9. Difficulty ratings and a fair spread (1.28): every industry is rated, and a sensible owner's five-year value is within reach of the others
for (const ind of BE.INDUSTRY_IDS){ const L=BE.INDUSTRY_LEVEL[ind]; ok(L && [1,2,3].includes(L[0]) && L[1] && L[1].length>20, `${ind} has a difficulty rating with a reason`); }
{ const v=BE.INDUSTRY_IDS.map(ind=>[ind, rows[ind].balanced.val60]).sort((a,b)=>a[1]-b[1]), lo=v[0], hi=v[v.length-1];
  ok(lo[1]>500000, `every industry is worth something after five years of balanced play (lowest: ${lo[0]} ${BE.fmtMoney(lo[1])})`);
  ok(hi[1]/lo[1]<60, `five-year values within 60x of each other (${hi[0]} ${BE.fmtMoney(hi[1])} vs ${lo[0]} ${BE.fmtMoney(lo[1])})`); }
console.log(`Industries after 60 months, ${games} games per bot (median 5-year valuation / bankrupt share / first profitable month):`);
const bots=Object.keys(BE.BOTS);
console.table(Object.fromEntries(BE.INDUSTRY_IDS.map(ind=>[ind, Object.fromEntries(bots.map(b=>{ const x=rows[ind][b]; return [b, `${BE.fmtMoney(x.val60)} ${Math.round(x.bankrupt*100)}% m${x.firstProfit}`]; }))])));
console.log(fails ? fails+' FAILURES' : 'ALL INDUSTRY TESTS PASSED');
process.exit(fails?1:0);
