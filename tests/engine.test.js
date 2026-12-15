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

// 5. Balance report
const months = +(process.argv[2]||60), games = +(process.argv[3]||30);
const rep = BE.balanceReport(games, months, Object.keys(BE.BOTS));
console.log(`Balance after ${months} months, ${games} games per bot (Normal):`);
console.table(Object.fromEntries(Object.entries(rep).map(([k,v])=>[k,{bankrupt:(v.bankrupt*100).toFixed(0)+'%', medianVal:BE.fmtMoney(v.medianVal),
  firstProfit:v.medianFirstProfit, lastMonthRev:BE.fmtMoney(v.medianRev), ttmProfit:BE.fmtMoney(v.medianTTMNI), checkFails:v.checkFails}])));
console.log(fails? fails+' FAILURES' : 'ALL CHECKS PASSED');
process.exit(fails?1:0);
