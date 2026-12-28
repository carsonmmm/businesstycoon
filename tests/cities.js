// Sweep all 25 hometowns: player (balanced bot) and rival economics after 24 months. node tests/cities.js
const fs=require('fs'),path=require('path');
const code=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const BE=new Function(code+'\nreturn BE;')();
const rows=[], cityStats=[];
for (const c of BE.CITIES){
  let pr=[],pn=[],rn=[],bk=0, fp=[];
  for (let g=0;g<6;g++){
    const r=BE.runBotGame('balanced','city-'+c.id+g,24,{city:c.id}); const s=r.s, h=s.history.months;
    pr.push(BE.sum(h.slice(-12).map(x=>x.rev))/12); pn.push(BE.sum(h.slice(-12).map(x=>x.ni))/12); if(r.bankrupt)bk++; if(r.firstProfit)fp.push(r.firstProfit);
    for (const rv of s.companies.slice(1)) rn.push(BE.sum(rv.hist.slice(-12).map(x=>x.ni))/12/Math.max(1,rv.locations.length));
  }
  const med=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
  cityStats.push({id:c.id, bk, ni:med(pn.slice()), rivalLoss:rn.filter(x=>x<0).length/rn.length});
  rows.push({city:c.name, playerRev:BE.fmtMoney(med(pr)), playerNI:BE.fmtMoney(med(pn)), firstProfit:med(fp), bankrupt:bk, rivalNIperLoc:BE.fmtMoney(med(rn)), rivalLossShare:(rn.filter(x=>x<0).length/rn.length*100).toFixed(0)+'%'});
}
console.table(rows);
// Guards: no hometown should be a trap, and rivals should not be losing money everywhere.
let fails=0; const ok=(c,m)=>{ if(!c){ fails++; console.log('FAIL '+m); } };
for (const c of cityStats){ ok(c.bk<=2, `${c.id}: ${c.bk} of 6 balanced games bankrupt within two years`); ok(c.rivalLoss<0.6, `${c.id}: ${Math.round(c.rivalLoss*100)}% of rival locations lose money`); }
const totBk=cityStats.reduce((a,c)=>a+c.bk,0); ok(totBk<=cityStats.length, `${totBk} bankruptcies across ${cityStats.length*6} games`);
console.log(fails? fails+' FAILURES' : 'ALL CITY CHECKS PASSED'); process.exit(fails?1:0);
