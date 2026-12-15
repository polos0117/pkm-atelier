#!/usr/bin/env node
/* GPT 막기(2026-11-30 — 사용자 「gpt는 저번에 텍스트 잘못고쳐서 사고친 이력이 있거든」 → 「추천대로 1, 2랑 GPT 막기 먼저 만들어줘」).
   지시문의 세계컷 「글 원본」 · 설계 자료(PROTECTED 파일 · lib/prompt-spec.js 의 지킨 칸 — SEGMENTED)는 Claude 세션(작성자 Claude)과 워크플로(github-actions[bot])만 고친다.
   다른 작성자(GPT 세션 · 사용자 이름 polos0117)의 커밋이 이것을 바꾸면 워크플로 .github/workflows/guard.yml 이 그 커밋 앞 상태로 되돌린다.
   일상컷 코드 · 자료(data/casual-own.json 직업컷 자세 · casual-tree*.json · lib/casual-*.js …) · lib/prompt-spec.js 의 일상컷 칸 · 그림 등록(data/img.json · casual-index.json)은
   지키지 않는다 — GPT 가 고친다. 한 커밋이 일상 칸과 지킨 칸을 같이 고쳤으면 지킨 칸만 되돌린다.

   node tools/guard-check.cjs [<base>]      GPT 가 push 전에 — base(기본 origin/main) ↔ 작업 폴더(커밋 안 한 것 포함)에서 지킨 파일이 바뀌었나. 바뀌었으면 1
   node tools/guard-check.cjs guard [--dry-run] [--anchor <sha>]
                                            워크플로가 — 기준점(ANCHOR) 뒤 커밋 가운데 아직 안 되돌린 것을 찾아 되돌리고 github-actions[bot] 으로 커밋한다(push 는 워크플로)
   손으로 글을 고친 사용자 커밋은 메시지에 [allow-text] 를 넣으면 지나간다. 작성자 이름이 판정한다(PATCH 칸의 · claude · 가 아니라).
   되돌린 커밋은 가드 커밋 본문의 「Guard-Reverted: <sha>」 줄로 센다 — 다시 돌아도 두 번 되돌리지 않는다.
   [skip actions] 가 붙은 push 는 워크플로가 안 깨어나므로 시간표(매시)로도 돈다 — 그래서 push 의 before..after 가 아니라 기준점 뒤를 다 본다. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');

/* 통째로 지키는 파일 */
const PROTECTED = [
  'data/face-design.json',                 /* 종별 얼굴 · 머리 · 체형 · 2안 · 의상 디테일 설계표(tools/face-design.py 가 쓴다) */
  'docs/CHARACTER_FACE_DESIGNS.md',        /* 설계표 문서 — 엔진 렌더(face-design.py render) */
  'data/concept-mecha.json',               /* 메카 실루엣 · 부위 부품 · 타입 추천 · 타입 효과 */
  'data/style.json',                       /* 화풍 글 · 기본 화풍 · 판 */
  'data/source-appearance.json',           /* 1025종 원작 외형 글(지시문 SOURCE 줄) */
  'data/source-appearance-corrections.json',
  '.github/workflows/guard.yml', 'tools/guard-check.cjs'   /* 가드 자신 */
];
/* 칸으로 지키는 파일(사용자 2026-11-30 「응 일상컷 문구는 고칠 수 있게 풀어줘」) — 파일 통째가 아니라 세계컷(① 경장) 글 칸만 지킨다.
   칸 = 두 칸 들여쓴 `const 이름 =` 하나(바로 위 주석은 그 칸에 붙는다) · core:vN 블록 <core>. keys 에 적은 칸(PROMPT_LINES — 세계 · 일상 줄이 한 표에 섞였다)은
   네 칸 들여쓴 열쇠 하나하나가 칸이다(「PROMPT_LINES.face」). protect 에 적은 칸이 바뀌었을 때만 그 칸을 되돌린다 —
   open(일상컷 · 장면 · 화면 표)과 이름 없는 칸(머리말 <head> · 내보내기 <export> · 새로 생긴 칸)은 GPT 가 고쳐도 된다.
   lib/prompt-spec.js 의 칸은 모두 protect 나 open 에 있어야 한다 — 새 칸을 더하면 여기에도(tests/guard.cjs 가 본다) */
const SEGMENTED = {
  'lib/prompt-spec.js': {
    protect: [
      /* 얼굴 · 머리 · 체형 낱말과 설계 칸 */ 'PARAM_DEFS', 'PARAM_GUIDES', 'VOCAB_EN', 'CARD_FIGURE', 'CARD_BODY', 'BODY_FIG', 'HAIR_FIG', 'HAIR_BOLD_ROWS', 'BODY_V11_ROWS', 'HAIR_BOLD',
      'HAIR_LENGTH_LIMITS', 'EYE_CONTOURS', 'HEAD_FEATURE_OPTIONS', 'IDENTITY_GROUPS', 'IDENTITY_EXCLUDED', 'FACE_KEYS', 'FACE_SOFT', 'FACE_LONG_NOTE', 'SKIN_WORDS',
      'IMPRESSION_AGES', 'FACE_DESIGN', 'FACE_AGE_KO', 'IMPRESSION_VIBES', 'HAIR_KEYS', 'ONLY', 'CUTE_SET', 'CUTE_LOCK', 'YOUTHFUL_LOCK', 'ETHNIC_PART', 'COLOR_WORDS', 'COLOR_TONES',
      /* 화풍 글 · 기본 화풍 */ 'ART_STYLES', 'STYLE_RETIRED_WHY', 'RETIRED_STYLES', 'LIVE_STYLES', 'STYLE_SAMPLE', 'ACTION_STYLE_CORES', 'CASUAL_STYLE_CORES', 'DEFAULT_EDITIONS', 'DEFAULT_STYLE',
      /* 메카 폼 · 원작 줄 · 칸 꼴 · ① GPT 칸 채우기 주문 */ 'SOURCE_WORD', 'SOURCE_INPUT', 'FORM_LINES', 'MECHA_OPENINGS', 'MECHA_OPEN_N', 'MECHA_EXPOSE', 'CHEST', 'OPEN_LINES', 'TYPE_ENERGY', 'TYPE_HAIR',
      'WEAR_PARTS', 'MARKING_PARTS', 'SECTIONS', 'FREE_DESIGN', 'PALETTE_ALT', '<core>'],
    open: [
      /* 일상컷 */ 'SITUATIONS', 'SITU_NOT_FRAMES', 'OUTFIT_FREE', 'FREE_SCENE', 'FREE_AXES', 'OUTFIT_COLORS', 'HAIR_HUES', 'CARD_HUE', 'CASUAL_HAND_WORDS', 'CASUAL_ORIENT_GUIDES',
      'SCENE_AXIS_GUIDES', 'LOOK_BACK', 'CROP_EDGE', 'CLOSE_FRAMES', 'CLOSE_AXIS_GUIDES', 'ASPECT_FRAME',
      /* 장면 칸(표정 · 자세 · 방향 · 구도 · 렌즈 · 동작) */ 'EXPRESSION_DETAIL', 'EXPRESSION_OPTIONS', 'ORIENTATION_OPTIONS', 'ORIENTATION_GUIDES', 'POSE_OPTIONS', 'POSE_GUIDES', 'FRAME_OPTIONS',
      'FRAME_GUIDES', 'LENS_OPTIONS', 'LENS_GUIDES', 'ACTION_CATEGORIES', 'ACTION_POSES', 'ACTION_CONTROLS', 'ADV_AXIS', 'ADV_VAL', 'ADV_EN', 'ADVANCED_OPTIONS', 'ADVANCED_LABELS',
      /* 화면 · 옛 툴킷 이름표 */ 'CAT_SHORT', 'PARAM_SHORT', 'SUMMARY_WORDS', 'PRESETS', 'GROUP_LABELS', 'GROUP_META', 'RANDOM_MODES', 'MODE', 'COLOR_HEX', 'COLOR_KEYS', 'LOCAL_AXES', 'PAIR_ONLY',
      'PARAM_GROUP_HELP', 'PARAM_HELP', '<head>', '<export>'],
    keys: {
      PROMPT_LINES: {
        protect: ['armor', 'createInput', 'referenceInput', 'overdriveInput', 'subject', 'card', 'createOutput', 'referenceOutput', 'overdriveOutput', 'sceneRule', 'identity', 'measurement',
          'figure', 'face', 'impression', 'hair', 'hairMix', 'hairColor', 'anatomy', 'body', 'hands', 'handsDefault', 'handsArmor', 'handsWear', 'handsKeep'],
        open: ['casualCharacter', 'casualOutput', 'casualWardrobe', 'casualWardrobeClose', 'casualPose', 'casualLookBack', 'figureCasual', 'figurePokemon', 'figureCompanion', 'abs',
          'handsCasual', 'casualFrame', 'casualCrop', 'casualCropArms', 'casualEra', 'casualWorld', 'casualWorldPokemon', 'casualFantasy', 'casualScreens', 'casualOutputV2', 'casualOutputCostume',
          'casualWardrobeCostume', 'casualOutputCosplay', 'casualWardrobeCosplay', 'casualOutputCosplayAnime', 'casualWardrobeCosplayAnime', 'casualOutputCosplayModest', 'casualWardrobeCosplayModest', 'casualCosplaySignature', 'casualFrameV2', 'casualCropV2', 'casualEventV2', 'casualEventAction', 'casualEventActionClose', 'casualEventGaze', 'casualEventWide',
          'figureEvent', 'casualLookBackV2', 'bodyV2', 'handsV2', 'handBusyV2', 'propOneV2', 'propBothV2', 'casualRoleV2', 'casualCompanionV2', '<open>', '<close>']
      }
    }
  }
};
const TRUSTED = ['Claude', 'github-actions[bot]'];
const ALLOW_TAG = '[allow-text]';
const ANCHOR = 'c58b3fb5ef831723f338664b7e4df8b7e26f3c68';   /* 가드를 세운 때의 main — 이 뒤 커밋만 본다(앞의 polos0117 커밋은 그때 Claude 세션이 사용자 이름으로 한 것도 있다) */
const WINDOW = '30.days';                                    /* 기준점 뒤라도 이보다 오래된 커밋은 안 본다(시간표가 매시라 넉넉하다) */
const BOT = { name: 'github-actions[bot]', email: '41898282+github-actions[bot]@users.noreply.github.com' };

const git = (dir, args, opts) => cp.execFileSync('git', args, Object.assign({ cwd: dir, encoding: 'utf8', maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'pipe'] }, opts || {}));
const show = (dir, rev, p) => { try { return git(dir, ['show', rev + ':' + p]); } catch (e) { return null; } };
const disk = (dir, p) => { try { return fs.readFileSync(path.join(dir, p), 'utf8'); } catch (e) { return null; } };
const ALL = PROTECTED.concat(Object.keys(SEGMENTED));

/* 칸 나누기 — [[이름, 글]]. 이어 붙이면(\n) 원래 글 그대로. 칸 바로 앞의 주석 · 빈 줄은 다음 칸에 붙는다(일상 칸 위 주석을 고쳐도 앞 칸이 안 바뀐다).
   level 0 — 파일(두 칸 들여쓴 const · <core>), level 1 — keys 칸 안(네 칸 들여쓴 열쇠, 여는 줄 <open> · 닫는 `  }` 부터 끝까지 <close>) */
function split(text, level) {
  const out = [], seen = {};
  let cur = [level ? '<open>' : '<head>', []], pend = [], inC = false, closed = false, inCore = false;
  const startOf = l => {
    let m;
    if (level === 0) {
      if (inCore) { if (/^\/\* ── core:v\d+ end/.test(l)) inCore = false; return null; }   /* core 블록 안의 `  var C` 는 칸이 아니다 */
      if (/^\/\* ── core:v\d+ begin/.test(l)) { inCore = true; return '<core>'; }
      if ((m = /^  (?:const|let|var) ([A-Za-z_$][\w$]*)\b/.exec(l))) return m[1];
      if (/^  root\.AtelierSpec\s*=/.test(l)) return '<export>';
      return null;
    }
    if (closed) return null;
    if (/^  \}/.test(l)) { closed = true; return '<close>'; }
    if ((m = /^    (?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))\s*:/.exec(l))) return m[1] || m[2] || m[3];
    return null;
  };
  for (const l of String(text).split('\n')) {
    const name = inC ? null : startOf(l);
    if (name) {
      out.push([cur[0], cur[1].join('\n')]);
      seen[name] = (seen[name] || 0) + 1;
      cur = [seen[name] > 1 ? name + '#' + seen[name] : name, pend.concat([l])]; pend = [];
      continue;
    }
    const t = l.trim(), commentish = inC || t === '' || t.startsWith('/*') || t.startsWith('//');
    if (inC) { if (t.includes('*/')) inC = false; }
    else if (t.startsWith('/*') && !t.includes('*/')) inC = true;
    if (commentish && !closed && !inCore) pend.push(l);
    else { cur[1].push(...pend, l); pend = []; }
  }
  cur[1].push(...pend);
  out.push([cur[0], cur[1].join('\n')]);
  return out;
}
const segments = text => split(text, 0);
const toMap = parts => Object.fromEntries(parts);
const base = n => n.replace(/#\d+$/, '');

/* 한 파일 a → b 에서 바뀐 지킨 칸 — ['VOCAB_EN', 'PROMPT_LINES.face', …] */
function unitsChanged(p, a, b) {
  const cfg = SEGMENTED[p], A = toMap(segments(a)), B = toMap(segments(b)), out = [];
  for (const n of [...new Set(Object.keys(A).concat(Object.keys(B)))]) {
    if (A[n] === B[n]) continue;
    const kc = cfg.keys && cfg.keys[base(n)];
    if (kc) {
      const KA = A[n] == null ? {} : toMap(split(A[n], 1)), KB = B[n] == null ? {} : toMap(split(B[n], 1));
      for (const k of [...new Set(Object.keys(KA).concat(Object.keys(KB)))]) if (KA[k] !== KB[k] && kc.protect.includes(base(k))) out.push(n + '.' + k);
    } else if (cfg.protect.includes(base(n))) out.push(n);
  }
  return out;
}

/* a → b 에서 지킨 것이 바뀌었나 — [{ path, segs? }] */
function changes(getA, getB) {
  const out = [];
  for (const p of ALL) {
    const a = getA(p), b = getB(p);
    if (a === b) continue;
    if (!SEGMENTED[p] || a == null || b == null) { out.push({ path: p }); continue; }
    const segs = unitsChanged(p, a, b);
    if (segs.length) out.push({ path: p, segs });
  }
  return out;
}
const label = c => c.path + (c.segs ? '(' + c.segs.join(' · ') + ')' : '');

/* 커밋 목록 — 기준점 뒤, 합치기 커밋 빼고, 옛것부터 */
function commits(dir, anchor) {
  let range = ['HEAD'];
  try { git(dir, ['cat-file', '-e', anchor + '^{commit}']); range = [anchor + '..HEAD']; }
  catch (e) { console.error('알림 — 기준점 ' + anchor.slice(0, 12) + ' 이 없다(얕은 받기?) — ' + WINDOW + ' 안의 커밋만 본다'); }
  const raw = git(dir, ['log', '--reverse', '--no-merges', '--since=' + WINDOW, '--format=%H%x00%P%x00%an%x00%ae%x00%B%x1e'].concat(range));
  return raw.split('\x1e').map(s => s.replace(/^\n/, '')).filter(Boolean).map(s => { const [sha, parents, an, ae, body] = s.split('\x00'); return { sha, parent: parents.split(' ')[0] || '', an, ae, body: body || '' }; });
}
const trusted = c => TRUSTED.includes(c.an) || c.body.includes(ALLOW_TAG);
const reverted = list => new Set(list.filter(c => c.an === BOT.name).flatMap(c => [...c.body.matchAll(/^Guard-Reverted: ([0-9a-f]{7,40})/gm)].map(m => m[1])));

/* 칸 목록 N 에서 칸 n 을 커밋 앞 글(was)로 — 지금 글이 그 커밋 글(got)과 같을 때만(그 뒤에 또 바뀌었으면 그대로 두고 알린다). 없어진 칸은 커밋 앞 차례(order) 자리에 */
function restore(N, n, was, got, order, what, notes) {
  const i = N.findIndex(s => s[0] === n), cur = i < 0 ? undefined : N[i][1];
  if (cur !== got) { notes.push(what + ' — 그 뒤에 또 바뀌어 그대로 둠'); return; }
  if (was === undefined) { if (i >= 0) N.splice(i, 1); return; }
  if (i >= 0) { N[i][1] = was; return; }
  const prev = order.slice(0, order.indexOf(n)).reverse().find(p => N.some(s => s[0] === p));
  N.splice(prev ? N.findIndex(s => s[0] === prev) + 1 : 0, 0, [n, was]);
}
/* 한 커밋의 지킨 몫을 작업 폴더에서 되돌린다 — 그 뒤에 같은 곳을 또 고쳤으면(작업 폴더 ≠ 그 커밋) 거꾸로 패치, 안 되면 그 커밋 앞 글로 */
function undo(dir, c, ch, notes) {
  for (const x of ch) {
    const before = show(dir, c.parent, x.path), after = show(dir, c.sha, x.path), now = disk(dir, x.path), file = path.join(dir, x.path);
    const put = t => { if (t == null) { if (fs.existsSync(file)) fs.unlinkSync(file); } else { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, t); } };
    if (x.segs) {
      const N = segments(now == null ? '' : now);
      for (const u of x.segs) {
        const dot = u.indexOf('.'), top = dot < 0 ? u : u.slice(0, dot), key = dot < 0 ? '' : u.slice(dot + 1);
        if (!key) { restore(N, top, toMap(segments(before))[top], toMap(segments(after))[top], segments(before).map(s => s[0]), x.path + ' ' + u, notes); continue; }
        const i = N.findIndex(s => s[0] === top), Bt = toMap(segments(before))[top], At = toMap(segments(after))[top];
        if (i < 0 || Bt == null) { notes.push(x.path + ' ' + u + ' — 칸이 없어 그대로 둠'); continue; }
        const K = split(N[i][1], 1);
        restore(K, key, toMap(split(Bt, 1))[key], At == null ? undefined : toMap(split(At, 1))[key], split(Bt, 1).map(s => s[0]), x.path + ' ' + u, notes);
        N[i][1] = K.map(s => s[1]).join('\n');
      }
      put(N.map(s => s[1]).join('\n'));
      continue;
    }
    if (now === after) { put(before); continue; }
    try { const patch = git(dir, ['diff', '--binary', c.parent, c.sha, '--', x.path]); git(dir, ['apply', '-R'], { input: patch }); notes.push(x.path + ' — 그 뒤 변경 위에 거꾸로 패치'); }
    catch (e) { put(before); notes.push(x.path + ' — 거꾸로 패치가 안 돼 그 커밋 앞 글로'); }
  }
}

function guard(dir, o) {
  o = o || {};
  const list = commits(dir, o.anchor || ANCHOR), done = reverted(list), bad = [];
  for (const c of list) {
    if (trusted(c) || !c.parent || [...done].some(s => c.sha.startsWith(s))) continue;
    const ch = changes(p => show(dir, c.parent, p), p => show(dir, c.sha, p));
    if (ch.length) bad.push({ c, ch });
  }
  if (!bad.length) { console.log('가드 — 지킨 글 원본을 바꾼 다른 작성자 커밋 없음(본 커밋 ' + list.length + ')'); return { bad, commit: null }; }
  for (const b of bad) console.log('가드 — ' + b.c.sha.slice(0, 12) + ' ' + b.c.an + ' <' + b.c.ae + '> 「' + b.c.body.split('\n')[0] + '」: ' + b.ch.map(label).join(', '));
  if (o.dryRun) return { bad, commit: null };
  const notes = [];
  for (const b of bad.slice().reverse()) undo(dir, b.c, b.ch, notes);   /* 새것부터 되돌린다 — 같은 파일을 두 번 고친 때도 차례가 맞다 */
  const tracked = p => { try { git(dir, ['ls-files', '--error-unmatch', '--', p]); return true; } catch (e) { return false; } };
  const files = [...new Set(bad.flatMap(b => b.ch.map(x => x.path)))].filter(p => fs.existsSync(path.join(dir, p)) || tracked(p));
  if (files.length) git(dir, ['add', '-A', '--'].concat(files));
  let staged = true; try { git(dir, ['diff', '--cached', '--quiet']); staged = false; } catch (e) { /* 바뀐 것 있음 */ }
  const labels = [...new Set(bad.flatMap(b => b.ch.map(label)))], shas = bad.map(b => b.c.sha.slice(0, 12));
  const msg = '가드: GPT 세션이 바꾼 글 원본을 되돌림 — ' + labels.join(', ') + ' (' + shas.join(', ') + ') [skip actions]\n\n' +
    '지킨 파일은 Claude 세션만 고친다(AGENTS.md 「GPT 세션이 손대면 안 되는 파일」). 글을 고칠 일이 있으면 사용자에게 Claude 세션에 맡겨 달라고 한다.\n' +
    bad.map(b => '- ' + b.c.sha.slice(0, 12) + ' ' + b.c.an + ' 「' + b.c.body.split('\n')[0] + '」 — ' + b.ch.map(label).join(', ')).join('\n') +
    (notes.length ? '\n\n' + notes.map(n => '알림: ' + n).join('\n') : '') + '\n\n' + bad.map(b => 'Guard-Reverted: ' + b.c.sha).join('\n') + '\n';
  if (!staged) console.log('가드 — 되돌릴 것이 이미 같은 글이다 — 표만 남긴다');
  git(dir, ['-c', 'user.name=' + BOT.name, '-c', 'user.email=' + BOT.email, 'commit', '--allow-empty', '-q', '-F', '-'], { input: msg });
  const sha = git(dir, ['rev-parse', 'HEAD']).trim();
  console.log('가드 — 되돌려 커밋했다 ' + sha.slice(0, 12) + ': ' + labels.join(', '));
  notes.forEach(n => console.log('  알림: ' + n));
  return { bad, commit: sha, notes };
}

/* GPT 가 push 전에 — base ↔ 작업 폴더 */
function check(dir, base) {
  let b = base;
  if (!b) { try { git(dir, ['rev-parse', '--verify', '-q', 'origin/main']); b = 'origin/main'; } catch (e) { b = 'HEAD'; } }
  const ch = changes(p => show(dir, b, p), p => disk(dir, p));
  if (!ch.length) { console.log('지킨 파일 그대로 — ' + b + ' ↔ 작업 폴더 (protected sources unchanged)'); return ch; }
  console.log('GPT 세션이 손대면 안 되는 파일이 바뀌었다 — ' + b + ' ↔ 작업 폴더:\n' + ch.map(c => '  ' + label(c)).join('\n') +
    '\npush 하면 가드 워크플로(.github/workflows/guard.yml)가 되돌린다. 되돌려 두고(git checkout ' + b + ' -- <파일>), 글을 고칠 일이면 사용자에게 Claude 세션에 맡겨 달라고 한다.' +
    '\n(Protected prompt-text/design sources changed. Restore them; ask the user to give text fixes to a Claude session.)');
  process.exitCode = 1;
  return ch;
}

if (require.main === module) {
  const argv = process.argv.slice(2), dir = process.cwd();
  try {
    if (argv[0] === 'guard') {
      const ai = argv.indexOf('--anchor');
      guard(dir, { dryRun: argv.includes('--dry-run'), anchor: ai >= 0 ? argv[ai + 1] : process.env.GUARD_ANCHOR || '' });
    } else check(dir, argv[0] && !argv[0].startsWith('--') ? argv[0] : '');
  } catch (e) { console.error(e.message); process.exit(2); }
}
module.exports = { PROTECTED, SEGMENTED, TRUSTED, ALLOW_TAG, ANCHOR, segments, split, unitsChanged, changes, guard, check, commits };
