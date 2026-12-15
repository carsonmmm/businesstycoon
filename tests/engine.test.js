// Headless engine tests: node tests/engine.test.js
// Extracts the <script id="engine"> block from index.html and runs it without a browser.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const code = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const BE = new Function(code + '\nreturn BE;')();
let fails = 0;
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

// 5. Version-1 saves migrate and keep running cleanly
{ const s = BE.newGame({seed:'v1'}); for(let i=0;i<10;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  const v1 = JSON.parse(BE.serialize(s)); v1.version=1; delete v1.pool; delete v1.nextPid;
  for (const c of v1.companies){ for (const k of ['inventory','payables','loans','credit','missed','rating','execs','people','cap','founderLoc']) delete c[k];
    for (const k of ['benefits','loanDraws','loanRepay','paidNow','autoDraw']) delete c.books[k];
    // a v1 balance sheet had no working capital: fold it into retained earnings
    for (const l of c.locations) for (const k of ['skill','manager','union','lowMorale','fteStart']) delete l[k]; }
  const pc=s.companies[0]; v1.companies[0].retained += -pc.inventory + pc.payables + pc.loans.reduce((a,l)=>a+l.balance,0) + pc.credit.drawn;
  for (let i=1;i<v1.companies.length;i++){ const c=s.companies[i]; v1.companies[i].retained += -c.inventory + c.payables; }
  const m = BE.deserialize(JSON.stringify(v1));
  ok(m.version===2 && Array.isArray(m.pool) && m.companies[0].cap.founder===1, 'v1 save migrates to v2');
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
  BE.recruitSearch(s,'cfo'); chk('search'); const x=s.pool.find(y=>y.kind==='exec'&&y.role==='cfo'); ok(x && BE.hireExec(s,x.id),'hire CFO'); chk('hireexec');
  ok(p.cap.founder<1 && Math.abs(p.cap.founder+p.cap.options-1)<1e-9, 'exec options come out of the founder stake');
  BE.giveRaise(s,p.execs.cfo.id,0.05); BE.autoDecide(s,'balanced'); BE.endMonth(s); chk('close'); BE.fireExec(s,p,'cfo'); chk('fire'); ok(Math.abs(p.cap.founder-1)<1e-9,'unvested options return');
  if (p.locations[0].manager){ BE.fireManager(s,p,p.locations[0].id); chk('firemgr'); }
  for (let i=0;i<6;i++){ BE.autoDecide(s,'balanced'); BE.endMonth(s); }
  // force a crisis, then rescue
  BE.autoDecide(s,'balanced'); const x2=p.cash+80000; p.cash-=x2; p.retained-=x2; p.books.cashStart-=x2; p.credit.auto=false; BE.endMonth(s);
  ok(!!s.crisis, 'negative cash at close starts a crisis');
  const em=BE.emergencyOffer(s,p); ok(em && BE.takeEmergency(s,p), 'emergency loan available in crisis'); chk('emergency');
  const ro=BE.rescueOffer(s,p); ok(ro && BE.takeRescue(s,p) && p.cap.investors.length===1, 'rescue investor dilutes'); chk('rescue');
  ok(Math.abs(p.cap.founder+p.cap.options+p.cap.investors.reduce((a,v)=>a+v.pct,0)-1)<1e-9, 'cap table sums to 100%');
  BE.autoDecide(s,'balanced'); BE.endMonth(s); chk('close2'); ok(!s.crisis, 'rescue ends the crisis at close');
  ok(gaps===0 && s.debugLog.length===0, 'balance sheet balances after every action'); }

// 7. Balance report
const months = +(process.argv[2]||60), games = +(process.argv[3]||30);
const rep = BE.balanceReport(games, months, Object.keys(BE.BOTS));
console.log(`Balance after ${months} months, ${games} games per bot (Normal):`);
console.table(Object.fromEntries(Object.entries(rep).map(([k,v])=>[k,{bankrupt:(v.bankrupt*100).toFixed(0)+'%', medianVal:BE.fmtMoney(v.medianVal),
  firstProfit:v.medianFirstProfit, lastMonthRev:BE.fmtMoney(v.medianRev), ttmProfit:BE.fmtMoney(v.medianTTMNI), checkFails:v.checkFails}])));
console.log(fails? fails+' FAILURES' : 'ALL CHECKS PASSED');
process.exit(fails?1:0);
