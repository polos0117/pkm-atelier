/* 일상컷 계획기 — lib/casual-plan.js · tools/casual-plan.cjs. node tests/casual-plan.cjs
   2026-10-29 일상컷 트리(B안) — 장면은 트리 길, 장부의 옛 칸(갈래/예시)은 변환표로 같은 길.
   - 빈 장부에서 열두 명을 차례로 정해도 매번 tools/casual-ledger.py check 를 통과한다(사람 손 없이)
   - 2026-11-09 아홉 장 — 필수 셋(역할극 · 수영복 · 란제리풍) 한 장씩 + 코스튬 한 장 + 상황 노출 한 장 + 자유 넷, 아홉 묶음이 다 다르다, 방향 · 프레이밍 같은 값 두 장까지
   - 세 명 배치 · 빈 컷 다시 채우기(일곱 장 · 세 장으로 등록된 옛 캐릭터) · 피할 값(--avoid) · 만든 컷 두기 · 같은 씨앗 같은 답
   - 생성기 주소(generatorQuery ↔ fromQuery)는 트리 위의 값만 받는다(예전 주소의 갈래·예시는 변환표로)
   - 옷 종류 말과 식이 casual-ledger.py 의 GARMENTS 와 같다
   - 옛 칸으로 쌓인 장부도 같은 길로 비교한다(같은 장소·하는 일 10명 금지가 옛 예시에도 걸린다)
   - 그림 저장소가 옆에 있으면 실제 장부로도 한 번(보고만) */
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm'), cp = require('node:child_process');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const P = require('../lib/casual-plan.js');
require('../lib/casual-tree.js');
const CT = globalThis.AtelierCasualTree;
const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, 'lib/prompt-spec.js'), 'utf8'), c);
const S = c.window.AtelierSpec;
const tree = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree.json'), 'utf8'));
const subject = { gen: 1 };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casual-plan-'));
const LEDGER = path.join(tmp, 'casual-ledger.json'), PLAN = path.join(tmp, 'plan.json');
const check = (entries, plan) => {
  fs.writeFileSync(LEDGER, JSON.stringify({ entries }));
  fs.writeFileSync(PLAN, JSON.stringify(plan));
  try { cp.execFileSync('python3', ['tools/casual-ledger.py', 'check', PLAN, '--ledger', LEDGER, '--repos', tmp], { cwd: ROOT, stdio: 'pipe' }); return ''; }
  catch (e) { return String(e.stdout); }
};
const plan = o => P.plan({ S, tree, subject, ...o });
const at = i => new Date(Date.UTC(2026, 9, 1) + i * 36e5).toISOString();
const key = x => P.pathKey(P.pathOf(tree, x));
const groupOf = x => CT.place(tree, P.pathOf(tree, x).place).group;
/* 배치 — 걸리면 씨앗을 바꿔 다시(명령줄과 같은 길) */
function batchPlan(entries, cards, tag, opts = {}) {
  let last = '';
  for (let t = 0; t < 40; t++) {
    const batch = [];
    for (const card of cards) {
      const p = plan({ entries, card, batch, seed: [tag, card, t].join('|'), ...(opts[card] || {}) });
      batch.push({ card, species: card, refill: p.refill, cuts: p.cuts, claims: p.claims });
    }
    const pl = { session: 't', characters: batch };
    last = check(entries, pl);
    if (!last) return { plan: pl, tries: t };
  }
  throw new Error('40번 안에 못 맞췄다: ' + cards.join() + '\n' + last);
}
let n = 0;

/* ── 열두 명을 차례로 — 한 명씩 정하고 등록된 것으로 친다(2026-11-12 서른 → 열둘: 10명 창을 넘기는 만큼만) ── */
const N_SEQ = 12;
const entries = [];
let tries = 0;
for (let i = 0; i < N_SEQ; i++) {
  const card = 'C' + i, r = batchPlan(entries, [card], 'seq');
  tries += r.tries;
  const ch = r.plan.characters[0];
  assert.equal(ch.cuts.length, 10);
  /* 갈래 · 상황 자유 컷(2026-11-11) — 한 장, 필수 · 코스튬 · 상황 · 옷 자유 · 얼굴 클로즈업이 아닌 컷, 옷 색 없음 */
  { const xf = ch.cuts.filter(x => x.xfree); assert.equal(xf.length, 1, card + ' 갈래 · 상황 자유 한 장'); assert.equal(ch.cuts.filter(x => x.sfree).length, 1, card + ' 장면 자유 한 장'); assert(ch.cuts.filter(x => x.sfree).every(x => x.ofree), card + ' 장면 자유는 옷 자유 가운데'); assert(xf.every(x => !P.isRequired(tree, x) && x.ofam !== 'pokemon_costume' && !x.situ && !x.ofree && x.frame !== 'face_close' && !x.ocolor), card + ' 갈래 · 상황 자유 컷'); }
  /* 옷 자유 컷(2026-11-09) — 두 장, 필수 · 코스튬 · 상황 · 얼굴 클로즈업이 아닌 컷, 옷 색 없음 */
  { const fr = ch.cuts.filter(x => x.ofree); assert.equal(fr.length, 2, card + ' 옷 자유 두 장'); assert(fr.every(x => !P.isRequired(tree, x) && x.ofam !== 'pokemon_costume' && !x.situ && x.frame !== 'face_close' && !x.ocolor), card + ' 옷 자유 컷'); }
  /* 상황 노출(2026-11-09) — 한 장, 필수 · 코스튬 · 얼굴 클로즈업이 아닌 컷에 그 옷에 맞는 것 */
  { const si = ch.cuts.filter(x => x.situ); assert.equal(si.length, 1, card + ' 상황 한 장');
    assert(!P.isRequired(tree, si[0]) && si[0].ofam !== 'pokemon_costume' && si[0].frame !== 'face_close' && P.situsFor(S, P.outfitText(tree, si[0])).includes(si[0].situ), card + ' 상황 컷: ' + JSON.stringify(si[0])); }
  for (const f of tree.required.outfits) assert.equal(ch.cuts.filter(x => x.ofam === f).length, 1, card + ' 필수 ' + f + ' 한 장(2026-11-07)');
  for (const k of ['orient', 'frame']) assert(ch.cuts.every(x => ch.cuts.filter(y => y[k] === x[k]).length <= 2), card + ' ' + k + ' 같은 값 두 장까지');
  assert.equal(new Set(ch.cuts.map(x => x.orient + '|' + x.frame)).size, 10, card + ' 같은 짝 없음');
  /* 드러내는 방식 — 같은 짝은 한 번, 한 방식은 세 장까지(2026-11-07 가디 넷이 같은 짝. 옷 종류마다 고를 수 있는 방식이 여섯 ~ 아홉이라 열네 번 고르면 셋까지 간다) */
  assert.equal(new Set(ch.cuts.map(x => x.expose.slice().sort().join('+'))).size, 10, card + ' 드러내기 짝 겹침');
  const exN = {}; ch.cuts.flatMap(x => x.expose).forEach(e => { exN[e] = (exN[e] || 0) + 1; });
  assert(Object.values(exN).every(v => v <= 4), card + ' 드러내기 한 방식이 다섯 장 이상: ' + JSON.stringify(exN));   /* 아홉 장(2026-11-09) — 첫째는 늘 목선이라 목선 하나가 넷까지 */
  /* 깊게 파인 목선(2026-11-07) — 컷마다 첫째 드러내기는 목선 */
  assert(ch.cuts.every(x => P.NECKLINE.includes(x.expose[0])), card + ' 목선 없는 컷: ' + ch.cuts.map(x => x.expose.join('+')));
  const freeFams = ch.cuts.filter(x => !P.isRequired(tree, x) && x.ofam !== 'pokemon_costume').map(x => x.ofam);
  assert.equal(new Set(freeFams).size, freeFams.length, card + ' 자유 컷 의상 계열 겹침: ' + freeFams);
  /* 옷 색(2026-11-07) — 코스튬 컷은 없음, 나머지는 표의 색, 같은 색은 두 장까지 */
  const COLS = S.OUTFIT_COLORS.map(x => x.key), cols = ch.cuts.filter(x => x.ofam !== 'pokemon_costume' && !x.ofree && !x.xfree).map(x => x.ocolor);   /* 옷 자유 컷은 색 없음(2026-11-09) */
  assert(ch.cuts.filter(x => x.ofam === 'pokemon_costume').every(x => !x.ocolor) && cols.every(x => COLS.includes(x)), card + ' 옷 색: ' + cols);
  assert(cols.every(x => cols.filter(y => y === x).length <= 2), card + ' 같은 옷 색 세 장: ' + cols);
  assert.equal(ch.cuts.filter(x => x.ofam === 'pokemon_costume').length, 1, card + ' 포켓몬 코스튬 한 장(2026-11-01)');
  assert(ch.cuts.filter(x => x.ofam === 'pokemon_costume').every(x => x.frame !== 'face_close'), card + ' 코스튬 컷엔 얼굴 클로즈업 안 씀(2026-11-02)');
  for (const x of ch.cuts) {
    assert(x.era && x.place && x.act && x.ofam && x.orient && x.frame && x.lens, '빈 값 없이: ' + JSON.stringify(x));
    assert(!x.cat && !x.ex, '새 컷은 트리 길만 적는다');
    const fixed = CT.repair(tree, x, subject, S.CLOSE_FRAMES);
    for (const k of ['era', 'place', 'act', 'ofam', 'item', 'pose', 'orient', 'lens', 'expr']) assert.equal(fixed[k] || '', x[k] || '', 'tree path ' + k + ' ' + JSON.stringify(x));
    assert.equal(x.axes.overall_intensity, 'strong'); assert.equal(x.axes.skin_exposure, 'bold'); assert.equal(x.aspect, '2:3');
    assert(x.garments.length && x.garments.every(g => P.GARMENTS[g]), '정한 옷 종류: ' + x.garments);
    const it = CT.item(tree, x.ofam, x.item);
    if (it) assert.deepEqual(x.garments, P.garmentsOf(it.en), '옷 문장의 옷 종류를 계획도 따른다: ' + x.item);
    assert(!CT.banned(tree, 'orients').includes(x.orient) && !CT.banned(tree, 'frames').includes(x.frame), '안 쓰는 값');
    if (x.frame === 'face_close') assert(!P.isRequired(tree, x), '필수 갈래 컷엔 얼굴 클로즈업이 없다');
    assert(x.expose.length === 2 && x.expose[0] !== x.expose[1] && x.expose.every(e => P.EXPOSE.includes(e)), '드러내는 방식 둘');
    assert(P.LEAD.includes(x.lead));
  }
  assert.equal(new Set(ch.cuts.map(x => x.lead)).size, P.LEAD.length, '장면 칸 첫머리가 다 돈다');
  assert.equal(new Set(ch.cuts.map(groupOf)).size, 10, '열 장은 서로 다른 장소 묶음');
  entries.push({ card, status: 'done', at: at(i), cuts: ch.cuts });
  n++;
}
/* 열두 명 동안 — 같은 장소·하는 일은 10명 안에 없고, 묶음·시대가 퍼진다 */
const seen = entries.map(e => e.cuts.map(key));
for (let i = 0; i < seen.length; i++) for (let j = Math.max(0, i - 10); j < i; j++) assert(!seen[i].some(k => seen[j].includes(k)), '10명 안 같은 장소·하는 일 ' + i + '·' + j);
const groupsUsed = new Set(entries.flatMap(e => e.cuts.map(groupOf)));
assert(groupsUsed.size >= 12, '장소 묶음이 퍼진다: ' + groupsUsed.size);
const eras = entries.flatMap(e => e.cuts.map(x => x.era)), eraN = k => eras.filter(e => e === k).length;
assert(tree.eras.every(e => eraN(e.key) > 0) && eraN('now') >= Math.max(eraN('release'), eraN('fantasy')), '시대가 퍼지고 지금이 가장 흔하다: ' + tree.eras.map(e => e.key + '=' + eraN(e.key)).join(' '));
const req = entries.map(e => e.cuts.filter(x => P.isRequired(tree, x)).map(x => x.cut).join());
assert(new Set(req).size >= 4 && req.every(r => r.split(',').length === 3), '필수 갈래 셋의 자리가 돈다: ' + req.join(' '));
assert(entries.some(e => e.cuts.some(x => x.ofam === 'retro')), '레트로는 자유 컷으로 나온다');
n += 4;

/* ── 옷 색은 그 종의 대표 색을 피한다(옷 문장이 색을 정한 컷만 예외) · 덜 쓴 색부터 ── */
{
  const named = x => { const it = CT.item(tree, x.ofam, x.item); return it && S.OUTFIT_COLORS.some(c => c.words.some(w => new RegExp('\\b' + w + '\\b').test(it.en.toLowerCase()))); };
  for (let s = 0; s < 5; s++) {
    const p = plan({ entries, card: 'Y' + s, seed: 'col' + s, subject: { gen: 1, color: 'yellow' } });
    assert(p.cuts.every(x => x.ocolor !== 'yellow' || named(x)), '대표 색 노랑을 옷에: ' + p.cuts.map(x => x.ocolor));
  }
  const allCols = entries.flatMap(e => e.cuts.map(x => x.ocolor).filter(Boolean)), cn = {};
  allCols.forEach(c => { cn[c] = (cn[c] || 0) + 1; });
  assert(Object.keys(cn).length === S.OUTFIT_COLORS.length, N_SEQ + '명 동안 색이 다 돈다: ' + JSON.stringify(cn));
  /* 여러 색 반반(2026-12-07) — 고르게는 한 색 묶음끼리 · 여러 색 묶음끼리, 여러 색은 색 붙은 컷의 35~65% */
  /* 색 고정 옷(옷 이름이 색을 정한 컷 — 거의 ivory)은 계획기가 고른 것이 아니라 뺀다. 한 색 쪽은 한 묶음에 몇 장뿐이라 3 × 최소 + 3(2026-12-14 — ivory 는 자유로 거의 안 뽑혀 최소가 0, 새 옷 열한 벌로 한 색 컷이 22 → 26장이 되며 한 색 세 번까지) */
  const free = {}; entries.flatMap(e => e.cuts.filter(x => x.ocolor && !named(x))).forEach(x => { free[x.ocolor] = (free[x.ocolor] || 0) + 1; });
  for (const m of [false, true]) { const v = S.OUTFIT_COLORS.filter(g => !!g.multi === m).map(g => free[g.key] || 0); assert(Math.max(...v) <= 3 * Math.min(...v) + (m ? 0 : 3), N_SEQ + '명 동안 ' + (m ? '여러 색' : '한 색') + ' 묶음이 고르게: ' + JSON.stringify(free)); }
  const mN = allCols.filter(k => S.OUTFIT_COLORS.find(g => g.key === k).multi).length;
  assert(mN >= 0.35 * allCols.length && mN <= 0.65 * allCols.length, '여러 색 비율 ' + mN + '/' + allCols.length);
  n++;
}
/* ── 같은 씨앗 같은 답 ── */
assert.deepEqual(plan({ entries, card: 'X', seed: 's' }), plan({ entries, card: 'X', seed: 's' }), '같은 입력·씨앗 같은 답'); n++;

/* ── 세 명 배치 — 서로의 길·짝·새 값을 빼앗지 않는다 ── */
{
  const r = batchPlan(entries, ['B1', 'B2', 'B3'], 'batch');
  const ks = r.plan.characters.flatMap(ch => ch.cuts.map(key));
  assert.equal(new Set(ks).size, 30, '배치 안 장소·하는 일 서른이 다 다르다');
  const pairs = r.plan.characters.flatMap(ch => ch.cuts.map(x => x.orient + '|' + x.frame));
  assert.equal(new Set(pairs).size, 30, '배치 안 (방향, 프레이밍) 짝이 다 다르다');
  n += 2;
}

/* ── 빈 컷 다시 채우기 — 등록된 여섯 장은 그대로, 빈 한 장만 ── */
{
  const mine = entries[entries.length - 1], kept = mine.cuts.slice(0, 6);
  const r = batchPlan(entries, [mine.card], 'refill', { [mine.card]: { refill: true, kept } });
  const cuts = r.plan.characters[0].cuts;
  assert(cuts.length === 10 && cuts.slice(0, 6).every(x => x.kept) && cuts.slice(6).every(x => !x.kept) && cuts[6].cut === 7, '빈 7 · 8 · 9 · 10번만 새로');
  assert.deepEqual({ ...cuts[0], kept: undefined }, { ...kept[0], kept: undefined });
  n++;
}
/* 옛 칸으로 등록된 캐릭터의 다시 채우기 — 옛 칸(갈래·예시) 두 장을 두고 새 칸 한 장(세 장 캐릭터는 세 장 그대로) */
{
  const old = { card: 'OLD', status: 'done', at: at(99), cuts: [
    { cut: 1, cat: 'swimwear', ex: 'classic_bikini', expr: 'calm', pose: 'standing_relaxed', orient: 'front', frame: 'full_body', lens: 'natural50', axes: { source_influence: 'subtle' }, garments: ['bikini'] },
    { cut: 2, cat: 'hobbies_leisure', ex: 'hobby_music', expr: 'soft_smile', pose: 'sitting', orient: 'side', frame: 'waist_up', lens: 'portrait85', axes: { source_influence: 'strong' }, garments: ['dress'] }] };
  const r = batchPlan(entries, ['OLD'], 'refill-old', { OLD: { refill: true, kept: old.cuts } });
  const cuts = r.plan.characters[0].cuts;
  assert(cuts.length === 3 && cuts[0].kept && cuts[0].cat === 'swimwear' && cuts[2].place && !cuts[2].cat, '옛 칸은 그대로, 새 칸은 길 — 세 장');
  assert(![key(cuts[0]), key(cuts[1])].includes(key(cuts[2])) && ![groupOf(cuts[0]), groupOf(cuts[1])].includes(groupOf(cuts[2])), '옛 칸의 묶음도 피한다');
  n++;
}

/* ── 피할 값 — 막힌 하는 일을 다시 고르지 않는다 ── */
{
  const first = plan({ entries, card: 'Y', seed: 'v' }), x = first.cuts[1];
  const r = batchPlan(entries, ['Y'], 'avoid', { Y: { avoid: [{ cut: 2, field: 'act', value: x.act }] } }), again = r.plan.characters[0];
  assert.notEqual(again.cuts[1].act, x.act, '막힌 하는 일은 다시 안 나온다');
  const r2 = batchPlan(entries, ['Y'], 'avoid2', { Y: { avoid: [{ cut: null, field: 'frame', value: 'full_body' }, { cut: 3, field: 'group', value: groupOf(first.cuts[2]) }] } });
  assert(r2.plan.characters[0].cuts.every(c => c.frame !== 'full_body') && groupOf(r2.plan.characters[0].cuts[2]) !== groupOf(first.cuts[2]), '프레이밍·묶음도 피한다');
  n++;
}

/* ── 만든 컷은 두고 한 컷만 다시(--keep) — 막힌 2번만 바꾸고 1·3번은 그대로, 차례 조건까지 통과 ── */
{
  /* 처음 계획도 명령줄처럼 check 를 통과한 것 — 열 장(2026-11-11)부터 씨앗 하나로는 세 축 겹침에 걸릴 수 있다.
     아홉 장을 두면 새 컷 하나로는 세 축 겹침(열 장에 여덟)을 못 비킬 때가 있어, 그런 처음 계획이면 다른 처음 계획으로 */
  let first = null, ok = null;
  for (let f = 0; f < 10 && !ok; f++) {
    const p0 = plan({ entries, card: 'Z', seed: 'k' + (f || '') });
    if (check(entries, { session: 't', characters: [{ card: 'Z', species: 'Z', cuts: p0.cuts }] })) continue;
    first = p0;
    const keep = first.cuts.filter(x => x.cut !== 2).map(x => ({ ...x, kept: true }));
    for (let t = 0; t < 40 && !ok; t++) {
      const p = plan({ entries, card: 'Z', seed: 'k' + t, kept: keep, avoid: [{ cut: 2, field: 'act', value: first.cuts[1].act }] });
      if (!check(entries, { session: 't', characters: [{ card: 'Z', species: 'Z', cuts: p.cuts }] })) ok = p;
    }
  }
  assert(ok, '한 컷만 다시 정해도 check 를 통과한다');
  assert.equal(key(ok.cuts[0]), key(first.cuts[0])); assert.equal(key(ok.cuts[2]), key(first.cuts[2]));
  assert(ok.cuts[0].kept && ok.cuts[2].kept && !ok.cuts[1].kept && ok.cuts[1].act !== first.cuts[1].act, '1·3번은 그대로, 2번만 새로');
  n++;
}
/* ── 생성기 주소 — 왕복하고, 트리 위의 값이 아니면 버린다. 예전 주소(갈래·예시)는 변환표로 ── */
{
  const cut = entries[0].cuts[0], q = new URLSearchParams(P.generatorQuery('피카츄', cut));
  assert.equal(q.get('mech'), '피카츄');
  const got = P.fromQuery(S, q.get('casual'), tree, subject);
  for (const k of ['era', 'place', 'act', 'ofam', 'item', 'expr', 'pose', 'orient', 'frame', 'lens', 'aspect']) { assert.equal(got.scene[k] || '', cut[k] || '', k); assert(got.locks[k], k + ' 잠김'); }
  for (const k of S.LOCAL_AXES) { assert.equal(got.scene.axes[k], cut.axes[k]); assert(got.locks['axes.' + k]); }
  assert.deepEqual(got.bad, []);
  const bad = P.fromQuery(S, JSON.stringify({ ...cut, act: 'nope', orient: 'back', axes: { skin_exposure: 'extreme' } }), tree, subject);
  assert(bad.bad.includes('act') && bad.bad.includes('orient') && !bad.scene.act && !bad.scene.orient && !bad.scene.axes.skin_exposure, '모르는 값·안 쓰는 값은 버린다');
  const old = P.fromQuery(S, JSON.stringify({ cat: 'partner_care', ex: 'care_feeding', frame: 'three_quarter', orient: 'front', lens: 'natural50', expr: 'calm', pose: 'offering_food', aspect: '2:3', axes: {} }), tree, subject);
  assert.equal(old.scene.place, 'partner_garden'); assert.equal(old.scene.act, 'care_feeding'); assert.equal(old.scene.pose, 'offering_food');
  assert.equal(P.fromQuery(S, '{not json', tree), null);
  n += 3;
}

/* ── 옷 종류 말 — casual-ledger.py 와 같은 식 ── */
{
  const py = JSON.parse(cp.execFileSync('python3', ['-c', 'import importlib.util,json;s=importlib.util.spec_from_file_location("l","tools/casual-ledger.py");m=importlib.util.module_from_spec(s);s.loader.exec_module(m);print(json.dumps(m.GARMENTS))'], { cwd: ROOT, encoding: 'utf8' }));
  assert.deepEqual(P.GARMENTS, py, '옷 종류 말과 식이 같다');
  assert.deepEqual(P.garmentsOf('A navy high-waisted bikini with a halter top'), ['bikini']);
  n += 2;
}

/* 게임 코스프레(2026-11-15) — 버전1 계획기도 목록을 주면 열 장에 한 장(상황 노출 자리), 표의 장소 · 얼굴 클로즈업 없음 · 옷 = 재단, 장부 check 통과 */
{
  const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8')), R = tree.cosplay_required;
  const r = batchPlan(entries, ['GC1'], 'gc1', { GC1: { cosplay: { list: LIST, used: [] } } }), cs = r.plan.characters[0].cuts, g = cs.filter(x => x.ofam === R.outfit);
  assert.equal(g.length, 1, '게임 코스프레 한 장'); assert(cs.filter(x => x.situ).length <= 1, '상황 노출은 일반 컷 하나에 많아야 한 장(2026-11-16 「늘 1장은 나오게」 — 맞는 일반 컷이 없으면 건너뛴다. 2026-11-20 전엔 0 을 단언했는데 그 씨앗에서 우연히 건너뛴 것)');
  /* 옷 칸 = 재단의 실제 의상 후보(2026-12-07 c8f0109 — 새 계획은 cosplay.outfit 스냅샷의 열쇠 gc_<재단>__<후보>, 재단은 그 열쇠에서 다시 읽힌다) */
  const G = globalThis.AtelierGameCosplay;
  assert(g[0].cosplay.outfit && g[0].item === g[0].cosplay.outfit.key && g[0].item === G.itemOf(LIST, g[0].cosplay) && G.cutOfItem(g[0].item) === g[0].cosplay.cut && (R.places.includes(g[0].place) || R.water_places.includes(g[0].place)) && !R.not_frames.includes(g[0].frame), '버전1 코스프레 컷 ' + JSON.stringify(g[0]));
  n++;
}

/* Replanning must exclude both requested cards' previous reservations, as check_plan does. */
{
  const cli = require('../tools/casual-plan.cjs');
  const o = cli.args(['뚜꾸리', '차오꿀', '--session', 'replan-test', '--v1']);
  const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/card.json'), 'utf8')).cards.character;
  /* 씨앗에 따라 「길 없음」 으로 던질 수 있다 — 도구처럼 시도 번호를 바꿔 다시(2026-11-15 게임 코스프레가 길 하나를 더 쓴다) */
  let k = 0, first;
  for (; k < 20 && !first; k++) { try { first = cli.planBatch(o, S, entries, null, cards, k); } catch (e) { if (!/^casual-plan/.test(e.message)) throw e; } }
  assert(first, '스무 번 안에 못 정했다');
  const own = first.characters.map(ch => ({ ...ch, status: 'reserved', at: at(1) }));
  const again = cli.planBatch(o, S, entries.concat(own), null, cards, k - 1);
  assert.deepEqual(again, first, 'previous reservations from this batch must not change its comparisons');
  n++;
}

/* ── 옛 칸도 같은 열쇠 — 앞 10명이 옛 예시로 쓴 장소·하는 일은 새 컷이 안 고른다 ── */
{
  const old = Object.keys(tree.legacy).filter(k => !k.endsWith('/')).slice(0, 30).map((k, i) => {
    const [cat, ex] = k.split('/');
    return { cut: i % 3 + 1, cat, ex, expr: 'calm', pose: '', orient: 'front', frame: 'full_body', lens: 'natural50', axes: {}, garments: ['dress'] };
  });
  const ent = [];
  for (let i = 0; i < old.length; i += 3) ent.push({ card: 'L' + i, status: 'done', at: at(i), cuts: old.slice(i, i + 3) });
  const usedKeys = new Set(old.map(key));
  for (const seed of ['l1', 'l2', 'l3']) {
    const p = plan({ entries: ent, card: 'NEW', seed });
    assert(p.cuts.every(x => !usedKeys.has(key(x))), seed + ' 옛 예시의 장소·하는 일을 다시 골랐다');
  }
  n++;
}

/* ── 작은 묶음은 한 바퀴 — 길이 여덟 개 이하인 묶음은 가장 적게 쓴 길부터 ── */
{
  const small = tree.groups.map(g => g.key).map(g => [g, P.paths(tree, null).list.filter(p => p.group === g).map(p => p.key)]).filter(([, l]) => l.length > 1 && l.length <= P.SMALL_GROUP);
  assert(small.length, '작은 묶음이 있다');
  const [g, list] = small[0], once = list[list.length - 1];
  const hist = list.slice(0, -1).map((k, i) => ({ card: 'S' + i, status: 'done', at: at(i), cuts: [{ cut: 1, era: 'now', place: k.split('/')[0], act: k.split('/')[1], ofam: 'everyday', orient: 'front', frame: 'full_body', garments: [] }] }));
  /* 그 뒤 10명이 다른 묶음을 쓴다(창 밖으로 밀어낸다) */
  for (let i = 0; i < 11; i++) hist.push({ card: 'T' + i, status: 'done', at: at(100 + i), cuts: [{ cut: 1, cat: 'lingerie', ex: 'lace_set', orient: 'side', frame: 'waist_up', garments: ['lingerie_set'] }] });
  let hit = 0;
  /* 코스튬 칸(2026-11-01)이 자유 칸 하나를 가져가 작은 묶음이 덜 나온다 — 이 시험은 작은 묶음 규칙만 보니 코스튬 없는 표로 */
  const noCos = { ...tree, costume_required: undefined };
  for (let s = 0; s < 10; s++) for (const x of plan({ entries: hist, card: 'NEW', seed: 'small' + s, tree: noCos }).cuts) if (groupOf(x) === g) { hit++; assert.equal(key(x), once, '작은 묶음 ' + g + ' 은 아직 안 쓴 길부터'); }
  assert(hit > 0, '작은 묶음이 한 번은 나온다');
  n++;
}

/* ── 덮는 겉옷은 한 장까지 ── */
{
  const COV = P.COVERING;
  for (let s = 0; s < 15; s++) {
    const p = plan({ entries, card: 'NEW', seed: 'cover' + s });
    assert(p.cuts.filter(c => (c.garments || []).some(g => COV.includes(g))).length <= 1, '덮는 겉옷 두 장: ' + JSON.stringify(p.cuts.map(c => [key(c), c.garments])));
  }
  n++;
}

/* ── 실제 장부(그림 저장소가 옆에 있으면) — 미등록 한 종이 현재 장부에서도 맞춰지는지 ── */
{
  const img2 = path.join(ROOT, '..', 'pkm-atelier-img-2');
  if (fs.existsSync(path.join(img2, 'records'))) {
    const ledger = JSON.parse(cp.execFileSync('python3', ['tools/casual-ledger.py', 'view', '--fresh'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }));
    assert(ledger.entries.every(e => e.cuts.every(x => x.place && (x.act || x.treeV === 2))), 'view 는 옛 칸에도 길을 붙여 준다(버전2 컷은 짓이라 act 가 없다)');
    const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'img.json'), 'utf8'));
    const known = new Set(ledger.entries.map(e => e.card).concat(Object.keys(registry.img || {})));
    const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/card.json'), 'utf8')).cards.character.filter(c => !known.has(c.name)).slice(0, 1).map(c => c.name);
    for (const v of [[], ['--v1']]) {   /* 기본(버전2)과 예전 버전1 둘 다 */
      const out = cp.execFileSync('node', ['tools/casual-plan.cjs', ...cards, '--no-pull', '--seed', 'test', ...v], { cwd: ROOT, encoding: 'utf8' });
      assert(out.includes('check 통과'), out);
      assert.equal(out.includes('[버전2]'), !v.length, '기본은 버전2');
    }
    assert.throws(() => cp.execFileSync('node', ['tools/casual-plan.cjs', cards[0], '--no-pull', '--avoid', cards[0] + '::act=x'], { cwd: ROOT, stdio: 'pipe' }), /버전2 에 없다/, '버전2 에 없는 칸을 피하라면 멈춘다');
    n++;
  } else console.log('(그림 저장소가 옆에 없어 실제 장부 시험은 건너뜀)');
}
/* 붐비는 장부 — 비교 대상이 허용된 방향·프레이밍을 다 썼고, 같은 배치 앞 캐릭터가 남은 새 값을 잡아도 계획기는 죽지 않는다 */
{
  const ORS = S.ORIENTATION_OPTIONS.map(r => r[0]).filter(v => v && !/^auto/.test(v) && !CT.banned(tree, 'orients').includes(v));
  const FRS = S.FRAME_OPTIONS.map(r => r[0]).filter(v => v && !/^auto/.test(v) && !CT.banned(tree, 'frames').includes(v));
  const crowded = [];
  for (let i = 0; i < 8; i++) crowded.push({ card: 'Z' + i, status: i >= 2 ? 'reserved' : 'done', at: at(400 + i), cuts: [1, 2, 3].map(k => {
    const j = i * 3 + k - 1;
    return { cut: k, cat: 'everyday_basic', ex: 'commute_train', expr: 'calm', pose: 'standing_formal', orient: ORS[j % ORS.length], frame: FRS[j % FRS.length], lens: 'natural50', axes: {}, garments: ['dress'] };
  }) });
  let batch = [];
  for (const card of ['Y1', 'Y2', 'Y3']) {
    const p = plan({ entries: entries.concat(crowded), card, batch, seed: 'crowded|' + card });
    assert.equal(p.cuts.length, 10, card + ' 계획이 나온다');
    assert(p.cuts.every(x => x.orient && x.frame && x.place), card + ' 컷마다 값이 있다');
    batch.push({ card, cuts: p.cuts, claims: p.claims });
  }
  n++;
}
/* 조깅하는 일에는 움직이는 자세만(2026-10-27 — 예전엔 조깅 예시) */
{
  let jog = 0;
  for (let i = 0; i < 300 && jog < 3; i++) for (const x of plan({ entries: [], card: 'J' + i, batch: [], seed: 'jog' + i, avoid: [] }).cuts)
    if (/\bjog/.test(CT.act(tree, x.act).en)) { jog++; assert(!x.pose || ['mid_stride', 'mid_action', 'turning_back'].includes(x.pose), '조깅에 ' + x.pose); }
  n++;
}
/* 생성 전 예약이 여럿 쌓여도 계획이 나온다(2026-10-27) — 구도·옷·세 축 비교는 가장 최근 예약 셋까지 */
{
  const base = [], now = Date.now();
  for (let i = 0; i < 12; i++) {
    const p = plan({ entries: base, card: 'D' + i, batch: [], seed: 'pile' + i });
    base.push({ card: 'D' + i, species: 'd-' + i, status: 'done', at: new Date(now - (100 - i) * 36e5).toISOString(), cuts: p.cuts });
  }
  const SRC = [['subtle', 'subtle', 'balanced'], ['subtle', 'subtle', 'strong'], ['balanced', 'balanced', 'subtle'], ['balanced', 'balanced', 'strong'],
    ['strong', 'strong', 'subtle'], ['strong', 'strong', 'balanced'], ['subtle', 'balanced', 'strong']];
  const GS = Object.keys(P.GARMENTS);
  const pile = [];
  for (let i = 0; i < 10; i++) {
    const p = plan({ entries: base.concat(pile), card: 'Q' + i, batch: [], seed: 'q' + i });
    p.cuts.forEach((c, k) => { c.axes = Object.assign({}, c.axes, { source_influence: SRC[i % 7][k % 3] }); c.garments = [GS[(i * 3 + k) % GS.length]]; });
    pile.push({ card: 'Q' + i, species: 'q-' + i, status: 'reserved', at: new Date(now - (60 - i) * 6e4).toISOString(), cuts: p.cuts });
  }
  assert(batchPlan(base.concat(pile), ['NEW'], 'pile').plan, '예약이 쌓여도 계획이 나온다');
  n++;
}
/* 같은 배치에서 뒤에 정할 다시 채우기 캐릭터의 등록된 컷(fixed) — 그 컷의 짝과 겹치게 정하지 않는다 */
{
  const ORS = S.ORIENTATION_OPTIONS.map(r => r[0]).filter(v => v && !/^auto/.test(v)), FRS = S.FRAME_OPTIONS.map(r => r[0]).filter(v => v && !/^auto/.test(v));
  const fixedCuts = [];
  for (let i = 0; i < 12; i++) fixedCuts.push({ cut: 1 + (i % 3), cat: 'everyday_basic', ex: 'commute_train', orient: ORS[i % ORS.length], frame: FRS[(i * 7) % FRS.length], garments: ['dress'], axes: {} });
  for (let s = 0; s < 5; s++) {
    const p = plan({ entries, card: 'W', batch: [], fixed: [{ card: 'V', cuts: fixedCuts }], seed: 'fixed|' + s });
    const pairs = new Set(fixedCuts.map(c => c.orient + '|' + c.frame));
    if (!(p.why.relaxed || []).length) assert(p.cuts.every(c => !pairs.has(c.orient + '|' + c.frame)), '뒤 캐릭터의 등록된 컷과 짝이 겹친다: ' + s);
  }
  n++;
}
/* 하는 일의 주 활동과 부딪히는 자세·방향(2026-10-26 재생성 기록 — 그때는 예시 문장) — 계획기가 낸 컷은 늘 하는 일 문장과 맞는다 */
{
  const bad = [
    ['clapping from a pokémon tournament spectator seat, with a small pennant resting on a bag.', ['hands_in_hair', 'on_tiptoe', 'standing_relaxed'], ['looking_down']],
    ['pouring warm berry tea into a cup at a small kitchen table with a teapot and sliced fruit.', ['preparing_food', 'holding_cup'], []],
    ['waiting on a rural station bench with a travel bag, holding a snack and checking a route card.', ['cross_legged', 'sitting_floor', 'walking'], []],
    ['looking through binoculars from a hilltop lookout, with a folded habitat map in a side pocket.', ['walking', 'sitting_floor'], ['looking_down']],
    ['posing at a photo zone in front of a printed backdrop', ['taking_photo'], []],
    ['sketching habitat plants and pokémon tracks in a notebook on a park bench.', ['on_tiptoe', 'watering', 'squatting', 'standing_formal'], []]
  ];
  for (const [text, poses, orients] of bad) {
    for (const p of poses) assert.equal(P.poseFits(p, text), false, p + ' 가 「' + text.slice(0, 40) + '」 에 붙는다');
    for (const o of orients) assert.equal(P.orientFits(o, text), false, o + ' 가 「' + text.slice(0, 40) + '」 에 붙는다');
    assert(P.poseFits('mid_action', text), '「선택한 활동 진행 중」 은 늘 된다');
  }
  for (let s = 0; s < 8; s++) {
    const p = plan({ entries, card: 'Z' + s, batch: [], seed: 'fit|' + s });
    for (const x of p.cuts) {
      const it = CT.item(tree, x.ofam, x.item), t = (CT.act(tree, x.act).en + ' ' + (it ? it.en : '')).toLowerCase();
      if (x.pose) assert(P.poseFits(x.pose, t), x.act + ' 에 ' + x.pose + ' 가 붙었다');
      assert(P.orientFits(x.orient, t), x.act + ' 에 ' + x.orient + ' 가 붙었다');
      if ((CT.act(tree, x.act) || {}).companion) assert(!['chest_up', 'face_close'].includes(x.frame), '동료 장면을 가까이 잘랐다');
    }
  }
  n++;
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('PASS 일상컷 계획기: ' + n + '가지 · ' + N_SEQ + '명 차례로 check 통과(다시 정한 횟수 ' + tries + ') · 10명 안 장소·하는 일 겹침 없음 · 묶음 ' + groupsUsed.size + '개 · 시대 ' + tree.eras.map(e => e.key + ' ' + eraN(e.key)).join('·') + ' · 배치 · 다시 채우기(옛 칸 포함) · 피할 값 · 만든 컷 두기 · 생성기 주소 · 옷 종류 말 · 옛 칸 같은 열쇠');
