// Every screen must open. Builds companies in several industries and shapes (a new one, a five-year one, one where every
// store has a manager and a seasonal pop-up is running), clicks each item in the side menu like a player would, and checks
// that the screen changed, nothing threw, and the "This screen hit a problem" fallback never showed. (1.29.1: with every
// store managed and a pop-up open, People failed to draw, so the menu click seemed to do nothing.)
// Needs Playwright with Chromium. node tests/screens.js
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.log('SKIPPED: Playwright is not installed, so the screen checks cannot run.'); process.exit(0); }
const FILE = 'file://' + (process.env.GAME_FILE || path.join(__dirname, '..', 'index.html'));   // GAME_FILE: check another copy

const CASES = [
  ['coffee', 1, 'new'], ['coffee', 60, 'played'], ['coffee', 60, 'managed+popup'], ['salon', 48, 'managed+popup'],
  ['hotels', 72, 'managed+popup'], ['gym', 48, 'played'], ['apps', 60, 'played'], ['clothing', 60, 'played'],
  ['cars', 72, 'played'], ['airline', 48, 'played'], ['streaming', 48, 'played'], ['trucking', 48, 'played'], ['brokerage', 48, 'played'],
];

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(FILE); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
  let fails = 0, opened = 0;
  for (const [ind, months, shape] of CASES) {
    const made = await pg.evaluate(([ind, months, shape]) => {
      const r = BE.runBotGame('balanced', 'screens-' + ind, months, { industry: ind }); const s = r.s, p = s.companies.find(c => c.isPlayer);
      s.gameOver = null; BE.autoDecide(s, 'balanced'); s.pendingDecisions = [];
      if (shape === 'managed+popup') {
        p.cash += 2e6;
        if (p.founderLoc) { const fl = p.locations.find(l => l.id === p.founderLoc); if (fl && !fl.manager) p.founderLoc = null; }
        for (const l of p.locations.filter(l => !l.manager && !l.popup)) { let c = s.pool.find(x => x.kind === 'manager');
          if (!c) { const any = p.locations.find(x => x.manager); if (any) l.manager = JSON.parse(JSON.stringify(any.manager)); continue; }
          if (!BE.hireManager(s, c.id, l.id)) { const any = p.locations.find(x => x.manager); if (any) l.manager = JSON.parse(JSON.stringify(any.manager)); } }
        const spots = BE.popupSpots(s); if (!spots) return 'this industry has no pop-ups';
        const kind = spots[0][0], res = BE.openPopup(s, p.locations[0].cityId, kind, BE.popupSpot(s, kind).months[0], 1);
        if (!res.ok) return 'pop-up refused: ' + res.why;
        if (p.locations.some(l => !l.manager && !l.popup)) return 'could not staff every store';
      }
      BE_UI.useState(s); return '';
    }, [ind, months, shape]);
    if (made) { console.log(`FAIL ${ind} ${shape}: could not set up the company (${made})`); fails++; continue; }
    for (let k = 0; k < 6 && await pg.$('#modal.on'); k++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(60); }
    const screens = await pg.$$eval('#nav [data-screen]', x => x.map(y => y.dataset.screen));
    for (const sc of screens) {
      if (await pg.$('#modal.on')) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(60); }
      const n0 = errs.length;
      const clicked = await pg.click(`#nav [data-screen="${sc}"]`, { timeout: 3000 }).then(() => '').catch(e => (e.message.match(/<[^>]+> intercepts pointer events/) || ['the click timed out'])[0]);
      await pg.waitForTimeout(40);
      const st = await pg.evaluate(sc => ({ on: (document.querySelector('#nav .on') || {}).dataset?.screen, broke: /This screen hit a problem/.test(document.querySelector('#main').innerText),
        heads: document.querySelectorAll('#main .pagehead h2').length }), sc);
      const why = clicked || (errs.length > n0 ? 'error: ' + errs.slice(n0).join(' | ') : st.broke ? 'the screen failed to draw' : st.on !== sc ? 'the menu did not switch' : !st.heads ? 'no page heading' : '');
      if (why) { fails++; console.log(`FAIL ${ind} ${months}mo ${shape}: ${sc}: ${why.slice(0, 300)}`); } else opened++;
    }
  }
  await b.close();
  console.log(`${opened} screens opened from the menu, ${fails} failures`);
  if (fails) process.exit(1);
  console.log('screens: all ok');
})();
