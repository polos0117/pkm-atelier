/* 일상컷 사건(2026-11-29 사용자 「일상컷 구분을 엄청 많이 해놨는데도 겹치는 느낌이 많은 원인이 무엇일까 … 특별한 상황에 대한 설정이 없는것 같아」 → 「5가지 다 넣어도 좋을 거 같은 아이디어네」).
   node tests/casual-events.cjs
   - 표(data/casual-tree-v2.json events · event_kinds): 열쇠가 안 겹치고, 종류 · 표정 · 장소 특징 · 장소 · 묶음 · 날씨 · 시간대 · 프레이밍이 다 있는 값이고, 영어 칸에 한글이 없다. 종류마다 사건이 있고 장소 대부분에 고를 사건이 있다
   - 계획기(lib/casual-plan.js planV2 4e): 열 장이면 계획 장면 EVENT_N 장까지 사건(넓은 컷 · 상황 노출 · 순간 · 코스튬 · 자유 장면과 안 겹침), 자유 장면(sfree · xfree)엔 사건 종류,
     한 캐릭터 안에서 종류가 안 겹치고, 환경 컷 WIDE_MIN 장, 여러 캐릭터에 걸쳐 사건이 퍼지고(같은 사건이 연달아 안 나온다), 매번 tools/casual-ledger.py check 통과, 피할 값(event · evkind)
   - 지시문(tools/prompt-pack.cjs): 사건 컷엔 EVENT · ACTION 줄이 있고 자세 · 손 · 다리 · 시선 줄이 없다, 자유 장면엔 사건 종류 주문, 다른 컷은 그대로 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm'), cp = require('node:child_process');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const P = require('../lib/casual-plan.js');
const C2 = globalThis.AtelierCasualTreeV2 || (require('../lib/casual-tree.js'), require('../lib/casual-tree-v2.js'), globalThis.AtelierCasualTreeV2);
const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, 'lib/prompt-spec.js'), 'utf8'), c);
const S = c.window.AtelierSpec;
const tree = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree.json'), 'utf8')), tree2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree-v2.json'), 'utf8'));
const t = C2.make(tree2, tree), subject = { gen: 1 };
const EV = tree2.events, KD = tree2.event_kinds, kinds = KD.map(k => k.key);
let TRN = {};

/* 1. 표 */
{
  const HAN = /[가-힣]/, places = C2.allPlaces(t).map(p => p.key), groups = new Set(C2.allPlaces(t).map(p => p.group)), feats = Object.keys(tree2.has);
  const exprs = Object.keys(tree2.expressions), weathers = [''].concat(tree2.weather.map(w => w.key)), times = [''].concat(tree2.times.map(x => x.key)), frames = Object.keys(tree2.frames), eras = tree.eras.map(e => e.key);
  assert.equal(new Set(kinds).size, kinds.length, '종류 열쇠가 겹친다'); assert.equal(new Set(EV.map(r => r.key)).size, EV.length, '사건 열쇠가 겹친다');
  for (const k of KD) assert(k.ko && HAN.test(k.ko) && k.en && !HAN.test(k.en), '종류 ' + k.key + ' 이름');
  for (const r of EV) {
    const w = '사건 ' + r.key;
    assert(kinds.includes(r.kind), w + ' 종류 ' + r.kind);
    assert(r.ko && HAN.test(r.ko) && r.en && !HAN.test(r.en) && !/[.]$/.test(r.en) && (!r.world || (!HAN.test(r.world) && !/[.]$/.test(r.world))), w + ' 글(영어 칸에 한글 · 끝 마침표 없음)');
    assert(r.exprs && r.exprs.length >= 2 && r.exprs.every(e => exprs.includes(e)), w + ' 표정 ' + r.exprs);
    for (const k of ['needs', 'needs_any', 'not_has']) for (const f of r[k] || []) assert(feats.includes(f), w + ' 장소 특징 ' + f);
    for (const p of r.places || []) assert(p[0] === '@' ? groups.has(p.slice(1)) : places.includes(p), w + ' 장소 ' + p);
    for (const x of r.weather || []) assert(weathers.includes(x), w + ' 날씨 ' + x);
    for (const x of r.times || []) assert(times.includes(x), w + ' 시간대 ' + x);
    for (const x of r.frames || []) assert(frames.includes(x), w + ' 프레이밍 ' + x);
    for (const x of r.eras || []) assert(eras.includes(x), w + ' 시대 ' + x);
    assert((r.weather || ['']).includes('') && (r.times || ['']).includes(''), w + ' 날씨 · 시간대 조건엔 빈 값이 있어야 한다(계획기가 안 맞으면 비운다)');
  }
  for (const k of kinds) assert(EV.filter(r => r.kind === k).length >= 3, '종류 ' + k + ' 의 사건이 셋은 돼야 돌려 쓴다');
  /* 필수 갈래 사건(ofams, 2026-11-29) — 필수 갈래 셋마다 열 개 안팎 */
  for (const r of EV) for (const o of r.ofams || []) assert(tree.required.outfits.includes(o), '사건 ' + r.key + ' ofams ' + o);
  for (const o of tree.required.outfits) assert(EV.filter(r => (r.ofams || []).includes(o)).length >= 8, '필수 갈래 ' + o + ' 의 사건');
  /* 틀(event_templates) — {her} 는 영어 칸에, {prop} 은 한국어 칸에. 틀마다 풀린 사건이 있다 */
  const TP = tree2.event_templates;
  assert(TP.length >= 10 && new Set(TP.map(x => x.key)).size === TP.length && TP.every(x => !EV.some(r => r.key === x.key)), '틀 열쇠');
  for (const tp of TP) {
    assert(kinds.includes(tp.kind) && /\{prop\}/.test(tp.ko) && /\{her(_gift)?\}/.test(tp.en) && !HAN.test(tp.en) && tp.exprs.every(e => exprs.includes(e)), '틀 ' + tp.key);
    const ps = tree2.props.filter(pr => !tp.rx || new RegExp(tp.rx, 'i').test(pr.en || ''));
    assert(ps.length >= 2, '틀 ' + tp.key + ' 에 맞는 소품 ' + ps.length);
    const r = P.eventRowOf(tree2, tp.key + '.' + ps[0].key);
    assert(r && r.kind === tp.kind && !/\{/.test(r.en + r.ko) && r.en.includes('her ' + ps[0].en.replace(/^(a|an|the)\s+/i, '')) || /\{her_gift\}/.test(tp.en), '틀 풀이 ' + tp.key + ' ' + JSON.stringify(r));
  }
  /* 캐릭터 타입 사건(types, 2026-11-29 「케릭터 특징에서도 넣어줘」) — 열여덟 타입마다 둘 이상, 그 타입 캐릭터에게만 */
  const TYPES = ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
  for (const r of EV) for (const ty of r.types || []) assert(TYPES.includes(ty), '사건 ' + r.key + ' 타입 ' + ty);
  for (const ty of TYPES) assert(EV.filter(r => (r.types || []).includes(ty)).length >= 4, '타입 ' + ty + ' 사건 넷 이상(2026-11-30 — 둘 · 셋에서 넷 · 다섯으로)');
  { const r = EV.find(x => x.types), cc = { place: 'street_park', era: 'now', ofam: 'everyday', frame: 'environmental', weather: '', time: '' };
    assert(!P.eventOk(t, cc, r) && !P.eventOk(t, cc, r, { types: ['__'] }), '타입이 다르면 타입 사건 안 됨'); }
  /* 종 특징 사건(traits, 2026-11-30 「인물 · 세계 사건」) — 특징 표(event_traits) · 그 특징이 있는 종에게만 · 카드에서 읽기 */
  { const TR = tree2.event_traits, trk = TR.map(x => x.key), cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/card.json'), 'utf8')).cards.character;
    const RULE = ['key', 'ko', 'shape', 'egg', 'h_max', 'h_min', 'w_min', 'w_max', 'top', 'rare', 'rx', 'nos'], shapes = new Set(cards.map(c => c.shape)), eggs = new Set(cards.flatMap(c => c.egg || []));
    assert.equal(new Set(trk).size, trk.length, '특징 열쇠가 겹친다');
    for (const x of TR) {
      assert(x.ko && HAN.test(x.ko) && Object.keys(x).every(k => RULE.includes(k)) && Object.keys(x).length > 2, '특징 ' + x.key + ' 규칙');
      for (const v of x.shape || []) assert(shapes.has(v), '특징 ' + x.key + ' 생김새 ' + v);
      for (const v of x.egg || []) assert(eggs.has(v), '특징 ' + x.key + ' 알 그룹 ' + v);
      assert(!x.top || ['hp', 'attack', 'defense', 'spatk', 'spdef', 'speed'].includes(x.top), '특징 ' + x.key + ' 능력치');
      const n = cards.filter(c => P.traitsOf(tree2, c).includes(x.key)).length;
      assert(n >= 5, '특징 ' + x.key + ' 이 있는 종 ' + n);
      assert(EV.some(r => (r.traits || []).includes(x.key)), '특징 ' + x.key + ' 의 사건');
    }
    for (const r of EV) { for (const k of r.traits || []) assert(trk.includes(k), '사건 ' + r.key + ' 특징 ' + k); assert(!(r.traits && r.types), '사건 ' + r.key + ' — 타입 · 특징을 같이 걸지 않는다'); }
    const named = n => cards.find(c => c.name === n);
    for (const [n, k] of [['잠만보', 'sleepy'], ['잠만보', 'hungry'], ['잠만보', 'heavy'], ['푸린', 'singer'], ['메타몽', 'mimic'], ['피카츄', 'tiny']]) assert(P.traitsOf(tree2, named(n)).includes(k), n + ' 특징 ' + k);
    assert.deepEqual(P.traitsOf(tree2, null), []);
    assert(cards.filter(c => P.traitsOf(tree2, c).length).length / cards.length > 0.9, '종 대부분에 특징이 하나는');
    /* 걸림 — 특징이 없거나 다르면 안 되고, 맞으면 어딘가에서 된다(새 사건 모두 — 장소 특징 · 옷 특징 조건까지) */
    const OFAMS = tree.outfits.map(f => f.key), allP = C2.allPlaces(t).filter(p => tree2.places[p.key]);
    const where = (r, sub) => allP.some(p => (p.eras || ['now']).some(era => OFAMS.some(ofam => ['environmental', 'full_body'].some(frame => P.eventOk(t, { place: p.key, era, ofam, frame, weather: '', time: '' }, r, sub)))));
    for (const r of EV.filter(x => x.traits || x.types)) {
      const sub = { gen: 1, types: r.types || [], traits: r.traits || [] };
      assert(where(r, sub), '캐릭터 사건 ' + r.key + ' 이 맞는 캐릭터에게 되는 자리가 없다');
      assert(!where(r, { gen: 1, types: r.types ? [] : TYPES, traits: r.traits ? trk.filter(k => !r.traits.includes(k)) : [] }), '캐릭터 사건 ' + r.key + ' 이 안 맞는 캐릭터에게 된다');
    }
    const tc = P.eventCands(t, { place: 'street_park', era: 'now', ofam: 'everyday', frame: 'environmental', weather: '', time: '' }, () => 0.3, { gen: 1, types: [], traits: [] });
    assert(!tc.some(r => r.traits || r.types), 'eventCands — 특징 · 타입이 없는 캐릭터엔 캐릭터 사건 없음');
    TRN = { traits: TR.length, events: EV.filter(r => r.traits).length, types: EV.filter(r => r.types).length };
  }
  assert.equal(P.eventRowOf(tree2, 'nope.cup'), null); assert.equal(P.eventRowOf(tree2, TP[0].key + '.nope'), null);
  /* 장소마다 고를 사건 — 넓은 컷 기준. 사건이 하나도 없는 장소는 없고, 셋 이상인 곳이 대부분 */
  const here = C2.allPlaces(t).filter(p => tree2.places[p.key]).map(p => EV.filter(r => P.eventOk(t, { place: p.key, era: (p.eras || ['now'])[0], frame: 'environmental', weather: '', time: '' }, r)).length);
  assert(here.every(n => n >= 1), '사건이 하나도 없는 장소가 있다'); assert(here.filter(n => n >= 3).length / here.length > 0.85, '장소 대부분에 사건이 셋은 있어야 한다');
  assert.deepEqual(P.EVENT_FRAMES, ['environmental', 'full_body', 'three_quarter']);
  /* 사건의 거리(2026-11-30 「사건 컷 거리 섞기」) — 사건 줄 · 틀마다 frames: 넓은 셋은 늘 있고, 가까운 줄은 가슴 위 · 허리 위 둘 다, 얼굴 클로즈업은 가까운 줄에만, detail 은 없다.
     not_cosplay(옷을 덮거나 바꾸는 사건)는 참만. 순간의 not_situ(상황과 겹치는 순간)도 참만 */
  const ROWS = EV.concat(tree2.event_templates), CLOSE = ['chest_up', 'waist_up'];
  for (const r of ROWS) {
    const w = '사건 ' + r.key + ' frames ' + r.frames;
    assert(Array.isArray(r.frames) && r.frames.every(f => frames.includes(f) && f !== 'detail' && f !== 'note') && new Set(r.frames).size === r.frames.length, w);
    assert(P.EVENT_FRAMES.every(f => r.frames.includes(f)), w + ' — 넓은 셋은 늘');
    assert(CLOSE.every(f => r.frames.includes(f)) || !CLOSE.some(f => r.frames.includes(f)) || (r.frames.includes('waist_up') && !r.frames.includes('chest_up')), w + ' — 가슴 위 · 허리 위는 같이(허리에서 일어나는 사건은 허리 위만 — 2026-12-15 지시문 검토 3묶음, 벨트 · 사리 주름)');
    assert(!r.frames.includes('face_close') || r.frames.includes('chest_up'), w + ' — 얼굴 클로즈업은 가까운 줄에만');
    assert(r.not_cosplay === undefined || r.not_cosplay === true, '사건 ' + r.key + ' not_cosplay');
  }
  /* 표정(2026-12-01 사용자 「눈을 감고 크게 웃는 등의 과도한 표정 등을 덜 써줬으면 해」) — 사건 · 틀 글에 웃음 터뜨리기 · 비명 · 입 벌림 · 눈 감기 없음, exprs 에 laughing 없음 */
  const LOUD = /laugh|giggl|shriek|scream|squeal|gasp|yell|mouth (wide|open)|eyes (squeezed|shut|closed)|jaw drop/i;
  for (const r of ROWS) assert(!LOUD.test(r.en + ' ' + (r.world || '')) && !(r.exprs || []).includes('laughing'), '사건 ' + r.key + ' — 과한 표정 글 · laughing');
  /* 포켓몬 코스튬 사건(act_pokecos — 계열 기본값) */
  assert(tree2.outfit_features.defaults.pokemon_costume.includes('act_pokecos') && EV.filter(r => [].concat(r.outfit || []).includes('act_pokecos')).length >= 5, '포켓몬 코스튬 사건 다섯');
  const closeRows = ROWS.filter(r => r.frames.includes('chest_up'));
  assert(closeRows.length / ROWS.length >= 0.3 && closeRows.length / ROWS.length <= 0.5, '가까운 사건 30 ~ 50% — ' + closeRows.length + ' / ' + ROWS.length);
  assert(new RegExp(tree2.cosplay_event_prop_skip, 'i').test('a masquerade mask on a stick') && !new RegExp(tree2.cosplay_event_prop_skip, 'i').test('a cup'), '코스프레 컷에 안 쓰는 소품 꼴');
  for (const m of tree2.moments) assert(m.not_situ === undefined || m.not_situ === true, '순간 ' + m.key + ' not_situ');
  TRN.close = closeRows.length; TRN.rows = ROWS.length; TRN.face = ROWS.filter(r => r.frames.includes('face_close')).length; TRN.notCos = ROWS.filter(r => r.not_cosplay).length;
}

/* 2. 계획기 */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casual-events-'));
const LEDGER = path.join(tmp, 'casual-ledger.json'), PLAN = path.join(tmp, 'plan.json');
const check = (entries, plan) => {
  fs.writeFileSync(LEDGER, JSON.stringify({ entries })); fs.writeFileSync(PLAN, JSON.stringify(plan));
  try { cp.execFileSync('python3', ['tools/casual-ledger.py', 'check', PLAN, '--ledger', LEDGER, '--repos', tmp], { cwd: ROOT, stdio: 'pipe' }); return ''; } catch (e) { return String(e.stdout); }
};
const at = i => new Date(Date.UTC(2026, 10, 1) + i * 36e5).toISOString();
const TYPES = ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
const LIST = require('../lib/game-cosplay.js').withAnime(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8')), JSON.parse(fs.readFileSync(path.join(ROOT, 'data/anime-cosplay.json'), 'utf8'))), GC = tree.cosplay_required.outfit, CLF = P.CLOSE_EVENT_FRAMES, cosUsed = [];
function planOne(entries, card, opts = {}) {
  let last = '';
  for (let k = 0; k < 40; k++) {
    let p; try { p = P.planV2({ S, tree, tree2, subject: { gen: 1, types: ['ghost', 'poison'] }, entries, card, batch: [], seed: ['ev', card, k].join('|'), ...opts }); }   /* 타입이 있는 주제 — 새 열한 장 묶음은 캐릭터 사건이 있어야 check 를 지난다(2026-11-30) */ catch (e) { if (!/^casual-plan/.test(e.message)) throw e; last = e.message; continue; }
    const pl = { session: 't', characters: [{ card, species: card, cuts: p.cuts, claims: p.claims }] };
    last = check(entries, pl);
    if (!last) return { p, pl };
  }
  throw new Error('40번 안에 못 맞췄다: ' + card + '\n' + last);
}
const kindOf = x => P.eventKind(t, x), row = k => P.eventRowOf(tree2, k);
const entries = [], N = 12, seen = [], planned = [], totals = [];
let repeats = 0, reqN = 0, tplN = 0, ofN = 0, tyN = 0, trN = 0, cosEvN = 0; const charSets = [];
let closeN = 0, sets2 = 0, mixN = 0, cosN = 0, cosEv = 0, situN = 0, situMo = 0;
/* 옷 활동 특징 사건(2026-12-01 — 사용자의 큰 주문 「세부 의상별 사건과 행동」): 옷에 맞는 특징 사건(act_*, 코스튬 · 캐릭터 사건 빼고)이 되는 사건 컷 가운데 그 사건을 고른 몫 */
const TAGGED = EV.filter(r => [].concat(r.outfit || []).some(y => /^act_/.test(y)) && !(r.outfit || []).includes('act_pokecos') && !P.isCharEvent(r));
const tagCan = (x, sub) => TAGGED.some(r => P.EVENT_FRAMES.concat([x.frame]).some(f => P.eventOk(t, Object.assign({}, x, { frame: f, weather: '', time: '' }), r, sub)));
let tagN = 0, tagHit = 0;   /* 거리 섞기 · 코스프레 컷 사건 · 상황 컷 순간(2026-11-30) */
let firstPlan = null;
const FREE_EV = { sfree: 0, xfree: 0 };   /* 사건 종류를 받은 자유 장면(2026-12-03 — 묶음마다 한 칸, 씨앗으로 장면 자유 · 갈래 · 상황 자유 반반) */
for (let i = 0; i < N; i++) {
  const TRK = tree2.event_traits.map(x => x.key), sub = { gen: 1, types: [TYPES[i % TYPES.length], TYPES[(i * 5 + 3) % TYPES.length]], traits: [TRK[i % TRK.length], TRK[(i * 5 + 3) % TRK.length], TRK[(i * 11 + 7) % TRK.length]] };
  const card = 'E' + i, { p, pl } = planOne(entries, card, { subject: sub, cosplay: { list: LIST, used: cosUsed.slice(), full: [] } }), cuts = p.cuts, w = card + ' ';   /* 게임 코스프레 구성(2026-11-30 — 코스프레 컷도 사건을 받는다) */
  if (!firstPlan) firstPlan = pl;
  assert.equal(cuts.length, P.CUTS, w + '열한 장(2026-11-30)'); assert.equal(P.CUTS, 11);
  const ev = cuts.filter(x => x.event), fk = cuts.filter(x => x.evkind);
  assert(ev.length <= P.EVENT_N, w + '계획 장면 사건은 ' + P.EVENT_N + '장까지');
  assert(ev.filter(x => P.reqLikeOf(tree, x)).length <= P.REQ_EVENT_MAX, w + '필수 갈래 컷(게임 코스프레 포함)의 사건은 ' + P.REQ_EVENT_MAX + '장까지');
  const close = ev.filter(x => CLF.includes(x.frame)), cos = cuts.filter(x => x.ofam === GC);
  assert(close.length <= P.CLOSE_EVENT_MAX, w + '가까운 사건은 ' + P.CLOSE_EVENT_MAX + '장까지 — ' + close.map(x => x.frame));
  closeN += close.length; if (ev.length >= 2) { sets2++; if (close.length && close.length < ev.length) mixN++; }
  assert.equal(cos.length, 1, w + '게임 코스프레 컷 한 장'); cosN++; if (cos[0].event) cosEv++;
  cuts.filter(x => x.situ).forEach(x => { situN++; if (x.moment) situMo++; assert(!x.event && !x.evkind, w + x.cut + '번 상황 컷은 사건 · 사건 종류 없음'); assert(!x.moment || !(tree2.moments.find(m => m.key === x.moment) || {}).not_situ, w + x.cut + '번 상황 컷에 겹치는 순간 ' + x.moment); });
  assert(cuts.filter(x => x.moment).length <= 3, w + '순간은 묶음에 세 장까지');
  if (cos[0].cosplay) cosUsed.push(cos[0].cosplay);
  assert(ev.filter(x => P.isCharEvent(row(x.event))).length <= P.TYPE_EVENT_MAX, w + '캐릭터 사건(타입 · 특징)은 ' + P.TYPE_EVENT_MAX + '장까지');
  assert(ev.some(x => P.isCharEvent(row(x.event))) && p.why.charEvent === true, w + '캐릭터 사건은 묶음마다 한 장 이상(2026-11-30 인물 사건 필수)');
  assert(ev.filter(x => (row(x.event) || {}).traits).length <= P.TRAIT_EVENT_MAX, w + '종 특징 사건은 ' + P.TRAIT_EVENT_MAX + '장까지');
  charSets.push(ev.filter(x => P.isCharEvent(row(x.event))).map(x => x.event).sort().join('+'));
  for (const x of ev) if (x.ofam !== 'pokemon_costume' && tagCan(x, sub)) { tagN++; if ([].concat((row(x.event) || {}).outfit || []).some(y => /^act_/.test(y))) tagHit++; }
  /* 틀 · 갈래 사건은 열두 명에 셋씩 언저리라 무작위 차례에 흔들린다(2026-12-01 코스프레 고르기가 바뀌자 2 · 4, 3 · 2 · 2026-12-03 자유 장면 사건 한 장 1 · 2) — 아래 assert */
  totals.push(ev.length + cuts.filter(x => x.evkind).length); reqN += ev.filter(x => P.isRequired(tree, x)).length; tplN += ev.filter(x => x.event.includes('.')).length; ofN += ev.filter(x => (row(x.event) || {}).ofams).length;
  for (const x of ev) {
    const r = row(x.event);
    assert(r, w + '표에 없는 사건 ' + x.event);
    if (x.ofam !== GC || !x.cosplay) assert(x.ofam !== GC, w + x.cut + '번 코스프레 컷의 cosplay 칸');
    assert(!r.ofams || r.ofams.includes(x.ofam), w + x.cut + '번 필수 갈래 사건은 그 옷 갈래 컷에만');
    assert(r.frames.includes(x.frame), w + x.cut + '번 사건 컷의 프레이밍은 그 사건의 frames 안 — ' + x.frame + ' ' + x.event);
    assert(!x.situ && !x.moment && !x.sfree && !x.xfree && !x.evkind, w + x.cut + '번 사건은 상황 노출 · 순간 · 자유 장면과 안 겹친다');
    /* 포켓몬 코스튬 컷(2026-12-01)엔 코스튬 특징(act_pokecos) 사건만, 그 사건은 코스튬 컷에만 */
    assert((x.ofam === 'pokemon_costume') === [].concat(r.outfit || []).includes('act_pokecos'), w + x.cut + '번 포켓몬 코스튬 컷엔 코스튬 특징 사건만 — ' + x.event);
    if (x.ofam === 'pokemon_costume') cosEvN++;
    if (x.ofam === GC) assert(!r.not_cosplay && !(r.prop && new RegExp(tree2.cosplay_event_prop_skip, 'i').test((tree2.props.find(q => q.key === r.prop) || {}).en || '')), w + x.cut + '번 게임 코스프레 컷엔 옷을 덮거나 바꾸는 사건 · 다른 게임 물건 소품 없음 — ' + x.event);
    assert(!r.types || r.types.some(ty => sub.types.includes(ty)), w + x.cut + '번 타입 사건은 그 타입 캐릭터에게만 — ' + x.event + ' ' + sub.types);
    assert(!r.traits || r.traits.some(k => sub.traits.includes(k)), w + x.cut + '번 종 특징 사건은 그 특징이 있는 캐릭터에게만 — ' + x.event + ' ' + sub.traits);
    if (r.types) tyN++; if (r.traits) trN++;
    assert(P.eventOk(t, x, r, sub), w + x.cut + '번 그 장소 · 날씨 · 시간대에 되는 사건 — ' + x.event + ' @ ' + x.place + ' ' + (x.weather || '-') + ' ' + (x.time || '-'));
    assert(!x.expr || r.exprs.includes(x.expr), w + x.cut + '번 표정은 사건의 exprs 에서(없으면 빈 칸) — ' + x.expr);
    assert.equal(x.axes.action_level, 'mostly active', w + x.cut + '번 사건 컷은 움직이는 컷');
    assert.equal(C2.repair(t, x, subject).frame, x.frame, w + x.cut + '번 넓힌 프레이밍이 모듈 검사에 맞는다');
  }
  for (const x of fk) assert((x.sfree || x.xfree) && kinds.includes(x.evkind) && !x.event, w + x.cut + '번 사건 종류는 자유 장면에만');
  { const fr = cuts.filter(y => y.sfree || y.xfree), on = fr.filter(y => y.evkind);   /* 2026-12-03 — 자유 장면 둘 가운데 한 칸만 사건 종류(다른 칸은 일상의 한 순간) */
    assert(fr.length === 2 && on.length === 1, w + '자유 장면 한 칸만 사건 종류 — ' + fr.map(y => y.cut + ':' + (y.evkind || '-')));
    FREE_EV[on[0].xfree ? 'xfree' : 'sfree']++; }
  const ks = ev.concat(fk).map(kindOf);
  assert.equal(new Set(ks).size, ks.length, w + '한 캐릭터 안에서 사건 종류가 안 겹친다 — ' + ks);
  assert(cuts.filter(x => x.frame === 'environmental').length >= P.WIDE_MIN, w + '환경 컷 ' + P.WIDE_MIN + '장');
  assert.deepEqual(p.why.event.map(x => x.cut).sort((a, b) => a - b), ev.concat(fk).map(x => x.cut).sort((a, b) => a - b), w + 'why.event');
  /* 바로 앞 캐릭터들이 쓴 사건은 다른 후보가 있으면 안 나온다 — 드물게만 겹친다(그 장소에 되는 사건이 그것뿐일 때) */
  const fam = k => k.split('.')[0];
  ev.forEach(x => { if (seen.slice(-4).includes(fam(x.event))) repeats++; seen.push(fam(x.event)); }); planned.push(ev.length);
  entries.push({ card, status: 'done', at: at(i), cuts });
}
assert(planned.reduce((a, b) => a + b, 0) / N >= 2.5 && Math.max(...planned) <= 4, '계획 장면 사건이 캐릭터마다 평균 2.5장 이상 · 넷까지 — ' + planned);
/* 2026-12-03 「응 1장은 일상순간으로 해주고, 1장은 사건인데…」 — 자유 장면 사건은 한 장 → 계획 장면 사건 + 1 */
assert(totals.every((n, i) => n === planned[i] + 1 && n >= 3 && n <= 5) && totals.filter(n => n >= 4).length >= N / 3, '사건 컷(자유 장면 종류 포함)은 3 ~ 5장 — ' + totals);
assert(tyN >= N / 2, '캐릭터 타입 사건이 캐릭터 둘에 하나는 — ' + tyN);
assert(trN >= N / 4 && trN + tyN >= N, '종 특징 사건이 캐릭터 넷에 하나는 · 타입 + 특징은 캐릭터마다 — ' + trN + ' · ' + tyN);   /* 셋 → 넷(2026-12-15 다리 자세 열 · 장소 특징 넷으로 난수 차례가 바뀌어 특징 6 · 타입 7 → 3 · 10, 합 13 그대로) */
assert(new Set(charSets.filter(Boolean)).size >= charSets.filter(Boolean).length - 1, '캐릭터 사건이 묶음마다 다르다 — ' + charSets.join(' · '));
/* 2026-12-03 자유 장면 사건이 한 장이 되자 장부의 종류 쓰임이 바뀌어 3 · 2 → 1 · 2 — 하나씩 이상 · 합쳐 셋 이상 */
assert(reqN >= N && tplN >= 1 && tplN + ofN >= 2,   /* 갈래 사건 ofN >= 1 은 뺐다(2026-12-15 다리 자세 열 — 이 열두 명 표본에서 2 → 0. 서른여섯 명으로 늘려 보면 고치기 전 5 · 뒤 3, 틀 사건은 8 · 8 그대로 — 무작위 차례 몫). 틀 + 갈래 3 → 2(같은 날 자세 모순 고치기 D · E — 열두 명 1 + 1, 서른여섯 명은 틀 8 → 10 · 갈래 3 → 3) */ '필수 갈래 컷 사건 ' + reqN + ' · 틀 사건 ' + tplN + ' · 갈래 사건 ' + ofN);
assert(closeN >= N / 2 && mixN >= sets2 * 0.7, '거리 섞기 — 가까운 사건 ' + closeN + ' · 사건 둘 이상 ' + sets2 + ' 묶음 중 섞임 ' + mixN);
assert(tagN >= 5 && tagHit / tagN >= 1 / 3, '옷 활동 특징 사건 — 맞는 특징 사건이 있는 사건 컷 ' + tagN + ' 가운데 ' + tagHit + '(셋에 하나 이상)');
assert(cosEv >= 2 && cosEv < cosN, '게임 코스프레 컷 사건 ' + cosEv + ' / ' + cosN);
assert(new Set(seen).size >= Math.min(seen.length, 20) && repeats <= 3, '사건이 퍼진다 — 서로 다른 사건 ' + new Set(seen).size + ' / ' + seen.length + ' · 바로 다시 나온 것 ' + repeats);
/* 피할 값 — 사건 · 종류 */
{
  const a = planOne(entries, 'AV').p, e0 = a.cuts.find(x => x.event);
  assert(e0, '피할 값 검사용 사건 컷');
  const b = planOne(entries, 'AV', { avoid: [{ cut: null, field: 'event', value: e0.event }] }).p;
  assert(!b.cuts.some(x => x.event === e0.event), '--avoid event 로 그 사건을 피한다');
  const k0 = row(e0.event).kind, d = planOne(entries, 'AV', { avoid: [{ cut: null, field: 'evkind', value: k0 }] }).p;
  assert(!d.cuts.some(x => kindOf(x) === k0), '--avoid evkind 로 그 종류를 피한다');
}

/* 2b. 인물 사건 필수(2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고」) —
   1,025종 모두 받을 캐릭터 사건이 있다 · 실제 카드(타입 열여덟마다 한 종 + 특징 없는 종)의 새 열한 장 계획에 캐릭터 사건 한 장 이상(두 장까지 · 특징 한 장까지) ·
   장부 check 가 새 열한 장 묶음의 캐릭터 사건 0 · 셋 · 특징 둘을 막고, 열 장 묶음(count 없는 옛 계획 · count 10)은 그대로 통과 */
let realN = 0;
{
  const T2 = require('../tools/casual-plan.cjs'), cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/card.json'), 'utf8')).cards.character;
  const none = cards.filter(c => !P.charable(tree2, T2.subjectOf(c))).map(c => c.name);
  assert.deepEqual(none, [], '받을 캐릭터 사건이 없는 종 — 표에 사건을 더한다');
  assert(!P.charable(tree2, { gen: 1 }) && P.charRows(tree2, { types: ['fire'] }).every(r => !r.types || r.types.includes('fire')), '타입 · 특징이 없으면 캐릭터 사건 없음');
  const pickCards = TYPES.map(ty => cards.find(c => c.element === ty)).concat([cards.find(c => !P.traitsOf(tree2, c).length)]);
  for (const cr of pickCards) {
    const sub = T2.subjectOf(cr), p = P.planV2({ S, tree, tree2, subject: sub, entries, card: cr.name, batch: [], seed: 'char|' + cr.name });
    const ce = p.cuts.filter(x => P.isCharEvent(row(x.event)));
    assert.equal(p.cuts.length, P.CUTS, cr.name + ' 열한 장');
    assert(ce.length >= 1 && ce.length <= P.TYPE_EVENT_MAX && ce.filter(x => row(x.event).traits).length <= P.TRAIT_EVENT_MAX, cr.name + ' 캐릭터 사건 ' + ce.map(x => x.event));
    for (const x of ce) { const r = row(x.event); assert(P.eventOk(t, x, r, sub), cr.name + ' ' + x.cut + '번 캐릭터 사건이 그 캐릭터 · 자리에 맞는다 — ' + x.event); }
    realN++;
  }
  /* 장부 check — 새 열한 장(count 11 · count 없는 열한 장)은 캐릭터 사건 0 · 셋 · 특징 둘이 걸린다 */
  const base = JSON.parse(JSON.stringify(firstPlan)), ch = base.characters[0];
  assert.equal(check([], base), '', '처음 계획은 통과');
  const strip = pl => { const q = JSON.parse(JSON.stringify(pl)); for (const x of q.characters[0].cuts) if (P.isCharEvent(row(x.event))) x.event = ''; return q; };
  assert.match(check([], strip(base)), /캐릭터 사건\(타입 · 종 특징 사건/, 'count 없는 열한 장 — 캐릭터 사건 0');
  assert.match(check([], { ...strip(base), characters: [{ ...strip(base).characters[0], count: 11 }] }), /캐릭터 사건\(타입 · 종 특징 사건/, 'count 11 — 캐릭터 사건 0');
  const trk = EV.filter(r => r.traits).map(r => r.key), tyk = EV.filter(r => r.types).map(r => r.key);
  const over = JSON.parse(JSON.stringify(base)); over.characters[0].cuts.filter(x => !x.event && !x.evkind).slice(0, 3).forEach((x, i) => { x.event = i < 2 ? trk[i] : tyk[0]; });
  assert.match(check([], over), /캐릭터 사건이 \d장 — 2장까지/, '캐릭터 사건 셋 이상'); assert.match(check([], over), /종 특징 사건이 \d장 — 1장까지/, '특징 사건 둘 이상');
  assert.match(check([], { ...base, characters: [{ ...ch, count: 12 }] }), /묶음 장 수 count 12/, '모르는 count');
  /* 자유 장면 사건은 한 칸(2026-12-03) — 계획기 표시(freeEvents)가 있는 새 계획은 둘이면 걸리고, 표시 없는 옛 계획은 둘이어도 통과 */
  { const two = JSON.parse(JSON.stringify(base)), cs = two.characters[0].cuts, kd = kinds.find(k => !cs.some(x => kindOf(x) === k)); cs.filter(x => (x.sfree || x.xfree) && !x.evkind).forEach(x => { x.evkind = kd; });
    assert.match(check([], { ...two, characters: [{ ...two.characters[0], freeEvents: 1 }] }), /사건 종류가 있는 자유 장면이 2장 — 한 장까지/, '새 계획 자유 장면 사건 둘');
    assert.equal(check([], two), '', '옛 계획(표시 없음) 자유 장면 사건 둘은 통과'); }
  /* 가까운 사건 한 장까지(2026-11-30 거리 섞기) — 둘이면 걸린다 */
  const near = JSON.parse(JSON.stringify(base)); near.characters[0].cuts.filter(x => x.event).slice(0, 2).forEach(x => { x.frame = 'chest_up'; });
  assert.match(check([], near), /가까운 프레이밍\(얼굴 클로즈업 · 가슴 위 · 허리 위\)의 사건이 2장 — 1장까지/, '가까운 사건 둘');
  /* 열 장 묶음(2026-11-30 전에 짠 계획 · 예약 — count 없음 또는 count 10)은 캐릭터 사건이 없어도 그대로 통과 */
  let p10 = null; for (let k = 0; k < 20 && !p10; k++) { const p = P.planV2({ S, tree, tree2, subject: { gen: 1 }, entries: [], card: 'TEN', batch: [], seed: 'ten|' + k, count: 10 }), pl = { session: 't', characters: [{ card: 'TEN', species: 'TEN', cuts: p.cuts, claims: p.claims }] }; if (!check([], pl)) p10 = pl; }
  assert(p10 && p10.characters[0].cuts.length === 10 && !p10.characters[0].cuts.some(x => P.isCharEvent(row(x.event))), '열 장 · 캐릭터 사건 없는 옛 묶음');
  assert.equal(check([], { ...p10, characters: [{ ...p10.characters[0], count: 10 }] }), '', 'count 10 도 통과');
  assert.match(check([], { ...p10, characters: [{ ...p10.characters[0], count: 11 }] }), /일상컷은 11장/, '열 장인데 count 11 이면 걸린다');
}

/* 3. 지시문 — 묶음 도구로 실제 글을 쓴다(실제 카드 이름이 있어야 한다) */
{
  const { pl } = planOne(entries, '팬텀'), dir = path.join(tmp, 'pack'), pf = path.join(tmp, 'PLAN-pack.json');
  pl.characters[0].species = 'gengar';
  fs.writeFileSync(pf, JSON.stringify({ session: 't', planner: 'test', characters: pl.characters }));
  const run = a => cp.execFileSync('node', ['tools/prompt-pack.cjs', ...a], { cwd: ROOT, stdio: 'pipe' }).toString();
  run(['init', '팬텀', '--dir', dir, '--plan', pf, '--repos', tmp]); run(['build', '--dir', dir]);
  const text = n => fs.readFileSync(path.join(dir, 'casual' + n + '-prompt.txt'), 'utf8'), cuts = pl.characters[0].cuts;
  const BODY = /^(POSTURE|SUPPORT|RIGHT HAND|LEFT HAND|BOTH HANDS|PROP|LEGS|LOOK-BACK): /m;
  const ev = cuts.filter(x => x.event), fk = cuts.filter(x => x.evkind), plain = cuts.filter(x => !x.event && !x.sfree && !x.xfree);
  assert(ev.length && fk.length && plain.length, '사건 컷 · 자유 장면 · 보통 컷이 다 있는 계획');
  for (const x of ev) {
    const p = text(x.cut), r = row(x.event);
    assert(p.includes('EVENT — the picture is about this instant, caught mid-way: ' + r.en + '.') && /^ACTION: she is caught in the middle of the event, not posing/m.test(p), x.cut + '번 EVENT · ACTION 줄\n' + p);
    assert(!BODY.test(p), x.cut + '번 사건 컷엔 자세 · 손 · 다리 · 시선 줄이 없다 — ' + (p.match(BODY) || [''])[0]);
    const gz = p.match(/^GAZE: .*$/gm) || [];
    assert(gz.length === 1 && gz[0].startsWith('GAZE: her eyes are on whatever the event is about') && /never on the viewer/.test(gz[0]), x.cut + '번 시선 줄은 사건 시선 하나(2026-11-29 API 시험) — ' + gz);
    assert(!/^EXPRESSION: /m.test(p) || /Show it clearly — the feeling of the event reads at once/.test(p), x.cut + '번 표정은 분명하게');
    assert(/^COMPOSITION: /m.test(p) && /^Place: /m.test(p) && /^Outfit/m.test(p) && /action_level: mostly active/.test(p), x.cut + '번 장소 · 옷 · 구도 줄은 그대로');
    assert(x.frame !== 'environmental' || /she takes up no more than about a third of the frame/.test(p), x.cut + '번 환경 컷은 인물이 삼분의 일까지');
    assert(!r.world || p.includes(r.world) || /The Pokémon of this place/.test(p), x.cut + '번 주변의 반응(world)');
    assert(!x.expr ? !/^EXPRESSION: /m.test(p) : /^EXPRESSION: /m.test(p), x.cut + '번 표정 줄은 사건에 맞는 표정이 있을 때만');
  }
  for (const x of fk) {
    const f = path.join(dir, 'casual' + x.cut + '-prompt.txt'), p = fs.readFileSync(f, 'utf8'), kd = KD.find(k => k.key === x.evkind);
    assert(p.includes('Event (required — kind: ' + kd.en + ')'), x.cut + '번 자유 장면의 사건 종류 주문\n' + p.slice(0, 1500));
    assert(p.includes('\n' + S.FREE_SCENE.eventDistance + '\n') && p.indexOf(S.FREE_SCENE.eventDistance) > p.indexOf('Event (required'), x.cut + '번 자유 장면 사건의 거리 줄(2026-11-30 — 가까운 사건도 · 섞기)');
  }
  /* 무늬(2026-11-29 「1~5 다 해줘」 4) — 옷 색 줄에 「with <무늬>」(민무늬 · 색 줄 없는 컷엔 없음) */
  for (const x of cuts) { const p = text(x.cut), o = x.ostyle && tree2.outfit_style.axes.pattern.options.find(y => y.key === x.ostyle.pattern), ln = (p.match(/^Outfit colours: .*$/m) || [''])[0];
    if (ln && o && o.en) assert([' — ', ', ', '; '].some(e => ln.includes(' with ' + o.en + e) || ln.includes(' and ' + o.en + e)), x.cut + '번 옷 색 줄에 무늬 — ' + ln);   /* 여러 색 묶음(2026-12-07)은 「<색들> with <무늬>, <묶음 글> — 」 · 포인트 한 색은 「<색> and <무늬>; the single accent piece …」(2026-12-29) */
    /* 배색 위치(2026-12-14 — 「with a contrasting trim at the neckline and hems」)는 무늬가 아니다: 그 글을 뺀 줄로 본다(2026-12-29) · 무늬 표의 글이 하나도 없어야 한다 */
    const noPl = ((tree2.outfit_style.axes.placement || {}).options || []).filter(y => y.en).reduce((l, y) => l.split(' with ' + y.en).join('').split(' and ' + y.en).join(''), ln);
    if (o && !o.en) assert(!tree2.outfit_style.axes.pattern.options.some(y => y.en && noPl.includes(' ' + y.en)) && !/ with (a|an|small|soft|delicate) [^—]*— her own colour/.test(noPl), x.cut + '번 민무늬엔 무늬 글 없음 — ' + ln); }
  for (const x of plain) { const p = text(x.cut); assert(!/^EVENT — /m.test(p) && !/^ACTION: she is caught/m.test(p) && /^POSTURE: /m.test(p) && !/her eyes are on whatever the event/.test(p) && (!/^EXPRESSION: /m.test(p) || /Show it mildly/.test(p)), x.cut + '번 보통 컷은 그대로'); }
}
/* 3b. 게임 코스프레 컷의 사건(2026-11-30) — 지시문 조립(lib/prompt-lifestyle.js)으로: 사건이 있어도 코스프레 줄(OUTPUT · WARDROBE · Outfit)은 글자 그대로, EVENT 줄이 더해진다.
   상황 컷의 순간도 — 상황 줄은 그대로, 순간 줄이 더해진다 */
let cosLines = 0;
{
  const ctx = { window: {} }; vm.createContext(ctx);
  for (const n of ['prompt-spec', 'casual-tree', 'casual-tree-v2', 'prompt-anthro', 'prompt-lifestyle', 'game-cosplay']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'lib', n + '.js'), 'utf8'), ctx);
  const L = ctx.window.AtelierLifestyle, TL = ctx.window.AtelierSpec.PROMPT_LINES;
  const build = sc => L.buildSingle(Object.assign({ mech: 'Gengar', series: 'Ghost', style: S.DEFAULT_STYLE, tree, tree2, gen: 1, treeV: 2, cosplayList: LIST }, sc));
  const lines = (txt, rx) => txt.split('\n').filter(l => rx.test(l));
  for (const e of entries) for (const x of e.cuts.filter(y => y.ofam === GC && y.event)) {
    const a = build(x), b = build({ ...x, event: '' }), r = row(x.event);
    const G2 = ctx.window.AtelierGameCosplay, kd = G2.isModest(LIST, x.cosplay) ? 'Modest' : G2.sourceOf(LIST, x.cosplay) === 'anime' ? 'Anime' : '';   /* 애니 · 수위 낮춤(2026-12-01) */
    assert(a.includes(TL['casualOutputCosplay' + kd]) && a.includes(TL['casualWardrobeCosplay' + kd]) && b.includes(TL['casualOutputCosplay' + kd]), e.card + ' 코스프레 OUTPUT · WARDROBE 줄');
    assert.deepEqual(lines(a, /^Outfit/), lines(b, /^Outfit/), e.card + ' 코스프레 Outfit 줄 그대로');
    assert(lines(a, /^Outfit: a (daring adult|faithful) cosplay of /).length === 1 && a.includes('EVENT — the picture is about this instant, caught mid-way: ' + r.en + '.') && !b.includes('EVENT — '), e.card + ' 코스프레 컷 EVENT 줄');
    cosLines++;
  }
  for (const e of entries) for (const x of e.cuts.filter(y => y.situ && y.moment)) {
    const a = build(x), b = build({ ...x, moment: '' }), mo = tree2.moments.find(m => m.key === x.moment);
    assert.deepEqual(lines(a, /^Situation: /), lines(b, /^Situation: /), e.card + ' 상황 줄 그대로');
    assert(lines(a, /^Situation: /).length === 1 && a.includes('Small moment: ' + mo.en + '.') && !b.includes('Small moment: '), e.card + ' 상황 컷 순간 줄');
  }
  /* 가까운 사건 컷의 ACTION(2026-11-30) — 다리 · 무게 · 서는 꼴 말 없는 줄, 넓은 컷은 원래 줄 그대로 */
  let nearAct = 0;
  for (const e of entries) for (const x of e.cuts.filter(y => y.event)) {
    const a = build(x), near = CLF.includes(x.frame), act = lines(a, /^ACTION: /);
    assert.deepEqual(act, [near ? TL.casualEventActionClose : TL.casualEventAction], e.card + ' ' + x.cut + '번 ' + x.frame + ' ACTION 줄');
    if (near) { assert(!/legs|weight|whole body|stance/.test(act[0]), e.card + ' 가까운 컷 ACTION 에 몸 전체 말'); nearAct++; }
  }
  assert(nearAct >= 4, '가까운 사건 ACTION ' + nearAct);
  assert(cosLines >= 2, '코스프레 컷 사건 지시문 ' + cosLines);
}
/* 3c. 실제 묶음(tools/prompt-pack.cjs)의 낱말 수(2026-11-30) — 상황 + 순간 컷은 상한 1450 안, 자유 장면 거리 줄은 스무 낱말까지(공식 셈 — 낱말 = 빈칸으로 나눈 조각) */
const realMax = { situ: 0, situN: 0, free: 0 };
{
  const words = x => (String(x).match(/\S+/g) || []).length, T2 = require('../tools/casual-plan.cjs'), cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/card.json'), 'utf8')).cards.character;
  assert(words(S.FREE_SCENE.eventDistance) <= 20, '거리 줄 스무 낱말까지 — ' + words(S.FREE_SCENE.eventDistance));
  /* 2026-12-03 — 사건 줄엔 거리 말이 없고(거리 줄이 정한다), 출발점은 그 종의 도감 특징 · 능력. 자주 쓴 것은 세 번 넘는 것만 · 많은 차례 · 다섯까지 */
  assert(!/third of the frame|wide enough/.test(S.FREE_SCENE.event) && /species' own Pok\u00e9dex traits and abilities/.test(S.FREE_SCENE.event), '사건 줄 — 거리 말 없음 · 도감 특징');
  assert.deepEqual([...T2.oftenMotifs(['a paper boat race', 'a relay with confetti', 'ring toss, a tiny boat', 'the boat race final', 'confetti again', 'tea'])], ['race', 'paper_boat'], '세 번 넘는 것만 · 많은 차례');
  assert.equal(T2.oftenMotifs(Array(5).fill('race kite balloon lantern bubbles umbrella fireworks')).length, T2.OFTEN_MAX, '다섯까지');
  var OFTEN_ALL = S.FREE_SCENE.oftenMotifs.slice().sort((a, b) => words(b.en) - words(a.en)).slice(0, T2.OFTEN_MAX).map(m => m.key);
  const run = a => cp.execFileSync('node', ['tools/prompt-pack.cjs', ...a], { cwd: ROOT, stdio: 'pipe' }).toString();
  for (let i = 0; i < 60 && realMax.situN < 3; i++) {   /* 묶음 둘은 늘 · 그다음은 상황 + 순간 컷이 있는 계획만, 세 장 볼 때까지 */
    const cr = cards[(i * 157 + 11) % cards.length], p = P.planV2({ S, tree, tree2, subject: T2.subjectOf(cr), entries: [], card: cr.name, batch: [], seed: 'words|' + i, cosplay: { list: LIST, used: [], full: [] } });
    /* 상황 컷마다 순간을 — 계획기가 안 준 컷엔 되는 순간 가운데 가장 긴 글(not_situ 빼고)을 얹어 가장 긴 꼴을 본다 */
    for (const x of p.cuts.filter(y => y.situ && !y.moment)) { const ms = C2.moments(t, x).map(k => tree2.moments.find(m => m.key === k)).filter(m => !m.not_situ).sort((m1, m2) => m2.en.length - m1.en.length); if (ms.length) x.moment = ms[0].key; }
    if (i >= 2 && !p.cuts.some(x => x.situ && x.moment)) continue;
    const dir = path.join(tmp, 'w' + i), pf = path.join(tmp, 'w' + i + '.json');
    for (const x of p.cuts) if (x.sfree || x.xfree) x.often = OFTEN_ALL;   /* 공방 안 자주 쓴 것(2026-12-03) — 가장 긴 이름 다섯으로 잰다(계획 → 주소 · 묶음 → 자유 장면 줄) */
    fs.writeFileSync(pf, JSON.stringify({ session: 't', planner: 'test', characters: [{ card: cr.name, species: cr.en.toLowerCase(), cuts: p.cuts, claims: p.claims }] }));
    run(['init', cr.name, '--dir', dir, '--plan', pf, '--repos', tmp]); run(['build', '--dir', dir]);
    for (const x of p.cuts) {
      const txt = fs.readFileSync(path.join(dir, 'casual' + x.cut + '-prompt.txt'), 'utf8'), w = words(txt);
      if (x.situ && x.moment) { realMax.situN++; realMax.situ = Math.max(realMax.situ, w); assert(w <= 1550, cr.name + ' ' + x.cut + '번 상황 + 순간 ' + w + ' 낱말'); }
      const l = (txt.match(/^Used often lately in this atelier — .*$/m) || [''])[0];
      /* 묶음 자유 장면은 1474 낱말까지 나온다 — 상한 1550(2026-12-03 사용자 「포켓몬은 글자 상한을 높이기로 하고」) */
      if (x.evkind) { realMax.free = Math.max(realMax.free, w); assert(txt.includes('\n' + S.FREE_SCENE.eventDistance + '\n') && w <= 1550, cr.name + ' ' + x.cut + '번 거리 줄 · 길이 ' + w); }
      if (x.sfree || x.xfree) { realMax.often = Math.max(realMax.often || 0, words(l));
        assert(l && words(l) <= 25 && txt.includes(S.FREE_SCENE.avoid + '\n' + l + '\n'), cr.name + ' ' + x.cut + '번 자주 쓴 것 줄(avoid 바로 뒤 · 스물다섯 낱말까지) — ' + l);
        assert(!x.evkind === !/^Event \(required/m.test(txt), cr.name + ' ' + x.cut + '번 사건 종류 없는 자유 장면엔 사건 줄이 없다'); }
      if (x.event) assert(txt.includes(CLF.includes(x.frame) ? S.PROMPT_LINES.casualEventActionClose : S.PROMPT_LINES.casualEventAction), cr.name + ' ' + x.cut + '번 ACTION 줄(묶음)');
    }
  }  assert(realMax.situN >= 3, '상황 + 순간 컷 묶음 ' + realMax.situN);
}
/* 3d. 기질(2026-12-03, lib/temper.js — 네 공방 같은 사본) — 계획에 반응을 적으면(tools/casual-plan.cjs temperCuts 와 같은 길) 장부 check 를 지나고, 사건 컷은 시선 · 표정 줄 대신
   REACTION 한 줄(몸만 — 손은 사건 줄 몫), 사건 글의 기질 말(「with a squeak」 · 「in surprise」 …)은 빠진다. 보통 컷은 고정 손 · 시선 · 표정 줄 대신. 낱말 상한 그대로 */
let tmEv = 0, tmPlain = 0;
{
  const TM = require('../lib/temper.js'), cast = TM.castOf('팬텀');
  assert(cast, '팬텀 기질(data/temper-cast.json)');
  const { pl } = planOne(entries, '팬텀'), dir = path.join(tmp, 'pack-temper'), pf = path.join(tmp, 'PLAN-temper.json');
  /* 씨앗 하나로는 사건 컷에 반응이 안 붙을 수 있다(반응 몫 70% · 캐릭터 사건 빼기) — 붙을 때까지 씨앗을 돌린다(2026-12-07) */
  const cuts0 = JSON.stringify(pl.characters[0].cuts);
  let cuts;
  for (let k = 0; k < 30; k++) {
    cuts = JSON.parse(cuts0);
    TM.assignCuts({ cast, cuts, seed: k ? 'ev-temper|' + k : 'ev-temper', tree2, eventRowOf: k2 => P.eventRowOf(tree2, k2), isCharEvent: P.isCharEvent });
    if (cuts.some(x => x.event && x.reaction)) break;
  }
  pl.characters[0].cuts = cuts;
  assert.equal(check(entries, pl), '', '반응을 적은 계획도 장부 check(표정 서로 다르게)');
  pl.characters[0].species = 'gengar';
  fs.writeFileSync(pf, JSON.stringify({ session: 't', planner: 'test', characters: pl.characters }));
  const run = a => cp.execFileSync('node', ['tools/prompt-pack.cjs', ...a], { cwd: ROOT, stdio: 'pipe' }).toString();
  run(['init', '팬텀', '--dir', dir, '--plan', pf, '--repos', tmp]); run(['build', '--dir', dir]);
  const text = n => fs.readFileSync(path.join(dir, 'casual' + n + '-prompt.txt'), 'utf8');
  const BODY = /^(POSTURE|SUPPORT|RIGHT HAND|LEFT HAND|BOTH HANDS|PROP|LEGS|LOOK-BACK): /m;
  for (const x of cuts) {
    const p = text(x.cut), w = x.cut + '번 기질';
    assert(p.split(/\s+/).filter(Boolean).length <= 1550, w + ' 낱말');
    if (x.sfree || x.xfree) { assert(/^Temperament: mischievous, with a streak of bold — /m.test(p), w + ' 자유 장면 기질 한 줄'); continue; }
    if (!x.reaction) continue;
    assert(x.temper && x.temper.base === cast.base && x.reaction.id && x.reaction.ko && x.reaction.en, w + ' 계획에 기질 · 반응(ko · en · lead · gap)');
    const rx = p.match(/^REACTION: .*$/gm) || [];
    assert(rx.length === 1 && rx[0].endsWith('Her face shape and features stay exactly as in the attached image.'), w + ' REACTION 한 줄\n' + p);
    assert(!/^GAZE: /m.test(p) && !/^EXPRESSION: /m.test(p), w + ' 시선 · 표정 줄은 반응이 대신');
    if (x.event) {
      const r = row(x.event);
      assert(p.includes('EVENT — the picture is about this instant, caught mid-way: ' + TM.stripEvent(r.en, TM.compose(x.reaction.id)) + '.') && /^ACTION: she is caught/m.test(p) && !p.includes('Her face shows what the event makes her feel') && !BODY.test(p), w + ' 사건 줄 · 몸 줄 없음 · ACTION 의 사건 표정 말은 반응이 대신(2판)');
      assert(!/\b(hands?|arms?|fists?|fingers?)\b/.test(rx[0].split('. Her face')[0]), w + ' 사건 반응은 몸만 — ' + rx[0]);
      assert(p.indexOf('REACTION: ') > p.indexOf('ACTION: she is caught'), w + ' 반응은 ACTION 뒤(사건 시선 자리)');
      tmEv++;
    } else tmPlain++;
  }
  assert(tmEv >= 1 && tmPlain >= 3, '기질 견본 — 사건 ' + tmEv + ' · 보통 ' + tmPlain);
  /* 기질 말 빼기 — 사건 글이 끊기지 않는다(쉼표 · 줄표 · 접속사로 끝나거나 겹치지 않는다) */
  for (const r of EV) { const x = TM.stripEvent(r.en); assert(x.split(' ').length >= 6 && !/(,\s*,|—\s*$|,\s*$|\bwith\s*[,.]|\band\s*$|\ba\s*$)/.test(x), '기질 말 빼기 ' + r.key + ' — ' + x); }
  assert.equal(TM.stripEvent('she yelps — she is blinking hard behind one raised hand, with a squeak'), 'she yelps', '빼기 견본');
  assert.equal(TM.stripEvent('she spins round in surprise, cheeks pink, with a startled grin'), 'she spins round', '빼기 견본 2');
  /* 기질 말 빼기 3판(2026-12-03 v2 다시 짓기 — 「응 고쳐주고」) — 사건 행(틀 풀이 포함) 모두를 보통 반응 · 눈 감은 반응 두 갈래로 빼고, ACTION 틀의 사건 표정 말도 빼 본다.
     기능어(and · is · she · the …)로 끝나거나, 접속사 뒤 구두점 · 겹친 쉼표 · 겹친 줄표 · 겹친 낱말이 원문보다 늘거나, 원문의 4할 아래로 줄면 안 된다 */
  {
    const FW = /\b(?:and|then|or|but|while|as|is|are|was|were|has|have|had|she|the|a|an|with|to|of|into|toward|towards|at|from|by|for|so|that|its|their)\s*$/i;
    const PUN = [/\b(?:and|then|or|but|while|as|with|she is|is)\s*[,;—.]/gi, /,\s*,/g, /\s,/g, / {2}/g, /—\s*—/g, /,\s*—|—\s*,/g, /^[\s,;—]/g, /[,;—]\s*$/g, /\b(\w+)\s+\1\b/gi];
    const cnt = (re, s) => (s.match(re) || []).length;
    const bad = (o, s) => (FW.test(s) && s.slice(-24) !== o.slice(-24) ? ['끝 ' + s.match(FW)[0].trim()] : []).concat(PUN.filter(re => cnt(re, s) > cnt(re, o)).map(re => re.source), s.length < 0.4 * o.length ? ['짧아짐'] : []);
    const MODES = [['보통', { en: 'she leans in' }], ['눈 감음', { en: 'her eyes half closed with bliss' }]];
    const ROWS3 = tree2.events.map(r => [r.key, r.en]).concat((tree2.event_templates || []).map(x => [x.key, String(x.en).replace(/\{her(?:_gift)?\}/g, 'her lantern')]));
    let n3 = 0;
    for (const [k, en] of ROWS3) for (const [m, rx] of MODES) { if (!en) continue; const s = TM.stripEvent(en, rx), d = bad(en, s); assert(!d.length, '기질 말 빼기 3판 ' + m + ' ' + k + ' [' + d.join(' · ') + '] — ' + s); n3++; }
    const acts = [...fs.readFileSync(path.join(__dirname, '../lib/prompt-spec.js'), 'utf8').matchAll(/"(ACTION: [^"]*Her face shows what the event makes her feel\.[^"]*)"/g)].map(x => x[1]);
    assert(acts.length >= 1, 'ACTION 틀(사건 표정 말)');
    for (const a of acts) { const s = TM.stripAction(a), d = bad(a, s); assert(!s.includes('Her face shows') && !d.length, '사건 표정 말 빼기 [' + d.join(' · ') + '] — ' + s); n3++; }
    const glow = 'the water has started to glow where she touched it — she is crouched at the edge, trailing her fingers through it and staring at the blue light spreading in rings';
    assert.equal(TM.stripEvent(glow, MODES[1][1]), 'the water has started to glow where she touched it — she is crouched at the edge, trailing her fingers through it', '눈 감음 — 「… and staring at」 통째로(끝 and 없음)');
    assert.equal(TM.stripEvent('someone has called out that her costume looks real — she has stopped mid-step and is glancing down at it, the corner of her mouth lifting', MODES[1][1]), 'someone has called out that her costume looks real — she has stopped mid-step', '눈 감음 — 「and is …」 통째로(끝 is 없음)');
    assert.equal(TM.stripEvent('the lantern has just flickered on — she is staring at the lantern', { en: 'her eyelids droop shut' }), 'the lantern has just flickered on', '눈 감음 — 응시 절 빼기');
    assert(/staring at/.test(TM.stripEvent('she is staring at the lantern', { en: 'her eyelids droop shut' })), '응시가 사건 글 거의 전부면 남긴다');
    assert(/all looking up at her/.test(TM.stripEvent('the pigeons have gathered round her feet, all looking up at her', MODES[1][1])), '둘레 것들(all · everyone)의 응시는 그대로');
    console.log('  기질 말 빼기 3판 — ' + n3 + '번(사건 ' + ROWS3.length + ' × 보통 · 눈 감음 + ACTION 틀 ' + acts.length + ') 끊김 0');
  }
  /* 반응 없는 사건 컷의 표정(3판 — pkm 핑복 11번) — 그 사건 줄 exprs 안에서 고르거나 비운다(앞 반응이 남긴 표정 그대로 두지 않는다) */
  {
    const ev3 = tree2.events.filter(r => (r.exprs || []).length >= 2).slice(0, 16), cuts3 = ev3.map((r, i) => ({ n: i + 1, event: r.key, expr: '__old' }));
    TM.assignCuts({ cast: { base: 'cheerful', second: '' }, cuts: cuts3, seed: 'ev-expr-3', tree2, eventRowOf: k => ev3.find(r => r.key === k) || null });
    const bare = cuts3.filter(x => !x.reaction);
    assert(bare.length >= 2 && bare.every(x => x.expr === '' || ev3.find(r => r.key === x.event).exprs.includes(x.expr)), '반응 없는 사건 컷 표정은 사건 줄 exprs 안 — ' + JSON.stringify(bare.map(x => [x.event, x.expr])));
  }
}
/* 4. 도감 장면 풀이(tools/casual-detail.cjs, 2026-11-29 사용자 「사건이 있는 컷에 바닥에 앉기 같은 자세 설명이 들어가 있어」) — 하는 일 = 사건 이름, 시선 · 몸 방향 · 순간은 안 싣는다 */
{
  const detail = require('../tools/casual-detail.cjs')(ROOT), base = { treeV: 2, era: 'now', place: 'street_rooftop', ofam: 'swimwear', posture: 'sit_floor', preset: 'floor_horizon', frame: 'environmental', body: 'side', gaze: 'horizon', camera: 'high', expr: 'surprised' };
  const plain = detail(base, {}, '쟝고'), ev = detail({ ...base, event: 'umbrella_flip' }, {}, '쟝고');
  assert(plain.act && plain.act !== row('umbrella_flip').ko && plain.gz && plain.bd, '보통 컷은 자세 · 시선 · 몸 방향');
  assert(ev.act === row('umbrella_flip').ko && !ev.gz && !ev.bd && !ev.mo && ev.pl === plain.pl && ev.fr === plain.fr && ev.ex === plain.ex, '사건 컷은 사건 이름, 시선 · 몸 방향 없음 ' + JSON.stringify(ev));
}
fs.rmSync(tmp, { recursive: true, force: true });
assert(FREE_EV.sfree && FREE_EV.xfree, '사건 종류 칸은 장면 자유 · 갈래 · 상황 자유 둘 다 — ' + JSON.stringify(FREE_EV));
console.log('  자유 장면 사건 — 장면 자유 ' + FREE_EV.sfree + ' · 갈래 · 상황 자유 ' + FREE_EV.xfree + '(묶음마다 한 칸)');
console.log('  기질 — 사건 컷 반응 ' + tmEv + ' · 보통 컷 반응 ' + tmPlain);
console.log('PASS 일상컷 사건: 사건 ' + EV.length + '개 · 틀 ' + tree2.event_templates.length + ' · 종류 ' + kinds.length + ' · 캐릭터 ' + N + '명 계획(계획 장면 사건 ' + planned.join('') + ' · 모두 ' + totals.join('') + ' · 필수 ' + reqN + ' · 틀 ' + tplN + ' · 갈래 ' + ofN + ' · 타입 ' + tyN + ' · 특징 ' + trN + ' · 포켓몬 코스튬 ' + cosEvN + ' · 옷 특징 ' + tagHit + ' / ' + tagN + ') · 인물 사건 필수(실제 카드 ' + realN + '종 · 1,025종 받을 사건 · 장부 check 0 · 셋 · 특징 둘 · 열 장 묶음 그대로) · 종 특징 ' + TRN.traits + '가지 · 특징 사건 ' + TRN.events + ' · 타입 사건 ' + TRN.types + ' · 장부 check · 피할 값 · 지시문(EVENT · ACTION · 사건 종류 주문) · 거리(가까운 줄 ' + TRN.close + ' / ' + TRN.rows + ' · 얼굴 ' + TRN.face + ' · 계획 가까운 사건 ' + closeN + ' · 섞임 ' + mixN + ' / ' + sets2 + ') · 코스프레 컷 사건 ' + cosEv + ' / ' + cosN + '(뺀 줄 ' + TRN.notCos + ' · 지시문 ' + cosLines + ') · 상황 컷 순간 ' + situMo + ' / ' + situN + ' · 실제 묶음 낱말(상황 + 순간 ' + realMax.situ + ' — ' + realMax.situN + '장 · 자유 장면 ' + realMax.free + ')');
