// Code checks with ESLint on the game's scripts: no undefined names, no unused variables, no duplicate object keys,
// no unreachable code. Needs the dev tools: npm install. node tests/lint.js
const fs = require('fs'), path = require('path');
let ESLint;
try { ({ ESLint } = require('eslint')); } catch (e) { console.log('SKIPPED: run "npm install" (eslint) to run the code checks.'); process.exit(0); }
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => !/src=/.test(m[1]) && m[2].trim().length > 50)
  .map(m => ({ name: (m[1].match(/id="([^"]+)"/) || [, 'ui'])[1], code: m[2], line: html.slice(0, m.index).split('\n').length }));
const browser = ['window', 'document', 'localStorage', 'console', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame',
  'navigator', 'location', 'Blob', 'URL', 'performance', 'matchMedia', 'innerWidth', 'innerHeight', 'getComputedStyle', 'AudioContext', 'webkitAudioContext',
  'CompressionStream', 'DecompressionStream', 'Response', 'TextEncoder', 'TextDecoder', 'atob', 'btoa', 'alert', 'confirm', 'prompt', 'Event', 'KeyboardEvent',
  'HTMLElement', 'FileReader', 'Image', 'ResizeObserver', 'MutationObserver', 'structuredClone', 'crypto', 'history', 'addEventListener', 'removeEventListener',
  'devicePixelRatio', 'queueMicrotask', 'Intl', 'scrollTo', 'open', 'NodeFilter', 'CSS', 'module', 'BE'];
const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: { languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: Object.fromEntries(browser.map(g => [g, 'readonly'])) },
  rules: { 'no-undef': 'error', 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }], 'no-dupe-keys': 'error', 'no-redeclare': ['error', { builtinGlobals: false }], 'no-unreachable': 'error',
    'no-dupe-else-if': 'error', 'no-duplicate-case': 'error', 'no-self-assign': 'error', 'no-unsafe-negation': 'error', 'use-isnan': 'error', 'valid-typeof': 'error' } } });
(async () => {
  let fails = 0;
  for (const s of scripts) {
    const [r] = await eslint.lintText(s.code, { filePath: s.name + '.js' });
    for (const m of r.messages) { fails++; console.log(`FAIL index.html:${s.line + m.line - 1} (${s.name}) ${m.ruleId || 'parse'}: ${m.message}`); }
  }
  console.log(`${scripts.length} scripts checked`);
  console.log(fails ? fails + ' FAILURES' : 'ALL LINT CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
