#!/usr/bin/env node
/* 1안 대조 도구(tools/prompt-snapshot.cjs, 2026-11-30) — 같은 자료로 두 번 save → diff 0, 설계표 사본(PKM_FACE_DESIGN)에서 그림 없는 종 하나의 1안 값만 바꾸면
   diff 가 정확히 그 종만 찍는다(1안 world · GPT 주문), --expect-none 이 걸리고(안 그린 1안) 안 걸린다(그린 종). 빠르게 — 기본 화풍 하나 · 일상 견본 셋(--casual-every 500).
   node tests/prompt-snapshot.cjs   (약 25초) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process'), assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..'), TOOL = path.join(ROOT, 'tools', 'prompt-snapshot.cjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pkm-snap-'));
const run = (args, env) => cp.spawnSync(process.execPath, [TOOL].concat(args), { cwd: ROOT, encoding: 'utf8', env: Object.assign({}, process.env, env || {}) });
const ok = (r, what) => { assert.equal(r.status, 0, what + ' — ' + r.stderr + r.stdout); return r.stdout; };
const FAST = ['--styles', 'default', '--kinds', 'world,gpt,casual', '--casual-every', '500'];
let n = 0;
try {
  const a = path.join(tmp, 'a.json'), b = path.join(tmp, 'b.json'), c = path.join(tmp, 'c.json');
  ok(run(['save', a].concat(FAST)), 'save a');
  ok(run(['save', b].concat(FAST)), 'save b');
  const A = JSON.parse(fs.readFileSync(a, 'utf8'));
  assert.ok(Object.keys(A.keys).length > 2000, '열쇠가 너무 적다 ' + Object.keys(A.keys).length);
  for (const k of Object.keys(A.keys)) assert.equal(k.split('|').length, 6, '열쇠 꼴 ' + k);
  const kinds = new Set(Object.keys(A.keys).map(k => k.split('|')[4]));
  assert.deepEqual([...kinds].sort(), ['casual', 'gpt', 'world'], '종류');
  assert.ok(Object.keys(A.keys).some(k => /\|2\|world\|/.test(k)), '2안 열쇠가 있다');
  assert.ok(Object.values(A.cards).some(x => x.drawn) && Object.values(A.cards).some(x => !x.drawn), 'drawn · 안 그린 종 둘 다');
  n++;
  /* 1) 같은 자료 두 번 → 0 */
  const same = run(['diff', a, b, '--expect-none']);
  assert.equal(same.status, 0, '같은 자료인데 달라졌다\n' + same.stdout + same.stderr);
  assert.match(same.stdout, /바뀜 0 · 생김 0 · 없어짐 0/);
  n++;
  /* 2) 설계표 사본에서 그림 없는 종 하나의 1안 얼굴형만 바꾼다 */
  const fd = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'face-design.json'), 'utf8'));
  const S = (global.window = global, require(path.join(ROOT, 'lib', 'prompt-spec.js')), window.AtelierSpec);
  const shapes = S.PARAM_DEFS.find(x => x.key === 'face shape').options.map(o => o[0]).filter(v => v && v !== '__custom__');
  const no = Object.keys(fd.faces).find(k => { const card = fd.faces[k]; return !A.cards[card.name].drawn && card.face && shapes.includes(card.face['face shape']); });
  const target = fd.faces[no].name, was = fd.faces[no].face['face shape'];
  fd.faces[no].face['face shape'] = shapes.find(v => v !== was);
  const alt = path.join(tmp, 'face-design.json');
  fs.writeFileSync(alt, JSON.stringify(fd));
  const C = JSON.parse(ok(run(['save', c].concat(FAST), { PKM_FACE_DESIGN: alt }), 'save c') && fs.readFileSync(c, 'utf8'));
  assert.equal(C.design_file, alt, '설계표 사본을 읽었다');
  const changed = Object.keys(A.keys).filter(k => A.keys[k] !== C.keys[k]);
  assert.ok(changed.length > 0, target + ' 의 얼굴형을 바꿨는데 아무것도 안 바뀌었다');
  assert.deepEqual([...new Set(changed.map(k => k.split('|')[0]))], [target], '바뀐 종은 ' + target + ' 하나 — ' + changed.slice(0, 5).join(', '));
  assert.ok(changed.includes(target + '|light|' + S.DEFAULT_STYLE + '|1|world|full'), '1안 world 가 바뀐다');
  assert.ok(changed.includes(target + '|light|' + S.DEFAULT_STYLE + '|g|gpt|full'), 'GPT 주문도 바뀐다(우리 얼굴 칸)');
  n++;
  /* 3) diff 가 그 종을 찍고, --expect-none 은 걸린 몫에서만 1 */
  const d1 = run(['diff', a, c, '--undrawn', '--variant', '1', '--expect-none']);
  assert.equal(d1.status, 1, '안 그린 1안이 바뀌었으니 1\n' + d1.stdout);
  assert.ok(d1.stdout.includes(target + '|light|'), '바뀐 열쇠를 찍는다');
  assert.match(d1.stdout, /안 그린 × 1 × world — 바뀜 3 /, '노출 셋');
  const d2 = run(['diff', a, c, '--drawn', '--variant', '1', '--expect-none']);
  assert.equal(d2.status, 0, '그린 종은 그대로 — 0\n' + d2.stdout + d2.stderr);
  const d3 = run(['diff', a, c, '--kind', 'casual', '--expect-none']);
  assert.equal(d3.status, 0, '일상 견본(다른 종)은 그대로\n' + d3.stdout);
  n++;
  console.log('prompt-snapshot ok — ' + n + '묶음 (열쇠 ' + Object.keys(A.keys).length + ', 바꾼 종 ' + target + ' 의 열쇠 ' + changed.length + ')');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
