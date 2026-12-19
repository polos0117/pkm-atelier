#!/usr/bin/env node
/* 일상컷 계획기 — 생성 전에 일상컷(새 캐릭터 열한 장 — 2026-11-30 필수 셋 · 포켓몬 코스튬 · 게임 코스프레 · 옷 자유 둘 · 갈래 · 상황 자유 · 자유 셋 · 캐릭터 사건 한 장 이상, 열 장 · 일곱 장 · 아홉 장 · 세 장으로 등록된 캐릭터 다시 채우기는 그때 규칙)의 생성기 선택값을 도구가 정한다(lib/casual-plan.js). IMAGE_RULES.md 3절 "일상컷 장면 설정 순서" 0.

   node tools/casual-plan.cjs <카드> [<카드> …] --session <이름> [--reserve] [--push] [--v1]
       [--refill <카드> [--count <카드>=<장 수>]] [--avoid <카드>:<컷>:<칸>=<값>] [--keep <카드>:<컷,컷>] [--seed <씨앗>] [--out PLAN.json] [--no-pull] [--repos <img> <img-2> <img-3> <img-4> <img-5> <img-6>]
       [--cosplay-full <게임 열쇠>] [--cosplay-repos <그림 저장소 …>]
   구체 색(shade, 2026-11-16 — IMAGE_RULES 3절 「옷 색」): 옷 색 묶음(ocolor) 안의 구체 색 하나를 정한다 — 이 공방 그림 저장소(--repos)가 그린 기록 + 계획 · 예약에서 덜 쓴 것 먼저,
   머리 hue(카드 도감 색) 피함, 한 계획 안 겹침 없음. --avoid 칸 shade=<열쇠>
   node tools/casual-plan.cjs <카드> [<카드> …] --recosplay [--plan <계획 파일> | --session <세션> --out <새 계획>] [--dir <묶음 폴더>] [--reserve] [--push]
   node tools/casual-plan.cjs --recosplay-list [--cosplay-repos <그림 저장소 …>]

   게임 코스프레(2026-11-15, IMAGE_RULES 3절 「게임 코스프레 컷」) — 새로 정하는 캐릭터마다 한 장(필수 — 상황 노출 자리). 게임 · 캐릭터 · 재단은 목록 data/game-cosplay.json 과
   세 공방(pkm · 원소 · 삼국지)이 쓴 것(lib/game-cosplay.js cosplayUsed — 옆 그림 저장소 sam-atelier-img · -2 · element-atelier-img · pkm-atelier-img ~ -6 가운데 있는 것 + --repos)에서 고른다.
   쓴 것 = 그린 기록(generation.cosplay) + 아직 안 그린 계획의 예약(2026-11-16 — 계획 파일 · 세션 예약 records/casual-reservations · 장부 reserved 칸의 cosplay 가운데 character 가 찬 것,
   24시간 지난 예약도) + 같은 배치. 같은 컷(카드 · 세계 · 번호)은 한 번 — 그린 기록이 있으면 기록만.
   등장인물 많은 게임도 계획기가 캐릭터를 정한다(2026-11-16 — 목록 characters 가운데 안 쓰고 안 예약한 것, 여자 무게 2 · 남자 1). 목록을 다 쓰면 2회차(쓴 캐릭터 · 안 입은 재단).
   --cosplay-full <게임 열쇠> 는 그 게임을 바로 2회차로. --cosplay-repos 는 쓴 것을 읽을 저장소를 바꾼다(검사가 비운다 — 이름만 주면 옆 폴더, 아무것도 안 주면 --repos 만).
   --avoid 칸 cosplay=<게임 열쇠> · item=gc_<재단>
   옛 계획 다시 짜기(2026-11-16) — --recosplay: 계획 파일(--plan, 그 자리에 다시 쓴다 — 없으면 이 세션의 예약을 읽어 --out 에)에서 그 카드의 아직 안 그린 옛 pick 칸
   (등장인물 많은 게임 · character 빈 칸 · 그린 기록이 없는 번호)의 cosplay 만 새 규칙으로 다시 정한다(장소는 그대로, 그 장소가 받는 재단만 — 되면 원래 재단). 다른 칸은 그대로.
   --reserve 면 예약도 다시 적고(check — 도장), --dir 이면 묶음의 그 자리 지시문을 다시 쓴다(prompt-pack build --slot casualN --plan).
   --recosplay-list: 그림 저장소에서 「계획은 있는데 아직 안 그린 pick 칸」 을 공방 · 카드 · 세계 · 번호로 찍는다(바꾸지 않는다)

   1. 그림 저장소를 받아 둔다(--no-pull 이 아니면 넷 다 pull --rebase). 장부·예약이 있는 pkm-atelier-img-2 에 커밋 안 한 변경이 있으면 멈춘다.
   2. tools/casual-ledger.py view --fresh 로 기록 + 세션별 예약을 읽는다(장부 파일은 쓰지 않는다 — 세션끼리 장부 커밋이 부딪치지 않게).
   3. 배치의 캐릭터를 차례로 정하고, casual-ledger.py check 로 맞춰 본다. 걸리면 씨앗을 바꿔 다시 정한다(사람 손이 안 간다).
   4. --reserve 면 casual-ledger.py reserve 로 records/casual-reservations/<세션>.json 에 적고, --push 면 그 파일만 commit·push 한다.
      push 가 밀리면 rebase 하고(세션별 파일이라 충돌이 없다) 새로 들어온 다른 세션 예약으로 다시 check — 걸리면 다시 정한다.
   5. 컷마다 선택값과 생성기 주소(prompt.html?mech=…&casual=… — 생성기가 값을 채우고 모두 잠근다)를 보여 준다. 허브 통합 생성기 주소(같은 꼴, ?a=pkm&…)도 한 줄 더.
      의상·장면 칸은 작업자가 쓴다: 계획의 garments(옷 종류) · expose(드러내는 방식 둘) · lead(장면 칸 첫머리) 를 따른다.

   이미지 도구가 막았거나 고른 값이 장면과 맞지 않으면 손으로 바꾸지 않고 --avoid 로 다시 정한다:
       node tools/casual-plan.cjs 샤로다 --session s1 --avoid 샤로다:2:act=sunbed --keep 샤로다:1,3 --reserve --push
   (--keep 은 이미 만든 컷 — 이 세션의 예약에서 그대로 두고 나머지만 다시 정한다)
   생김새 색인(data/casual-look.json, rust/casual-look 이 만든다)이 있으면 생김새가 몰린 장면·구도·옷에 벌점을 준다.
   2026-10-29 일상컷 트리(B안): 장면은 트리 길(시대·장소·하는 일·의상 계열·옷)로 정한다. 장부의 옛 칸(갈래/예시)은 casual-ledger.py view 가
   트리 변환표로 길을 붙여 준다 — 생김새 몰림도 그 길(path:<장소>/<하는 일>·group:<장소 묶음>)로 센다(Rust 색인은 그대로). --avoid 칸은 era·place·act·ofam·item·group·pose·orient·frame·lens·expr
   버전2(2026-10-30 기본, docs/CASUAL_TREE_V2.md) — 버전2 칸으로 정한다(lib/casual-plan.js planV2). 버전2 컷은 장부 비교에서 짓(소품 동작 · 몸 자세+손) ·
   몸 방향+머리 방향으로 센다. --avoid 칸은 era·place·ofam·item·group·posture·body·frame·use·expr.
   --v1 이면 예전 버전1 칸(하는 일 · 자세 · 방향 · 화각)으로 정한다 — 그때 --avoid 칸은 era·place·act·ofam·item·group·pose·orient·frame·lens·expr

   캐릭터만의 컷(2026-11-13, IMAGE_RULES 3절 「캐릭터만의 컷」) — 일상 묶음을 정한 뒤 표(data/casual-own.json)에 그 카드의 내용이 있고 90번이 아직 없으면
   (등록부 data/img.json 의 …_casual90.webp · 그림 저장소 records/<폴더>/casual90-ui.json) 계획 끝에 한 장(cut 90)을 더한다. 장부는 90번을 세지 않는다(check · reserve 가 걸러 낸다).
   표에 내용이 없으면 「90 ◇ 아직 없음 · 건너뜀」, 표의 줄이 트리에 안 맞으면 「90 ✗ …」 를 찍고 일상 묶음은 그대로 낸다.
       --own                 일상컷이 이미 등록된 카드도 90번 한 장만 짠다(일상 묶음은 안 정한다 · 예약 없음 — --reserve 와 같이 못 쓴다)
       --own-level <단계>    bold(기본) · moderate · low — 막혔을 때 한 단계 내려 다시 짓는다. 90번이 이미 있어도 짓는다. 같은 --session(또는 --seed)이면 의상 줄만 바뀐다
       node tools/casual-plan.cjs 잠만보 --own --session s1 --out work/PLAN90.json
       node tools/casual-plan.cjs 잠만보 --own --own-level moderate --session s1 --out work/PLAN90.json */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
/* 게임 코스프레 사본이 원본(옆 game-atelier)과 다르면 알린다 — 게임을 더하고 sync 를 깜빡한 때(2026-11-16 사용자 「게임공방에 게임 자료를 늘리면 … 게임코스튬 갈래도 더 추가되게」) */
if (require.main === module) for (const [nm, tool] of [['game-cosplay.json', 'game-cosplay.cjs'], ['anime-cosplay.json', 'anime-cosplay.cjs']]) { try { const gcSrc = path.join(ROOT, '..', 'game-atelier', 'data', nm), gcMine = path.join(ROOT, 'data', nm);
  if (fs.existsSync(gcSrc) && fs.existsSync(gcMine) && fs.readFileSync(gcSrc, 'utf8') !== fs.readFileSync(gcMine, 'utf8')) console.warn('경고: data/' + nm + ' 이 게임공방 원본과 다르다(사본이 옛것) — 게임공방에서 node tools/' + tool + ' sync 하고 이 저장소에서 커밋한다'); } catch (e) { /* 읽기 실패는 계획을 막지 않는다 */ } }
const P = require(path.join(ROOT, 'lib', 'casual-plan.js'));
const GENERATOR = 'https://polos0117.github.io/pkm-atelier/prompt.html';
/* 허브 통합 생성기도 같은 주소 꼴(?a=pkm&mech=&casual=)을 받는다 — 값을 채우고 계획 칸은 랜덤이 안 바꾼다(2026-10-29) */
const HUB = 'https://polos0117.github.io/prompt.html?a=pkm';
const TREE = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'casual-tree.json'), 'utf8'));
const TREE2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'casual-tree-v2.json'), 'utf8'));
/* 일상컷 반복 줄이기(2026-12-19 — 신수 · 원소 공방의 다섯 단계를 옮김) — 이 공방 몫 표 data/casual-variety.json. 버전2 새 묶음에 판(vary)을 적고 계획기(lib/casual-plan.js planV2 o.variety)가
   비슷한 장소 · 같은 자세 꼴 · 쏠림 벌점 · 보조 축 · 방향형 컷 · 장소 조각을 쓴다. 표가 없거나 version 0 이면 예전 그대로 */
const VARIETY = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'casual-variety.json'), 'utf8')); } catch (e) { return null; } })();
/* 고른 안의 머리색(2026-11-29 우리 2안 — 설계표 pick 이 2 면 alt.hair_color 글, lib/prompt-state.js designOf). 1안은 없음 — 머리 hue 는 도감 색(lib/casual-plan.js hairHue) */
let FACES = null;
function hairOf(cardRow, faces) {   /* faces — 설계표 faces(검사가 고른 안을 넣어 볼 때), 없으면 data/face-design.json */
  try { FACES = FACES || JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'face-design.json'), 'utf8')).faces || {}; } catch (e) { FACES = {}; }
  const ST = require(path.join(ROOT, 'lib', 'prompt-state.js')), f = (faces || FACES)[String(cardRow.no)];
  const d = f && ST.designOf(f, ST.pickOf(f, 'light'));
  return (d && d.hair_color) || undefined;
}
/* types — 캐릭터 타입 사건(2026-11-29, 표 events[].types)이 그 타입 캐릭터에게만 가게 · traits — 종 특징 사건(2026-11-30, 표 event_traits — 생김새 · 알 그룹 · 키 · 몸무게 · 능력치 · 도감 글) */
const subjectOf = (cardRow, faces) => Object.assign({ gen: cardRow.gen, color: cardRow.color, types: [cardRow.element, cardRow.element2].filter(Boolean), traits: P.traitsOf(TREE2, cardRow) }, hairOf(cardRow, faces) ? { hair: hairOf(cardRow, faces) } : {});

function args(argv) {
  const o = { v2: true, cards: [], avoid: [], refill: [], keep: {}, repos: ['pkm-atelier-img', 'pkm-atelier-img-2', 'pkm-atelier-img-3', 'pkm-atelier-img-4', 'pkm-atelier-img-5', 'pkm-atelier-img-6'].map(n => path.join(ROOT, '..', n)) };   // [1] 이 장부·예약 자리
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--session') o.session = argv[++i];
    else if (a === '--seed') o.seed = argv[++i];
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--reserve') o.reserve = true;
    else if (a === '--push') o.push = o.reserve = true;
    else if (a === '--no-pull') o.noPull = true;
    else if (a === '--json') o.json = true;
    else if (a === '--v2') o.v2 = true;   /* 기본이다 — 예전 명령을 그대로 받는다 */
    else if (a === '--v1') o.v2 = false;
    else if (a === '--own') o.ownOnly = true;
    else if (a === '--own-level') o.ownLevel = argv[++i];
    else if (a === '--refill') o.refill.push(argv[++i]);
    else if (a === '--redraw') o.redraw = true;   /* 다시 그리기(2026-11-29) — 옛 판 일상컷이 있는 카드를 새 판 기본 화풍으로 열 장 새로. 새 판 세계컷 ① 을 고른 뒤에만 */
    else if (a === '--count') { const m = /^(.+?)=(\d+)$/.exec(argv[++i] || ''); if (!m) throw new Error('--count 는 카드=장수(11)'); (o.count = o.count || {})[m[1]] = Number(m[2]); }
    else if (a === '--avoid') o.avoid.push(argv[++i]);
    else if (a === '--keep') { const m = /^(.+?):([\d,]+)$/.exec(argv[++i] || ''); if (!m) throw new Error('--keep 은 카드:컷번호(1,3)'); o.keep[m[1]] = m[2].split(',').map(Number); }
    else if (a === '--repos') { o.reposGiven = true; o.repos = []; while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) o.repos.push(argv[++i]); }
    else if (a === '--cosplay-full') (o.cosplayFull = o.cosplayFull || []).push(argv[++i]);
    else if (a === '--cosplay-repos') { o.cosplayRepos = []; while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) o.cosplayRepos.push(argv[++i]); }
    else if (a === '--recosplay') o.recosplay = true;
    else if (a === '--recosplay-list') o.recosplayList = true;
    else if (a === '--plan') o.plan = argv[++i];
    else if (a === '--dir') o.dir = argv[++i];
    else if (a.startsWith('--')) throw new Error('모르는 옵션 ' + a);
    else o.cards.push(a);
  }
  o.cards = o.cards.concat(o.refill.filter(c => !o.cards.includes(c)));
  if (o.recosplayList) return o;
  if (!o.cards.length) throw new Error('카드 이름이 필요하다');
  if (o.recosplay && !o.plan && !(o.session && o.out)) throw new Error('--recosplay 는 --plan <계획 파일>(그 자리에 다시 쓴다) 또는 --session <세션> --out <새 계획>');
  if ((o.plan || o.dir) && !o.recosplay) throw new Error('--plan · --dir 은 --recosplay 와 같이');
  if (o.reserve && !o.session && !(o.recosplay && o.plan)) throw new Error('--reserve 에는 --session 이 필요하다(예약 파일 이름)');
  if (o.ownOnly && o.reserve) throw new Error('--own 은 예약이 없다(90번은 장부에 안 센다) — --reserve 없이');
  if (o.ownOnly && o.refill.length) throw new Error('--own 과 --refill 은 같이 못 쓴다');
  return o;
}
/* ══ 캐릭터만의 컷(2026-11-13) — 표 data/casual-own.json, 장면 짓기는 lib/casual-plan.js ownCutV2. o.ownTable 은 검사가 넣는 임시 표 */
const ownTable = o => o.ownTable || (o.ownTable = fs.existsSync(path.join(ROOT, 'data', 'casual-own.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'casual-own.json'), 'utf8')) : { cards: {} });
/* 90번이 벌써 있나 — 새 판 기본 화풍(S.DEFAULT_STYLE, 2026-11-29 다시 그리기 — 옛 판 90번은 세지 않는다)의 등록부(data/img.json 의 그 카드 그 화풍 몫 …_casual90.webp)
   또는 그림 저장소 기록(records/<폴더>/casual90-ui.json 의 카드 — 저장값 화풍이 새 판) */
function ownDone(o, card) {
  const n = ownTable(o).number || 90, f = path.join(ROOT, 'data', 'img.json'), def = defaultStyle();
  const img = o.img || (o.img = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).img || {} : {});
  if (new RegExp('_casual' + n + '\\.webp"').test(JSON.stringify(((img[card] || {}).byStyle || {})[def] || {}))) return true;
  for (const r of o.repos) {
    let dirs = []; try { dirs = fs.readdirSync(path.join(r, 'records')); } catch (e) { continue; }
    for (const d of dirs) {
      let ui; try { ui = JSON.parse(fs.readFileSync(path.join(r, 'records', d, 'casual' + n + '-ui.json'), 'utf8')); } catch (e) { continue; }
      const st = ui.storage || ui, who = st.last || ui.card;
      if (who === card && (((st.cards || {})[who] || {}).style || ui.style) === def) return true;
    }
  }
  return false;
}
/* 기본 화풍(새 판) — lib/prompt-spec.js DEFAULT_STYLE */
let DEF_STYLE = null;
const defaultStyle = () => DEF_STYLE || (DEF_STYLE = spec().DEFAULT_STYLE);
/* 그 카드의 캐릭터만의 컷 한 걸음 — { cut } 또는 { note }(없음 · 이미 있음 · 표가 트리에 안 맞음). 씨앗에 시도 번호를 안 섞는다 — 단계를 내려도 의상 줄만 바뀌게 */
function ownStep(o, card, cardRow) {
  const OWN = ownTable(o), n = OWN.number || 90;
  if (!P.ownRow(OWN, card)) return { note: n + ' ◇ 캐릭터만의 컷 — 아직 없음(data/casual-own.json 에 내용이 없다) · 건너뜀', none: true };
  /* 같은 진화 계열(표의 line)의 다른 카드와 자세 추천(= 구도)이 같으면 짓지 않는다 — 표를 고친다(2026-11-13 사용자 「진화계열이 같은건 직업 레벨만 달라지고 구도는 똑같네」) */
  const mine = P.ownRow(OWN, card), line = (OWN.cards[card] || {}).line;
  const same = line ? Object.entries(OWN.cards).filter(([k, c]) => k !== card && c.line === line && ((c.worlds || {}).all || {}).preset === mine.preset).map(([k]) => k) : [];
  if (same.length && !(!o.ownLevel && ownDone(o, card))) return { note: n + ' ✗ 캐릭터만의 컷 — 같은 계열 ' + same.join(' · ') + ' 와 같은 구도(' + mine.preset + ') · data/casual-own.json 을 고친다 · 건너뜀', bad: true };
  if (!o.ownLevel && ownDone(o, card)) return { note: n + ' ◇ 캐릭터만의 컷 — 이미 있다(등록부 · 기록) · 건너뜀 (다시 지으려면 --own-level)', done: true };
  try { return { cut: P.ownCutV2({ tree: TREE, tree2: TREE2, subject: subjectOf(cardRow), own: OWN, card, level: o.ownLevel, seed: [o.seed || o.session || 'plan', card].join('|') }) }; }
  catch (e) { if (!/^casual-plan own/.test(e.message)) throw e; return { note: n + ' ✗ 캐릭터만의 컷을 못 지었다 — ' + e.message.replace(/^casual-plan own: /, ''), bad: true }; }
}
/* ══ 게임 코스프레(2026-11-15) — 목록 data/game-cosplay.json · 세 공방이 쓴 것(한 번 읽어 o 에 둔다).
   쓴 것 = 그린 기록 + 아직 안 그린 계획의 예약(2026-11-16 — 계획 파일 · 세션 예약 · 장부 reserved 칸, lib/game-cosplay.js cosplayUsed). 이번에 정하는 카드의 예약은 빼고,
   장부 view 가 준 예약(entries — 같은 예약 파일이다)은 같은 컷이면 한 번만. 이 공방 저장소(--repos)는 공방 이름 pkm-atelier 로 센다 */
const GCM = require(path.join(ROOT, 'lib', 'game-cosplay.js'));
const PKM = 'pkm-atelier';
const myKey = (card, no) => GCM.cutKeyOf({ family: PKM, card, world: '', no });
function cosplayOf(o, entries) {
  if (o._cosplay === undefined) {
    const f = path.join(ROOT, 'data', 'game-cosplay.json'), fa = path.join(ROOT, 'data', 'anime-cosplay.json');   /* 애니 · 만화 목록(2026-12-01 — 게임과 번갈아) */
    const list = fs.existsSync(f) ? GCM.withAnime(JSON.parse(fs.readFileSync(f, 'utf8')), fs.existsSync(fa) ? JSON.parse(fs.readFileSync(fa, 'utf8')) : null) : null;
    const mine = new Set(o.repos.map(r => path.resolve(r)));
    const repos = [...new Set((o.cosplayRepos || GCM.COSPLAY_REPOS).map(r => path.resolve(path.isAbsolute(r) ? r : path.join(ROOT, '..', r))).concat([...mine]))];
    /* 이 공방 그림 저장소가 하나도 없으면 멈춘다 — 쓴 캐릭터를 몰라 겹친다(2026-11-16 「공방별로 따로」). 일부만 없으면 알린다. --cosplay-repos 를 주면(검사 · 일부러 비우기) 믿는다 */
    if (!o.cosplayRepos) {
      const here = repos.filter(r => fs.existsSync(path.join(r, 'records'))), miss = repos.filter(r => !here.includes(r));
      if (!here.length) throw new Error('게임 코스프레 — 이 공방 그림 저장소가 하나도 없다(' + repos.map(r => path.basename(r)).join(' · ') + ') — 옆 폴더에 받은 뒤 다시(쓴 캐릭터를 몰라 겹친다). 일부러 비우려면 --cosplay-repos 만');
      if (miss.length) console.error('알림 — 게임 코스프레 쓴 것을 못 읽은 그림 저장소: ' + miss.map(r => path.basename(r)).join(' · ') + ' (받아 두면 그 기록 · 예약도 센다)');
    }
    o._cosplay = list ? { list, got: GCM.cosplayUsed(null, repos, { family: d => mine.has(path.resolve(d)) ? PKM : '', skip: p => p.family === PKM && o.cards.includes(p.card) }) } : null;
  }
  if (!o._cosplay) return null;
  const got = o._cosplay.got, seen = new Set(got.used.map(GCM.cutKeyOf)), more = [];
  for (const e of entries || []) if (e.status === 'reserved' && !o.cards.includes(e.card)) for (const c of e.cuts || []) {
    const k = myKey(e.card, c.cut);
    if (c.cosplay && c.cosplay.game && String(c.cosplay.character || '').trim() && !seen.has(k) && !got.drawn[k]) { seen.add(k); more.push(Object.assign({}, c.cosplay, { family: PKM, card: e.card, world: '', no: c.cut })); }
  }
  return { list: o._cosplay.list, used: got.used.concat(more), full: o.cosplayFull || [], drawn: got.drawn, pending: got.pending };
}
/* 같은 배치에서 앞 카드가 정한 코스프레 — 새로 정한 칸, 그대로 둔(--keep) 칸 가운데 캐릭터가 찬 것. 그린 컷이면 기록으로 이미 센다 */
function batchCosplay(gc, card, cuts) {
  for (const c of cuts || []) if (c.cosplay && (!c.kept || String(c.cosplay.character || '').trim()) && !gc.drawn[myKey(card, c.cut)]) gc.used.push(Object.assign({}, c.cosplay, { family: PKM, card, world: '', no: c.cut }));
}
/* ══ 구체 색(shade, 2026-11-16) — 이 공방 그림 저장소(o.repos)가 그린 기록 + 아직 안 그린 계획 · 예약에서 shade 를 쓴 수(lib/casual-plan.js shadeUsed — 게임 코스프레 쓴 것과 같은 길).
   이번에 정하는 카드의 예약은 빼고(다시 짜면 그 컷이 바뀐다), 장부 view 가 준 예약(entries)은 같은 컷이면 한 번만. 같은 배치의 앞 카드는 계획기가 batch 로 센다 */
function shadeOf(o, entries) {
  if (o._shade === undefined) {
    const mine = new Set(o.repos.map(r => path.resolve(r)));
    o._shade = P.shadeUsed(null, [...mine], { family: d => mine.has(path.resolve(d)) ? PKM : '', skip: p => p.family === PKM && o.cards.includes(p.card) });
  }
  const got = o._shade, used = Object.assign({}, got.used), seen = new Set(got.rows.map(GCM.cutKeyOf));
  for (const e of entries || []) if (e.status === 'reserved' && !o.cards.includes(e.card)) for (const c of e.cuts || []) {
    const k = myKey(e.card, c.cut);
    if (c.shade && !seen.has(k) && !got.drawn[k]) { seen.add(k); used[c.shade] = (used[c.shade] || 0) + 1; }
  }
  return { used };
}
function spec() {
  const c = { window: {} }; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'lib', 'prompt-spec.js'), 'utf8'), c);
  return c.window.AtelierSpec;
}
const git = (repo, ...a) => cp.execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const ledgerPy = (o, ...a) => cp.execFileSync('python3', [path.join(ROOT, 'tools', 'casual-ledger.py'), ...a, '--repos', ...o.repos,
  '--ledger', path.join(o.repos[1], 'records', 'casual-ledger.json')], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });

function view(o) { return JSON.parse(ledgerPy(o, 'view', '--fresh')).entries; }
/* 생김새 색인 → 값마다 몰림 — 그 값을 쓴 지난 컷들의 crowd(가까운 이웃 수) 평균 */
function lookCrowd(entries, tree = TREE) {
  const f = path.join(ROOT, 'data', 'casual-look.json');
  if (!fs.existsSync(f)) return null;
  const look = JSON.parse(fs.readFileSync(f, 'utf8')), per = {};
  for (const c of look.cuts || []) per[c.card + '#' + c.cut] = c.crowd || 0;
  const sum = {}, cnt = {};
  const add = (k, v) => { sum[k] = (sum[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; };
  for (const e of entries) for (const c of e.cuts) {
    const v = per[e.card + '#' + c.cut]; if (v == null) continue;
    const q = P.pathOf(tree, c), pl = (tree.places || []).concat(TREE2.extra_places || []).find(x => x.key === q.place);
    add('path:' + P.pathKey(q), v); if (pl) add('group:' + pl.group, v); add('pair:' + q.orient + '|' + q.frame, v);
    for (const g of c.garments || []) add('garment:' + g, v);
  }
  const crowd = {};
  for (const k in sum) crowd[k] = sum[k] / cnt[k];
  return { crowd, built: look.built, cuts: (look.cuts || []).length };
}
function speciesOf(cards, card) {
  const c = cards.find(x => x.name === card);
  const d = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10).replace(/-/g, '');
  return (c ? c.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : card) + '-' + d;
}

/* 공방 안 자주 쓴 소품 · 놀이(2026-12-03 — 사용자 「겹치는 소품 피하기는 그 공방내에서만 피하게 하면 되지 않나?」) — 이 공방 일상컷 색인(data/casual-index.json — 그림 저장소 여섯의 기록,
   GPT 자유 칸 글은 tools/casual-detail.cjs 가 읽는다)의 자유 장면(sfree · xfree) 가운데 장소 · 하는 일이 있는 것을 늦은 차례로 OFTEN_N 개 모아 표(S.FREE_SCENE.oftenMotifs)의 소품 · 놀이를
   컷마다 한 번씩 센다. OFTEN_MIN 번 넘게 나온 것을 많은 차례(같으면 표 차례)로 OFTEN_MAX 까지 — 열쇠 목록. 새로 정하는 자유 장면 칸의 often 에 적고, 조립부(lib/prompt-anthro.js freeScene)가 한 줄로 싣는다.
   다른 공방 기록은 안 읽는다. 색인이 없으면 빈 목록 */
const OFTEN_N = 30, OFTEN_MIN = 3, OFTEN_MAX = 5;
function freeScenes(file = path.join(ROOT, 'data', 'casual-index.json'), n = OFTEN_N) {
  let rows = []; try { rows = JSON.parse(fs.readFileSync(file, 'utf8')).rows || []; } catch (e) { return []; }
  return rows.filter(r => r && r.free && (r.free.kind === 'sfree' || r.free.kind === 'xfree') && r.s && (r.s.pl || r.s.act))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.path || '').localeCompare(String(a.path || '')))
    .slice(0, n).map(r => [r.s.pl, r.s.act].filter(Boolean).join(' — '));
}
function oftenMotifs(texts, motifs = (spec().FREE_SCENE || {}).oftenMotifs || []) {
  const got = new Map();
  for (const t of texts) for (const m of motifs) if (new RegExp(m.rx, 'i').test(t)) got.set(m.key, (got.get(m.key) || 0) + 1);
  return motifs.map((m, i) => ({ key: m.key, n: got.get(m.key) || 0, i })).filter(x => x.n >= OFTEN_MIN).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, OFTEN_MAX).map(x => x.key);
}
const freeOften = file => oftenMotifs(freeScenes(file));
/* 기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」, lib/temper.js · data/temper.json 은 네 공방 같은 사본) — 계획을 다 정한 뒤
   data/temper-cast.json 에 그 카드가 있으면 컷마다 기질(temper)과 반응(reaction — id · 자리 · 이끄는 쪽 · 기분 반전 · 한글 · 영어)을 적는다. 얼굴이 보이는 컷의 표정은 반응의 표정으로
   (묶음 안 겹침 없이 — 장부 「표정은 서로 다르게」). 자유 장면은 기질만(GPT 칸 한 줄). 없으면 아무것도 안 바꾼다(계획 그대로) */
const TM = require(path.join(ROOT, 'lib', 'temper.js'));
/* 사건 컷 몸(2026-12-07 — 도시 타이베이 판타지 2판 검수: 사건 행동과 계획 자세 · 기질 반응이 부딪혔다, 네 공방 같은 고침) — 계획 자세를 사건 글의 몸 갈래로 맞추고 poseBy · eventPose 를 적고
   지시문에 안 실리는 손 · 소품 동작 · 다리 · 시선 칸을 비운다(공용 모듈 eventRepose). 계획 · 기록 · 검수가 지시문과 같은 것을 보게. 기질 반응보다 먼저(반응이 자세 꼴을 본다) */
function reposeEvents(cuts) {
  if (!globalThis.AtelierCasualTreeV2) { global.window = global.window || global; require(path.join(ROOT, 'lib', 'casual-tree-v2.js')); }
  const C2 = globalThis.AtelierCasualTreeV2, t = C2 && C2.eventRepose ? C2.make(TREE2, TREE) : null; if (!t) return cuts;
  for (const c of cuts) if (c && c.event && !c.sfree && !c.xfree) C2.eventRepose(t, c, C2.eventRowOf(t, c.event));
  return cuts;
}
function temperCuts(card, cuts, seed, avoid, before) {
  reposeEvents(cuts);
  const cast = TM.castOf(card);
  if (!cast) return;
  const prior = (before || []).filter(c => c.reaction && c.reaction.id).map(c => ({ kept: true, reaction: c.reaction, expr: c.expr }));
  const all = prior.concat(cuts);
  TM.assignCuts({ cast, cuts: all, seed, tree2: TREE2, eventRowOf: k => P.eventRowOf(TREE2, k), isCharEvent: P.isCharEvent,
    avoid: (c, f, v) => (avoid || []).some(a => a.field === f && a.value === v && (a.cut == null || a.cut === c.cut)) || (f === 'expr' && !evExprOk(c, v)) });
  for (const c of cuts) if (c && c.reaction && ['pout', 'pout_kiss'].includes(c.expr)) { c.reaction = null; c.reactionWhy = 'pose_expr'; }   /* 입술 내밀기 컷 — 표정 줄이 남게(2026-12-09) */
}
/* 사건 컷 표정은 그 사건의 exprs 안에서(2026-12-03 기질 3판 — 세 공방 계획기와 같게, planV2 의 사건 표정 규칙 그대로: 눈 감은 웃음 laughing 빼고 · 표정 목록에 있는 것) */
let EXPR_KEYS = null;
function evExprOk(c, v) {
  if (!c.event) return true;
  const r = P.eventRowOf(TREE2, c.event);
  if (!EXPR_KEYS) EXPR_KEYS = (spec().EXPRESSION_OPTIONS || []).map(x => x[0]);
  return !!r && (r.exprs || []).includes(v) && v !== 'laughing' && EXPR_KEYS.includes(v);
}
function planBatch(o, S, entries, look, cards, attempt) {
  const batch = [], owns = {}, only = [], ownBefore = {};
  for (const card of o.cards) {
    const refill = o.refill.includes(card);
    /* 등록된 일상컷 — 새 판 기본 화풍(S.DEFAULT_STYLE) 것과 옛 판(그 밖의 화풍) 것. 2026-11-29 다시 그리기 — 옛 판만 있는 카드는 --redraw 로 열 장 새로 */
    const done = entries.filter(e => e.card === card && e.status !== 'reserved');
    const mineNew = done.filter(e => e.style === S.DEFAULT_STYLE).pop(), mineOld = done.filter(e => e.style !== S.DEFAULT_STYLE).pop();
    const mine = refill ? mineNew || mineOld : mineNew;
    owns[card] = ownStep(o, card, cards.find(x => x.name === card) || {});
    if (o.ownOnly) {   /* --own — 90번 한 장만. 일상 묶음은 안 건드린다(이미 등록된 카드도 된다) */
      if (!owns[card].cut) throw new Error(card + ' — ' + owns[card].note);
      only.push({ card, species: (mine || mineOld) ? (mine || mineOld).species : speciesOf(cards, card), own_only: true, cuts: [] });
      ownBefore[card] = ((mine || mineOld) || {}).cuts || [];   /* 기질 반응은 등록된 묶음을 앞 컷으로 본다(2026-12-07 — 묶음과 같이 정한 90번과 같게: 묶음이 쓴 행 · 표정은 피한다) */
      continue;
    }
    if (!refill && mine) throw new Error(card + ' 는 이미 일상컷이 등록됐다 — 빈 컷을 채우려면 --refill, 캐릭터만의 컷(90번) 한 장만이면 --own');
    if (!refill && mineOld && !o.redraw) throw new Error(card + ' 는 옛 판(' + (mineOld.style || '화풍 미상') + ')에 일상컷이 있다 — 새 판(' + S.DEFAULT_STYLE + ') 세계컷 ① 을 고른 뒤 다시 그리면 --redraw, 옛 판의 빈 컷을 채우려면 --refill, 캐릭터만의 컷(90번) 한 장만이면 --own');
    if (refill && !mine) throw new Error(card + ' 는 등록된 일상컷이 없다 — --refill 없이 새로 정한다');
    let kept = refill ? mine.cuts.map(c => ({ ...c })) : [], keepSize = null;
    if (o.keep[card]) {
      /* 이미 만든 컷은 이 세션의 예약에서 그대로 — 나머지만 다시 정한다 */
      const res = entries.filter(e => e.card === card && e.status === 'reserved' && e.session === o.session).pop();
      if (!res) throw new Error(card + ' 의 이 세션(' + o.session + ') 예약이 없다 — --keep 은 예약한 세션에서만');
      kept = res.cuts.filter(c => o.keep[card].includes(c.cut)).map(c => ({ ...c, kept: true }));
      /* 열 장으로 짠 예약(2026-11-30 열한 장 전)은 열 장 그대로 다시 정한다 — 그 묶음을 열한 장으로 늘리지 않는다 */
      if (!res.cuts.some(c => c.cut > P.TEN_CUTS && c.cut !== 90) && res.at && Date.parse(res.at) < Date.parse(P.ELEVEN_SINCE)) keepSize = P.TEN_CUTS;
    }
    /* 2026-11-09 아홉 장 — 세 장 · 일곱 장으로 등록된 캐릭터 다시 채우기는 그때 규칙(일곱 장은 상황 없이) */
    /* --count 카드=N(2026-11-18 사용자 「꼬렛이랑 왕눈해 빈 묶음 채워서 같이 만들어줘」) — 일곱 · 아홉 · 열 장 캐릭터를 다시 채울 때 지금 장 수(열한 장 — 2026-11-30)까지 늘린다 */
    /* 2026-11-30 열한 장 — 새 계획은 열한 장, 열 장으로 등록된 캐릭터 다시 채우기는 열 장(P.refillCount — 등록 시각 · 컷 번호), 열 장 예약의 --keep 은 열 장 */
    const count = refill && o.count && o.count[card] ? o.count[card] : refill ? P.refillCount(mine) : keepSize || (o.v2 ? P.CUTS : P.TEN_CUTS);   /* 버전1(--v1)은 열 장 그대로 · 등록 시각이 NINE_SINCE 앞이고 7번까지면 일곱 장 */
    if (refill && kept.length >= count) throw new Error(card + ' 는 ' + count + '장이 다 있다');
    const avoid = o.avoid.map(a => { const m = /^(.+?):(\d+)?:(\w+)=(.+)$/.exec(a); if (!m) throw new Error('--avoid 는 카드:컷:칸=값'); return m; })
      .filter(m => m[1] === card).map(m => ({ cut: m[2] ? Number(m[2]) : null, field: m[3], value: m[4] }));
    /* 버전마다 칸이 다르다 — 없는 칸을 피하라고 하면 아무것도 안 피하고 조용히 지나간다 */
    const FIELDS = o.v2 ? ['era', 'place', 'ofam', 'item', 'ocolor', 'shade', 'situ', 'group', 'posture', 'body', 'frame', 'use', 'expr', 'cosplay', 'event', 'evkind'] : ['era', 'place', 'act', 'ofam', 'item', 'ocolor', 'shade', 'situ', 'group', 'pose', 'orient', 'frame', 'lens', 'expr', 'cosplay'];
    for (const x of avoid) if (!FIELDS.includes(x.field)) throw new Error('--avoid 칸 ' + x.field + ' 는 ' + (o.v2 ? '버전2' : '버전1(--v1)') + ' 에 없다 — ' + FIELDS.join('·'));
    const comparisonEntries = entries.filter(e => !o.cards.includes(e.card));
    /* 뒤에 정할 다시 채우기 캐릭터의 등록된 컷 — 지금 정하는 컷이 그것과 겹치면 안 된다 */
    const fixed = o.cards.slice(o.cards.indexOf(card) + 1).filter(c => o.refill.includes(c)).map(c => {
      const m = entries.filter(e => e.card === c && e.status !== 'reserved').pop();
      return m ? { card: c, cuts: m.cuts } : null;
    }).filter(Boolean);
    const cardRow = cards.find(x => x.name === card) || {}, gen = cardRow.gen;
    /* 인물 사건 필수(2026-11-30) — 그 카드가 받을 캐릭터 사건(타입 · 종 특징)이 표에 하나도 없으면 다시 짜도 안 된다: 씨앗을 돌리지 않고 바로 멈춘다(표 data/casual-tree-v2.json 에 사건을 더한다) */
    if (o.v2 && !P.charable(TREE2, subjectOf(cardRow))) throw new Error(card + ' 가 받을 캐릭터 사건(타입 · 종 특징 — data/casual-tree-v2.json events 의 types · traits)이 없다 — 표에 그 타입 사건을 더한다');
    /* 게임 코스프레 — 쓴 기록 + 예약 + 이 배치에서 앞 카드가 고른 것 */
    const gc = cosplayOf(o, entries);
    if (gc) for (const b of batch) batchCosplay(gc, b.card, b.cuts);
    const p = (o.v2 ? P.planV2 : P.plan)({ S, tree: TREE, tree2: TREE2, subject: subjectOf(cardRow), entries: comparisonEntries, card, batch, fixed, look, refill, kept, avoid, count, cosplay: gc, shade: shadeOf(o, entries), seed: [o.seed || o.session || 'plan', card, attempt].join('|'), ...(o.v2 && VARIETY ? { variety: VARIETY } : {}) });
    if (o.often && o.often.length) for (const c of p.cuts) if ((c.sfree || c.xfree) && !c.kept) c.often = [...o.often];   /* 공방 안 자주 쓴 것(2026-12-03) */
    if (o.v2) temperCuts(card, p.cuts, [o.seed || o.session || 'plan', card, attempt, 'temper'].join('|'), avoid);   /* 기질 반응(2026-12-03 — data/temper-cast.json 에 있는 캐릭터만) */
    batch.push({ card, species: refill ? mine.species : speciesOf(cards, card), style: refill ? mine.style || undefined : S.DEFAULT_STYLE, refill: refill || undefined, count, ...(o.v2 ? { freeEvents: 1 } : {}), ...(p.why && p.why.vary ? { vary: p.why.vary } : {}), cuts: p.cuts, why: p.why, claims: p.claims });   /* freeEvents — 자유 장면 사건은 한 칸(2026-12-03, 장부 check 가 이 표시가 있는 계획만 본다 — 옛 계획은 둘이어도 통과) */   /* count — 묶음 장 수(2026-11-30, 장부 check 가 본다 — 없는 옛 계획은 컷 수로) */
  }
  /* 캐릭터만의 컷은 묶음을 다 정한 뒤 끝에 붙인다 — 뒤 카드의 묶음 비교(batch)에 섞이지 않게 */
  return { session: o.session || 'dry-run', planner: 'tools/casual-plan.cjs', ...(o.readInfo ? { read: o.readInfo } : {}), characters: batch.concat(only).map(ch => {
    const own = owns[ch.card];
    if (own.cut && o.v2) temperCuts(ch.card, [own.cut], [o.seed || o.session || 'plan', ch.card, 'own', 'temper'].join('|'), [], ch.own_only ? ownBefore[ch.card] : ch.cuts);   /* 캐릭터만의 컷도 기질 반응(익숙한 일 — familiar) */
    return own.cut ? { ...ch, cuts: ch.cuts.concat([own.cut]) } : { ...ch, own_note: own.note };
  }) };
}
function check(o, planFile) {
  try { return { ok: true, out: ledgerPy(o, 'check', planFile, '--fresh') }; }
  catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') }; }
}
/* 기록 참조 검증(2026-12-19 일상컷 반복 줄이기 1단계 — 삼국 · 원소 readGaps 꼴): 그림 저장소(--repos)를 못 읽으면 장부 view 가 0 칸을 주고 계획기는 쓴 기록 없이 조용히 짰다
   (덜 쓴 장소 · 자세 · 사건이 모두 처음부터 — 겹친다). 장부 · 예약 자리([1] — pkm-atelier-img-2)가 없거나 일상컷 기록 꼴(records/<폴더>/casualN-ui.json · records/casual-ledger.json)이 없으면,
   또는 읽을 수 있는 저장소가 하나도 없으면 멈춘다. 나머지 저장소가 빠진 것은 알리기만 한다(게임 코스프레 읽기와 같게). → { errs: 걸림 글(비면 통과), warn: 알림 } */
function readGaps(repos) {
  const list = [].concat(repos || []).filter(Boolean), fix = '그림 저장소(pkm-atelier-img ~ -6)를 코드 저장소 옆에 받고 git pull 한 뒤 --repos 없이 다시';
  if (!list.length) return { errs: ['일상컷 기록 — 읽을 그림 저장소가 없다 — ' + fix], warn: [] };
  const out = [];
  for (const r of list) {
    if (!fs.existsSync(r)) { out.push('일상컷 기록 — 그림 저장소 ' + r + ' 가 없다 — ' + fix); continue; }
    const rec = path.join(r, 'records');
    let ok = fs.existsSync(path.join(rec, 'casual-ledger.json')) || fs.existsSync(path.join(rec, 'casual-reservations'));
    if (!ok) { let ds = []; try { ds = fs.readdirSync(rec); } catch (e) { ds = []; }
      ok = ds.some(d => { try { return fs.readdirSync(path.join(rec, d)).some(f => /^casual\d+(-refill)?-ui\.json$/.test(f)); } catch (e) { return false; } }); }
    if (!ok) out.push('일상컷 기록 — ' + r + ' 에 일상컷 기록 꼴(records/<폴더>/casualN-ui.json · records/casual-ledger.json)이 하나도 없다(사본 · 요약 폴더?) — ' + fix);
  }
  const ledgerBad = list.length > 1 && out.some(m => m.includes(list[1] + ' '));
  return out.length === list.length || ledgerBad ? { errs: out, warn: [] } : { errs: [], warn: out };
}
function solve(o, S, cards) {
  const gaps = readGaps(o.repos);
  if (gaps.errs.length) throw new Error(gaps.errs.join('\n'));
  if (gaps.warn.length) console.error('알림 — ' + gaps.warn.join('\n알림 — '));
  const entries = view(o), look = lookCrowd(entries);
  o.readInfo = { repos: o.repos.map(r => path.basename(r)), entries: entries.length, cuts: entries.reduce((a, e) => a + (e.cuts || []).length, 0) };   /* 읽은 것 — 계획 파일에 남긴다 */
  const file = o.out || path.join(require('node:os').tmpdir(), 'casual-plan-' + process.pid + '.json');
  for (let attempt = 0; attempt < 40; attempt++) {
    /* 그 씨앗으로 짝을 못 찾아 계획기가 멈추면(드물다 — 장부가 바뀌면 고르는 길이 바뀐다) 장부 check 에 걸린 것처럼 다음 씨앗으로 */
    let plan, r;
    try { plan = planBatch(o, S, entries, look, cards, attempt); }
    catch (e) { if (!/^casual-plan/.test(e.message)) throw e; r = { ok: false, out: '  ✗ ' + e.message }; }
    if (plan) { fs.writeFileSync(file, JSON.stringify(plan, null, 1) + '\n'); r = check(o, file); }
    if (r.ok) return { plan, file, look, attempt, entries };
    if (attempt === 39) throw new Error('40번 정해도 장부 조건을 못 맞췄다:\n' + r.out);
  }
}

/* 계획기가 돌려준 까닭(lib 은 값만 준다)을 말로 */
function whyText(why) {
  const r = why.required || {};
  const req = r.all ? '필수 갈래 셋(역할극 · 수영복 · 란제리풍) 자리 ' + (r.slots || []).join('·') : r.slots && r.slots.length
    ? '필수 갈래 자리 ' + r.slots.join('·') + (r.two ? ' — 앞 넷이 모두 한 장이라 두 장' : '') + (r.prev ? ' (앞 캐릭터 ' + r.prev.join('·') + ')' : '')
    : '필수 갈래는 남은 컷에 있다';
  return req + (why.cosplay ? ' · 게임 코스프레 ' + why.cosplay.cut + '번' : why.situ ? ' · 상황 노출 ' + why.situ.cut + '번(옛 구성)' : '') + (why.low && why.low.length ? ' · 덜 쓴 장소 묶음 ' + why.low.join('·') : '');
}
/* 게임 코스프레 컷을 말로 — 게임 · 캐릭터(1회차 등장인물 많음은 「그리는 쪽이 고른다」) · 재단 · 회차 */
function cosplayLists() {
  const rd = f => fs.existsSync(path.join(ROOT, 'data', f)) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8')) : null;
  return cosplayLists.L !== undefined ? cosplayLists.L : (cosplayLists.L = rd('game-cosplay.json') ? GCM.withAnime(rd('game-cosplay.json'), rd('anime-cosplay.json')) : null);
}
function cosplayText(c) {
  const x = c.cosplay, L = cosplayLists();
  if (!x || !L) return '';
  const g = GCM.game(L, x.game) || {}, k = GCM.cut(L, x.cut) || {}, ch = GCM.charOf(L, x.game, x.character);
  return '       ' + (GCM.sourceOf(L, x) === 'anime' ? '애니 · 만화 코스프레 ' : '게임 코스프레 ') + (g.ko || x.game) + (GCM.isModest(L, x) ? ' · 수위 낮춤' : '') + (ch && ch.ko && x.character ? ' · ' + ch.ko : '') + ' · ' + (x.character ? x.character + (g.character_ko ? '(' + g.character_ko + ')' : '') : '캐릭터는 그리는 쪽이 고른다(이미 쓴 ' + ((x.used || []).length || '없음') + (x.used && x.used.length ? '명' : '') + ')') + ' · 재단 ' + (k.ko || x.cut) + ' · ' + (x.round || 1) + '회차' + (x.again ? ' · 2회차 몫 ' + x.again.character + ' · ' + ((GCM.cut(L, x.again.cut) || {}).ko || x.again.cut) : '');
}

/* 옷 색을 말로 — 묶음 · 구체 색(2026-11-16, 색 고정 옷은 묶음만) */
function shadeText(c) {
  const S = shadeText.S || (shadeText.S = spec()), g = (S.OUTFIT_COLORS || []).find(x => x.key === c.ocolor), sh = g && (g.shades || []).find(x => x.key === c.shade);
  return g ? g.ko + (sh ? ' — ' + sh.ko + ' (' + sh.en + ')' : '') : c.ocolor;
}
/* 버전2 컷을 말로 — 시대 · 장소 · 의상(옷) · 몸 자세 · 프레이밍 · 몸 방향 · 손 · 소품 동작(역할) */
function v2Text(c) {
  global.window = global.window || global; require(path.join(ROOT, 'lib', 'casual-tree-v2.js'));
  const C2 = globalThis.AtelierCasualTreeV2, t = C2.make(TREE2, TREE), by = (list, k) => (list || []).find(x => x.key === k) || {};
  const f = by(TREE.outfits, c.ofam), it = by(f.items, c.item), u = C2.use(t, c.use);
  return [by(TREE.eras, c.era).ko, (C2.place(t, c.place) || {}).ko, (f.ko || c.ofam) + (it.ko ? '(' + it.ko + ')' : ''), (C2.posture(t, c.posture) || {}).ko, c.frame,
    by(t.v2.body, c.body).ko + '·' + by(t.v2.head, c.head).ko, '손 ' + [c.right || 'AUTO', c.left || 'AUTO'].join('/'), u ? (u.role_ko ? u.role_ko + ' · ' : '') + u.ko : ''].filter(Boolean).join(' · ');
}
/* 길을 말로 — 시대 · 장소 · 하는 일 · 의상 계열(옷). 옛 칸은 갈래/예시도 */
function pathText(c) {
  if (c.treeV === 2) return v2Text(c);
  const q = P.pathOf(TREE, c), by = (list, k) => (list || []).find(x => x.key === k) || {};
  const f = by(TREE.outfits, q.ofam), it = by(f.items, q.item);
  return [by(TREE.eras, q.era).ko, by(TREE.places, q.place).ko, by(TREE.activities, q.act).ko, (f.ko || q.ofam) + (it.ko ? '(' + it.ko + ')' : '')].join(' · ') +
    (c.place ? '' : ' [옛 칸 ' + c.cat + '/' + c.ex + ']');
}
function show(o, res) {
  const lines = [];
  lines.push('일상컷 계획 — 세션 ' + res.plan.session + ' · 장부 ' + res.entries.length + '칸' +
    (res.look ? ' · 생김새 색인 ' + res.look.cuts + '컷(' + res.look.built + ')' : ' · 생김새 색인 없음') + (res.attempt ? ' · 다시 정한 횟수 ' + res.attempt : ''));
  for (const ch of res.plan.characters) {
    lines.push('', '■ ' + ch.card + ' (' + ch.species + ')' + (ch.refill ? ' — 빈 컷 다시 채우기' : '') + (ch.own_only ? ' — 캐릭터만의 컷만(--own)' : ' · ' + whyText(ch.why)));
    if (ch.own_note) lines.push('  ' + ch.own_note);
    for (const c of ch.cuts) {
      if (c.own) {   /* 캐릭터만의 컷 — 글 칸(장소 · 장면 · 의상 · 도구)은 표에서 온다. 주소에는 own 과 단계만 실리고 생성기가 표를 다시 읽는다 */
        lines.push('  ' + c.cut + '번 ◆ 캐릭터만의 컷 — ' + c.job_ko + ' · 노출 ' + c.axes.skin_exposure + ' · ' + c.preset + (c.ownProp ? ' · 도구 ' + c.use : ''));
        lines.push('       ' + GENERATOR + '?' + P.generatorQuery(ch.card, c));
        continue;
      }
      if (c.kept) { lines.push('  ' + c.cut + '번 등록됨 — ' + pathText(c)); continue; }
      /* 사건(2026-11-29 — 계획 컷의 event · 자유 장면의 evkind, 표 data/casual-tree-v2.json events · event_kinds) */
      const evRow = c.event && (TREE2.events || []).find(r => r.key === c.event), kdRow = c.evkind && (TREE2.event_kinds || []).find(r => r.key === c.evkind);
      const evText = evRow ? ' · ◆ 사건 ' + evRow.ko : kdRow ? ' · ◆ 사건 종류 ' + kdRow.ko + '(맡은 쪽이 짓는다)' : '';
      if (c.treeV === 2) lines.push('  ' + c.cut + '번 ' + (P.isRequired(TREE, c) ? '★ ' : '') + pathText(c) + ' · 표정 ' + (c.expr || '—') + evText + ' [버전2]');
      else lines.push('  ' + c.cut + '번 ' + (P.isRequired(TREE, c) ? '★ ' : '') + pathText(c) + ' · 표정 ' + (c.expr || '—') + ' · 자세 ' + (c.pose || '하는 일대로') + ' · 방향 ' + c.orient + ' · 프레이밍 ' + c.frame + ' · 화각 ' + c.lens);
      if (c.cosplay) lines.push(cosplayText(c));
      if (c.reaction) lines.push('       기질 ' + c.reaction.sit + ' · ' + (c.reaction.lead === 'second' ? '둘째' : '기본') + ' — ' + c.reaction.ko);
      lines.push('       세부 강도 ' + ['overall_intensity', 'skin_exposure', 'action_level', 'source_influence', 'separates_preference'].map(k => c.axes[k]).join(' / ') +
        ' · 옷 ' + c.garments.join('+') + (c.ocolor ? ' · 옷 색 ' + shadeText(c) : '') + ' · 드러내기 ' + c.expose.join(', ') + ' · 장면 칸 첫머리 ' + c.lead);
      lines.push('       ' + GENERATOR + '?' + P.generatorQuery(ch.card, c));
      lines.push('       허브 ' + HUB + '&' + P.generatorQuery(ch.card, c));
    }
  }
  lines.push('', '계획 ' + res.file + ' — casual-ledger.py check 통과');
  lines.push('지시문 묶음: node tools/prompt-pack.cjs init <카드> --dir <작업 폴더> --plan <--out 으로 받은 계획 파일> → settings.json 을 채우고 build (IMAGE_RULES 3절 「지시문 묶음」)');
  if (res.plan.characters.some(ch => ch.cuts.some(c => c.own))) lines.push('캐릭터만의 컷(90번)은 묶음의 casual90 자리 — 채울 칸이 없다. 이 한 장만이면 build --dir <작업 폴더> --slot casual90 [--plan <새 계획>]');
  return lines.join('\n');
}

function reserve(o, S, cards) {
  const img2 = o.repos[1], rel = path.join('records', 'casual-reservations', o.session.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') + '.json');
  for (let round = 0; round < 4; round++) {
    const res = solve(o, S, cards);
    ledgerPy(o, 'reserve', res.file, '--fresh');
    if (!o.push) return res;
    git(img2, 'add', rel);
    git(img2, 'commit', '-q', '-m', 'Reserve casual plan ' + res.plan.characters.map(c => c.card).join(' ') + ' (' + o.session + ')');
    try { git(img2, 'push', '-q', 'origin', 'HEAD:main'); return res; }
    catch (e) {
      /* 밀렸다 — 남의 예약 파일만 들어왔을 것이다(세션별 파일). rebase 하고 그 예약까지 보고 다시 정한다 */
      git(img2, 'pull', '-q', '--rebase', 'origin', 'main');
      const again = check(o, res.file);
      if (again.ok) { git(img2, 'push', '-q', 'origin', 'HEAD:main'); return res; }
      process.stderr.write('다른 세션의 예약과 겹쳐 다시 정한다\n');
    }
  }
  throw new Error('네 번 push 가 밀렸다 — 잠시 뒤 다시');
}

/* ══ 옛 계획 다시 짜기(2026-11-16) — 아직 안 그린 옛 pick 칸의 cosplay 만 새 규칙으로(lib/casual-plan.js recosplayCuts). 계획 파일을 다시 쓰고, --reserve 면 예약도(check · 도장),
   --dir 이면 묶음의 그 자리 지시문도 다시 쓴다. 바꾼 칸 [{ card, cut, was, now }] 를 돌려준다 */
function readReservation(o) {
  const f = path.join(o.repos[1], 'records', 'casual-reservations', o.session.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') + '.json');
  if (!fs.existsSync(f)) throw new Error('이 세션(' + o.session + ')의 예약 파일이 없다 — ' + f);
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  return { session: r.session || o.session, planner: 'tools/casual-plan.cjs --recosplay', characters: (r.characters || []).map(e => ({ card: e.card, species: e.species, refill: e.refill || undefined, cuts: e.cuts || [] })) };
}
function recosplay(o) {
  const plan = o.plan ? JSON.parse(fs.readFileSync(o.plan, 'utf8')) : readReservation(o);
  const gc = cosplayOf(o, []);
  if (!gc) throw new Error('data/game-cosplay.json 이 없다');
  const chars = (plan.characters || []).filter(ch => o.cards.includes(ch.card));
  for (const c of o.cards) if (!chars.some(ch => ch.card === c)) throw new Error(c + ' 가 계획에 없다');
  const target = (card, c) => P.isPickCut(gc.list, c) && !c.kept && !gc.drawn[myKey(card, c.cut)];
  /* 이 계획의 다른 칸 가운데 캐릭터가 찬 것도 쓴 것(같은 카드의 예약은 cosplayOf 가 뺐다) */
  for (const ch of chars) batchCosplay(gc, ch.card, ch.cuts.filter(c => c.cosplay && !target(ch.card, c) && String(c.cosplay.character || '').trim()));
  const changed = [];
  for (const ch of chars) {
    const r = P.recosplayCuts({ tree: TREE, cosplay: gc, card: ch.card, cuts: ch.cuts, done: c => !target(ch.card, c), seed: [o.seed || o.session || plan.session || 'recosplay', ch.card].join('|') });
    ch.cuts = r.cuts;
    for (const x of r.changed) { changed.push(Object.assign({ card: ch.card }, x)); gc.used.push(Object.assign({}, x.now, { family: PKM, card: ch.card, world: '', no: x.cut })); }
  }
  if (!changed.length) return { plan, changed, file: o.plan || o.out };
  plan.recosplay = (plan.recosplay || []).concat([{ at: new Date().toISOString(), cuts: changed.map(x => ({ card: x.card, cut: x.cut, was: x.was, now: x.now })) }]);
  const file = o.plan || o.out, tmpFile = file + '.recosplay-tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(plan, null, 1) + '\n');
  try {
    if (o.reserve) {   /* 예약도 새 cosplay 로 — check 를 다시 거친다(도장). 걸리면 아무것도 안 쓴다 */
      if (!plan.session) throw new Error('계획에 session 이 없다 — 예약을 다시 적을 수 없다');
      ledgerPy(o, 'reserve', tmpFile, '--fresh');
      if (o.push) {
        const img2 = o.repos[1], rel = path.join('records', 'casual-reservations', String(plan.session).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') + '.json');
        git(img2, 'add', rel); git(img2, 'commit', '-q', '-m', 'Recosplay casual plan ' + chars.map(c => c.card).join(' ') + ' (' + plan.session + ')');
        try { git(img2, 'push', '-q', 'origin', 'HEAD:main'); } catch (e) { git(img2, 'pull', '-q', '--rebase', 'origin', 'main'); git(img2, 'push', '-q', 'origin', 'HEAD:main'); }
      }
    }
    fs.renameSync(tmpFile, file);
  } finally { if (fs.existsSync(tmpFile)) fs.rmSync(tmpFile); }
  if (o.dir) for (const x of changed) fs.rmSync(path.join(o.dir, 'casual' + x.cut + '-again-prompt.txt'), { force: true });   /* 옛 pick 칸의 2회차 몫 — 새 칸엔 없다 */
  if (o.dir) for (const x of changed) cp.execFileSync('node', [path.join(ROOT, 'tools', 'prompt-pack.cjs'), 'build', '--dir', o.dir, '--slot', 'casual' + x.cut, '--plan', path.resolve(file)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return { plan, changed, file };
}
function recosplayShow(o, res) {
  if (!res.changed.length) return '다시 짤 칸이 없다 — ' + o.cards.join(' · ') + ' 의 계획에 아직 안 그린 옛 pick 칸(등장인물 많은 게임 · 캐릭터 빈 칸)이 없다';
  return ['게임 코스프레 다시 짜기 — ' + res.file].concat(res.changed.map(x => '  ' + x.card + ' ' + x.cut + '번 ' + x.was.game + ' · (그리는 쪽이 고름) · ' + x.was.cut + ' → ' + x.now.game + ' · ' + x.now.character + ' · ' + x.now.cut + ' · ' + x.now.round + '회차'),
    [o.reserve ? '예약도 다시 적었다' + (o.push ? '(push)' : ' — 그 파일만 commit · push') : '예약은 그대로 — 예약도 바꾸려면 --reserve --push', o.dir ? '묶음 ' + o.dir + ' 의 ' + res.changed.map(x => 'casual' + x.cut).join(' · ') + ' 지시문을 다시 썼다' : '지시문: node tools/prompt-pack.cjs build --dir <묶음 폴더> --slot casual<번호> --plan ' + res.file]).join('\n');
}
/* 다시 짜기 대상 — 그림 저장소에서 「계획은 있는데 아직 안 그린 pick 칸」(세 공방). 바꾸지 않고 찍기만 */
function recosplayList(o) {
  const gc = cosplayOf(o, []);
  return gc ? gc.pending.map(p => ({ family: p.family, card: p.card, world: p.world, no: p.no, game: p.game, cut: p.cut, file: p.repo + '/' + p.file })) : [];
}

if (require.main === module) {
  try {
    const o = args(process.argv.slice(2)), S = spec();
    if (o.recosplayList) {
      const rows = recosplayList(o);
      process.stdout.write(o.json ? JSON.stringify(rows, null, 1) + '\n' : (rows.length ? rows.map(r => r.family + ' · ' + r.card + (r.world ? ' · ' + r.world : '') + ' · ' + r.no + '번 · ' + r.game + ' · ' + r.cut + ' (' + r.file + ')').join('\n') : '아직 안 그린 pick 칸이 없다(받아 둔 그림 저장소에서)') + '\n');
      process.exit(0);
    }
    const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'card.json'), 'utf8')).cards.character;
    for (const c of o.cards) if (!cards.some(x => x.name === c)) throw new Error('그런 카드가 없다: ' + c);
    if (!o.noPull) for (const r of o.repos) {
      if (r === o.repos[1] && git(r, 'status', '--porcelain').trim()) throw new Error(r + ' 에 커밋 안 한 변경이 있다 — 정리한 뒤 다시');
      git(r, 'pull', '-q', '--rebase', 'origin', 'main');
    }
    if (o.recosplay) { process.stdout.write(recosplayShow(o, recosplay(o)) + '\n'); process.exit(0); }
    o.often = o.reposGiven ? [] : freeOften();   /* 공방 안 자주 쓴 것(2026-12-03) — 색인은 기본 그림 저장소 여섯의 것이라 --repos 를 바꾸면(검사) 안 읽는다 */
    const res = o.reserve ? reserve(o, S, cards) : solve(o, S, cards);
    process.stdout.write((o.json ? JSON.stringify(res.plan, null, 1) : show(o, res) + (o.reserve ? '\n예약 ' + (o.push ? '— push 했다. 이제 생성한다' : '— 그림 저장소에 그 파일만 commit·push 한 뒤 생성한다') : o.ownOnly ? '\n(캐릭터만의 컷은 예약이 없다 — 90번은 장부에 안 센다)' : '\n(예약 안 함 — --reserve --push 로 적는다)')) + '\n');
  } catch (e) { process.stderr.write('✗ ' + e.message + '\n'); process.exit(1); }
}
module.exports = { VARIETY, readGaps, reposeEvents, temperCuts, TM, TREE2, freeScenes, oftenMotifs, freeOften, OFTEN_N, OFTEN_MIN, OFTEN_MAX, args, planBatch, lookCrowd, show, pathText, ownStep, ownDone, cosplayOf, shadeOf, recosplay, recosplayList, subjectOf };
