/* 지시문 묶음(tools/prompt-pack.cjs) — 브라우저 없이 생성기와 같은 지시문·저장값을 파일로.
   - init 은 고칠 칸만 있는 settings.json 을 만들고, 이미 있으면 덮지 않는다
   - build 는 아홉 자리(--legacy, settings.version 1)를 도구가 정하고 지시문·저장값·차례표를 쓴다
   - 2026-11-07 기본은 여덟 자리(경장 ① + 일상 일곱, anime_gloss) — ① 의 메카 큰 실루엣 · 타입 표현은 init 이 정하고(최근 ① 과 다른 실루엣), 바꾸면 사유
   - 저장값은 생성기 상태 코드(lib/prompt-state.js)를 다시 돌려도 그대로이고, 지시문은 그 저장값으로 조립부가 지은 글과 같다
   - 일상 세 컷의 선택값은 계획 파일에서만(생성기 주소와 같은 길), 직접 입력은 사유가 있어야, 장부(casual-ledger.py)가 그대로 읽는다
   - 틀린 칸(없는 칸·고정값·표에 없는 값·사유 없는 직접 입력·계획에 없는 컷)이면 아무것도 쓰지 않고 1
   화면과 글자 하나 다르지 않은지는 tests/prompt-pack-screen.cjs. Run: node tests/prompt-pack.cjs */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..'), TOOL = path.join(ROOT, 'tools/prompt-pack.cjs');
global.window = global;
/* temper(2026-12-03 기질)는 도구(tools/prompt-pack.cjs) · 화면(prompt.html)이 싣는 그대로 싣는다 — 빼면 세계컷 기본 자세 · 손 줄을 기질 없이 지어 도구가 쓴 글과 어긋난다 */
for (const f of ['prompt-spec', 'casual-tree', 'temper', 'prompt-anthro','prompt-lifestyle', 'game-cosplay', 'casual-plan', 'prompt-state']) require('../lib/' + f + '.js');
const S = window.AtelierSpec, CT = window.AtelierCasualTree, P = window.AtelierPrompt, L = window.AtelierLifestyle, CP = window.AtelierCasualPlan, ST = window.AtelierPromptState;
/* 세계컷 기질 쥐는 법 떼기 — 우리 타입 효과 줄 「One open hand, <grip>, …」 → 표 글 그대로(GPT 칸 채우기 목록 · 검사기는 표 글을 본다) */
const ungrip = (text, name) => { const r = window.AtelierTemper.worldFor(name, 'empty'); return r && r.grip ? String(text).replace(', ' + r.grip + ',', '') : text; };
const run = (...a) => cp.spawnSync(process.execPath, [TOOL, ...a], { encoding: 'utf8' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-pack-'));
/* 2026-11-29 다시 그리기 — 1,025종 모두 2안이 생겼다. 「2안이 없는 종」 길(세계컷 네 장 — 새 판에 그린 종)은 피카츄의 2안을 뺀 설계표 사본으로 본다(저장소 자료는 그대로) */
{ const J0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/face-design.json'), 'utf8')), no0 = Object.keys(J0.faces).find(k => J0.faces[k].name === '피카츄');
  delete J0.faces[no0].alt; delete J0.faces[no0].pick; process.env.PKM_FACE_DESIGN = path.join(tmp, 'face-design-no-alt.json'); fs.writeFileSync(process.env.PKM_FACE_DESIGN, JSON.stringify(J0)); }
const AX = { overall_intensity: 'strong', skin_exposure: 'bold', action_level: 'mostly posed', source_influence: 'subtle', separates_preference: 'balanced' };
const CUTS = [
  { cut: 1, era: 'now', place: 'water_pool', act: 'sunbed', ofam: 'swimwear', item: 'classic_bikini', expr: 'confident', pose: '', orient: 'side', frame: 'three_quarter', lens: 'portrait85', aspect: '2:3', axes: AX, garments: ['bikini'], expose: ['strapless top'], lead: 'place' },
  { cut: 2, era: 'now', place: 'street_park', act: 'stroll', ofam: 'everyday', item: '', expr: 'calm', pose: '', orient: 'front_3q', frame: 'full_body', lens: 'natural50', aspect: '2:3', axes: { ...AX, action_level: 'balanced' } },
  { cut: 3, era: 'now', place: 'street_cafe', act: 'read_book', ofam: 'everyday', item: '', expr: '', pose: '', orient: 'side', frame: 'three_quarter', lens: 'natural50', aspect: '2:3', axes: { ...AX, source_influence: 'strong' } }];
const planFile = path.join(tmp, 'PLAN.json');
fs.writeFileSync(planFile, JSON.stringify({ session: 't', characters: [{ card: '피카츄', cuts: CUTS }] }));
const dir = path.join(tmp, 'pikachu');
let checks = 0;
try {
  /* init — 고칠 칸만, 일상컷엔 계획의 길·옷 종류·드러내기·첫머리 안내 */
  let r = run('init', '피카츄', '--dir', dir, '--plan', planFile, '--legacy');
  assert.equal(r.status, 0, r.stderr);
  const set = JSON.parse(fs.readFileSync(path.join(dir, 'settings.json'), 'utf8'));
  assert.equal(set.style, 'glossy_promo', '기본 화풍');
  /* 내린 화풍(2026-11-11 그림 없는 열하나)은 새 묶음에 못 쓴다 — init 이 서고, 손으로 적은 settings 는 build 가 고칠 칸으로 */
  for (const k of Object.keys(S.RETIRED_STYLES)) {
    const rd = path.join(tmp, 'retired-' + k), rr = run('init', '피카츄', '--dir', rd, '--style', k);
    assert(rr.status !== 0 && /내린 화풍/.test(rr.stderr) && !fs.existsSync(path.join(rd, 'settings.json')), 'init 이 내린 화풍을 받았다: ' + k);
  }
  {
    const rd = path.join(tmp, 'retired-build'); fs.mkdirSync(rd);
    fs.writeFileSync(path.join(rd, 'settings.json'), JSON.stringify({ ...set, style: 'bright_catalog' }));
    const rr = run('build', '--dir', rd);
    assert(rr.status !== 0 && /style — 내린 화풍/.test(rr.stderr), 'build 가 내린 화풍을 받았다');
  }
  for (const [k] of S.LIVE_STYLES) assert.equal(run('init', '피카츄', '--dir', path.join(tmp, 'live-' + k), '--style', k).status, 0, '지금 화풍 init: ' + k);
  checks += 3;
  assert.deepEqual(Object.keys(set.slots), ['light', 'heavy', 'mobility', 'light_overdrive', 'heavy_overdrive', 'mobility_overdrive', 'casual1', 'casual2', 'casual3']);
  assert(!('form' in set.slots.heavy) && !('identityMode' in set.slots.light), '고정값은 settings 에 없다');
  const g1 = set.slots.casual1.guide, treeJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree.json'), 'utf8'));
  assert.equal(g1.path, 'now / water_pool / sunbed / swimwear / classic_bikini');
  assert.deepEqual([g1.garments, g1.expose, g1.lead], [['bikini'], ['strapless top'], 'place']);
  /* 고른 길의 트리 문장 — 지시문의 Place·Activity·Outfit 줄과 같은 영어 */
  assert.equal(g1.tree.place.en, CT.place(treeJ, 'water_pool').en); assert.equal(g1.tree.act.en, CT.act(treeJ, 'sunbed').en);
  assert.equal(g1.tree.item.en, CT.item(treeJ, 'swimwear', 'classic_bikini').en); assert(g1.tree.place.group && g1.tree.act.pose_family && g1.tree.era.ko, '묶음·자세 계열·시대 이름');
  assert.equal(set.slots.casual2.guide.tree.item.key, '', '옷 자동');
  assert.notEqual(run('init', '피카츄', '--dir', dir, '--legacy').status, 0, '이미 있으면 덮지 않는다');
  checks += 3;

  /* 채운다 — ① 외형·머리 특징, 일상1 옷·장면(사유와 함께) */
  set.slots.light.params = { 'apparent age': '30s', hairstyle: 'bob' };
  set.slots.light.headFeature = 'ornament';
  set.slots.heavy.scene.action = { category: 'melee', example: 'melee_counter' };
  set.slots.heavy_overdrive.custom = 'arcs of lightning circle her';
  set.slots.casual1.outfit = 'a white string bikini with a sheer sarong'; set.slots.casual1.why = { outfit: '계획의 옷 종류 bikini 와 드러내기 strapless top 을 한 벌로' };
  set.slots.casual1.scene = 'Late sun glints on the pool tiles.'; set.slots.casual1.why.scene = '첫머리가 장소(lead place)라 수영장 타일로 연다';
  fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify(set, null, 1));
  r = run('build', '--dir', dir);
  assert.equal(r.status, 0, r.stderr);
  const names = fs.readdirSync(dir);
  for (const s of Object.keys(set.slots)) assert(names.includes(s + '-prompt.txt') && names.includes(s + '-ui.json'), s + ' 파일');
  assert(names.includes('INDEX.md'));
  checks++;

  /* 저장값 → 지시문: 생성기 상태 코드를 다시 돌려도 같은 상태, 그 상태로 지은 글 = 파일 */
  const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/card.json'), 'utf8')).cards.character, tree = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree.json'), 'utf8'));
  const card = cards.find(c => c.name === '피카츄'), app = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/source-appearance.json'), 'utf8')).entries[String(card.no)];
  const face = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/face-design.json'), 'utf8')).faces[String(card.no)] || null;
  const want = { light: ['action', 'light', 'create'], heavy: ['action', 'heavy', 'reference'], mobility: ['action', 'mobility', 'reference'], light_overdrive: ['action', 'overdrive', 'reference', 'light'],
    heavy_overdrive: ['action', 'overdrive', 'reference', 'heavy'], mobility_overdrive: ['action', 'overdrive', 'reference', 'mobility'], casual1: ['casual'], casual2: ['casual'], casual3: ['casual'] };
  for (const [slot, w] of Object.entries(want)) {
    const ui = JSON.parse(fs.readFileSync(path.join(dir, slot + '-ui.json'), 'utf8')), text = fs.readFileSync(path.join(dir, slot + '-prompt.txt'), 'utf8');
    const st = ui.storage.cards['피카츄'];
    assert.equal(ui.storage.last, '피카츄');
    assert.equal(st.mode, w[0], slot + ' 출력'); if (w[1]) assert.equal(st.form, w[1], slot + ' 폼'); if (w[2]) assert.equal(st.identityMode, w[2], slot + ' 인물 기준'); if (w[3]) assert.equal(st.baseForm, w[3], slot + ' 폭주 기준');
    /* 생성기가 다시 읽어도 같은 상태 — 옛 칸(갈래·예시)은 빈 장면이 다시 붙이니(화면도 같다) 빼고 견준다. 다시 지은 글도 같다 */
    const again = ST.initial(S, CT, CP, st, tree, card, null).st, bare = x => { const y = JSON.parse(JSON.stringify(x)); for (const m of ['action', 'casual']) for (const k of ['cat', 'catCustom', 'ex', 'exCustom']) delete y.scenes[m][k]; return y; };
    assert.deepEqual(bare(again), bare(st), slot + ' 저장값은 생성기가 다시 읽어도 그대로');
    assert.equal(ST.prompt(P, L, again, card, app, face, tree) + '\n', text, slot + ' 다시 읽은 상태로 지어도 같은 글');
    assert.equal(text, ST.prompt(P, L, st, card, app, face, tree) + '\n', slot + ' 지시문 = 저장값으로 지은 글');
    assert.equal(ui.prompt + '\n', text);
  }
  checks += 9;
  const light = fs.readFileSync(path.join(dir, 'light-prompt.txt'), 'utf8');
  assert(/hairstyle: bob/.test(light) && /ornament/i.test(light), '① 외형·머리 특징');
  assert(/lightning/.test(fs.readFileSync(path.join(dir, 'heavy_overdrive-prompt.txt'), 'utf8')), '폭주 추가 요청');
  /* 일상 — 계획의 선택값 그대로·잠김, 직접 입력과 사유 */
  const c1 = JSON.parse(fs.readFileSync(path.join(dir, 'casual1-ui.json'), 'utf8')), sc1 = c1.storage.cards['피카츄'].scenes.casual;
  for (const k of ['era', 'place', 'act', 'ofam', 'item', 'expr', 'orient', 'frame', 'lens']) assert.equal(sc1[k], CUTS[0][k], '계획 값 ' + k);
  assert(sc1.randomLocks.place && sc1.randomLocks.orient && sc1.randomLocks['axes.skin_exposure'], '계획 칸 잠김');
  assert.equal(sc1.outfit, set.slots.casual1.outfit); assert.deepEqual(c1.manual_inputs, { outfit: set.slots.casual1.outfit, scene: set.slots.casual1.scene });
  assert.equal(c1.manual_why.outfit, set.slots.casual1.why.outfit); assert.equal(c1.plan.cut, 1);
  assert(fs.readFileSync(path.join(dir, 'casual1-prompt.txt'), 'utf8').includes('Outfit: ' + set.slots.casual1.outfit), '옷 직접 입력이 지시문에');
  /* 계획기 주소로 생성기를 연 것과 같은 상태 — 주소 길(generatorQuery → fromQuery) 그대로 */
  const viaUrl = ST.initial(S, CT, CP, { style: 'glossy_promo', identityMode: 'reference' }, tree, card, new URLSearchParams(CP.generatorQuery('피카츄', CUTS[1])).get('casual')).st;
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'casual2-ui.json'), 'utf8')).storage.cards['피카츄'], viaUrl, '일상2 = 계획기 주소로 연 생성기 상태');
  checks += 6;
  /* 장부가 그대로 읽는다 — casual-ledger.py 의 storage_of 와 같은 길로 일상 칸 */
  const py = cp.spawnSync('python3', ['-c', `import importlib.util,json,sys
s=importlib.util.spec_from_file_location('l', ${JSON.stringify(path.join(ROOT, 'tools/casual-ledger.py'))}); m=importlib.util.module_from_spec(s); s.loader.exec_module(m)
st=m.storage_of(json.load(open(sys.argv[1]))); c=st['cards'][st['last']]['scenes']['casual']; print(json.dumps([c['place'],c['act'],c['orient'],sorted(m.garments_of(c.get('outfit')))]))`, path.join(dir, 'casual1-ui.json')], { encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  const got = JSON.parse(py.stdout);
  assert.deepEqual(got.slice(0, 3), ['water_pool', 'sunbed', 'side']); assert(got[3].includes('bikini'), '장부가 옷 종류를 읽는다');
  /* 차례표 — 첨부·올릴 파일 */
  const index = fs.readFileSync(path.join(dir, 'INDEX.md'), 'utf8');
  assert(index.includes('프롬프트 임의 수정 금지 — 이미지 모델에도 똑같다') && index.includes('노출은 세션이 줄이지 않는다'), '차례표 — 임의 수정 금지 · 노출(2026-11-08)');
  assert(index.includes('| ⑤ | heavy_overdrive | ② 피카츄_heavy_glossy_promo_f.webp + (되면 ①) |') && index.includes('`피카츄_glossy_promo_f_casual1.webp`'), '차례표');
  const c1text = fs.readFileSync(path.join(dir, 'casual1-prompt.txt'), 'utf8');
  assert(index.includes('## ⑦ casual1 — 고른 길') && index.includes(g1.tree.place.en) && c1text.includes('Place: ' + g1.tree.place.en) && c1text.includes('Activity: ' + g1.tree.act.en), '차례표의 트리 문장 = 지시문 줄');
  checks += 2;
  /* 같은 settings 면 같은 글 */
  const before = fs.readFileSync(path.join(dir, 'casual3-prompt.txt'), 'utf8');
  assert.equal(run('build', '--dir', dir, '--slot', 'casual3').status, 0); assert.equal(fs.readFileSync(path.join(dir, 'casual3-prompt.txt'), 'utf8'), before, '다시 돌려도 같다');

  /* 화풍 참조 칸은 없다(2026-11-03 지움 — 2D 로 쏠린 그림을 참고해 쏠림을 굳히고 자세·구도까지 따라왔다). settings 에 있으면 틀린 칸 */
  const sr = JSON.parse(JSON.stringify(set)), srdir = path.join(tmp, 'style-reference');
  sr.slots.light.styleReference = 'Attached image is style only.';
  fs.mkdirSync(srdir); fs.writeFileSync(path.join(srdir, 'settings.json'), JSON.stringify(sr));
  r = run('build', '--dir', srdir, '--slot', 'light'); assert.equal(r.status, 1, '화풍 참조 칸은 받지 않는다');
  assert(!fs.existsSync(path.join(srdir, 'light-prompt.txt'))); checks++;

  /* 틀린 칸 — 아무것도 안 쓰고 1 */
  const bad = JSON.parse(JSON.stringify(set)), bdir = path.join(tmp, 'bad');
  bad.slots.heavy.form = 'light'; bad.slots.light.scene.expr = 'nope'; bad.slots.light.params['eye colour'] = 'red'; bad.slots.casual2.custom = 'soft rim light';
  bad.slots.light.scene.action = { category: 'melee', example: 'nope' }; bad.slots.casual3.why = { pose: 'x' };
  fs.mkdirSync(bdir); fs.writeFileSync(path.join(bdir, 'settings.json'), JSON.stringify(bad));
  r = run('build', '--dir', bdir);
  assert.equal(r.status, 1);
  for (const w of ['heavy.form', 'light.scene.expr', 'light.params.eye colour', 'casual2.why.custom', 'light.scene.action.example', 'casual3.why.pose']) assert(r.stderr.includes(w), '걸린다 ' + w);
  assert.deepEqual(fs.readdirSync(bdir), ['settings.json'], '아무것도 안 썼다');
  /* 계획에 없는 카드·컷 */
  const other = JSON.parse(JSON.stringify(set)), odir = path.join(tmp, 'other');
  other.card = '라이츄'; other.no = 26; fs.mkdirSync(odir); fs.writeFileSync(path.join(odir, 'settings.json'), JSON.stringify(other));
  r = run('build', '--dir', odir); assert.equal(r.status, 1); assert(/계획에 라이츄 1번 컷이 없다/.test(r.stderr));
  checks += 3;
  /* 버전2 계획 컷(계획기 --v2 — 2026-10-30) — 버전2 칸 그대로 잠그고 지시문도 버전2, 자유 카메라 글 없음, 표에 안 맞는 값은 걸린다 */
  require('../lib/casual-tree-v2.js');
  const C2 = window.AtelierCasualTreeV2, tree1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree.json'), 'utf8')), tree2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree-v2.json'), 'utf8'));
  const T2 = C2.make(tree2, tree1), pk = { gen: 1 };
  const v2cut = (n, base, preset, more) => Object.assign(C2.repair(T2, Object.assign(C2.applyPreset(T2, Object.assign({ treeV: 2 }, base), preset), more || {}), pk), { cut: n, treeV: 2, axes: AX, garments: ['shirt'], expose: [], lead: 'action' });
  const V2CUTS = [v2cut(1, { era: 'in_pokemon', place: 'work_lab', ofam: 'work' }, 'counter_work', { use: 'job_lab_maps' }),
    v2cut(2, { era: 'in_pokemon', place: 'partner_yard', ofam: 'everyday' }, 'kneel_pet', { expr: 'gentle' }),
    v2cut(3, { era: 'now', place: 'home_living', ofam: 'swimwear' }, 'stand_inspect')];
  assert.equal(V2CUTS[0].use, 'job_lab_maps');
  const v2plan = path.join(tmp, 'PLAN-v2.json'), v2dir = path.join(tmp, 'pikachu-v2');
  fs.writeFileSync(v2plan, JSON.stringify({ session: 't2', characters: [{ card: '피카츄', cuts: V2CUTS }] }));
  r = run('init', '피카츄', '--dir', v2dir, '--plan', v2plan, '--legacy'); assert.equal(r.status, 0, r.stderr);
  const s2 = JSON.parse(fs.readFileSync(path.join(v2dir, 'settings.json'), 'utf8'));
  assert.equal(s2.slots.casual1.guide.tree, 2); assert.equal(s2.slots.casual1.guide.v2.role.ko, '포켓몬 연구 코디네이터', '안내에 역할');
  s2.slots.casual1.custom = 'warm lamp light over the desk'; s2.slots.casual1.why = { custom: '연구소 책상 조명 — 고른 장소 문장에 빛이 없다' };
  fs.writeFileSync(path.join(v2dir, 'settings.json'), JSON.stringify(s2));
  r = run('build', '--dir', v2dir); assert.equal(r.status, 0, r.stderr);
  const t1 = fs.readFileSync(path.join(v2dir, 'casual1-prompt.txt'), 'utf8'), u1 = JSON.parse(fs.readFileSync(path.join(v2dir, 'casual1-ui.json'), 'utf8'));
  assert(t1.includes('POSTURE: ') && t1.includes('Role: she is at work here as a Pokémon research coordinator.') && !t1.includes('Activity: '), '버전2 지시문');
  const sc2 = u1.storage.cards['피카츄'].scenes.casual;
  assert.equal(sc2.treeV, 2); assert.equal(sc2.use, 'job_lab_maps'); assert(sc2.randomLocks.place && sc2.randomLocks.use && sc2.randomLocks.right, '계획 칸 잠금');
  assert(fs.readFileSync(path.join(v2dir, 'casual2-prompt.txt'), 'utf8').includes('exactly one Pokémon companion'), '동료 컷');
  /* 저장값을 생성기 상태 코드로 다시 열면 같은 지시문 — 화면이 이 기록을 열어도 같다 */
  const again = ST.initial(S, CT, CP, u1.storage.cards["피카츄"], tree1, { name: '피카츄', gen: 1 }, null, { C2, tree2 }).st;
  const pika = JSON.parse(fs.readFileSync(path.join(ROOT, "data/card.json"), "utf8")).cards.character.find(c => c.name === "피카츄");
  const appear = (JSON.parse(fs.readFileSync(path.join(ROOT, 'data/source-appearance.json'), 'utf8')).entries || {})[String(card.no)];
  const faces = (JSON.parse(fs.readFileSync(path.join(ROOT, 'data/face-design.json'), 'utf8')).faces || {})[String(pika.no)] || null;
  assert.equal(ST.prompt(P, L, again, pika, appear, faces, tree1, tree2) + '\n', t1, '저장값 → 같은 지시문');
  assert(fs.readFileSync(path.join(v2dir, 'INDEX.md'), 'utf8').includes('고른 장면(버전2)'), '차례표');
  /* 막히면 한 단계씩 낮춘다(2026-11-08 「pkm쪽도 막히면 낮춰서 재시도로」) — 사유 없이는 build 가 멈추고, 있으면 일상은 skin_exposure, 메카 폼은 열린 곳이 하나 · 없음 */
  { const sx = JSON.parse(JSON.stringify(s2)), wpath = path.join(v2dir, 'settings.json');
    sx.slots.casual1.exposure = 'moderate'; fs.writeFileSync(wpath, JSON.stringify(sx));
    assert.notEqual(run('build', '--dir', v2dir).status, 0, '노출을 낮추면 사유가 있어야 한다');
    sx.slots.casual1.exposure_why = 'moderation_blocked x2 — request_id test'; sx.slots.light.exposure = 'low'; sx.slots.light.exposure_why = 'moderation_blocked x2'; sx.slots.heavy.exposure = 'moderate'; sx.slots.heavy.exposure_why = 'moderation_blocked x2';
    fs.writeFileSync(wpath, JSON.stringify(sx)); const rx = run('build', '--dir', v2dir); assert.equal(rx.status, 0, rx.stderr);
    const cx = fs.readFileSync(path.join(v2dir, 'casual1-prompt.txt'), 'utf8'), lx = fs.readFileSync(path.join(v2dir, 'light-prompt.txt'), 'utf8'), hx = fs.readFileSync(path.join(v2dir, 'heavy-prompt.txt'), 'utf8');
    assert(/skin_exposure: moderate/.test(cx) && !/skin_exposure: bold/.test(cx), '일상 한 단계 낮춤');
    /* 메카 지시문은 칸 꼴(2026-11-11) — 노출 줄은 3칸의 「Exposure:」(줄 꼴 EXPOSURE). 옛 머리로 찾으면 늘 없어서 low 검사가 아무것도 안 본다 */
    assert(!/^(?:EXPOSURE|Exposure):/m.test(lx) && lx.includes('\n' + S.CORE_FRAME.s3.replace('{costume}', S.SECTIONS.costume).replace('{genre}', 'LIGHT') + '\n'), '메카 폼 low — 열린 곳 없음');
    assert(/^Exposure: armor and undersuit open by design only at /m.test(hx) && P.mechaOpenings('Pikachu', 'moderate').length === 1 && P.mechaOpenings('Pikachu').length === 2, '메카 폼 moderate — 한 곳');
    assert.equal(hx.match(/^Exposure: [^\n]*/m)[0].split(', and ').length, 1, '메카 폼 moderate — 열린 곳 하나');
    fs.writeFileSync(wpath, JSON.stringify(s2)); assert.equal(run('build', '--dir', v2dir).status, 0); }
  /* 틀린 칸 — 버전2 컷의 카메라 글, 표에 안 맞는 계획 값 */
  s2.slots.casual2.camera = 'low angle'; fs.writeFileSync(path.join(v2dir, 'settings.json'), JSON.stringify(s2));
  r = run('build', '--dir', v2dir); assert.equal(r.status, 1); assert(/버전2 컷엔 자유 카메라 글이 없다/.test(r.stderr), r.stderr);
  delete s2.slots.casual2.camera; fs.writeFileSync(path.join(v2dir, 'settings.json'), JSON.stringify(s2));
  V2CUTS[2].body = 'back'; fs.writeFileSync(v2plan, JSON.stringify({ session: 't2', characters: [{ card: '피카츄', cuts: V2CUTS }] }));
  r = run('build', '--dir', v2dir); assert.equal(r.status, 1); assert(/버전2 트리에 안 맞는다: body/.test(r.stderr), r.stderr);
  checks += 4;
  /* 여덟 자리(2026-11-07) — 경장 ① + 일상 일곱, anime_gloss, ① 메카 실루엣 · 타입 표현 자동(최근 ① 이 쓴 실루엣은 피한다) */
  {
    require('../lib/concept-mecha.js');
    const CMT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/concept-mecha.json'), 'utf8'));
    const p7 = CP.planV2({ S, tree: tree1, tree2, subject: pk, entries: [], card: '피카츄', seed: 'pack7' });
    assert.equal(p7.cuts.length, 11);   /* 2026-11-30 열한 장(그 전 11-11 열 장 · 11-09 아홉 장) */
    const plan7 = path.join(tmp, 'PLAN-7.json'), repo = path.join(tmp, 'img-x'), d7 = path.join(tmp, 'pikachu-7'), d7b = path.join(tmp, 'pikachu-7b');
    fs.writeFileSync(plan7, JSON.stringify({ session: 't7', characters: [{ card: '피카츄', cuts: p7.cuts }] }));
    fs.mkdirSync(path.join(repo, 'records'), { recursive: true });
    r = run('init', '피카츄', '--dir', d7, '--plan', plan7, '--repos', repo); assert.equal(r.status, 0, r.stderr);
    const s7 = JSON.parse(fs.readFileSync(path.join(d7, 'settings.json'), 'utf8'));
    assert.equal(s7.version, 5); assert.equal(s7.style, 'anime_25d_gloss_r2', '기본 화풍 애니 2.5D 광택 · 2판(2026-11-29 — 그 전 anime_25d_gloss 2026-11-08)');
    assert.deepEqual(Object.keys(s7.slots), ['light', 'casual1', 'casual2', 'casual3', 'casual4', 'casual5', 'casual6', 'casual7', 'casual8', 'casual9', 'casual10', 'casual11']);
    const m = s7.slots.light.mecha, sil = CMT.silhouettes.find(x => x.key === m.set.silhouette);
    assert(sil && sil.key !== 'none' && Object.keys(m.set).length === 1, '큰 실루엣 하나만(부위 부품은 비운다)');
    assert(CMT.types.electric.silhouette.includes(sil.key), '타입 추천 안에서');
    assert.deepEqual(m.fx.map(x => x.key)[0], 'hand'); assert.equal(m.fx.length, 3, '타입 표현 자동 — 손 + 몸 하나 + 주변 하나');
    assert.deepEqual(s7.slots.light.mecha_auto, m);
    /* ① 체형(2026-11-07 꼬부기 초안 4 — 「이대로 고정해줘」) — 모든 종 같은 문장 */
    assert.equal(s7.slots.light.params['body type'], S.CARD_FIGURE, '피카츄 체형');
    const sn = path.join(tmp, 'snorlax-7'); r = run('init', '잠만보', '--dir', sn, '--repos', repo); assert.equal(r.status, 0, r.stderr);
    assert.equal(JSON.parse(fs.readFileSync(path.join(sn, 'settings.json'), 'utf8')).slots.light.params['body type'], S.CARD_FIGURE, '잠만보도 같은 문장');
    /* 종별 체형(2026-11-12 core v6 — 「포켓몬쪽은 분배까지도 해줘」) — CARD_BODY 에 적힌 종은 그 글. 같은 진화 가족은 같은 체형 */
    for (const [name, k] of [['제라오라', 'lean_toned'], ['마빌크', 'petite_voluptuous']]) {
      const bd = path.join(tmp, 'body-' + k); r = run('init', name, '--dir', bd, '--repos', repo); assert.equal(r.status, 0, r.stderr);
      assert.equal(JSON.parse(fs.readFileSync(path.join(bd, 'settings.json'), 'utf8')).slots.light.params['body type'], S.VOCAB_EN.body[k], name + ' 체형 ' + k);
    }
    assert.equal(S.CARD_BODY['마휘핑'], S.CARD_BODY['마빌크'], '진화 가족은 같은 체형');
    /* 최근 ① 이 그 실루엣을 썼으면 다른 것 */
    const rec = path.join(repo, 'records', 'raichu-anime_gloss-20261107'); fs.mkdirSync(rec);
    fs.writeFileSync(path.join(rec, 'light-ui.json'), JSON.stringify({ storage: { last: '라이츄', cards: { '라이츄': { mecha: { set: { silhouette: sil.key }, fx: [] } } } } }));
    r = run('init', '피카츄', '--dir', d7b, '--plan', plan7, '--repos', repo); assert.equal(r.status, 0, r.stderr);
    const s7b = JSON.parse(fs.readFileSync(path.join(d7b, 'settings.json'), 'utf8'));
    assert.deepEqual(s7b.slots.light.mecha_recent, [sil.key]); assert.notEqual(s7b.slots.light.mecha.set.silhouette, sil.key, '최근 ① 의 실루엣은 피한다');
    /* build — 여덟 자리, ① 에 MECHA SILHOUETTE · TYPE EFFECTS 줄, 저장값 → 같은 지시문 */
    r = run('build', '--dir', d7); assert.equal(r.status, 0, r.stderr);
    const lt = fs.readFileSync(path.join(d7, 'light-prompt.txt'), 'utf8'), lu = JSON.parse(fs.readFileSync(path.join(d7, 'light-ui.json'), 'utf8'));
    const want = window.AtelierConceptMecha.lines(CMT, ['electric'], m);
    /* 칸 꼴(2026-11-11) — MECHA SILHOUETTE 는 3칸 「Silhouette:」, TYPE EFFECTS 는 4칸 「Type effects:」. 글은 lines 그대로
       — 기질(2026-12-03 · 12-04 worldTemper)이 있는 종은 타입 효과의 「One open hand」 뒤에 그 종 세계컷 행의 쥐는 법(grip)이 붙는다 */
    const wr = window.AtelierTemper.worldFor('피카츄', 'empty'), gripped = x => wr && wr.grip ? x.replace(/\b([Oo]ne open hand)\b(?!,)/, '$1, ' + wr.grip + ',') : x;
    assert(wr && wr.grip && gripped(want[1]) !== want[1], '피카츄 세계컷 기질 — 타입 효과 손에 쥐는 법');
    const LT = lt.split('\n\n'), asSec = x => x.replace(/^MECHA SILHOUETTE: /, 'Silhouette: ').replace(/^TYPE EFFECTS: /, 'Type effects: ');
    assert(want.length === 2 && /^MECHA SILHOUETTE: /.test(want[0]) && /^TYPE EFFECTS: /.test(want[1]) && LT[3].includes('\n' + asSec(want[0]) + '\n') && LT[4].includes('\n' + asSec(gripped(want[1]))), '① 메카 줄');
    assert(lt.includes('body type: ' + S.CARD_FIGURE) && lt.includes('without slimming her figure'), '① 체형 줄 · 장갑만 가늘게');
    assert.deepEqual(lu.storage.cards['피카츄'].mecha, m, '저장값에 mecha');
    assert.equal(ST.prompt(P, L, ST.initial(S, CT, CP, lu.storage.cards['피카츄'], tree1, pika, null, { C2, tree2 }).st, pika, appear, faces, tree1, tree2, CMT) + '\n', lt, '저장값 → 같은 지시문');
    const idx = fs.readFileSync(path.join(d7, 'INDEX.md'), 'utf8');
    assert(idx.includes('| ⑪ | casual10 | ① 피카츄_light_anime_25d_gloss_r2_f.webp |') && idx.includes('| ⑫ | casual11 | ① 피카츄_light_anime_25d_gloss_r2_f.webp |') && idx.includes('`피카츄_anime_25d_gloss_r2_f_casual11.webp`') && !idx.includes('heavy-prompt'), '차례표 열두 자리(2026-11-30)');
    for (let n = 1; n <= 11; n++) assert(fs.existsSync(path.join(d7, 'casual' + n + '-prompt.txt')), 'casual' + n);
    /* ① GPT 임의 설계 주문(2026-11-11 — 삼국지 · 원소처럼 ① 네 장: 우리 설계 둘 + 임의 설계 둘, 멈추고 묻기) */
    const lf = fs.readFileSync(path.join(d7, 'light-free.txt'), 'utf8'), pikaSil = CMT.types.electric.silhouette.map(k => CMT.silhouettes.find(x => x.key === k).en);
    /* 2026-11-18 칸 채우기(세 칸 규칙) — 우리 경장 지시문을 그대로 싣고 헤어스타일 · 실루엣 칸만 비운다. 실루엣 목록은 그 타입 추천에서 우리 것 빼고 */
    const pkOurs = CMT.silhouettes.find(x => x.key === lu.storage.cards['피카츄'].mecha.set.silhouette), pkList = pikaSil.filter(t => t !== (pkOurs || {}).en).map(t => t.replace(/\.$/, ''));
    const [lfHead, lfTpl] = lf.replace(/\n$/, '').split('\n\n---- our design prompt (copy it, fill only the marked parts) ----\n\n');
    assert(lfHead.startsWith('Design brief — fill-in design for Pikachu (피카츄), electric type') && !/Design B|Design A/.test(lf), '① 임의 설계 — 칸 채우기 머리(A · B 안 글 없음)');
    assert(pkList.length && pkList.every(t => lfHead.includes(t)) && (!pkOurs || !lfHead.includes(pkOurs.en.replace(/\.$/, ''))), '① 임의 설계 — 실루엣 목록은 그 타입 추천에서 우리 것 빼고');
    assert(/^Hair: \[HAIRSTYLE: …\]\.$/m.test(lfTpl) && /\[ARMOR SILHOUETTE: …\]/.test(lfTpl) && /^Design idea: …$/m.test(lfTpl) && /^Setting detail: …$/m.test(lfTpl) && /^Type effects: \[TYPE EFFECTS: …\]$/m.test(lfTpl), '① 임의 설계 — 칸 다섯');
    /* 우리 효과 글은 표 그대로에 기질 쥐는 법이 붙은 것 — 표의 문장과 견줄 땐 쥐는 법을 뗀다(주문 목록은 표 글 그대로) */
    const pkFx = ungrip((lt.match(/^Type effects: (.*)$/m) || [])[1] || '', '피카츄');
    assert.equal('Type effects: ' + pkFx, asSec(want[1]), '쥐는 법을 떼면 우리 표 글 그대로');
    assert(pkFx && lfHead.includes('Choose from ours — type effects') && pkFx.split(/(?<=\.) (?=[A-Z])/).every(x => lfHead.includes(x)) && !/Type effects line/.test(lfHead), '① 임의 설계 — 타입 효과는 우리 표의 손 · 몸 · 주변 문장에서(우리 것도 목록에)');
    /* 2026-11-29 세계컷 여섯 장 — 머리색 칸(B7, 그 종의 색 목록) · 얼굴 칸 아홉(B8 광대 · 눈매 디테일) · 체형은 우리 것 빼고(B9). 피카츄는 2안이 없다(위 설계표 사본) */
    const PK = require(TOOL), pkX = PK.freeExtra(PK.data(), pika, null), pkHcols = P.hairColourChoices(pkX.colours, '');
    const tplRest = lfTpl.split('\n').filter(l => !/^Face|^Impression|\[HAIRSTYLE|\[HAIR COLOUR|\[ARMOR SILHOUETTE|\[TYPE EFFECTS|\[BODY TYPE|\[COSTUME DETAILS|^Design idea: …$|^Setting detail: …$/.test(l));
    assert.deepEqual(tplRest, lt.replace(/\n$/, '').split('\n').filter(l => !/^Face|^Impression|^Hair: |^Hair color: |^Silhouette: |^Type effects: |^body type: |^Costume details: /.test(l)), '① 임의 설계 — 칸 밖은 우리 지시문 그대로');
    /* 의상 디테일 칸(2026-11-29) — 실루엣 줄 바로 뒤(피카츄 1안은 그림이 있어 우리 디테일 줄이 없다 — 칸만 넣는다), 부위 목록 · 실루엣이 쥔 부위 */
    { const TL = lfTpl.split('\n'), si = TL.findIndex(l => l.includes('[ARMOR SILHOUETTE: …]'));
      assert(TL[si + 1] === 'Costume details: [COSTUME DETAILS: …].' && TL[si + 2] === 'Design idea: …' && !/^Costume details: /m.test(lt), '① 임의 설계 — 디테일 칸은 실루엣 줄 바로 뒤');
      const dh = lfHead.split('\n\n').find(x => x.startsWith('Must differ — costume details')) || '';
      assert(dh.includes('Shoulders — 1) ') && dh.includes('Head — ') && !dh.includes('her shoulders bare') && dh.includes('(ours: ') === false && dh.includes('not the same pair as ours (none)'), '① 임의 설계 — 디테일 목록(노출 값 빼고): ' + dh.slice(0, 200)); }
    /* 디테일 둘 — 그 실루엣이 쥔 부위 · not_with 를 피해 표에서 첫 둘(우리 짝 avoid 와 다르게) */
    const detFor = (silEn, avoid) => { const sl = CMT.silhouettes.find(x => x.en.replace(/\.$/, '') === silEn) || {}, out = [];
      for (const pt of CMT.detail.parts) { if ((sl.owns || []).includes(pt) || out.length >= 2) continue; const o = CMT.parts[pt].find(o => o.en && !o.skin && !(o.not_with || []).includes(sl.key) && !(avoid || []).includes(o.en)); if (o) out.push(o.en); }
      return out.join('; '); };
    assert(/^Hair color: \[HAIR COLOUR: …\]\.$/m.test(lfTpl) && pkHcols.length >= 2 && lfHead.includes('Must differ — hair colour: ') && pkHcols.every(x => lfHead.includes(') ' + x)) && !pkHcols.includes('yellow'), '① 임의 설계 — 머리색 칸(그 종의 색에서 메인색 빼고, 2026-11-29)');
    const pkFace = P.freeFace(lt.replace(/\n$/, ''), pkX);
    assert(/^Face[^:]*: \[FACE SHAPE: …\]; \[JAW: …\]; \[CHEEKS: …\]; \[EYE SHAPE: …\]; \[EYE COLOUR: …\]; \[EYE DETAIL: …\]; \[BROWS: …\]; \[NOSE: …\]; \[LIPS: …\]\.$/m.test(lfTpl) && lfHead.includes('Must differ — her face: ') && Object.values(pkFace).every(x => x.list.length && (!x.ours || !x.list.includes(x.ours) || x.label === 'EYE COLOUR')), '① 임의 설계 — 얼굴 칸 아홉(우리 것 뺀 목록, 2026-11-19 · 11-29)');
    assert(pkFace['eye color'].keep.length === 1 && pkFace['eye color'].list[0] === pkFace['eye color'].keep[0], '① 임의 설계 — 눈색은 우리 것도(목록 맨 앞, B9)');
    const bodyHead = lfHead.split('\n\n').find(x => x.startsWith('Must differ — body type: ')) || '';
    assert(/^body type: \[BODY TYPE: …\]$/m.test(lfTpl) && bodyHead && !bodyHead.split('not on this list: ')[1].includes(S.CARD_FIGURE) && Object.values(S.VOCAB_EN.body).every(x => bodyHead.includes(x)), '① 임의 설계 — 체형 칸은 우리 체형 목록에서 우리 것 빼고(2026-11-29 B9)');
    const fillIt = (h, k) => 'SUMMARY: hairstyle ' + h + '\n' + lfTpl.replace('[COSTUME DETAILS: …]', detFor(pkList[k])).replace('[HAIRSTYLE: …]', h).replace('[HAIR COLOUR: …]', pkHcols[k]).replace('[ARMOR SILHOUETTE: …]', pkList[k]).replace('Design idea: …', 'Design idea: a lightning-bolt cut-out along the hip plates.').replace('Setting detail: …', 'Setting detail: a storm-lit rooftop.').replace('[TYPE EFFECTS: …]', pkFx).replace('[BODY TYPE: …]', S.VOCAB_EN.body.curvy).replace(/\[(FACE SHAPE|JAW|CHEEKS|EYE SHAPE|EYE COLOUR|EYE DETAIL|BROWS|NOSE|LIPS): …\]/g, (m0, lab) => { const L0 = Object.values(pkFace).find(x => x.label === lab).list; return L0[k % L0.length]; });
    const pkSt = lu.storage.cards['피카츄'], g1 = fillIt('a short wavy bob', 0), g2 = fillIt('a high twin-tail', pkList.length > 1 ? 1 : 0);
    assert.deepEqual(P.freeFillErrors(lt.replace(/\n$/, ''), pkSt, CMT, g1, pkList.length > 1 ? g2 : null, pkX), [], '① 칸 채우기 — 칸만 채우면 통과');
    const bad = P.freeFillErrors(lt.replace(/\n$/, ''), pkSt, CMT, g1.replace(/^Pose: .*$/m, 'Pose: arms crossed.'), g1, pkX);
    assert(bad.some(e => /줄이 바뀌었다: Pose/.test(e)) && bad.some(e => /헤어스타일이 같다/.test(e)) && bad.some(e => /머리색이 같다/.test(e)), '① 칸 채우기 — 칸 밖을 고치거나 둘이 같으면 걸린다: ' + bad.join(' / '));
    const badFx = P.freeFillErrors(lt.replace(/\n$/, ''), pkSt, CMT, g1.replace(/^Type effects: .*$/m, 'Type effects: Crackling purple lightning wraps her fists.'), null, pkX);
    assert(badFx.some(e => /타입 효과가 우리 표의 문장이 아니다/.test(e)), '① 칸 채우기 — 표 밖 타입 효과는 걸린다: ' + badFx.join(' / '));
    const badBody = P.freeFillErrors(lt.replace(/\n$/, ''), pkSt, CMT, g1.replace(/^body type: .*$/m, 'body type: ' + S.CARD_FIGURE).replace(/^Hair color: .*$/m, 'Hair color: yellow.'), null, pkX);
    assert(badBody.some(e => /체형이 우리 체형 목록의 글이 아니다/.test(e)) && badBody.some(e => /머리색이 그 종의 색 목록의 글이 아니다/.test(e)), '① 칸 채우기 — 우리 체형 · 메인 머리색은 걸린다: ' + badBody.join(' / '));
    { const g0 = g1.split('\n').find(l => l.startsWith('Costume details: ')), one0 = g0.replace(/^Costume details: /, '').replace(/\.$/, '').split('; ');
      const sl0 = CMT.silhouettes.find(x => x.en.replace(/\.$/, '') === pkList[0]), own = CMT.detail.parts.find(pt => (sl0.owns || []).includes(pt));
      const tries = [['Costume details: a glowing heart sigil; ' + one0[1] + '.', /의상 디테일이 목록의 글이 아니다/], ['Costume details: ' + one0[0] + '.', /목록의 글 둘/],
        ['Costume details: ' + CMT.parts.chest[1].en + '; ' + CMT.parts.chest[2].en + '.', /같은 부위/], ['Costume details: ….', /의상 디테일 칸을 안 채웠다/]];
      if (own) tries.push(['Costume details: ' + CMT.parts[own].find(o => o.en && !o.skin).en + '; ' + one0[1] + '.', /고른 실루엣과 맞지 않는다/]);
      for (const [line, re] of tries) { const e = P.freeFillErrors(lt.replace(/\n$/, ''), pkSt, CMT, g1.replace(g0, line), null, pkX); assert(e.some(x => re.test(x)), '① 칸 채우기 — 디테일 ' + re + ': ' + e.join(' / ')); } }
    assert(idx.includes('light-free.txt') && idx.includes('멈추고 묻는다') && idx.includes('여섯 장') && idx.includes('ours2') && !fs.existsSync(path.join(d7, 'light-prompt2.txt')), '차례표에 ① 여섯 장 · 멈춤 · 그림 있는 종은 2안 없음');
    /* 우리 2안(2026-11-29) — 그림 없는 종: light-prompt2.txt · light-ui2.json, 1안은 그대로, GPT 주문은 1안 · 2안 둘 다와 다르게 */
    {
      const FD = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/face-design.json'), 'utf8')).faces, IMGS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/img.json'), 'utf8')).img;
      const allCards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/card.json'), 'utf8')).cards.character;
      const un = allCards.find(c => !IMGS[c.name] && FD[c.no].alt && !c.element2 && (CMT.types[c.element] || {}).silhouette), ud = path.join(tmp, 'alt-' + un.no);
      r = run('init', un.name, '--dir', ud, '--repos', repo); assert.equal(r.status, 0, r.stderr);
      const su = JSON.parse(fs.readFileSync(path.join(ud, 'settings.json'), 'utf8')).slots.light;
      assert(su.mecha_alt && su.mecha_alt.set.silhouette !== su.mecha.set.silhouette && CMT.types[un.element].silhouette.includes(su.mecha_alt.set.silhouette), '2안 실루엣 — 그 타입 추천 안에서 1안과 다르게');
      assert.deepEqual(su.mecha_alt.fx, su.mecha.fx, '2안 타입 표현은 1안 그대로'); assert.deepEqual(su.mecha_alt_auto, su.mecha_alt);
      r = run('build', '--dir', ud, '--slot', 'light'); assert.equal(r.status, 0, r.stderr);
      const u1 = fs.readFileSync(path.join(ud, 'light-prompt.txt'), 'utf8'), u2 = fs.readFileSync(path.join(ud, 'light-prompt2.txt'), 'utf8'), ui2 = JSON.parse(fs.readFileSync(path.join(ud, 'light-ui2.json'), 'utf8'));
      const m2 = ST.designOf(FD[un.no], 2), x2 = PK.freeExtra(PK.data(), un, { text: u2.replace(/\n$/, ''), st: ui2.storage.cards[un.name] });
      assert(!/her hair is /.test(u1) && u2.includes('Hair color: her hair is ' + m2.hair_color + ', one of the creature\'s own colours.'), '2안 머리색 줄(1안엔 없다)');
      assert(u2.includes('body type: ' + S.VOCAB_EN.body[FD[un.no].alt.body]) && u2.includes(m2.impression.eyes + ' eyes') && u2 !== u1, '2안 체형 · 눈색');
      assert.equal(ui2.design, 2); assert.equal(ui2.storage.cards[un.name].design, 2);
      const ust = ST.initial(S, CT, CP, ui2.storage.cards[un.name], tree1, un, null, { C2, tree2 }).st, uapp = (JSON.parse(fs.readFileSync(path.join(ROOT, 'data/source-appearance.json'), 'utf8')).entries || {})[String(un.no)];
      assert.equal(ST.prompt(P, L, ust, un, uapp, FD[un.no], tree1, tree2, CMT) + '\n', u2, '2안 저장값 → 같은 지시문');
      const uf = fs.readFileSync(path.join(ud, 'light-free.txt'), 'utf8'), [uHead, uTpl] = uf.replace(/\n$/, '').split('\n\n---- our design prompt (copy it, fill only the marked parts) ----\n\n');
      const sil2 = CMT.silhouettes.find(x => x.key === su.mecha_alt.set.silhouette).en.replace(/\.$/, ''), sil1 = CMT.silhouettes.find(x => x.key === su.mecha.set.silhouette).en.replace(/\.$/, '');
      const silHead = uHead.split('\n\n').find(x => x.startsWith('Must differ — armor silhouette'));
      assert(uHead.includes('We draw two designs of our own') && !silHead.includes(') ' + sil2) && !silHead.includes(') ' + sil1) && (silHead.match(/\d+\) /g) || []).length >= 2, 'GPT 주문 — 실루엣 목록은 1안 · 2안 빼고, 둘 이상');
      const hcHead = uHead.split('\n\n').find(x => x.startsWith('Must differ — hair colour'));
      assert(hcHead && hcHead.includes(' / ' + m2.hair_color + ')') && !hcHead.split('not on this list: ')[1].split(/; ?\d+\) |^\d+\) /).includes(m2.hair_color), 'GPT 주문 — 머리색 목록은 2안 머리색 빼고');
      const uFace = P.freeFace(u1.replace(/\n$/, ''), x2);
      assert(!uFace['face shape'].list.includes(uFace['face shape'].ours2) && uFace['face shape'].ours2 && uFace['eye color'].keep.length === 2, 'GPT 주문 — 얼굴 목록은 2안 것도 빼고, 눈색은 우리 둘 다 쓸 수 있다');
      assert(!/(^|\D)\d+\) /.test((uHead.split('\n\n').find(x => x.startsWith('Must differ — body type')) || '').split('not on this list: ')[0]) && !uHead.split('not on this list: ').slice(1).some(x => x.startsWith(S.VOCAB_EN.body[FD[un.no].alt.body] + ';')), 'GPT 주문 — 체형 목록은 2안 체형 빼고');
      /* 2안 칸으로 채우면 걸린다 */
      const o2 = P.freeFillPicks(u1.replace(/\n$/, ''), ui2.storage.cards[un.name], CMT, '', x2);
      const det2 = ((u2.match(/^Costume details: (.*)\.$/m) || [])[1] || ''), det1 = ((u1.match(/^Costume details: (.*)\.$/m) || [])[1] || '');
      assert(det1 && det2 && det1 !== det2 && !det2.split('; ').some(x => det1.split('; ').includes(x)), '1안 · 2안 디테일 줄(그림 없는 종) — 서로 안 겹친다');
      const tryFill = (hair, hcol, body, sil, det) => 'SUMMARY: x\n' + uTpl.replace('[COSTUME DETAILS: …]', det == null ? detFor(sil, det1.split('; ').concat(det2.split('; '))) : det).replace('[HAIRSTYLE: …]', hair).replace('[HAIR COLOUR: …]', hcol).replace('[ARMOR SILHOUETTE: …]', sil).replace('Design idea: …', 'Design idea: plates layered like its shell.').replace('Setting detail: …', 'Setting detail: a cave.')
        .replace('[TYPE EFFECTS: …]', ungrip((u1.match(/^Type effects: (.*)$/m) || [])[1], un.name)).replace('[BODY TYPE: …]', body).replace(/\[([A-Z ]+): …\]/g, (m0, lab) => Object.values(uFace).find(x => x.label === lab).list[0]);
      const hair2 = (u2.match(/^Hair: (.*)\.$/m) || [])[1].split(/\s*\(|,/)[0];
      const e2 = P.freeFillErrors(u1.replace(/\n$/, ''), ui2.storage.cards[un.name] && JSON.parse(fs.readFileSync(path.join(ud, 'light-ui.json'), 'utf8')).storage.cards[un.name], CMT, tryFill(hair2, m2.hair_color, S.VOCAB_EN.body[FD[un.no].alt.body], sil2, det2), null, x2);
      assert(e2.some(x => /헤어스타일이 우리 설계와 같다/.test(x)) && e2.some(x => /머리색이 그 종의/.test(x)) && e2.some(x => /체형이/.test(x)) && e2.some(x => /실루엣이/.test(x)) && e2.some(x => /디테일 둘이 우리 설계와 같다/.test(x)), 'GPT 칸 — 우리 2안 값이면 걸린다: ' + e2.join(' / '));
      const okList = s0 => s0.split(/not on this list\)?: /)[1].replace(/\.$/, '').split(/; ?\d+\) /).map((x, i) => i ? x : x.replace(/^1\) /, ''));
      const good = tryFill('a braided crown with loose curls', okList(hcHead)[0], okList(uHead.split('\n\n').find(x => x.startsWith('Must differ — body type')))[0], okList(silHead)[0]);
      assert.deepEqual(P.freeFillErrors(u1.replace(/\n$/, ''), JSON.parse(fs.readFileSync(path.join(ud, 'light-ui.json'), 'utf8')).storage.cards[un.name], CMT, good, null, x2), [], 'GPT 칸 — 목록에서 고르면 통과');
      fs.writeFileSync(path.join(ud, 'g.txt'), good);
      r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools/world-fill-check.cjs'), ud, path.join(ud, 'g.txt')], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr);
      fs.writeFileSync(path.join(ud, 'b.txt'), tryFill(hair2, m2.hair_color, S.VOCAB_EN.body[FD[un.no].alt.body], sil2));
      r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools/world-fill-check.cjs'), ud, path.join(ud, 'b.txt')], { encoding: 'utf8' }); assert(r.status === 1 && /머리색/.test(r.stdout), 'world-fill-check 가 2안을 읽는다: ' + r.stdout);
      /* 고른 안(pick 2) — light-prompt.txt 는 1안 그대로(design 1), 일상컷 몸은 2안 */
      {
        const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/face-design.json'), 'utf8')), jf = path.join(tmp, 'face-design-picked.json');
        J.faces[un.no].pick = { light: 2 }; fs.writeFileSync(jf, JSON.stringify(J));
        r = cp.spawnSync(process.execPath, [TOOL, 'build', '--dir', ud, '--slot', 'light'], { encoding: 'utf8', env: { ...process.env, PKM_FACE_DESIGN: jf } }); assert.equal(r.status, 0, r.stderr);
        assert.equal(fs.readFileSync(path.join(ud, 'light-prompt.txt'), 'utf8'), u1, '2안을 골라도 light-prompt.txt 는 1안');
        assert.equal(JSON.parse(fs.readFileSync(path.join(ud, 'light-ui.json'), 'utf8')).storage.cards[un.name].design, 1, '고른 종의 1안 저장값엔 design 1');
        assert.equal(fs.readFileSync(path.join(ud, 'light-prompt2.txt'), 'utf8'), u2, '2안도 그대로');
      }
      r = cp.spawnSync(process.execPath, [TOOL, 'submitted', '--dir', ud, '--slot', 'light2', '--file', path.join(ud, 'light-prompt2.txt')], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
      const AF = require(path.join(ROOT, 'tools/api-fill.cjs'));
      assert.deepEqual(AF.worldPlan({ dir: ud, out: ud, gpt1: 'a', gpt2: 'b' }).map(x => x[0]), ['light-ours1', 'light-ours2', 'light-alt1', 'light-alt2', 'light-gpt1', 'light-gpt2'], 'API 세계컷 여섯 장 차례');
      assert.deepEqual(AF.worldPlan({ dir: d7, out: d7, gpt1: 'a', gpt2: 'b' }).map(x => x[0]), ['light-ours1', 'light-ours2', 'light-gpt1', 'light-gpt2'], '2안 없는 묶음은 네 장');
      assert.equal(AF.WORLD_LABELS.length, 6); assert(/1안/.test(AF.WORLD_LABELS[1]) && /2안/.test(AF.WORLD_LABELS[2]) && /GPT 2/.test(AF.WORLD_LABELS[5]), 'sheet 이름표 1 · 2 1안 · 3 · 4 2안 · 5 · 6 GPT');
    }
    assert(fs.readFileSync(path.join(d7, 'casual3-prompt.txt'), 'utf8').includes('BODY TYPE: ' + S.CARD_FIGURE + ' — '), '일상컷 몸 = 설계표 체형(2026-11-08)');
    /* mecha 를 바꾸면 사유, 표에 없는 값 · 다른 타입은 걸린다 */
    const s7c = JSON.parse(JSON.stringify(s7)); s7c.slots.light.mecha = { set: { silhouette: 'knight_plate' }, fx: [{ key: 'aura', type: '' }] };
    fs.writeFileSync(path.join(d7, 'settings.json'), JSON.stringify(s7c));
    r = run('build', '--dir', d7); assert.equal(r.status, 1); assert(/mecha_why/.test(r.stderr), r.stderr);
    s7c.slots.light.mecha_why = '사용자가 기사 갑주로'; fs.writeFileSync(path.join(d7, 'settings.json'), JSON.stringify(s7c));
    r = run('build', '--dir', d7); assert.equal(r.status, 0, r.stderr);
    assert(fs.readFileSync(path.join(d7, 'light-prompt.txt'), 'utf8').includes(CMT.silhouettes.find(x => x.key === 'knight_plate').en), '바꾼 실루엣');
    s7c.slots.light.mecha = { set: { silhouette: 'nope', legs: 'heels' }, fx: [{ key: 'aura', type: 'water' }, { key: 'aura' }] };
    fs.writeFileSync(path.join(d7, 'settings.json'), JSON.stringify(s7c));
    r = run('build', '--dir', d7); assert.equal(r.status, 1);
    assert(/mecha\.set\.silhouette — 표에 없는 값/.test(r.stderr) && /타입은 electric/.test(r.stderr) && /aura 가 두 번/.test(r.stderr), r.stderr);
    /* 옷 색(2026-11-07) — 계획 색이 지시문 줄로, 옷 직접 쓰기 글은 그 색 낱말을 쓴다 */
    /* 2026-11-16 구체 색(shade) — 지시문 줄은 묶음 글(「… and …」) 대신 계획의 shade 하나, 안내 · 차례표에도 shade. 이 덩어리는 한 색 묶음 컷으로 본다(여러 색 묶음은 낱말이 없고 줄 꼴이 다르다 — 바로 아래에서 따로, 2026-12-28) */
    const cc = p7.cuts.find(x => x.shade && !S.OUTFIT_COLORS.find(g => g.key === x.ocolor).multi), slotC = 'casual' + cc.cut, colRow = S.OUTFIT_COLORS.find(x => x.key === cc.ocolor), shRow = colRow.shades.find(x => x.key === cc.shade);
    for (const x of p7.cuts.filter(x => x.shade)) { const g = S.OUTFIT_COLORS.find(g => g.key === x.ocolor); if (!g.line) continue;
      const txt = fs.readFileSync(path.join(d7b, '..', 'pikachu-7', 'casual' + x.cut + '-prompt.txt'), 'utf8'), pt = C2.patternText(T2, x, x.ocolor), en = g.shades.find(q => q.key === x.shade).en;
      assert(txt.includes('Outfit colours: ' + g.line.replace(/^\s*—\s*/, '').replace('{color}', en + (pt ? (/ with /.test(en) ? ' and ' : ' with ') + pt : ''))), '여러 색 줄 = 제 line 에 shade ' + g.key + '.' + x.shade); }
    /* 2026-11-29 무늬 축 — 계획이 무늬(ostyle.pattern)를 얹었으면 같은 줄에 「<색> with <무늬>」(lib/prompt-anthro.js colorLine) */
    const patC = C2.patternText(T2, cc, cc.ocolor), withPat = en => en + (patC ? (/ with /.test(en) ? ' and ' : ' with ') + patC : '');
    { const txtC = fs.readFileSync(path.join(d7b, '..', 'pikachu-7', slotC + '-prompt.txt'), 'utf8');
      assert(txtC.includes('Outfit colours: ' + withPat(shRow.en) + ' — '), '옷 색 줄 = shade 글(+ 무늬)');
      assert(!txtC.includes(colRow.en) && !/Outfit colours:[^\n]*such as/.test(txtC), '묶음 글 · 예시 나열 없음'); }
    assert.equal(s7.slots[slotC].guide.color.key, cc.ocolor, '안내에 옷 색');
    assert.equal(s7.slots[slotC].guide.color.shade.key, cc.shade, '안내에 구체 색');
    assert(fs.readFileSync(path.join(d7, 'INDEX.md'), 'utf8').includes(shRow.ko + ' (' + shRow.en + ')'), '차례표에 구체 색');
    assert.equal(JSON.parse(fs.readFileSync(path.join(d7, slotC + '-ui.json'), 'utf8')).storage.cards['피카츄'].scenes.casual.shade, cc.shade, '저장값(기록)에 scene.shade');
    /* shade 없는 옛 계획 — 조립부가 결정적으로(같은 입력 같은 색, 그 묶음의 shade 하나). 같은 폴더를 두 벌로 짓는다 */
    { const old = p7.cuts.map(x => { const y = { ...x }; delete y.shade; return y; }), planOld = path.join(tmp, 'PLAN-7-old.json');
      fs.writeFileSync(planOld, JSON.stringify({ session: 't7', characters: [{ card: '피카츄', cuts: old }] }));
      const got = [1, 2].map(i => { const dd = path.join(tmp, 'pikachu-7-old' + i); fs.cpSync(d7, dd, { recursive: true });
        r = run('build', '--dir', dd, '--slot', slotC, '--plan', planOld); assert.equal(r.status, 0, r.stderr);
        return (/Outfit colours: ([^\n]*?) — /.exec(fs.readFileSync(path.join(dd, slotC + '-prompt.txt'), 'utf8')) || [])[1]; });
      assert.equal(got[0], got[1], '옛 계획 — 같은 입력 같은 색');
      assert(colRow.shades.some(x => withPat(x.en) === got[0]), '옛 계획 — 그 묶음의 shade 하나(+ 무늬): ' + got[0]); }
    const s7d = JSON.parse(JSON.stringify(s7b)); s7d.slots[slotC].outfit = 'a fitted dress with a short hem'; s7d.slots[slotC].why = { outfit: '옷 문장 다듬기' };
    fs.writeFileSync(path.join(d7b, 'settings.json'), JSON.stringify(s7d));
    r = run('build', '--dir', d7b); assert.equal(r.status, 1); assert(new RegExp(slotC + '.outfit — 계획의 옷 색').test(r.stderr), r.stderr);
    s7d.slots[slotC].outfit = 'a fitted ' + colRow.words[0] + ' dress with a short hem'; fs.writeFileSync(path.join(d7b, 'settings.json'), JSON.stringify(s7d));
    r = run('build', '--dir', d7b); assert.equal(r.status, 0, r.stderr);
    /* 상황 노출(2026-11-09) — 계획의 상황이 지시문 Situation 줄로 · 안내에 상황. 막혀 뺄 때만 situ none + exposure_why */
    { const sc = p7.cuts.find(x => x.situ), slotS = 'casual' + sc.cut, row = S.SITUATIONS.find(x => x.key === sc.situ);
      { const txt7 = fs.readFileSync(path.join(d7, slotS + '-prompt.txt'), 'utf8'); assert(txt7.includes('Situation: right now — ' + row.en) || (!!row.enIn && txt7.includes('Situation: right now — ' + row.enIn)), '상황 줄(실내면 물 튐 글 enIn — 2026-11-13)'); }
      assert(p7.cuts.filter(x => !x.situ).every(x => !fs.readFileSync(path.join(d7, 'casual' + x.cut + '-prompt.txt'), 'utf8').includes('Situation:')), '상황 없는 컷엔 줄 없음');
      assert.equal(s7.slots[slotS].guide.situ.key, sc.situ, '안내에 상황');
      const s7s = JSON.parse(JSON.stringify(s7)); s7s.slots[slotS].situ = 'none';
      fs.writeFileSync(path.join(d7, 'settings.json'), JSON.stringify(s7s)); r = run('build', '--dir', d7); assert.equal(r.status, 1); assert(/exposure_why/.test(r.stderr), r.stderr);
      s7s.slots[slotS].exposure_why = '안전 필터 — 시험'; fs.writeFileSync(path.join(d7, 'settings.json'), JSON.stringify(s7s)); r = run('build', '--dir', d7); assert.equal(r.status, 0, r.stderr);
      assert(!fs.readFileSync(path.join(d7, slotS + '-prompt.txt'), 'utf8').includes('Situation:'), '뺀 상황'); }
    /* 옷 자유 컷(2026-11-09 — 포켓몬은 일상컷만) — Outfit 줄이 주문, 옷 색 · 재단 줄 없음 */
    { const fc = p7.cuts.filter(x => x.ofree); assert.equal(fc.length, 2, '옷 자유 두 장');
      for (const x of fc.filter(y => !y.sfree)) { const t = fs.readFileSync(path.join(d7, 'casual' + x.cut + '-prompt.txt'), 'utf8'); assert(t.includes(S.OUTFIT_FREE) && !/^Outfit colours: /m.test(t) && !/^Cut: /m.test(t), '옷 자유 줄 ' + x.cut); } }
    /* 갈래 · 상황 자유 컷(2026-11-11) — Outfit 줄이 갈래 · 상황 주문, 옷 색 · 재단 · 상황 줄 없음, 옷 목록 끝에 우리 상황 넷 */
    { const xc = p7.cuts.filter(x => x.xfree); assert.equal(xc.length, 1, '갈래 · 상황 자유 한 장');
      const t = fs.readFileSync(path.join(d7, 'casual' + xc[0].cut + '-prompt.txt'), 'utf8');
      assert(t.includes(S.FREE_SCENE.head) && t.includes(S.FREE_SCENE.xfree) && !t.includes(S.OUTFIT_FREE) && !/^(Place|POSTURE|COMPOSITION|Outfit colours|Cut|Situation): /m.test(t), '갈래 · 상황 자유 — 자유 장면 주문');
      const sc2 = p7.cuts.filter(x => x.sfree); assert(sc2.length === 1 && sc2[0].ofree, '장면 자유 한 장(옷 자유 가운데)');
      const t2 = fs.readFileSync(path.join(d7, 'casual' + sc2[0].cut + '-prompt.txt'), 'utf8');
      assert(t2.includes(S.FREE_SCENE.head) && t2.includes(S.FREE_SCENE.sfree) && !t2.includes(S.OUTFIT_FREE) && !/^(Place|POSTURE|COMPOSITION): /m.test(t2), '장면 자유 — 자유 장면 주문');
      const cat = fs.readFileSync(path.join(d7, 'outfit-catalog.md'), 'utf8');
      assert(cat.includes('# Our exposure situations') && S.SITUATIONS.every(x => cat.includes('- ' + x.key + ' — ' + x.en)), '옷 목록에 우리 상황');
      assert(fs.readFileSync(path.join(d7, 'INDEX.md'), 'utf8').includes('일상컷 자유 장면 두 장'), '차례표 안내'); }
    /* 열 장 계획(2026-11-30 전에 짠 계획 — 11번이 없다)은 init 이 version 4 · 열한 자리, build 도 그대로 */
    { const d74 = path.join(tmp, 'pikachu-74'), plan10 = path.join(tmp, 'PLAN-10.json');
      fs.writeFileSync(plan10, JSON.stringify({ session: 't10', characters: [{ card: '피카츄', cuts: p7.cuts.slice(0, 10) }] }));
      r = run('init', '피카츄', '--dir', d74, '--plan', plan10, '--repos', repo); assert.equal(r.status, 0, r.stderr);
      const s74 = JSON.parse(fs.readFileSync(path.join(d74, 'settings.json'), 'utf8'));
      assert(s74.version === 4 && s74.slots.casual10 && !s74.slots.casual11, '열 장 계획은 열한 자리(version 4)');
      r = run('build', '--dir', d74); assert.equal(r.status, 0, r.stderr);
      assert(fs.existsSync(path.join(d74, 'casual10-prompt.txt')) && !fs.existsSync(path.join(d74, 'casual11-prompt.txt')), '열 장 계획은 casual10 까지'); }
    /* 아홉 장 settings(version 3)는 그대로 열 자리 */
    { const d73 = path.join(tmp, 'pikachu-73'); r = run('init', '피카츄', '--dir', d73, '--plan', plan7, '--repos', repo); assert.equal(r.status, 0, r.stderr);
      const s73 = JSON.parse(fs.readFileSync(path.join(d73, 'settings.json'), 'utf8')); s73.version = 3; delete s73.slots.casual10; delete s73.slots.casual11;
      fs.writeFileSync(path.join(d73, 'settings.json'), JSON.stringify(s73)); r = run('build', '--dir', d73); assert.equal(r.status, 0, r.stderr);
      assert(fs.existsSync(path.join(d73, 'casual9-prompt.txt')) && !fs.existsSync(path.join(d73, 'casual10-prompt.txt')), '열 자리 그대로'); }
    /* 일곱 장 settings(version 2)는 그대로 여덟 자리 */
    { const d72 = path.join(tmp, 'pikachu-72'); r = run('init', '피카츄', '--dir', d72, '--plan', plan7, '--repos', repo); assert.equal(r.status, 0, r.stderr);
      const s72 = JSON.parse(fs.readFileSync(path.join(d72, 'settings.json'), 'utf8')); s72.version = 2; delete s72.slots.casual8; delete s72.slots.casual9; delete s72.slots.casual10; delete s72.slots.casual11;
      for (const k of Object.keys(s72.slots)) delete s72.slots[k].situ;
      fs.writeFileSync(path.join(d72, 'settings.json'), JSON.stringify(s72)); r = run('build', '--dir', d72); assert.equal(r.status, 0, r.stderr);
      assert(fs.existsSync(path.join(d72, 'casual7-prompt.txt')) && !fs.existsSync(path.join(d72, 'casual8-prompt.txt')), '여덟 자리 그대로'); }
    /* 아홉 자리 settings(version 1)는 그대로 아홉 자리 */
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'settings.json'), 'utf8')).version, 1);
    checks += 6;
  }
  /* 실제로 넘긴 글(2026-11-03) — 그대로면 0, 고쳐 쓴 글이면 1 과 빠진 화풍 줄. 기록은 자리마다 쌓인다 */
  const lp = fs.readFileSync(path.join(dir, 'light-prompt.txt'), 'utf8'), sent = path.join(tmp, 'sent.txt');
  fs.writeFileSync(sent, lp.trimEnd());
  r = run('submitted', '--dir', dir, '--slot', 'light', '--file', sent); assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(path.join(dir, 'light-submitted.txt'), 'utf8'), lp.trimEnd(), '넘긴 글 그대로 남긴다');
  /* 경장 지시문은 칸 꼴(2026-11-11) — 화풍 줄은 「1. STYLE」 바로 아래 줄, 주제는 머리말의 「Subject:」 */
  const lpl = lp.split('\n'), styleLine = lpl[lpl.indexOf(S.CORE_FRAME.s1) + 1];
  assert(lpl.includes(S.CORE_FRAME.s1) && styleLine && styleLine.length > 200 && lp.includes('\nSubject: '), '경장 지시문의 화풍 줄 · 주제 줄');
  fs.writeFileSync(sent, lpl.filter(x => x !== styleLine).join('\n').replace('Subject:', 'Subject: anime girl,'));
  r = run('submitted', '--dir', dir, '--slot', 'light', '--file', sent); assert.equal(r.status, 1);
  const log = JSON.parse(fs.readFileSync(path.join(dir, 'submitted.json'), 'utf8')).light;
  assert.deepEqual(log.map(x => x.same), [true, false]); assert.equal(log[0].style_kept, true); assert.equal(log[1].style_kept, false);
  assert(log[1].missing.includes(styleLine) && log[1].added.some(x => /anime girl/.test(x)), '빠진 줄·더해진 줄');
  assert.equal(run('submitted', '--dir', dir, '--slot', 'light').status, 2, '--file 없으면 멈춘다');
  checks += 3;
  /* 게임 코스프레(2026-11-15) — 옛 계획의 1회차 pick 칸(2026-11-16 전 — 목록에 characters 가 없던 사본으로 짠 계획): Outfit 줄 「…」 + 같은 자리의 2회차 몫(<자리>-again-prompt.txt), 안내 · 차례표, 저장값 → 같은 지시문.
     새 계획(캐릭터를 계획기가 정한 assigned 칸)은 그대로 그리는 글 · again 파일 없음. 위의 목록 없이 짠 묶음(상황 노출 한 장)은 옛 구성 그대로 */
  {
    const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8')), G = window.AtelierGameCosplay;
    const only = Object.assign({}, LIST, { games: LIST.games.filter(g => g.key === 'overwatch').map(g => Object.assign({}, g, { characters: undefined })) });   /* 옛 사본 */
    let pc; for (let i = 0; i < 20 && !pc; i++) { try { pc = CP.planV2({ S, tree: tree1, tree2, subject: pk, entries: [], card: '피카츄', seed: 'packgc' + i, cosplay: { list: only, used: [{ game: 'overwatch', character: 'Tracer', cut: 'knit' }] } }); } catch (e) { if (!/^casual-plan/.test(e.message)) throw e; } }
    const gcut = pc.cuts.find(x => x.ofam === 'game_cosplay');
    assert(gcut && gcut.cosplay.character === '' && gcut.cosplay.again && gcut.cosplay.again.character === 'Tracer' && pc.cuts.filter(x => x.situ).length === 1 && !gcut.situ, '1회차 칸 · 2회차 몫 · 상황은 일반 컷 한 장(2026-11-16) ' + JSON.stringify(gcut && gcut.cosplay));
    const planG = path.join(tmp, 'PLAN-gc.json'), dg = path.join(tmp, 'pikachu-gc'), repoG = path.join(tmp, 'img-gc');
    fs.mkdirSync(path.join(repoG, 'records'), { recursive: true });
    fs.writeFileSync(planG, JSON.stringify({ session: 'tgc', characters: [{ card: '피카츄', cuts: pc.cuts }] }));
    r = run('init', '피카츄', '--dir', dg, '--plan', planG, '--repos', repoG); assert.equal(r.status, 0, r.stderr);
    const sg = JSON.parse(fs.readFileSync(path.join(dg, 'settings.json'), 'utf8')), slot = 'casual' + gcut.cut;
    assert(sg.slots[slot].guide.cosplay && sg.slots[slot].guide.cosplay.kind === 'pick' && sg.slots[slot].guide.cosplay.again.character === 'Tracer', '안내 cosplay');
    r = run('build', '--dir', dg); assert.equal(r.status, 0, r.stderr);
    const tg = fs.readFileSync(path.join(dg, slot + '-prompt.txt'), 'utf8'), ag = fs.readFileSync(path.join(dg, slot + '-again-prompt.txt'), 'utf8');
    assert(/\nOutfit: … \(a daring adult cosplay of one character of your choice from Overwatch — not any of these already used: Tracer;/.test(tg) && tg.includes(S.PROMPT_LINES.casualOutputCosplay), '1회차 지시문');
    assert(ag.includes('\nOutfit: a daring adult cosplay of Tracer from Overwatch — the costume') && ag.includes(G.cutText(G.cut(LIST, gcut.cosplay.again.cut), false)), '2회차 몫 지시문');
    assert.equal(fs.readdirSync(dg).filter(f => /-again-prompt\.txt$/.test(f)).length, 1, '2회차 몫은 그 자리만');
    const ug = JSON.parse(fs.readFileSync(path.join(dg, slot + '-ui.json'), 'utf8'));
    assert.deepEqual(ug.storage.cards['피카츄'].scenes.casual.cosplay, G.cosplayClean(LIST, gcut.cosplay), '저장값 scene.cosplay');
    assert.equal(ST.prompt(P, L, ST.initial(S, CT, CP, ug.storage.cards['피카츄'], tree1, pika, null, { C2, tree2, cosplay: LIST }).st, pika, appear, faces, tree1, tree2, null, LIST) + '\n', tg, '저장값 → 같은 지시문');
    const ig = fs.readFileSync(path.join(dg, 'INDEX.md'), 'utf8');
    assert(ig.includes('게임 코스프레 오버워치') && ig.includes('again-prompt.txt') && ig.includes('generation.cosplay') && ig.includes('옛 계획에만') && ig.includes('--recosplay'), '차례표 안내');
    /* 새 계획 — 계획기가 정한 캐릭터(assigned): 그 캐릭터 글 그대로, again 파일 없음, 안내 kind assigned */
    const ow = Object.assign({}, LIST, { games: LIST.games.filter(g => g.key === 'overwatch') });
    let pa; for (let i = 0; i < 20 && !pa; i++) { try { pa = CP.planV2({ S, tree: tree1, tree2, subject: pk, entries: [], card: '피카츄', seed: 'packga' + i, cosplay: { list: ow, used: [{ game: 'overwatch', character: 'Tracer', cut: 'knit' }] } }); } catch (e) { if (!/^casual-plan/.test(e.message)) throw e; } }
    const acut = pa.cuts.find(x => x.ofam === 'game_cosplay'), aname = acut.cosplay.character;
    assert(aname && aname !== 'Tracer' && !acut.cosplay.again, 'assigned 칸 ' + JSON.stringify(acut.cosplay));
    const planA = path.join(tmp, 'PLAN-ga.json'), da = path.join(tmp, 'pikachu-ga'), aslot = 'casual' + acut.cut;
    fs.writeFileSync(planA, JSON.stringify({ session: 'tga', characters: [{ card: '피카츄', cuts: pa.cuts }] }));
    r = run('init', '피카츄', '--dir', da, '--plan', planA, '--repos', repoG); assert.equal(r.status, 0, r.stderr);
    assert.equal(JSON.parse(fs.readFileSync(path.join(da, 'settings.json'), 'utf8')).slots[aslot].guide.cosplay.kind, 'assigned', '안내 kind assigned');
    r = run('build', '--dir', da); assert.equal(r.status, 0, r.stderr);
    /* 새 계획은 재단의 실제 의상 후보(cosplay.outfit — 2026-12-07 c8f0109)를 싣는다: 그 캐릭터 이름 + 「reinterpreted as <후보>」(text.variant) */
    const atxt = fs.readFileSync(path.join(da, aslot + '-prompt.txt'), 'utf8');
    assert(acut.cosplay.outfit && acut.item === acut.cosplay.outfit.key && atxt.includes('\nOutfit: a daring adult cosplay of ' + aname + ' from Overwatch, reinterpreted as ' + acut.cosplay.outfit.en + '; ')
      && atxt.includes('\nOutfit: ' + G.cosplayText(ow, acut.cosplay)) && !fs.readdirSync(da).some(f => /-again-prompt\.txt$/.test(f)), 'assigned 지시문 · again 없음 ' + JSON.stringify(acut.cosplay));
    { const ako = (G.charOf(ow, 'overwatch', aname) || {}).ko;   /* 등장인물 많은 게임도 캐릭터 한글(2026-12-01) */
      assert(fs.readFileSync(path.join(da, 'INDEX.md'), 'utf8').includes(aname + (ako ? '(' + ako + ')' : '') + '(계획기가 정함)'), '차례표 — 계획기가 정함'); }
    /* 옛 pick 묶음을 다시 짜기 — --recosplay --plan --dir: 계획 파일 · 그 자리 지시문을 다시 쓰고 옛 again 파일을 지운다 */
    const beforeG = Object.fromEntries(fs.readdirSync(dg).filter(f => /^casual\d+-prompt\.txt$/.test(f) && f !== slot + '-prompt.txt').map(f => [f, fs.readFileSync(path.join(dg, f), 'utf8')]));
    const rc = cp.spawnSync('node', [path.join(ROOT, 'tools/casual-plan.cjs'), '피카츄', '--recosplay', '--plan', planG, '--dir', dg, '--repos', repoG, '--cosplay-repos', '--no-pull'], { encoding: 'utf8' });
    assert.equal(rc.status, 0, rc.stderr + rc.stdout);
    const ng = JSON.parse(fs.readFileSync(planG, 'utf8')).characters[0].cuts.find(x => x.ofam === 'game_cosplay').cosplay, tg2 = fs.readFileSync(path.join(dg, slot + '-prompt.txt'), 'utf8');
    assert(ng.character && tg2.includes('\nOutfit: a daring adult cosplay of ' + ng.character + ' from ') && !fs.existsSync(path.join(dg, slot + '-again-prompt.txt')), '다시 짠 지시문 ' + JSON.stringify(ng));
    for (const [f, t] of Object.entries(beforeG)) assert.equal(fs.readFileSync(path.join(dg, f), 'utf8'), t, '다른 자리 그대로 ' + f);
    checks += 11;
  }
  console.log('PASS 지시문 묶음: ① 세계컷 여섯 장(1안 · 2안 light-prompt2 · GPT 주문은 둘 다와 다르게 · 머리색 칸 · 얼굴 칸 아홉 · 체형 빼기 · 고른 안 · API 차례) · ① 임의 설계 주문(light-free · 멈춤) · 열두 자리(경장 + 일상 열한 — 2026-11-30 · 열 장 계획은 열한 자리 version 4 · 상황 줄 · 상황 빼기 · 자유 장면 두 장(갈래 · 상황 · 장면) · 옷 목록의 상황 · 열 자리 version 3 · 게임 코스프레(1회차 · 2회차 몫) · 여덟 자리 version 2 그대로 · anime_25d_gloss · 체형 · 일상 몸 라인 · ① 메카 실루엣 · 타입 표현 자동 · 최근 실루엣 피함 · 바꾸면 사유) · init(고칠 칸만·안내 — 고른 길의 트리 문장·덮지 않음) · build 아홉 자리(--legacy — 고정값·저장값 = 생성기 상태·지시문 = 조립부) · 일상(계획 값 잠김·주소 길과 같음·직접 입력과 사유·장부가 읽음) · 차례표(컷마다 고른 길) · 같은 글 · 틀린 칸 · 넘긴 글 대조 — ' + checks + '가지');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
