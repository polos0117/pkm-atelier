#!/usr/bin/env node
/* 지시문 묶음 — 브라우저 없이 생성기와 같은 지시문·저장값을 파일로(2026-10-29, 사용자 「브라우저에서 하라고 시켰는데 파일로 정리해서 읽게 하는게 더 좋을거 같아」).
   생성기 화면이 쓰는 상태 코드(lib/prompt-state.js)와 조립부(lib/prompt-anthro.js · lib/prompt-lifestyle.js)를 그대로 불러
   한 캐릭터 아홉 자리(IMAGE_RULES 3절 표)의 지시문(<자리>-prompt.txt)과 생성기 저장값(<자리>-ui.json — 화면의 storage 와 같은 꼴)을 쓴다.
   글자 하나 다르지 않은지는 tests/prompt-pack-screen.cjs 가 실제 생성기 화면과 견준다.

   2026-11-07 여덟 자리(사용자 「gpt 생성룰을 이제 지금 화풍(애니광택)으로 해서 경장1장만 만들자」 · 「필수3 코스튬1 자유3」):
     경장 ① 한 장 + 일상컷 아홉 장(2026-11-09 — 필수 셋 · 코스튬 · 상황 노출 · 자유 넷), 화풍 기본 anime_25d_gloss_r2(생성기 기본 S.DEFAULT_STYLE 과 같다 — 2026-11-29 기본 화풍 2판, 그 전 anime_25d_gloss 2026-11-08). ① 의 메카 큰 실루엣 · 타입 표현은 init 이 정해 settings 에 적는다(아래 mecha).
     2026-11-15 일상 열 장의 상황 노출 자리가 게임 코스프레(계획의 cosplay). 2026-11-16 부터 등장인물 많은 게임도 계획기가 캐릭터를 정한다(assigned) — 그대로 그린다.
     옛 계획의 1회차 pick 칸만 Outfit 줄 「…」 을 그리는 쪽이 채우고, 2회차 몫이 있으면 <자리>-again-prompt.txt 를 같이 쓴다. 자리 · version 은 그대로.
     settings.version 5 가 열두 자리(경장 + 일상 열한 — 2026-11-30 보통 계획 장면 한 장 더), version 4 는 열한 자리(경장 + 일상 열 — 2026-11-11 갈래 · 상황 자유 한 장 더 · 11-30 까지 짠 열 장 계획), version 3 은 열 자리(경장 + 일상 아홉 — 11-11 까지 만든 묶음), version 2 는 여덟 자리(일상 일곱 — 11-08 까지 만든 묶음), version 1(예전 · --legacy)은 아홉 자리 그대로 build 한다.

   node tools/prompt-pack.cjs init <카드> --dir <작업 폴더> [--style <화풍 키>] [--plan PLAN.json] [--legacy] [--repos <그림 저장소> …]
     작업 폴더에 settings.json(고칠 수 있는 칸만)을 만든다 — 이미 있으면 덮지 않고 멈춘다.
     --plan 은 일상컷 계획기(tools/casual-plan.cjs --out)의 계획 파일. 일상 컷의 선택값은 계획에서만 온다(settings 에 안 쓴다).
     mecha — 그 종의 타입 추천 안에서 최근 열 명의 ①(그림 저장소 records/<폴더>/light-ui.json)이 안 쓴 큰 실루엣 하나 + 타입 표현 자동
       (손 + 몸 하나 + 주변 하나, 두 타입 종은 섞는다 — lib/concept-mecha.js choose). 부위 부품은 비운다(원작 입는 법 WEAR 가 부위를 쥔다).
       mecha_auto 는 정한 값 그대로(build 는 안 읽는다) — mecha 를 바꾸면 mecha_why 에 사유를 쓴다.
   node tools/prompt-pack.cjs build --dir <작업 폴더> [--slot <자리>] [--plan <계획 파일 — settings.plan 대신>]
     settings.json 을 읽어 지시문·저장값·차례표(INDEX.md)를 쓴다. 틀린 칸(없는 열쇠·표에 없는 값·사유 없는 직접 입력·계획에 없는 컷)이 있으면
     아무것도 쓰지 않고 1 로 끝난다. 다시 돌리면 같은 글이 나온다(만든 때 줄만 다르다).
   node tools/prompt-pack.cjs submitted --dir <작업 폴더> --slot <자리> --file <image_gen 에 넘긴 글 그대로>
     실제로 넘긴 글을 <자리>-submitted.txt 로 남기고 <자리>-prompt.txt 와 견준다(끝 공백만 무시). 결과는 submitted.json 에 자리마다 쌓는다.
     같으면 0, 다르면 1 — 빠진 줄·더해진 줄·화풍 줄(STYLE)이 남았는지를 찍는다. 2026-11-03 사용자 「문구를 받아들이는 모델 성능이 바뀐게 아닌가」 —
     세션이 지시문을 고쳐 쓰고 넘기는지 확인할 길이 없었다(기록엔 prompt.txt 의 sha 만 있었다).

   자리마다 고정인 것(출력·인물 기준·장갑 폼·폭주 기준 장갑·첨부)은 도구가 정한다 — settings 에 없다. 고칠 수 있는 칸:
     light               motifs · formOverride · headFeature · faceDesignOn · params(외형) · scene(장면 칸 — 비워 두는 것이 기본) · mecha · mecha_why(여덟 자리만)
                         · mecha_alt · mecha_alt_why(2026-11-29 — 우리 2안의 큰 실루엣, 2안이 있는 종만. build 가 light-prompt2.txt · light-ui2.json 도 쓴다 — 세계컷 여섯 장 3 · 4번)
     heavy · mobility    motifs · formOverride · scene
     *_overdrive         motifs · formOverride · custom(추가 연출 요청 — 생성기도 폭주엔 이 칸만 보인다)
     casual1~7(아홉 자리는 1~3)  scene · outfit · camera · custom(직접 입력) 과 why(칸마다 사유 — IMAGE_RULES 3절 4)
     casual90            (없다) 캐릭터만의 컷 — 계획의 90번 컷 + 표 data/casual-own.json. 계획에 90번이 없으면 건너뛴다. 이 한 장만: build --dir <작업 폴더> --slot casual90 [--plan <새 계획>]
   일상 칸 옆 guide 에는 고른 길의 트리 문장(한글 이름·영어 문장·장소 묶음·자세 계열·의상 안내)과 옷 종류·드러내기·첫머리가 있고, INDEX.md 에도 컷마다 표로 찍는다.
   버전2 계획 컷(cut.treeV === 2 — 계획기 --v2, docs/CASUAL_TREE_V2.md)은 버전2 칸 그대로 잠그고 지시문도 버전2. 버전2 컷엔 자유 카메라 글이 없다
   (camera 는 카메라 높이 칸이다 — 조명 · 분위기는 custom 에). 버전1 계획 컷은 지금까지와 같다 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process'), crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
global.window = global;
for (const f of ['prompt-spec', 'casual-tree', 'casual-tree-v2', 'temper', 'prompt-anthro', 'prompt-lifestyle', 'game-cosplay', 'casual-plan', 'prompt-state', 'concept-mecha']) require(path.join(ROOT, 'lib', f + '.js'));
const CML = window.AtelierConceptMecha;
const S = window.AtelierSpec, CT = window.AtelierCasualTree, C2 = window.AtelierCasualTreeV2, P = window.AtelierPrompt, L = window.AtelierLifestyle, CP = window.AtelierCasualPlan, ST = window.AtelierPromptState, GCM = window.AtelierGameCosplay;
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
/* 비슷한 등록 ①(세계컷 GPT 설계안 3단계, 2026-11-18) — 임의 설계 주문에 「이것들과도 다르게」. 그림 저장소 기록이 없으면 얼굴 설계표만으로 */
const NEAR = (name, card) => { try { return require('./design-near.cjs').near(name, { sil: ((((card || {}).mecha || {}).set) || {}).silhouette || '' }); } catch (e) { return []; } };

/* 아홉 자리(예전 — settings.version 1) */
const NINE = {
  light: { n: '①', mode: 'action', form: 'light', identityMode: 'create', baseForm: 'light', attach: [], fields: ['motifs', 'formOverride', 'headFeature', 'faceDesignOn', 'params', 'scene', 'exposure', 'exposure_why'] },
  heavy: { n: '②', mode: 'action', form: 'heavy', identityMode: 'reference', baseForm: 'light', attach: ['light'], fields: ['motifs', 'formOverride', 'scene', 'exposure', 'exposure_why'] },
  mobility: { n: '③', mode: 'action', form: 'mobility', identityMode: 'reference', baseForm: 'light', attach: ['light'], fields: ['motifs', 'formOverride', 'scene', 'exposure', 'exposure_why'] },
  light_overdrive: { n: '④', mode: 'action', form: 'overdrive', identityMode: 'reference', baseForm: 'light', attach: ['light'], fields: ['motifs', 'formOverride', 'custom'] },
  heavy_overdrive: { n: '⑤', mode: 'action', form: 'overdrive', identityMode: 'reference', baseForm: 'heavy', attach: ['heavy', 'light?'], fields: ['motifs', 'formOverride', 'custom'] },
  mobility_overdrive: { n: '⑥', mode: 'action', form: 'overdrive', identityMode: 'reference', baseForm: 'mobility', attach: ['mobility', 'light?'], fields: ['motifs', 'formOverride', 'custom'] },
  casual1: { n: '⑦', mode: 'casual', cut: 1, attach: ['light'], fields: ['scene', 'outfit', 'camera', 'custom', 'why', 'exposure', 'exposure_why'] },
  casual2: { n: '⑧', mode: 'casual', cut: 2, attach: ['light'], fields: ['scene', 'outfit', 'camera', 'custom', 'why', 'exposure', 'exposure_why'] },
  casual3: { n: '⑨', mode: 'casual', cut: 3, attach: ['light'], fields: ['scene', 'outfit', 'camera', 'custom', 'why', 'exposure', 'exposure_why'] }
};
/* 여덟 자리(2026-11-07 — settings.version 2) — 경장 ① + 일상 일곱. 2026-11-08 까지 만든 묶음 */
/* mecha_alt · mecha_alt_why(2026-11-29 세계컷 여섯 장) — 우리 2안의 큰 실루엣(1안 mecha 옆 칸 — 2안이 있는 종만, init 이 정한다. 비우면 build 가 같은 규칙으로 정한다) */
const SLOTS7 = { light: Object.assign({}, NINE.light, { fields: NINE.light.fields.concat(['mecha', 'mecha_why', 'mecha_alt', 'mecha_alt_why']) }) };
['②', '③', '④', '⑤', '⑥', '⑦', '⑧'].forEach((n, i) => { SLOTS7['casual' + (i + 1)] = { n, mode: 'casual', cut: i + 1, attach: ['light'], fields: ['scene', 'outfit', 'camera', 'custom', 'why', 'exposure', 'exposure_why'] }; });
/* 열 자리(2026-11-09 — settings.version 3, IMAGE_RULES 3절 표) — 경장 ① + 일상 아홉(사용자 「일상컷 룰에 '상황으로 만들기'를 필수로 넣어주고, 거기는 일상컷 생성 수를 9장으로」).
   일상 칸 situ — 비우면 계획 그대로, "none" 은 상황 노출 컷이 노출을 낮춰도 막혔을 때만 상황을 뺀다(exposure_why 필요) */
const SLOTS9 = { light: SLOTS7.light };
['②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'].forEach((n, i) => { SLOTS9['casual' + (i + 1)] = { n, mode: 'casual', cut: i + 1, attach: ['light'], fields: ['scene', 'outfit', 'camera', 'custom', 'why', 'exposure', 'exposure_why', 'situ'] }; });
/* 열한 자리(2026-11-11 — settings.version 4) — 경장 ① + 일상 열(아홉 + 갈래 · 상황 자유 한 장, 사용자 「gpt 담당 자유컷 1장더 추가해서 필수갈래랑 상황노출을 묶어서 우리쪽에 없는 목록으로 그리라고 넣어줘. 그러면 이제 일상컷 10장씩」) */
/* 캐릭터만의 컷(2026-11-13, IMAGE_RULES 3절 「캐릭터만의 컷」) — casual90 자리. 채울 칸이 없다: 글 칸(장소 · 장면 · 의상 · 도구)은 표 data/casual-own.json 에서,
   자세 · 구도는 계획의 90번 컷에서 온다. 계획에 90번이 없으면(표에 내용이 없는 카드 · 이미 그린 카드) 이 자리는 조용히 건너뛴다.
   노출 단계를 내릴 때는 settings 가 아니라 계획기로(casual-plan.cjs <카드> --own --own-level moderate) 다시 지어 build --slot casual90 --plan <새 계획> */
const SLOTS = Object.assign({}, SLOTS9, { casual10: Object.assign({}, SLOTS9.casual9, { n: '⑪', cut: 10 }), casual90: { n: '◆', mode: 'casual', cut: 90, own: true, attach: ['light'], fields: [] } });
/* 열두 자리(2026-11-30 — settings.version 5) — 경장 ① + 일상 열한(열 + 보통 계획 장면 한 장, 사용자 「최대 생성 이미지수를 한장씩 더 만드는걸로 할까?」) + 캐릭터만의 컷.
   init 은 계획의 그 카드가 열 장(열 장 때 짠 계획 · 열 장 예약의 --keep · 열 장 다시 채우기)이면 version 4 그대로 */
const SLOTS11 = Object.assign({}, SLOTS9, { casual10: SLOTS.casual10, casual11: Object.assign({}, SLOTS9.casual9, { n: '⑫', cut: 11 }), casual90: SLOTS.casual90 });
const OWN_TEXT = ['placeText', 'scene', 'outfit', 'ownProp'];
const slotsOf = set => (set && set.version >= 5 ? SLOTS11 : set && set.version === 4 ? SLOTS : set && set.version === 3 ? SLOTS9 : set && set.version === 2 ? SLOTS7 : NINE);
const PACK_STYLE = S.DEFAULT_STYLE, LEGACY_STYLE = 'glossy_promo';   /* 여덟 자리의 기본 화풍 = 생성기 화면의 기본(S.DEFAULT_STYLE — 2026-11-29 부터 anime_25d_gloss_r2) · 아홉 자리(--legacy)는 그때 기본 */
const MECHA_RECENT = 10;
const ACTION_SCENE = ['expr', 'pose', 'orient', 'frame', 'lens', 'aspect', 'camera', 'scene', 'outfit', 'custom', 'action'];
const CASUAL_TEXT = ['scene', 'outfit', 'camera', 'custom'];
const CASUAL_TEXT_V2 = ['scene', 'outfit', 'custom'];
const keys = rows => rows.map(r => Array.isArray(r) ? r[0] : r.key).filter(v => v && v !== '__custom__');

function args(argv) {
  const o = { cmd: argv[0], card: '', dir: '', style: '', plan: '', slot: '', file: '', legacy: false,
    repos: ['pkm-atelier-img', 'pkm-atelier-img-2', 'pkm-atelier-img-3', 'pkm-atelier-img-4', 'pkm-atelier-img-5', 'pkm-atelier-img-6'].map(n => path.join(ROOT, '..', n)) };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--legacy') o.legacy = true;
    else if (a === '--repos') { o.repos = []; while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) o.repos.push(argv[++i]); }
    else if (a === '--dir') o.dir = argv[++i]; else if (a === '--style') o.style = argv[++i]; else if (a === '--plan') o.plan = argv[++i];
    else if (a === '--slot') o.slot = argv[++i]; else if (a === '--file') o.file = argv[++i]; else if (!a.startsWith('--') && !o.card) o.card = a;
    else throw new Error('모르는 인자: ' + a);
  }
  return o;
}
function data() {
  const cards = read('card.json').cards.character, tree = read('casual-tree.json'), tree2 = read('casual-tree-v2.json');
  const opt = f => { try { return read(f); } catch (e) { return null; } };
  const cosplay = GCM.withAnime(opt('game-cosplay.json'), opt('anime-cosplay.json'));   /* 게임 코스프레 목록(2026-11-15) + 애니 · 만화 목록(2026-12-01 — anime 칸, lib/game-cosplay.js withAnime) */
  /* PKM_FACE_DESIGN — 설계표를 다른 파일에서(검사가 고른 안 pick 을 시험할 때 — 저장소 자료를 고치지 않게) */
  const fd = process.env.PKM_FACE_DESIGN ? JSON.parse(fs.readFileSync(process.env.PKM_FACE_DESIGN, 'utf8')) : opt('face-design.json');
  return { cards, tree, tree2, cosplay, v2: { C2, tree2, own: opt('casual-own.json'), cosplay }, appearance: (opt('source-appearance.json') || {}).entries || null, faces: (fd || {}).faces || null, concept: opt('concept-mecha.json'),
    img: (opt('img.json') || {}).img || {} };   /* 그림이 있는 종(어느 판 · 화풍이든) — 1안 실루엣 잠금(2026-11-29) */
}
/* 화면과 같은 몫 — 원작 외형은 없으면 undefined, 얼굴 설계는 없으면 null(lib/prompt-ui.js App) */
const extras = (d, c) => ({ appearance: d.appearance ? d.appearance[String(c.no)] : undefined, face: d.faces ? d.faces[String(c.no)] || null : null });
const cardOf = (d, name) => d.cards.find(c => c.name === name);
/* 메카 조립부(lib/concept-mecha.js) — 자동 초안 종도 생성기와 같은 자료로 */
function cmOf(d) {
  if (!d.concept || !window.AtelierConceptMecha) return null;
  const byName = {}; d.cards.forEach(c => { byName[c.name] = c; });
  return window.AtelierConceptMecha.make(d.concept, { faces: d.faces || {}, appearance: d.appearance || {}, cards: byName, P });
}
/* 최근 ① 의 큰 실루엣 — 그림 저장소 records/<폴더>/light-ui.json 의 생성기 저장값(mecha). 폴더 끝 날짜(YYYYMMDD) 차례, 없는 저장소는 건너뛴다 */
function recentSilhouettes(repos, except) {
  const got = [];
  for (const r of repos || []) {
    const base = path.join(r, 'records');
    let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { continue; }
    for (const dname of dirs) {
      const f = path.join(base, dname, 'light-ui.json');
      let ui; try { ui = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { continue; }
      const cards = ((ui.storage || {}).cards) || {};
      for (const [name, st] of Object.entries(cards)) {
        const sil = st && st.mecha && st.mecha.set && st.mecha.set.silhouette;
        if (sil && name !== except) got.push({ sil, at: (/(\d{8})$/.exec(dname) || [, '00000000'])[1] + '|' + dname });
      }
    }
  }
  return got.sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0).slice(-MECHA_RECENT).map(x => x.sil);
}
/* ① 체형 — 외형 칸 body type 에(직접 쓴 글). 2026-11-07 처음엔 메카 컨셉의 종별 체형 문장(통통은 한 단계 아래)이었고,
   같은 날 꼬부기 초안 4(흉부 은은하게 · 허리 가늘게 · 골반 크게 · 허벅지 위쪽만 약간)를 사용자 「이대로 고정해줘」 — 모든 종 같은 문장(S.CARD_FIGURE).
   2026-11-12 종별 체형(S.CARD_BODY — 슬림 근육형 · 아담한 풍만형, 아직 그림 없는 진화 가족)이 있으면 그 글(S.VOCAB_EN.body) */
/* 2026-11-16 그 다음은 설계표 종별 체형(face-design.json faces[번호].body — 그림 없는 진화 가족) */
function figureOf(d, c) { const k = (S.CARD_BODY || {})[c.name] || ((d.faces || {})[String(c.no)] || {}).body; return (k && S.VOCAB_EN && S.VOCAB_EN.body[k]) || S.CARD_FIGURE || ''; }
/* 우리 2안의 큰 실루엣(2026-11-29) — 그 종 타입 추천 안에서 1안 실루엣이 아닌 것(최근 ① 이 안 쓴 것 먼저), 종 이름 해시. 타입 표현은 1안 그대로 */
const fnv = t => { let h = 2166136261; t = String(t); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
/* 2026-11-29 세계컷 확장 — 추천은 타입마다 여섯, 2안 의상 디테일(설계표 alt.outfit_detail)과 맞는 실루엣만(맞는 것이 없으면 거르지 않는다) */
function altMecha(d, c, mecha, used) {
  const C = d.concept; if (!C) return null;
  const sil1 = ((mecha || {}).set || {}).silhouette || '', pref = [], det = (((faceRec(d, c) || {}).alt) || {}).outfit_detail || null;
  [c.element, c.element2].filter(Boolean).map(t => String(t).toLowerCase()).forEach(t => ((C.types[t] || {}).silhouette || []).forEach(k => { if (!pref.includes(k)) pref.push(k); }));
  const all = C.silhouettes.map(x => x.key).filter(k => k !== 'none');
  let pool = pref.filter(k => k !== sil1 && all.includes(k)); if (!pool.length) pool = all.filter(k => k !== sil1);
  if (det && CML.fits) { const ok = pool.filter(k => CML.fits(C, k, det)); if (ok.length) pool = ok; }
  const fresh = pool.filter(k => !(used || []).includes(k)); if (fresh.length) pool = fresh;
  return { set: { silhouette: pool[fnv(c.name + '|alt') % pool.length] }, fx: ((mecha || {}).fx || []).map(x => ({ key: x.key, type: x.type })) };
}
/* GPT 설계 주문 · 검사의 덤(lib/prompt-anthro.js buildFree · freeFillErrors 의 x) — 우리 2안 지시문 · 그 종의 색(머리색 칸 목록) */
const freeExtra = (d, c, alt) => ({ alt: alt ? { text: alt.text, st: alt.st } : null, colours: { sourceAppearance: d.appearance ? d.appearance[String(c.no)] : undefined, cardColor: c.color || '', series: [c.element, c.element2].filter(Boolean).join(' / ') } });
/* 그 종의 설계(얼굴 설계표 한 줄)와 2안 체형 글 */
const faceRec = (d, c) => (d.faces || {})[String(c.no)] || null;
const hasAlt = (d, c) => !!(faceRec(d, c) || {}).alt;
function figureOf2(d, c) { const a = (faceRec(d, c) || {}).alt || {}; return (a.body && S.VOCAB_EN.body[a.body]) || figureOf(d, c); }
function autoMecha(d, c, used) {
  const CM = cmOf(d);
  if (!CM) return null;
  /* 1안 잠금(2026-11-29) — 그림이 있는 종은 넓히기 전 추천(앞 셋 · 옛 실루엣)에서, 그림 없는 종은 설계표 의상 디테일(outfit_detail)과 맞는 실루엣에서 */
  const lock = !!(d.img || {})[c.name], det = !lock && (faceRec(d, c) || {}).outfit_detail || null;
  const r = CM.choose(c.name, Object.assign({ mix: true, strict: false }, lock ? { lock: true } : {}, det ? { detail: det } : {}), used || []);
  return { set: { silhouette: r.ch.silhouette }, fx: r.ch.fx.map(x => ({ key: x.key, type: x.type })) };
}
const fileName = (card, style, slot) => card + (slot.startsWith('casual') ? '' : '_' + slot) + '_' + style + '_f' + (slot.startsWith('casual') ? '_' + slot : '') + '.webp';   // tools/image-runner.py filename

/* 계획 파일에서 그 카드의 컷 — 생성기 주소와 같은 길(generatorQuery → fromQuery)로 넘긴다 */
function planCut(plan, card, n) {
  const ch = (plan.characters || []).find(x => x.card === card);
  const cut = ch && (ch.cuts || []).find(c => c.cut === n);
  if (!cut) return null;
  if (cut.treeV === 2) return { cut, v2: true };
  return { cut, raw: new URLSearchParams(CP.generatorQuery(card, cut)).get('casual') };
}

/* 쓰는 사람이 볼 것 — 고른 길의 트리 문장(data/casual-tree.json — 지시문의 Place·Activity·Outfit 줄이 이 영어 그대로)과
   계획의 옷 종류·드러내는 방식·장면 칸 첫머리. 장면·옷 칸은 이 문장을 되풀이하거나 다르게 쓰지 않는다(IMAGE_RULES 3절 3·5). build 는 읽지 않는다 */
/* 버전2 컷의 안내 — 장소 · 역할 · 소품 동작 · 몸 자세 · 구도 · 손 · 의상(지시문의 Place · Role · PROP · POSTURE 줄이 이 영어 그대로) */
function guideOfV2(d, cut) {
  const t = C2.make(d.tree2, d.tree), by = (list, k) => (list || []).find(r => r.key === k);
  const row = (x, extra) => x ? Object.assign({ key: x.key, ko: x.ko, en: x.en }, extra || {}) : null;
  const p = C2.place(t, cut.place), u = C2.use(t, cut.use), pr = u && C2.prop(t, u.prop), f = C2.family(t, cut.ofam), it = cut.item ? C2.item(t, cut.ofam, cut.item) : null;
  return {
    tree: 2, path: [cut.era, cut.place, cut.ofam, cut.item, cut.posture, cut.frame, cut.use].filter(Boolean).join(' / '),
    v2: { era: row(CT.era(d.tree, cut.era)), place: row(p), role: u && u.role ? { ko: u.role_ko, en: u.role } : null, use: u ? { key: u.key, ko: u.ko, en: u.en.replace('{prop}', pr ? pr.en : ''), prop: pr ? pr.ko : '' } : null,
      ofam: row(f, f && f.guide ? { guide: f.guide } : {}), item: it ? row(it) : { key: '', ko: '자동 — 계열 안에서 장면에 맞게', en: '' },
      posture: row(C2.posture(t, cut.posture)), frame: cut.frame, body: row(by(t.v2.body, cut.body)), hands: [cut.right || 'AUTO', cut.left || 'AUTO'].join(' · ') },
    garments: cut.garments || [], expose: cut.expose || [], lead: cut.lead || '', color: colorGuide(cut), situ: situGuide(cut), free: freeGuide(cut), cosplay: cosplayGuide(d, cut)
  };
}
/* 게임 코스프레(2026-11-15) — 계획의 cosplay. kind: fixed(주인공 하나) · assigned(등장인물 많은 게임 1회차 — 계획기가 정한 캐릭터, 2026-11-16) · again(2회차) ·
   pick(옛 계획의 1회차 — 캐릭터 빈 칸, 그리는 쪽이 고른다. 새 계획엔 없다) */
function cosplayGuide(d, cut) {
  const x = cut.cosplay, L = d.cosplay;
  if (!x || !L) return null;
  const g = GCM.game(L, x.game), c = GCM.cut(L, x.cut);
  if (!g || !c) return null;
  const pick = g.many && !x.character, ch = GCM.charOf(L, x.game, x.character);
  return { source: GCM.sourceOf(L, x), modest: GCM.isModest(L, x), game: g.key, game_ko: g.ko, game_en: g.en, character: x.character || '', character_ko: g.many ? (ch && ch.ko) || '' : g.character_ko, cut: c.key, cut_ko: c.ko, round: x.round || 1, ...(x.outfit ? { outfit: x.outfit } : {}),
    kind: pick ? 'pick' : !g.many ? 'fixed' : x.round === 2 ? 'again' : 'assigned', used: x.used || [], text: GCM.cosplayText(L, x, c.key),
    again: x.again || null,
    note: pick ? '옛 계획의 1회차 pick 칸(2026-11-16 전에 짠 계획) — 되면 먼저 계획기로 다시 짠다: node tools/casual-plan.cjs <카드> --recosplay --plan <계획 파일> --dir <이 폴더> --reserve --push. 그대로 그리면 Outfit 줄 맨 앞 「…」 에 이미 쓴 캐릭터가 아닌 그 게임의 캐릭터 이름 + 그 의상의 알아볼 색 · 조각 + 괄호 안 재단 글을 써 넣는다(괄호 주문은 지운다). 더 없으면 ' + (x.again ? '같은 자리의 <자리>-again-prompt.txt(2회차 — ' + x.again.character + ' · ' + x.again.cut + ')를 그린다' : '그리지 말고 알린다 → 계획기 --cosplay-full ' + g.key) : '그대로 그린다' };
}
const cosplayLine = g => g ? (g.source === 'anime' ? ' · 애니 · 만화 코스프레 ' : ' · 게임 코스프레 ') + g.game_ko + (g.modest ? '(수위 낮춤)' : '') + ' · ' + (g.kind === 'pick' ? '캐릭터는 그리는 쪽이(옛 계획 — 이미 쓴 ' + (g.used.length ? g.used.length + '명' : '없음') + ')' : g.character + (g.character_ko ? '(' + g.character_ko + ')' : '') + (g.kind === 'assigned' ? '(계획기가 정함)' : '')) + ' · ' + g.cut_ko + (g.outfit ? ' / ' + g.outfit.ko : '') + ' · ' + g.round + '회차' : '';
/* 옷 자유(2026-11-09) · 갈래 · 상황 자유(2026-11-11) 컷 표시 */
function freeGuide(cut) { return cut.xfree ? '갈래 · 상황 자유(자유 장면)' : cut.sfree ? '장면 자유(자유 장면)' : cut.ofree ? '옷 자유' : ''; }
/* 상황 노출(2026-11-09) — 계획의 situ */
function situGuide(cut) { const c = (S.SITUATIONS || []).find(x => x.key === cut.situ); return c ? { key: c.key, ko: c.ko, en: c.en } : null; }
/* 옷 색(2026-11-07) — 계획의 ocolor. 옷 직접 쓰기 글은 이 색 낱말을 하나는 쓴다(build 가 본다).
   2026-11-16 구체 색(shade) — 계획이 정한 그 묶음의 색 하나(지시문 Outfit colours 줄이 이 en 하나). 옷 직접 쓰기 글도 이 색으로 쓴다(낱말 검사는 묶음 낱말 그대로 — shade en 에 묶음 낱말이 들어 있다).
   shade 가 없는 옛 계획 컷은 조립부가 카드 · 묶음으로 정한다 — shade: null */
function colorGuide(cut) {
  const c = (S.OUTFIT_COLORS || []).find(x => x.key === cut.ocolor), sh = c && (c.shades || []).find(x => x.key === cut.shade);
  return c ? { key: c.key, ko: c.ko, en: c.en, words: c.words, shade: sh ? { key: sh.key, ko: sh.ko, en: sh.en } : null } : null;
}
const colorText = c => c ? c.ko + (c.shade ? ' — ' + c.shade.ko + ' (' + c.shade.en + ')' : ' (' + c.en + ' — 구체 색은 조립부가 정한다)') : '—';
function guideOf(tree, cut) {
  const e = CT.era(tree, cut.era), p = CT.place(tree, cut.place), a = CT.act(tree, cut.act), f = CT.family(tree, cut.ofam), it = cut.item ? CT.item(tree, cut.ofam, cut.item) : null;
  const fam = CT.poseFamily(tree, cut.act), g = p && CT.group(tree, p.group);
  const row = (x, extra) => x ? Object.assign({ key: x.key, ko: x.ko, en: x.en }, extra || {}) : null;
  return {
    path: [cut.era, cut.place, cut.act, cut.ofam, cut.item].filter(Boolean).join(' / '),
    tree: { era: row(e), place: row(p, g ? { group: g.ko } : {}), act: row(a, fam ? { pose_family: fam.ko } : {}), ofam: row(f, f && f.guide ? { guide: f.guide } : {}),
      item: it ? row(it) : { key: '', ko: '자동 — 계열 안에서 장면에 맞게', en: '' } },
    garments: cut.garments || [], expose: cut.expose || [], lead: cut.lead || '', color: colorGuide(cut)
  };
}

function init(o) {
  if (!o.card || !o.dir) throw new Error('init <카드> --dir <작업 폴더>');
  const d = data(), c = cardOf(d, o.card);
  if (!c) throw new Error('카드가 없다: ' + o.card + ' (data/card.json 의 이름 그대로)');
  const plan0 = o.plan ? JSON.parse(fs.readFileSync(o.plan, 'utf8')) : null;
  /* 일상 몇 장 — 계획의 그 카드에 11번이 없으면(열 장으로 짠 계획) 열 장 자리(version 4), 계획이 없거나 11번이 있으면 열한 장 자리(version 5) */
  const ten = !!(plan0 && !planCut(plan0, c.name, 11) && planCut(plan0, c.name, 10));
  const SL = o.legacy ? NINE : ten ? SLOTS : SLOTS11, style = o.style || (o.legacy ? LEGACY_STYLE : PACK_STYLE);
  if (!S.ACTION_STYLE_CORES[style]) throw new Error('화풍 키가 없다: ' + style);
  if (S.RETIRED_STYLES[style]) throw new Error('내린 화풍이다(' + S.RETIRED_STYLES[style].date + ' — ' + S.RETIRED_STYLES[style].why + '): ' + style);
  const file = path.join(o.dir, 'settings.json');
  if (fs.existsSync(file)) throw new Error('이미 있다 — 덮지 않는다: ' + file);
  const blank = () => { return { expr: '', pose: '', orient: '', frame: '', lens: '', aspect: '2:3', camera: '', scene: '', outfit: '', custom: '', action: ST.normalizeAction(S, {}) }; };
  const set = { version: o.legacy ? 1 : ten ? 4 : 5, card: c.name, no: c.no, style, plan: o.plan ? path.resolve(o.plan) : '',
    note: '고칠 수 있는 칸만 있다. 자리마다 고정인 것(출력·인물 기준·장갑 폼·폭주 기준·첨부)은 tools/prompt-pack.cjs 가 정한다. 다 쓰면 build.', slots: {} };
  const plan = plan0;
  const used = o.legacy ? [] : recentSilhouettes(o.repos, c.name);
  for (const [slot, def] of Object.entries(SL)) {
    if (def.own && !(plan && planCut(plan, c.name, def.cut))) continue;   /* 캐릭터만의 컷 자리는 계획에 90번이 있을 때만 만든다(build 는 settings 에 없어도 계획에 있으면 쓴다) */
    const s = def.mode === 'casual' ? {} : { worldWardrobe: 'auto' };
    for (const f of def.fields) {
      if (f === 'params') { s.params = {}; const fig = !o.legacy && figureOf(d, c); if (fig) s.params['body type'] = fig; }
      else if (f === 'mecha') { s.mecha = autoMecha(d, c, used) || { set: {}, fx: [] }; s.mecha_auto = JSON.parse(JSON.stringify(s.mecha)); s.mecha_recent = used; }
      else if (f === 'mecha_alt') { if (hasAlt(d, c)) { s.mecha_alt = altMecha(d, c, s.mecha, used) || { set: {}, fx: [] }; s.mecha_alt_auto = JSON.parse(JSON.stringify(s.mecha_alt)); } }   /* 우리 2안(2026-11-29) — 2안이 있는 종만 */
      else if (f === 'mecha_alt_why') { if (hasAlt(d, c)) s[f] = ''; }
      else if (f === 'faceDesignOn') s.faceDesignOn = true;
      else if (f === 'scene' && def.mode === 'action') s.scene = blank();
      else if (f === 'why') s.why = {};
      else s[f] = '';
    }
    if (def.mode === 'casual' && plan) {
      const pc = planCut(plan, c.name, def.cut);
      /* 쓰는 사람이 볼 것 — 계획의 옷 종류·드러내는 방식·장면 칸 첫머리(build 는 이 칸을 읽지 않는다) */
      if (pc && def.own) s.guide = { own: pc.cut.job_ko, level: (pc.cut.axes || {}).skin_exposure, place: pc.cut.placeText, scene: pc.cut.scene, outfit: pc.cut.outfit, prop: pc.cut.ownProp || '', note: '캐릭터만의 컷 — 채울 칸이 없다(글은 표 data/casual-own.json 에서). 단계를 내릴 때는 계획기 --own --own-level' };
      else if (pc) s.guide = pc.v2 ? guideOfV2(d, pc.cut) : guideOf(d.tree, pc.cut);
    }
    set.slots[slot] = s;
  }
  fs.mkdirSync(o.dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(set, null, 1) + '\n');
  console.log('만들었다 ' + file + ' — 칸을 채우고 node tools/prompt-pack.cjs build --dir ' + o.dir);
}

/* 옷 직접 쓰기 글이 계획 색을 따랐나 — 그 색 낱말이 하나도 없으면 고칠 칸(2026-11-07). 코스튬 컷 · 색 없는 계획은 안 본다 */
function colorCheck(sc, cut, where, bad) {
  const g = colorGuide(cut), text = String(sc.outfit || '').toLowerCase();
  if (!g || !text.trim()) return;
  if (!g.words.some(w => new RegExp('\\b' + w + '\\b').test(text))) bad.push(where('outfit') + ' — 계획의 옷 색 ' + g.ko + '(' + g.words.slice(0, 3).join(' · ') + ' …)을 쓴다');
}
/* 노출 낮추기(사용자 2026-11-08 「pkm쪽도 막히면 낮춰서 재시도로 룰 바꿔줘. 삼국지쪽에 맞게」) — 안전 필터에 막힌 자리만, 한 단계씩.
   일상: skin_exposure bold → moderate → low. 메카 폼(① · ② · ③): 두 곳 열기 → 한 곳(moderate) → 열지 않기(low). 사유(exposure_why — 막힌 응답)가 꼭 있다(IMAGE_RULES 3절 7) */
const EXPOSE_LOWER = ['moderate', 'low'];
function lowerOf(s, where, bad) {
  if (s.exposure == null || s.exposure === '') return '';
  if (EXPOSE_LOWER.indexOf(s.exposure) < 0) { bad.push(where('exposure') + ' — ' + EXPOSE_LOWER.join(' · ') + ' 중 하나(안전 필터에 막혀 한 단계씩 낮출 때만)'); return ''; }
  if (!(typeof s.exposure_why === 'string' && s.exposure_why.trim())) { bad.push(where('exposure_why') + ' — 노출을 낮추면 막힌 사유(응답 · request_id)를 쓴다'); return ''; }
  return s.exposure;
}
/* settings 한 자리 → 생성기 상태(화면이 저장할 그대로). 틀린 칸은 bad 에 */
function stateOf(set, slot, d, c, plan, bad) {
  const def = slotsOf(set)[slot], s = set.slots[slot] || {};
  const where = k => slot + '.' + k;
  for (const k of Object.keys(s)) if (def.fields.indexOf(k) < 0 && k !== 'guide' && !(k === 'worldWardrobe' && def.mode !== 'casual') && !(def.fields.indexOf('mecha') >= 0 && (k === 'mecha_auto' || k === 'mecha_recent' || k === 'mecha_alt_auto'))) bad.push(where(k) + ' — 이 자리엔 없는 칸(고정값은 도구가 정한다)');
  const str = k => { const v = s[k]; if (v != null && typeof v !== 'string') bad.push(where(k) + ' — 글이어야 한다'); return typeof v === 'string' ? v : ''; };
  if (def.mode === 'casual') {
    if (!plan) { if (!def.own) bad.push(slot + ' — 계획 파일이 없다(init --plan 또는 settings.plan)'); return null; }
    const pc = planCut(plan, c.name, def.cut);
    if (!pc) { if (!def.own) bad.push(slot + ' — 계획에 ' + c.name + ' ' + def.cut + '번 컷이 없다'); return null; }   /* 캐릭터만의 컷은 계획에 없으면 건너뛴다 */
    if (def.own && !(pc.v2 && pc.cut.own)) { bad.push(slot + ' — 계획의 ' + def.cut + '번이 캐릭터만의 컷이 아니다'); return null; }
    if (pc.v2) {
      const base = ST.initial(S, CT, CP, { style: set.style, identityMode: 'reference' }, d.tree, c, null, d.v2).st;
      const got = ST.plannedV2(S, base, pc.cut, d.tree, c, d.v2, CP);
      if (def.own) {   /* 글 칸은 표에서(lib/prompt-state.js plannedV2) — 계획이 지은 글과 같아야 한다. 다르면 계획 뒤에 표가 바뀐 것 */
        const sc = got.st.scenes.casual, diff = OWN_TEXT.filter(k => (sc[k] || '') !== (pc.cut[k] || ''));
        if (got.bad.length) bad.push(slot + ' — 계획 값이 표 · 버전2 트리에 안 맞는다: ' + got.bad.join(', ') + ' (own = data/casual-own.json 에 그 카드 · 단계의 글이 없다 — tools/casual-plan.cjs --own 으로 다시 짠다)');
        else if (diff.length) bad.push(slot + ' — 표(data/casual-own.json)의 글이 계획과 다르다: ' + diff.join(', ') + ' (계획 뒤에 표가 바뀌었다 — tools/casual-plan.cjs --own 으로 다시 짠다)');
        return { st: got.st, cut: pc.cut, manual: {}, why: {} };
      }
      if (got.bad.length) bad.push(slot + ' — 계획 값이 버전2 트리에 안 맞는다: ' + got.bad.join(', ') + ' (tools/casual-plan.cjs --v2 로 다시 정한다)');
      if (str('camera').trim()) bad.push(where('camera') + ' — 버전2 컷엔 자유 카메라 글이 없다(카메라 높이는 계획 칸 — 조명 · 분위기는 custom 에)');
      const sc = Object.assign({}, got.st.scenes.casual), why = s.why && typeof s.why === 'object' ? s.why : {};
      for (const f of CASUAL_TEXT_V2) {
        sc[f] = str(f);
        if (sc[f].trim() && !(typeof why[f] === 'string' && why[f].trim())) bad.push(where('why.' + f) + ' — 직접 입력엔 그 컷에 맞춘 사유를 쓴다(IMAGE_RULES 3절 4)');
      }
      for (const k of Object.keys(why)) if (CASUAL_TEXT_V2.indexOf(k) < 0) bad.push(where('why.' + k) + ' — 없는 칸');
      colorCheck(sc, pc.cut, where, bad);
      const lw2 = lowerOf(s, where, bad); if (lw2) sc.axes = Object.assign({}, sc.axes, { skin_exposure: lw2 });
      if (s.situ != null && s.situ !== '') {   /* 상황 빼기(2026-11-09) — 노출을 낮춘 뒤에도 막힌 상황 컷만 */
        if (s.situ !== 'none') bad.push(where('situ') + ' — none(빼기)만 — 상황은 계획기가 정한다');
        else if (!(typeof s.exposure_why === 'string' && s.exposure_why.trim())) bad.push(where('exposure_why') + ' — 상황을 빼면 막힌 사유(응답 · request_id)를 쓴다');
        else sc.situ = '';
      }
      return { st: Object.assign({}, got.st, { scenes: Object.assign({}, got.st.scenes, { casual: sc }) }), cut: pc.cut, manual: Object.fromEntries(CASUAL_TEXT_V2.filter(f => sc[f].trim()).map(f => [f, sc[f]])), why };
    }
    const first = ST.initial(S, CT, CP, { style: set.style, identityMode: 'reference' }, d.tree, c, pc.raw);
    if (!first.plan) { bad.push(slot + ' — 계획 컷을 못 읽었다'); return null; }
    if (first.plan.bad.length) bad.push(slot + ' — 계획 값이 트리에 안 맞는다: ' + first.plan.bad.join(', ') + ' (tools/casual-plan.cjs 로 다시 정한다)');
    const sc = Object.assign({}, first.st.scenes.casual), why = s.why && typeof s.why === 'object' ? s.why : {};
    for (const f of CASUAL_TEXT) {
      sc[f] = str(f);
      if (sc[f].trim() && !(typeof why[f] === 'string' && why[f].trim())) bad.push(where('why.' + f) + ' — 직접 입력엔 그 컷에 맞춘 사유를 쓴다(IMAGE_RULES 3절 4)');
    }
    for (const k of Object.keys(why)) if (CASUAL_TEXT.indexOf(k) < 0) bad.push(where('why.' + k) + ' — 없는 칸');
    colorCheck(sc, pc.cut, where, bad);
    const lw1 = lowerOf(s, where, bad); if (lw1) sc.axes = Object.assign({}, sc.axes, { skin_exposure: lw1 });
    return { st: Object.assign({}, first.st, { scenes: Object.assign({}, first.st.scenes, { casual: sc }) }), cut: pc.cut, manual: Object.fromEntries(CASUAL_TEXT.filter(f => sc[f].trim()).map(f => [f, sc[f]])), why };
  }
  const raw = { style: set.style, mode: 'action', form: def.form, identityMode: def.identityMode, baseForm: def.baseForm, motifs: str('motifs'), formOverride: str('formOverride') };
  if (def.fields.indexOf('headFeature') >= 0) {
    raw.headFeature = str('headFeature');
    if (raw.headFeature === '__custom__') bad.push(where('headFeature') + ' — 직접 입력이면 그 글을 쓴다');
  }
  if (def.fields.indexOf('faceDesignOn') >= 0) {
    if (s.faceDesignOn != null && typeof s.faceDesignOn !== 'boolean') bad.push(where('faceDesignOn') + ' — true/false');
    raw.faceDesignOn = s.faceDesignOn !== false;
  }
  if (def.fields.indexOf('params') >= 0) {
    const ps = s.params && typeof s.params === 'object' ? s.params : {}, defs = S.PARAM_DEFS.filter(x => S.IDENTITY_GROUPS.includes(x.group) && !S.IDENTITY_EXCLUDED.includes(x.key));
    for (const [k, v] of Object.entries(ps)) {
      const dd = defs.find(x => x.key === k);
      if (!dd) bad.push(where('params.' + k) + ' — 외형 칸이 아니다');
      else if (typeof v !== 'string' || v === '__custom__') bad.push(where('params.' + k) + ' — 값(표의 열쇠 또는 직접 쓴 글)');
    }
    raw.params = Object.fromEntries(Object.entries(ps).filter(([, v]) => typeof v === 'string' && v));
  }
  const scene = {};
  if (def.fields.indexOf('scene') >= 0) {
    const sc = s.scene && typeof s.scene === 'object' ? s.scene : {};
    for (const k of Object.keys(sc)) if (ACTION_SCENE.indexOf(k) < 0) bad.push(where('scene.' + k) + ' — 없는 칸');
    const ok = { expr: keys(S.EXPRESSION_OPTIONS), pose: keys(S.ACTION_POSES).concat(keys(S.POSE_OPTIONS)), orient: keys(S.ORIENTATION_OPTIONS), frame: keys(S.FRAME_OPTIONS), lens: keys(S.LENS_OPTIONS), aspect: ['2:3', '3:2', '1:1', '9:16', '16:9'] };
    for (const [k, list] of Object.entries(ok)) if (sc[k] && list.indexOf(sc[k]) < 0) bad.push(where('scene.' + k) + ' — 표에 없는 값 ' + JSON.stringify(sc[k]));
    for (const k of ['camera', 'scene', 'outfit', 'custom']) if (sc[k] != null && typeof sc[k] !== 'string') bad.push(where('scene.' + k) + ' — 글이어야 한다');
    Object.assign(scene, sc);
    const act = ST.normalizeAction(S, sc.action);
    for (const [k, v] of Object.entries(sc.action || {})) if (v && act[k] !== v) bad.push(where('scene.action.' + k) + ' — 표에 없는 값 ' + JSON.stringify(v));
  }
  if (def.fields.indexOf('custom') >= 0) scene.custom = str('custom');
  raw.scenes = { action: scene };
  /* 메카 큰 실루엣 · 부품 · 타입 표현(여덟 자리 ①) — 표에 있는 값만, 정한 값(mecha_auto)과 다르면 사유 */
  /* 메카 값 하나(mecha · mecha_alt) — 표에 있는 값만, 정한 값(…_auto)과 다르면 사유 */
  const mechaOf = (m, key, auto, why) => {
    const C = d.concept, types = [c.element, c.element2].filter(Boolean);
    if (!C) { bad.push(where(key) + ' — data/concept-mecha.json 이 없다'); return null; }
    if (typeof m !== 'object' || Array.isArray(m) || !m) { bad.push(where(key) + ' — { set: {칸: 값}, fx: [{key, type}] }'); return null; }
    for (const k of Object.keys(m)) if (k !== 'set' && k !== 'fx') bad.push(where(key + '.' + k) + ' — 없는 칸');
    const optsOf = k => k === 'silhouette' ? C.silhouettes : C.parts[k];
    for (const [k, v] of Object.entries(m.set || {})) {
      if (!C.slots.some(x => x.key === k)) bad.push(where(key + '.set.' + k) + ' — 없는 칸(' + C.slots.map(x => x.key).join(' · ') + ')');
      else if (v && !(optsOf(k) || []).some(x => x.key === v)) bad.push(where(key + '.set.' + k) + ' — 표에 없는 값 ' + JSON.stringify(v));
    }
    const seen = {};
    for (const f of Array.isArray(m.fx) ? m.fx : []) {
      if (!f || !C.fx.some(x => x.key === f.key)) bad.push(where(key + '.fx') + ' — 없는 타입 표현 ' + JSON.stringify(f && f.key));
      else if (seen[f.key]) bad.push(where(key + '.fx') + ' — ' + f.key + ' 가 두 번');
      else if (f.type && !types.includes(f.type)) bad.push(where(key + '.fx') + ' — ' + c.name + ' 의 타입은 ' + types.join(' · ') + ' (' + f.type + ' 아님)');
      if (f && f.key) seen[f.key] = 1;
    }
    if (m.fx != null && !Array.isArray(m.fx)) bad.push(where(key + '.fx') + ' — 목록이어야 한다');
    const norm = x => JSON.stringify(ST.normalizeMecha(x));
    if (auto && norm(m) !== norm(auto) && !(typeof why === 'string' && why.trim())) bad.push(where(key + '_why') + ' — 정한 메카 값(' + key + '_auto)을 바꾸면 사유를 쓴다');
    return ST.normalizeMecha(m);
  };
  if (def.fields.indexOf('mecha') >= 0 && s.mecha != null) { const m = mechaOf(s.mecha, 'mecha', s.mecha_auto, s.mecha_why); if (m) raw.mecha = m; }
  /* 우리 2안(2026-11-29) — 2안이 있는 종만. 실루엣은 1안과 달라야 한다(비우면 같은 규칙으로 정한다), 체형은 2안 체형 글 */
  let alt = null;
  if (def.fields.indexOf('mecha_alt') >= 0 && hasAlt(d, c)) {
    const m2 = s.mecha_alt != null ? mechaOf(s.mecha_alt, 'mecha_alt', s.mecha_alt_auto, s.mecha_alt_why) : ST.normalizeMecha(altMecha(d, c, raw.mecha || {}, s.mecha_recent || []) || {});
    if (m2 && raw.mecha && (m2.set || {}).silhouette && m2.set.silhouette === ((raw.mecha.set || {}).silhouette || '')) bad.push(where('mecha_alt') + ' — 2안 실루엣이 1안(mecha)과 같다');
    if (m2) alt = Object.assign({}, raw, { mecha: m2, design: 2, params: Object.assign({}, raw.params, { 'body type': figureOf2(d, c) }) });
  } else if (s.mecha_alt != null && def.fields.indexOf('mecha_alt') >= 0) bad.push(where('mecha_alt') + ' — 이 종엔 2안이 없다(python3 tools/face-design.py alt --card ' + c.name + ')');
  if (alt && ST.pickOf(faceRec(d, c), 'light') === 2) raw.design = 1;   /* 2안을 고른 종도 light-prompt.txt 는 1안 그대로 */
  const lw = lowerOf(s, where, bad), st0 = ST.initial(S, CT, CP, raw, d.tree, c, null).st;
  if (lw) st0.mechaExposure = lw;   /* 메카 폼 노출 한 단계씩(2026-11-08) */
  const st2 = alt && ST.initial(S, CT, CP, alt, d.tree, c, null).st;
  if (st2 && lw) st2.mechaExposure = lw;
  if (s.worldWardrobe !== undefined) { st0.worldWardrobe = s.worldWardrobe; if (st2) st2.worldWardrobe = s.worldWardrobe; }
  return { st: st0, alt: st2 || null };
}

function build(o) {
  if (!o.dir) throw new Error('build --dir <작업 폴더>');
  const file = path.join(o.dir, 'settings.json');
  const set = JSON.parse(fs.readFileSync(file, 'utf8'));
  const d = data(), c = cardOf(d, set.card), bad = [];
  // A selected GPT design may use a different build from either design table.
  // Carry its explicit body type through the normal generator state for casuals.
  const refBody = set.reference_body;
  if (refBody) {
    const allowed = [S.CARD_FIGURE, ...Object.values((S.VOCAB_EN || {}).body || {})];
    if (!allowed.includes(refBody.value) || !String(refBody.why || '').trim())
      bad.push('reference_body — 표의 체형 문장과 기준 이미지 선택 사유가 필요하다');
  }
  if (o.ownTable) d.v2.own = o.ownTable;   /* tests/casual-own.cjs */
  if (!c) throw new Error('카드가 없다: ' + set.card);
  if (c.no !== set.no) bad.push('no — 카드 번호가 다르다(' + set.no + ' ≠ ' + c.no + ')');
  if (!S.ACTION_STYLE_CORES[set.style]) bad.push('style — 화풍 키가 없다: ' + set.style);
  else if (S.RETIRED_STYLES[set.style]) bad.push('style — 내린 화풍이다(' + S.RETIRED_STYLES[set.style].date + '): ' + set.style);
  const SL = slotsOf(set);
  for (const k of Object.keys(set.slots || {})) if (!SL[k]) bad.push('slots.' + k + ' — 없는 자리');
  const planFile = o.plan || set.plan, plan = planFile && fs.existsSync(planFile) ? JSON.parse(fs.readFileSync(planFile, 'utf8')) : null;
  if (planFile && !plan) bad.push('plan — 계획 파일이 없다: ' + planFile);
  const want = o.slot ? [o.slot] : Object.keys(SL);
  if (o.slot && !SL[o.slot]) throw new Error('자리: ' + Object.keys(SL).join(' · '));
  const out = [];
  for (const slot of want) {
    const r = stateOf(set, slot, d, c, plan, bad);
    if (!r) continue;
    if (refBody && SL[slot].mode === 'casual') {
      r.st.params = Object.assign({}, r.st.params, { 'body type': refBody.value });
    }
    const x = extras(d, c);
    for (const state of [r.st, r.alt].filter(Boolean)) if (state.mode !== 'casual' && typeof state.worldWardrobe === 'string') state.worldWardrobe = P.planWorldWardrobe(ST.input(state,c,x.appearance,x.face,d.tree,d.tree2,d.concept,d.cosplay),state.worldWardrobe);
    const text = ST.prompt(P, L, r.st, c, x.appearance, x.face, d.tree, d.tree2, d.concept, d.cosplay);
    const ui = { storage: { last: c.name, cards: { [c.name]: r.st } }, prompt: text };
    /* 게임 코스프레 1회차 칸의 2회차 몫(2026-11-15 — 원소와 같은 꼴) — 그리는 쪽이 더 고를 캐릭터가 없으면 이 글을 그린다 */
    const ag = r.cut && GCM.againScene(r.st.scenes.casual);
    if (ag) ui.again_prompt = ST.prompt(P, L, Object.assign({}, r.st, { scenes: Object.assign({}, r.st.scenes, { casual: ag }) }), c, x.appearance, x.face, d.tree, d.tree2, d.concept, d.cosplay);
    if (r.cut) { ui.plan = r.cut; ui.manual_inputs = r.manual; ui.manual_why = r.why; }
    if (r.cut && r.cut.own) ui.own = { job_ko: r.cut.job_ko, level: r.st.scenes.casual.axes.skin_exposure };   /* 캐릭터만의 컷 — 구분 열쇠(scene.own 과 같이) */
    /* 우리 2안(2026-11-29 세계컷 여섯 장) — light-prompt2.txt · light-ui2.json. 1안(light-prompt.txt)은 그대로 */
    const alt = r.alt ? { st: r.alt, text: ST.prompt(P, L, r.alt, c, x.appearance, x.face, d.tree, d.tree2, d.concept, d.cosplay) } : null;
    if (alt) alt.ui = { storage: { last: c.name, cards: { [c.name]: r.alt } }, prompt: alt.text, design: 2 };
    out.push({ slot, text, ui, alt });
  }
  if (bad.length) { console.error('고칠 칸 ' + bad.length + '개 — 아무것도 쓰지 않았다:\n  ' + bad.join('\n  ')); process.exit(1); }
  let rev = '';
  try { rev = cp.execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch (e) { /* git 이 없는 곳 */ }
  /* 옷 목록(2026-11-09 「일상컷도 우리쪽 의상자료를 참고하라고해서 여기 없는걸 선택하라고 하자」) — 옷 자유 컷은 이 목록에 없는 옷을 짓는다 */
  fs.writeFileSync(path.join(o.dir, 'outfit-catalog.md'), '# Our outfit catalog — every outfit type we already use for casual cuts\n\nFor a free-outfit cut, design an outfit that is NOT on this list.\n\n' + (d.tree.outfits || []).map(f => '## ' + f.key + ' — ' + String(f.en).replace('{costume}', 'her creature') + '\n' + (f.items || []).map(i => '- ' + String(i.en).replace('{costume}', 'her creature')).join('\n')).join('\n\n') + '\n' +
    /* 우리 상황 노출 목록(2026-11-11) — 갈래 · 상황 자유 컷은 여기 없는 상황을 짓는다 */
    '\n# Our exposure situations — every situation we already use\n\nFor the free category + situation cut, invent a situation that is NOT on this list.\n\n' + (S.SITUATIONS || []).map(x => '- ' + x.key + ' — ' + x.en).join('\n') + '\n');
  for (const r of out) {
    fs.writeFileSync(path.join(o.dir, r.slot + '-prompt.txt'), r.text + '\n');
    fs.writeFileSync(path.join(o.dir, r.slot + '-ui.json'), JSON.stringify(r.ui, null, 1) + '\n');
    if (r.ui.again_prompt) fs.writeFileSync(path.join(o.dir, r.slot + '-again-prompt.txt'), r.ui.again_prompt + '\n');
    if (r.alt) { fs.writeFileSync(path.join(o.dir, r.slot + '-prompt2.txt'), r.alt.text + '\n'); fs.writeFileSync(path.join(o.dir, r.slot + '-ui2.json'), JSON.stringify(r.alt.ui, null, 1) + '\n'); }
    else for (const f of [r.slot + '-prompt2.txt', r.slot + '-ui2.json']) if (fs.existsSync(path.join(o.dir, f))) fs.unlinkSync(path.join(o.dir, f));   /* 2안을 빼면 옛 파일도 지운다 */
    /* ① GPT 임의 설계 주문(2026-11-11 — 삼국지 · 원소처럼 ① 네 장: 우리 설계 둘 + 임의 설계 둘 · 2026-11-29 여섯 장: 우리 1안 둘 · 2안 둘 · GPT 둘 — 주문은 1안 · 2안 둘 다와 다르게) */
    if (r.slot === 'light') fs.writeFileSync(path.join(o.dir, 'light-free.txt'), P.buildFree(r.text, r.ui.storage.cards[c.name], d.concept, NEAR(c.name, r.ui.storage.cards[c.name]), freeExtra(d, c, r.alt)) + '\n');
  }
  /* 차례표 — 이 자리의 지시문을 읽어 그대로 제출하고, 적힌 그림을 첨부한다 */
  const sha = t => crypto.createHash('sha256').update(t + '\n').digest('hex').slice(0, 12);
  const att = a => a.map(x => x.endsWith('?') ? '(되면 ' + SL[x.slice(0, -1)].n + ')' : SL[x].n + ' ' + fileName(c.name, set.style, x)).join(' + ') || '없음';
  const lines = ['# ' + c.name + ' (' + String(c.no).padStart(4, '0') + ' · ' + c.en + ') — 지시문 묶음', '',
    '화풍 `' + set.style + '` · 만든 도구 `tools/prompt-pack.cjs build` · 생성기 코드 ' + (rev || '?') + ' · ' + new Date().toISOString(), '',
    '자리마다 `<자리>-prompt.txt` 를 **고치지 않고 그대로** 제출하고, 첨부 칸의 그림을 붙인다. 고칠 것이 있으면 settings.json 을 고쳐 build 를 다시 돌린다.', '',
    '**① → 멈춤 → 일상컷**(2026-11-11 삼국지 · 원소와 같이 · 2026-11-29 여섯 장 — 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」). ① 은 **여섯 장**(첨부 없이 한 장씩) — **1 · 2 = 우리 1안 `light-prompt.txt` 그대로 두 번, 3 · 4 = 우리 2안 `light-prompt2.txt` 그대로 두 번**(얼굴 · 머리 · 머리색 · 눈색 · 분위기 · 피부 · 체형 · 실루엣이 다른 둘째 설계 — `data/face-design.json` alt · settings `light.mecha_alt`. 2안이 없는 종 — 그림이 있는 종 — 은 1 · 2 와 GPT 둘), **5 = GPT 설계 1, 6 = GPT 설계 2 — 임의 설계 `light-free.txt` 에서 한 장씩**(칸 채우기 — 2026-11-18. 주문 아래 우리 1안 경장 지시문을 그대로 싣고 칸만 비웠다: [HAIRSTYLE: …] 은 우리 둘과 다른 헤어스타일, [HAIR COLOUR: …] 은 그 종의 색 목록에서 우리 둘 것 말고 하나(2026-11-29 고정 해제), [ARMOR SILHOUETTE: …] 은 주문의 목록(그 타입 추천에서 우리 둘 것 빼고)에서 하나를 글 그대로, Design idea 줄은 원작 형태 특징 하나를 장갑 구조에, [TYPE EFFECTS: …] 은 주문의 우리 효과 표에서 손 · 몸 · 주변 문장 하나씩 글 그대로(우리 것과 같아도 된다), [BODY TYPE: …] 은 우리 체형 목록에서 우리 둘 것 말고 하나(2026-11-29 「체형만 꼭 바꾸게」), Face 줄은 얼굴 칸 아홉([FACE SHAPE] · [JAW] · [CHEEKS] · [EYE SHAPE] · [EYE COLOUR] · [EYE DETAIL] · [BROWS] · [NOSE] · [LIPS] — 칸마다 얼굴 설계표 선택지에서 우리 둘 것 말고 하나를 글 그대로, 눈색만 우리 것을 써도 된다, 두 장도 칸마다 서로 다르게), Impression(피부색 · 화장 · 표정) 줄은 고쳐도 되고 Setting detail 은 채우거나 지운다 — 나머지 줄은 글자 그대로, 첫 줄 SUMMARY:, 두 장은 헤어스타일 · 머리색 · 실루엣이 서로 다르게. 그리기 전에 `node tools/world-fill-check.cjs <이 폴더> <채운 글> --other <다른 장>` 이 통과해야 하고, 그릴 때는 SUMMARY 줄을 뺀 채운 글 그대로). 여섯 장을 「1 · 2 우리 1안 / 3 · 4 우리 2안 / 5 GPT 1 / 6 GPT 2」 로 붙여 보이고(`node tools/api-fill.cjs sheet` — 이 차례로 이름표가 붙는다) **멈추고 묻는다** — 고르기 전엔 일상컷으로 넘어가지 않고 ① 도 올리지 않는다. 고른 장만 올리고 그 장을 붙여 일상컷을 그린다. 기록 `generation.design` 에 고른 장이 어느 설계인지 — `ours1`(1안) · `ours2`(2안) · `gpt1` · `gpt2`(GPT 설계는 설계 요약 `generation.summary` — 지시문 첫 줄 `SUMMARY:` 그대로, 다음 주문의 비슷한 등록작 찾기 `tools/design-near.cjs` 가 읽는다 — 와 실제로 넘긴 지시문 `generation.free_prompt` 도). 2안을 고르면 설계표 고른 안(pick)은 그림 등록 워크플로가 기록의 `generation.design` 으로 적는다(GPT 세션은 설계표를 손대지 않는다 — Claude 세션은 일상컷을 곧바로 이을 때 `python3 tools/face-design.py pick ' + c.name + ' 2`) — 그 뒤 build 를 다시 돌리면 일상컷 BODY TYPE 줄이 2안 체형으로 바뀐다(2안 지시문 기록은 `light-prompt2.txt` · `light-ui2.json` 을 `light-prompt.txt` · `light-ui.json` 자리에).', '',
    '**일상컷 옷 자유 컷 두 장** — 계획에 「옷 자유」 로 적힌 컷 가운데 「장면 자유」 가 아닌 한 장은 Outfit 줄이 「노출 의상을 네가 지어라」 다 — 이 묶음의 `outfit-catalog.md`(우리가 쓰는 옷 전부)를 읽고 **거기 없는 옷**을 지어 그 줄에만 써 넣는다(실제로 넘긴 글은 기록에).', '',
    '**일상컷 자유 장면 두 장**(2026-11-11) — 계획에 「장면 자유」(옷 자유 가운데 한 장) · 「갈래 · 상황 자유」 로 적힌 컷은 SCENE 칸이 설계 주문이다: **장소 · 활동 · 자세 · 구도 · 의상을 맡은 쪽이 짓는다** — 캐릭터의 특징에서 출발해 예상하지 못했지만 자연스럽게 어울리는 일상의 한 순간, 참신함은 장식보다 상황과 행동에서, 이 묶음의 다른 일상컷 · 이 세션에서 그린 컷과 비슷한 장면은 피한다. 장면 자유는 `outfit-catalog.md` 에 **없는 노출 의상**, 갈래 · 상황 자유는 필수 갈래(성인 롤플레이 · 수영복 · 란제리풍) 하나를 골라 **없는 옷** + 끝의 상황 목록에 **없는 노출 상황**. SCENE 밖의 칸(얼굴 · 화풍 · 체형 · 인체 · 옷 갈아입기 · 각도)과 표정 · 노출 강도 · 원작 영향도 줄은 우리 것 그대로 — 그 위에서 제 지시문을 써 그린다. 기록에 `generation.design: "gpt_free"` 와 실제로 넘긴 지시문(`generation.free_prompt`).', '',
    '**일상컷 게임 코스프레 한 장**(2026-11-15 — 필수, 상황 노출 자리 · 2026-12-01 게임 / 애니 · 만화가 번갈아 맡는다 — 계획의 `cosplay.source`) — 계획에 「게임 코스프레」 · 「애니 · 만화 코스프레」 로 적힌 컷의 Outfit 줄은 게임(작품) · 캐릭터 이름이 든 코스프레 글이다(실제 작품 이름을 쓰는 유일한 갈래). 그 바로 뒤 `Signature item:` 줄 — 재단이 무엇이든 그 캐릭터의 상징 소품 · 디테일 하나는 알아보게 남긴다. 「수위 낮춤」 컷은 의상 그대로 · 다 가린 채(유혹하는 자세 · 상황 노출 없음). **캐릭터 이름이 적힌 줄은 그대로 그린다** — 주인공 하나 게임, 등장인물 많은 게임도 계획기가 캐릭터를 정한다(2026-11-16 — 세 공방이 그린 것 · 예약한 것과 안 겹치게, 목록을 다 쓰면 2회차). 기록 `generation.cosplay` 는 그 줄의 캐릭터 · 재단이며, 새 계획의 `cosplay.outfit` 의상 스냅샷도 그대로 보존한다. 재단만 보고 의상을 다시 고르지 않는다. **옛 계획에만**(2026-11-16 전에 짠 계획 — Outfit 줄 맨 앞이 「…」 인 1회차 pick 칸): 되면 먼저 계획기로 그 칸만 다시 짠다 — `node tools/casual-plan.cjs <카드> --recosplay --plan <계획 파일> --dir <이 폴더> --reserve --push`(장소 · 다른 칸은 그대로, 그 자리 지시문을 다시 쓴다). 그대로 그릴 때만 **맡은 쪽이 캐릭터를 고른다** — 괄호 안 「이미 쓴」 목록에 없는 그 게임의 캐릭터 하나를 골라, 「…」 자리에 캐릭터 이름 + 그 의상의 알아볼 색 · 조각 + 괄호 안 재단 글을 쓰고 괄호 주문은 지운다(그 줄만 — 다른 줄은 그대로). 고를 캐릭터가 더 없으면(다 썼거나 알아볼 만한 캐릭터가 없으면) 새로 지어내지 말고 **같은 자리의 `<자리>-again-prompt.txt`**(계획기가 쓴 캐릭터 가운데 덜 입은 하나 · 아직 안 입은 재단을 정해 둔 2회차 지시문)를 그대로 그린다 — 기록 `generation.cosplay` 는 그 지시문의 캐릭터 · 재단. 그 파일이 없으면(쓴 캐릭터가 아직 없다) 1회차로 고른다. 그래도 막히면 그 컷을 다시 짠다: `node tools/casual-plan.cjs <카드> --session <같은 세션> --keep <카드>:<다른 컷 번호> --cosplay-full <게임 열쇠> --reserve --push`. 그린 뒤 기록에 `generation.cosplay: { "game": "<게임 · 작품 열쇠>", "character": "<그린 캐릭터 영어 이름 — 1회차는 채운 이름>", "cut": "<재단 열쇠>", "source": "<game | anime — 계획 그대로>" }`(세 공방이 이 칸으로 쓴 캐릭터를 센다)와 실제로 넘긴 글(`submitted`).', '',
    '**프롬프트 임의 수정 금지 — 이미지 모델에도 똑같다(2026-11-08).** IMAGE_RULES.md 1절의 변경 사유(settings 고친 뒤 build · 막혔을 때 계획기 다시 계획 · 같은 지시문 재생성 · 사용자가 시킨 부분 고치기) 말고는 낱말 하나도 고치지 않는다. image_gen 에도 이 글 그대로 넘기고(`submitted` 0 일 때만) 고쳐 쓰지 말고 그대로 그리게 한다.', '',
    '**노출은 세션이 줄이지 않는다.** 노출 · 의상 줄을 빼거나 누그러뜨리거나 고정값(강도 strong · 노출 bold)을 미리 낮추지 않는다 — 실제로 막혔을 때만 IMAGE_RULES.md 3절 7 순서(같은 지시문 한 번 → 노출 한 단계씩 settings exposure · exposure_why → 계획기로 장면 다시). 검수 `qa.json` 에 컷마다 `exposure`(match · weaker · stronger + 근거).',
    '**「재생성 금지」 는 이미 받은 그림에만.** 돌아온 그림은 노출이 세 보여도 다시 만들지 않는다(검수에 적기만). 그림이 안 돌아온 막힌 컷은 상관없다 — IMAGE_RULES.md 3절 7 순서(같은 지시문 한 번 → 노출 low 까지 → 계획기로 다른 장면 → 다른 장소 묶음)를 끝까지 밟고, 다 막혔을 때만 비운다. 비운 컷은 `qa.json` skipped 에 `tries`(step · request_id · scene · group), 올리기 전 `python3 tools/casual-ledger.py skips <기록 폴더>` 가 통과해야 끝난 묶음이다.',
    '기록에는 `<자리>-ui.json`(생성기 저장값과 같은 꼴)과 지시문을 둔다 — 관리기를 쓰면 `python3 tools/image-runner.py intent --card ' + c.no + ' --slot <자리> --prompt <이 폴더>/<자리>-prompt.txt --ui <이 폴더>/<자리>-ui.json`.', '',
    '| 차례 | 자리 | 첨부 | 지시문 | 낱말 | sha256(앞 12) | 크기 | 올릴 파일 |', '|---|---|---|---|---|---|---|---|'];
  /* 그 자리의 그림 크기(2026-11-23 일상컷 화면비) — 폼 초상 · 연출컷은 2:3, 일상컷은 저장값 scenes.casual.aspect(계획) */
  const SIZE_OF = { '2:3': '1024×1536', '1:1': '1024×1024', '3:2': '1536×1024' };
  const sizeOf = r => { const st = ((r.ui.storage || {}).cards || {})[c.name] || {}, a = /^casual/.test(r.slot) ? (((st.scenes || {}).casual || {}).aspect || '2:3') : '2:3'; return a + ' ' + (SIZE_OF[a] || SIZE_OF['2:3']); };
  for (const r of out) {
    lines.push('| ' + SL[r.slot].n + ' | ' + r.slot + ' | ' + att(SL[r.slot].attach) + ' | `' + r.slot + '-prompt.txt` | ' + P.words(r.text) + ' | `' + sha(r.text) + '` | ' + sizeOf(r) + ' | `' + fileName(c.name, set.style, r.slot) + '` |');
    if (r.alt) lines.push('| ' + SL[r.slot].n + ' 2안 | ' + r.slot + ' | ' + att(SL[r.slot].attach) + ' | `' + r.slot + '-prompt2.txt` | ' + P.words(r.alt.text) + ' | `' + sha(r.alt.text) + '` | ' + sizeOf(r) + ' | `' + fileName(c.name, set.style, r.slot) + '`(고르면) |');
  }
  /* 일상 컷마다 고른 길 — 트리 문장(지시문에 그대로 들어간다) */
  for (const r of out.filter(x => x.ui.plan && x.ui.plan.treeV === 2)) {
    if (r.ui.own) {   /* 캐릭터만의 컷 — 표의 글 그대로 */
      const q = r.ui.plan;
      lines.push('', '## ' + SL[r.slot].n + ' ' + r.slot + ' — 캐릭터만의 컷(' + r.ui.own.job_ko + ' · 노출 ' + r.ui.own.level + ')', '',
        '일상 열한 장(열 장으로 짠 묶음은 열 장)에 더하는 한 장 — 채울 칸이 없다. 막히면 같은 지시문으로 두 번 더(모두 세 번), 그래도 막히면 계획기 `--own --own-level` 로 한 단계 내려 다시 짓는다(IMAGE_RULES 3절 「캐릭터만의 컷」).', '',
        '| 칸 | 표의 글 |', '|---|---|', '| 장소 | ' + q.placeText + ' |', '| 장면 | ' + q.scene + ' |', '| 의상 | ' + q.outfit + ' |', '| 도구 | ' + (q.ownProp ? q.ownProp + ' (' + q.use + ')' : '—') + ' |', '| 자세 추천 | ' + q.preset + ' |');
      continue;
    }
    const g = guideOfV2(d, r.ui.plan), v = g.v2;
    lines.push('', '## ' + SL[r.slot].n + ' ' + r.slot + ' — 고른 장면(버전2)', '',
      '| 칸 | 고른 것 | 지시문 문장 |', '|---|---|---|',
      '| 시대 | ' + (v.era ? v.era.ko : '—') + ' | ' + (v.era ? v.era.en : '') + ' |',
      '| 장소 | ' + (v.place ? v.place.ko : '—') + ' | ' + (v.place ? v.place.en : '') + ' |',
      '| 역할 | ' + (v.role ? v.role.ko : '—') + ' | ' + (v.role ? v.role.en : '') + ' |',
      '| 의상 | ' + (v.ofam ? v.ofam.ko : '—') + ' · ' + v.item.ko + ' | ' + (g.cosplay ? g.cosplay.text : v.item.en || (v.ofam ? v.ofam.en : '')) + ' |',
      '| 몸 자세 · 구도 | ' + (v.posture ? v.posture.ko : '—') + ' · ' + v.frame + ' · ' + (v.body ? v.body.ko : '—') + ' | ' + (v.posture ? v.posture.en : '') + ' |',
      '| 손 · 소품 동작 | ' + v.hands + (v.use ? ' · ' + v.use.prop + ' · ' + v.use.ko : '') + ' | ' + (v.use ? v.use.en : '') + ' |', '',
      '옷 종류 ' + (g.garments.join(' + ') || '—') + ' · 옷 색 ' + colorText(g.color) + (g.situ ? ' · 상황 ' + g.situ.ko : '') + (g.free ? ' · ' + g.free : '') + cosplayLine(g.cosplay) + ' · 드러내기 ' + (g.expose.join(', ') || '—') + ' · 장면 칸 첫머리 ' + (g.lead || '—') +
      (Object.keys(r.ui.manual_inputs || {}).length ? ' · 직접 입력 ' + Object.keys(r.ui.manual_inputs).join(', ') : ''));
    if (g.cosplay && g.cosplay.kind === 'pick') lines.push('', '게임 코스프레 옛 1회차 pick 칸 — ' + g.cosplay.note);
  }
  for (const r of out.filter(x => x.ui.plan && x.ui.plan.treeV !== 2)) {
    const g = guideOf(d.tree, r.ui.plan), t = g.tree;
    lines.push('', '## ' + SL[r.slot].n + ' ' + r.slot + ' — 고른 길', '',
      '| 칸 | 고른 것 | 트리 문장(지시문 그대로) |', '|---|---|---|',
      '| 시대 | ' + (t.era ? t.era.ko : '—') + ' | ' + (t.era ? t.era.en : '') + ' |',
      '| 장소 | ' + (t.place ? t.place.ko + (t.place.group ? ' · ' + t.place.group : '') : '—') + ' | ' + (t.place ? t.place.en : '') + ' |',
      '| 하는 일 | ' + (t.act ? t.act.ko + (t.act.pose_family ? ' · ' + t.act.pose_family : '') : '—') + ' | ' + (t.act ? t.act.en : '') + ' |',
      '| 의상 계열 | ' + (t.ofam ? t.ofam.ko : '—') + ' | ' + (t.ofam ? t.ofam.en + (t.ofam.guide ? ' — ' + t.ofam.guide : '') : '') + ' |',
      '| 옷 | ' + t.item.ko + ' | ' + t.item.en + ' |', '',
      '옷 종류 ' + (g.garments.join(' + ') || '—') + ' · 옷 색 ' + colorText(g.color) + (g.situ ? ' · 상황 ' + g.situ.ko : '') + (g.free ? ' · ' + g.free : '') + ' · 드러내기 ' + (g.expose.join(', ') || '—') + ' · 장면 칸 첫머리 ' + (g.lead || '—') +
      (Object.keys(r.ui.manual_inputs || {}).length ? ' · 직접 입력 ' + Object.keys(r.ui.manual_inputs).join(', ') : ''));
  }
  if (!o.slot) fs.writeFileSync(path.join(o.dir, 'INDEX.md'), lines.join('\n') + '\n');
  console.log('썼다 ' + out.length + '자리 → ' + o.dir + (o.slot ? '' : ' (INDEX.md)'));
}

/* 실제로 넘긴 글 — 묶음 지시문과 글자 그대로인지(2026-11-03). 넘긴 글이 묶음과 다르면 그 그림은 묶음 지시문의 결과가 아니다 */
function submitted(o) {
  /* light2 — 우리 2안(light-prompt2.txt, 2026-11-29 세계컷 여섯 장) */
  if (!o.dir || !(SLOTS11[o.slot] || SLOTS[o.slot] || SLOTS7[o.slot] || NINE[o.slot] || o.slot === 'light2') || !o.file) throw new Error('submitted --dir <작업 폴더> --slot <자리 | light2> --file <넘긴 글>');   /* SLOTS 가 SLOTS9 를 품는다 */
  const want = fs.readFileSync(path.join(o.dir, o.slot === 'light2' ? 'light-prompt2.txt' : o.slot + '-prompt.txt'), 'utf8'), got = fs.readFileSync(o.file, 'utf8');
  const out = path.join(o.dir, o.slot + '-submitted.txt');
  if (path.resolve(o.file) !== path.resolve(out)) fs.writeFileSync(out, got);
  const hash = t => crypto.createHash('sha256').update(t).digest('hex');
  const lines = t => t.split('\n').map(x => x.trimEnd()).filter(Boolean);
  /* 화풍 줄 — 줄 꼴(일상컷)은 「STYLE: …」, 칸 꼴(메카 지시문, 2026-11-11)은 1칸 머리(CORE_FRAME.s1) 바로 아래 줄 */
  const a = lines(want), b = lines(got), s1 = S.CORE_FRAME ? a.indexOf(S.CORE_FRAME.s1) : -1;
  const style = a.find(x => /^STYLE:/.test(x)) || (s1 >= 0 && a[s1 + 1]) || '';
  const r = { slot: o.slot, at: new Date().toISOString(), prompt_sha256: hash(want), submitted_sha256: hash(got), same: want.trimEnd() === got.trimEnd(),
    prompt_words: P.words(want), submitted_words: P.words(got), style_kept: !style || b.includes(style),
    missing: a.filter(x => !b.includes(x)).slice(0, 8), added: b.filter(x => !a.includes(x)).slice(0, 8) };
  const logFile = path.join(o.dir, 'submitted.json'), log = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : {};
  (log[o.slot] = log[o.slot] || []).push(r);
  fs.writeFileSync(logFile, JSON.stringify(log, null, 1) + '\n');
  console.log(JSON.stringify(r, null, 1));
  if (!r.same) { console.error('넘긴 글이 ' + (o.slot === 'light2' ? 'light-prompt2.txt' : o.slot + '-prompt.txt') + ' 와 다르다 — 고쳐 쓰지 말고 파일 글 그대로 넘긴다(이미 그렸으면 그 그림은 올리지 말고 알린다)'); process.exit(1); }
}

if (require.main === module) {
  try {
    const o = args(process.argv.slice(2));
    if (o.cmd === 'init') init(o); else if (o.cmd === 'build') build(o); else if (o.cmd === 'submitted') submitted(o);
    else { console.error('node tools/prompt-pack.cjs init <카드> --dir <작업 폴더> [--style 키] [--plan PLAN.json] | build --dir <작업 폴더> [--slot 자리] | submitted --dir <작업 폴더> --slot 자리 --file <넘긴 글>'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(2); }
}
module.exports = { data, SLOTS11, SLOTS, SLOTS9, SLOTS7, NINE, slotsOf, PACK_STYLE, init, build, submitted, stateOf, planCut, fileName, guideOfV2, recentSilhouettes, autoMecha, altMecha, freeExtra, figureOf, extras };
