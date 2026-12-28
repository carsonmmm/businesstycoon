// The view must not jump when you click. Scrolls each game screen halfway down, clicks buttons inside its sections, and
// checks that the section you clicked in stays where it was on screen. (1.28.2: on Operations every click below the
// live estimates jumped the page down by about 300px.) Needs Playwright with Chromium. node tests/scroll.js
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.log('SKIPPED: Playwright is not installed, so the scroll checks cannot run.'); process.exit(0); }
const FILE = 'file://' + (process.env.GAME_FILE || path.join(__dirname, '..', 'index.html'));   // GAME_FILE: check another copy
const PER_SCREEN = 14, TOLERANCE = 8;

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(FILE); await pg.waitForTimeout(500);
  await pg.evaluate(() => { const r = BE.runBotGame('balanced', 'scroll-check', 40, { industry: 'coffee' }); r.s.gameOver = null; BE.autoDecide(r.s, 'balanced'); window.__save = JSON.stringify(r.s); });
  const closeModals = async () => { for (let k = 0; k < 4 && await pg.$('#modal.on'); k++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(60); } };
  // a fresh copy of the company before every click, with every section unfolded, scrolled halfway down
  const fresh = async sc => { await pg.evaluate(sc => { BE_UI.useState(JSON.parse(window.__save)); BE_UI.go(sc); const e = document.querySelector('[data-collapseall="0"]'); if (e) e.click(); }, sc);
    await pg.waitForTimeout(100); await closeModals(); await pg.evaluate(() => { const m = document.querySelector('#main'); m.scrollTop = Math.round((m.scrollHeight - m.clientHeight) / 2); }); await pg.waitForTimeout(50); };
  const screens = ['ops', 'locs', 'mkt', 'people', 'fin', 'rnd', 'markets', 'life', 'firm'];
  let fails = 0, clicks = 0;
  for (const sc of screens) {
    await fresh(sc);
    const n = await pg.evaluate(() => document.querySelectorAll('#main .card button:not([disabled]):not([data-screen])').length);
    for (let i = 0, done = 0; i < n && done < PER_SCREEN; i++) {
      await fresh(sc);
      const before = await pg.evaluate(i => { const m = document.querySelector('#main'), e = [...m.querySelectorAll('.card button:not([disabled]):not([data-screen])')][i]; if (!e) return null;
        const r = e.getBoundingClientRect(), mr = m.getBoundingClientRect(); if (r.top < mr.top + 4 || r.bottom > mr.bottom - 4) return null;
        const c = e.closest('.card'), k = c.querySelector(':scope > h3 [data-collapse]'); if (!k) return null;
        return { key: k.dataset.collapse, top: c.getBoundingClientRect().top, x: r.x + r.width / 2, y: r.y + r.height / 2, label: e.textContent.trim().slice(0, 30) || e.getAttribute('aria-label') }; }, i);
      if (!before) continue;
      done++; clicks++;
      await pg.mouse.click(before.x, before.y); await pg.waitForTimeout(200);
      if (await pg.$('#modal.on')) { await closeModals(); continue; }   // opened a window: nothing to compare
      const after = await pg.evaluate(key => { const m = document.querySelector('#main'), k = [...m.querySelectorAll('[data-collapse]')].find(x => x.dataset.collapse === key); return k ? { top: k.closest('.card').getBoundingClientRect().top, st: m.scrollTop } : null; }, before.key);
      if (!after || after.st === 0) continue;   // section gone, or the page could not scroll any higher
      const moved = Math.round(after.top - before.top);
      if (Math.abs(moved) > TOLERANCE) { fails++; console.log(`FAIL ${sc}: clicking "${before.label}" moved its section ${moved > 0 ? 'down' : 'up'} ${Math.abs(moved)}px on screen`); }
    }
  }
  await b.close();
  if (errs.length) { fails++; console.log('FAIL page errors: ' + errs.slice(0, 3).join(' | ')); }
  console.log(`${clicks} clicks on ${screens.length} screens`);
  console.log(fails ? fails + ' FAILURES' : 'ALL SCROLL CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
