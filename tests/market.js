// Stock market, IPO and public-company tools: prices stay sane, the IPO flow works, the books still balance.
const fs=require('fs'), path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const code=h.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]; const BE=new Function(code+'\nreturn BE;')();
let fails=0; const ok=(c,m)=>{ if(!c){ fails++; console.log('FAIL',m); } };
const month=(s,bot='balanced')=>{ BE.BOTS[bot](s); BE.autoDecide(s); BE.endMonth(s); };
{ // the index has a life of its own over 15 years
  const s=BE.newGame({seed:'mkt1', industry:'coffee', city:'aus'});
  ok(s.market.cos.length>=15 && s.market.cos.length<=20, 'between 15 and 20 listed background companies');
  for (let i=0;i<180 && !s.gameOver;i++) month(s);
  const ih=s.market.idxHist, mn=Math.min(...ih), mx=Math.max(...ih);
  ok(mn>250 && mx<8000, `index stays in a sane range (${mn.toFixed(0)}..${mx.toFixed(0)})`);
  ok(new Set(ih.map(x=>Math.round(x))).size>100, 'index moves month to month');
  ok(s.market.cos.every(c=>c.price>0 && isFinite(c.price)), 'every stock has a positive price');
  ok(s.industryCos.length>=20, 'the rest of the industry exists for the rankings');
}
{ // IPO flow and public company life
  const s=BE.newGame({seed:'mkt2', industry:'coffee', city:'chi'}), p=BE.player(s);
  for (let i=0;i<24;i++) month(s);
  ok(BE.ipoState(s)==='locked', 'a small company cannot list');
  // fake a big profitable history and hire a CFO
  for (const x of s.history.months.slice(-12)){ x.rev=6e6; x.ni=4e5; }
  BE.recruitSearch(s,'cfo'); const cand=s.pool.find(x=>x.kind==='exec'&&x.role==='cfo'); BE.hireExec(s,cand.id);
  const inj=5e6; p.cash+=inj; p.retained+=inj; p.books.cashStart+=inj;
  ok(BE.ipoState(s)==='ready', 'requirements met: ready to list ('+JSON.stringify(BE.ipoChecks(s).map(x=>x.ok))+')');
  let r=BE.startIPO(s,'mid'); ok(r.ok, 'hire a bank: '+(r.why||''));
  ok(!BE.ipoRoadshow(s,'steady').ok, 'roadshow waits a month');
  month(s); r=BE.ipoRoadshow(s,'steady'); ok(r.ok, 'roadshow: '+(r.why||''));
  month(s); const f0=p.cap.founder, c0=p.cash; r=BE.ipoPrice(s,'mid',0.2,0.05); ok(r.ok && p.pub, 'IPO prices: '+(r.why||r.msg));
  ok(p.cash>c0 && p.cap.founder<f0 && s.founder.cash>0, 'IPO raises cash, dilutes the founder, pays the founder for sold shares');
  const capSum=()=>p.cap.founder+p.cap.options+p.cap.investors.reduce((a,x)=>a+x.pct,0);
  ok(Math.abs(capSum()-1)<0.01, 'cap table sums to 100% after IPO ('+capSum().toFixed(4)+')');
  for (let i=0;i<7;i++) month(s);
  ok(p.pub.qlog.length>=2, 'quarterly earnings reported ('+p.pub.qlog.length+')');
  ok(BE.buyback(s,Math.round(p.cash*0.1)).ok, 'buyback'); ok(Math.abs(capSum()-1)<0.01, 'cap table sums to 100% after buyback');
  ok(BE.issueShares(s,0.05).ok || p.pub.sat<40, 'issue shares'); ok(Math.abs(capSum()-1)<0.01, 'cap table sums to 100% after issuing');
  ok(BE.grantOptions(s).ok, 'stock options'); ok(Math.abs(capSum()-1)<0.01, 'cap table sums to 100% after options');
  ok(BE.sellFounderShares(s,0.05).ok, 'founder sale'); ok(Math.abs(capSum()-1)<0.01, 'cap table sums to 100% after founder sale');
  BE.setDividend(s,0.05);
  p.pub.price=Math.max(p.pub.price,90); ok(BE.splitStock(s).ok, 'stock split');
  const q=BE.allQuotes(s).find(x=>x.kind==='market');
  ok(BE.trade(s,q.tk,100,'company').ok && BE.trade(s,q.tk,-100,'company').ok, 'company account buys and sells stock');
  ok(BE.trade(s,q.tk,50,'personal').ok || s.founder.cash<q.price*50, 'personal account buys stock');
  for (let i=0;i<6;i++) month(s);
  ok(s.debugLog.length===0, 'books balance through the IPO and public-company actions: '+JSON.stringify(s.debugLog[0]||''));
  ok(BE.netWorth(s)>0 && isFinite(BE.netWorth(s)), 'founder net worth is tracked');
  const hb=s.pendingDecisions; // a hostile bid can be answered
  s.pendingDecisions.push({id:'hostile_bid', t:s.t, data:{rid:s.companies[1].id, per:p.pub.price*1.3, total:p.pub.price*1.3*p.pub.shares}});
  const v=BE.decisionView(s,s.pendingDecisions[s.pendingDecisions.length-1]); ok(/hostile/i.test(v.title) && v.options.length===4, 'hostile bid offers four responses');
  BE.resolveDecision(s,s.pendingDecisions.length-1,0); ok(p.pub.poison, 'poison pill blocks bids');
}
console.log(fails? fails+' FAILURES' : 'ALL MARKET TESTS PASSED'); process.exit(fails?1:0);
