// Headless engine tests: node tests/engine.test.js
// Extracts the <script id="engine"> block from index.html and runs it without a browser.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const code = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const BE = new Function(code + '\nreturn BE;')();
let fails = 0;
// play bot games until one fits what a test needs, so tests do not hang on one lucky seed
const grownGame=(prefix,months,opts,need)=>{ let g; for (let i=0;i<40;i++){ g=BE.runBotGame('balanced',prefix+(i||''),months,opts); if (!g.s.gameOver && need(g.s,BE.player(g.s))) return g; } return g; };
const ok = (cond,msg)=>{ if(!cond){ fails++; console.log('FAIL', msg); } };

// 1. Determinism: same seed + same decisions => identical result
const a = BE.runBotGame('balanced','det-1',36), b = BE.runBotGame('balanced','det-1',36);
ok(BE.serialize(a.s)===BE.serialize(b.s), 'determinism: identical state after 36 months');

// 2. Statements reconcile & no NaN across many games
for (const bot of Object.keys(BE.BOTS)) for (let g=0; g<8; g++){
  const r = BE.runBotGame(bot,'chk-'+bot+'-'+g,60);
  ok(r.checks===0, `sanity checks clean (${bot} #${g}): ${JSON.stringify(r.s.debugLog.slice(0,2))}`);
}

// 3. Performance: one month under 300ms
{ const s = BE.newGame({seed:'perf',city:'nyc'}); let worst=0;
  for (let i=0;i<120 && !s.gameOver;i++){ BE.autoDecide(s,'cheap'); const t0=Date.now(); BE.endMonth(s); worst=Math.max(worst,Date.now()-t0); }
  ok(worst<300, 'endMonth < 300ms (worst '+worst+'ms)'); }

// 4. Save round trip
{ const s = BE.newGame({seed:'save'}); for(let i=0;i<10;i++){ BE.autoDecide(s,'cheap'); BE.endMonth(s); }
  const s2 = BE.deserialize(BE.serialize(s)); BE.autoDecide(s,'cheap'); BE.autoDecide(s2,'cheap'); BE.endMonth(s); BE.endMonth(s2);
  ok(BE.serialize(s)===BE.serialize(s2), 'save/load round trip continues identically'); }
// 4b. Compressed saves: exact round trip, plain JSON still loads, damage and newer versions are refused
{ const s = BE.newGame({seed:'pack'}); for(let i=0;i<14;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const raw=BE.serialize(s), z=BE.packSave(s);
  ok(z.startsWith(BE.PACK_TAG) && z.length < raw.length*0.35, 'packed save is under 35% of the JSON ('+(z.length/raw.length*100).toFixed(0)+'%)');
  ok(BE.serialize(BE.deserialize(z))===raw, 'packed save loads back exactly');
  ok(BE.serialize(BE.deserialize(raw))===raw, 'plain JSON saves still load');
  ok(![...z].some(ch=>{ const c=ch.charCodeAt(0); return c<32 || (c>=0xD800 && c<=0xDFFF); }), 'packed save is valid text for browser storage');
  let threw=false; try{ BE.deserialize(z.slice(0, z.length>>1)); }catch(e){ threw=true; } ok(threw, 'a truncated save is refused, not half-loaded');
  threw=false; try{ BE.deserialize(JSON.stringify(Object.assign({}, s, {version:BE.SAVE_VERSION+1}))); }catch(e){ threw=/newer/.test(e.message); } ok(threw, 'a save from a newer version is refused');
  for (const t of ['', 'a', 'aaaaaaaaaaaaaaaa', 'héllo ☕ 🚀 {"x":[1,2,3]}', 'ab'.repeat(5000)]) ok(BE.lzUnpack(BE.lzPack(t))===t, 'codec round trip: '+JSON.stringify(t.slice(0,12)));
  // v1.27 bug: packed text could end in a space (the padding) and loading trimmed it off. Every ending must survive, including saves that already lost it.
  { let tried=0, bad=0, endedBlank=0; const base=raw.slice(0,4000);
    for (let n=3000;n<4000;n+=7){ const t=base.slice(0,n), body=BE.lzPack(t); tried++;
      if (BE.unpackSave(BE.PACK_TAG+body)!==t || BE.unpackSave('  '+BE.PACK_TAG+body+'\n')!==t) bad++;
      const old=body.slice(0,-1); if (/ $/.test(old)){ endedBlank++; if (BE.unpackSave(BE.PACK_TAG+old.replace(/ +$/,''))!==t) bad++; } }
    ok(bad===0 && endedBlank>0, 'packed saves survive trimming, old trimmed ones too ('+tried+' tried, '+endedBlank+' ended in a blank, '+bad+' bad)'); }
  ok(/[^\s]$/.test(z), 'a packed save never ends in a blank'); }

// 5. Version-1 saves migrate and keep running cleanly
{ const s = BE.newGame({seed:'v1'}); for(let i=0;i<10;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const v1 = JSON.parse(BE.serialize(s)); v1.version=1; delete v1.pool; delete v1.nextPid;
  for (const c of v1.companies){ for (const k of ['inventory','payables','loans','credit','missed','rating','execs','people','cap','founderLoc']) delete c[k];
    for (const k of ['benefits','loanDraws','loanRepay','paidNow','autoDraw','invStart','holding','tradeSpend']) delete c.books[k];
    // a v1 balance sheet had no working capital: fold it into retained earnings
    for (const l of c.locations) for (const k of ['skill','manager','union','lowMorale','fteStart']) delete l[k]; }
  const pc=s.companies[0]; v1.companies[0].retained += -pc.inventory + pc.payables + pc.loans.reduce((a,l)=>a+l.balance,0) + pc.credit.drawn;
  for (let i=1;i<v1.companies.length;i++){ const c=s.companies[i]; v1.companies[i].retained += -c.inventory + c.payables; }
  const m = BE.deserialize(JSON.stringify(v1));
  ok(m.version===5 && Array.isArray(m.pool) && Array.isArray(m.targets) && m.companies[0].cap.founder===1, 'v1 save migrates to v5');
  for (let i=0;i<24 && !m.gameOver;i++){ BE.autoDecide(m,'balanced'); BE.endMonth(m); }
  ok(m.debugLog.length===0 && !/NaN|null,"rev"/.test(BE.serialize(m)), 'migrated save runs 24 months clean: '+JSON.stringify(m.debugLog.slice(0,2))); }

// 6. Finance & people actions keep the books balanced
{ const s = BE.newGame({seed:'fp'}), p=BE.player(s); let gaps=0;
  const chk=tag=>{ const bs=BE.balanceSheet(s,p); if (Math.abs(bs.check)>1){ gaps++; console.log('gap after',tag,bs.check); } };
  for (let i=0;i<14;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const t=BE.creditTerms(s,p); ok(t.max>0, 'bank will lend after 14 profitable-ish months (max '+t.max+')');
  ok(BE.takeLoan(s,p,Math.min(30000,t.max),36,'term'), 'take a term loan'); chk('loan');
  ok(!BE.takeLoan(s,p,t.max*10,36,'term'), 'loan above limit refused');
  if (p.credit.limit>0){ BE.drawCredit(s,p,10000); chk('draw'); BE.repayCredit(s,p,4000); chk('repay'); }
  BE.prepayLoan(s,p,p.loans[0].id,5000); chk('prepay');
  const cand=s.pool.find(x=>x.kind==='manager'); if (cand){ BE.interview(s,cand.id); chk('interview'); ok(BE.hireManager(s,cand.id,p.locations[0].id),'hire manager'); chk('hire'); }
  const f0=p.cap.founder, o0=p.cap.options; BE.recruitSearch(s,'cfo'); chk('search'); const x=s.pool.find(y=>y.kind==='exec'&&y.role==='cfo'); ok(x && BE.hireExec(s,x.id),'hire CFO'); chk('hireexec');
  ok(p.cap.founder<f0 && Math.abs(p.cap.founder+p.cap.options-(f0+o0))<1e-9, 'exec options come out of the founder stake');
  BE.giveRaise(s,p.execs.cfo.id,0.05); BE.autoDecide(s,'balanced'); BE.endMonth(s); chk('close'); BE.fireExec(s,p,'cfo'); chk('fire'); ok(Math.abs(p.cap.founder-f0)<1e-9,'unvested options return');
  if (p.locations[0].manager){ BE.fireManager(s,p,p.locations[0].id); chk('firemgr'); }
  p.cash+=150000; p.paidIn+=150000; p.books.cashStart+=150000;   // stay solvent on our own, so the crisis below is the one we force
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  // force a crisis, then rescue
  BE.autoDecide(s,'balanced'); const x2=p.cash+80000; p.cash-=x2; p.retained-=x2; p.books.cashStart-=x2; p.credit.auto=false; BE.endMonth(s);
  ok(!!s.crisis, 'negative cash at close starts a crisis');
  const em=BE.emergencyOffer(s,p); ok(em && BE.takeEmergency(s,p), 'emergency loan available in crisis'); chk('emergency');
  const ro=BE.rescueOffer(s,p); ok(ro && BE.takeRescue(s,p) && p.cap.investors.some(x=>/Rescue/.test(x.round)), 'rescue investor dilutes'); chk('rescue');
  ok(Math.abs(p.cap.founder+p.cap.options+p.cap.investors.reduce((a,v)=>a+v.pct,0)-1)<1e-9, 'cap table sums to 100%');
  BE.autoDecide(s,'balanced'); BE.endMonth(s); chk('close2'); ok(!s.crisis, 'rescue ends the crisis at close');
  ok(gaps===0 && s.debugLog.length===0, 'balance sheet balances after every action'); }

// 7. Expansion actions (Stage 3) keep the books balanced
{ const s = BE.newGame({seed:'exp', city:'den'}), p=BE.player(s); let gaps=0;
  const chk=tag=>{ const bs=BE.balanceSheet(s,p); if (Math.abs(bs.check)>1){ gaps++; console.log('gap after',tag,bs.check); } };
  const month=()=>{ BE.autoDecide(s,'balanced'); BE.endMonth(s); chk('month '+s.t); };
  const give=x=>{ p.cash+=x; p.retained+=x; p.books.cashStart+=x; };
  for (let i=0;i<6;i++) month();
  give(4e6);
  const r1=BE.openLocation(s,'sea','street',{campaign:true}); ok(r1.ok, 'open a cafe in a new city'); chk('open');
  const r2=BE.openLocation(s,'den','suburb',{}); ok(r2.ok, 'open a second home-city cafe'); chk('open2');
  const home=p.locations[0];
  ok(BE.locAction(s,home.id,'renovate').ok!==false, 'renovate'); chk('renovate');
  ok(BE.locAction(s,home.id,'expand').ok!==false, 'expand'); chk('expand');
  for (let i=0;i<4;i++) month();
  ok(p.locations.filter(l=>l.status==='open').length===3, 'new cafes finish building and open');
  const sea=p.locations.find(l=>l.cityId==='sea');
  ok(BE.locAction(s,sea.id,'relocate','suburb').ok!==false && sea.status==='building', 'relocate puts the cafe back into build-out'); chk('relocate');
  const sub=p.locations.find(l=>l.cityId==='den' && l!==home);
  const n0=p.locations.length; BE.locAction(s,sub.id,'close'); ok(p.locations.length===n0-1, 'close removes the cafe'); chk('close');
  // R&D: run menu lab to success (retry on failure), then launch the product it unlocks
  let tries=0; while(!BE.hasTech(p,'menulab') && tries<5){ if (!p.research.active.length) ok(BE.startResearch(s,'menulab').ok!==false,'start research'); chk('rnd'); month(); month(); month(); tries++; }
  ok(BE.hasTech(p,'menulab'), 'menu lab research completes');
  ok(BE.launchProduct(s,'seasonal')!==false && p.products.seasonal, 'launch seasonal drinks'); chk('launch');
  month(); ok((p.locations[0].last||{}).revenue>0, 'cafes still sell after a launch');
  // Acquisitions: a chain and a supplier at full asking price
  give(6e6);
  const chain=BE.dealList(s).find(d=>d.kind==='chain'), sup=BE.dealList(s).find(d=>d.kind==='supplier');
  const nl=p.locations.length, ra=BE.makeOffer(s,chain.id,chain.ask);
  ok(ra.result==='accepted' && p.locations.length===nl+chain.n && p.goodwill>0, 'buy a regional chain at the asking price'); chk('chain');
  const rb=BE.makeOffer(s,sup.id,sup.ask); ok(rb.result==='accepted' && Object.keys(p.suppliers).length===1, 'buy a supplier'); chk('supplier');
  const low=BE.dealList(s).find(d=>d.kind==='chain'); const rl=BE.makeOffer(s,low.id,low.ask*0.5);
  ok(rl.result==='rejected' && !BE.makeOffer(s,low.id,low.ask).ok, 'a lowball offer is rejected with a cooldown'); chk('lowball');
  // Franchising: force-unlock and sell franchises for a year
  p.franchise.unlocked=true; p.franchise.on=true;
  for (let i=0;i<12;i++) month();
  ok(BE.frUnits(p).length>0, 'franchisees sign up once franchising is on ('+BE.frUnits(p).length+')');
  ok(s.history.months.slice(-6).some(h=>h.rev>0 && h.frLocs>0), 'history records franchise revenue months');
  const u=BE.frUnits(p)[0]; BE.trainFranchisee(s,u.id); chk('frtrain'); BE.terminateFranchise(s,u.id); chk('frterm');
  for (let i=0;i<3;i++) month();
  ok(gaps===0 && s.debugLog.length===0, 'balance sheet balances after every expansion action: '+JSON.stringify(s.debugLog.slice(0,2)));
  // v2 save (pre-expansion) migrates to v4
  const v2=JSON.parse(BE.serialize(s)); v2.version=2; delete v2.targets; delete v2.dealState;
  for (const c of v2.companies){ for (const k of ['invStart','holding','tradeSpend']) delete c.books[k]; for (const k of ['tech','research','launched','franchises','nextFr','suppliers','franchise']) delete c[k]; c.retained-=c.goodwill||0; delete c.goodwill; delete c.books.acquisitions; delete c.books.franchiseFees; }
  const m=BE.deserialize(JSON.stringify(v2));
  ok(m.version===5 && Array.isArray(m.targets) && BE.player(m).franchises.length===0, 'v2 save migrates to v5');
  for (let i=0;i<12 && !m.gameOver;i++){ BE.autoDecide(m,'balanced'); BE.endMonth(m); }
  ok(m.debugLog.length===0, 'migrated v2 save runs 12 months clean: '+JSON.stringify(m.debugLog.slice(0,2))); }

// 7b. Regional directors: need 3 locations in a region, coach managers, book salary, survive a save round trip
{ const s=BE.newGame({seed:'dirtest',industry:'coffee'}), p=BE.player(s);
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  p.cash+=3e6; p.paidIn+=3e6; p.books.cashStart+=3e6;
  const home=BE.CITY[p.home].region;
  ok(!BE.directorSearch(s,home).ok || BE.regionInfo(s,p).find(r=>r.region===home).eligible, 'director search refused below 3 locations');
  for (const id of BE.regionInfo(s,p).find(r=>r.region===home).cities){ if (BE.regionInfo(s,p).find(r=>r.region===home).eligible) break; const o=BE.siteOptions(s,p,id).filter(x=>!x.why); if (o[0]) BE.openLocation(s,id,o[0].key); }
  ok(BE.regionInfo(s,p).find(r=>r.region===home).eligible, 'home region eligible after opening 3 locations');
  ok(BE.directorSearch(s,home).ok && p.dirCands.length===3, 'director search gives 3 candidates');
  const loc=p.locations.find(l=>!l.hq && BE.CITY[l.cityId].region===home), r0=BE.effRatings(s,p,loc).ops;
  ok(BE.hireDirector(s,p.dirCands[0].id) && BE.dirOf(p,home), 'director hired');
  ok(BE.effRatings(s,p,loc).ops>r0, 'director lifts location ratings');
  BE.autoDecide(s,'balanced'); BE.endMonth(s);
  const d=BE.dirOf(p,home); ok(s.history.months.slice(-1)[0].salaries>=d.salary, 'director salary booked');
  ok(BE.allPeople(p).some(x=>x.region===home), 'director listed among people');
  const s2=BE.deserialize(BE.serialize(s)); for (let i=0;i<12 && !s2.gameOver;i++){ BE.autoDecide(s2,'balanced'); BE.endMonth(s2); }
  ok(s2.debugLog.length===0, 'director game runs clean: '+JSON.stringify(s2.debugLog.slice(0,2)));
  const ap=BE.newGame({seed:'dirapps',industry:'apps'}); ok(!BE.regionsOn(ap), 'apps have no regional directors'); }

// 7c. Supply chain: fixed contracts lock the commodity price, switching vendors costs money, shortages stay gentle for startups
{ const s=BE.newGame({seed:'suptest',industry:'coffee'}), p=BE.player(s); BE.supplyOf(p);
  s.economy.commodity=0.9; ok(BE.setContract(s,'fixed12').ok && BE.commod(s,p)===0.9, 'fixed contract locks commodity');
  s.economy.commodity=1.4; ok(BE.commod(s,p)===0.9, 'locked price holds when the market spikes');
  ok(!BE.setContract(s,'fixed24').ok, 'cannot sign a second contract while one runs');
  const c0=p.cash; ok(BE.setVendor(s,'premium').ok && p.cash<c0 && !BE.contractLive(s,p), 'switching vendor costs money and ends the contract');
  ok(BE.shortageOdds(s,p)<0.01, 'premium startup shortage odds are small');
  BE.supplyOf(p).vendor='budget'; ok(BE.shortageOdds(s,p)>BE.VENDOR_TIERS.premium.risk, 'budget vendor riskier');
  const g=BE.newGame({seed:'supcars',industry:'cars'}); const gp=BE.player(g); BE.supplyOf(gp).vendor='premium';
  ok(BE.supplyCostMult(g,gp)<1.02, 'thin-margin industries feel smaller vendor price gaps'); }

// 7d. International: locked until Growing, books stay balanced, a partner market pays, pulling out works
{ let s, p, i=0;
  for (let k=0;k<10;k++){ s=BE.newGame({seed:'intltest'+(k||''),industry:'coffee'}); p=BE.player(s);
    if (k===0) ok(!BE.enterIntl(s,'can','partner').ok, 'international locked for a startup');
    i=0; while (!BE.intlUnlocked(s) && i<120 && !s.gameOver){ BE.BOTS.balanced(s); BE.autoDecide(s,'balanced'); BE.endMonth(s); i++; }
    if (BE.intlUnlocked(s) && !s.gameOver) break; }
  ok(BE.intlUnlocked(s), 'international unlocks as the company grows ('+i+' months)');
  p.cash+=4e6; p.paidIn+=4e6; p.books.cashStart+=4e6;
  ok(BE.enterIntl(s,'can','partner').ok && BE.enterIntl(s,'eu','own').ok, 'enter partner and own markets');
  ok(!BE.enterIntl(s,'can','own').ok, 'cannot enter the same market twice');
  for (let m=0;m<18 && !s.gameOver;m++){ BE.openIntlUnit(s,'eu'); BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const can=BE.intlOf(p,'can'), eu=BE.intlOf(p,'eu');
  ok(can.last && can.last.rev>0, 'partner market pays royalties');
  ok(eu.units>=1 && eu.last.rev>0, 'own market has locations and sales');
  ok((s.history.months.slice(-1)[0].revByProduct.intl||0)>0, 'international revenue booked');
  ok(s.debugLog.length===0, 'international books reconcile: '+JSON.stringify(s.debugLog.slice(0,2)));
  ok(BE.exitIntl(s,'eu').ok && !BE.intlOf(p,'eu'), 'pull out of a market');
  const s2=BE.deserialize(BE.serialize(s)); for (let m=0;m<6;m++){ BE.autoDecide(s2,'balanced'); BE.endMonth(s2); }
  ok(s2.debugLog.length===0, 'international save round trip runs clean'); }

// 7e. Customer segments: mixes add up, targeting a fitting group helps, a poor fit hurts, changes are rate-limited
{ const s=BE.newGame({seed:'segtest',industry:'coffee'}), p=BE.player(s);
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  for (const c of BE.CITIES){ const m=BE.segMix(s,c.id), t=BE.SEG_IDS.reduce((a,k)=>a+m[k],0); if (Math.abs(t-1)>1e-9) ok(false,'segment mix sums to 1 in '+c.id); }
  const cm=BE.customerMix(s,p); ok(Math.abs(BE.SEG_IDS.reduce((a,k)=>a+cm[k],0)-1)<1e-9, 'customer mix sums to 1');
  p.quality=BE.IND(s).tiers.length-1; for (const k in p.prices) p.prices[k]*=1.25;
  ok(BE.setTarget(s,'premium').ok && BE.segAttract(s,p,p.home)>1, 'premium positioning helps when targeting premium');
  ok(!BE.setTarget(s,'budget').ok, 'target changes are rate-limited');
  p.targetT=-99; BE.setTarget(s,'budget'); ok(BE.segAttract(s,p,p.home)<1, 'targeting budget with premium prices backfires');
  p.targetT=-99; BE.setTarget(s,null); ok(BE.segAttract(s,p,p.home)===1, 'targeting everyone is neutral');
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); } ok(s.debugLog.length===0, 'segment game runs clean'); }

// 7f. Divisions and legacy: buy, start, fund and sell divisions with balanced books; hand the company to a successor
{ const s=BE.newGame({seed:'divtest',industry:'coffee'}), p=BE.player(s);
  for (let i=0;i<12;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(!BE.holdingsOn(s) && !BE.startDivision(s,'gym').ok, 'holdings locked for a small company');
  s.unlockHoldings=true; p.cash+=2e7; p.paidIn+=2e7; p.books.cashStart+=2e7;
  ok(BE.buyDivision(s,BE.divTargets(s)[0].id).ok, 'buy a division');
  { const k=['gym','food','apps','hotels'].find(x=>!p.divisions.some(d=>d.ind===x));
  ok(BE.startDivision(s,k).ok && !BE.startDivision(s,k).ok && !BE.startDivision(s,'coffee').ok, 'start a division once per industry, never your own'); }
  const d=p.divisions[1]; BE.presCands(s,d.id); ok(BE.hirePresident(s,d.id,0).ok && d.pres, 'hire a division president');
  const v0=p.valuation; for (let i=0;i<24;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'division books reconcile: '+JSON.stringify(s.debugLog.slice(0,2)));
  ok(BE.divisionsValue(s,p)>0, 'divisions have value');
  if (p.cash<150000){ p.cash+=150000; p.paidIn+=150000; p.books.cashStart+=150000; }
  { if (!p.divisions.length) BE.buyDivision(s,BE.divTargets(s)[0].id);   // a buyer may have bought one out along the way
    const dd=p.divisions.find(x=>x.id===d.id)||p.divisions[0], fr=BE.fundDivision(s,dd.id,100000); ok(fr.ok, 'fund a division '+JSON.stringify(fr)); }
  const nd=p.divisions.length, r=BE.sellDivision(s,p.divisions[0].id); ok(r.ok && p.divisions.length===nd-1, 'sell a division');
  for (let i=0;i<2;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'books reconcile after a sale: '+JSON.stringify(s.debugLog.slice(0,2)));
  const c=BE.ceoOf(s); ok(!BE.successionReady(s) || c.age>=55, 'succession not ready for a young founder');
  c.age=66; ok(BE.successionReady(s), 'succession ready at 66');
  const o=BE.successionOptions(s).find(x=>x.kind==='heir'); ok(BE.handOver(s,o.id).ok && BE.ceoOf(s).gen===2 && s.dynasty.length===1, 'hand over to an heir');
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); } ok(s.debugLog.length===0, 'second generation runs clean');
  const s2=BE.deserialize(BE.serialize(s)); ok(BE.ceoOf(s2).gen===2 && BE.player(s2).divisions.length===p.divisions.length, 'divisions and dynasty survive a save'); }

// 7g. Brand identity: name ideas, logos, a reserved ticker, rebranding with its cost and cooldown
{ const ideas=BE.suggestNames('cars',{city:'Austin',surname:'Okafor'},Math.random,6);
  ok(ideas.length===6 && new Set(ideas).size===6 && ideas.every(n=>n.length<=28), 'six distinct name ideas: '+ideas.join(', '));
  ok(BE.suggestTaglines('hotels',Math.random,4).length===4, 'tagline ideas');
  ok(BE.cleanTicker('br-3w!x')==='BRWX', 'ticker cleaned to letters');
  const L=BE.normLogo({shape:'nope',icon:'cup',style:'split',color2:'#123456'}); ok(L.shape==='circle'&&L.icon==='cup'&&L.style==='split', 'logo normalized');
  const s=BE.newGame({seed:'brand',industry:'coffee',name:'Brevio Coffee',tagline:'Hi there.',ticker:'brev',logo:{shape:'shield',icon:'cup'}}), p=BE.player(s);
  ok(p.tagline==='Hi there.' && p.tkWant==='BREV' && p.logo.shape==='shield' && /Brevio Coffee opens/.test(s.news[0].text), 'identity set at the start');
  ok(s.companies.filter(c=>!c.isPlayer).every(c=>BE.SHAPES.includes(c.logo.shape)), 'rivals get valid logos');
  ok(!BE.rebrand(s,{name:s.companies[1].name}).ok, 'cannot take a rival name');
  ok(!BE.rebrand(s,{}).ok, 'nothing to change');
  p.cash+=1e6; p.paidIn+=1e6; p.books.cashStart+=1e6;
  const aw0=p.brand[p.home].aw, c0=p.cash, r=BE.rebrand(s,{name:'Copper Coffee'});
  ok(r.ok && p.name==='Copper Coffee' && p.cash===c0-r.cost && p.brand[p.home].aw<aw0 && p.formerNames[0]==='Brevio Coffee', 'rename costs cash and some recognition');
  ok(!BE.rebrand(s,{logo:{shape:'hex'}}).ok, 'one rebrand a year');
  for (let i=0;i<12;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const r2=BE.rebrand(s,{logo:{shape:'hex',icon:'star'}}); ok(r2.ok && !r2.nameChange && r2.cost<BE.rebrandCost(s,true), 'a new look is cheaper than a new name');
  ok(s.debugLog.length===0, 'books reconcile after rebrands: '+JSON.stringify(s.debugLog.slice(0,2)));
}
// 7h. Founder: name, age, personality and the two new backgrounds
{ const s=BE.newGame({seed:'fnd',industry:'coffee',founder:'Ada Okafor',age:46,trait:'frugal'}), p=BE.player(s), c=BE.ceoOf(s);
  const s0=BE.newGame({seed:'fnd',industry:'coffee'});
  ok(c.name==='Ada Okafor' && c.age===46 && c.skill===66 && p.cash>BE.player(s0).cash, 'founder name, age and skill; a seasoned founder starts richer');
  ok(BE.founderTraitOn(s)==='frugal', 'trait active while the founder runs the company');
  ok(BE.FOUNDER_PRESETS.every(x=>BE.BACKGROUNDS[x.bg]&&BE.FOUNDER_TRAITS[x.trait]&&BE.FOUNDER_AGES[x.age]), 'presets are valid');
  ok(!BE.bgAllowed('insider','apps') && BE.bgAllowed('insider','coffee'), 'franchise insider only where franchising exists');
  const d=BE.newGame({seed:'fnd',industry:'coffee',trait:'dealmaker'}), b=BE.newGame({seed:'fnd',industry:'coffee',trait:'balanced'});
  ok(d.companies[1].rel===b.companies[1].rel-5, 'dealmaker starts cooler with rivals');
  const e=BE.newGame({seed:'fnd',industry:'coffee',bg:'engineer'}); BE.player(e).cash+=1e6;
  const proj=BE.INDUSTRIES.coffee.rnd.find(x=>!x.req.length); ok(BE.startResearch(e,proj.id).ok && BE.player(e).research.active[0].months===Math.max(1,Math.round(proj.months*0.75)), 'engineer finishes R&D sooner');
  for (let i=0;i<24;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'books reconcile with a founder trait');
  s.ceo.age=60; const o=BE.successionOptions(s).find(x=>x.kind==='heir'); ok(/Okafor$/.test(o.name), 'heirs share the founder surname');
  ok(BE.handOver(s,o.id).ok && !BE.founderTraitOn(s), 'founder trait fades after succession');
}
// 7i. Expanded R&D: stage gates, chains, research programs, rushing
{ for (const id of BE.INDUSTRY_IDS){ const R=BE.INDUSTRIES[id].rnd, ids=new Set(R.map(x=>x.id));
    ok(R.length>=24 && ids.size===R.length && R.every(x=>x.req.every(r=>ids.has(r))), id+': 24+ projects, unique ids, valid requirements');
    const st={industry:id}; ok(Math.max(...R.map(x=>BE.rndDepth(st,x.id)))>=4 && R.some(x=>x.lvl===4), id+': chains reach a stage-4 breakthrough'); }
  const s=BE.newGame({seed:'rnd2',industry:'coffee'}), p=BE.player(s); p.cash+=5e6;
  const gated=BE.INDUSTRIES.coffee.rnd.find(x=>x.id==='academy');
  ok(BE.rndState(s,p,gated)==='gated' && /small business/.test(BE.rndWhy(s,p,gated)) && !BE.startResearch(s,'academy').ok, 'stage-gated projects wait for a bigger company');
  s.sizeMax=1; ok(BE.rndState(s,p,gated)==='available', 'reaching the stage opens them, and they stay open');
  const lab=BE.INDUSTRIES.coffee.rnd.find(x=>x.id==='x_lab'); s.sizeMax=2;
  ok(BE.rndState(s,p,lab)==='locked' && /completed projects/.test(BE.rndWhy(s,p,lab)), 'innovation lab needs a track record');
  const slots0=BE.rndSlots(p); p.tech.x_lab=s.t; ok(BE.rndSlots(p)===slots0+1, 'innovation lab adds a team');
  const c0=BE.rndCost(s,p,gated); p.tech.x_grants=s.t; ok(Math.abs(BE.rndCost(s,p,gated)-c0*0.85)<2, 'tax credits cut R&D cost 15%');
  ok(BE.startResearch(s,'energy').ok, 'start a project'); const a=p.research.active[0], left=a.left, rest=a.monthly*a.left;
  const r=BE.rushResearch(s,'energy'); ok(r.ok && a.left===Math.ceil(left/2) && Math.abs(a.monthly*a.left-rest*1.5)<1 && !BE.rushResearch(s,'energy').ok, 'rush halves the time for 50% more, once');
  p.tech.x_patents=s.t; for (let i=0;i<3;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const rec=s.history.months[s.history.months.length-1]; ok((rec.revByProduct||{}).licensing>0, 'patents pay licensing income');
  ok(s.debugLog.length===0, 'books reconcile with research programs: '+JSON.stringify(s.debugLog.slice(0,2)));
}
// 7j. Franchising: applicants, area developers, support, owner happiness, buy back and refranchise
{ let g; for (let i=0;i<60;i++){ g=BE.runBotGame('balanced','fr-'+([21,37,14,18][i]??i),120,{city:BE.CITIES[0].id}); if (BE.openFr(BE.player(g.s)).length>5) break; }   // a game that grew into franchising
  const s=g.s, p=BE.player(s), f=BE.frCfg(p);
  ok(BE.openFr(p).length>5 && BE.openFr(p).filter(u=>u.openedT<s.t).every(u=>u.happy>=0 && u.happy<=100 && u.profit!=null), 'franchisees have profit and happiness');
  p.cash+=5e6; BE.setFrSupport(s,'review',true); f.on=true;
  for (let i=0;i<4 && !f.apps.length;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(f.apps.length>0, 'review mode queues applicants');
  const n0=BE.frUnits(p).length, a=f.apps[0], fee=BE.frFee(s,p,a), r=BE.approveApplicant(s,a.id);
  ok(r.ok && r.fee===fee && BE.frUnits(p).length===n0+1 && !f.apps.includes(a), 'signing an applicant opens a unit and books the fee');
  const area={id:'t1', owner:'Test Development', cityId:s.home, region:BE.CITY[s.home].region, fq:1, exp:10, n:3, kind:'area', t:s.t, expires:s.t+3};
  f.apps.push(area); ok(BE.approveApplicant(s,'t1').ok && f.areas.some(x=>x.id==='t1' && x.left===2), 'area developers commit to more units');
  ok(BE.buildTrainingCenter(s).ok && f.center && !BE.buildTrainingCenter(s).ok, 'training center builds once');
  ok(BE.trainCost(s,p)===Math.round(5000*BE.priceLevel(s)), 'training center halves training cost');
  BE.setFrSupport(s,'consultants',true); BE.setFrSupport(s,'adFund',0.02);
  const sc=BE.frSupportCost(s,p); ok(sc.center>0 && sc.consultants===BE.openFr(p).length*500*BE.priceLevel(s), 'support costs');
  for (let i=0;i<3;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(p.frFund && p.frFund.total>0, 'the ad fund collects from franchisees');
  const u=BE.openFr(p)[0], price=BE.buyBackPrice(s,p,u), nl=p.locations.length, cash=p.cash, bb=BE.buyBackFranchise(s,u.id);
  ok(bb.ok && p.locations.length===nl+1 && Math.abs(p.cash-(cash-price))<1 && !BE.frUnits(p).includes(u), 'buy back turns a franchise into a company location');
  const loc=BE.openLocs(p).find(l=>!l.hq && !BE.refranchiseWhy(s,p,l)), sp=loc&&BE.refranchisePrice(s,p,loc), cash2=p.cash, nf=BE.frUnits(p).length;
  const rf=loc&&BE.refranchiseLocation(s,loc.id); ok(rf && rf.ok && Math.abs(p.cash-(cash2+sp))<1 && BE.frUnits(p).length===nf+1 && !p.locations.includes(loc), 'refranchising sells a location to a franchisee');
  for (let i=0;i<3;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'books reconcile through franchise deals: '+JSON.stringify(s.debugLog.slice(0,2)));
  const ev=BE.EVENTS.filter(e=>e.id.startsWith('fr_')); ok(ev.length===4, 'four franchise events');
  for (const e of ev){ let w=0; try { w=e.weight(s); } catch(x){ w=-1; } ok(w>=0, e.id+' weight works'); if (w>0){ const d=e.data(s); ok(typeof e.text(s,d)==='string', e.id+' text'); } }
}
// 7k. Investment firm: start, funds, fees, flows, your money, trading, venture, close, owner's draw, events
{ const g=grownGame('fm-',36,{},(s,p)=>p.cash>100e3), s=g.s, p=BE.player(s), pl=BE.priceLevel(s);
  ok(!BE.startFirm(s).ok, 'a firm needs personal cash');
  if (!p.pub){ p.cash+=1e6; const fc=s.founder.cash, r=BE.ownerDraw(s,400000); ok(r.ok && Math.abs(s.founder.cash-fc-400000*p.cap.founder)<1 && r.mine+r.others===400000, "owner's draw pays your share"); }
  s.founder.cash+=5e6; const nw0=BE.netWorth(s), fc0=s.founder.cash;
  const st=BE.startFirm(s,{name:'Test Capital'}); ok(st.ok && s.firm.name==='Test Capital' && s.founder.cash===fc0-BE.firmCost(s,BE.FIRM_SEED), 'start a firm with seed money');
  ok(Math.abs(BE.netWorth(s)-nw0)<2, 'starting a firm keeps net worth');
  const F=s.firm, ids={};
  for (const k of ['index','growth','value','hedge','bond']){ const r=BE.launchFund(s,{strategy:k, gp:400000*pl}); ok(r.ok, 'launch '+k); ids[k]=r.fund&&r.fund.id; }
  ok(!BE.launchFund(s,{strategy:'venture'}).ok, 'at most five funds');
  BE.closeFund(s,ids.value); BE.closeFund(s,ids.bond); ok(F.funds.length===3, 'close a fund'); const v=BE.launchFund(s,{strategy:'venture', gp:1e6*pl}); ok(v.ok, 'launch venture'); ids.venture=v.fund.id;
  const gF=BE.fundById(s,ids.growth); ok(Math.abs(BE.fundValue(s,gF)-400000*pl)<400000*pl*0.01 && Object.keys(gF.pos).length>3, 'auto fund invests in its strategy');
  ok(Object.keys(BE.fundById(s,ids.index).pos).every(tk=>BE.quote(s,tk).kind!=='player'), 'funds never hold your own company');
  const pool=BE.pmPool(s); ok(pool.length===3 && BE.hirePM(s,ids.growth,pool[0].id).ok && gF.pm, 'hire a portfolio manager');
  ok(!BE.hirePM(s,ids.venture,pool[1].id).ok, 'venture funds have no manager');
  const hF=BE.fundById(s,ids.hedge); ok(!BE.fundTrade(s,hF.id,s.market.cos[0].tk,10000).ok, 'auto funds cannot be traded by hand');
  BE.setFund(s,hF.id,{mode:'manual'}); const c0=hF.cash, tr=BE.fundTrade(s,hF.id,s.market.cos[0].tk,10000); ok(tr.ok && hF.cash<c0, 'manual trade buys');
  ok(BE.fundTrade(s,hF.id,s.market.cos[0].tk,-1e9).ok && !hF.pos[s.market.cos[0].tk], 'manual trade sells');
  const fc1=s.founder.cash, gu=gF.gpUnits; ok(BE.gpInvest(s,gF.id,100000).ok && s.founder.cash===fc1-100000 && gF.gpUnits>gu, 'invest your own money');
  ok(BE.gpRedeem(s,gF.id,50000).ok && Math.abs(s.founder.cash-(fc1-50000))<1, 'withdraw your own money');
  BE.setFund(s,gF.id,{mgmt:0.5}); ok(gF.mgmt===0.03, 'fees are capped');  BE.setFund(s,gF.id,{mgmt:0.01});
  BE.setFirm(s,'analysts',3); BE.setFirm(s,'ir',true); ok(F.analysts===3 && BE.firmPayroll(s).payroll>0, 'firm staff cost money');
  p.cash+=3e6; p.books.cashStart+=3e6; p.paidIn+=3e6;   // keep the company alive: this test is about the firm
  let deals=0, invested=0;
  for (let i=0;i<30;i++){ for (const d of F.deals.slice()){ deals++; if (BE.investDeal(s,ids.venture,d.id,0.5).ok) invested++; }
    BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(deals>0 && invested>0 && BE.fundById(s,ids.venture).startups.length+BE.fundById(s,ids.venture).exits.length===invested, 'venture deals arrive and can be backed');
  ok(F.hist.length>=30 && F.hist.some(h=>h.rev>0), 'the firm books fee revenue');
  ok(gF.navHist.length>30 && gF.navHist.every(x=>x>0 && isFinite(x)), 'NAV history stays sane');
  ok(F.funds.some(f=>f.inTot>0), 'outside investors put money in');
  ok(BE.firmValue(s)>=0 && BE.gpValue(s)>0, 'firm and fund stakes count toward net worth');
  const fc2=s.founder.cash, mine=gF.gpUnits*BE.fundNav(s,gF), cl=BE.closeFund(s,gF.id); ok(cl.ok && Math.abs(s.founder.cash-fc2-mine)<mine*0.01+1, 'closing returns your share');
  F.cash+=10000; const fc3=s.founder.cash; ok(BE.firmPayout(s,10000).ok && s.founder.cash===fc3+10000, 'pay yourself from the firm');
  ok(s.debugLog.length===0, 'company books still reconcile: '+JSON.stringify(s.debugLog.slice(0,2)));
  const ev=BE.EVENTS.filter(e=>e.id.startsWith('fm_')); ok(ev.length===6, 'six firm events');
  for (const e of ev){ let w=0; try { w=e.weight(s); } catch(x){ w=-1; } ok(w>=0, e.id+' weight works'); if (w>0 && e.choice){ const d=e.data(s); ok(typeof e.text(s,d)==='string', e.id+' text');
      for (const o of e.options){ const c=BE.deserialize(BE.serialize(s)); let res; try { res=o.resolve(c,e.data(c)); } catch(x){ res=x; } ok(typeof res==='string', e.id+' '+o.label+' resolves'); } } }
  const s2=BE.deserialize(BE.serialize(s)); ok(s2.firm && s2.firm.funds.length===F.funds.length, 'the firm survives save and load');
}
// 7l. Real estate: buy a building, rent stops, mortgages, investment property, leaseback
{ const g=grownGame('re-t',48,{},(s,p)=>BE.openLocs(p).filter(l=>!l.hq).length>=2), s=g.s, p=BE.player(s); p.cash+=2e7; p.books.equityIn+=2e7;
  const locs=BE.openLocs(p).filter(l=>!BE.buyBuildingWhy(s,p,l)); ok(locs.length>=2, 'buildings can be bought');
  const nw0=BE.netWorth(s); ok(BE.buyBuilding(s,locs[0].id,false).ok && locs[0].own, 'buy a building with cash');
  const nl=p.loans.length; ok(BE.buyBuilding(s,locs[1].id,true).ok && p.loans.length===nl+1 && p.loans[p.loans.length-1].kind==='mortgage', 'buy a building with a mortgage');
  const mk=BE.reMarket(s,p); ok(mk.length===4, 'four listings on the market');
  ok(BE.buyProperty(s,mk[0].id,true).ok && BE.buyProperty(s,mk[1].id,false).ok && p.re.props.length===2, 'buy investment property');
  for (let i=0;i<12;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(BE.reValuation(s,p)>0, 'real estate adds to valuation');
  const lb=BE.sellBuilding(s,locs[1].id,true); ok(lb.ok && !locs[1].own && locs[1].rent>0, 'sale and leaseback');
  ok(BE.sellProperty(s,p.re.props[0].id).ok && p.re.props.length===1, 'sell a property');
  for (let i=0;i<3;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'books reconcile with real estate: '+JSON.stringify(s.debugLog.slice(0,2)));
  const s2=BE.deserialize(BE.serialize(s)); ok(BE.player(s2).re && BE.player(s2).re.props.length===p.re.props.length && JSON.stringify(BE.player(s2).re)===JSON.stringify(p.re), 'real estate survives save and load');   // a buyer may have made an offer the bot took
}
// 7m. More of the world: the second wave of regions
{ const g=BE.runBotGame('balanced','wv-t',36,{}), s=g.s, p=BE.player(s); p.cash+=2e7; p.books.equityIn+=2e7;
  const wave2=BE.INTL_REGIONS.filter(r=>r.wave===2); ok(wave2.length===4 && BE.INTL_REGIONS.length===8, 'eight regions, four in the second wave');
  ok(BE.INTL_REGIONS.every(r=>r.taste), 'every region has a taste note');
  for (const m of s.history.months) m.rev*=40;   // pretend to be a national company
  ok(BE.stageReached(s)>=3, 'national now');
  ok(!!BE.intlWaveWhy(s,'anz'), 'second wave waits for a first-wave market');
  ok(BE.enterIntl(s,'can','partner').ok, 'enter Canada'); p.intl.can.ready=s.t;
  ok(!BE.intlWaveWhy(s,'anz') && BE.enterIntl(s,'anz','partner').ok, 'then Australia opens');
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'books reconcile abroad');
}
// 7n. Investment firm part two: bonds, private equity, fundraising
{ const g=BE.runBotGame('balanced','pe-t',24,{}), s=g.s, pl=BE.priceLevel(s); s.founder.cash+=3e7;
  ok(BE.startFirm(s,{name:'Test Capital'}).ok, 'start firm');
  const b=BE.launchFund(s,{strategy:'bond', gp:1e6*pl}), pe=BE.launchFund(s,{strategy:'pe', gp:1e7*pl}); ok(b.ok && pe.ok, 'launch bond and PE funds');
  const F=s.firm, pf=BE.fundById(s,pe.fund.id); let bought=0;
  for (let i=0;i<18;i++){ for (const d of (F.peDeals||[]).slice()) if (!bought && BE.investBuyout(s,pf.id,d.id,0.5).ok) bought++;
    BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(bought===1 && pf.buyouts.length+pf.exits.length===1, 'a leveraged buyout');
  ok(BE.fundNav(s,BE.fundById(s,b.fund.id))>80, 'bond fund holds value');
  if (pf.buyouts.length){ ok(BE.setBuyoutPlan(s,pf.id,pf.buyouts[0].id,'cut').ok, 'set a buyout plan'); const r=BE.sellBuyout(s,pf.id,pf.buyouts[0].id); ok(r.ok && r.got>=0, 'sell a buyout after a year'); }
  F.cash+=1e6; pf.raiseT=s.t-12; const fr=BE.raiseCapital(s,pf.id); ok(fr.ok && fr.amt>0, 'raise outside capital'); ok(!BE.raiseCapital(s,pf.id).ok, 'one round a year');
}
// 7o. Founder's life and the board
{ const g=BE.runBotGame('balanced','lb-t',36,{industry:'apps'}), s=g.s, p=BE.player(s);
  ok(!s.life, 'no lifestyle costs until you open the Founder screen');
  s.founder.cash+=1e7; const nw=BE.netWorth(s);
  ok(BE.buyItem(s,'house').ok && Math.abs(BE.netWorth(s)-nw)<2, 'a house keeps net worth');
  ok(BE.startFoundation(s,2e6,'education').ok && s.life.fnd.endow===2e6, 'start a foundation');
  BE.setLifestyle(s,2);
  ok(!!p.board && p.board.members.length>=1, 'outside investors sit on a board');
  let met=0; for (let i=0;i<12;i++){ BE.autoDecide(s,'balanced'); if (s.boardMeeting) met++; const r=BE.endMonth(s); if (r.boardMeeting){ ok(!!s.boardMeeting && s.boardMeeting.proposals.length===3 && new Set(s.boardMeeting.proposals.map(c=>c.kind)).size===3, 'meeting brings three different proposals'); BE.resolveBoardMeeting(s,{0:true}); } }
  ok(p.board.log.length>=3 && p.board.hist.length>=3, 'quarterly meetings happen');
  const c=BE.boardConf(s); ok(c>=0 && c<=100, 'confidence stays in range');
  p.cash+=1e6; p.books.equityIn+=1e6; const n=p.board.members.length, ap=BE.appointDirector(s,0); ok(ap.ok && p.board.members.length===n+1, 'appoint an independent director');
  const inv=p.board.members.find(m=>m.kind!=='independent'); ok(!BE.removeDirector(s,inv.id).ok, 'investor seats cannot be removed');
  ok(BE.removeDirector(s,p.board.members.find(m=>m.kind==='independent').id).ok, 'independents can be removed');
  p.board.block=true; ok(BE.boardBlocksRaise(s), 'a hostile board blocks rounds'); p.board.block=false;
  for (let i=0;i<3;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'books reconcile with life and board: '+JSON.stringify(s.debugLog.slice(0,2)));
  const s2=BE.deserialize(BE.serialize(s)); ok(s2.life && BE.player(s2).board && BE.player(s2).board.members.length===p.board.members.length, 'life and board survive save and load');
  const ev=BE.EVENTS.filter(e=>/^(re_|life_|bd_)/.test(e.id)); ok(ev.length===8, 'eight new events');
  for (const e of ev){ let w=0; try { w=e.weight(s); } catch(x){ w=-1; } ok(w>=0, e.id+' weight works'); }
}
// 7p. Labor unions: drives, recognition, contracts, strikes and wage floors
{ const g=grownGame('lab-t',30,{},(s,p)=>BE.openLocs(p).length>=3), s=g.s, p=BE.player(s);
  const L=BE.laborState(p), locs=BE.openLocs(p); ok(BE.setLaborStance(s,'coop').ok && !BE.setLaborStance(s,'bogus').ok, 'set a labor stance');
  const d=BE.startDrive(s,p,locs[0]); ok(!!d && L.drives.length===1 && !BE.startDrive(s,p,locs[0]), 'one union drive per location');
  p.cash+=1e5; ok(BE.driveAction(s,d.id,'listen').ok && !BE.driveAction(s,d.id,'listen').ok, 'listening sessions once');
  ok(BE.driveAction(s,d.id,'recognize').ok && locs[0].union && L.drives.length===0, 'recognize a union');
  for (let i=0;i<3 && !s.pendingDecisions.some(x=>x.id==='labor_talks');i++){ s.pendingDecisions=[]; BE.endMonth(s); }
  ok(s.pendingDecisions.some(x=>x.id==='labor_talks'), 'first contract talks follow');
  const w0=locs[0].staff.wage; BE.signContract(s,p,0.04); ok(L.contract && Math.abs(locs[0].staff.wage-w0*1.04)<0.02 && locs[0].uFloor===locs[0].staff.wage, 'a contract raises wages and sets a floor');
  s.pendingDecisions=[]; locs[0].staff.wage=0.8; BE.endMonth(s); ok(locs[0].staff.wage>=locs[0].uFloor, 'wages cannot go below the union floor');
  BE.startStrike(s,p,0.06); ok(locs[0].strike && L.strikes===1, 'a strike starts');
  for (let i=0;i<7 && L.strike;i++){ s.pendingDecisions=[]; BE.endMonth(s); }
  ok(!L.strike && !locs[0].strike && L.signed===2, 'mediators end a long strike');
  ok(s.debugLog.length===0, 'books reconcile with unions: '+JSON.stringify(s.debugLog.slice(0,2)));
  const s2=BE.deserialize(BE.serialize(s)); ok(BE.player(s2).labor && BE.player(s2).labor.signed===2, 'labor survives save and load');
}
// 7q. Lawsuits: cases, settling, countering, experts, trials and insurance
{ const g=grownGame('legal-t',24,{},(s,p)=>BE.openLocs(p).length>=2 && p.cash>1e5 && !s.crisis), s=g.s, p=BE.player(s), L=BE.legalState(p);
  ok(BE.setLegalTier(s,1).ok && L.tier===1, 'hire a law firm'); ok(!BE.setLegalTier(s,3).ok, 'an in-house team waits for a bigger company');
  ok(BE.setInsurance(s,true).ok && L.insured, 'buy liability insurance');
  p.cash+=2e6; p.books.cashStart+=2e6; p.paidIn+=2e6; const k1=BE.newCase(s,p,'injury'), k2=BE.newCase(s,p,'firing'), k3=BE.newCase(s,p,'contract');
  ok(L.cases.length>=3 && k1.claim>0 && k1.offer>0 && k1.offer<k1.claim, 'cases open with a claim and an offer');
  const c0=p.cash; ok(BE.settleCase(s,k1.id).ok && !L.cases.includes(k1) && L.settled===1, 'settle a case');
  ok(c0-p.cash<=Math.round(25000*BE.priceLevel(s))+1, 'insurance covers an injury settlement above the deductible');
  ok(BE.prepCase(s,k2.id).ok && !BE.prepCase(s,k2.id).ok && k2.prep>0, 'expert witnesses once');
  BE.counterCase(s,k3.id); BE.counterCase(s,k3.id); ok(!L.cases.includes(k3) || !BE.counterCase(s,k3.id).ok, 'two counteroffers at most');
  for (let i=0;i<12 && L.cases.some(k=>k.id===k2.id);i++){ s.pendingDecisions=[]; s.execReview=null; const r=BE.endMonth(s); }
  ok(L.won+L.lost+L.settled>=2 && !L.cases.some(k=>k.id===k2.id), 'trials resolve');
  ok(s.debugLog.length===0, 'books reconcile with lawsuits: '+JSON.stringify(s.debugLog.slice(0,2)));
}
// 7r. Spin-offs: list a division, the index does not jump, shares go where they should
{ const s=BE.newGame({seed:'spintest',industry:'coffee'}), p=BE.player(s);
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  s.unlockHoldings=true; p.cash+=6e7; p.paidIn+=6e7; p.books.cashStart+=6e7;
  ok(BE.buyDivision(s,BE.divTargets(s)[0].id).ok, 'buy a division to spin off');
  const d=p.divisions[0]; ok(!!BE.spinWhy(s,d), 'a new division cannot list');
  d.since=s.t-13; for (let i=0;i<30 && BE.divValue(s,d)<20e6*BE.priceLevel(s);i++) d.rev*=1.3;
  ok(BE.spinWhy(s,d)===null, 'a grown division can list: '+BE.spinWhy(s,d));
  const idx=s.market.index, n=s.market.cos.length, T=BE.spinTerms(s,d.id,0.5,true);
  const r=BE.spinOff(s,d.id,0.5,true); ok(r.ok && s.market.cos.length===n+1 && Math.abs(s.market.index-idx)<0.01, 'listed without moving the index');
  ok(!p.divisions.includes(d) && p.port[r.tk] && p.port[r.tk].sh===T.restShares, 'the company keeps the other half');
  ok(p.spinoffs.length===1, 'spin-off recorded');
  BE.endMonth(s); ok(s.debugLog.length===0, 'books reconcile after a spin-off: '+JSON.stringify(s.debugLog.slice(0,2)));
}
// 7s. Sandbox: the rules reach the game
{ ok(JSON.stringify(BE.sandboxClean({rivals:99, economy:'boom'}))===JSON.stringify(Object.assign(BE.sandboxClean({}),{economy:'boom'})), 'bad sandbox values fall back to defaults');
  const s=BE.newGame({seed:'sb-t',industry:'coffee',mode:'sandbox',sandbox:{cash:2000000,rivals:0,economy:'boom',events:'off',bankrupt:'off'}}), p=BE.player(s);
  ok(s.sandbox && s.companies.length===1 && p.cash>=2e6, 'custom cash and no rivals');
  for (let i=0;i<40;i++){ s.pendingDecisions=[]; BE.endMonth(s); }
  ok(s.economy.phase==='expansion' && s.companies.length===1, 'endless boom, and no newcomers');
  const cut=p.cash+5e7; p.cash-=cut; p.books.cashStart-=cut; p.paidIn-=cut; if (p.credit) p.credit.auto=false;
  let crisis=0; for (let i=0;i<6;i++){ s.pendingDecisions=[]; BE.endMonth(s); if (s.crisis) crisis++; }
  ok(!s.gameOver && crisis>=4, 'no bankruptcy when it is off: '+crisis);
  const s3=BE.newGame({seed:'sb-t3',industry:'gym',mode:'sandbox',sandbox:{rivals:6,aggro:'ruthless',luck:'harsh',economy:'bust'}});
  ok(s3.companies.length===7 && BE.diffOf(s3).rivalAggro===2 && BE.diffOf(s3).harsh===1.5 && s3.economy.phase==='recession', 'six ruthless rivals in a recession');
  const g=BE.runBotGame('balanced','sb-t4',36,{industry:'sneakers',mode:'sandbox',sandbox:{rivals:0,events:'high'}}); ok(g.s.debugLog.length===0 && g.months>0, 'a zero-rival sandbox game with many events runs clean');
  const s5=BE.newGame({seed:'sb-t5',industry:'coffee'}); ok(!s5.sandbox && BE.diffOf(s5)===BE.DIFFICULTY.normal, 'careers are unchanged');
}
// 7t. Government contracts: tenders, bids, booked revenue, warnings, renewal
{ const g=grownGame('gov-t',48,{},(s,p)=>BE.stageReached(s)>=1), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  ok(BE.govWhy(s)===null, 'a small business can bid');
  ok(!BE.setGovTeam(s,3).ok || BE.stageReached(s)>=3, 'the lobbying firm waits for a national company');
  p.cash+=1e6; p.books.cashStart+=1e6; p.paidIn+=1e6;
  const tn=BE.newTender(s,p); ok(tn && tn.level==='city' || BE.stageReached(s)>=2, 'a tender appears');
  ok(BE.govOdds(s,tn,'low')>BE.govOdds(s,tn,'fair') && BE.govOdds(s,tn,'fair')>BE.govOdds(s,tn,'high'), 'a lower price wins more often');
  const cash0=p.cash, r=BE.bidTender(s,tn.id,'fair'); ok(r.ok && p.cash<cash0 && tn.bid==='fair', 'bidding costs the preparation fee');
  ok(!BE.bidTender(s,tn.id,'low').ok, 'one bid per tender');
  // force a win
  const G=BE.govState(p); G.record=100; G.team=1; tn.rivals=0.0001; tn.bidBy=s.t;
  BE.endMonth(s); s.pendingDecisions=[];
  for (let k=0;k<6 && !G.active.length;k++){ const t2=BE.newTender(s,p); BE.bidTender(s,t2.id,'fair'); t2.rivals=0.0001; t2.bidBy=s.t; G.won=0; BE.endMonth(s); s.pendingDecisions=[]; }   // odds top out at 88%
  ok(G.active.length===1 && G.won===1, 'the bid wins: '+JSON.stringify(G.log.slice(0,2)));
  BE.endMonth(s); s.pendingDecisions=[];
  const rec=s.history.months[s.history.months.length-1];
  ok(p.books && G.active[0].lastRev>0, 'contract revenue is booked');
  ok(s.debugLog.length===0, 'books reconcile with a government contract');
  // poor service: three warnings cancel it
  const k=G.active[0]; for (const l of BE.openLocs(p)){ l.sat=5; l.morale=5; } p.rep=5; k.perf=10;
  for (let i=0;i<4 && G.active.length;i++){ for (const l of BE.openLocs(p)){ l.sat=5; l.morale=5; } p.rep=5; BE.endMonth(s); s.pendingDecisions=[]; }
  ok(G.active.length===0 && G.fired===1, 'three warnings cancel the contract');
  // renewal: a well-run contract reaching its end asks for a decision
  for (let a=0;a<6 && !G.active.length;a++){ G.tenders=[]; const t2=BE.newTender(s,p); t2.bid='fair'; t2.rivals=0.0001; t2.bidBy=s.t; G.record=100; p.rep=80; BE.endMonth(s); s.pendingDecisions=[]; }
  const k2=G.active[0]; ok(!!k2, 'second contract won');
  if (k2){ k2.perf=90; k2.ends=s.t; for (const l of BE.openLocs(p)){ l.sat=90; l.morale=90; } BE.endMonth(s);
    const d=s.pendingDecisions.findIndex(x=>x.id==='gov_renew'); ok(d>=0, 'a renewal offer arrives');
    if (d>=0){ const ends=k2.ends; BE.resolveDecision(s,d,0); ok(k2.ends>ends && G.active.includes(k2), 'renewed for another term'); } }
}
// 7u. Loyalty programs: launch, fill up, more visits, costs booked, rivals copy, cutting it hurts
{ const g=grownGame('loy-t',36,{},(s,p)=>BE.openLocs(p).length>=3), s=g.s, p=BE.player(s); s.pendingDecisions=[]; s.sizeMax=Math.max(s.sizeMax||0,2);
  p.cash+=2e6; p.books.cashStart+=2e6; p.paidIn+=2e6;
  const ids=new Set(p.locations.map(l=>l.id)), visits=m=>Object.entries(m.locs).filter(([k,v])=>v&&ids.has(k)).reduce((a,[k,v])=>a+(v.demand||0),0);
  const v0=visits(BE.simulateMarket(s)), cash=p.cash;
  const r=BE.setLoyalty(s,2); ok(r.ok && p.cash<cash && p.loyalty.tier===2 && p.loyalty.mat===0, 'launch a rewards app: '+(r.why||''));
  ok(!BE.setLoyalty(s,2).ok, 'already running');
  for (let i=0;i<10;i++){ s.pendingDecisions=[]; BE.endMonth(s); }
  ok(p.loyalty.mat===1, 'the program fills up in ten months');
  ok(visits(BE.simulateMarket(s))>v0*1.03 || s.companies.some(c=>!c.isPlayer&&c.loyalty&&c.loyalty.tier), 'regulars come back more often');
  ok(p.lastLoyalty && p.lastLoyalty.rewards>0 && p.lastLoyalty.run>0, 'rewards and running costs are booked');
  ok(s.debugLog.length===0, 'books reconcile with a loyalty program');
  ok(BE.setLoyalty(s,null,'generous').ok && p.loyalty.gen==='generous' && BE.loyaltyFxOf(p).freq>1.1, 'generous rewards do more');
  const sat0=BE.openLocs(p)[0].sat; BE.setLoyalty(s,0); ok(p.loyalty.tier===0 && BE.openLocs(p)[0].sat<sat0, 'ending a program annoys members');
  ok(!BE.setLoyalty(s,3).ok || BE.stageReached(s)>=2, 'the club needs a growing company');
}
// 7v. Stock options: swaps, grants, vesting, leavers, cash-outs, cap table stays whole
{ const g=grownGame('es-t',36,{},(s,p)=>BE.openLocs(p).length>=2), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  for (let i=0;i<30 && !BE.EXEC_IDS.some(r=>p.execs[r]);i++){ const x=s.pool.find(c=>c.kind==='exec'); if (x) BE.hireExec(s,x.id); else { s.pendingDecisions=[]; BE.endMonth(s); } }
  const role=BE.EXEC_IDS.find(r=>p.execs[r]), x=role&&p.execs[role]; ok(!!x, 'an executive to work with');
  const capSum=()=>p.cap.founder+p.cap.options+p.cap.investors.reduce((a,v)=>a+v.pct,0);
  ok(BE.grantsFor(p,x.id).length===1 && BE.grantsFor(p,x.id)[0].why==='hiring grant', 'the hiring grant is on record');
  const sal=x.salary, f0=p.cap.founder, r=BE.swapPay(s,role);
  ok(r.ok && x.salary<sal && p.cap.founder<f0 && BE.grantsFor(p,x.id).length===2, 'swap pay for options: '+(r.why||''));
  ok(BE.personEquity(s,p,x.id).pct<=0.03+((x.options||1)/100), 'a swap grant is capped');
  ok(!BE.swapPay(s,role).ok, 'once a year');
  ok(Math.abs(capSum()-1)<1e-9, 'the cap table stays whole');
  ok(BE.personEquity(s,p,x.id).vested===0, 'nothing vests before the cliff');
  s.t+=24; ok(Math.abs(BE.personEquity(s,p,x.id).vested/BE.personEquity(s,p,x.id).pct-0.5)<0.01, 'half vested after two years'); s.t-=24;
  ok(BE.esopBoost(s,p,x.id,x.salary).quit<1, 'unvested options make quitting less likely');
  const nm=BE.openLocs(p).filter(l=>l.manager).length, o0=p.cap.options; BE.setMgrPlan(s,true);
  ok(p.esop.grants.filter(g=>g.kind==='mgr').length===nm && (nm===0 || p.cap.options>o0), 'every manager gets options');
  const o1=p.cap.options, st=BE.staffGrant(s); ok(st.ok && p.cap.options>o1 && Math.abs(capSum()-1)<1e-9 && !BE.staffGrant(s).ok, 'staff grant dilutes everyone, once a year');
  // leaving early returns unvested options
  const f1=p.cap.founder; s.t+=13; BE.fireExec(s,p,role,true); BE.esopMonth(s,{headlines:[]});
  ok(p.cap.founder>f1 && BE.grantsFor(p,x.id).length===0 && Math.abs(capSum()-1)<1e-9, 'a leaver hands back unvested options');
  s.t-=13;
  // a rich, vested executive cashes out once the stock is liquid
  let y=null; for (let i=0;i<30 && !y;i++){ const c=s.pool.find(q=>q.kind==='exec'); if (c){ BE.hireExec(s,c.id); y=p.execs[c.role]; } else { s.pendingDecisions=[]; BE.endMonth(s); } }
  if (y){ for (const gr of BE.grantsFor(p,y.id)){ gr.t=s.t-60; gr.strike=1; gr.pct=0.05; } y.ambition=90; const n0=p.esop.cashouts, v0=p.valuation; p.valuation=5e8;
    for (let i=0;i<200 && p.esop.cashouts===n0;i++) BE.esopMonth(s,{headlines:[]}); p.valuation=v0;
    ok(p.esop.cashouts===n0+1 && !BE.EXEC_IDS.some(r=>p.execs[r]===y), 'a rich executive cashes out and leaves'); }
  for (let i=0;i<3;i++){ s.pendingDecisions=[]; BE.endMonth(s); } ok(s.debugLog.length===0, 'books reconcile with stock options');
}
// 7w. Mergers: terms, a rejection cools talks, a merger moves stores, splits ownership, balances the books
{ for (const ind of ['coffee','sneakers']){
  const g=grownGame('mg-t'+ind,60,{industry:ind},(s,p)=>{ s.sizeMax=Math.max(s.sizeMax||0,2); return s.companies.some(c=>!c.isPlayer&&c.alive&&!BE.mergeWhy(s,c)); }), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  const r=s.companies.find(c=>!c.isPlayer&&c.alive&&!BE.mergeWhy(s,c)); ok(!!r, ind+': a rival can merge'); if (!r) continue;
  p.cash+=1e6; p.books.cashStart+=1e6; p.paidIn+=1e6;
  const T0=BE.mergeTerms(s,r,0), T1=BE.mergeTerms(s,r,0.35); ok(T1.stake>T0.stake && T1.odds>T0.odds, ind+': a premium gives more away and wins more often');
  const capSum=()=>p.cap.founder+p.cap.options+p.cap.investors.reduce((a,v)=>a+v.pct,0);
  const n0=BE.openLocs(p).length, rn=BE.openLocs(r).filter(l=>!l.hq).length, f0=p.cap.founder;
  const res=BE.completeMerger(s,r,T0);
  ok(res.ok && !r.alive && BE.openLocs(p).length===n0+rn, ind+': its locations join you');
  ok(Math.abs(p.cap.founder-f0*(1-T0.stake))<1e-9 && Math.abs(capSum()-1)<1e-9, ind+': ownership splits by value');
  ok(p.cap.investors.some(x=>x.round==='Merger'), ind+': its owners join the cap table');
  ok(Math.abs(BE.balanceSheet(s,p,false).check)<2, ind+': the balance sheet balances after a merger');
  const d=s.pendingDecisions.findIndex(x=>x.id==='merge_culture'); ok(d>=0, ind+': whose culture wins?'); if (d>=0) BE.resolveDecision(s,d,2);
  for (let i=0;i<4;i++){ s.pendingDecisions=[]; BE.endMonth(s); } ok(s.debugLog.length===0, ind+': books reconcile after a merger: '+JSON.stringify(s.debugLog.slice(0,1)));
  ok(!!p.board && p.board.members.length>0, ind+': the merger brings board seats');
  if (ind==='sneakers') ok(!p.subBrands || p.subBrands.length===1, 'the rival brand lives on as a sub-brand');
} }
{ const g=grownGame('mg-t2',60,{},(s,p)=>{ s.sizeMax=2; return s.companies.some(c=>!c.isPlayer&&c.alive&&!BE.mergeWhy(s,c)); }), s=g.s, p=BE.player(s);
  const r=s.companies.find(c=>!c.isPlayer&&c.alive&&!BE.mergeWhy(s,c));
  if (r){ p.cash+=1e6; p.books.cashStart+=1e6; p.paidIn+=1e6; const res=BE.proposeMerger(s,r.id,0);
    if (res.result==='rejected') ok(!!BE.mergeWhy(s,r), 'a rejection cools talks for a year'); else ok(res.result==='merged', 'a proposal merges or is rejected'); }
}
// 7x. Seasonal pop-ups: open in a new city, run, close on schedule with a verdict; keep one; brands run events
{ const g=grownGame('pop-t',24,{},(s,p)=>BE.openLocs(p).length>=2), s=g.s, p=BE.player(s); s.pendingDecisions=[]; s.sizeMax=Math.max(s.sizeMax||0,2);
  p.cash+=2e6; p.books.cashStart+=2e6; p.paidIn+=2e6;
  const fresh=BE.CITIES.map(c=>c.id).filter(id=>!p.locations.some(l=>l.cityId===id));
  const n0=p.locations.length, cash=p.cash, r=BE.openPopup(s,fresh[0],'kiosk',2,1);
  ok(r.ok && p.locations.length===n0+1 && p.cash<cash && r.loc.popup && r.loc.equipCost===0, 'open a pop-up: '+(r.why||''));
  ok(!BE.openPopup(s,fresh[0],'shop',2,1).ok, 'one pop-up per city');
  ok(BE.locAction(s,r.loc.id,'renovate').ok===false, 'pop-ups cannot be renovated');
  ok(BE.buyBuildingWhy(s,p,r.loc)!==null, 'no buying a pop-up building');
  for (let i=0;i<3;i++){ s.pendingDecisions=[]; BE.endMonth(s); }
  const P0=BE.popState(p);
  ok(!p.locations.includes(r.loc) && P0.log.length===1 && P0.log[0].months===2, 'it closes after its run: '+JSON.stringify(P0.log[0]));
  ok(['strong','promising','weak'].includes(P0.log[0].tag) && P0.log[0].rev>0, 'with a verdict and sales');
  ok(s.debugLog.length===0, 'books reconcile with pop-ups');
  const r2=BE.openPopup(s,fresh[1],'shop',4,1); s.pendingDecisions=[]; BE.endMonth(s); s.pendingDecisions=[];
  const k=BE.keepPopup(s,r2.loc.id); ok(k.ok && !r2.loc.popup && r2.loc.capMult===1 && r2.loc.equipCost>0, 'make a pop-up permanent: '+(k.why||''));
  s.pendingDecisions=[]; BE.endMonth(s); ok(p.locations.includes(r2.loc) && s.debugLog.length===0, 'the kept location stays and the books balance');
  const r3=BE.openPopup(s,fresh[2],'kiosk',2,2); const e=BE.endPopupEarly(s,r3.loc.id); ok(e.ok && !p.locations.includes(r3.loc), 'close one before it opens');
  const d=BE.runBotGame('balanced','pop-d',12,{industry:'drinks'}).s, dp=BE.player(d); d.pendingDecisions=[]; dp.cash+=1e6; dp.books.cashStart+=1e6; dp.paidIn+=1e6;
  const cid=BE.CITIES.find(c=>!(dp.brand[c.id]&&dp.brand[c.id].aw>0.05)).id, a0=(dp.brand[cid]||{aw:0}).aw;
  ok(!BE.popupSpots(d) && BE.runPopupEvent(d,cid,'sampling',2,1).ok, 'a drinks brand runs a sampling tour');
  for (let i=0;i<3;i++){ d.pendingDecisions=[]; BE.endMonth(d); }
  ok(dp.brand[cid].aw>a0+0.03 && BE.popState(dp).log.length===1, 'awareness rises in the city');
}
// 7y. Succession planning: groom a successor, promote step by step, hand over, judge the first two years
{ const g=grownGame('succ-t',36,{},(s,p)=>!BE.succWhy(s)||true), s=g.s, p=BE.player(s); s.pendingDecisions=[]; s.sizeMax=Math.max(s.sizeMax||0,2);
  p.cash+=3e6; p.books.cashStart+=3e6; p.paidIn+=3e6;
  ok(BE.succWhy(s)===null, 'succession planning opens for a growing company');
  const o=BE.succCandidates(s).find(x=>x.kind==='outside'), cash=p.cash, r=BE.nameSuccessor(s,'outside');
  ok(r.ok && s.succ && p.cash<cash, 'name an outside successor (search fee): '+(r.why||''));
  ok(!BE.nameSuccessor(s,'heir0').ok, 'one successor at a time');
  ok(BE.setSuccProgram(s,'rotation').ok && !BE.promoteSuccessor(s).ok, 'not ready to promote on day one');
  const r0=s.succ.ready; for (let i=0;i<6;i++){ while (s.pendingDecisions.length) BE.resolveDecision(s,0,0); BE.endMonth(s); }
  ok(s.succ && s.succ.ready>r0+5, 'readiness grows with training');
  let m=0; while (s.succ && m<120){ while (s.pendingDecisions.length) BE.resolveDecision(s,0,0); BE.endMonth(s); m++; if (!BE.succNextWhy(s)) BE.promoteSuccessor(s); }
  ok(!s.succ && s.ceo && s.ceo.name===o.name && s.ceo.gen===2, 'the successor becomes CEO: '+JSON.stringify(s.ceo));
  ok(s.trans && s.trans.ready>=85 && s.chair, 'a prepared handover, the old CEO chairs the board');
  for (let i=0;i<25;i++){ while (s.pendingDecisions.length) BE.resolveDecision(s,0,0); BE.endMonth(s); }
  ok(s.trans.done && ['thrived','held it together','struggled'].includes(s.dynasty[s.dynasty.length-1].verdict), 'a verdict after two years');
  ok(s.debugLog.length===0, 'books reconcile through a succession');
  const h=BE.runBotGame('balanced','succ-r',24).s, hp=BE.player(h); h.pendingDecisions=[]; BE.ceoOf(h).age=60;
  ok(BE.handOver(h,'heir0').ok && h.trans.ready<30 && BE.ceoFx(h,hp).sales<BE.CEO_TRAITS[h.ceo.trait].sales*(1+(h.ceo.skill-60)/400), 'a rushed handover hurts sales for a while');
}
// 7z. Product recalls: a defect forces a choice; a full recall costs now, a cover-up that leaks costs more
{ const mk=(seed)=>{ const g=BE.runBotGame('balanced',seed,30,{industry:'food'}), s=g.s, p=BE.player(s); s.pendingDecisions=[]; p.cash+=1e6; p.books.cashStart+=1e6; p.paidIn+=1e6; return [s,p]; };
  { const [s,p]=mk('rc-a'); const k=BE.newDefect(s,p,{headlines:[]},'serious'); const i=s.pendingDecisions.findIndex(d=>d.id==='recall_found');
    ok(k && i>=0, 'a defect asks for a decision'); const rep0=p.rep, cash0=p.cash; BE.resolveDecision(s,i,0);
    ok(!BE.recallOf(p,k.id) && p.cash<=cash0-k.cost+1 && p.rep<rep0, 'a full recall pays now and ends it'); BE.endMonth(s); ok(s.debugLog.length===0, 'books reconcile after a recall'); }
  { const [s,p]=mk('rc-b'); const k=BE.newDefect(s,p,{headlines:[]},'dangerous'); BE.resolveDecision(s,s.pendingDecisions.findIndex(d=>d.id==='recall_found'),2);
    ok(BE.recallOf(p,k.id) && k.status==='wait', 'waiting keeps it open'); const r0=BE.recallRisk(s,k); k.months=3; ok(BE.recallRisk(s,k)>r0, 'the risk rises each month');
    k.heat=50; const rep0=p.rep; for (let i=0;i<4 && BE.recallOf(p,k.id);i++){ s.pendingDecisions=[]; BE.endMonth(s); }
    ok(!BE.recallOf(p,k.id) && p.recalls.found===1 && p.rep<rep0-5, 'it comes out: forced recall, fine and a reputation hit'); ok(s.debugLog.length===0, 'books reconcile after a cover-up'); }
  { const [s,p]=mk('rc-c'); const k=BE.newDefect(s,p,{headlines:[]},'minor'); BE.resolveDecision(s,s.pendingDecisions.findIndex(d=>d.id==='recall_found'),1);
    const r=BE.comeClean(s,k.id); ok(r.ok && !BE.recallOf(p,k.id), 'come clean on a quiet fix'); s.sizeMax=Math.max(1,s.sizeMax||0); const o0=BE.defectOdds(s,p); ok(BE.setQA(s,1).ok && BE.defectOdds(s,p)<o0*0.7, 'a quality program cuts the odds'); }
}
// 7za. Trade shows: book a booth, the show happens in its month, each focus does its job
{ const g=grownGame('ts-t',36,{},(s,p)=>true), s=g.s, p=BE.player(s); s.pendingDecisions=[]; s.sizeMax=Math.max(s.sizeMax||0,2);
  p.cash+=1e6; p.books.cashStart+=1e6; p.paidIn+=1e6;
  const up=BE.upcomingShows(s); ok(up.length===3 && up.every(x=>x.t>s.t && x.t-s.t<=12), 'three shows on the calendar');
  const reg=up.find(x=>x.tier===0), cash=p.cash, r=BE.bookShow(s,reg.key,'pavilion','scout');
  ok(r.ok && p.cash<cash && p.shows.booked.length===1, 'book a pavilion: '+(r.why||''));
  ok(!BE.bookShow(s,reg.key,'table','buyers').ok, 'one booking per show');
  const nat=up.find(x=>x.tier===1); ok(BE.bookShow(s,nat.key,'table','buyers').ok, 'book another');
  const c=BE.cancelShow(s,nat.key); ok(c.ok && p.shows.booked.length===1, 'cancel a booking');
  let m=0; while (p.shows.booked.length && m<13){ while (s.pendingDecisions.length) BE.resolveDecision(s,0,0); BE.endMonth(s); m++; }
  ok(p.shows.attended===1 && p.shows.log.length===1 && BE.scouting(p,s.t), 'the show happens; scouting shows rivals: '+(p.shows.log[0]||{}).text);
  ok(s.debugLog.length===0, 'books reconcile with trade shows');
}

// 7zc. Opening hours: longer hours draw more and serve more but cost more; rules per industry; the COO can run them
{ const g=grownGame('hrs-t',30,{industry:'grocery'},(s,p)=>BE.openLocs(p).length>=1), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  const l=BE.openLocs(p)[0], snap=BE.serialize(s);
  const w0=BE.wageCost(s,l), c0=BE.locCapacity(s,p,l).equipCap;
  ok(BE.setHours(s,l.id,'h24').ok && BE.hoursKey(s,l)==='h24', 'grocery stores can open 24/7');
  ok(BE.wageCost(s,l)>w0*1.4 && BE.locCapacity(s,p,l).equipCap>c0*1.15, '24/7 costs more in wages and serves more');
  const sA=BE.deserialize(snap); sA.pendingDecisions=[]; BE.endMonth(sA);
  const sB=BE.deserialize(snap); sB.pendingDecisions=[]; BE.setHours(sB,l.id,'extended'); BE.endMonth(sB);
  const dA=BE.player(sA).locations.find(x=>x.id===l.id).last, dB=BE.player(sB).locations.find(x=>x.id===l.id).last;
  ok(dB.demand>dA.demand && dB.wages>dA.wages, 'extended hours draw more customers and cost more wages');
  ok(sB.debugLog.length===0, 'books reconcile with opening hours');
  const r=BE.setHours(s,'all','short'); ok(r.ok && p.hoursDefault==='short' && BE.openLocs(p).every(x=>x.hours==='short'), 'set every location at once: '+r.msg);
  l.hours='peak'; s.t=BE.INDUSTRIES.grocery.season.indexOf(Math.max(...BE.INDUSTRIES.grocery.season)); ok(BE.hoursKey(s,l)==='extended', 'peak plan stretches hours in the busy season');
  ok(!BE.hoursOn({industry:'hotels'}) && !BE.hoursOn({industry:'apps'}), 'hotels and brands have no opening hours');
}
{ const g=grownGame('hrs-f',12,{industry:'food'},(s,p)=>BE.openLocs(p).some(l=>l.format==='truck')), s=g.s, p=BE.player(s), tr=BE.openLocs(p).find(l=>l.format==='truck');
  if (tr) ok(BE.hoursWhy(s,tr,'late') && !BE.hoursWhy(s,tr,'extended'), 'food trucks keep street hours');
  const g2=grownGame('hrs-g',12,{industry:'gym'},(s,p)=>BE.openLocs(p).length>0), s2=g2.s, p2=BE.player(s2), gl=BE.openLocs(p2).find(l=>l.site!=='club24');
  if (gl && !BE.hasTech(p2,'access247')){ ok(BE.hoursWhy(s2,gl,'h24'), 'a 24/7 gym needs keycard access'); p2.tech.access247=s2.t; ok(!BE.hoursWhy(s2,gl,'h24'), 'keycard access opens 24/7'); }
}
{ const g=grownGame('hrs-c',36,{industry:'coffee'},(s,p)=>BE.openLocs(p).length>=2), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  const x=s.pool.find(c=>c.kind==='exec' && c.role==='coo') || s.pool.find(c=>c.kind==='exec'); if (!p.execs.coo && x){ x.role='coo'; BE.hireExec(s,x.id); }
  if (p.execs.coo){ ok(BE.setDelegate(s,'coo','hours',true).ok, 'the COO can take over opening hours');
    for (let m=0;m<4;m++){ while (s.pendingDecisions.length) BE.resolveDecision(s,0,0); BE.endMonth(s); }
    ok(p.delegate.status['coo:hours'] && p.delegate.status['coo:hours'].text, 'the COO reports on hours: '+(p.delegate.status['coo:hours']||{}).text); }
}

// 7zd. Weather and disasters: storms close and damage locations, insurance pays, hurricanes warn, some businesses gain
{ const g=grownGame('wx-t',30,{industry:'coffee'},(s,p)=>BE.openLocs(p).length>=1), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  p.cash+=1e6; p.books.cashStart+=1e6; p.paidIn+=1e6;
  const l=BE.openLocs(p)[0], city=l.cityId, ctx={headlines:[]};
  ok(BE.setWxInsurance(s,2).ok && BE.wxPremium(s,p)>0, 'full storm cover has a premium');
  const cond=l.condition, cash=p.cash, e=BE.wxStrike(s,ctx,{id:999, k:'tornado', cityId:city, sev:2, t:s.t});
  ok(e.mine===1 && e.damage>0 && l.condition<cond, 'a tornado damages your location: '+BE.fmtMoney(e.damage));
  ok(e.paid>0 && e.paid<e.damage && Math.abs((cash-p.cash)-(e.damage-e.paid-e.bi))<1, 'insurance pays most of the repairs');
  ok(s.modifiers.some(m=>m.kind==='capacity' && m.locId===l.id), 'the location is closed for part of the month');
  ok(p.wx.load>1, 'a claim raises the premium');
  for (let m=0;m<2;m++){ while (s.pendingDecisions.length) BE.resolveDecision(s,0,0); BE.endMonth(s); }
  ok(s.debugLog.length===0, 'books reconcile with storm damage and insurance: '+JSON.stringify(s.debugLog.slice(0,1)));
  // a hurricane warning: board up and the damage is smaller
  const snap=BE.serialize(s), runH=prep=>{ const s2=BE.deserialize(snap), p2=BE.player(s2); s2.pendingDecisions=[]; BE.wxState(s2).warn.push({id:777, k:'hurricane', cityId:city, sev:2, t:s2.t, prep}); BE.setWxInsurance(s2,0);
    BE.weatherMonth(s2,{headlines:[]}); const e=BE.wxState(s2).log.find(x=>x.id===777); return e?e.damage:-1; };
  const raw=runH(false), prepped=runH(true); ok(prepped<raw*0.7, 'boarding up cuts hurricane damage ('+Math.round(raw)+' vs '+Math.round(prepped)+')');
  const nw={id:778, k:'hurricane', cityId:city, sev:1, t:s.t+1}; BE.wxState(s).warn.push(nw);
  s.pendingDecisions=[{id:'wx_warn', t:s.t, data:{ev:778, k:'hurricane', city, sev:1, n:1, cost:2500}}]; BE.resolveDecision(s,0,0);
  ok(nw.prep===true, 'the storm warning lets you prepare');
}
{ const g=grownGame('wx-d',24,{industry:'drinks'},(s,p)=>true), s=g.s; s.modifiers=[];
  BE.wxStrike(s,{headlines:[]},{id:1, k:'heat', cityId:'phx', sev:1, t:s.t});
  ok(s.modifiers.some(m=>m.kind==='demand' && m.cityId==='phx' && m.mult>1), 'a heat wave sells more drinks');
  const g2=grownGame('wx-c',24,{industry:'cars'},(s,p)=>true), s2=g2.s; s2.modifiers=[];
  BE.wxStrike(s2,{headlines:[]},{id:1, k:'flood', cityId:'hou', sev:2, t:s2.t});
  ok(s2.modifiers.some(m=>m.kind==='demand' && m.cityId==='hou' && m.mult>1), 'car dealers sell replacements after a flood');
}

// 7zb. R&D part two: every industry has a deep tree, a new product behind research, and the new research programs work
for (const ind of BE.INDUSTRY_IDS){ const I=BE.INDUSTRIES[ind], ids=new Set(I.rnd.map(x=>x.id));
  ok(I.rnd.length>=40 && ids.size===I.rnd.length, ind+': at least 40 unique R&D projects ('+I.rnd.length+')');
  ok(I.rnd.every(x=>(x.req||[]).every(r=>ids.has(r))), ind+': every prerequisite exists');
  ok([0,1,2,3,4].every(l=>I.rnd.some(x=>(x.lvl||0)===l && !x.prog)), ind+': projects at every company stage');
  const np=I.products.find(p=>p.req && I.rnd.find(x=>x.id===p.req && /Unlocks/.test(x.desc)) && ['plant','plantfwd','physio','slides','aiplus','sparkling','tires','mealkits','cowork','swim','laminated','browbar','interior','cocktail','prekr','remaster','cabana','jets','vacation','hazmat','gamespass'].includes(p.id));
  ok(np, ind+': a new product unlocked by new research');
  if (!np) continue;
  const g=grownGame('rnd2-'+ind,18,{industry:ind},(s,p)=>true), s=g.s, p=BE.player(s); if (s.gameOver) continue; s.pendingDecisions=[];
  p.cash+=1e6; p.books.cashStart+=1e6; p.paidIn+=1e6;
  ok(!BE.launchProduct(s,np.id).ok, ind+': '+np.name+' needs its research first');
  p.tech[np.req]=true; const r=BE.launchProduct(s,np.id); ok(r.ok && p.products[np.id], ind+': launch '+np.name+' '+(r.why||''));
  for (let m=0;m<3;m++){ while (s.pendingDecisions.length) BE.resolveDecision(s,0,0); BE.endMonth(s); }
  ok(s.debugLog.length===0, ind+': books reconcile with '+np.name);
}
{ const g=grownGame('rnd2x',12,{},(s,p)=>true), s=g.s, p=BE.player(s), I=BE.INDUSTRIES[s.industry];
  const bt=I.rnd.find(x=>x.lvl===4 && !x.prog), fd=I.rnd.find(x=>!x.lvl && !x.prog);
  const slots=BE.rndSlots(p), c4=BE.rndCost(s,p,bt), ch4=BE.rndChance(p,bt), c0=BE.rndCost(s,p,fd), ch0=BE.rndChance(p,fd);
  p.tech.x_univ=true; p.tech.x_open=true; p.tech.x_lab2=true; p.tech.x_moon=true;
  ok(BE.rndSlots(p)===slots+1, 'second research campus adds a team');
  ok(Math.abs(BE.rndCost(s,p,fd)/c0-0.9)<0.01 && Math.abs(BE.rndCost(s,p,bt)/c4-0.63)<0.01, 'open innovation and the moonshot fund cut costs');
  ok(BE.rndChance(p,fd)>=Math.min(0.98,ch0+0.039) && BE.rndChance(p,bt)>=Math.min(0.98,ch4+0.119), 'university and moonshot raise the odds');
}
// 7zz. v1.20: inspections, delivery apps, sponsorships, training academy
{ const g=BE.runBotGame('balanced','v120test',24,{industry:'food'}), s=g.s, p=BE.player(s); s.sizeMax=4; p.cash+=5e6; p.books.cashStart+=5e6; s.pendingDecisions=[];
  ok(!BE.inspFit({industry:'apps'}) && !!BE.inspFit(s) && BE.setSafety(s,3).ok, 'inspections only where they fit; safety program sets');
  const L=BE.openLocs(p)[0], base=BE.inspScore(s,p,L); ok(base>0 && BE.gradeMult({grade:'A'})>1 && BE.gradeMult({grade:'F'})<1, 'grades move customers');
  ok(BE.setDelivery(s,2).ok, 'delivery tier sets');
  ok(BE.delivWhy({industry:'gym',sizeMax:4},1)!=null, 'no delivery for gyms');
  ok(BE.signSponsor(s,'team',p.home).ok && BE.signSponsor(s,'pro',p.home).ok && !BE.signSponsor(s,'pro',p.home).ok, 'sponsorships sign once per city and kind');
  ok(BE.setAcademy(s,2).ok && BE.acadFx(p).train>1.5, 'academy opens and speeds training');
  const aw0=p.brand[p.home].aw, c0=p.cash; for (let i=0;i<6;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); }
  const k=p.lastDelivery; ok(k && k.orders>0 && k.comm>0 && k.comm<k.orders, 'delivery orders booked with commission');
  ok(p.brand[p.home].aw>=aw0, 'sponsorship keeps awareness up');
  ok(p.acad.grads>0, 'academy graduates people');
  const d=p.spons.deals.find(x=>x.kind==='pro'), fee=BE.sponsExitFee(s,d); ok(fee>0 && BE.dropSponsor(s,d.id).ok && !p.spons.deals.includes(d), 'ending a sponsorship early costs an exit fee');
  const json=JSON.parse(JSON.stringify(s)); ok(json.companies.find(c=>c.isPlayer).insp.prog===3, 'new state survives save/load');
}
// 7zz2. v1.21: game launches, rides, waitlists, catering
{ const g=BE.runBotGame('balanced','v121g',24,{industry:'gamedev'}), s=g.s, p=BE.player(s); s.sizeMax=4; p.cash+=2e7; p.books.cashStart+=2e7; s.pendingDecisions=[];
  ok(BE.startGame(s,'expansion').ok && !BE.startGame(s,'update').ok, 'one game in development at a time');
  const u0=BE.totalUsers(p); let launched=false; for (let i=0;i<12 && !launched;i++){ BE.releaseTrailer(s); BE.autoDecide(s,'first'); BE.endMonth(s); launched=p.gl.released.length>0; }
  ok(launched && p.gl.released[0].score>=25 && p.gl.released[0].score<=98, 'the game launches with a review score'); ok(!p.gl.dev, 'the team is free again'); }
{ const g=BE.runBotGame('balanced','v121t',18,{industry:'themepark'}), s=g.s, p=BE.player(s); p.cash+=5e7; p.books.cashStart+=5e7; s.pendingDecisions=[]; const l=BE.openLocs(p)[0], eq=l.equipCost;
  ok(BE.buildRide(s,l.id,'show').ok && l.equipCost>eq && !BE.buildRide(s,l.id,'coaster').ok, 'a ride is an asset, one build per park at a time');
  for (let i=0;i<4;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); } ok((l.rides||[]).length===1 && BE.rideMult(s,l)>1, 'the ride opens and draws guests'); }
{ const g=BE.runBotGame('balanced','v121d',12,{industry:'daycare'}), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  ok(BE.setDC(s,'tours',2).ok && BE.setDC(s,'sibling',true).ok && BE.dcFx(p).conv>1 && BE.dcFx(p).churn<1, 'tours and sibling discounts');
  ok(!BE.setDC({industry:'gym'},'tours',1).ok, 'waitlists only for child care');
  for (let i=0;i<3;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); } ok(BE.openLocs(p).every(l=>l.wl!=null), 'centers track a waitlist'); }
{ const g=BE.runBotGame('balanced','v121f',30,{industry:'food'}), s=g.s, p=BE.player(s); s.pendingDecisions=[];
  if (BE.openLocs(p).length>=2){ ok(BE.setCatering(s,1).ok, 'catering starts'); for (let i=0;i<4;i++){ BE.autoDecide(s,'first'); BE.endMonth(s); }
    ok(p.lastCatering && p.lastCatering.small>0 && p.cat.contracts.every(x=>Number.isFinite(x.until)), 'catering orders booked'); }
  ok(!BE.catWhy({industry:'gym'},1)===false, 'no catering for gyms'); }
// 7ze. Customer reviews: ratings build from satisfaction, move customers, programs cost money, fakes get caught
{ const g=BE.runBotGame('balanced','rvtest',24,{industry:'coffee'}), s=g.s, p=BE.player(s), L=BE.openLocs(p);
  ok(L.length && L.filter(l=>l.openedT<s.t).every(l=>l.rv && l.rv.n>0 && l.rv.s>=1 && l.rv.s<=5), 'every open location has a rating');
  ok(s.companies.filter(c=>!c.isPlayer&&c.alive).every(c=>!BE.openLocs(c).length || BE.rvAvg(s,c)), 'rivals get rated too');
  ok(BE.rvAttract({rv:{s:5,n:500}})>1.05 && BE.rvAttract({rv:{s:1,n:500}})<0.9 && BE.rvAttract({rv:{s:1,n:2}})===1, 'stars move customers once there are enough reviews');
  const hi={rv:{s:4.0,n:0,recent:[]}}, lo={rv:{s:4.0,n:0,recent:[]}};
  const l0=L[0], sat0=l0.sat; l0.rv={s:4,n:100,recent:[]}; l0.sat=95; BE.reviewsMonth(s,{headlines:[]}); const up=l0.rv.s;
  l0.rv={s:4,n:100,recent:[]}; l0.sat=20; BE.reviewsMonth(s,{headlines:[]}); const dn=l0.rv.s; l0.sat=sat0;
  ok(up>4 && dn<4, 'happy customers raise the stars, unhappy ones drag them down ('+up.toFixed(2)+' / '+dn.toFixed(2)+')');
  ok(BE.setRvProg(s,2).ok && BE.rvProgCost(s,p)>0 && !BE.setRvProg(s,9).ok, 'review programs cost money');
  BE.autoDecide(s,'balanced'); BE.endMonth(s); ok(s.debugLog.length===0, 'books reconcile with a review program');
  const b=BE.runBotGame('balanced','rvbrand',24,{industry:'sneakers'}).s, hq=BE.hqOf(BE.player(b)); ok(hq && hq.rv && hq.rv.n>0, 'brands get one product rating');
  const s2=BE.deserialize(BE.serialize(s)); ok(BE.openLocs(BE.player(s2))[0].rv.n===L[0].rv.n && BE.player(s2).rvProg===2, 'reviews survive save and load');
}
// 7zf. Celebrity endorsements: roster, signing, fees in the books, pull with fatigue, scandals, morals clause, renewals
{ const g=BE.runBotGame('balanced','celtest',30,{industry:'sneakers'}), s=g.s, p=BE.player(s); s.pendingDecisions=[]; p.cash+=2e6; p.books.cashStart+=2e6; p.paidIn+=2e6;
  const C=BE.celebState(s); ok(C.market.length>=4, 'a roster of celebrities to sign');
  const ath=C.market.slice().sort((a,b)=>BE.celebFit(s,b)-BE.celebFit(s,a))[0]; ok(BE.celebFit(s,{kind:'athlete'})>BE.celebFit(s,{kind:'chef'}), 'athletes suit sneakers better than chefs');
  const cash0=p.cash, r=BE.signCeleb(s,ath.id,12,true); ok(r.ok && p.cash<cash0 && BE.celebOf(p).cur && !C.market.includes(ath), 'sign a celebrity: '+(r.msg||r.why));
  ok(!BE.signCeleb(s,C.market[0].id,12,false).ok, 'one face at a time');
  ok(BE.celebMult(s,p)>1.02, 'they pull customers');
  const l0=BE.celebLift(s,p); const cur=BE.celebOf(p).cur; cur.start-=14; ok(BE.celebLift(s,p)<l0, 'audiences tire of the same face'); cur.start+=14;
  ok(BE.celebCollab(s).ok && !BE.celebCollab(s).ok, 'a collab, once per six months');
  BE.autoDecide(s,'balanced'); BE.endMonth(s); ok(s.debugLog.length===0, 'books reconcile with an endorsement');
  ok(s.history.months.slice(-1)[0].marketing>=cur.fee, 'the monthly fee is booked as marketing');
  ok(BE.celebBuyout(s,'scandal')===0 && BE.celebBuyout(s,'ended')>0, 'the morals clause makes a scandal exit free');
  s.pendingDecisions=[]; cur.x.risk=1; BE.endMonth(s); const sc=s.pendingDecisions.find(d=>d.id==='celeb_scandal2'); ok(!!sc, 'a scandal breaks'); cur.x.risk=0.001;
  if (sc){ s.pendingDecisions=[sc]; BE.resolveDecision(s,0,0); ok(!BE.celebOf(p).cur && BE.celebOf(p).past[0].why==='scandal', 'drop them after a scandal'); }
  s.pendingDecisions=[]; const x2=BE.celebState(s).market[0]; ok(BE.signCeleb(s,x2.id,12,false).ok, 'sign someone new');
  const c2=BE.celebOf(p).cur; c2.end=s.t+2; BE.endMonth(s); ok(s.pendingDecisions.some(d=>d.id==='celeb_renew') || c2.renewAsked, 'renewal talks two months out');
  const s2=BE.deserialize(BE.serialize(s)); ok(BE.celebOf(BE.player(s2)).cur && BE.celebOf(BE.player(s2)).cur.x.name===c2.x.name, 'endorsements survive save and load');
  s.pendingDecisions=[]; for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); } ok(s.debugLog.length===0, 'books reconcile through renewal or expiry');
}
// 8. Balance report
const months = +(process.argv[2]||60), games = +(process.argv[3]||30);
const rep = BE.balanceReport(games, months, Object.keys(BE.BOTS));
console.log(`Balance after ${months} months, ${games} games per bot (Normal):`);
console.table(Object.fromEntries(Object.entries(rep).map(([k,v])=>[k,{bankrupt:(v.bankrupt*100).toFixed(0)+'%', medianVal:BE.fmtMoney(v.medianVal),
  firstProfit:v.medianFirstProfit, lastMonthRev:BE.fmtMoney(v.medianRev), ttmProfit:BE.fmtMoney(v.medianTTMNI), checkFails:v.checkFails}])));
console.log(fails? fails+' FAILURES' : 'ALL CHECKS PASSED');
process.exit(fails?1:0);
