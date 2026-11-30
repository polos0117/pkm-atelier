/* Prompt choices, registry, image buckets and filenames share one vocabulary.
   Run: node tests/styles.cjs */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { registry } = require('../tools/sync-styles.cjs');

const expected = registry();
const actual = JSON.parse(fs.readFileSync('data/style.json', 'utf8'));
assert.deepEqual(actual, expected, 'Registry differs from prompt choices');
const ctx = { window: {}, console };
vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/casual-tree.js', 'lib/prompt-anthro.js', 'lib/prompt-lifestyle.js'])
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const { AtelierSpec: S, AtelierPrompt: P, AtelierLifestyle: L } = ctx.window;
// 화풍은 한 줄 — 갑주 출력은 ACTION_STYLE_CORES, 일상은 장갑 말이 없는 CASUAL_STYLE_CORES
for (const { key } of actual.styles) {
  for (const form of ['light', 'heavy', 'overdrive']) for (const identityMode of ['create', 'reference']) {
    const st = { mech: 'test', series: 'water', style: key, outputMode: 'action', identityMode, form, baseForm: 'light', params: [] };
    /* 줄 꼴(칸 꼴 스위치를 끈 판) — STYLE 문단이 그 화풍 문장 그대로 */
    const old = P.buildPrompt(st, { sections: false });
    assert(old.includes('STYLE: ' + S.ACTION_STYLE_CORES[key]), 'Wrong action style: ' + key);
    assert(!old.includes('undefined'), 'Unresolved prompt: ' + key);
    /* 칸 꼴(2026-11-11 — 실제로 나가는 지시문) — 1칸이 그 화풍 문장. 달라지는 것은 「No …」 나열이 Avoid 로 가는 것(splitNo)과
       FACE 줄 가리키는 말(이 견본엔 얼굴 줄이 없다 → SECTIONS.faceRef.none)뿐 — 마디마다 견주기는 tests/prompt-sections.cjs */
    const text = P.buildPrompt(st), SE = S.SECTIONS, s1 = text.split('\n\n')[1];
    assert.equal(s1, S.CORE_FRAME.s1 + '\n' + P.splitNo(S.ACTION_STYLE_CORES[key]).text.replace(SE.faceRef.from, SE.faceRef.none), 'Wrong action style (sections): ' + key);
    assert(!text.includes('undefined'), 'Unresolved prompt (sections): ' + key);
  }
  /* 화풍마다 1칸이 다르다 — 칸 꼴에서 화풍이 한 문장으로 뭉개지지 않는다 */
  const s1Of = k => P.buildPrompt({ mech: 'test', series: 'water', style: k, outputMode: 'action', identityMode: 'create', form: 'light', params: [] }).split('\n\n')[1];
  if (key !== actual.styles[0].key) assert.notEqual(s1Of(key), s1Of(actual.styles[0].key), 'Same style section: ' + key);
  const casual = L.buildSingle({ mech: 'test', series: 'water', style: key, cat: 'everyday_basic', aspect: '2:3', axes: {}, tree: JSON.parse(fs.readFileSync('data/casual-tree.json', 'utf8')) });
  /* 일상컷 STYLE 은 그 화풍의 일상 문장(2026-11-08 — 그 전 11-03 부터는 「첨부 그림 그대로」) */
  assert(casual.includes('STYLE: ' + S.CASUAL_STYLE_CORES[key]) && !casual.includes("keep the attached image's rendering"), 'Wrong casual style: ' + key);   // 2026-11-08 — 그 화풍 문장
  /* 갑주 문장에 장갑 말이 있을 때만 다르다 — anime_25d 처럼 처음부터 장갑 말이 없으면 두 문장이 같다 */
  if (S.ACTION_STYLE_CORES[key] !== S.CASUAL_STYLE_CORES[key]) assert(!casual.includes(S.ACTION_STYLE_CORES[key]), 'Armor style leaked into casual: ' + key);
  assert(!/\barmor\b|\bmecha\b|hard-surface/i.test(S.CASUAL_STYLE_CORES[key]), 'Casual style speaks armor: ' + key);
  assert(!casual.includes('undefined'), 'Unresolved prompt: ' + key);
}
const known = new Set(actual.styles.map(s => s.key));
const images = JSON.parse(fs.readFileSync('data/img.json', 'utf8')).img;
let count = 0;
function files(value, key) {
  if (typeof value === 'string' && value.endsWith('.webp')) {
    assert(value.includes('_' + key + '_'), 'Filename style differs from bucket: ' + value);
    count++;
  } else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) files(child, key);
  }
}
for (const [name, entry] of Object.entries(images)) {
  for (const [key, bucket] of Object.entries(entry.byStyle || {})) {
    assert(known.has(key), 'Unrecognized image style: ' + name + '/' + key);
    files(bucket, key);
  }
}
/* 내린 화풍(2026-11-11) — style.json 에 남되 retired · retired_why 가 붙고, 그 키로 등록된 그림이 없다(그림 없는 것만 내렸다).
   새 작업 쪽: 생성기 저장값의 내린 화풍은 기본 화풍으로 돌아간다 */
const LIVE = ['cinematic_semi_real', 'glossy_promo', 'mecha_cinematic_keyart', 'anime_gloss', 'gloss_daylight', 'anime_25d', 'anime_25d_gloss', 'anime_25d_gloss_r2'];
/* 기본 화풍 2판(2026-11-29 다시 그리기) — 옛 판 anime_25d_gloss 를 글자 그대로 옮긴 새 키가 기본. 옛 판은 이름 · 그림 그대로 고를 수 있다 */
assert.equal(S.DEFAULT_STYLE, 'anime_25d_gloss_r2', '기본 화풍 2판');
assert.deepEqual(Array.from(S.DEFAULT_EDITIONS), ['anime_25d_gloss', 'anime_25d_gloss_r2'], '기본 화풍의 판 — 옛 판 → 새 판');
assert(actual.default === S.DEFAULT_STYLE && actual.editions.join() === S.DEFAULT_EDITIONS.join(), 'style.json default · editions');
for (const T of ['ACTION_STYLE_CORES', 'CASUAL_STYLE_CORES']) assert.equal(S[T].anime_25d_gloss_r2, S[T].anime_25d_gloss, '2판 화풍 글 = 1판 글: ' + T);
const row = k => S.ART_STYLES.find(r => r[0] === k);
assert(row('anime_25d_gloss_r2')[1] === row('anime_25d_gloss')[1] + ' · 2판' && row('anime_25d_gloss_r2')[2] === row('anime_25d_gloss')[2], '2판 이름 「· 2판」 · 풀이 그대로');
assert.deepEqual(actual.styles.filter(s => !s.retired).map(s => s.key), LIVE, 'Live styles');
const retiredRows = actual.styles.filter(s => s.retired);
assert.equal(retiredRows.length, 11, 'Retired styles');
const used = new Set(Object.values(images).flatMap(e => Object.keys(e.byStyle || {})));
for (const r of retiredRows) {
  assert(r.retired === '2026-11-11' && /도감에 그림이 없는 화풍/.test(r.retired_why), 'Retired row: ' + r.key);
  assert(!used.has(r.key), 'A retired style has registered images: ' + r.key);
}
vm.runInContext(fs.readFileSync('lib/prompt-state.js', 'utf8'), ctx);
const ST = ctx.window.AtelierPromptState, tree = JSON.parse(fs.readFileSync('data/casual-tree.json', 'utf8'));
for (const r of retiredRows) assert.equal(ST.normalize(S, ctx.window.AtelierCasualTree, { style: r.key }, tree).style, S.DEFAULT_STYLE, 'Retired style kept in state: ' + r.key);
for (const key of LIVE) assert.equal(ST.normalize(S, ctx.window.AtelierCasualTree, { style: key }, tree).style, key, 'Live style dropped from state: ' + key);
console.log('PASS: ' + actual.styles.length + ' styles generate prompts (' + LIVE.length + ' live, ' + retiredRows.length + ' retired); ' + count + ' image filenames match');

for(const identityMode of ['create','reference']) {
 const t=P.buildPrompt({mech:'Bulbasaur',style:'glossy_promo',outputMode:'portrait',identityMode,form:'light',params:[['apparent age','20s'],['facial character','cute']]});
 if(identityMode==='create') assert(t.includes('preserve age and geometry'),'demeanor must preserve the specified identity');
 if(identityMode==='create') assert(t.includes('adult woman in her twenties'));
 else assert(!t.includes('apparent age:'),'creation age must not override approved identity');
 if(identityMode==='create') assert(t.includes('apparent age: 20s'));
}
