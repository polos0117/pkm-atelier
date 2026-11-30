#!/usr/bin/env node
/* GPT 막기(tools/guard-check.cjs · .github/workflows/guard.yml, 2026-11-30) — 임시 git 저장소에서 가드를 돌린다.
   polos0117 이 지킨 파일을 바꾸면 되돌린다 · Claude 는 그대로 · polos0117 의 일상컷 자료(직업컷 자세) · 그림 등록은 그대로 · [allow-text] 는 그대로 ·
   lib/prompt-spec.js 는 칸으로(일상 표 SITUATIONS · 일상 줄 PROMPT_LINES.casualEventGaze · 그 위 주석은 그대로, 같은 커밋의 VOCAB_EN · PROMPT_LINES.face · core 블록만 되돌린다) ·
   github-actions[bot] 은 그대로 · 두 번 돌려도 한 번만. 그리고 진짜 lib/prompt-spec.js 의 칸 나누기가 글을 그대로 잇고, 칸이 다 protect · open 으로 나뉘었는지, 이력의 일상 · 세계 커밋.
   node tests/guard.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process'), assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const G = require(path.join(ROOT, 'tools', 'guard-check.cjs'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pkm-guard-'));
const git = (args, opts) => cp.execFileSync('git', args, Object.assign({ cwd: tmp, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }, opts || {}));
const W = (p, t) => { fs.mkdirSync(path.dirname(path.join(tmp, p)), { recursive: true }); fs.writeFileSync(path.join(tmp, p), t); };
const R = p => fs.readFileSync(path.join(tmp, p), 'utf8');
const WHO = { claude: ['Claude', 'noreply@anthropic.com'], gpt: ['polos0117', '87516005+polos0117@users.noreply.github.com'], gpt2: ['polos0117', 'jjshsin@gmail.com'], bot: ['github-actions[bot]', '41898282+github-actions[bot]@users.noreply.github.com'] };
const commit = (who, msg, files) => {
  for (const [p, t] of Object.entries(files)) W(p, t);
  git(['add', '-A']);
  git(['-c', 'user.name=' + WHO[who][0], '-c', 'user.email=' + WHO[who][1], 'commit', '-q', '-m', msg]);
  return git(['rev-parse', 'HEAD']).trim();
};
const quiet = f => { const log = console.log; console.log = () => {}; try { return f(); } finally { console.log = log; } };
const spec = (vocab, situ, core, o) => { o = o || {}; return ['/* 표 */', '(function (root) {', "  'use strict';", '  const VOCAB_EN = { body: { slim: ' + JSON.stringify(vocab) + ' } };',
  '  /* 일상컷 상황 — ' + (o.note || '처음') + ' */', '  const SITUATIONS = [' + JSON.stringify(situ) + '];', '  const PARAM_GUIDES = { hairstyle: {} };',
  '  const PROMPT_LINES = {', '    /* 얼굴 줄 */', '    face: ' + JSON.stringify(o.face || 'FACE: {items}.') + ',', '    casualEventGaze: ' + JSON.stringify(o.gaze || 'GAZE: on the event.') + ',', '  };',
  '  root.AtelierSpec = { VOCAB_EN, SITUATIONS, PARAM_GUIDES, PROMPT_LINES };', '})(window);',
  '/* ── core:v11 begin abc — 손으로 고치지 않는다 ── */', '(function (S) {', '  var C = ' + JSON.stringify(core) + ';', '})(window.AtelierSpec);', '/* ── core:v11 end ── */', ''].join('\n'); };
const face = (a, b) => JSON.stringify({ faces: { 1: { name: '이상해씨', face: { 'face shape': a } }, 2: { name: '이상해풀', face: { 'face shape': b } } } }, null, 1) + '\n';
let n = 0;
try {
  git(['init', '-q', '-b', 'main']);
  const anchor = commit('claude', '처음', {
    'data/face-design.json': face('softly rounded', 'oval'), 'data/style.json': '{"default":"r2"}\n', 'data/concept-mecha.json': '{"silhouettes":[]}\n',
    'data/casual-own.json': '{"cards":{"이상해씨":{"preset":"stand"}}}\n', 'data/img.json': '{"img":{}}\n', 'lib/prompt-spec.js': spec('slim body', 'rain', 'old core')
  });
  /* 1) GPT — 그림 등록과 같이 설계표를 건드림(낡은 사본에서 덮은 꼴) → 설계표만 되돌리고 등록은 그대로 */
  const c1 = commit('gpt', 'Register Bulbasaur images', { 'data/face-design.json': face('heart-shaped', 'oval'), 'data/img.json': '{"img":{"이상해씨":{}}}\n' });
  /* 2) Claude — 같은 파일 다른 종 → 그대로(1 을 되돌릴 때 거꾸로 패치로 남는다) */
  commit('claude', '설계 — 이상해풀', { 'data/face-design.json': face('heart-shaped', 'long oval') });
  /* 3) GPT(개인 메일) — 직업컷 자세 → 그대로 */
  commit('gpt2', 'Fix Bulbasaur own-cut pose', { 'data/casual-own.json': '{"cards":{"이상해씨":{"preset":"kneel"}}}\n' });
  /* 4) 사용자가 손으로 [allow-text] → 그대로 */
  commit('gpt', '화풍 글 손질 [allow-text]', { 'data/style.json': '{"default":"r3"}\n' });
  /* 5) GPT — prompt-spec 의 일상 표와 공통 낱말을 같이 → 일상 표는 그대로, VOCAB_EN 은 되돌린다 */
  const c5 = commit('gpt', 'Tweak casual situations and body text', { 'lib/prompt-spec.js': spec('very slim body', 'snow', 'old core') });
  /* 5b) GPT — 일상 줄(PROMPT_LINES.casualEventGaze)과 얼굴 줄(PROMPT_LINES.face)을 같은 커밋에서, 일상 표 위 주석도 → 얼굴 줄만 되돌린다 */
  const c5b = commit('gpt', 'Sharpen event gaze line', { 'lib/prompt-spec.js': spec('very slim body', 'snow', 'old core', { gaze: 'GAZE: eyes on the event, never the camera.', face: 'FACE (bold): {items}.', note: '눈 오는 날' }) });
  /* 5c) GPT — 일상 줄만 → 걸리지 않는다 */
  commit('gpt2', 'Casual gaze wording', { 'lib/prompt-spec.js': spec('very slim body', 'snow', 'old core', { gaze: 'GAZE: eyes on the event.', face: 'FACE (bold): {items}.', note: '눈 오는 날' }) });
  /* 6) GPT — core 블록 → 되돌린다 */
  const c6 = commit('gpt2', 'Fix core wording', { 'lib/prompt-spec.js': spec('very slim body', 'snow', 'new core', { gaze: 'GAZE: eyes on the event.', face: 'FACE (bold): {items}.', note: '눈 오는 날' }) });
  /* 7) 워크플로 — 고른 안 → 그대로 */
  commit('bot', '자동 등록 · 고른 안 [skip actions]', { 'data/concept-mecha.json': '{"silhouettes":["bot"]}\n' });
  /* 8) GPT — 메카 표를 지움 → 다시 생긴다 */
  fs.unlinkSync(path.join(tmp, 'data/concept-mecha.json'));
  const c8 = commit('gpt', 'Remove unused mecha table', {});

  const r = quiet(() => G.guard(tmp, { anchor }));
  assert.deepEqual(r.bad.map(b => b.c.sha), [c1, c5, c5b, c6, c8], '걸린 커밋은 1 · 5 · 5b · 6 · 8 (일상 줄만 고친 5c 는 아니다)');
  assert.deepEqual(r.bad.find(b => b.c.sha === c5b).ch, [{ path: 'lib/prompt-spec.js', segs: ['PROMPT_LINES.face'] }], '5b 는 얼굴 줄만(일상 줄 · 주석은 안 걸린다)');
  assert.deepEqual(r.bad.find(b => b.c.sha === c5).ch, [{ path: 'lib/prompt-spec.js', segs: ['VOCAB_EN'] }], '5 는 VOCAB_EN 마디만');
  assert.deepEqual(r.bad.find(b => b.c.sha === c6).ch, [{ path: 'lib/prompt-spec.js', segs: ['<core>'] }], '6 은 core 블록만');
  n++;
  assert.equal(R('data/face-design.json'), face('softly rounded', 'long oval'), 'GPT 몫(이상해씨)만 되돌리고 Claude 몫(이상해풀)은 그대로');
  assert.equal(R('data/img.json'), '{"img":{"이상해씨":{}}}\n', '그림 등록은 그대로');
  assert.equal(R('data/casual-own.json'), '{"cards":{"이상해씨":{"preset":"kneel"}}}\n', '직업컷 자세는 그대로');
  assert.equal(R('data/style.json'), '{"default":"r3"}\n', '[allow-text] 는 그대로');
  assert.equal(R('lib/prompt-spec.js'), spec('slim body', 'snow', 'old core', { gaze: 'GAZE: eyes on the event.', note: '눈 오는 날' }), 'prompt-spec — 일상 표 · 일상 줄 · 주석 그대로, VOCAB_EN · 얼굴 줄 · core 되돌림');
  assert.equal(R('data/concept-mecha.json'), '{"silhouettes":["bot"]}\n', '지운 메카 표가 워크플로 글로 다시');
  n++;
  const head = git(['log', '-1', '--format=%an%x00%ae%x00%B']).split('\x00');
  assert.equal(head[0], 'github-actions[bot]', '가드 커밋은 github-actions[bot]');
  assert.ok(head[2].startsWith('가드: GPT 세션이 바꾼 글 원본을 되돌림 — '), '메시지 머리 ' + head[2].split('\n')[0]);
  assert.match(head[2].split('\n')[0], /\[skip actions\]$/, '[skip actions] 로 끝난다');
  for (const c of [c1, c5, c5b, c6, c8]) { assert.ok(head[2].split('\n')[0].includes(c.slice(0, 12)), '머리에 ' + c.slice(0, 12)); assert.ok(head[2].includes('Guard-Reverted: ' + c), '본문에 ' + c); }
  assert.equal(git(['status', '--porcelain']), '', '작업 폴더 깨끗');
  n++;
  /* 두 번 돌려도 한 번만 · 그 뒤 새 GPT 커밋만 */
  const again = quiet(() => G.guard(tmp, { anchor }));
  assert.equal(again.bad.length, 0, '이미 되돌린 커밋은 다시 안 본다');
  assert.equal(again.commit, null, '새 커밋 없음');
  const c9 = commit('gpt', 'Polish face table', { 'data/face-design.json': face('square', 'long oval') });
  const third = quiet(() => G.guard(tmp, { anchor }));
  assert.deepEqual(third.bad.map(b => b.c.sha), [c9], '새 GPT 커밋 하나만');
  assert.equal(R('data/face-design.json'), face('softly rounded', 'long oval'));
  n++;
  /* 기준점 앞 커밋은 안 본다 */
  const late = quiet(() => G.guard(tmp, { anchor: git(['rev-parse', 'HEAD']).trim() }));
  assert.equal(late.bad.length, 0, '기준점 앞은 안 본다');
  n++;
  /* GPT 의 push 전 검사 — 작업 폴더에서 지킨 파일 · 일상 표 */
  W('data/casual-own.json', '{"cards":{}}\n');
  W('lib/prompt-spec.js', spec('slim body', 'fog', 'old core', { gaze: 'GAZE: fog.', note: '안개' }));
  assert.deepEqual(quiet(() => G.check(tmp, 'HEAD')), [], '일상 자료 · 일상 표만 바꾸면 통과');
  W('data/face-design.json', face('x', 'y'));
  W('lib/prompt-spec.js', spec('slim!', 'fog', 'old core', { gaze: 'GAZE: fog.', note: '안개' }));
  assert.deepEqual(quiet(() => G.check(tmp, 'HEAD')).map(c => c.path), ['data/face-design.json', 'lib/prompt-spec.js'], '설계표 · VOCAB_EN 을 찍는다');
  assert.equal(process.exitCode, 1, '걸리면 1');
  process.exitCode = 0;
  n++;
  /* 진짜 파일 — 마디 나누기가 글을 그대로 잇고, 열어 둔 마디 · 지킨 파일이 다 있다 */
  const real = fs.readFileSync(path.join(ROOT, 'lib', 'prompt-spec.js'), 'utf8'), segs = G.segments(real), names = segs.map(s => s[0]);
  assert.equal(segs.map(s => s[1]).join('\n'), real, '마디를 이으면 원래 글');
  for (const k of ['VOCAB_EN', 'PARAM_DEFS', 'PARAM_GUIDES', 'SECTIONS', 'FREE_DESIGN', 'HAIR_BOLD_ROWS', '<export>', '<core>']) assert.ok(names.includes(k), '지킨 마디 ' + k);
  const cfg = G.SEGMENTED['lib/prompt-spec.js'];
  for (const k of cfg.protect.concat(cfg.open)) assert.ok(names.includes(k), '적어 둔 칸 ' + k + ' 가 lib/prompt-spec.js 에 없다 — 이름이 바뀌었으면 tools/guard-check.cjs 도');
  assert.deepEqual(names.filter(k => !cfg.protect.includes(k) && !cfg.open.includes(k) && !cfg.keys[k]), [], '새 칸은 tools/guard-check.cjs SEGMENTED 의 protect(세계컷 글) · open(일상 · 장면 · 화면)에 적는다');
  for (const [top, kc] of Object.entries(cfg.keys)) {
    const body = segs.find(s => s[0] === top)[1], K = G.split(body, 1), ks = K.map(s => s[0]);
    assert.equal(K.map(s => s[1]).join('\n'), body, top + ' 열쇠 칸을 이으면 원래 글');
    assert.deepEqual(ks.filter(k => !kc.protect.includes(k) && !kc.open.includes(k)), [], top + ' 의 새 열쇠는 protect · open 에 적는다');
    for (const k of kc.protect.concat(kc.open)) assert.ok(ks.includes(k), top + '.' + k + ' 가 없다');
  }
  assert.equal(segs.find(s => s[0] === '<core>')[1].split('\n').filter(l => /core:v\d+ (begin|end)/.test(l)).length, 2, 'core 블록은 begin ~ end 한 칸');
  /* 이 저장소 이력 — 일상컷 확장(c58b3fb)은 지킨 칸 0, 세계컷 확장(9aa7e02)은 VOCAB_EN · core 를 건다 */
  const at = r => git(['show', r + ':lib/prompt-spec.js'], { cwd: ROOT, maxBuffer: 1 << 28 });
  try {
    assert.deepEqual(G.unitsChanged('lib/prompt-spec.js', at('c58b3fb^'), at('c58b3fb')), [], '일상컷 확장 커밋은 지킨 칸을 안 건드린다');
    const w = G.unitsChanged('lib/prompt-spec.js', at('9aa7e02^'), at('9aa7e02'));
    assert.ok(w.includes('VOCAB_EN') && w.includes('<core>'), '세계컷 확장 커밋은 VOCAB_EN · core — ' + w.join(','));
  } catch (e) { if (!/unknown revision|invalid object|bad revision/.test(String(e.stderr || e.message))) throw e; console.log('알림 — 이력 커밋이 없다(얕은 받기) — 이력 대조 건너뜀'); }
  for (const p of G.PROTECTED) assert.ok(fs.existsSync(path.join(ROOT, p)), '지킨 파일 ' + p + ' 가 없다');
  assert.ok(git(['cat-file', '-t', G.ANCHOR], { cwd: ROOT }).trim() === 'commit', '기준점이 이 저장소에 있다');
  const wf = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'guard.yml'), 'utf8');
  assert.match(wf, /node tools\/guard-check\.cjs guard/, '워크플로가 가드를 부른다');
  assert.match(wf, /fetch-depth: 0/, '워크플로가 이력을 다 받는다');
  n++;
  console.log('guard ok — ' + n + '묶음');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
