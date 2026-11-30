/* prompt-spec.js is authoritative. Keep the lightweight registry for the
   gallery and Python image tools generated from the prompt's actual choices.
   node tools/sync-styles.cjs --check   (default; read-only)
   node tools/sync-styles.cjs --write */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '..');
function registry() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'lib/prompt-spec.js'), 'utf8'), ctx);
  const S = ctx.window.AtelierSpec;
  /* 내린 화풍(S.RETIRED_STYLES, 2026-11-11)도 목록에 남는다 — 등록기가 파일 이름에서 키를 읽는다. retired · retired_why 만 붙는다 */
  const retired = S.RETIRED_STYLES || {};
  const styles = Array.from(S.ART_STYLES, ([key, name]) => retired[key]
    ? { key, name, retired: retired[key].date, retired_why: retired[key].why } : { key, name });
  assert.equal(new Set(styles.map(s => s.key)).size, styles.length, 'Duplicate style key');
  for (const key of Object.keys(retired)) {
    assert(styles.some(s => s.key === key), 'Retired style is not a style: ' + key);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(retired[key].date) && retired[key].why, 'Retired style needs date and why: ' + key);
  }
  assert.deepEqual(Array.from(S.LIVE_STYLES, r => r[0]), styles.filter(s => !s.retired).map(s => s.key), 'LIVE_STYLES differs from ART_STYLES minus retired');
  assert(!retired[S.DEFAULT_STYLE], 'Default style is retired');
  for (const { key, name } of styles) {
    assert(/^[a-z][a-z0-9_]*$/.test(key) && name, 'Invalid style row: ' + key);
    for (const table of ['ACTION_STYLE_CORES', 'CASUAL_STYLE_CORES'])
      assert(typeof S[table][key] === 'string' && S[table][key], 'Missing prompt style: ' + table + '/' + key);
  }
  assert(styles.some(s => s.key === S.DEFAULT_STYLE), 'Default style is not selectable');
  /* 기본 화풍의 판(2026-11-29 — 옛 판 → 새 판, 마지막이 기본). 파이썬 도구(tools/image-runner.py · tools/face-design.py)가 이 둘을 읽는다 */
  const editions = Array.from(S.DEFAULT_EDITIONS || [S.DEFAULT_STYLE]);
  assert(editions.length && editions[editions.length - 1] === S.DEFAULT_STYLE && editions.every(k => styles.some(s => s.key === k)), 'Default editions must be styles ending with the default');
  return {
    version: 1,
    note: 'Generated from lib/prompt-spec.js ART_STYLES. Do not edit separately. Run node tools/sync-styles.cjs --write after changing prompt styles. Keys are shared by prompts, gallery, image registration and filenames. Shape: styles = [{key, name, retired?, retired_why?}] — a row with retired (date, from RETIRED_STYLES) stays for registration and history but is not offered for new work. default = DEFAULT_STYLE (new drawings), editions = DEFAULT_EDITIONS (editions of the default style, old to new — 2026-11-29: old-edition art stays under its own key).',
    default: S.DEFAULT_STYLE,
    editions,
    styles,
  };
}

function main() {
  const args = process.argv.slice(2);
  assert(args.length <= 1 && (!args.length || ['--check', '--write'].includes(args[0])),
    'Usage: node tools/sync-styles.cjs [--check|--write]');
  const file = path.join(ROOT, 'data/style.json');
  const expected = registry();
  if (args[0] === '--write') fs.writeFileSync(file, JSON.stringify(expected, null, 2) + '\n');
  else assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), expected,
    'Style registry drift: run node tools/sync-styles.cjs --write');
  console.log('PASS: ' + expected.styles.length + ' prompt styles synchronized');
}
if (require.main === module) main();
module.exports = { registry };
