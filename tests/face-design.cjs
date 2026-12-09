/* 종별 얼굴 설계 — 자료 규칙과 생성기 연결. node tests/face-design.cjs
   - data/face-design.json: 1025종, 값은 생성기 얼굴 항목 그대로, 같은 얼굴 없음, 같은 계열끼리 다섯 묶음 중 셋 이상·전체 어느 둘도 둘 이상 다르다
   - 새 인물(경장 ①)에만 FACE 줄 — 이어가기·개방·일상·끈 경우엔 없다. 직접 고른 얼굴 항목은 FACE 줄에서 빠진다
   - 문서(docs/CHARACTER_FACE_DESIGNS.md)의 FACE 줄이 생성기가 실제로 만드는 줄과 글자까지 같다(도구와 엔진이 따로 놀지 않게) */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['prompt-spec', 'figures', 'toolkit', 'casual-tree', 'casual-tree-v2', 'prompt-anthro', 'prompt-lifestyle', 'concept-mecha'])
  vm.runInContext(fs.readFileSync('lib/' + f + '.js', 'utf8'), ctx);
const { AtelierSpec: S, AtelierPrompt: P, AtelierLifestyle: L } = ctx.window;
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const cards = read('data/card.json').cards.character, app = read('data/source-appearance.json').entries;
const img = read('data/img.json').img, data = read('data/face-design.json'), F = data.faces;
const doc = fs.readFileSync('docs/CHARACTER_FACE_DESIGNS.md', 'utf8');
/* 일상컷은 트리 길로(2026-10-29 — 옛 갈래 cat 은 없어졌다) · 버전2 장면(2026-10-30 기본)도 */
const tree = read('data/casual-tree.json'), tree2 = read('data/casual-tree-v2.json');
const CASUAL = { tree, era: 'now', place: 'home_living', act: tree.activities.find(a => (a.places || []).includes('home_living')).key, ofam: 'everyday' };
const CASUAL2 = { tree, tree2, treeV: 2, era: 'now', place: 'home_living', ofam: 'everyday', posture: 'stand', support: 'none', frame: 'waist_up', body: 'front', head: 'with_body', camera: 'eye' };
/* 광대(cheeks) · 눈매 디테일(eye detail)이 윤곽 · 눈 묶음에 들어갔다 — 빈 값이면 FACE 줄에 없다(2026-11-29 외형 문구 늘리기) */
const GROUPS = [['face shape', 'face length', 'face width', 'jaw & chin', 'cheeks'], ['eye shape', 'eye size', 'eye tilt', 'eye spacing', 'eye detail'], ['eyebrows'], ['nose character'], ['lips']];
const OPTIONAL = ['cheeks', 'eye detail'];
const sig = t => GROUPS.map(g => g.map(k => t[k]).join('|'));
const fill2 = (tpl, color) => tpl.replace('{color}', color);
const diff = (a, b) => a.reduce((n, x, i) => n + (x !== b[i]), 0);

/* 1. 자료 */
assert.equal(JSON.stringify(S.FACE_KEYS), JSON.stringify(GROUPS.flat()), 'FACE_KEYS 차례');
const opts = Object.fromEntries(S.FACE_KEYS.map(k => [k, S.PARAM_DEFS.find(d => d.key === k).options.map(o => o[0]).filter(v => v && v !== '__custom__')]));
const allowed = k => OPTIONAL.includes(k) ? [''].concat(opts[k]) : opts[k];
for (const k of S.FACE_KEYS) assert(S.PARAM_GUIDES[k] && opts[k].every(v => S.PARAM_GUIDES[k][v]), k + ' 안내');   /* 모든 얼굴 항목 값에 풀이(2026-11-29) */
for (const k of ['eye spacing', 'eyebrows']) assert(S.PARAM_GUIDES[k] && opts[k].every(v => S.PARAM_GUIDES[k][v]), k + ' 안내');
assert.equal(Object.keys(F).length, cards.length, '1025종');
const byName = Object.fromEntries(cards.map(c => [c.name, c])), root = {};
for (const c of cards) { let r = c.name, seen = new Set(); while (byName[r] && byName[r].from && byName[byName[r].from] && !seen.has(r)) { seen.add(r); r = byName[r].from; } root[c.name] = r; }
const S5 = {};
for (const c of cards) {
  const f = F[c.no]; assert(f, c.name + ' 없음'); assert.equal(f.name, c.name);
  for (const k of S.FACE_KEYS) assert(allowed(k).includes(f.face[k]), c.name + ' ' + k + '=' + f.face[k] + ' 는 생성기에 없는 값');
  /* 그림은 날마다 올라온다 — build 뒤에 등록된 종은 다음 build(tools/face-design.py build)까지 registered 가 거짓이어도 된다. 거꾸로는 틀렸다 */
  if (f.registered) assert(img[c.name], c.name + ' registered 인데 img.json 에 없다');
  S5[c.no] = sig(f.face);
}
const all = Object.values(S5).map(s => s.join('/'));
assert.equal(new Set(all).size, all.length, '같은 얼굴이 둘 이상');
const lines = {}; for (const c of cards) (lines[root[c.name]] = lines[root[c.name]] || []).push(c.no);
let pairs = 0;
for (const ms of Object.values(lines)) for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
  pairs++; assert(diff(S5[ms[i]], S5[ms[j]]) >= 3, '같은 계열인데 묶음 셋 이상 다르지 않다: ' + F[ms[i]].name + '·' + F[ms[j]].name);
}
for (let i = 0; i < 5; i++) {   /* 어느 둘도 다섯 묶음 중 넷 이상 같지 않다 — 하나씩 빼고 본 열쇠가 겹치면 넷이 같다 */
  const seen = new Set();
  for (const s of Object.values(S5)) { const k = s.filter((_, j) => j !== i).join('/'); assert(!seen.has(k), '넷 이상 같은 두 얼굴'); seen.add(k); }
}
/* 옛 설계표의 실패가 다시 오지 않게 — 눈 간격은 한 값이 아니고, 항목마다 값이 고루 쓰인다 */
for (const k of S.FACE_KEYS) assert(new Set(Object.values(F).map(f => f.face[k])).size >= Math.min(3, opts[k].length), k + ' 값이 한쪽으로 몰렸다');
assert(new Set(Object.values(F).map(f => f.face['eye spacing'])).size === 3, '눈 간격이 한 값');

/* 2. 생성기 연결 */
const card = name => cards.find(c => c.name === name);
const input = (name, extra) => { const c = card(name); return { mech: c.name, sourceName: c.en, series: c.element, sourceAppearance: app[c.no], faceDesign: F[c.no],
  style: 'glossy_promo', params: [], outputMode: 'action', identityMode: 'create', form: 'light', ...extra }; };
/* 줄 꼴로 본다(칸 꼴 스위치를 끈 판) — FACE · HAIR · IMPRESSION 문단의 자리와 글, 문서(docs/CHARACTER_FACE_DESIGNS.md)의 FACE · HAIR 줄이 이 꼴이다.
   실제로 나가는 칸 꼴(2026-11-11)에서 같은 줄이 2칸에 그대로 있는지는 아래 「2-2. 칸 꼴」 */
const build = st => P.buildPrompt(st, { sections: false });
const block = t => t.split('\n\n').find(x => x.startsWith('FACE ('));
const sq = build(input('꼬부기'));
assert(block(sq), '새 인물에는 FACE 줄');
assert(sq.indexOf('FACE (') > sq.indexOf('WEAR') && sq.indexOf('FACE (') < sq.indexOf('FORM —'), 'FACE 는 WEAR 뒤, FORM 앞');
/* 보통 값(얼굴 길이 balanced · 폭 medium · 눈 크기 medium)은 싣지 않는다(2026-11-29 「e넣고」) */
const MID = { 'face length': 'balanced', 'face width': 'medium', 'eye size': 'medium' };
for (const k of S.FACE_KEYS) if (MID[k] === F[card('꼬부기').no].face[k]) assert(!new RegExp('\\b' + MID[k] + ' (length|width|size)\\b').test(block(sq)), 'FACE 줄에 보통 값 없음 ' + k); else assert(block(sq).includes(F[card('꼬부기').no].face[k].replace(/ eyes$| eye spacing$/, '').replace(/^large$/, 'open rounded')), 'FACE 줄에 ' + k);
for (const [why, extra] of [['이어가기', { identityMode: 'reference', form: 'heavy' }], ['개방', { form: 'overdrive', baseForm: 'light' }], ['끔', { faceDesignOn: false }], ['자료 없음', { faceDesign: null }]])
  assert(!build(input('꼬부기', extra)).includes('FACE ('), why + '에 FACE 줄이 실렸다');
for (const sc of [CASUAL, CASUAL2]) assert(!L.buildSingle(input('꼬부기', { ...sc, outputMode: 'casual', identityMode: 'reference' })).includes('FACE ('), '일상에 FACE 줄' + (sc.treeV ? '(버전2)' : ''));
/* 직접 고른 얼굴 항목은 그 항목만 FACE 에서 빠지고 IDENTITY 가 쥔다 */
const mine = build(input('꼬부기', { params: [['lips', 'wide mouth'], ['eyebrows', 'thick low brows']] }));
const own = F[card('꼬부기').no].face;
assert(mine.includes('lips: wide mouth') && mine.includes('eyebrows: thick low brows'), '직접 고른 값은 IDENTITY 로');
assert(!block(mine).includes(own.lips) || own.lips === 'wide mouth', '고른 입술이 FACE 에 남았다');
assert(!block(mine).includes(own.eyebrows) || own.eyebrows === 'thick low brows', '고른 눈썹이 FACE 에 남았다');
assert(block(mine).includes(own['face shape']), '안 고른 항목은 남는다');
/* 얼굴 항목을 다 고르면 FACE 줄이 없다 */
assert(!build(input('꼬부기', { params: S.FACE_KEYS.map(k => [k, opts[k][0]]) })).includes('FACE ('), '다 고르면 FACE 줄 없음');

/* 2-0. 긴 얼굴은 「살짝」(2026-11-09 사용자 「너무 긴 얼굴은 길이를 좀 줄이자」) — 자료 값은 그대로, FACE 줄 낱말만 누그러뜨리고 늘어나지 않게 */
{
  /* 설계표도(2026-11-09 「설계표도 다시 짜줘」) — 길쭉한 얼굴형 · 긴 길이 · 긴 턱끝 · 좁은 폭 가운데 둘까지 */
  const longN = t => (t['face shape'] === 'elongated') + (t['face length'] === 'long') + (t['jaw & chin'] === 'long chin with defined jaw') + (t['face width'] === 'narrow');
  const over = cards.filter(c => longN(F[c.no].face) > 2).map(c => c.name);
  assert.deepEqual(over, [], '긴 얼굴 특징 셋 이상: ' + over.slice(0, 10).join(' '));
  const lf = cards.find(c => F[c.no].face['face shape'] === 'elongated' && F[c.no].face['face length'] === 'long');
  const b = block(build(input(lf.name)));
  assert(b.includes('softly elongated face, slightly long length') && b.includes(S.FACE_LONG_NOTE), lf.name + ' 긴 얼굴 누그러뜨림: ' + b);
  const lc = cards.find(c => F[c.no].face['jaw & chin'] === 'long chin with defined jaw');
  assert(block(build(input(lc.name))).includes('defined jaw with a slightly longer chin'), lc.name + ' 긴 턱끝 누그러뜨림');
  assert(!/(^|[^y] )elongated face|, long length|long chin with defined jaw/.test(b), lf.name + ' 날것 낱말이 남았다');
  assert(!block(sq).includes(S.FACE_LONG_NOTE), '긴 얼굴이 아니면 덧말 없음');
}

/* 2-1. 인상(2026-11-09 — 사용자 「pkm쪽 얼굴 느낌을 지금보다 다양화」 → 「인상은 자동으로」) — 나이감 · 분위기 · 눈 색. 전신 카드에서도 보이는 차이
   - 1025종 모두, 값은 생성기 표(IMPRESSION_VIBES), 한 분위기 12% 상한, 분위기는 열 가지 넘게 쓰인다
   - 새 인물(경장 ①)에만 HAIR 뒤 IMPRESSION 줄 — 이어가기 · 개방 · 일상 · 끈 경우엔 없다. 눈 색을 직접 고르면 눈 색만 빠진다
   - 나이(2026-12-06 「공방마다 나이저장방식도 통일해줘」 → 「19세랑 동안 … 재분배」) — faces[번호].age = FACE_DESIGN.age 열쇠(impression.age 는 없다),
     19세 · 동안 · 20대 초 · 중 · 후반 = 20 · 20 · 25 · 20 · 15%(차례는 tools/face-design.py --check 가 본다). IMPRESSION 줄 바로 앞 AGE 줄이 표의 글 그대로,
     나이를 직접 고르면 빠진다 · 옛 값(impression.age early)만 든 설계는 예전처럼 「in her early twenties」 */
{
  const vc = {};
  for (const c of cards) {
    const m = F[c.no].impression; assert(m, c.name + ' 인상 없음');
    assert(S.IMPRESSION_VIBES[m.vibe] && m.eyes && !('age' in m), c.name + ' 인상 값 ' + JSON.stringify(m));
    assert(S.FACE_DESIGN.age[F[c.no].age] && S.FACE_AGE_KO[F[c.no].age], c.name + ' 나이 ' + F[c.no].age);
    vc[m.vibe] = (vc[m.vibe] || 0) + 1;
  }
  const AGES = [['nineteen', .20], ['baby_faced', .20], ['early_20s', .25], ['mid_20s', .20], ['late_20s', .15]];
  let cum = 0, prev = 0;
  for (const [k, share] of AGES) {
    cum += share; const want = Math.round(cards.length * cum) - prev; prev += want;
    assert.equal(cards.filter(c => F[c.no].age === k).length, want, '나이 ' + k + ' 몫');
  }
  assert(Object.values(vc).every(n => n <= Math.floor(cards.length * 0.12)), '한 분위기 12% 상한 ' + JSON.stringify(vc));
  assert((vc.fierce || 0) <= Math.floor(cards.length * 0.04), '사나움 4% 상한(2026-11-09 「사나움을 많이 줄여줘」) ' + vc.fierce);
  assert(Object.keys(vc).length >= 10, '분위기가 고루 쓰인다 ' + Object.keys(vc).length);
  const sqm = F[card('꼬부기').no].impression, v = S.IMPRESSION_VIBES[sqm.vibe];
  const ib = t => t.split('\n\n').find(x => x.startsWith('IMPRESSION ('));
  assert(ib(sq) && ib(sq).includes(v[1]) && ib(sq).includes(sqm.eyes + ' eyes') && ib(sq).includes(v[3]) && !/ in her /.test(ib(sq)), '새 인물에 IMPRESSION 줄: ' + ib(sq));
  assert(/^IMPRESSION \(reads even at card size\): an? /.test(ib(sq)), '관사');
  const paras = sq.split('\n\n'), fi = paras.findIndex(x => x.startsWith('FACE (')), ii = paras.findIndex(x => x.startsWith('IMPRESSION ('));
  assert(ii > fi && ii <= fi + 3, 'IMPRESSION 은 FACE · HAIR · AGE 바로 뒤');
  assert.equal(paras[ii - 1], S.FACE_DESIGN.age[F[card('꼬부기').no].age], 'AGE 줄은 IMPRESSION 바로 앞, 표의 글 그대로');
  assert(!build(input('꼬부기', { params: [['apparent age', '30s']] })).split('\n\n').some(x => x.startsWith('AGE: ')), '나이를 고르면 AGE 줄이 빠진다');
  const oldFd = { ...input('꼬부기', {}).faceDesign }; oldFd.impression = { ...oldFd.impression, age: 'early' }; delete oldFd.age;
  const oldT = build(input('꼬부기', { faceDesign: oldFd }));
  assert(ib(oldT).includes(' woman in her early twenties') && !oldT.split('\n\n').some(x => x.startsWith('AGE: ')), '옛 값 설계는 예전 글: ' + ib(oldT));
  for (const [why, extra] of [['이어가기', { identityMode: 'reference', form: 'heavy' }], ['개방', { form: 'overdrive', baseForm: 'light' }], ['끔', { faceDesignOn: false }], ['자료 없음', { faceDesign: null }]]) {
    const t = build(input('꼬부기', extra));
    assert(!t.includes('IMPRESSION (') && !t.split('\n\n').some(x => /^AGE: (?!the same)/.test(x)), why + '에 IMPRESSION · AGE 줄이 실렸다');
  }
  for (const sc of [CASUAL, CASUAL2]) assert(!L.buildSingle(input('꼬부기', { ...sc, outputMode: 'casual', identityMode: 'reference' })).includes('IMPRESSION ('), '일상에 IMPRESSION 줄');
  const eyeMine = build(input('꼬부기', { params: [['eye color', 'gold']] }));
  assert(ib(eyeMine) && !ib(eyeMine).includes(sqm.eyes + ' eyes') && ib(eyeMine).includes(v[2]), '눈 색을 고르면 눈 색만 빠진다');
  assert(doc.includes('| 인상 | '), '문서에 인상 칸');
}

/* 2-1. 체형 · 피부(2026-11-16 사용자 「1,2,3,4 로 해줘」) — 기본 화풍 ①이 없는 진화 가족마다(tools/face-design.py spread)
   - 체형은 VOCAB_EN.body 열쇠(CARD_BODY 종엔 없다), 피부는 외형 칸 skin tone 값 · SKIN_WORDS 글이 있다, 한 가족은 같다
   - 피부는 새 인물 IMPRESSION 줄 「in her … with <피부>」, 피부를 직접 고르면 빠진다 · 체형은 일상컷 BODY TYPE 줄(CARD_BODY 다음, CARD_FIGURE 앞) */
{
  const skins = S.PARAM_DEFS.find(d => d.key === 'skin tone').options.map(o => o[0]).filter(v => v && v !== '__custom__');
  assert.equal(JSON.stringify(skins.slice().sort()), JSON.stringify(Object.keys(S.SKIN_WORDS).sort()), 'SKIN_WORDS 가 피부 선택지와 같다');
  const fam = {}; let nb = 0, ns = 0;
  for (const c of cards) {
    const f = F[c.no];
    if (f.body) { nb++; assert(S.VOCAB_EN.body[f.body], c.name + ' 체형 ' + f.body); assert(!S.CARD_BODY[c.name], c.name + ' CARD_BODY 종에 설계표 체형'); }
    if (f.skin) { ns++; assert(S.SKIN_WORDS[f.skin], c.name + ' 피부 ' + f.skin); }
    (fam[root[c.name]] = fam[root[c.name]] || new Set()).add(f.body + '/' + f.skin);
  }
  assert(nb > 500 && ns > 500, '체형 · 피부가 그림 없는 종에 찼다 ' + nb + ' · ' + ns);
  assert(Object.values(fam).every(s => s.size === 1), '한 가족은 같은 체형 · 피부');
  const sk = cards.find(c => F[c.no].skin && F[c.no].body && F[c.no].impression);
  const ib = t => t.split('\n\n').find(x => x.startsWith('IMPRESSION ('));
  const t1 = build(input(sk.name, {}));
  assert(ib(t1) && ib(t1).includes(' with ' + S.SKIN_WORDS[F[sk.no].skin] + ';'), '피부가 IMPRESSION 줄에: ' + ib(t1));
  assert(!ib(build(input(sk.name, { params: [['skin tone', 'deep']] }))).includes(' with '), '피부를 고르면 빠진다');
  const cz = L.buildSingle(input(sk.name, { ...CASUAL, outputMode: 'casual', identityMode: 'reference' }));
  assert(cz.includes('BODY TYPE: ' + S.VOCAB_EN.body[F[sk.no].body]), '일상컷 BODY TYPE 줄이 설계표 체형');
  const sq = build(input('꼬부기', {}));
  assert(!F[card('꼬부기').no].skin && !/in her [a-z-]+ with /.test(ib(sq) || ''), '그림 있는 종은 피부 없음');
}

/* 3. 머리 — 종마다 헤어스타일·길이·앞머리. 생성기가 스스로 고르면 보브·웨이브 몇 가지로 몰렸다(2026-10-20)
   - 값은 생성기 열쇠, 여성 인물이라 남성 전용 값 없음, 길이는 컷에 맞음(HAIR_LENGTH_LIMITS)
   - 한 헤어스타일 4% · 보브 3% 를 넘지 않는다(2026-11-12 머리 34가지를 더하며 8% · 4% 에서)(확정 그림이 이미 넘으면 그 수까지 — 새로 고르지 않는다)
   - 진화 한 걸음마다 같은 묶음에서 길이가 줄지 않거나, 이어지는 묶음으로 더 공들인 쪽 · 계열 안 두 종이 똑같지 않다 · 도감 옆 번호의 다른 계열과 헤어스타일이 다르다
   - 경장 ①이 등록된 종은 그림 기록의 값으로 잠근다 */
assert.deepEqual([...S.HAIR_KEYS], ['hairstyle', 'hair length', 'bangs', 'parting'], 'HAIR_KEYS');   /* 가르마(2026-11-29)는 있을 때만 있는 칸 */
const HR = data.rules.hair, HK = S.HAIR_KEYS, HK3 = HK.filter(k => k !== 'parting'), LEN = HR.lengths;
const hopt = Object.fromEntries(HK.map(k => [k, S.PARAM_DEFS.find(d => d.key === k).options.map(o => o[0]).filter(v => v && v !== '__custom__')]));
const male = k => Object.entries(S.ONLY[k] || {}).filter(([, s]) => s === 'male').map(([v]) => v);
for (const v of ['buzz cut', 'crew cut', 'fade', 'man bun', 'mullet']) assert(male('hairstyle').includes(v), '남성 전용 표에 ' + v);
const lightReg = new Set(Object.entries(img).filter(([, v]) => S.DEFAULT_EDITIONS.some(k => { const s = (v.byStyle || {})[k]; return s && s.byForm && s.byForm.light; })).map(([n]) => n));   /* 잠금은 기본 화풍 그림만(2026-11-12) — 2026-11-29 기본 화풍의 판 둘(옛 판 · 새 판) 다 */
const fam = s => Object.keys(HR.family).find(f => HR.family[f].includes(s)) || HR.familyLocked[s];
const edgeOk = (p, c) => {
  const a = p.hairstyle, b = c.hairstyle; if (!a || !b) return true;
  const longer = !p['hair length'] || !c['hair length'] || LEN.indexOf(c['hair length']) >= LEN.indexOf(p['hair length']);
  if (fam(a) === fam(b)) return longer;
  return (HR.grow[fam(a)] || []).includes(fam(b)) && (HR.elab[b] ?? 1) >= (HR.elab[a] ?? 1) && longer;
};
const triple = h => HK3.map(k => h[k]).join('|');
/* 그림을 보고 읽은 머리(hair_record.kind image, 2026-11-26 사용자 「포켓몬 우리 머리 못 읽는 것도 고쳐줘」) — 값은 생성기 낱말이고 그 그림 파일이 있어야 한다.
   상한 · 계열 잇기 · 같은 계열 · 옆 번호 규칙엔 세지 않는다(표가 고른 머리가 아니다 — 전엔 빈 머리였다, tools/face-design.py 와 같게) */
let imgRead = 0;
for (const c of cards) { const f = F[c.no], r = f.hair_record || {};
  if (!(f.hair_locked && r.kind === 'image')) continue; imgRead++;
  for (const [k, v] of Object.entries(f.hair || {})) assert(HK.includes(k) && hopt[k].includes(v), c.name + ' 그림에서 읽은 머리 ' + k + '=' + v + ' 는 생성기에 없는 값');
  assert(f.hair.hairstyle && /\/img\//.test(r.path || ''), c.name + ' 그림에서 읽은 머리 — 헤어스타일 · 그림 경로');
  f.hair = {}; }
assert(imgRead >= 100, '그림에서 읽은 머리 ' + imgRead + '종');
const count = {}, lockedCount = {};
let locked = 0, lockedWith = 0;
for (const c of cards) {
  const f = F[c.no], h = f.hair;
  assert(h && typeof h === 'object' && f.hair_why, c.name + ' 머리 설계 없음');
  /* 잠금은 경장 ①이 등록된 종에만. 등록됐는데 안 잠긴 종은 이 표의 HAIR 줄로 만든 그림 — 표와 그림이 같다(다음 build 가 기록으로 잠근다) */
  if (f.hair_locked) assert(lightReg.has(c.name), c.name + ' 경장 ①이 등록되지 않았는데 hair_locked');
  for (const [k, v] of Object.entries(h)) assert(HK.includes(k) && hopt[k].includes(v), c.name + ' 머리 ' + k + '=' + v + ' 는 생성기에 없는 값');
  if (h.hairstyle) { count[h.hairstyle] = (count[h.hairstyle] || 0) + 1; if (f.hair_locked) lockedCount[h.hairstyle] = (lockedCount[h.hairstyle] || 0) + 1; }
  if (f.hair_locked) { locked++; if (h.hairstyle) lockedWith++; continue; }
  assert.deepEqual(Object.keys(h).filter(k => k !== 'parting').sort(), [...HK3].sort(), c.name + ' 머리 항목 셋');
  for (const k of HK3) assert(!male(k).includes(h[k]), c.name + ' 남성 전용 머리 ' + h[k]);
  assert(HR.length[h.hairstyle].includes(h['hair length']), c.name + ' ' + h.hairstyle + ' 에 맞지 않는 길이 ' + h['hair length']);
  if (h.hairstyle === 'pixie cut') assert(['very short', 'short'].includes(h['hair length']), c.name + ' 픽시는 짧게');
  if (h.hairstyle === 'bob') assert.equal(h['hair length'], 'short', c.name + ' 보브는 짧은 머리');
  if (h.hairstyle === 'side-shaved long hair') assert(['long', 'very long'].includes(h['hair length']), c.name + ' 한쪽 민 긴 머리는 길게');
  if (h.hairstyle === 'hime cut') assert.equal(h.bangs, 'straight bangs', c.name + ' 히메컷은 일자 앞머리');
  if (HR.bangs[h.hairstyle]) assert(HR.bangs[h.hairstyle].includes(h.bangs), c.name + ' ' + h.hairstyle + ' 에 맞지 않는 앞머리');
}
const N = cards.length, cap = s => Math.max(Math.floor((s === 'bob' ? HR.bobCap : HR.cap) * N), lockedCount[s] || 0);
assert(HR.cap <= 0.04 && HR.bobCap <= 0.03, '상한 4% · 보브 3%');
for (const [s, k] of Object.entries(count)) assert(k <= cap(s), '헤어스타일 ' + s + ' ' + k + '종 — 상한 ' + cap(s));
assert(Object.keys(count).length >= 30, '헤어스타일이 몇 가지로 몰렸다: ' + Object.keys(count).length);
/* 여성 헤어스타일은 새로 더한 것(아프로·브레이드 …)까지 모두 배정된다 — 적게 쓰인 머리 채우기(2026-10-27) */
for (const v of hopt.hairstyle) if (!male('hairstyle').includes(v)) assert(count[v] > 0, '배정되지 않은 여성 헤어스타일 ' + v);
for (const v of ['afro', 'afro puffs', 'box braids', 'cornrows', 'fishtail braid', 'beach waves', 'shaggy']) assert(hopt.hairstyle.includes(v) && !male('hairstyle').includes(v), '여성 머리 ' + v);
const hairOf = n => F[byName[n].no];
for (const c of cards) if (c.from && byName[c.from] && !(hairOf(c.from).hair_locked && F[c.no].hair_locked))
  assert(edgeOk(hairOf(c.from).hair, F[c.no].hair), '계열 잇기: ' + c.from + ' ' + triple(hairOf(c.from).hair) + ' → ' + c.name + ' ' + triple(F[c.no].hair));
for (const ms of Object.values(lines)) for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
  const a = F[ms[i]], b = F[ms[j]];
  if (!(a.hair_locked && b.hair_locked) && a.hair.hairstyle) assert(triple(a.hair) !== triple(b.hair), '같은 계열 머리가 똑같다: ' + a.name + '·' + b.name);
}
const dex = [...cards].sort((a, b) => a.no - b.no);
for (let i = 1; i < dex.length; i++) {
  const a = F[dex[i - 1].no], b = F[dex[i].no];
  if (root[a.name] === root[b.name] || (a.hair_locked && b.hair_locked) || !a.hair.hairstyle) continue;
  assert.notEqual(a.hair.hairstyle, b.hair.hairstyle, '도감 옆 번호 다른 계열인데 헤어스타일이 같다: ' + a.name + '·' + b.name);
}
/* 잠근 값 = 그림 기록 — 기록 저장소가 옆에 받아져 있을 때만 본다(읽기만) */
let checkedRecords = 0;
for (const c of cards) {
  const f = F[c.no], r = f.hair_record;
  if (!f.hair_locked || !r) continue;
  if (['image', 'image_checked'].includes(r.kind)) { assert(fs.existsSync(require('node:path').join('..', r.path)) || !fs.existsSync(require('node:path').join('..', r.path.split('/')[0])), c.name + ' 잠근 그림 ' + r.path + ' 이 없다'); continue; }   /* 그림이 정본(2026-11-26) — 글 대조 없이 파일만 */
  const path = require('node:path').join('..', r.path);
  if (!fs.existsSync(path)) continue;
  const text = fs.readFileSync(path, 'utf8');
  for (const [k, v] of Object.entries(r.raw)) assert(text.includes(k + ': ' + v) || text.includes(JSON.stringify(k) + ': ' + JSON.stringify(v)), c.name + ' 기록 ' + r.path + ' 에 ' + k + ': ' + v + ' 가 없다');
  if (r.raw.hairstyle && hopt.hairstyle.includes(r.raw.hairstyle)) assert.equal(f.hair.hairstyle, r.raw.hairstyle, c.name + ' 잠근 헤어스타일이 기록과 다르다');
  if (r.raw['hair length'] && hopt['hair length'].includes(r.raw['hair length'])) assert.equal(f.hair['hair length'], r.raw['hair length'], c.name + ' 잠근 길이가 기록과 다르다');
  if (r.raw.bangs && hopt.bangs.includes(r.raw.bangs)) assert.equal(f.hair.bangs, r.raw.bangs, c.name + ' 잠근 앞머리가 기록과 다르다');
  checkedRecords++;
}

/* 4. HAIR 줄 — 새 인물에만, FACE 바로 뒤. 직접 고른 머리 항목이 이긴다 */
const hb = t => t.split('\n\n').find(x => x.startsWith('HAIR: '));
const free = cards.find(c => !F[c.no].hair_locked && F[c.no].hair['hair length'] && !S.HAIR_LENGTH_LIMITS[F[c.no].hair.hairstyle] && F[c.no].hair.bangs !== 'none');
const fh = F[free.no].hair, ft = build(input(free.name)), partOf = h => h.parting ? ', ' + (/^no /.test(h.parting) ? '' : 'a ') + h.parting : '';
assert.equal(hb(ft), 'HAIR: ' + fh['hair length'] + ' ' + fh.hairstyle + (S.HAIR_BOLD[fh.hairstyle] ? ' (' + S.HAIR_BOLD[fh.hairstyle] + ')' : '') + ', ' + fh.bangs + partOf(fh) + '.', '새 인물에 HAIR 줄');
assert(ft.indexOf('\n\nHAIR: ') > ft.indexOf('FACE (') && ft.indexOf('\n\nHAIR: ') < ft.indexOf('FORM —'), 'HAIR 는 FACE 뒤, FORM 앞');
assert(!ft.includes('\nhairstyle: '), '설계 머리는 IDENTITY 로 가지 않는다');
for (const [why, extra] of [['이어가기', { identityMode: 'reference', form: 'heavy' }], ['개방', { form: 'overdrive', baseForm: 'light' }], ['끔', { faceDesignOn: false }], ['자료 없음', { faceDesign: null }],
  ['헤어스타일을 고름', { params: [['hairstyle', 'locs']] }]])
  assert(!build(input(free.name, extra)).includes('\n\nHAIR: '), why + '에 HAIR 줄이 실렸다');
for (const sc of [CASUAL, CASUAL2]) assert(!L.buildSingle(input(free.name, { ...sc, outputMode: 'casual', identityMode: 'reference' })).includes('HAIR: '), '일상에 HAIR 줄' + (sc.treeV ? '(버전2)' : ''));
const mineLen = build(input(free.name, { params: [['hair length', 'very short']] }));
assert.equal(hb(mineLen), 'HAIR: ' + fh.bangs + partOf(fh) + '.', '길이를 고르면 컷과 길이가 빠지고 앞머리(와 가르마)만 남는다');
assert(mineLen.includes('hair length: very short'), '고른 길이는 IDENTITY 로');
const mineBangs = build(input(free.name, { params: [['bangs', 'none']] }));
assert.equal(hb(mineBangs), 'HAIR: ' + fh['hair length'] + ' ' + fh.hairstyle + (S.HAIR_BOLD[fh.hairstyle] ? ' (' + S.HAIR_BOLD[fh.hairstyle] + ')' : '') + '.', '앞머리를 고르면 앞머리만 빠진다');
assert(!build(input(free.name, { params: HK.map(k => [k, hopt[k][0]]) })).includes('\n\nHAIR: '), '머리를 다 고르면 HAIR 줄 없음');
/* 4-1. 가르마(2026-11-29 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고」) — 앞머리가 가르마를 드러낼 때만 · 헤어스타일에 맞게 ·
   그림 없는 종(1안 · 2안)에만(맞는 값이 있으면 꼭) · 그림 있는 종엔 없다 · HAIR 줄 앞머리 뒤 「a … part」 · 가르마나 앞머리를 고르면 빠진다 · 고르게 */
{
  const PR = HR.parting, pOpts = h => !h.hairstyle || PR.none.includes(h.hairstyle) || !PR.bangs[h.bangs] ? [] : PR.bangs[h.bangs].filter(p => (PR.style[h.hairstyle] || PR.values).includes(p));
  assert(PR && PR.values.every(v => hopt.parting.includes(v)) && !PR.values.includes('swept back'), '가르마 값은 생성기 열쇠 넷');
  for (const b of ['straight bangs', 'short baby bangs', 'choppy bangs', 'wispy see-through bangs', 'curtain bangs', 'parted bangs']) assert(!PR.bangs[b], b + ' 는 가르마를 가리거나 이미 말한다');
  const pc = {}; let n1 = 0, n2 = 0;
  for (const c of cards) {
    const f = F[c.no], hs = [[1, f.hair]].concat(f.alt ? [[2, f.alt.hair]] : []);
    for (const [v, h] of hs) {
      if (v === 1 && (img[c.name] || f.hair_locked)) { assert(!h.parting, c.name + ' 그림 있는 종의 1안에 가르마'); continue; }
      if (h.parting) { assert(pOpts(h).includes(h.parting), c.name + ' ' + v + '안 가르마 ' + h.parting + ' 가 ' + h.hairstyle + ' · ' + h.bangs + ' 와 맞지 않는다'); pc[h.parting] = (pc[h.parting] || 0) + 1; v === 1 ? n1++ : n2++; }
      else assert(!pOpts(h).length || img[c.name], c.name + ' ' + v + '안 가르마 없음');
    }
  }
  assert(n1 > 100 && n2 > 80 && Object.keys(pc).length === 4, '가르마 ' + n1 + ' · ' + n2 + ' ' + JSON.stringify(pc));
  const pf = cards.find(c => !img[c.name] && F[c.no].hair.parting && !/^no /.test(F[c.no].hair.parting)), ph = F[pf.no].hair;
  assert(hb(build(input(pf.name))).endsWith(', a ' + ph.parting + '.'), '가르마는 HAIR 줄 앞머리 뒤 「a … part」');
  assert(!hb(build(input(pf.name, { params: [['parting', 'swept back']] }))).includes(' part.') && build(input(pf.name, { params: [['parting', 'swept back']] })).includes('parting: swept back'), '가르마를 고르면 설계 가르마가 빠지고 고른 값이 IDENTITY 로');
  assert(!hb(build(input(pf.name, { params: [['bangs', 'straight bangs']] }))).includes(' part'), '앞머리를 고르면 설계 가르마도 빠진다');
  const nv = cards.find(c => !img[c.name] && F[c.no].hair.parting === 'no visible part');
  assert(nv && hb(build(input(nv.name))).endsWith(', no visible part.'), '안 보임은 관사 없이');
}
const pixie = cards.find(c => !F[c.no].hair_locked && S.HAIR_LENGTH_LIMITS[F[c.no].hair.hairstyle]);
assert(hb(build(input(pixie.name))).startsWith('HAIR: ' + F[pixie.no].hair.hairstyle + (S.HAIR_BOLD[F[pixie.no].hair.hairstyle] ? ' (' : ',')), '길이가 고정된 컷은 길이를 안 적는다');
const empty = cards.find(c => F[c.no].hair_locked && !Object.keys(F[c.no].hair).length);
assert(empty && !build(input(empty.name)).includes('\n\nHAIR: '), '기록에 머리가 없는 확정 종은 HAIR 줄 없음');
const lockedOne = cards.find(c => F[c.no].hair_locked && F[c.no].hair.hairstyle);
assert(hb(build(input(lockedOne.name))).includes(F[lockedOne.no].hair.hairstyle), '잠근 종은 기록값으로 HAIR 줄');

/* 5. 1025종 — 문서 줄 = 엔진 줄, 예산, 깨진 값 없음 */
let most = [0, ''];
for (const c of cards) {
  const t = build(input(c.name)), f = block(t), hl = hb(t);
  assert(f && !/undefined|\[object|\{\w+\}/.test(t), c.en);
  assert(doc.includes('```text\n' + f + '\n```'), '문서의 FACE 줄이 생성기와 다르다: ' + c.name);
  assert.equal(!!hl, Object.keys(F[c.no].hair).length > 0, c.name + ' HAIR 줄 유무');
  if (hl) assert(doc.includes('```text\n' + hl + '\n```'), '문서의 HAIR 줄이 생성기와 다르다: ' + c.name);
  const w = P.words(t); if (w > most[0]) most = [w, c.en];
}
// BODY 줄(2026-10-27, 약 40낱말)로 440 → 460 · 카메라 수평 3/4 줄(2026-11-06, 약 20낱말 늘었다)로 460 → 480 · 경장 폼 줄 「몸을 가늘게 하지 않는다」(2026-11-07, +7)로 480 → 490 · ANATOMY 7.5등신(+14)로 → 505
assert(most[0] <= 700, '얼굴·머리 줄을 더한 앵커 예산: ' + most.join(' '));   // 2026-11-29 외형 문구 늘리기 680 → 700 — 광대 · 눈매 디테일 두 마디(최대 약 15낱말)   // 2026-11-09 +30 — IMPRESSION 줄 · 2026-11-08 +105 — 경장 판 · ARMOR 줄 · 2026-11-08 +30 — 메카 노출 줄(두 곳만 열린 장갑)

/* 6. 칸 꼴(2026-11-11 — 실제로 나가는 지시문) — 줄 꼴의 FACE · HAIR · HAIR COLOR · IMPRESSION 문단이 2칸에 한 줄씩 글 그대로(줄 머리만 Face — · Hair · Hair color · Impression),
   차례도 그대로. 1칸 화풍 문장의 「FACE line」 은 「Face line」(얼굴 줄이 없으면 「her own face」). 이어가기 · 개방 · 끔 · 자료 없음에는 셋 다 없다 */
const SE = S.SECTIONS, CF = S.CORE_FRAME;
const toSec = l => l.replace(/^FACE \(([^)]*)\): /, 'Face — $1: ').replace(/^HAIR COLOR: /, 'Hair color: ').replace(/^HAIR: /, 'Hair: ').replace(/^IMPRESSION /, 'Impression ');
const LOOK = /^(?:FACE \(|HAIR: |HAIR COLOR: |IMPRESSION \()/;
let secN = 0;
for (const c of cards) {
  const old = build(input(c.name)), t = P.buildPrompt(input(c.name)), B = t.split('\n\n'), b2 = B[2].split('\n');
  const want = old.split('\n\n').filter(x => LOOK.test(x)).map(toSec);
  assert(B.length === 6 && b2[0] === CF.s2 && want.length >= 2, c.name + ' 칸 꼴 2칸');
  const at = want.map(x => b2.indexOf(x));
  assert(at.every(i => i > 0) && at.every((i, k) => !k || i > at[k - 1]), c.name + ' 칸 꼴 2칸에 얼굴 · 머리 · 인상 줄이 글 그대로 · 차례대로: ' + want.filter((x, k) => at[k] < 0).join(' | '));
  assert(!t.includes('FACE line') && (!old.includes(SE.faceRef.from) || B[1].includes(SE.faceRef.line)), c.name + ' 1칸 — 얼굴 줄은 아래 Face 줄');
  assert(!/(?:^|\n)(?:FACE \(|HAIR: |IMPRESSION \()/.test(t), c.name + ' 칸 꼴에 줄 꼴 머리');
  secN++;
}
{ const t = P.buildPrompt(input(free.name, { style: 'anime_25d_gloss' }));
  assert(t.split('\n\n')[1].includes(SE.faceRef.line) && /\nFace — /.test(t), '기본 화풍 1칸 — 얼굴 줄이 있으면 「her own Face line below」'); }
for (const [why, extra] of [['이어가기', { identityMode: 'reference', form: 'heavy' }], ['개방', { form: 'overdrive', baseForm: 'light' }], ['끔', { faceDesignOn: false }], ['자료 없음', { faceDesign: null }]]) {
  const t = P.buildPrompt(input(free.name, { ...extra, style: 'anime_25d_gloss' }));   /* 「drawn to her own FACE line below」 를 가진 화풍(기본) */
  assert(t.includes('\n\n' + CF.s2 + '\n') && !/\n(?:Face — |Hair: |Impression \()/.test(t) && !t.includes(SE.faceRef.line) && t.split('\n\n')[1].includes(SE.faceRef.none), why + '에 칸 꼴 얼굴 · 머리 · 인상 줄이 실렸다');
}
/* 7. 우리 2안(2026-11-29 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장」 · 「A1 추천대로 · A2 … 포켓몬은 팔렛트 안에서 · A4 추천대로 · A5 1안도 남기는식으로」)
   - 그림 없는 종은 다 2안(alt)이 있다 · 1안 칸은 그대로(alt 옆 칸) · 값은 생성기 열쇠
   - 2안은 1안과 얼굴 열세 칸(빈 광대 · 눈매 디테일은 비어도 된다) · 헤어스타일(다른 묶음) · 앞머리 · 분위기 · 눈색 · 피부 · 체형이 다르고, 머리색은 그 종의 색(creatureColours)에서
   - 1안 + 2안 얼굴 — 같은 얼굴 없음 · 넷 이상 같지 않음 · 같은 계열 셋 이상 다름 · 같은 진화 가족의 2안은 같은 체형 · 피부
   - 고른 안(pick) — 생성기 입력 · 일상컷 BODY TYPE 이 그 안, design 으로 다른 안 · 문서 2안 줄 = 엔진 */
const ST = require('../lib/prompt-state.js');
{
  /* 그린 종(2026-11-29 다시 그리기) = 새 판 기본 화풍(S.DEFAULT_STYLE)에 그림이 있는 종 — 그 밖의 종(그림 없는 종 · 옛 판 그림만 있는 종)은 다 2안이 있다 */
  const ALT = cards.filter(c => F[c.no].alt), undrawn = cards.filter(c => !((img[c.name] || {}).byStyle || {})[S.DEFAULT_STYLE]);
  for (const c of undrawn) assert(F[c.no].alt, c.name + ' 새 판에 그림이 없는데 2안이 없다');
  assert(ALT.length >= undrawn.length && ALT.length > 1000, '2안 ' + ALT.length + '종');
  const hopt2 = hopt, vibes = S.IMPRESSION_VIBES, bodies = Object.keys(S.VOCAB_EN.body), skins = Object.keys(S.SKIN_WORDS);
  const lookOfFam = {};
  for (const c of ALT) {
    const f = F[c.no], a = f.alt, m = ST.designOf(f, 2), f1 = f.face;
    assert.equal(m.variant, 2); assert.deepEqual(ST.designOf(f, 1), f, '1안은 그대로');
    for (const k of S.FACE_KEYS) {
      assert(allowed(k).includes(m.face[k]), c.name + ' 2안 ' + k + '=' + m.face[k]);
      assert(m.face[k] !== f1[k] || (OPTIONAL.includes(k) && f1[k] === ''), c.name + ' 2안 ' + k + ' 가 1안과 같다');
    }
    const h = a.hair, h1 = f.hair || {};
    assert(HK3.every(k => hopt2[k].includes(h[k])) && HK.every(k => !male(k).includes(h[k])) && (!h.parting || hopt2.parting.includes(h.parting)), c.name + ' 2안 머리 값');
    assert(HR.length[h.hairstyle].includes(h['hair length']) && (!HR.bangs[h.hairstyle] || HR.bangs[h.hairstyle].includes(h.bangs)), c.name + ' 2안 머리 길이 · 앞머리');
    assert(h.hairstyle !== h1.hairstyle && (!h1.bangs || h.bangs !== h1.bangs), c.name + ' 2안 헤어스타일 · 앞머리가 1안과 같다');
    const st0 = { sourceAppearance: app[c.no], cardColor: c.color, series: [c.element, c.element2].filter(Boolean).join(' / ') };
    const pool = P.creatureColours(st0);
    assert(pool.some(x => x.en === a.hair_color), c.name + ' 2안 머리색 ' + a.hair_color + ' 은 그 종의 색이 아니다');
    const hue = (pool.find(x => x.en === a.hair_color) || {}).hue;
    assert(hue !== P.mainHue(st0) || pool.every(x => x.hue === P.mainHue(st0)), c.name + ' 2안 머리색이 1안 메인색 hue');
    assert(vibes[a.impression.vibe] && a.impression.vibe !== f.impression.vibe, c.name + ' 2안 분위기');
    assert(a.impression.eyes && a.impression.eyes !== f.impression.eyes, c.name + ' 2안 눈색');
    assert(skins.includes(a.skin) && a.skin !== f.skin, c.name + ' 2안 피부');
    assert(bodies.includes(a.body) && a.body !== (S.CARD_BODY[c.name] || f.body || 'hourglass'), c.name + ' 2안 체형');
    (lookOfFam[root[c.name]] = lookOfFam[root[c.name]] || new Set()).add(a.body + '/' + a.skin);
  }
  assert(Object.values(lookOfFam).every(x => x.size === 1), '같은 진화 가족의 2안은 같은 체형 · 피부');
  /* 1안 + 2안 얼굴 — 「다른 얼굴」 */
  const allF = []; for (const c of cards) { allF.push([c, 1, sig(F[c.no].face)]); if (F[c.no].alt) allF.push([c, 2, sig(ST.designOf(F[c.no], 2).face)]); }
  assert.equal(new Set(allF.map(x => x[2].join('/'))).size, allF.length, '1안 + 2안 같은 얼굴');
  for (let i = 0; i < 5; i++) {
    const seen = new Map();
    for (const [c, v, g] of allF) { const k = g.filter((_, j) => j !== i).join('/'); if (seen.has(k) && (v === 2 || seen.get(k)[1] === 2)) assert.fail('넷 이상 같은 얼굴(2안): ' + c.name + ' · ' + seen.get(k)[0].name); if (!seen.has(k)) seen.set(k, [c, v]); }
  }
  const byLine = {}; for (const x of allF) (byLine[root[x[0].name]] = byLine[root[x[0].name]] || []).push(x);
  for (const ms of Object.values(byLine)) for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++)
    if (ms[i][0] !== ms[j][0] && (ms[i][1] === 2 || ms[j][1] === 2)) assert(diff(ms[i][2], ms[j][2]) >= 3, '같은 계열 2안 셋 이상 다름: ' + ms[i][0].name + ' · ' + ms[j][0].name);
  /* 엔진 — 2안 FACE · HAIR · HAIR COLOR · IMPRESSION 줄, 문서 = 엔진 */
  const one = ALT[0], f = F[one.no], m2 = ST.designOf(f, 2);
  const t2 = build(input(one.name, { faceDesign: m2 })), t1 = build(input(one.name));
  const hc = t => t.split('\n\n').find(x => x.startsWith('HAIR COLOR: '));
  assert.equal(hc(t2), fill2(S.PROMPT_LINES.hairColor, m2.hair_color), '2안 머리색 줄');
  assert(!hc(t1) || /creature's own main color/.test(hc(t1)), '1안 머리색 줄은 그대로');
  assert(t2.includes(m2.impression.eyes + ' eyes') && t2.includes(S.SKIN_WORDS[m2.skin]) && t2.includes(S.IMPRESSION_VIBES[m2.impression.vibe][1]), '2안 인상 줄');
  for (const c of ALT) {
    const t = build(input(c.name, { faceDesign: ST.designOf(F[c.no], 2) }));
    for (const l of [block(t), hb(t), hc(t)]) assert(l && doc.includes('```text\n' + l + '\n```'), '문서의 2안 줄이 생성기와 다르다: ' + c.name + ' ' + (l || '').slice(0, 40));
  }
  assert(doc.includes('## 우리 2안'), '문서에 2안 절');
  /* 고른 안 — 생성기 입력(ST.input)은 pick, design 이 이긴다. 일상컷 BODY TYPE 은 고른 안의 체형 */
  const picked = Object.assign({}, f, { pick: { light: 2 } }), card1 = card(one.name);
  assert.equal(ST.pickOf(f, 'light'), 1); assert.equal(ST.pickOf(picked, 'light'), 2); assert.equal(ST.pickOf({ pick: { light: 2 } }, 'light'), 1, '2안 없이 pick 만 있으면 1안');
  const inp = (face, extra) => ST.input(Object.assign({ mode: 'action', params: {}, scenes: { action: {} } }, extra || {}), card1, app[one.no], face, tree, tree2);
  assert.equal(inp(picked).faceDesign.variant, 2, '고른 안 2'); assert.equal(inp(f).faceDesign, f, '안 고르면 1안 그대로');
  assert.equal(inp(picked, { design: 1 }).faceDesign, picked, 'design 1 이 이긴다'); assert.equal(inp(f, { design: 2 }).faceDesign.variant, 2, 'design 2');
  const cz = face => L.buildSingle(Object.assign({}, inp(face), { ...CASUAL2, mech: one.name, sourceName: one.en, outputMode: 'casual', identityMode: 'reference', style: 'anime_25d_gloss' }));
  assert(cz(picked).includes('BODY TYPE: ' + S.VOCAB_EN.body[f.alt.body]) && !cz(f).includes('BODY TYPE: ' + S.VOCAB_EN.body[f.alt.body] + ' — '), '일상컷 BODY TYPE 은 고른 안');
  /* 도구 쪽 검사가 2안 위반을 거는지(일부러 어겨 본다) */
  const py = require('node:child_process').spawnSync('python3', ['-c', [
    'import importlib.util,sys,json', "spec=importlib.util.spec_from_file_location('fd','tools/face-design.py');m=importlib.util.module_from_spec(spec);sys.argv=['x'];spec.loader.exec_module(m)",
    "keys,opts,ko,name=m.spec();cards,app,img=m.load_inputs();d=json.load(open(m.DATA));F=d['faces']", 'no=' + JSON.stringify(String(ALT.find(c => !img[c.name]).no)),   /* 머리 셋이 다 있는 1안(그림 없는 종)으로 */
    "F[no]['alt']['face']['face shape']=F[no]['face']['face shape'];F[no]['alt']['hair']=dict(F[no]['hair']);F[no]['pick']={'light':3}",
    "pn=next(k for k,f in F.items() if k!=no and f['name'] not in img and f['hair'].get('parting'));F[pn]['hair']['bangs']='straight bangs'",   /* 가르마를 가리는 앞머리에 가르마 */
    'b=m.check_alt(F,cards,img,keys,opts,quiet=True)+m.check_hair(F,cards,img,m.hair_spec(),quiet=True);print(json.dumps(b,ensure_ascii=False))'].join('\n')], { encoding: 'utf8' });
  const pyBad = JSON.parse(py.stdout || '[]');
  assert(pyBad.some(x => /face shape 가 1안과 같다/.test(x)) && pyBad.some(x => /헤어스타일이 1안과 같다/.test(x)) && pyBad.some(x => /pick/.test(x)) && pyBad.some(x => /가르마/.test(x)), '도구 검사가 2안 · 가르마 위반을 건다: ' + (py.stderr || '').slice(0, 300) + pyBad.join(' / '));
  /* 고른 안 맞추기(picks — 등록 워크플로가 돌린다, GPT 세션 길은 기록만 올린다) — 가짜 기록으로: ours2 면 pick 2, 더 늦은 GPT 기록이면 지운다, 2안 없는 종은 건너뛴다 */
  {
    const os = require('node:os'), path = require('node:path'), cpx = require('node:child_process');
    const T = fs.mkdtempSync(path.join(os.tmpdir(), 'face-picks-')), fd = path.join(T, 'fd.json'), drawn = cards.find(c => c !== one && F[c.no].alt);
    { const j = JSON.parse(fs.readFileSync('data/face-design.json', 'utf8')); delete j.faces[drawn.no].alt; fs.writeFileSync(fd, JSON.stringify(j)); }   /* 2안 없는 종 하나(사본에서만) */
    const rec = (repo, dir, name, ui) => { fs.mkdirSync(path.join(T, repo, 'records', dir), { recursive: true }); fs.writeFileSync(path.join(T, repo, 'records', dir, 'light-ui.json'), JSON.stringify(ui)); };
    rec('img-repo', 'x-20261130', one.name, { storage: { cards: { [one.name]: { design: 2 } } }, design: 2, generation: { design: 'ours2' } });
    rec('img-repo-5', 'y-20261130', drawn.name, { storage: { cards: { [drawn.name]: {} } }, generation: { design: 'ours2' } });
    rec('img-repo-5', 'z-20261101', one.name, { storage: { cards: { [one.name]: {} } }, generation: { design: 'gpt_free' } });
    const go = () => cpx.spawnSync('python3', ['tools/face-design.py', 'picks', '--repos', ['img-repo', 'img-repo-5'].map(r => path.join(T, r)).join(',')], { encoding: 'utf8', env: { ...process.env, PKM_FACE_DESIGN: fd } });
    let r = go(); const got = () => JSON.parse(fs.readFileSync(fd, 'utf8')).faces;
    assert(r.status === 0 && got()[one.no].pick && got()[one.no].pick.light === 2 && !got()[drawn.no].pick && /2안이 없다/.test(r.stdout), '가짜 ours2 기록 → pick 2, 2안 없는 종은 건너뜀: ' + r.stdout + r.stderr);
    rec('img-repo-5', 'z-20261202', one.name, { storage: { cards: { [one.name]: {} } }, generation: { design: 'gpt2' } });
    r = go(); assert(r.status === 0 && !got()[one.no].pick, '더 늦은 GPT 기록 → pick 지움: ' + r.stdout);
    assert.deepEqual(JSON.parse(fs.readFileSync('data/face-design.json', 'utf8')).faces[one.no].pick, undefined, '저장소 설계표는 그대로');
    fs.rmSync(T, { recursive: true, force: true });
  }
  /* 그린 종(2026-11-29) — 도구가 손대는 것: alt · parting 은 새 판 그림이 있는 종을 건너뛰고, 옛 판 그림만 있는 종은 2안만(1안 그대로). 사본 설계표 · 가짜 등록부로 */
  {
    const os = require('node:os'), path = require('node:path');
    const T = fs.mkdtempSync(path.join(os.tmpdir(), 'face-drawn-')), fd = path.join(T, 'fd.json');
    const oldOnly = cards.find(c => img[c.name] && !F[c.no].hair_locked && (F[c.no].hair || {}).hairstyle && !(F[c.no].hair || {}).parting && !((img[c.name].byStyle || {})[S.DEFAULT_STYLE]));
    const newOne = cards.find(c => c !== oldOnly && img[c.name] && F[c.no].alt);
    const py = require('node:child_process').spawnSync('python3', ['-c', [
      'import importlib.util,sys,json,copy', "spec=importlib.util.spec_from_file_location('fd','tools/face-design.py');m=importlib.util.module_from_spec(spec);sys.argv=['x'];spec.loader.exec_module(m)",
      'o=' + JSON.stringify(String(oldOnly.no)) + ';n=' + JSON.stringify(String(newOne.no)) + ';nn=' + JSON.stringify(newOne.name),
      "keys,opts,ko,name=m.spec();cards,app,img=m.load_inputs();H=m.hair_spec()",
      "img=copy.deepcopy(img);img[nn].setdefault('byStyle',{})[H['style']]={'byForm':{'light':{'f':'x.webp'}}}",   /* newOne 을 새 판에 그린 것으로 */
      "m.load_inputs=lambda:(cards,app,img)",
      "d=json.load(open(m.DATA));F=d['faces'];one1=copy.deepcopy(F[o]);F[o].pop('alt',None);alt_n=copy.deepcopy(F[n]['alt']);F[n].pop('alt',None)",
      "b=m.check_alt(F,cards,img,keys,opts,quiet=True)",
      "json.dump(d,open(" + JSON.stringify(fd) + ",'w'),ensure_ascii=False);m.DATA=" + JSON.stringify(fd),
      "m.alt();m.parting();G=json.load(open(m.DATA))['faces']",
      "x=dict(G[o]);x.pop('alt',None);y=dict(one1);y.pop('alt',None)",
      "print(json.dumps({'bad':b,'old_alt':bool(G[o].get('alt')),'old_1':x==y,'new_alt':bool(G[n].get('alt'))},ensure_ascii=False))"].join('\n')], { encoding: 'utf8' });
    const r = JSON.parse((py.stdout || '').trim().split('\n').pop() || '{}');
    assert(r.bad && r.bad.some(x => x.startsWith(oldOnly.name + ' 새 판')) && !r.bad.some(x => x.startsWith(newOne.name + ' ')), '옛 판만 그린 종은 2안이 있어야 하고 새 판에 그린 종은 없어도 된다: ' + (py.stderr || '').slice(-400) + JSON.stringify(r.bad || []).slice(0, 300));
    assert(r.old_alt && r.old_1, '옛 판만 그린 종 — alt 가 2안을 만들고 1안(가르마 포함)은 그대로');
    assert(!r.new_alt, '새 판에 그린 종 — alt 가 2안을 만들지 않는다(--card 로 부를 때만)');
    fs.rmSync(T, { recursive: true, force: true });
  }
  console.log(`PASS 우리 2안: ${ALT.length}종(새 판에 그림 없는 ${undrawn.length}종 모두 — 그린 종은 새 판 기준) · 1안과 모든 칸 다름 · 머리색은 그 종의 색 · 1안 + 2안 얼굴 ${allF.length}개 서로 다름 · 같은 계열 셋 이상 · 가족 체형 · 피부 · 고른 안 · 문서=엔진 · 도구 검사가 위반을 건다 · 기록으로 고른 안 맞추기(워크플로)`);
}
/* 8. 의상 디테일(2026-11-29 세계컷 확장 — 사용자 「실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」)
   - outfit_detail = 메카 표 부위 부품(detail.parts, skin 값 빼고) 서로 다른 부위 둘 · 1안은 그림 없는 종만(그림 있는 종 1안엔 없다) · 2안은 전부 · 2안은 1안 값과 안 겹친다
   - 지시문 — 실루엣 줄 바로 뒤 「Costume details: …; ….」, 실루엣이 쥔 부위는 빠진다, 설계를 끄면 · 이어가기 · 그림 있는 종 1안엔 없다 · 문서 = 엔진 */
{
  const CM = read('data/concept-mecha.json'), DP = CM.detail.parts, opt = (pt, k) => (CM.parts[pt] || []).find(o => o.key === k && o.en && !o.skin);
  let n1 = 0, n2 = 0;
  for (const c of cards) {
    const f = F[c.no], d1 = f.outfit_detail, d2 = (f.alt || {}).outfit_detail;
    if (img[c.name]) assert(!d1, c.name + ' 그림이 있는 종 1안에 의상 디테일'); else { assert(d1, c.name + ' 그림 없는 종 1안 의상 디테일 없음'); n1++; }
    if (f.alt) { assert(d2, c.name + ' 2안 의상 디테일 없음'); n2++; }
    for (const d of [d1, d2].filter(Boolean)) {
      assert.equal(Object.keys(d).length, 2, c.name + ' 디테일 둘'); assert.deepEqual(Object.keys(d), DP.filter(pt => pt in d), c.name + ' 부위 차례');
      for (const [pt, k] of Object.entries(d)) assert(opt(pt, k), c.name + ' 디테일 ' + pt + '=' + k);
    }
    if (d1 && d2) assert(!Object.entries(d2).some(([pt, k]) => d1[pt] === k), c.name + ' 2안 디테일이 1안과 겹친다');
  }
  const fr = cards.find(c => !img[c.name] && F[c.no].alt), dr = cards.find(c => img[c.name] && F[c.no].alt);
  const SIL = (det, types) => CM.silhouettes.find(s => s.key !== 'none' && ctx.window.AtelierConceptMecha.fits(CM, s.key, det));
  const pr = (c, design, extra) => { const m = ST.designOf(F[c.no], design), det = m.outfit_detail;
    return P.buildPrompt(input(c.name, { faceDesign: m, mechaTable: CM, mecha: det ? { set: { silhouette: SIL(det).key }, fx: [] } : { set: { silhouette: 'slim_suit' }, fx: [] }, style: S.DEFAULT_STYLE, ...extra })); };
  const detText = det => 'Costume details: ' + Object.entries(det).map(([pt, k]) => opt(pt, k).en).join('; ') + '.';
  for (const [c, v] of [[fr, 1], [fr, 2], [dr, 2]]) {
    const t = pr(c, v), L = t.split('\n'), i = L.findIndex(l => l.startsWith('Silhouette: '));
    assert(i > 0 && L[i + 1] === detText(ST.designOf(F[c.no], v).outfit_detail), c.name + ' ' + v + '안 — 실루엣 줄 바로 뒤 Costume details');
    assert(doc.includes('```text\n' + detText(ST.designOf(F[c.no], v).outfit_detail) + '\n```'), c.name + ' ' + v + '안 문서 = 엔진');
  }
  assert(!/Costume details:/.test(pr(dr, 1)), '그림 있는 종 1안엔 디테일 줄 없음');
  assert(!/Costume details:/.test(pr(fr, 1, { faceDesignOn: false })) && !/Costume details:|MECHA DETAILS/.test(pr(fr, 1, { identityMode: 'reference', form: 'heavy' })), '설계를 끄면 · 이어가기엔 없다');
  { const d = F[fr.no].outfit_detail, pt0 = Object.keys(d)[0], owner = CM.silhouettes.find(s => (s.owns || []).includes(pt0));
    const t = P.buildPrompt(input(fr.name, { faceDesign: F[fr.no], mechaTable: CM, mecha: { set: { silhouette: owner.key }, fx: [] } }));
    assert(!t.includes(opt(pt0, d[pt0]).en), '실루엣이 쥔 부위의 디테일은 빠진다 — ' + owner.key + ' · ' + pt0); }
  const pyd = require('node:child_process').spawnSync('python3', ['-c', [
    'import importlib.util,sys,json', "spec=importlib.util.spec_from_file_location('fd','tools/face-design.py');m=importlib.util.module_from_spec(spec);sys.argv=['x'];spec.loader.exec_module(m)",
    "cards,app,img=m.load_inputs();d=json.load(open(m.DATA));F=d['faces']", 'a=' + JSON.stringify(String(dr.no)) + ';b=' + JSON.stringify(String(fr.no)),
    "F[a]['outfit_detail']=dict(F[a]['alt']['outfit_detail']);F[b]['alt']['outfit_detail']=dict(F[b]['outfit_detail'])",
    'print(json.dumps(m.check_detail(F,cards,img,quiet=True),ensure_ascii=False))'].join('\n')], { encoding: 'utf8' });
  const dBad = JSON.parse(pyd.stdout || '[]');
  assert(dBad.some(x => /그림이 있는 종의 1안은 그대로/.test(x)) && dBad.some(x => /1안과 겹친다/.test(x)), '도구 검사가 디테일 위반을 건다: ' + (pyd.stderr || '').slice(-300));
  console.log(`PASS 의상 디테일: 1안 ${n1}종(그림 없는 종) · 2안 ${n2}종 · 부위 둘 · 2안은 1안과 안 겹침 · 실루엣 줄 바로 뒤 · 쥔 부위 빠짐 · 끄면 · 이어가기 · 그림 있는 1안 없음 · 문서=엔진 · 도구 검사가 위반을 건다`);
}
/* 8-2. 세계컷 가슴 재단(2026-12-09 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」) — 설계표 chest · alt.chest.
   값은 CHEST 열쇠뿐 · 값이 있으면 그 안의 노출 줄에 cleavage 마디가 있었고 정말 바뀌었다 · 같은 종 두 안이 같은 값 아님 · 그림 있는 설계는 비어 있다 ·
   값이 없으면 노출 줄 글자 그대로 · 2안은 1안 값을 물려받지 않는다 · GPT 설계 주문의 노출(fixed — ours)도 바뀐 글 · 도구 검사가 틀린 값 · 닫힌 가슴 창을 건다 */
{
  const CH = S.CHEST, keys = Object.keys(CH), slot = (f, v) => v === 1 ? f : (f.alt || {});
  assert.deepEqual(keys, ['underboob', 'sideboob'], 'CHEST 열쇠');
  const cut = P.chestCut, base = 'a deep neckline window with cleavage';
  assert.equal(cut(base, ''), base); assert.equal(cut(base, 'cleavage'), base); assert.equal(cut(base, 'nope'), base);
  assert.equal(cut(base, 'underboob'), CH.underboob.en);
  assert.equal(cut('her robes open — the collar opened into a deep neckline with natural cleavage and bare shoulders, a high slit', 'sideboob'),
    'her robes open — ' + CH.sideboob.en + ' and bare shoulders, a high slit', '첫 cleavage 마디만 · 꼬리 살림 · 경계 그대로');
  assert.equal(cut('bare shoulders; a bare midriff', 'underboob'), 'bare shoulders; a bare midriff', 'cleavage 없는 글은 그대로');
  const regLight = n => Object.values((img[n] || {}).byStyle || {}).some(b => (b.byForm || {}).light), drawnNew = n => !!(((img[n] || {}).byStyle || {})[S.DEFAULT_STYLE]);
  const cnt = { underboob: 0, sideboob: 0 }; let plain = 0, freeN = 0;
  for (const c of cards) {
    const f = F[c.no], vals = {};
    for (const v of [1, 2]) {
      if (v === 2 && !f.alt) continue;
      const x = slot(f, v).chest, d = ST.designOf(f, v), st = input(c.name, { faceDesign: d }), e = P.mechaExposureCut(st, c.en);
      if (v === 2) assert.equal(d.chest, f.alt.chest, c.name + ' 2안 chest 는 alt 값만');
      if (x === undefined) { assert.equal(e.text, e.from, c.name + ' ' + v + '안 가슴 재단 없음 — 노출 줄 그대로'); plain++; continue; }
      vals[v] = x; assert(keys.includes(x), c.name + ' ' + v + '안 가슴 재단 값 ' + x); cnt[x]++;
      assert(v === 1 ? !regLight(c.name) : !(drawnNew(c.name) || (f.pick || {}).light === 2), c.name + ' ' + v + '안 — 그림 있는 설계엔 가슴 재단을 넣지 않는다');
      assert(/cleavage/.test(e.from) && e.swapped && e.text.includes(CH[x].en) && !e.text.includes(base), c.name + ' ' + v + '안 ' + x + ' — 노출 줄의 cleavage 마디가 바뀌어야 한다\n' + e.from);
      const t = build(st); assert(t.split('\n\n').includes(e.text), c.name + ' ' + v + '안 지시문에 바뀐 노출 줄');
      assert(!build(input(c.name, { faceDesign: d, faceDesignOn: false })).includes(CH[x].en), c.name + ' 설계를 끄면 가슴 재단도 없다');
      if (freeN < 4) { const sec = P.buildPrompt(st), fr = P.buildFree(sec, st, read('data/concept-mecha.json'));
        assert(fr.includes(CH[x].en) && !fr.includes(base), c.name + ' GPT 설계 주문의 노출에도 바뀐 글'); freeN++; }
    }
    assert(!(vals[1] && vals[1] === vals[2]), c.name + ' 1안 · 2안이 같은 가슴 재단 ' + vals[1]);
  }
  assert(cnt.underboob > 50 && cnt.sideboob > 50 && freeN === 4, '가슴 재단 나눔 ' + JSON.stringify(cnt));
  /* 도구 검사(사본에서만) — 틀린 값 · 가슴 창이 닫힌 종 · 두 안이 같은 값 */
  const shut = cards.find(c => !P.mechaOpenings(c.en).some(o => o.key === 'chest') && !F[c.no].chest && !(F[c.no].alt || {}).chest);
  const open2 = cards.find(c => P.mechaOpenings(c.en).some(o => o.key === 'chest') && F[c.no].alt && !F[c.no].chest && !F[c.no].alt.chest);
  const py = require('node:child_process').spawnSync('python3', ['-c', [
    'import importlib.util,sys,json', "spec=importlib.util.spec_from_file_location('fd','tools/face-design.py');m=importlib.util.module_from_spec(spec);sys.argv=['x'];spec.loader.exec_module(m)",
    "cards,app,img=m.load_inputs();d=json.load(open(m.DATA));F=d['faces']", 's=' + JSON.stringify(String(shut.no)) + ';o=' + JSON.stringify(String(open2.no)),
    "F[s]['chest']='underboob'", "F[o]['chest']='sideboob';F[o]['alt']['chest']='sideboob'", "F[s]['alt']['chest']='frontboob'",
    'print(json.dumps(m.check_chest(F,cards,img,quiet=True),ensure_ascii=False))'].join('\n')], { encoding: 'utf8' });
  const pb = JSON.parse(py.stdout || '[]');
  assert(pb.some(x => x.startsWith(shut.name + ' 1안') && /cleavage 마디가 없어/.test(x)), '닫힌 가슴 창을 건다 ' + (py.stderr || '').slice(-300) + JSON.stringify(pb));
  assert(pb.some(x => x.startsWith(shut.name + ' 2안') && /frontboob/.test(x)), '틀린 값을 건다 ' + JSON.stringify(pb));
  assert(pb.some(x => x.startsWith(open2.name) && /둘 다 sideboob/.test(x)), '두 안 같은 값을 건다 ' + JSON.stringify(pb));
  console.log(`PASS 가슴 재단: underboob ${cnt.underboob} · sideboob ${cnt.sideboob} · 그대로 ${plain}안 · 노출 줄 cleavage 마디만 바뀜 · 그림 있는 설계 비움 · 두 안 다름 · GPT 주문 노출도 · 도구 검사가 건다`);
}
/* 9. 2안 갑옷색 짜임(2026-12-07 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」)
   - alt.palette 는 새 판에 그림이 없는 2안 전부 · 그린 종(2안 잠금) · 고른 안 2 · 1안엔 없다 · 계열 = 메인 hue · shade 는 그 계열 · 덧색 hue ≠ 계열 · 2안 머리색
   - 지시문 — 2안 Colours 줄만 「mostly <shade>, … trim and a touch of …」, 1안은 그 종의 색 그대로 · 문서 = 엔진 */
{
  const T = S.PALETTE_ALT, newDrawn = c => !!((img[c.name] || {}).byStyle || {})[S.DEFAULT_STYLE];
  const XH = (T.accentHues || []).map(([h, r]) => [h, new RegExp('\\b(' + r + ')\\b')]), ahue = t => P.hueOfHair(t) || ((XH.find(([, rx]) => rx.test(String(t || '').toLowerCase())) || [])[0] || '');
  assert.equal(ahue('sandy ochre'), 'brown'); assert.equal(ahue('beige'), 'brown'); assert.equal(P.hueOfHair('sandy ochre'), '', '머리 hue 표는 그대로');
  assert.deepEqual(Object.fromEntries(T.metals.map(m => [m.key, m.hue])), { polished_gold: 'yellow', pale_gold: 'yellow', rose_gold: 'pink', silver: 'grey', chrome: 'grey', platinum: 'grey', gunmetal: 'grey', blackened_steel: 'black', bronze: 'brown', copper: 'orange', brass: 'yellow' }, '금속 갈래');
  let np = 0, noAcc = 0;
  for (const c of cards) {
    const f = F[c.no], a = (f.alt || {}).palette;
    assert(!f.palette, c.name + ' 1안엔 갑옷색 짜임 없음');
    if (newDrawn(c) || (f.pick || {}).light === 2) { assert(!a, c.name + ' 그린 종 · 고른 안 2 는 2안 갑옷색을 안 받는다'); continue; }
    assert(a, c.name + ' 2안 갑옷색 없음'); np++;
    const st = { sourceAppearance: app[c.no], cardColor: c.color, series: [c.element, c.element2].filter(Boolean).join(' / ') };
    assert.equal(a.family, P.mainHue(st), c.name + ' 계열 = 메인 hue');
    const sh = (T.shades[a.family] || []).find(x => x.key === a.lead); assert(sh && P.hueOfHair(sh.en) === a.family, c.name + ' shade 는 그 계열');
    assert(!P.palette(st).includes(sh.en), c.name + ' shade 는 1안 색 낱말이 아니다');
    assert(T.metals.find(m => m.key === a.metal && m.fit.includes(a.family)), c.name + ' 금속');
    /* 덧색이 묻히지 않는다(2026-12-07 검토) — HAIR_HUES 로 읽히고, 계열 · 2안 머리색 · 나머지 색 · 금속 갈래와 hue 가 다르다. '' 는 덧색 없음(그 종의 색이 다 묻히는 종만 — 도구 검사가 본다) */
    if (a.accent === '') { noAcc++; continue; }
    const ah = P.hueOfHair(a.accent), mh = T.metals.find(m => m.key === a.metal).hue;
    assert(ah, c.name + ' 덧색 hue 를 읽는다 — ' + a.accent);
    assert(ah !== a.family && a.accent !== f.alt.hair_color && ahue(a.accent) !== ahue(f.alt.hair_color), c.name + ' 덧색 hue ≠ 계열 · 머리색');
    assert(!a.rest.map(ahue).includes(ah), c.name + ' 덧색 hue ≠ 나머지 색 — ' + a.rest.join('/') + ' · ' + a.accent);
    assert(ah !== mh, c.name + ' 덧색 hue ≠ 금속 갈래 — ' + a.metal + ' · ' + a.accent);
  }
  const one = cards.find(c => (F[c.no].alt || {}).palette && F[c.no].alt.palette.rest.length > 1);
  const t1 = P.buildPrompt(input(one.name, { faceDesign: ST.designOf(F[one.no], 1), style: S.DEFAULT_STYLE })), t2 = P.buildPrompt(input(one.name, { faceDesign: ST.designOf(F[one.no], 2), style: S.DEFAULT_STYLE }));
  const col = t => (t.split('\n').find(l => /^Colours: /.test(l)) || '');
  const st1 = { sourceAppearance: app[one.no], cardColor: one.color, series: one.element };
  assert.equal(col(t1), 'Colours: ' + P.palette(st1).join(', ') + '.', '1안 Colours 는 그 종의 색 그대로');
  assert(/^Colours: mostly .+, with .+ as secondary colours, .+ trim and a touch of .+\.$/.test(col(t2)), '2안 Colours 는 짜임 글 — ' + col(t2));
  assert.equal(t1.split('\n').filter(l => !/^(Colours|Face|Hair|Impression|Silhouette|Costume details|body type|Age):/.test(l) && !/^Hair color:/.test(l)).length > 0, true);
  assert(doc.includes('```text\n' + col(t2) + '\n```'), one.name + ' 2안 갑옷색 문서 = 엔진');
  assert.equal(P.buildPrompt(input(one.name, { faceDesign: ST.designOf(F[one.no], 2), faceDesignOn: false, style: S.DEFAULT_STYLE })).includes('mostly '), false, '설계를 끄면 1안 색');
  /* 망가뜨린 표(사본에서만) — 도구 검사가 덧색 묻힘 셋을 건다: 나머지 색과 같은 hue · 금속 갈래 · hue 못 읽음 */
  { const pick = (pred) => cards.find(c => { const a = (F[c.no].alt || {}).palette; return a && a.accent && pred(a); });
    const r1 = pick(a => a.rest.length && P.hueOfHair(a.rest[0])), m1 = pick(a => a !== F[r1.no].alt.palette && T.metals.find(m => m.key === a.metal).hue === 'yellow'),
      u1 = pick(a => a !== F[r1.no].alt.palette && a !== F[m1.no].alt.palette && a.family !== 'brown');
    const py = require('node:child_process').spawnSync('python3', ['-c', [
      'import importlib.util,sys,json', "spec=importlib.util.spec_from_file_location('fd','tools/face-design.py');m=importlib.util.module_from_spec(spec);sys.argv=['x'];spec.loader.exec_module(m)",
      "cards,app,img=m.load_inputs();d=json.load(open(m.DATA));F=d['faces']", 'r=' + JSON.stringify(String(r1.no)) + ';y=' + JSON.stringify(String(m1.no)) + ';u=' + JSON.stringify(String(u1.no)),
      "F[r]['alt']['palette']['accent']='pale '+F[r]['alt']['palette']['rest'][0]",
      "F[y]['alt']['palette']['accent']='golden yellow'", "F[u]['alt']['palette']['accent']='sandy ochre'",
      'print(json.dumps(m.check_palette(F,cards,img,quiet=True),ensure_ascii=False))'].join('\n')], { encoding: 'utf8' });
    const pb = JSON.parse(py.stdout || '[]');
    assert(pb.some(x => x.startsWith(r1.name) && /나머지 색과 같은 hue/.test(x)), '나머지 색과 같은 hue 를 건다: ' + (py.stderr || '').slice(-300) + JSON.stringify(pb.slice(0, 5)));
    assert(pb.some(x => x.startsWith(m1.name) && /금속 \S+\(yellow\) 과 같은 갈래/.test(x)), '금속 갈래를 건다 ' + JSON.stringify(pb.filter(x => x.startsWith(m1.name))));
    assert(pb.some(x => x.startsWith(u1.name) && /hue 를 못 읽는/.test(x)), 'hue 못 읽는 덧색을 건다 ' + JSON.stringify(pb.filter(x => x.startsWith(u1.name)))); }
  console.log(`PASS 2안 갑옷색: ${np}종(그린 종 · 고른 안 2 는 그대로 · 덧색 없음 ${noAcc}) · 계열 안 shade · 금속 · 덧색이 계열 · 머리 · 나머지 색 · 금속 갈래에 안 묻힘 · 1안 Colours 그대로 · 문서=엔진 · 망가뜨린 표를 건다`);
}
const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, k]) => s + ' ' + k).join(', ');
console.log(`PASS 얼굴 설계: 1025종 서로 다름 · 계열 ${Object.values(lines).filter(x => x.length > 1).length}개 ${pairs}쌍 셋 이상 다름 · 전체 둘 이상 다름 · 새 인물에만 FACE · 직접 고른 항목 우선 · 문서=엔진 · 칸 꼴 2칸에 같은 줄 ${secN}종 · 최대 ${most[0]}낱말(${most[1]})`);
console.log(`PASS 머리 설계: 헤어스타일 ${Object.keys(count).length}가지(많은 순 ${top}) · 4%·보브 3% 상한 · 계열 잇기 · 옆 번호 다름 · 잠금 ${locked}(기록값 ${lockedWith}, 기록 대조 ${checkedRecords}) · 새 인물에만 HAIR · 직접 고른 머리 우선`);
