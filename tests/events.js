// Every event in every industry: weight evaluates, text renders, every option resolves without errors or bad numbers.
const fs=require('fs'), path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const code=h.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]; const BE=new Function(code+'\nreturn BE;')();
let fails=0; const ok=(c,m)=>{ if(!c){ fails++; console.log('FAIL',m); } };
ok(BE.EVENTS.length>=120, 'at least 120 events ('+BE.EVENTS.length+')');
for (const ind of BE.INDUSTRY_IDS){
  ok(BE.EVENTS.filter(e=>e.inds&&e.inds.includes(ind)).length>=3, ind+' has its own events');
  // a mid-game company with managers and an exec, so most events can fire
  const base=BE.newGame({seed:'ev-'+ind, industry:ind, city:'chi'});
  for (let i=0;i<20;i++){ BE.BOTS.balanced(base); BE.autoDecide(base); BE.endMonth(base); }
  const snap=BE.serialize(base);
  for (const e of BE.EVENTS){
    if (!BE.eventFits(base,e) || e.id==='hostile_bid') continue;   // hostile bids need a public company: tests/market.js
    const nOpt = e.choice ? e.options.length : 1;
    for (let o=0;o<nOpt;o++){
      const s=BE.deserialize(snap);
      try {
        const w=e.weight(s); ok(isFinite(w)&&w>=0, e.id+' weight '+w);
        if (e.choice){
          if (!e.followUp && !(w>0)) continue;   // data() may assume the weight's conditions
          s.pendingDecisions.push({id:e.id, t:s.t, data:Object.assign(e.data?e.data(s):{}, e.id==='shark_offer'?{rid:s.companies[1].id, price:1e6}:{})});
          const v=BE.decisionView(s,s.pendingDecisions[s.pendingDecisions.length-1]);
          ok(typeof v.text==='string' && !/undefined|NaN/.test(v.text+v.title), e.id+' text: '+v.text);
          const r=BE.resolveDecision(s,s.pendingDecisions.length-1,o);
          ok(typeof r==='string' && !/undefined|NaN/.test(r), e.id+' option '+o+' result: '+r);
        } else {
          if (!(w>0) && !e.followUp) continue;
          const ctx={headlines:[]}; const t=e.apply(s,ctx,{});
          ok(t==null || t==='' || (typeof t==='string' && !/undefined|NaN/.test(t)), e.id+' apply: '+t);
        }
        while (s.pendingDecisions.length) BE.autoDecide(s);
        if (!s.gameOver){ BE.endMonth(s); }
        const p=BE.player(s); ok(isFinite(p.cash)&&isFinite(p.rep)&&isFinite(p.valuation), e.id+' numbers stay finite');
        ok(!s.debugLog.length, e.id+' books balance '+JSON.stringify(s.debugLog[0]||''));
      } catch(err){ ok(false, ind+' '+e.id+' opt '+o+' threw '+err.message+' '+(err.stack||'').split('\n')[1]); }
    }
  }
}
// cadence: 2 to 4 events a month with at least one decision
{ const s=BE.newGame({seed:'cad', industry:'coffee', city:'aus'}); let dec=0, months=0;
  for (let i=0;i<36;i++){ BE.BOTS.balanced(s); if (s.pendingDecisions.length) dec++; BE.autoDecide(s); BE.endMonth(s); months++; }
  ok(dec>=months-2, 'a decision nearly every month ('+dec+'/'+months+')'); }
console.log(fails? fails+' FAILURES' : 'ALL EVENT TESTS PASSED'); process.exit(fails?1:0);
