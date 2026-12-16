// Stage 8: challenge scenarios, daily challenge, scoring, achievements, retire.
const fs=require('fs'), path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const code=h.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const BE=new Function(code+'\nreturn BE;')();
let fails=0; const ok=(c,m)=>{ if(!c){fails++; console.log('FAIL',m);} else console.log('ok  ',m); };

// Daily challenge is deterministic per date.
const d1=BE.dailySetup('2026-12-16'), d2=BE.dailySetup('2026-12-16'), d3=BE.dailySetup('2026-12-17');
ok(JSON.stringify(d1)===JSON.stringify(d2), 'daily setup is the same for the same date');
ok(JSON.stringify(d1)!==JSON.stringify(d3), 'daily setup changes with the date');

for (const sc of BE.SCENARIOS){
  const o = sc.id==='daily' ? Object.assign(BE.dailySetup('2026-12-16'),{mode:'challenge',scenario:'daily'})
    : {seed:'t-'+sc.id, mode:'challenge', scenario:sc.id, industry:sc.kinds?'coffee':'coffee', city:BE.CITIES[3].id};
  const s=BE.newGame(o);
  let n=0; while(!s.gameOver && n<80){ BE.BOTS.balanced(s); BE.autoDecide(s); BE.endMonth(s); n++; }
  ok(!!s.gameOver, `${sc.id}: run ends (${s.gameOver&&s.gameOver.reason} @${s.t})`);
  ok(s.score && s.score.total>=0 && s.score.total<=1000 && /^[SABCDF]$/.test(s.score.grade), `${sc.id}: score ${s.score&&s.score.total} ${s.score&&s.score.grade}`);
  ok(s.debugLog.length===0, `${sc.id}: no engine warnings`);
  ok(Object.keys(s.achieved).every(id=>BE.ACHIEVEMENTS.some(a=>a.id===id)), `${sc.id}: achievements valid`);
  ok(s.pendingDecisions.length===0, `${sc.id}: no decisions left after game over`);
}

ok(BE.ACHIEVEMENTS.length>=40, 'at least 40 achievements ('+BE.ACHIEVEMENTS.length+')');

// Retire from a career game.
const c=BE.newGame({seed:'retire', industry:'gym', city:BE.CITIES[0].id});
for (let i=0;i<24;i++){ BE.BOTS.balanced(c); BE.autoDecide(c); BE.endMonth(c); }
BE.retire(c);
ok(c.gameOver && c.gameOver.reason==='retired', 'retire ends the career');
const cs=BE.careerSummary(c);
ok(cs && cs.legacy.stars>=1 && cs.legacy.stars<=5 && typeof cs.legacy.title==='string', 'career summary: '+cs.legacy.title+' '+cs.legacy.stars+'★');
const re=BE.deserialize(BE.serialize(c));
ok(re.gameOver && re.gameOver.reason==='retired', 'retired game survives save/load');

console.log(fails ? fails+' FAILURES' : 'ALL CHALLENGE TESTS PASSED');
process.exit(fails?1:0);
