require('./cosplay-catalog.cjs');
/* 일상컷 버전2 지시문(lib/prompt-anthro.js — treeV 2 + 표 tree2). node tests/prompt-casual-v2.cjs
   - 자세 추천 × 쓸 수 있는 장소마다, 랜덤 장면(카드 세대 · 표정 · 세부 강도)마다: 하는 일 · HAND TASK 줄 없음, POSTURE · COMPOSITION · 렌즈,
     손 줄은 본인 기준, 한글 없음, 낱말 상한
   - pkm 몫: 직업 역할 동작이면 Role 줄, 동료 묶음이면 동료 줄 · 한 마리 줄(아니면 「한 명만」), 첫 등장 무렵의 해, 포켓몬 세계
   - 버전1 기록(treeV 없음)은 버전2 표가 와도 버전1 지시문 그대로
   - 게임 코스프레(2026-11-15) — 주인공 하나 · 1회차(「…」 채우는 자리) · 2회차 글, 게임 · 캐릭터 이름, OUTPUT · WARDROBE 코스프레 줄, 옷 색 · 상황 · 원작 영향도 줄 없음, 체형 · 복근 줄 그대로 */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const ctx = { window: {} }; vm.createContext(ctx);
for (const name of ['prompt-spec', 'casual-tree', 'casual-tree-v2', 'prompt-anthro', 'prompt-lifestyle', 'game-cosplay']) vm.runInContext(fs.readFileSync('lib/' + name + '.js', 'utf8'), ctx);
const { AtelierSpec: S, AtelierPrompt: P, AtelierLifestyle: L, AtelierCasualTreeV2: C } = ctx.window;
const tree = JSON.parse(fs.readFileSync('data/casual-tree.json', 'utf8')), tree2 = JSON.parse(fs.readFileSync('data/casual-tree-v2.json', 'utf8'));
const t = C.make(tree2, tree), T = S.PROMPT_LINES;
const cards = Object.values(JSON.parse(fs.readFileSync('data/card.json', 'utf8')).cards).flat();
const base = { mech: 'Pikachu', series: 'Electric', style: S.DEFAULT_STYLE, tree, tree2, gen: 1, treeV: 2 };
const block = (s, k) => (s.split(k + ' (chosen):\n')[1] || '').split('\n\n')[0];
const OFTEN5 = S.FREE_SCENE.oftenMotifs.slice().sort((a, b) => b.en.split(' ').length - a.en.split(' ').length).slice(0, 5).map(m => m.key), KIND1 = tree2.event_kinds[0].key;
const LIMIT = 1550;   /* 2026-12-03 1450 → 1550(사용자 「포켓몬은 글자 상한을 높이기로 하고」 — 묶음 자유 장면이 1474 까지) · 2026-11-26 1400 → 1450(배경 인물 · 팔 잇기 · 뒷모습 줄 — 글은 줄이지 않고 상한을 올린다) · 2026-11-11 1200 → 1400(사용자 「상한을 늘려서 지시문을 정확하게 써줘」 — 자유 장면 주문을 줄이지 않는다). 그 전엔 game 과 같은 1200(docs/CASUAL_TREE_V2.md 4절) */
let n = 0, most = [0, ''];
function look(sc, where, card) {
  const st = Object.assign({}, base, card ? { mech: card.en, gen: card.gen } : {}, sc);
  const text = L.buildSingle(st), sb = block(text, 'SCENE'), r = C.repair(t, P.sceneV2(st), { gen: st.gen });
  assert(!/Activity:|HAND TASK|Orientation:|Framing:/.test(text), where + ' 버전1 줄');
  assert(/POSTURE: /.test(sb) && /COMPOSITION: /.test(sb) && /Lens \/ perspective: /.test(sb), where + ' 버전2 줄');
  assert(text.includes(T.bodyV2) && text.includes(T.handsV2), where + ' 몸 · 손 줄');
  assert(!/[가-힣]/.test(text), where + ' 한글');
  const u = C.use(t, r.use);
  assert.equal(sb.includes('Role: '), !!(u && u.role), where + ' 역할 줄');
  const comp = C.companionAt(t, r.place);
  assert.equal(text.includes(T.figureCompanion), comp, where + ' 동료 한 마리 줄');
  /* 2026-11-23 — 일상컷은 figureCasual(작고 흐린 배경 인물은 되고 포켓몬 · 동물 없음), 포켓몬이 사는 장소(animals)는 figurePokemon(배경에만), 동료 묶음은 figureCompanion */
  const pkmHere = !!(C.animalsAt && C.animalsAt(t, r.place));
  assert.equal(text.includes(T.figureCasual), !comp && !pkmHere, where + ' 주인공 하나 줄(포켓몬 없음)');
  assert.equal(text.includes(T.figurePokemon), !comp && pkmHere, where + ' 포켓몬은 배경에만 줄');
  assert(!text.includes(T.figure), where + ' 카드 그림의 한 명만 줄은 일상컷에 안 쓴다');
  assert.equal(sb.includes(T.casualCompanionV2), comp, where + ' 동료 장면 줄');
  assert.equal(text.includes(T.casualWorld) || text.includes(T.casualWorldPokemon), r.era === 'in_pokemon', where + ' 포켓몬 세계');   /* 포켓몬이 사는 장소는 casualWorldPokemon(2026-11-23) */
  if (r.era === 'in_pokemon') assert.equal(text.includes(T.casualWorldPokemon), !!(C.animalsAt && C.animalsAt(t, r.place)), where + ' 포켓몬 세계 — 포켓몬이 사는 장소만 배경 포켓몬');
  if (r.era === 'release') assert(text.includes(String(tree.gen_years[String(st.gen)])), where + ' 첫 등장의 해');
  const f = C.frame(t, r.frame);
  assert.equal(text.includes('\n\nCROP: '), !!f.close, where + ' 가까운 컷 CROP');
  const body = t.v2.body.find(b => b.key === r.body), head = t.v2.head.find(h => h.key === r.head);
  assert.equal(text.includes('LOOK-BACK:'), !!(body.far && head.look_back), where + ' 돌아보기');
  for (const side of ['right', 'left']) if (r[side]) assert(sb.includes(side.toUpperCase() + ' HAND: her own ' + side) || sb.includes('BOTH HANDS:'), where + ' ' + side + ' 손 본인 기준');
  if (u) assert(sb.includes('PROP: with ' + (u.hands === 'both' ? 'both hands' : 'her own ' + (r.right === 'prop' ? 'right' : 'left') + ' hand')), where + ' PROP');
  const w = P.words(text);
  assert(w <= LIMIT, where + ' ' + w + ' 낱말');
  if (w > most[0]) most = [w, where];
  n++;
  return text;
}
/* 1. 자세 추천 × 쓸 수 있는 장소(장소마다 그 시대 하나) — 2026-11-12 다 돌지 않고 추천마다 · 장소마다 한 번은 + 열 쌍에 하나(이천여 쌍이 1분 걸렸다) */
/*   옷에 기대는 손(옷깃 collar · 끈 strap · 주머니 pocket — outfit_features)의 추천은 그 특징이 기본인 의상 계열에서 본다(2026-11-23 collar_waist 는 깃 옷 —
     everyday 기본엔 깃이 없어 work 에서). 특징이 필요 없거나 everyday 가 가진 추천은 그대로 everyday */
/* 옷 특징 — 손 자세가 바라는 것 + 그 추천의 자세에서 되는 소품 동작이 모두 바라는 것(2026-11-25 — 공기매트는 수영복 swimsuit) */
const useNeed = pr => { if (!pr.prop_kind) return []; const us = tree2.prop_uses.filter(u => u.kind === pr.prop_kind && u.postures.includes(pr.posture) && u.frames.includes(pr.frame)); return us.length && us.every(u => u.outfit && u.outfit === us[0].outfit) ? [us[0].outfit] : []; };
const OF = tree2.outfit_features.defaults, needOf = pr => ['right', 'left'].map(s => (tree2.hands.find(h => h.key === pr[s]) || {}).outfit).filter(Boolean).concat((tree2.legs.find(l => l.key === pr.legs) || {}).outfit || [], useNeed(pr), (tree2.postures.find(p => p.key === pr.posture) || {}).outfit ? [tree2.postures.find(p => p.key === pr.posture).outfit] : []);
const famOf = pr => { const need = needOf(pr); return ['everyday'].concat(Object.keys(OF)).find(f => need.every(x => OF[f].includes(x))) || 'everyday'; };
/* 계열 기본엔 없고 옷마다 붙는 특징(스타킹 legwear · 하이힐 heels — 2026-11-27)은 그 특징을 가진 옷 하나로 본다 */
const itemOf = pr => { const need = needOf(pr), f = famOf(pr); if (need.every(x => OF[f].includes(x))) return ''; const it = tree.outfits.flatMap(o => o.items.map(i => [o.key, i.key])).find(([o, i]) => need.every(x => C.features(t, o, i).includes(x))); return it || ''; };
const seenPr = new Set(), seenPl = new Set(); let pairs = 0;
for (const pr of tree2.presets) { const fi = itemOf(pr), ofam = fi ? fi[0] : famOf(pr), item = fi ? fi[1] : undefined; for (const pl of C.allPlaces(t)) {
  const era = pl.eras.includes('now') ? 'now' : pl.eras[0];
  if (!C.presetOk(t, { era, place: pl.key, ofam, item }, pr.key)) continue;
  if (seenPr.has(pr.key) && seenPl.has(pl.key) && pairs++ % 10) continue;
  seenPr.add(pr.key); seenPl.add(pl.key);
  look(C.repair(t, C.applyPreset(t, { treeV: 2, era, place: pl.key, ofam, item }, pr.key)), pr.key + ' @ ' + pl.key + (ofam === 'everyday' ? '' : ' · ' + ofam));
} }
assert(n > 200 && seenPr.size === tree2.presets.length, '추천 × 장소 ' + n + ' · 추천 ' + seenPr.size + '/' + tree2.presets.length + ' — 빠진 것 ' + tree2.presets.filter(p => !seenPr.has(p.key)).map(p => p.key).join(' '));
/* 2. 랜덤 — 카드 세대 · 표정 · 세부 강도 다섯을 다 얹어 가장 긴 것 */
let s = 9, xf = 0; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const exprs = S.EXPRESSION_OPTIONS.map(x => Array.isArray(x) ? x[0] : x.key || x).filter(Boolean);
for (let i = 0; i < 150; i++) {
  const card = cards[i % cards.length], sc = C.random(t, {}, { gen: card.gen }, rnd);
  const axes = {}; (S.LOCAL_AXES || []).forEach(k => { const o = S.ADVANCED_OPTIONS[k] || []; if (o.length) axes[k] = o[o.length - 1]; });
  look(Object.assign(sc, { expr: exprs[i % exprs.length], axes, scene: i % 4 ? '' : 'late afternoon light through the window', ofeat: i % 5 ? [] : ['glasses'] }), '랜덤 ' + i, card);
  /* 자유 장면(2026-11-11 — 갈래 · 상황 자유 · 장면 자유) — SCENE 이 주문, 우리 장소 · 자세 · 구도 · 손 · 크롭 · 시대 줄 없음, 얼굴 · 화풍 · 인체 칸 그대로 */
  if (!(tree.outfits.find(f => f.key === sc.ofam) || {}).costume) {   /* 코스튬 컷(포켓몬 코스튬 · 게임 코스프레)은 자유 장면이 안 된다 */
    const fr = Object.assign({}, base, { mech: card.en, gen: card.gen }, sc, i % 2 ? { xfree: true } : { sfree: true, ofree: true }, i % 3 ? {} : { often: OFTEN5, evkind: i % 6 ? '' : KIND1 }), tf = L.buildSingle(fr), F = S.FREE_SCENE;   /* 자주 쓴 것 줄 · 사건 종류(2026-12-03) — 가장 긴 다섯으로 상한 안 */
    assert(tf.includes(F.head) && tf.includes(F.avoid) && tf.includes(i % 2 ? F.xfree : F.sfree) && !tf.includes(i % 2 ? F.sfree : F.xfree) && tf.includes(F.keep) && tf.includes(F.end), '랜덤 ' + i + ' 자유 주문');
    assert(!/^(Place|POSTURE|COMPOSITION|Lens \/ perspective|RIGHT HAND|LEFT HAND|BOTH HANDS|PROP|GAZE|Outfit|Outfit colours|Cut|Situation|action_level|separates_preference): /m.test(tf) && !/\n\n(CROP|WORLD|LOOK-BACK): /.test(tf) && !tf.includes(S.OUTFIT_FREE), '랜덤 ' + i + ' 자유 — 우리 장면 줄 없음');
    assert(/\n\nFACE: /.test(tf) && /\n\nBODY TYPE: /.test(tf) && /\n\nSTYLE: /.test(tf) && tf.includes(T.anatomy) && tf.includes(T.bodyV2) && tf.includes(T.handsV2) && tf.includes(T.figureCasual) && !tf.includes(T.figure) && /^skin_exposure: /m.test(tf), '랜덤 ' + i + ' 자유 — 얼굴 · 화풍 · 인체 · 노출 강도 그대로(한 명 줄은 일상컷 figureCasual — 2026-11-23)');
    if (fr.expr) assert(/^EXPRESSION: /m.test(tf), '랜덤 ' + i + ' 자유 — 표정');
    if (fr.often) assert(tf.includes(F.avoid + '\n' + 'Used often lately in this atelier — pick something else: '), '랜덤 ' + i + ' 자유 — 자주 쓴 것 줄은 avoid 바로 뒤');
    assert(!/[가-힣]/.test(tf) && P.words(tf) <= LIMIT, '랜덤 ' + i + ' 자유 ' + P.words(tf));
    xf++;
  }
}
/* 3. pkm 고정 사례 */
const job = C.repair(t, { treeV: 2, era: 'in_pokemon', place: 'work_lab', ofam: 'work', posture: 'stand', support: 'none', frame: 'waist_up', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'prop', left: 'prop', use: 'job_lab_maps' });
assert.equal(job.use, 'job_lab_maps');
let tx = look(job, '연구소 지도');
assert(block(tx, 'SCENE').includes('Role: she is at work here as a Pokémon research coordinator.') && block(tx, 'SCENE').includes('spreads a habitat map flat across the desk'), tx);
const pet = C.repair(t, C.applyPreset(t, { treeV: 2, era: 'in_pokemon', place: 'partner_yard', ofam: 'everyday' }, 'kneel_pet'));
tx = look(pet, '동료 쓰다듬기');
assert(block(tx, 'SCENE').includes("hand rests gently on her companion's head") && tx.includes('exactly one Pokémon companion'), tx);
tx = look(C.repair(t, { treeV: 2, era: 'release', place: 'home_living', ofam: 'everyday' }), '첫 등장 무렵', { en: 'Mew', gen: 1 });
assert(tx.includes('around 1996'), '1세대 1996');
/* 4. 버전1 기록은 버전1 지시문 — 버전2 표가 와도 */
const v1 = L.buildSingle({ ...base, treeV: undefined, era: 'now', place: 'home_living', act: tree.activities.find(a => (a.places || []).includes('home_living')).key, ofam: 'everyday' });
assert(/Activity: /.test(v1) && !/POSTURE: /.test(v1) && v1.includes(T.handsCasual), '버전1 기록');
/* 포켓몬 코스튬(2026-11-01) — 옷 문장의 {costume} 이 그 종의 영어 이름 · 색 · 특징으로 채워지고, OUTPUT · WARDROBE 줄이 바뀌고, 「장신구로만」 축 줄은 빠진다 */
{
  const ap = JSON.parse(fs.readFileSync('data/source-appearance.json', 'utf8')).entries['25'];
  const sc = { era: 'now', place: 'stage_convention', ofam: 'pokemon_costume', item: 'pc_bodysuit', posture: 'stand', support: 'none', frame: 'three_quarter', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'hip', left: 'natural', aspect: '2:3',
    axes: { overall_intensity: 'strong', skin_exposure: 'bold', source_influence: 'subtle' } };
  const text = L.buildSingle(Object.assign({}, base, { sourceName: 'Pikachu', sourceAppearance: ap }, sc)), sb = block(text, 'SCENE');
  assert(/Outfit: a daring adult costume version of Pikachu itself — yellow/.test(sb) && sb.includes(ap.features[0].detail) && sb.includes('never painted on her own skin') && sb.includes('high-cut bodysuit'), '코스튬 옷 문장 ' + sb);
  assert(text.includes(T.casualOutputCostume) && text.includes(T.casualWardrobeCostume) && !text.includes(T.casualOutputV2) && !text.includes(T.casualWardrobe) && !sb.includes('source_influence:'), '코스튬 OUTPUT · WARDROBE · 축 줄');
  const hw = L.buildSingle(Object.assign({}, base, sc, { place: 'night_club', ofam: 'halloween', item: 'hw_vampire' }));
  assert(hw.includes(T.casualOutputV2) && block(hw, 'SCENE').includes('source_influence: subtle'), '할로윈은 보통 옷 줄');
  n += 2;
}
/* 게임 코스프레(2026-11-15) — 목록의 글에 게임 · 캐릭터 이름 · 재단(옷 칸 gc_<재단>), 코스프레 OUTPUT · WARDROBE, 색 · 상황 · 원작 영향도 줄 없음 */
{
  const G = ctx.window.AtelierGameCosplay, list = JSON.parse(fs.readFileSync('data/game-cosplay.json', 'utf8'));
  const sc = { era: 'now', place: 'arcade_hall', ofam: 'game_cosplay', item: 'gc_bodysuit', ocolor: 'red', situ: 'wind', posture: 'stand', support: 'none', frame: 'three_quarter', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'hip', left: 'natural', aspect: '2:3',
    axes: { overall_intensity: 'strong', skin_exposure: 'bold', source_influence: 'subtle' } };
  const run = (cos, extra) => { const text = L.buildSingle(Object.assign({}, base, { cosplayList: list }, sc, { cosplay: cos }, extra || {})); return { text, sb: block(text, 'SCENE') }; };
  const fixed = run({ game: 'legend_of_zelda', character: 'Link', cut: 'mini_dress', round: 1 });   /* 옷 칸(gc_bodysuit)이 재단을 정한다 */
  assert(fixed.sb.includes('Outfit: a daring adult cosplay of Link from The Legend of Zelda — Link\'s outfit — a green belted tunic') && fixed.sb.includes('cut as a high-cut bodysuit'), '주인공 하나 ' + fixed.sb);
  assert(fixed.text.includes(T.casualOutputCosplay) && fixed.text.includes(T.casualWardrobeCosplay) && !fixed.text.includes(T.casualOutputV2) && !fixed.text.includes(T.casualWardrobe) && !fixed.text.includes(T.casualOutputCostume), '코스프레 OUTPUT · WARDROBE');
  assert(!/Outfit colours:|Situation:|source_influence:/.test(fixed.sb) && !/accessories and objects around her|her source belongs in accessories/.test(fixed.text), '색 · 상황 · 원작 영향도 · 「장신구로만」 줄 없음');
  assert(/\n\nBODY TYPE: /.test(fixed.text) && fixed.text.includes(T.figureCasual) && !fixed.text.includes(T.figure) && fixed.text.includes(T.bodyV2) && /^skin_exposure: bold/m.test(fixed.sb), '체형 · 인체 · 노출 줄 그대로(한 명 줄은 일상컷 figureCasual — 2026-11-23)');
  const abs = Object.keys((T.abs || {}).by || {})[0];
  if (abs) assert(run({ game: 'legend_of_zelda', character: 'Link', cut: 'bodysuit' }, { mech: abs }).text.includes(T.abs[T.abs.by[abs]]), '복근 줄 그대로');
  /* 2026-11-16 — 등장인물 많은 게임 1회차도 계획기가 정한 캐릭터(text.assigned). 옛 계획의 pick 칸(character 빈 칸)은 지시문 그대로 */
  const assigned = run({ game: 'overwatch', character: 'Kiriko', cut: 'bodysuit', round: 1 });
  assert(assigned.sb.includes('Outfit: ' + list.text.assigned.replace('{character}', 'Kiriko').replace('{game}', 'Overwatch').replace('{cut}', 'cut as a high-cut bodysuit')) && assigned.text.includes(T.casualOutputCosplay) && !assigned.sb.includes('…'), '1회차 assigned ' + assigned.sb);
  const pick = run({ game: 'overwatch', character: '', cut: 'bodysuit', round: 1, used: ['Tracer', 'Mercy'] });
  assert(/^Outfit: … \(a daring adult cosplay of one character of your choice from Overwatch — not any of these already used: Tracer, Mercy; write the character's name first/m.test(pick.sb), '옛 1회차 pick 칸 그대로 ' + pick.sb);
  assert(run({ game: 'overwatch', character: '', cut: 'bodysuit', round: 1 }).sb.includes('already used: none yet;'), '1회차 — 쓴 캐릭터 없음');
  const again = run({ game: 'overwatch', character: 'Mercy', cut: 'bodysuit', round: 2 });
  assert(again.sb.includes('Outfit: a daring adult cosplay of Mercy from Overwatch — the costume\'s recognisable colours and parts, cut as a high-cut bodysuit'), '2회차 ' + again.sb);
  const fallback = run(undefined);   /* 게임을 안 고른 장면(랜덤 · 손으로 계열만) — 트리의 옷 글 */
  assert(fallback.sb.includes('Outfit: a daring adult cosplay of a video-game character, cut as a high-cut bodysuit') && fallback.text.includes(T.casualOutputCosplay), '게임 없음 — 옷 칸 글');
  for (const x of [fixed, assigned, pick, again]) assert(!/[가-힣]/.test(x.text) && P.words(x.text) <= LIMIT, '한글 · 낱말 ' + P.words(x.text));
  /* 버전1 장면도 같은 글 */
  const v1c = L.buildSingle({ ...base, treeV: undefined, cosplayList: list, era: 'now', place: 'arcade_hall', act: tree.activities.find(a => (a.places || []).includes('arcade_hall') || (a.places || []).includes('@arcade')).key, ofam: 'game_cosplay', item: 'gc_idol', cosplay: { game: 'super_mario_bros', character: 'Mario', cut: 'idol', round: 1 } });
  assert(v1c.includes('Outfit: a daring adult cosplay of Mario from Super Mario Bros.') && v1c.includes(T.casualOutputCosplay) && v1c.includes(T.casualWardrobeCosplay), '버전1 게임 코스프레');
  assert.equal(G.cosplayText(list, { game: 'super_mario_bros', cut: 'idol' }), 'a daring adult cosplay of Mario from Super Mario Bros. — ' + list.games[0].outfit + ', cut as a stage idol outfit — a cropped jacket and a pleated mini skirt');
  n += 6;
}
/* 애니 · 만화 코스프레 · 수위 낮춤 · 덮는 재단 어른 글 · 상징 소품(2026-12-01) — 목록 둘(withAnime). 어른: en_adult · 상황 줄 받음 · 애니 OUTPUT,
   수위 낮춤: text.modest(modest_text) · en · Cut · 상황 · 노출 · 강도 줄 없음 · Modest OUTPUT · WARDROBE. 모든 코스프레 컷에 Signature item 줄 */
{
  const G = ctx.window.AtelierGameCosplay, gl = JSON.parse(fs.readFileSync('data/game-cosplay.json', 'utf8')), al = JSON.parse(fs.readFileSync('data/anime-cosplay.json', 'utf8'));
  const list = G.withAnime(gl, al), street = G.cut(list, 'street');
  const sc = { era: 'now', place: 'arcade_hall', ofam: 'game_cosplay', posture: 'stand', support: 'none', frame: 'three_quarter', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'hip', left: 'natural', aspect: '2:3',
    expose: ['deep V neckline', 'side cutouts'], axes: { overall_intensity: 'strong', skin_exposure: 'bold', source_influence: 'subtle' } };
  const run = (cos, extra) => { const text = L.buildSingle(Object.assign({}, base, { cosplayList: list }, sc, { cosplay: cos, item: G.itemOf(list, cos) }, extra || {})); return { text, sb: block(text, 'SCENE') }; };
  const modestChar = al.games.flatMap(w => w.characters.map(c => ({ w, c }))).find(x => x.w.key === 'evangelion'), adultAnime = al.games.flatMap(w => w.characters.map(c => ({ w, c }))).find(x => !x.c.modest && x.c.female);
  assert(street.en_adult && street.en_adult !== street.en, '덮는 재단 street 의 en_adult');
  const ad = run({ game: adultAnime.w.key, character: adultAnime.c.name, cut: 'street', round: 1, source: 'anime' });
  assert(ad.sb.includes(street.en_adult) && !ad.sb.includes(street.en) && ad.text.includes(T.casualOutputCosplayAnime) && ad.text.includes(T.casualWardrobeCosplayAnime) && !ad.text.includes(T.casualOutputCosplay), '어른 + street → en_adult · 애니 OUTPUT ' + ad.sb);
  const md = run({ game: modestChar.w.key, character: modestChar.c.name, cut: 'street', round: 1, source: 'anime' });
  assert(md.sb.includes(street.en_adult) && !md.sb.includes(al.modest_text) && md.sb.includes('a daring adult cosplay of ' + modestChar.c.name), '기존 제한 캐릭터도 일반 프롬프트');
  assert(md.text.includes(T.casualOutputCosplayAnime) && /^skin_exposure: bold/m.test(md.sb), '애니 일반 출력 · 노출 축 유지');
  assert(/^Cut: /m.test(ad.sb) && /^skin_exposure: bold/m.test(ad.sb), '어른 — Cut · 노출 줄 그대로');
  /* 상황 — 어른 코스프레 컷은 받고, 수위 낮춤은 안 받는다(옷 글에 맞는 상황 — strap 은 crop · top · bralette) */
  assert(/^Situation: right now/m.test(run({ game: adultAnime.w.key, character: adultAnime.c.name, cut: 'street', round: 1 }, { situ: 'strap' }).sb), '어른 코스프레 — 상황 줄');
  assert(/^Situation:/m.test(run({ game: modestChar.w.key, character: modestChar.c.name, cut: 'street', round: 1 }, { situ: 'strap' }).sb), '해제된 캐릭터도 상황 줄 유지');
  /* 상징 소품 — 게임 · 애니 · 수위 낮춤 · 주인공 하나 게임 모두, Outfit 줄 바로 뒤 */
  const fx = run({ game: 'legend_of_zelda', character: 'Link', cut: 'bikini', round: 1 });
  for (const [x, nm] of [[ad, adultAnime.c.name], [md, modestChar.c.name], [fx, 'Link']]) {
    const ls = x.sb.split('\n'), i = ls.findIndex(l => /^Outfit: /.test(l));
    assert(i >= 0 && ls[i + 1] === T.casualCosplaySignature.replace('{character}', nm), '상징 소품 줄 ' + ls[i + 1]);
  }
  assert(fx.text.includes(T.casualOutputCosplay) && !G.isModest(list, { game: 'fate_grand_order', character: 'Scathach' }) && !G.isModest(list, { game: 'fate_grand_order', character: 'Tohsaka Rin' }), '게임 목록도 제한 없음(토오사카 린)');
  for (const x of [ad, md, fx]) assert(!/[가-힣]/.test(x.text) && P.words(x.text) <= LIMIT, '한글 · 낱말 ' + P.words(x.text));
  n += 3;
}
/* 옷 색 구체 색(shade, 2026-11-16) — Outfit colours 줄은 묶음 글(「… and …」) 대신 shade 의 en 하나. shade 없는 옛 장면은 카드 · 묶음으로 결정적(머리 hue 피함),
   색 고정 옷(옷 문장이 그 묶음 색을 정함)은 묶음 글 그대로, 코스튬 · 게임 코스프레 · 옷 자유엔 줄 없음 */
{
  const sc0 = { era: 'now', place: 'cafe', ofam: 'everyday', posture: 'stand', frame: 'knee_up', body: 'front_3q', head: 'with_body', camera: 'eye', expr: '' };
  const line = (sc, extra) => (/^Outfit colours: (.*?) — her own colour choice/m.exec(block(L.buildSingle(Object.assign({}, base, extra || {}, sc)), 'SCENE')) || [])[1];
  /* 여러 색 묶음(2026-12-07) — 줄은 묶음 line(앞 「 — 」 뗌, {color} 자리에 shade en) */
  const want = (g, x) => g.line ? g.line.replace(/^\s*—\s*/, '').replace('{color}', x.en) : x.en;
  for (const g of S.OUTFIT_COLORS) {
    if (g.multi) assert(g.shades.length >= 5 && g.shades.length <= 8 && g.line && g.line.includes('{color}') && !g.words.length, g.key + ' 여러 색 묶음 칸');
    else assert(g.shades.length >= 4 && g.shades.length <= 6, g.key + ' shade 넷 ~ 여섯');   /* 여섯 — 2026-11-29 메탈릭 · 네온 · 더스티 · 딥 다크 */
    for (const x of g.shades) {
      assert(x.key && x.ko && x.en && x.hue, g.key + ' shade 칸');
      if (g.multi) {
        assert(Array.isArray(x.hues) && x.hues[0] === x.hue && x.hues.every(h => S.HAIR_HUES.some(r => r[0] === h)), x.key + ' hues — 첫 갈래가 hue, 표의 갈래만');
        const lead = g.line.replace(/^\s*—\s*/, '').split('{color}')[0].replace(/^in\s+/, '').replace(/[,\s]+$/, '').trim();
        assert(!lead || !x.en.includes(lead), x.key + ' 같은 말 두 번 없음: ' + lead);
      } else {
        assert(!/\bsuch as\b|,| and | or /.test(x.en), x.key + ' 색 하나만: ' + x.en);
        assert(g.words.some(w => new RegExp('\\b' + w + '\\b').test(x.en)), x.key + ' 묶음 낱말(옷 직접 쓰기 검사)');
      }
      assert.equal(line({ ...sc0, ocolor: g.key, shade: x.key }), want(g, x), x.key + ' 줄');
      n++;
    }
    const a = line({ ...sc0, ocolor: g.key }, { mech: '피카츄', cardColor: 'yellow' }), b = line({ ...sc0, ocolor: g.key }, { mech: '피카츄', cardColor: 'yellow' });
    assert.equal(a, b, g.key + ' 옛 장면 — 같은 입력 같은 색');
    assert(g.shades.some(x => want(g, x) === a) && a !== g.en, g.key + ' 옛 장면 — 그 묶음의 shade: ' + a);
    assert.equal(line({ ...sc0, ocolor: g.key, shade: 'nope' }, { mech: '피카츄', cardColor: 'yellow' }), a, g.key + ' 없는 열쇠 = 자동');
  }
  const keys = S.OUTFIT_COLORS.flatMap(g => g.shades.map(x => x.key));
  assert.equal(new Set(keys).size, keys.length, 'shade 열쇠 겹침 없음');
  /* 옛 장면 — 카드마다 고르게 퍼진다(한 묶음 안) */
  const spread = new Set(cards.slice(0, 200).map(c => line({ ...sc0, ocolor: 'blue' }, { mech: c.name, cardColor: c.color })));
  assert.equal(spread.size, S.OUTFIT_COLORS.find(g => g.key === 'blue').shades.length, '옛 장면 — 카드마다 다른 shade');
  assert.equal(P.hueOfHair('soft cherry-blossom pink'), 'pink'); assert.equal(P.hueOfHair('silver-white'), 'white'); assert.equal(P.hueOfHair('???'), '');
  /* 색 고정 옷 — 옷 문장의 묶음 색 그대로(묶음 글) */
  const fixedIt = (() => { for (const f of tree.outfits) for (const it of f.items || []) { const g = S.OUTFIT_COLORS.find(c => c.words.some(w => new RegExp('\\b' + w + '\\b').test(String(it.en).toLowerCase()))); if (g && !f.costume) return { f, it, g }; } })();
  if (fixedIt) {
    const txt = L.buildSingle(Object.assign({}, base, { ...sc0, ofam: fixedIt.f.key, item: fixedIt.it.key, ocolor: fixedIt.g.key }));
    const got = (/^Outfit colours: (.*?) — /m.exec(block(txt, 'SCENE')) || [])[1];
    if (got) assert.equal(got, fixedIt.g.en, '색 고정 옷 — 묶음 글 ' + fixedIt.it.key);
  }
  /* 여러 색 묶음(2026-12-07) — (a) line 글 · (b) hues 에 머리 갈래가 든 shade 는 shade 없는 장면에서 피한다 · (c) 색 고정 옷엔 줄 없음 */
  {
    assert.equal(line({ ...sc0, ocolor: 'twotone', shade: 'navy_white' }), 'in two clearly contrasting colours, navy blue and crisp white, each on its own piece or panel; both colours read clearly at first glance', '투톤 줄');
    assert.equal(line({ ...sc0, ocolor: 'pop', shade: 'white_red' }), 'mostly crisp white with one bright cherry-red piece or trim; the single accent piece stands out clearly at first glance', '포인트 줄');
    for (const g of S.OUTFIT_COLORS.filter(x => x.multi)) for (const c of cards.slice(0, 60)) {
      const r = P.outfitShade({ ocolor: g.key, cut: 3 }, { mech: c.name, world: '', cardColor: 'x', faceDesign: { hair_color: 'deep cobalt blue' } }, '');
      if (g.shades.some(x => !(x.hues || [x.hue]).includes('blue'))) assert(!(r.hues || [r.hue]).includes('blue'), g.key + ' 파란 머리 — hues 에 blue 든 shade 피함: ' + r.key);
    }
    const red = tree.outfits.flatMap(f => f.costume ? [] : (f.items || []).map(it => ({ f, it }))).find(({ it }) => S.OUTFIT_COLORS.some(c => c.words.some(w => new RegExp('\\b' + w + '\\b').test(String(it.en).toLowerCase()))));
    assert(red, '색 고정 옷이 트리에 있다');
    for (const k of ['twotone', 'block']) for (const shade of ['', S.OUTFIT_COLORS.find(g => g.key === k).shades[0].key])
      assert(!/Outfit colours:/.test(L.buildSingle(Object.assign({}, base, { ...sc0, ofam: red.f.key, item: red.it.key, ocolor: k, shade }))), k + ' 색 고정 옷(' + red.it.key + ') — 여러 색 줄 없음');
    n += 3;
  }
  /* 코스튬 · 옷 자유 — 줄 없음 */
  assert(!/Outfit colours:/.test(L.buildSingle(Object.assign({}, base, { ...sc0, ofam: 'pokemon_costume', ocolor: 'red', shade: 'cherry' }))), '코스튬 — 옷 색 줄 없음');
  assert(!/Outfit colours:/.test(L.buildSingle(Object.assign({}, base, { ...sc0, ofree: true, ocolor: 'red', shade: 'cherry' }))), '옷 자유 — 옷 색 줄 없음');
}
assert(xf > 100, '자유 장면 ' + xf);
/* 놀이터(k_kids, 2026-11-25) — 노출 축을 많이(bold)로 줘도 드러내는 노출 글 · 상황 노출이 없고, 빈 놀이터(2026-12-03 — 전엔 배경 아이들) · 덮인 옷 줄이 실린다 */
for (const era of ['now', 'release']) {
  const txt = L.buildSingle(Object.assign({}, base, { era, place: 'playground', ofam: 'everyday', situ: 'wet', axes: { skin_exposure: 'bold' }, posture: 'swing_sit', frame: 'full_body' }));
  assert(/the playground is empty around her; no children or other people anywhere/.test(txt) && /fully non-revealing/.test(txt), era + ' 놀이터 빈 곳(2026-12-03 — 배경 아이들 없음) · 덮인 옷 줄');
  assert(!/most revealing|natural cleavage|more scene-appropriate shoulder|skin clearly showing|Situation: right now/i.test(txt), era + ' 놀이터 노출 글\n' + txt);
}

/* 기질(2026-12-03, lib/temper.js · data/temper.json — 네 공방 같은 사본) — 표가 맞고, 반응이 손 · 시선 · 표정 줄을 대신하고(덧붙이지 않는다), 기질이 없거나 다른 캐릭터면 글자 하나 안 바뀐다 */
let tmN = 0;
{
  vm.runInContext(fs.readFileSync('lib/temper.js', 'utf8'), ctx);
  const TM = ctx.window.AtelierTemper, TB = JSON.parse(fs.readFileSync('data/temper.json', 'utf8'));
  /* 표 */
  const B = Object.keys(TB.base), SE = Object.keys(TB.second), FAM = Object.keys(TB.families), EXS = Object.keys(tree2.expressions);
  assert.equal(B.length, 12, 'base 열두'); assert.equal(SE.length, 15, 'second 열다섯');
  assert.deepEqual(B, ['shy', 'bold', 'calm', 'cheerful', 'haughty', 'gentle', 'mischievous', 'curious', 'drowsy', 'fiery', 'aloof', 'earnest'], 'base 열쇠');
  assert.deepEqual(SE, ['glutton', 'elegant', 'defiant', 'sulky', 'nimble', 'wary', 'bravado', 'frugal', 'charming', 'tenacious', 'clumsy', 'tidy', 'collector', 'timid', 'caring'], 'second 열쇠');
  for (const k of B.concat(SE)) { const v = TB.base[k] || TB.second[k]; assert(/[가-힣]/.test(v.ko) && v.word && !/[가-힣]/.test(v.word + v.photo), '낱말 ' + k); }
  assert.deepEqual(FAM.filter(f => TB.families[f].kinds).flatMap(f => TB.families[f].kinds).sort(), tree2.event_kinds.map(k => k.key).sort(), '사건 종류 열다섯이 다섯 갈래에 하나씩');
  assert(TB.hands.v.concat(TB.hands.idle).every(h => tree2.hands.some(x => x.key === h)), '손 열쇠');
  assert(TB.places.familiar.concat(TB.places.stranger).every(k => Object.values(tree2.places).some(l => l.includes(k))), '장소 종류 열쇠');
  TB.strip.forEach(x => new RegExp(x, 'gi'));
  const ids = new Set(), TAGS = ['stand', 'sit', 'lie', 'float', 'upright', 'rest', 'surface', 'lean', 'close', 'profile', 'back', 'both', 'v', 'event', 'busy', 'mouth', 'quiet', 'perp', 'person', 'crowd', 'work', 'hold', 'face_hand'];
  assert(TB.rate && TB.rate.casual === 0.7 && !Object.keys(TB.rate.by_situation || {}).length, '반응 몫 0.7 · 자리마다 따로 없음(사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」)');
  for (const k of ['strip', 'strip_scene', 'strip_gaze']) TB[k].forEach(x => new RegExp(x, 'gi')); new RegExp(TB.strip_gaze_when); TB.event_rules.forEach(x => new RegExp(x.rx));
  for (const r of TB.rows) {
    const w = '기질 행 ' + r.id;
    assert(!ids.has(r.id), w + ' 겹침'); ids.add(r.id);
    assert(TB.base[r.trait] || TB.second[r.trait], w + ' 기질');
    assert(FAM.includes(r.sit) || ['accent', 'gap', 'ev', 'any', 'face'].includes(r.sit), w + ' 자리');
    (r.needs || []).concat(r.forbid || []).forEach(x => assert(TAGS.includes(x), w + ' 꼴 열쇠 ' + x));   /* 2판 — needs · forbid 는 cutTags 의 꼴만 */
    assert(!r.expr || EXS.includes(r.expr), w + ' 표정 ' + r.expr);
    assert(/[가-힣]/.test(r.ko) && !/[가-힣]/.test(r.en) && !/\b(but|yet)\b/i.test(r.en) && !/[.]$/.test(r.en), w + ' 글(but · yet 없음)');
    if (/^world\./.test(r.sit)) { assert(r.en.includes('{held}') && r.grip && r.replaces.includes('pose'), w + ' 세계컷'); continue; }
    const ph = (r.en.includes('{hand}') ? 1 : 0) + (r.en.includes('{other}') ? 1 : 0);
    assert(ph === r.hands || (r.hands === 2 && ph === 0 && /\bboth (hands|arms)\b/.test(r.en)), w + ' 손 수 ' + r.hands);
    if (!r.hands) assert(!/\b(hands?|arms?|fists?|fingers?|fingertips?|palms?|wrists?|thumbs?|forearms?|knuckles|elbows?)\b/.test(r.en), w + ' 몸만 된 행에 손 말');
    if (r.sit === 'camera' && r.keepV) assert(/V sign/.test(r.en) && r.en.includes('two fingers clearly up') && (r.needs || []).includes('v'), w + ' 브이');
    if (r.sit === 'camera' && !r.keepV) assert(!/V sign/.test(r.en), w + ' 브이 없는 카메라 행(렌즈를 보는 컷)');
    if (/^ev(\.|$)/.test(r.sit)) assert.equal(r.hands, 0, w + ' 사건 행은 몸만(손은 사건 줄 몫)');
  }
  for (const b of B) for (const f of FAM) assert(TB.rows.some(r => r.trait === b && r.sit === f), 'base × 자리 ' + b + ' ' + f);
  for (const b of B) for (const f of ['stranger', 'familiar']) assert(TB.rows.some(r => r.trait === b && r.sit === f && !r.hands) && TB.rows.some(r => r.trait === b && r.sit === f && r.hands), '몸 행 · 손 행 ' + b + ' ' + f);
  for (const k of SE) assert(TB.rows.some(r => r.trait === k && r.sit === 'accent'), '덧손 ' + k);
  /* 2판 — 둘째도 남들 앞 · 익숙한 것에 손 하나 행 · 몸 행, 사건 행 하나 이상 · base 마다 얼굴 행 · 몸만 된 카메라 행 · 몸만 된 기분 반전 */
  for (const k of SE) for (const f of ['stranger', 'familiar']) assert(TB.rows.some(r => r.trait === k && r.sit === f && r.hands === 1) && TB.rows.some(r => r.trait === k && r.sit === f && !r.hands), '둘째 몸 행 · 손 행 ' + k + ' ' + f);
  for (const k of SE) assert(TB.rows.some(r => r.trait === k && /^ev(\.|$)/.test(r.sit)), '둘째 사건 행 ' + k);
  for (const b of B) assert(TB.rows.some(r => r.trait === b && r.sit === 'face') && TB.rows.some(r => r.trait === b && r.sit === 'camera' && !r.hands) && TB.rows.some(r => r.trait === b && r.sit === 'gap' && !r.hands), '얼굴 · 몸 카메라 · 몸 반전 ' + b);
  /* 고르기 — 씨앗이면 같다, 이끄는 쪽 무게, 기분 반전 열두에 하나쯤 */
  TM.use({ table: TB, cast: {} });
  const cast = { base: 'cheerful', second: 'glutton' };
  const once = seed => TM.pickReaction({ cast, situation: 'familiar', rng: TM.rng(seed) });
  assert.deepEqual(once('a'), once('a'), '씨앗이 같으면 같은 반응');
  const share = (sit, k) => { let sec = 0, gap = 0; for (let i = 0; i < 4000; i++) { const r = TM.pickReaction({ cast: { base: 'calm', second: k }, situation: sit, rng: TM.rng(sit + i) }); if (r.lead === 'second') sec++; if (r.gap) gap++; } return [sec / 4000, gap / 4000]; };
  const [sc0, g0] = share('camera', 'shy'), [sf0] = share('familiar', 'shy'), [ss0] = share('stranger', 'shy');
  assert(Math.abs(sc0 - 0.5) < 0.04, 'camera 반반 ' + sc0); assert(Math.abs(sf0 - 0.6 * (1 - 1 / 12)) < 0.05, 'familiar 둘째 0.6 ' + sf0); assert(Math.abs(ss0 - 0.1 * (1 - 1 / 12)) < 0.03, 'stranger 둘째 0.1 ' + ss0);
  const [, gf] = share('familiar', 'shy'); assert(gf > 0.05 && gf < 0.12, '기분 반전 열두에 하나쯤 ' + gf); assert.equal(g0, 0, 'camera 는 기분 반전 없음');
  assert(!TM.pickReaction({ cast, situation: 'event:mishap', rng: TM.rng('e'), free: 0 }).hands, '사건 컷은 손 없는 행');
  const used = [], got = []; for (let i = 0; i < 3; i++) { const r = TM.pickReaction({ cast: { base: 'calm', second: '' }, situation: 'stranger', rng: TM.rng('u' + i), used }); used.push(...r.ids); got.push(r.row.id); }
  assert.equal(new Set(got).size, 3, '한 묶음 안 되풀이 없음 ' + got);
  /* 지시문 — 기질 없으면 그대로 · 있으면 REACTION 이 손 · 시선 · 표정을 대신 */
  let s2 = 21; const rnd2 = () => (s2 = (s2 * 1103515245 + 12345) % 2147483648) / 2147483648;
  const castAll = {}; cards.forEach((c, i) => { castAll[c.en] = { base: B[i % 12], second: i % 3 ? SE[i % 15] : B[(i + 5) % 12] }; });
  let camN = 0, both = 0, free = 0;
  for (let i = 0; i < 160; i++) {
    const card = cards[(i * 7) % cards.length], sc = C.random(t, {}, { gen: card.gen }, rnd2);
    if (i % 4 === 0) Object.assign(sc, C.repair(t, Object.assign({}, sc, { right: 'v_sign' })));
    if (i % 9 === 0 && !(tree.outfits.find(f => f.key === sc.ofam) || {}).costume) Object.assign(sc, i % 2 ? { xfree: true } : { sfree: true, ofree: true });   /* 코스튬 컷은 자유 장면이 안 된다 */
    sc.expr = exprs[i % exprs.length];
    const st0 = Object.assign({}, base, { mech: card.en, gen: card.gen }, sc);
    TM.use({ cast: {} });
    const before = L.buildSingle(st0);
    TM.use({ cast: castAll });
    const cut = Object.assign({}, sc); TM.assignCuts({ cast: TM.castOf(card.en), cuts: [cut], seed: 'v2|' + i, tree2 });
    const st1 = Object.assign({}, st0, { temper: cut.temper, reaction: cut.reaction, expr: cut.expr });
    const after = L.buildSingle(st1), where = '기질 ' + i + ' ' + card.en;
    assert(!/[가-힣]/.test(after) && P.words(after) <= LIMIT, where + ' 낱말 ' + P.words(after));
    if (P.words(after) > most[0]) most = [P.words(after), where];
    TM.use({ cast: {} });
    assert.equal(L.buildSingle(st1), L.buildSingle(Object.assign({}, st0, { expr: cut.expr })), where + ' — 기질이 없으면 계획에 반응이 있어도 그대로');
    TM.use({ cast: { [card.en]: { base: cut.temper ? (cut.temper.base === 'shy' ? 'bold' : 'shy') : 'shy', second: 'tidy' } } });
    assert.equal(L.buildSingle(st1), L.buildSingle(Object.assign({}, st0, { expr: cut.expr })), where + ' — 기질이 바뀌면(다른 캐릭터 · 옛 계획) 그대로');
    TM.use({ cast: castAll });
    if (sc.sfree || sc.xfree) { assert(after.includes('\nTemperament: ') && !after.includes('REACTION:'), where + ' 자유 장면 기질 한 줄'); free++; continue; }
    const sb = block(after, 'SCENE');
    if (!cut.reaction) { assert.equal(after, L.buildSingle(Object.assign({}, st0, { expr: cut.expr })), where + ' 반응 없는 컷(뒷모습)'); continue; }
    assert(/^REACTION: .+\. Her face shape and features stay exactly as in the attached image\.$/m.test(sb), where + ' REACTION 줄\n' + sb);
    assert(!/^GAZE: /m.test(sb) && !/^EXPRESSION: /m.test(sb) && !after.includes('\nTemperament: '), where + ' 시선 · 표정 줄은 반응이 대신');
    assert(!/\{hand\}|\{other\}/.test(after), where + ' 손 자리');
    const R = TM.forScene(cut, card.en), D = TM.dropSides(R, sc, false, t.v2);
    for (const side of D.drop) assert(!sb.includes(side.toUpperCase() + ' HAND: '), where + ' 대신한 손 줄 ' + side);
    for (const side of ['right', 'left']) if (!D.drop.includes(side) && sc[side] && sc[side] !== sc[side === 'right' ? 'left' : 'right']) assert(sb.includes(side.toUpperCase() + ' HAND: ') || sb.includes('BOTH HANDS: '), where + ' 남은 손 줄 ' + side);
    if (D.drop.length && !D.close) assert(/(Her (right|left) arm|Each arm) is one unbroken arm from shoulder to hand/.test(sb), where + ' 팔 한 줄');
    if (cut.reaction.sit === 'camera') { camN++; if (R.keepV) assert(/V sign[^.]*two fingers clearly up/.test(sb), where + ' 브이 그대로'); else ['right', 'left'].filter(k => TB.hands.v.includes(sc[k])).forEach(k => assert(sb.includes(k.toUpperCase() + ' HAND: '), where + ' 브이 손 줄 그대로(브이를 다시 짓지 않는 행)')); }
    const sit = TM.situationOf(sc, { tree2 }); assert(TM.fits(R.row, TM.cutTags(sc, { tree2, situation: sit })), where + ' 반응 행이 컷의 꼴과 맞다(' + R.row.id + ')');
    if (D.drop.length === 2) both++;
    tmN++;
  }
  assert(camN >= 10 && free >= 5 && both >= 2, '기질 견본(3판 — 무언가 하는 중인 가까운 사이 행이 needs work 라 두 손 대신은 둘로) — camera ' + camN + ' · 두 손 ' + both + ' · 자유 ' + free);
  /* 2판 — 몫(rate 0.7): 열 컷이면 세 컷은 반응 없이(reaction null · 'rate', 표정 · 시선 그대로), 씨앗이 같으면 같은 컷. 묶음 안 되풀이 없음 · 꼴에 맞는 행만 */
  { let s3 = 5; const rnd3 = () => (s3 = (s3 * 1103515245 + 12345) % 2147483648) / 2147483648;
    const mk = () => { s3 = 5; return Array.from({ length: 10 }, (_, i) => Object.assign(C.random(t, {}, { gen: cards[0].gen }, rnd3), { expr: exprs[i % exprs.length], gaze: 'horizon' })).filter(c => !c.sfree && !c.xfree); };
    const a = mk(), b = mk(), c0 = TM.castOf(cards[0].en), orig = JSON.parse(JSON.stringify(a));
    TM.assignCuts({ cast: c0, cuts: a, seed: 'rate', tree2 }); TM.assignCuts({ cast: c0, cuts: b, seed: 'rate', tree2 });
    const elig = a.filter(x => x.temper), skip = elig.filter(x => x.reaction === null && x.reactionWhy === 'rate');
    assert.equal(skip.length, Math.round(elig.length * 0.3), '몫 — 반응 없는 컷 ' + skip.length + ' / ' + elig.length);
    assert.deepEqual(a.map(x => x.reaction && x.reaction.id), b.map(x => x.reaction && x.reaction.id), '몫 · 반응 — 씨앗이 같으면 같다');
    skip.forEach(x => { const o = orig[a.indexOf(x)]; assert(x.expr === o.expr && x.gaze === o.gaze, '반응 없는 컷은 표정 · 시선 그대로'); });
    const ids = a.filter(x => x.reaction).flatMap(x => x.reaction.id.split('+')); assert.equal(new Set(ids).size, ids.length, '한 묶음 안 같은 행 없음 ' + ids);
    a.filter(x => x.reaction).forEach(x => { assert(TM.fits(TM.rowById(x.reaction.id.split('+')[0]), TM.cutTags(x, { tree2, situation: TM.situationOf(x, { tree2 }) })), '꼴에 맞는 행 ' + x.reaction.id); assert(x.reaction.expr === TM.rowById(x.reaction.id.split('+')[0]).expr, '반응 표정 기록'); }); }
  /* 2판 — 꼴 · 갈래 · 빼는 말 · 든 것 */
  { const lie = TM.cutTags({ posture: 'lie_front', support: 'front_floor', frame: 'full_body', body: 'rear_3q', head: 'over_shoulder', right: 'natural', left: 'natural' }, { tree2, situation: 'camera' });
    assert(lie.includes('lie') && lie.includes('back') && !lie.includes('upright'), '엎드려 돌아보는 컷 꼴 ' + lie);
    assert(TB.rows.filter(r => (r.needs || []).includes('upright') || (r.forbid || []).includes('back')).every(r => !TM.fits(r, lie)), '선 몸 · 정면 행은 엎드려 돌아보는 컷에 안 맞다');
    assert.equal(TM.situationOf({ gaze: 'camera', right: 'natural', left: 'natural', body: 'front', head: 'with_body' }, { tree2 }), 'camera', '렌즈를 보는 컷도 camera');
    const ev = k => tree2.events.find(e => e.key === k);
    assert.equal(TM.familyOf(TM.situationOf({ event: 'umbrella_flip' }, { tree2, eventRow: ev('umbrella_flip') })), 'ev.mishap', '우산이 뒤집힘 — 실수 갈래');
    assert(ev('t_photo_bomb') && TM.familyOf(TM.situationOf({ event: 't_photo_bomb' }, { tree2, eventRow: ev('t_photo_bomb') })) === 'ev.prank' && TM.cutTags({ event: 't_photo_bomb' }, { tree2, eventRow: ev('t_photo_bomb') }).includes('perp'), '거는 장난 — ev.prank · perp');
    const seam = TM.cutTags({ event: 'cos_seam_fix', posture: 'sit_chair' }, { tree2, eventRow: ev('cos_seam_fix') });
    assert(seam.includes('quiet') && seam.includes('mouth') && TB.rows.filter(r => /\blaugh/.test(r.en) && /^(ev|any)/.test(r.sit)).every(r => !TM.fits(r, seam)), '바느질(조용 · 입에 실) — 크게 웃는 행 없음 ' + seam);
    assert.equal(TM.stripScene('she sits on the counter, swinging her legs happily among the toys'), 'she sits on the counter, swinging her legs among the toys', '장면 메모 기분 말');
    assert(!/corner of her mouth|ducking back|blinking/.test(TM.stripEvent('the spray soaks her — ducking back, blinking, the corner of her mouth lifting')), '사건 글 기분 말');
    const shut = { en: 'her eyelids droop shut' }; const lan = 'the lantern has just flickered on — she is staring at the lantern'; assert(TM.stripEvent(lan, shut) === 'the lantern has just flickered on' && /staring at/.test(TM.stripEvent(lan, { en: 'she grins' })), '눈 감은 반응이면 응시 말 빼기'); assert(/staring at/.test(TM.stripEvent('she is staring at the lantern', shut)), '응시가 사건 글 거의 전부면 남긴다(3판)');
    assert(!TM.stripAction(T.casualEventAction).includes('Her face shows'), 'ACTION 줄 사건 표정 말 빼기');
    assert.deepEqual(['a white feather fan', 'a cup of tea', 'a glass sphere', 'a long spear', ''].map(h => TM.heldKind(h, x => /spear/.test(x)).kind), ['item', 'vessel', 'tool', 'weapon', 'empty'], '든 것 가르기'); }
  TM.use({ table: null, cast: null });
}
/* 일상컷 반복 줄이기(2026-12-19) — 방향형 컷(staging 'free'): 받침 · 다리 · 손 줄 대신 MOMENT(어느 손인지 말하지 않는다) · STAGING, 소품은 「she …」(어느 손 · 「it is all she holds」 없음).
   장소 조각(placeParts): Place 줄이 「core, layout — d1 and d2」. 칸이 없는 장면은 지금 글 그대로 */
let vg = 0;
{
  const NO = T.stagingNoMomentV2, VT = JSON.parse(fs.readFileSync('data/casual-variety.json', 'utf8'));
  const sc0 = C.repair(t, { treeV: 2, era: 'now', place: 'home_living', ofam: 'everyday' }, { gen: 1 });
  const pick = test => { for (const p of tree2.presets) { if (!C.presetOk(t, sc0, p.key, { gen: 1 })) continue; const x = C.repair(t, C.applyPreset(t, sc0, p.key), { gen: 1 }); if (test(x)) return x; } return null; };
  const handy = pick(x => x.right && x.right !== 'prop' && !NO.includes(x.right) && x.right !== x.left && f2(x)), withProp = pick(x => x.use && (C.use(t, x.use) || {}).hands !== 'both' && f2(x));
  function f2(x) { return (tree2.frames[x.frame] || {}).legs; }
  for (const x of [handy, withProp]) {
    assert(x, '시험할 장면');
    const off = L.buildSingle(Object.assign({}, base, x)), on = L.buildSingle(Object.assign({}, base, x, { staging: 'free', vary: 1 }));
    assert(/\nSTAGING: /.test(on) && !/\nSTAGING: /.test(off), '방향형만 STAGING');
    assert(!/\n(SUPPORT|LEGS|RIGHT HAND|LEFT HAND|BOTH HANDS): /.test(on), '방향형엔 받침 · 다리 · 손 줄이 없다');
    assert(!/it is all she holds/.test(on) && !/her own (left|right) hand/.test((on.match(/\nMOMENT: [^\n]*/) || [''])[0]), '순간 · 소품 글에 어느 손 없음');
    assert(/\nPOSTURE: /.test(on) && /\nCOMPOSITION: /.test(on), '자세 · 구도 줄은 그대로');
    vg++;
  }
  assert(/\nMOMENT: one /.test(L.buildSingle(Object.assign({}, base, handy, { staging: 'free' }))), '뜻이 있는 손은 MOMENT 「one …」');
  assert(/\nPROP: she /.test(L.buildSingle(Object.assign({}, base, withProp, { staging: 'free' }))), '소품은 「she …」');
  const pp = VT.place_parts.places.home_living['*'], parts = { core: pp.core, layout: pp.layouts[0], details: pp.details.slice(0, 2) };
  const pl = L.buildSingle(Object.assign({}, base, sc0, { placeParts: parts }));
  assert(pl.includes('\nPlace: ' + pp.core + ', ' + pp.layouts[0] + ' — ' + pp.details[0] + ' and ' + pp.details[1] + '\n'), '장소 조각 Place 줄');
  assert(L.buildSingle(Object.assign({}, base, sc0)).includes('\nPlace: ' + C.place(t, 'home_living').en + '\n'), '조각 없으면 지금 글');
  vg += 2;
}
console.log(`PASS 일상컷 버전2 지시문(방향형 · 장소 조각 ${vg}): ${n}개 · 가장 긴 것 ${most[0]}낱말(${most[1]}) · 상한 ${LIMIT} · 역할 · 동료 · 첫 등장의 해 · 자유 장면 ${xf} · 버전1 기록 · 게임 코스프레 · 기질 ${tmN}`);
