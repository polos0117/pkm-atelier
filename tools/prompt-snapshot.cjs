#!/usr/bin/env node
/* 1안 대조 도구(2026-11-30 — 사용자 「추천대로 1, 2랑 GPT 막기 먼저 만들어줘」). 설계 값을 넓힐 때마다 세션이 저마다 짜던 「전 · 후 지시문 견주기」를 한 도구로.
   생성기와 같은 길(tools/prompt-pack.cjs 가 부르는 lib/prompt-state.js · prompt-anthro.js · prompt-lifestyle.js · casual-plan.js · concept-mecha.js)로
   이 공방이 낼 수 있는 지시문을 전부 뽑아 {열쇠: sha256} 로 적고, 두 장을 견준다.

   node tools/prompt-snapshot.cjs save <out.json> [--styles all|default|<키,키>] [--kinds world,form,gpt,casual] [--texts <카드,카드>] [--casual-every 50]
   node tools/prompt-snapshot.cjs diff <a.json> <b.json> [--drawn | --undrawn | --drawn-new | --not-drawn-new] [--variant 1|2|g] [--kind world,gpt]
                                       [--style <키>] [--card <카드>] [--list 20] [--expect-none]

   열쇠 = 카드|자리|화풍|안|종류|노출(일상은 컷 번호)
     world  — ① 경장 새 인물(light) × 화풍 × 1안 · 2안(설계표 alt 가 있는 종) × 노출(full · moderate · low — 막혀서 낮춘 단계, 메카 폼 노출)
              메카 실루엣은 init 과 같은 자동 값(최근 ① 없이 — 그림 저장소 기록에 안 묶이게), 체형은 init 의 body type 글
     form   — 이어가기 폼(② heavy · ③ mobility 는 노출 셋, 폭주 셋은 full) × 화풍 — 안은 1(인물 기준 그림을 따라 설계 글이 안 실린다)
     gpt    — ① GPT 설계 주문(light-free.txt) × 화풍 — 안 g. 비슷한 등록작 줄(design-near)은 빈 목록(그림 저장소에 안 묶이게)
     casual — 일상컷 견본: 카드 번호 % 50 == 1 인 21종(--casual-every N 으로 바꾼다) × 고정 씨앗(snapshot|<카드>) 버전2 계획 열한 장(2026-11-30 — 그 전 열 장) + 캐릭터만의 컷(90) × 기본 화풍 — 안은 그 종의 고른 안(pick)
   카드마다 drawn(어느 판 · 화풍이든 그림이 있다 — data/img.json) · drawnNew(새 판 기본 화풍 S.DEFAULT_STYLE 에 그림이 있다)를 같이 적는다.
   글은 견본만(번호 % 100 == 1 인 카드의 기본 화풍 전부 + --texts 카드) — diff 가 바뀐 열쇠의 줄 차이를 찍는다.

   설계표를 다른 파일에서: PKM_FACE_DESIGN=<face-design.json> (tools/prompt-pack.cjs 와 같은 열쇠 — 검사가 쓴다).
   걸리는 때(2026-11-30, 이 컨테이너): save 전부(화풍 여덟 · 네 종류 · 열쇠 131,431 · 16.6 MB) 약 40초 — 그 가운데 일상 견본(계획기가 한 종에 1초 남짓)이 20초, diff 는 몇 초.

   설계를 넓힐 때(.claude/skills/design-expand/SKILL.md):
     node tools/prompt-snapshot.cjs save /tmp/before.json      # 자료를 고치기 전
     … 고친다 …
     node tools/prompt-snapshot.cjs save /tmp/after.json
     node tools/prompt-snapshot.cjs diff /tmp/before.json /tmp/after.json --drawn --variant 1 --expect-none      # 그림 있는 종의 1안은 글자 그대로
     node tools/prompt-snapshot.cjs diff /tmp/before.json /tmp/after.json --drawn-new --variant 2 --expect-none  # 새 판에 그린 종의 2안도 그대로 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const PP = require('./prompt-pack.cjs');   /* lib 를 생성기와 같이 불러 둔다(window.Atelier*) */
const CPT = require('./casual-plan.cjs');  /* subjectOf — 계획기 명령줄과 같은 주제 값 */
const S = window.AtelierSpec, ST = window.AtelierPromptState, P = window.AtelierPrompt, L = window.AtelierLifestyle, CP = window.AtelierCasualPlan;

const KINDS = ['world', 'form', 'gpt', 'casual'];
const EXPOSURES = ['', 'moderate', 'low'];
const FORMS = [['heavy', true], ['mobility', true], ['light_overdrive', false], ['heavy_overdrive', false], ['mobility_overdrive', false]];
const CASUAL_EVERY = 50, TEXT_EVERY = 100;   /* 일상 계획기는 한 종에 1초 남짓 — 견본은 21종 */
const sha = t => crypto.createHash('sha256').update(String(t)).digest('hex');

function args(argv) {
  const o = { cmd: argv[0], files: [], styles: 'all', kinds: KINDS.slice(), texts: [], casualEvery: CASUAL_EVERY, list: 20, expectNone: false, drawn: '', variant: '', kind: [], style: '', card: '' };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i], next = () => { if (i + 1 >= argv.length) throw new Error(a + ' 뒤에 값이 없다'); return argv[++i]; };
    if (a === '--styles') o.styles = next();
    else if (a === '--kinds') o.kinds = next().split(',').filter(Boolean);
    else if (a === '--texts') o.texts = next().split(',').filter(Boolean);
    else if (a === '--list') o.list = Number(next());
    else if (a === '--casual-every') o.casualEvery = Number(next());
    else if (a === '--expect-none') o.expectNone = true;
    else if (a === '--drawn' || a === '--undrawn' || a === '--drawn-new' || a === '--not-drawn-new') o.drawn = a.slice(2);
    else if (a === '--variant') o.variant = next();
    else if (a === '--kind') o.kind = next().split(',').filter(Boolean);
    else if (a === '--style') o.style = next();
    else if (a === '--card') o.card = next();
    else if (a.startsWith('--')) throw new Error('모르는 인자: ' + a);
    else o.files.push(a);
  }
  for (const k of o.kinds.concat(o.kind)) if (!KINDS.includes(k)) throw new Error('종류는 ' + KINDS.join(' · ') + ' — ' + k);
  if (o.variant && !['1', '2', 'g'].includes(o.variant)) throw new Error('--variant 는 1 · 2 · g');
  return o;
}

function stylesOf(spec) {
  const live = S.LIVE_STYLES.map(r => r[0]);
  if (spec === 'all') return live;
  if (spec === 'default') return [S.DEFAULT_STYLE];
  const want = spec.split(',').filter(Boolean), bad = want.filter(k => !live.includes(k));
  if (bad.length) throw new Error('지금 쓰는 화풍이 아니다: ' + bad.join(', ') + ' (' + live.join(' · ') + ')');
  return want;
}

/* 한 카드의 지시문 전부 — emit(열쇠, 글) */
function cardPrompts(d, c, styles, kinds, emit, casualEvery) {
  const x = PP.extras(d, c), say = st => ST.prompt(P, L, st, c, x.appearance, x.face, d.tree, d.tree2, d.concept, d.cosplay);
  const fail = (key, bad) => emit(key, 'BAD: ' + bad.join(' | '));
  const want = k => kinds.includes(k);
  if (want('world') || want('gpt')) {
    const mecha = PP.autoMecha(d, c, []), fig = PP.figureOf(d, c);
    for (const style of styles) for (const ex of EXPOSURES) {
      if (ex && !want('world')) break;
      const light = { motifs: '', formOverride: '', headFeature: '', faceDesignOn: true, params: fig ? { 'body type': fig } : {}, scene: {}, exposure: ex, exposure_why: ex ? 'snapshot' : '' };
      if (mecha) Object.assign(light, { mecha, mecha_auto: mecha, mecha_recent: [] });
      const set = { version: 4, card: c.name, no: c.no, style, slots: { light } }, bad = [];
      const r = PP.stateOf(set, 'light', d, c, null, bad), base = [c.name, 'light', style];
      const exk = ex || 'full';
      if (bad.length || !r) { fail(base.concat(['1', 'world', exk]).join('|'), bad); continue; }
      const t1 = say(r.st), t2 = r.alt ? say(r.alt) : null;
      if (want('world')) { emit(base.concat(['1', 'world', exk]).join('|'), t1); if (t2 != null) emit(base.concat(['2', 'world', exk]).join('|'), t2); }
      if (!ex && want('gpt')) emit(base.concat(['g', 'gpt', 'full']).join('|'), P.buildFree(t1, r.st, d.concept, [], PP.freeExtra(d, c, t2 != null ? { text: t2, st: r.alt } : null)));
    }
  }
  if (want('form')) for (const style of styles) for (const [slot, withExposure] of FORMS) for (const ex of withExposure ? EXPOSURES : ['']) {
    const s = ex ? { exposure: ex, exposure_why: 'snapshot' } : {};
    const set = { version: 1, card: c.name, no: c.no, style, slots: { [slot]: s } }, bad = [];
    const r = PP.stateOf(set, slot, d, c, null, bad), key = [c.name, slot, style, '1', 'form', ex || 'full'].join('|');
    if (bad.length || !r) fail(key, bad); else emit(key, say(r.st));
  }
  if (want('casual') && c.no % (casualEvery || CASUAL_EVERY) === 1) {
    const subject = CPT.subjectOf(c, d.faces || {}), pick = String(ST.pickOf((d.faces || {})[String(c.no)], 'light'));
    const style = S.DEFAULT_STYLE, cosplay = d.cosplay ? { list: d.cosplay, used: [], full: [], drawn: {}, pending: [] } : null;
    let cuts = null, why = '';
    for (let i = 0; i < 20 && !cuts; i++) {
      try { cuts = CP.planV2({ S, tree: d.tree, tree2: d.tree2, subject, entries: [], card: c.name, batch: [], cosplay, shade: { used: {} }, seed: 'snapshot|' + c.name + (i ? '|' + i : '') }).cuts; }
      catch (e) { if (!/^casual-plan/.test(e.message)) throw e; why = e.message; }
    }
    const key = n => [c.name, 'casual', style, pick, 'casual', 'cut' + n].join('|');
    if (!cuts) { emit(key('all'), 'BAD: ' + why); return; }
    try { const own = CP.ownCutV2({ tree: d.tree, tree2: d.tree2, subject, own: d.v2.own, card: c.name, level: 'bold', seed: 'snapshot|' + c.name }); if (own) cuts = cuts.concat([own]); }
    catch (e) { if (!/^casual-plan own/.test(e.message)) throw e; emit(key(90), 'BAD: ' + e.message); }
    const plan = { characters: [{ card: c.name, cuts }] };
    for (const cut of cuts) {
      const slot = cut.cut === 90 ? 'casual90' : 'casual' + cut.cut, set = { version: 5, card: c.name, no: c.no, style, slots: {} }, bad = [];
      const r = PP.stateOf(set, slot, d, c, plan, bad);
      if (bad.length || !r) fail(key(cut.cut), bad); else emit(key(cut.cut), say(r.st));
    }
  }
}

function save(o) {
  const out = o.files[0];
  if (!out) throw new Error('save <out.json>');
  const t0 = Date.now(), d = PP.data(), styles = stylesOf(o.styles), img = d.img || {};
  const drawnNew = n => !!(((img[n] || {}).byStyle || {})[S.DEFAULT_STYLE]);
  const snap = { version: 1, tool: 'tools/prompt-snapshot.cjs', made: new Date().toISOString(), rev: '', opts: { styles, kinds: o.kinds, casualEvery: o.casualEvery }, default_style: S.DEFAULT_STYLE,
    design_file: process.env.PKM_FACE_DESIGN || 'data/face-design.json', cards: {}, keys: {}, texts: {}, bad: {} };
  try { snap.rev = require('node:child_process').execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* git 없음 */ }
  const textCards = new Set(o.texts);
  for (const c of d.cards) {
    snap.cards[c.name] = { no: c.no, drawn: !!img[c.name], drawnNew: drawnNew(c.name) };
    const keepText = textCards.has(c.name) || c.no % TEXT_EVERY === 1;
    cardPrompts(d, c, styles, o.kinds, (k, t) => {
      if (k in snap.keys) throw new Error('열쇠가 두 번: ' + k);
      snap.keys[k] = sha(t);
      if (String(t).startsWith('BAD: ')) snap.bad[k] = t;   /* 생성기 · 묶음이 막는 칸(표가 트리에 안 맞는 일상 컷 등) — 글째 남긴다 */
      if (keepText && (textCards.has(c.name) || k.split('|')[2] === S.DEFAULT_STYLE)) snap.texts[k] = t;
    }, o.casualEvery);
  }
  snap.ms = Date.now() - t0;
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(snap) + '\n');
  const n = Object.keys(snap.keys).length, bad = Object.keys(snap.bad);
  console.log('적었다 ' + out + ' — 열쇠 ' + n + ' · 글 견본 ' + Object.keys(snap.texts).length + ' · 화풍 ' + styles.length + ' · 종류 ' + o.kinds.join(',') + ' · ' + (snap.ms / 1000).toFixed(1) + '초 · ' + (fs.statSync(out).size / 1048576).toFixed(1) + ' MB' + (bad.length ? ' · 막힌 열쇠 ' + bad.length + '(' + bad.slice(0, 3).join(', ') + ')' : ''));
  return snap;
}

const partsOf = k => { const p = k.split('|'); return { card: p[0], slot: p[1], style: p[2], variant: p[3], kind: p[4], tail: p[5] }; };
function lineDiff(a, b, max) {
  const A = String(a).split('\n'), B = String(b).split('\n'), SA = new Set(A), SB = new Set(B), out = [];
  for (const l of A) if (!SB.has(l)) out.push('  - ' + l);
  for (const l of B) if (!SA.has(l)) out.push('  + ' + l);
  return out.length > max ? out.slice(0, max).concat(['  … ' + (out.length - max) + '줄 더']) : out;
}

function diff(o) {
  const [fa, fb] = o.files;
  if (!fa || !fb) throw new Error('diff <a.json> <b.json>');
  const A = JSON.parse(fs.readFileSync(fa, 'utf8')), B = JSON.parse(fs.readFileSync(fb, 'utf8'));
  if (JSON.stringify(A.opts) !== JSON.stringify(B.opts)) console.warn('알림 — 두 장의 save 옵션이 다르다(' + JSON.stringify(A.opts) + ' ↔ ' + JSON.stringify(B.opts) + ') — 생기고 없어진 열쇠가 그 몫일 수 있다');
  const meta = n => B.cards[n] || A.cards[n] || {};
  const keep = k => {
    const p = partsOf(k), m = meta(p.card);
    if (o.drawn === 'drawn' && !m.drawn) return false;
    if (o.drawn === 'undrawn' && m.drawn) return false;
    if (o.drawn === 'drawn-new' && !m.drawnNew) return false;
    if (o.drawn === 'not-drawn-new' && m.drawnNew) return false;
    if (o.variant && p.variant !== o.variant) return false;
    if (o.kind.length && !o.kind.includes(p.kind)) return false;
    if (o.style && p.style !== o.style) return false;
    if (o.card && p.card !== o.card) return false;
    return true;
  };
  const all = new Set(Object.keys(A.keys).concat(Object.keys(B.keys))), groups = {}, changed = [];
  let total = 0, n = { changed: 0, added: 0, removed: 0 };
  for (const k of all) {
    if (!keep(k)) continue;
    total++;
    const a = A.keys[k], b = B.keys[k], what = a == null ? 'added' : b == null ? 'removed' : a !== b ? 'changed' : '';
    if (!what) continue;
    const p = partsOf(k), m = meta(p.card), g = (m.drawn ? (m.drawnNew ? '그린(새 판)' : '그린(옛 판)') : '안 그린') + ' × ' + p.variant + ' × ' + p.kind;
    (groups[g] = groups[g] || { changed: 0, added: 0, removed: 0, cards: new Set() })[what]++;
    groups[g].cards.add(p.card);
    n[what]++;
    changed.push([k, what]);
  }
  const filt = [o.drawn && '--' + o.drawn, o.variant && '--variant ' + o.variant, o.kind.length && '--kind ' + o.kind.join(','), o.style && '--style ' + o.style, o.card && '--card ' + o.card].filter(Boolean).join(' ') || '(거르기 없음)';
  console.log(path.basename(fa) + ' → ' + path.basename(fb) + ' · ' + filt + ' · 견준 열쇠 ' + total + ' — 바뀜 ' + n.changed + ' · 생김 ' + n.added + ' · 없어짐 ' + n.removed);
  for (const g of Object.keys(groups).sort()) { const x = groups[g]; console.log('  ' + g + ' — 바뀜 ' + x.changed + ' · 생김 ' + x.added + ' · 없어짐 ' + x.removed + ' · 종 ' + x.cards.size); }
  changed.sort((x, y) => x[0] < y[0] ? -1 : 1);
  if (changed.length) console.log('처음 ' + Math.min(o.list, changed.length) + '개:');
  for (const [k, what] of changed.slice(0, o.list)) console.log('  ' + ({ changed: '바뀜', added: '생김', removed: '없어짐' })[what] + ' ' + k);
  const shown = changed.find(([k, w]) => w === 'changed' && A.texts && B.texts && A.texts[k] != null && B.texts[k] != null);
  if (shown) { console.log('줄 차이(견본 글이 있는 첫 열쇠 ' + shown[0] + '):'); lineDiff(A.texts[shown[0]], B.texts[shown[0]], 16).forEach(l => console.log(l)); }
  const cards = [...new Set(changed.map(([k]) => partsOf(k).card))];
  if (o.expectNone && changed.length) { console.error('✗ --expect-none — 거른 몫에서 ' + changed.length + '개가 달라졌다(종 ' + cards.length + ': ' + cards.slice(0, 12).join(', ') + (cards.length > 12 ? ' …' : '') + ')'); process.exitCode = 1; }
  return { total, n, groups, changed, cards };
}

if (require.main === module) {
  try {
    const o = args(process.argv.slice(2));
    if (o.cmd === 'save') save(o);
    else if (o.cmd === 'diff') diff(o);
    else { console.error('node tools/prompt-snapshot.cjs save <out.json> [--styles all|default] [--kinds world,form,gpt,casual] | diff <a.json> <b.json> [--drawn] [--variant 1|2|g] [--kind world] [--expect-none]'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(2); }
}
module.exports = { args, save, diff, cardPrompts, KINDS };
