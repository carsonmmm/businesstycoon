// Accessibility sweep with axe-core: main menu, career setup, every game screen in every theme (light and dark),
// and the common windows. Fails on any serious or critical problem, and on colour contrast anywhere.
// Needs the dev tools: npm install (axe-core) and Playwright with a Chromium browser. node tests/a11y.js [--all]
//   --all  also report moderate and minor findings (they are printed but never fail the test)
const fs = require('fs'), path = require('path');
let chromium, AXE;
try { ({ chromium } = require('playwright')); AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); }
catch (e) { console.log('SKIPPED: run "npm install" (axe-core) and make sure Playwright is installed to run the accessibility checks.'); process.exit(0); }
const FILE = 'file://' + path.join(__dirname, '..', 'index.html');
const SHOW_ALL = process.argv.includes('--all');
const FAIL_IMPACT = new Set(['serious', 'critical']);

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(FILE); await pg.waitForTimeout(600);
  const found = new Map();   // rule -> {impact, help, where:Set, example}
  const scan = async (where) => {
    if (!(await pg.evaluate(() => !!window.axe))) await pg.addScriptTag({ content: AXE });
    const vs = await pg.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations
      .map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => n.target.join(' ') + ' :: ' + ((n.failureSummary || '').split('\n')[1] || '').trim()) })));
    for (const v of vs) {
      const k = v.id; if (!found.has(k)) found.set(k, { impact: v.impact, help: v.help, where: new Set(), examples: new Set() });
      const f = found.get(k); f.where.add(where); v.nodes.slice(0, 3).forEach(n => f.examples.size < 6 && f.examples.add(where + ': ' + n.slice(0, 220)));
    }
  };
  const covered = async (where) => { if (await pg.$('#modal.on')) throw new Error('a window is still open over ' + where); };
  const closeModal = async () => { for (let i = 0; i < 6; i++) { const open = await pg.$('#modal.on'); if (!open) return; await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); } };

  // 1. Main menu, patch notes and career setup in the default look
  await scan('menu');
  await pg.click('[data-setup="notes"]').catch(() => {}); await pg.waitForTimeout(200); await scan('patch notes'); await closeModal();
  await pg.goto(FILE); await pg.waitForTimeout(500);
  await pg.click('[data-setup="new"]'); await pg.waitForTimeout(250);
  for (let i = 1; i < 12; i++) {
    await scan('setup step ' + i);
    if (await pg.$('[data-setup="start"]')) break;
    const next = await pg.$('#setup .btn.primary[data-step]'); if (!next) break; await next.click(); await pg.waitForTimeout(200);
  }

  // 2. A company three years in, so every screen has something on it
  const company = () => pg.evaluate(() => { const r = BE.runBotGame('balanced', 'a11y-sweep', 40, { industry: 'coffee' }); r.s.gameOver = null; BE.autoDecide(r.s, 'balanced'); BE_UI.useState(r.s); });
  await company(); await pg.waitForTimeout(500); await closeModal();
  const screens = await pg.$$eval('#nav [data-screen]', bs => bs.map(x => x.dataset.screen));
  const themes = await pg.evaluate(() => BE_UI.themes().filter(t => t !== 'custom'));
  for (const theme of themes) for (const mode of ['light', 'dark']) {
    await pg.evaluate(([t, m]) => BE_UI.look(t, m), [theme, mode]); await pg.waitForTimeout(400);   // let colour transitions finish
    for (const sc of screens) { await pg.evaluate(id => BE_UI.go(id), sc); await pg.waitForTimeout(60); await closeModal(); await covered(sc); await scan(`${theme}/${mode} ${sc}`); }
  }
  // 3. Common windows (default look)
  await pg.evaluate(() => BE_UI.look('original', 'light')); await pg.goto(FILE); await pg.waitForTimeout(500); await company(); await pg.waitForTimeout(400); await closeModal();
  for (const act of ['settings', 'saves', 'help', 'glossary', 'history']) {
    const btn = await pg.$(`[data-act="${act}"]`); if (!btn) continue;
    await btn.click().catch(() => {}); await pg.waitForTimeout(200);
    if (await pg.$('#modal.on')) { await scan('window: ' + act); await closeModal(); }
  }
  // 4. A month-end decision (event with options)
  for (let i = 0; i < 6 && !(await pg.$('#modal.on [data-opt]')); i++) { const e = await pg.$('[data-act="end"], .endbtn'); if (!e) break; await e.click().catch(() => {}); await pg.waitForTimeout(250); }
  if (await pg.$('#modal.on')) await scan('window: decision');
  await b.close();

  if (process.env.A11Y_JSON) fs.writeFileSync(process.env.A11Y_JSON, JSON.stringify([...found].map(([id, f]) => ({ id, impact: f.impact, where: [...f.where], examples: [...f.examples] })), null, 1));
  let fails = 0;
  const rows = [...found.entries()].sort((a, b) => (FAIL_IMPACT.has(b[1].impact) - FAIL_IMPACT.has(a[1].impact)));
  for (const [id, f] of rows) {
    const failing = FAIL_IMPACT.has(f.impact) || id === 'color-contrast';
    if (!failing && !SHOW_ALL) continue;
    if (failing) fails++;
    console.log(`${failing ? 'FAIL' : 'note'} [${f.impact}] ${id}: ${f.help} (${f.where.size} place${f.where.size === 1 ? '' : 's'})`);
    for (const ex of f.examples) console.log('     ' + ex);
  }
  if (errs.length) { fails++; console.log('FAIL page errors: ' + errs.slice(0, 3).join(' | ')); }
  const notes = rows.filter(([id, f]) => !(FAIL_IMPACT.has(f.impact) || id === 'color-contrast')).length;
  if (notes && !SHOW_ALL) console.log(`(${notes} moderate or minor finding${notes === 1 ? '' : 's'} not shown; run with --all to see them)`);
  console.log(fails ? fails + ' FAILURES' : 'ALL ACCESSIBILITY CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
