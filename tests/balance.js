// Long-run balance: node tests/balance.js [months=180] [games=20]
// Reports bankruptcies, median valuation at 5 years and at the end, size, and how often each bot is the best of the field on the same seed.
const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const BE=new Function(html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]+'\nreturn BE;')();
const months=+(process.argv[2]||180), games=+(process.argv[3]||20), bots=Object.keys(BE.BOTS);
const res={}; for (const b of bots) res[b]=[];
const t0=Date.now();
for (let g=0; g<games; g++){
  const city = BE.CITIES[(g*7)%BE.CITIES.length].id;
  const row = bots.map(b=>({b, r:BE.runBotGame(b,'long-'+g,months,{city})}));
  const best = row.slice().sort((x,y)=>y.r.valuation-x.r.valuation)[0].b;
  for (const {b,r} of row){ r.win = b===best; delete r.s; res[b].push(r); }
}
const med=a=>{ const x=a.slice().sort((p,q)=>p-q); return x[Math.floor(x.length/2)]; };
console.log(`${games} games × ${months} months per bot, same seeds and hometowns (${((Date.now()-t0)/1000).toFixed(0)}s)`);
console.table(Object.fromEntries(bots.map(b=>{ const rs=res[b]; return [b,{
  bankrupt: Math.round(rs.filter(r=>r.bankrupt).length/games*100)+'%',
  'best of field': Math.round(rs.filter(r=>r.win).length/games*100)+'%',
  'val @5y': BE.fmtMoney(med(rs.map(r=>r.val60))), ['val @'+(months/12)+'y']: BE.fmtMoney(med(rs.map(r=>r.valuation))),
  locs: med(rs.map(r=>r.locs)), franchises: med(rs.map(r=>r.frLocs)), cities: med(rs.map(r=>r.cities)), checks: rs.reduce((a,r)=>a+r.checks,0)}]; })));
// Guards: the balanced strategy should survive most careers and usually beat the other bots; the books must reconcile.
let fails=0; const ok=(c,m)=>{ if(!c){ fails++; console.log('FAIL '+m); } };
{ const rs=res.balanced, ended=rs.filter(r=>r.bankrupt).length/games, win=rs.filter(r=>r.win).length/games;
  ok(ended<=0.35, `balanced bot goes bankrupt in ${Math.round(ended*100)}% of games (want <= 35%)`);
  ok(win>=0.5, `balanced bot is best of the field in ${Math.round(win*100)}% of games (want >= 50%)`);
  ok(med(rs.map(r=>r.valuation))>med(rs.map(r=>r.val60)), 'a balanced coffee chain is worth more at the end than at five years'); }
ok(bots.every(b=>res[b].every(r=>r.checks===0)), 'every game keeps balanced books');
console.log(fails? fails+' FAILURES' : 'ALL BALANCE CHECKS PASSED'); process.exit(fails?1:0);
